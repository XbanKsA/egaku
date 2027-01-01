# Progress

## Now

- **Phase:** 0 (Setup), 3 of 5 checklist items done
- **Next step:** add one pytest test in `backend/` and one Vitest test in `frontend/`, and make both pass
- **After that:** a clean ruff run in `backend/`
- **Open problems:** none known

## Log

Newest first.

| Date | Phase | What happened | Result |
| --- | --- | --- | --- |
| 2027-01-01 | Phase 0 | Scaffolded React + TypeScript + Vite app in `frontend/` with `/api` dev proxy to FastAPI and health check in `App.tsx` (commit `3cc5c0b`) | Item 3 of 5 done: `npm run lint` and `npm run build` pass; browser shows `ok` when backend is up and `HTTP 500` when stopped |
| 2026-12-17 | Phase 0 | `backend/` uv project (Python 3.12, `fastapi[standard]`) and `egaku/main.py` with `GET /health` (commit `a43d208`) | Item 2 of 5 done: returns 200 `{"status": "ok"}` |
| 2026-12-17 | Phase 0 | Git, uv, Python 3.12, Node and npm installed. Public repo pushed with README, MIT license, .gitignore and .env.example (commit `51e95be`) | Item 1 of 5 done |
| 2026-12-17 | Planning | Plan approved, repo public with MIT license | Phase 0 started |
| 2026-12-11 | Planning | Decisions made, master plan drafted | Done |

## Decisions since the plan

None yet.
