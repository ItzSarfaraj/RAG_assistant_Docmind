from functools import lru_cache

from config import EMBEDDING_MODEL, LLM_PROVIDER, OPENAI_API_KEY


@lru_cache(maxsize=1)
def get_embedding_model():
    if LLM_PROVIDER == "openai":
        from langchain_openai import OpenAIEmbeddings

        return OpenAIEmbeddings(model=EMBEDDING_MODEL, api_key=OPENAI_API_KEY)

    from langchain_google_genai import GoogleGenerativeAIEmbeddings

    return GoogleGenerativeAIEmbeddings(model=EMBEDDING_MODEL)