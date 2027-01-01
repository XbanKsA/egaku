# Egaku

An AI tutor that teaches algorithms and math at a whiteboard. It answers from the user's files and the web with citations, draws only what real code has checked, and explains in a calm voice. v1 is a single-user web app that runs on localhost.

## Start of every conversation

1. Read `PROGRESS.md`, then the current phase in `PLAN.md`.
2. Check the real state of the code. Don't rely on the notes alone:
   - `git status` and `git diff`: work that isn't committed yet
   - `git log --oneline -5`: recent commits
   - `git fetch`, then `git status -sb`: is this PC ahead of or behind GitHub?
3. If the code and `PROGRESS.md` disagree, trust the code and say what differs.
4. Tell Bandar in a few lines: where we stopped, anything wrong in his latest changes, and the one next step. Then wait.

## How we work

- Bandar types the code. Explain what and why, then give it in small pieces with the file path. Edit source files yourself only when he asks.
- When he says he finished a piece, read the actual file and the diff, run the relevant check, and review it. Don't just take "done" as done.
- One step at a time. A phase is finished only when every item in its "Done when" checklist in `PLAN.md` is tested. Don't start the next phase early.
- Review the next phase's checklist with him before starting it.
- New ideas go to the Later list in `PLAN.md`, not into the current step.
- Changing a decision in `PLAN.md` needs his approval. Record the change and the reason in `PROGRESS.md`.
- Never commit or push unless he asks. Remind him at good checkpoints and suggest a message.

## End of a session

With his OK, update `PROGRESS.md`: what was finished and how it was tested, decisions and reasons, open problems, and the next step. Tick items in `PLAN.md` only after they were tested.

## Rules for the product

- The LLM never draws by itself. It plans, and verified tools (SymPy, NumPy, networkx, our tracers) produce every shape.
- If the sources don't support an answer, Egaku says "I couldn't find this".
- Every model sits behind our own small wrapper. Model names live in `.env`, not in code. Don't add LangChain.
- It must also run on ordinary PCs: every local model needs a CPU fallback.
- No drawing work before text answers pass the 90% gate in phase 5. Never tune on the test set.

## Commands (Windows PowerShell)

Run from `backend/`:

- Install: `uv sync`
- Start: `uv run uvicorn egaku.main:app --reload`, then open http://127.0.0.1:8000/health
- Add a package: `uv add <name>` (ask first)

## Safety

- This repo is public. Never commit `.env`, API keys, private files or copyrighted course slides.
- Gemini's free tier may use prompts to improve Google products. Send only course or open material.
