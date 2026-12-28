import re

from rank_bm25 import BM25Plus

from retrieval.vector_store import load_vector_store
from config import RETRIEVAL_SCORE_THRESHOLD, DEFAULT_K

RRF_K = 60  # standard constant for Reciprocal Rank Fusion
STOPWORDS = set(
    "a an and are as at be by can do does explain for from how i in is it me "
    "of on or the this to was what when where which who why with".split()
)


def _tokenize(text: str) -> list[str]:
    return [w for w in re.findall(r"\w+", text.lower()) if w not in STOPWORDS]


def retrieve_documents(question: str, document_id: str, k: int = DEFAULT_K):
    """Hybrid search. Returns (Document, vector_distance) pairs, best first."""
    if not question.strip():
        raise ValueError("Question cannot be empty.")

    store = load_vector_store(document_id)

    # 1. Vector ranking (meaning). One document is small, so rank every chunk.
    vector_results = store.similarity_search_with_score(question, k=store.index.ntotal)
    if not vector_results:
        return []

    docs = [doc for doc, _ in vector_results]

    # 2. Keyword ranking (exact terms)
    tokens = [_tokenize(doc.page_content) for doc in docs]
    query = _tokenize(question)
    matched = [i for i, words in enumerate(tokens) if set(query) & set(words)]
    keyword_ranking = []
    if matched:
        scores = BM25Plus(tokens).get_scores(query)
        keyword_ranking = sorted(matched, key=lambda i: scores[i], reverse=True)

    # 3. Reciprocal Rank Fusion: combine the two by rank position
    fused = {i: 1 / (RRF_K + i + 1) for i in range(len(docs))}
    for rank, i in enumerate(keyword_ranking, start=1):
        fused[i] += 1 / (RRF_K + rank)

    # Keep chunks that are close in meaning or are a top keyword match
    top_keywords = set(keyword_ranking[:k])
    results = [
        vector_results[i]
        for i in sorted(fused, key=fused.get, reverse=True)
        if vector_results[i][1] <= RETRIEVAL_SCORE_THRESHOLD or i in top_keywords
    ]

    return results[:k] or vector_results[:1]


def format_retrieved_documents(results) -> str:
    """
    Numbers sources so the LLM can cite them as [Source N] and the frontend
    can map a citation straight back to a source card.
    """
    context_parts = []
    for index, (document, score) in enumerate(results, start=1):
        label = (
            document.metadata.get("file_name")
            or document.metadata.get("source")
            or f"chunk {document.metadata.get('chunk_id', index)}"
        )
        context_parts.append(f"[SOURCE {index}] ({label})\n{document.page_content}")

    return "\n\n---\n\n".join(context_parts)