# Egaku (描く, "to draw")

An AI tutor that teaches like a good teacher at a whiteboard: it answers from your
files and the web with citations, draws diagrams that are checked by real code
before they appear, and explains in a calm voice.

> **Status:** early development (Phase 0: project setup).

## Planned for v1
- Chat with retrieval (RAG) over PDFs and slides, with citations
- Web search with cited URLs, and "I couldn't find this" instead of guessing
- Verified whiteboard drawings for math (SymPy) and algorithms (step tracers)
- Lessons that sync voice and drawing step by step
- Accuracy measured on a frozen test set and reported here

## Tech stack
Python 3.12 (uv), FastAPI, Qdrant, SQLite · React, TypeScript, Vite, tldraw

## License
MIT