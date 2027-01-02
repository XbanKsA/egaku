# Progress

## Now

- **Phase:** 0 (Setup) complete (5 of 5 checklist items done)
- **Next step:** review the Phase 1 checklist, then build the `llm/` wrapper (Gemini first, Groq/Ollama selectable from `.env`)
- **After that:** token-by-token streaming into the chat UI over WebSockets
- **Open problems:** none known

## Log

Newest first.

| Date | Phase | What happened | Result |
| --- | --- | --- | --- |
| 2027-01-01 | Phase 0 | Added `ruff` (`backend/pyproject.toml` lint + format config) and formatted backend Python files (commit `34e42d8`) | Item 5 of 5 done (Phase 0 complete): `uv run ruff check .`, `uv run ruff format --check .`, and `uv run pytest` (1 passed) all pass |
| 2027-01-01 | Phase 0 | Added `pytest` (`backend/tests/test_health.py`) and `Vitest` + React Testing Library (`frontend/src/App.test.tsx`) (commit `621407e`) | Item 4 of 5 done: `uv run pytest` (1 passed), `npm test` (2 passed), `npm run lint`, and `npm run build` all pass |
| 2027-01-01 | Phase 0 | Scaffolded React + TypeScript + Vite app in `frontend/` with `/api` dev proxy to FastAPI and health check in `App.tsx` (commit `3cc5c0b`) | Item 3 of 5 done: `npm run lint` and `npm run build` pass; browser shows `ok` when backend is up and `HTTP 500` when stopped |
| 2026-12-17 | Phase 0 | `backend/` uv project (Python 3.12, `fastapi[standard]`) and `egaku/main.py` with `GET /health` (commit `a43d208`) | Item 2 of 5 done: returns 200 `{"status": "ok"}` |
| 2026-12-17 | Phase 0 | Git, uv, Python 3.12, Node and npm installed. Public repo pushed with README, MIT license, .gitignore and .env.example (commit `51e95be`) | Item 1 of 5 done |
| 2026-12-17 | Planning | Plan approved, repo public with MIT license | Phase 0 started |
| 2026-12-11 | Planning | Decisions made, master plan drafted | Done |

## Decisions since the plan

None yet.
