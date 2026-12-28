# DocMind

An AI learning platform built on Retrieval-Augmented Generation (RAG). Add your study material, ask questions about it, then turn it into notes, quizzes, flashcards and study plans.

<!-- Add screenshots: docs/landing.png, docs/dashboard.png, docs/quiz.png -->

## Features

| Area | What you can do |
|---|---|
| Sources | Upload PDF, DOCX or TXT files, or add a webpage or YouTube link |
| Chat | Ask questions about a source, including follow-ups |
| Search | Hybrid search by meaning and exact words |
| Notes | Generate notes from videos and save them as PDF |
| Quizzes | MCQ or written, from your documents or any topic, with a timed exam mode |
| Flashcards | From documents or any topic, with spaced repetition |
| Study plans | Week-by-week tasks, editable, with suggested study sources |
| Progress | Interactive chart of plan progress |

## How it works

```mermaid
flowchart LR
    A[React client] --> B[Express API]
    B --> C[(MongoDB)]
    B --> D[FastAPI RAG service]
    D --> E[(FAISS indexes)]
    D --> F[LLM: Gemini or OpenAI]
```

1. A source is loaded, split into chunks and embedded into a FAISS index.
2. A follow-up question is rewritten as a standalone question.
3. Vector search and BM25 keyword search are merged with Reciprocal Rank Fusion.
4. The top chunks are sent to the LLM, and the answer streams back to the browser.

## Tech stack

- **Client:** React, Vite, Tailwind CSS
- **Server:** Node.js, Express, MongoDB, JWT
- **RAG service:** Python, FastAPI, LangChain, FAISS

## Getting started

You need Node.js, Python, MongoDB and an API key for Gemini or OpenAI.

### Environment variables

Create a `.env` file in each folder.

`server/.env`

```text
PORT=5000
MONGO_URI=
JWT_SECRET=
RAG_SERVICE_URL=http://127.0.0.1:8000
```

`rag_service/.env`

```text
LLM_PROVIDER=gemini
GOOGLE_API_KEY=
OPENAI_API_KEY=
```

`client/.env`

```text
VITE_SERVER_URL=http://localhost:5000
```

### Run

Use three terminals.

```bash
# RAG service
cd rag_service
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

```bash
# API server
cd server
npm install
npm run dev
```

```bash
# Client
cd client
npm install
npm run dev
```

Open `http://localhost:5173`.

## Security

- Documents are checked against their owner before chat, quiz or flashcard use
- Uploaded files are served only to their owner
- Login and AI routes are rate limited
- Web links to private network addresses are blocked (SSRF protection)
- Mermaid diagrams render in strict mode

## Known limitations

- The FastAPI service has no authentication. Do not expose it to the public internet.
- Documents are indexed during the upload request.
- FAISS indexes and uploads are stored on local disk.
- There are no automated tests.
- AI output can be wrong. Check important facts.

## Possible improvements

- Reranking and a retrieval evaluation set
- Background indexing and a managed vector database
- Automated tests, Docker and CI/CD