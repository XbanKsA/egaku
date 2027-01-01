# Egaku master plan

2026-12-11 · Bandar

Egaku v1 teaches algorithms and math. It runs as a web app on Bandar's PC and uses cloud models for thinking and local models for embeddings and voice. It stays on free tiers until it reaches 90%+ measured accuracy. This plan was approved on 2026-12-17.

## Decisions so far

| Topic | Decision | Reason |
| --- | --- | --- |
| Name | Egaku (描く, "to draw") | The whiteboard is the main feature |
| v1 domain | Algorithms + math | Drawings can be checked with real code, so "verified before drawn" is achievable |
| Models | Hybrid: cloud LLM, local embeddings, local voice | Quality where it matters most, free where possible, every part swappable |
| Budget | Free tiers while building; paid APIs once v1 proves itself | Bandar's call: pay only after it succeeds |
| Platform | React web app served on localhost from the PC first | Same code can later become a desktop app or an online site |
| Language | Replies in English; Bandar may write in Arabic | Stated preference |

## How we work

- One step at a time. No next step until the current one is 100% complete and tested.
- Every phase has a "Done when…" checklist, agreed before it starts.
- New ideas that come up mid-step go to the Later list, not into the current step.
- The AI assistant explains what and why and gives the code for one whole checklist item at a time; Bandar puts it in himself. The assistant takes over only when Bandar is stuck.
- A new GitHub repo (`XbanKsA/egaku`). Commit only when Bandar says so; the assistant reminds him at good checkpoints.
- Must also run on common hardware, not only an RTX 5070.

Repo: public from day one under the MIT license (decided 2026-12-17).

## 1. Vision and what makes it stand out

Egaku is a tutor that teaches like a good teacher at a whiteboard. It talks calmly, draws while it explains, and can show where every fact came from. It never draws or states something it has not checked.

What makes it different from a normal AI chat or tutor:

- **Verified drawing.** Every drawing comes from a source or from real code: a graph layout from networkx, a curve from computed points, an equation that SymPy has checked. Most AI tools either only chat or generate images that can be wrong.
- **Knows when it doesn't know.** If the answer is not in your files or a trusted web result, it says "I couldn't find this" instead of guessing. This is measured, not promised.
- **Lessons, not walls of text.** The model writes a lesson script: a timeline of speak, draw, highlight and pause steps. A player runs it so the voice and the drawing stay in step.
- **Measured accuracy.** The README shows real numbers from a frozen test set. Recruiters can see the evaluation, not just a demo.
- **Runs on normal computers.** The local parts are small (an 82M-parameter voice model, an embedding model around half a billion parameters). The heavy thinking runs through an API.

For the CV, this one project shows RAG, evaluation, structured LLM output, voice, and a real full-stack app.

## 2. v1 scope vs later versions

v1 is a single-user tutor for algorithms and math that answers from your files and the web, draws verified diagrams, and speaks. Video and general subjects wait for v2, because they need v1's drawing and lesson engine to already work.

| Feature | v1 (algorithms + math, local) | v2 | v3 |
| --- | --- | --- | --- |
| Chat + RAG on PDFs and slides, with citations | Yes | Better parsing (scanned PDFs, OCR) | Many users, shared libraries |
| Web search with cited URLs | Yes | Smarter source ranking | — |
| "I couldn't find this" (abstain) | Yes | — | — |
| Whiteboard: equations, function plots | Yes | Geometry, 3D plots | — |
| Whiteboard: algorithm steps (graphs, trees, arrays) | Yes | More data structures | — |
| Whiteboard: real objects (recipes, physics setups) | No | Yes, from verified reference images | — |
| Lesson script player (speak, draw, highlight, pause) | Yes | Branching lessons, quizzes | — |
| Calm voice out (Kokoro, local) | Yes | Paid premium voice option | — |
| Voice in (push-to-talk) | Yes | Interrupt while it talks | — |
| Video clips it pauses and explains | No | Yes | — |
| Feedback (thumbs + reason) | Collected | Used to re-rank and improve prompts | Fine-tuning |
| Desktop app | No (localhost web app) | Tauri desktop build | Online deployment |
| Arabic | No | Yes | — |

v1 is done when the full evaluation (section 7) passes and a second, ordinary PC can install and run it from the README.

## 3. Architecture

Egaku has three layers: a React frontend, a Python backend, and storage plus cloud services. The LLM never draws by itself. It plans, and verified tools produce every shape.

Flow: question → retrieval (files) and, when needed, web search → grounded answer → lesson script → verified draw tools + Kokoro audio → frontend player.

A question goes to retrieval and, when needed, web search. The grounded answer then becomes a lesson script whose draw steps are filled by the verified tools and whose speak steps become Kokoro audio. The frontend player runs that script, and voice and board move together.

## 4. Tech stack

The backend is Python with FastAPI and the frontend is React with tldraw. Every model sits behind a small wrapper, so swapping Gemini for a paid model or a local one is a config change. Free-tier limits change often (checked 11 Dec 2026), so the code never assumes them.

### Backend and AI

| Part | Choice | Why | Alternatives |
| --- | --- | --- | --- |
| Language | Python 3.12, managed with uv | You already know Python; the AI libraries live here; uv makes setup fast and repeatable | pip + venv, Poetry |
| API server | FastAPI + uvicorn, WebSockets for streaming | Async, typed with Pydantic, auto docs at /docs | Flask, Django |
| Main LLM | A Gemini Flash model via the `google-genai` SDK, free tier | Strong reasoning, long context, free to start. Note: on the free tier Google may use your prompts to improve products, so no private files | Paid Claude, GPT or Gemini once v1 succeeds |
| Backup LLMs | Groq (OpenAI-compatible API, free tier) and Ollama on the RTX 5070 | Keeps you working when one limit is hit. Groq retired many models in 2026 and its free limits keep shrinking, so it is backup only | OpenRouter free models |
| LLM wrapper | Our own small `llm/` module (later LiteLLM if needed) | You learn what a provider call really is; one line to switch | LangChain (heavy, hides the ideas you should learn) |
| Structured output | Pydantic models + the LLM's JSON schema mode | Lesson scripts and draw commands must be valid every time | Instructor library |
| PDF / slides parsing | PyMuPDF (`pymupdf4llm`) and `python-pptx` | Fast, keeps page numbers for citations | Docling, Marker, Unstructured |
| Embeddings | BGE-M3, local (sentence-transformers / FlagEmbedding) | MIT license, 1024 dimensions, 8,192-token input, dense + sparse in one model, handles Arabic later | Qwen3-Embedding-0.6B, Gemini Embedding API |
| Reranker | bge-reranker-v2-m3, local | Re-orders the top results; usually the biggest accuracy gain in RAG | Cohere Rerank API |
| Vector database | Qdrant in local mode (no Docker needed) | Hybrid dense + sparse search and filters; same code scales to a server later | LanceDB, Chroma |
| Web search | Tavily: 1,000 free credits a month, about 1 credit per basic search | Built for LLM agents, returns clean text. Their student offer gives 4 months of the 4,000-credit plan | Brave Search API |
| Math checking | SymPy (compute + check) and KaTeX (render in the browser) | An equation is drawn only if it parses and matches the computed result | MathJax, Desmos API |
| Function plots | NumPy computes the points; the board draws them | The curve is real math, not imagined | matplotlib to SVG |
| Algorithm drawing | networkx + our own step tracer | Real BFS / Dijkstra / Prim runs record every step; layouts come from networkx | Graphviz |
| Voice out (TTS) | Kokoro-82M (`kokoro` package, Apache 2.0) | Natural and calm, small enough for CPU. Needs espeak-ng installed on Windows | Piper (lighter), ElevenLabs / OpenAI voices (paid) |
| Voice in (STT) | faster-whisper, push-to-talk | Accurate, runs on GPU or CPU | Groq Whisper API, browser speech API |
| App database | SQLite via SQLModel | Chats, feedback and eval runs in one file, nothing to install | PostgreSQL later |
| Quality tools | pytest, ruff, mypy | Tests for every phase's "Done when" | — |

### Frontend

| Part | Choice | Why | Alternatives |
| --- | --- | --- | --- |
| Framework | React + TypeScript + Vite | Standard, fast dev server, types catch mistakes | Next.js, Svelte |
| Whiteboard | tldraw SDK | A full editor API to create, move and animate shapes from code. Free in development (localhost); any deployment needs a license key, and the free hobby license fits student projects (it shows a "made with tldraw" mark) | Excalidraw (MIT), plain SVG |
| Styling | Tailwind CSS | Quick, consistent UI | CSS modules |
| Shared types | JSON Schema from Pydantic → TypeScript types | Backend and frontend agree on the lesson script format | Hand-written types |
| Frontend tests | Vitest | Same idea as pytest | Jest |
| Video (v2) | YouTube IFrame Player API + transcripts | It can seek, play and pause from code | Local files with yt-dlp |

### Tools

Git + GitHub, VS Code, a `.env` file for API keys (never committed), and `npm` for the frontend.

## 5. Repo structure

One repo with three top-level parts: `backend/` (Python), `frontend/` (React) and `eval/` (test sets and reports). Folders are created only when their phase starts, so the repo never has empty placeholders.

```
egaku/
├─ README.md                 # what it is, demo GIF, eval numbers, install guide
├─ .env.example              # names of the API keys, no values
├─ .gitignore                # ignores .env, data/, models, caches
├─ docs/
│  ├─ decisions/             # one short note per big decision (ADR)
│  └─ lesson-script.md       # the lesson script format, explained
├─ backend/
│  ├─ pyproject.toml
│  ├─ egaku/
│  │  ├─ main.py             # FastAPI app, routes, WebSocket
│  │  ├─ config.py           # settings read from .env
│  │  ├─ llm/                # client.py + providers/ (gemini, groq, ollama) + prompts/
│  │  ├─ ingest/             # loaders (pdf, pptx), chunker, pipeline
│  │  ├─ retrieval/          # embedder, vector store, hybrid search, reranker
│  │  ├─ websearch/          # Tavily client + credit counter
│  │  ├─ answer/             # grounded answer, citations, abstain check
│  │  ├─ lesson/             # schema, planner, validator
│  │  ├─ draw/               # math_tools, plot_tools, algo_tools, layout
│  │  ├─ voice/              # tts (Kokoro), stt (faster-whisper)
│  │  ├─ feedback/           # store + export
│  │  └─ db/                 # SQLModel tables
│  └─ tests/                 # pytest, mirrors egaku/
├─ frontend/
│  ├─ package.json
│  ├─ vite.config.ts
│  └─ src/
│     ├─ components/chat/    # messages, citations, upload
│     ├─ components/board/   # tldraw wrapper, shape builders
│     ├─ components/player/  # lesson timeline player
│     ├─ components/voice/   # audio playback, push-to-talk
│     ├─ lib/api.ts          # REST + WebSocket client
│     └─ types/lesson.ts     # generated from the backend schema
├─ eval/
│  ├─ datasets/              # dev and test splits (JSONL)
│  ├─ corpus/                # the documents the questions are about
│  ├─ run_eval.py            # one command runs everything
│  ├─ judges.py              # LLM judge + automatic checks
│  └─ reports/               # dated results, committed to git
├─ scripts/                  # ingest.py, dev.ps1 (start both servers)
└─ data/                     # gitignored: vectors, sqlite, uploads, audio cache
```

## 6. Phases

v1 is 13 phases in a straight line, from 0 to 12. Text answers must reach 90% (phase 5) before any drawing starts, because a wrong answer drawn beautifully is still wrong. Each phase's checklist is reviewed together before the phase starts and ticked only when tested.

### Phase 0: Setup

Goal: an empty but working skeleton. You learn uv, FastAPI basics, Vite and the repo layout.

- [x] `XbanKsA/egaku` repo created with README, .gitignore and .env.example
- [x] `uv run` starts FastAPI; `GET /health` returns ok
- [ ] `npm run dev` starts the React app, which calls `/health` and shows the result
- [ ] One pytest test and one Vitest test pass
- [ ] ruff runs clean

### Phase 1: LLM chat baseline

Goal: a plain chatbot with streaming. You learn provider APIs, tokens, streaming and WebSockets.

- [ ] `llm/` wrapper with Gemini; Groq or Ollama selectable from .env with no code change
- [ ] Answers stream into the chat UI token by token over a WebSocket
- [ ] Rate-limit errors (HTTP 429) retry with backoff and show a clear message
- [ ] Conversations are saved in SQLite and reload after a restart
- [ ] Tests for the wrapper using a fake provider

### Phase 2: Ingestion

Goal: your files become searchable chunks. You learn parsing, chunking and embeddings.

- [ ] Upload a PDF or PPTX from the UI
- [ ] Text is split into chunks that keep file name, page or slide number and heading
- [ ] Chunks are embedded with BGE-M3 and stored in Qdrant
- [ ] Uploading the same file twice does not create duplicates
- [ ] A debug page lists a file's chunks so you can inspect them
- [ ] Unit tests for the chunker

### Phase 3: Retrieval and cited answers

Goal: answers come only from retrieved text and cite it. You learn hybrid search, reranking and grounding prompts.

- [ ] Hybrid search (dense + sparse) returns the top chunks; the reranker re-orders them
- [ ] Answers carry [1] [2] markers that open the right file and page
- [ ] A 30-question mini dev set exists for the DAA slides
- [ ] Retrieval recall@5 on the mini set is 85% or higher

### Phase 4: Web search and abstaining

Goal: it uses the web when your files lack the answer, and says "I couldn't find this" when nothing supports one. You learn routing and confidence checks.

- [ ] A router decides: files, web, or both
- [ ] Web answers cite URLs; a Tavily credit counter shows usage this month
- [ ] A support check blocks answers the sources don't back, and Egaku abstains instead
- [ ] On 15 unanswerable dev questions, it abstains on at least 13

### Phase 5: Evaluation harness and the first 90% gate

Goal: accuracy is measured with one command. You learn test sets, LLM judges and honest reporting.

- [ ] Dev and test datasets built (section 7)
- [ ] `python eval/run_eval.py` writes a dated report with every metric
- [ ] The judge agrees with your hand grading on at least 90% of a 30-answer sample
- [ ] Text metrics reach their targets on the test split
- [ ] Baseline and final numbers recorded in the progress log

### Phase 6: Whiteboard foundation

Goal: the backend can draw on the board. You learn tldraw's editor API and command schemas.

- [ ] tldraw is embedded beside the chat
- [ ] A draw-command schema (text, box, arrow, line, highlight, clear) is defined in Pydantic and exported to TypeScript
- [ ] A hard-coded command list draws a labeled box-and-arrow diagram
- [ ] Invalid commands are rejected before they reach the board

### Phase 7: Verified math drawing

Goal: equations and plots that are checked before drawn. You learn SymPy and KaTeX.

- [ ] Equations render with KaTeX; LaTeX that fails to parse never reaches the board
- [ ] When a result is computed, SymPy confirms the drawn expression equals it
- [ ] Function plots are drawn from NumPy points with labeled axes
- [ ] 20 math drawing tests pass automatically

### Phase 8: Verified algorithm drawing

Goal: algorithms drawn step by step from real runs. You learn tracing and graph layouts.

- [ ] Tracers for BFS, DFS, Dijkstra, Prim, Kruskal, binary search and two sorts record every step
- [ ] Each tracer's steps match a reference implementation in unit tests
- [ ] The board animates the steps forward and back
- [ ] Layouts never overlap nodes on the test graphs

### Phase 9: Lesson script engine

Goal: one question becomes a synced lesson. You learn timeline design and LLM planning.

- [ ] Lesson schema: speak, draw, highlight, pause, clear, each with an id and order
- [ ] The planner turns a grounded answer into a script; every draw step calls a verified tool
- [ ] A validator rejects broken scripts; one failed step is skipped, not the whole lesson
- [ ] The player runs a lesson end to end with pause and replay

### Phase 10: Voice

Goal: the calm voice. You learn TTS, STT and audio sync.

- [ ] Kokoro speaks each speak step; the next draw waits for the audio's end event
- [ ] First audio starts within about 2 seconds on your PC (target; we measure it)
- [ ] Push-to-talk records a question and faster-whisper transcribes it
- [ ] Works on CPU only, just slower

### Phase 11: Feedback

Goal: collect satisfaction now, learn from it in v2.

- [ ] Thumbs up or down plus an optional reason on every answer and drawing
- [ ] Each rating is stored with the question, sources and lesson script
- [ ] Export to JSONL for later training

### Phase 12: v1 release

Goal: proof it works, ready for the CV.

- [ ] Full evaluation passes, drawings included (section 7)
- [ ] README has a demo GIF, the eval table and an install guide
- [ ] Installed and run on a second, ordinary PC from the README alone
- [ ] Tagged v1.0 on GitHub

After v1, the v2 phases are video, general subjects, Arabic, learning from feedback, and the desktop app. They are planned in detail when v1 is done.

## 7. Evaluation plan

"90%+" means three headline numbers, each at 90% or higher on a frozen test set: answer accuracy, abstain accuracy and drawing correctness. They are scored separately, so a great drawing can't hide a wrong answer.

### The datasets

Every item is written once and split into **dev** (for tuning prompts and settings) and **test** (opened only at a phase gate). Tuning on the test set would make the 90% meaningless.

| Set | Items (dev / test) | What each item holds |
| --- | --- | --- |
| Answerable from your files | 60 / 120 | Question, gold answer, gold file and page |
| Needs the web | 15 / 30 | Question, gold answer, an acceptable source |
| Unanswerable | 15 / 30 | Question that is outside the files, ambiguous, or has a false premise |
| Math drawings | 10 / 20 | Prompt + the correct expression or function, computed by code |
| Algorithm drawings | 15 / 30 | Prompt + a graph or array + the reference step trace |

The corpus is your DAA slides plus open-license algorithms and math material, so the public test set can be shared on GitHub.

### The metrics

| Metric | Definition | How it's measured | Target |
| --- | --- | --- | --- |
| Answer accuracy | Share of answerable questions answered correctly and completely | LLM judge (a different model from the one answering) with a rubric and the gold answer | ≥ 90% |
| Abstain accuracy | Unanswerable → abstains, and answerable → does not abstain | Automatic, from the answer's abstain flag | ≥ 90% on each side |
| Drawing correctness | Math: expression equals gold in SymPy, plot points within tolerance. Algorithms: step trace equals the reference exactly | Fully automatic, no judge | ≥ 90% |
| Citation precision | Share of citations whose passage actually supports the sentence | LLM judge per citation | ≥ 90% (tracked) |
| Retrieval recall@5 | Gold page appears in the top 5 results | Automatic | ≥ 90% (diagnostic) |
| Lesson quality | Sync, clarity, pacing of 20 full lessons | Your 1–5 rating | Average ≥ 4 |

### Rules that keep the number honest

- The judge is checked first: you grade 30 answers by hand, and the judge must agree on at least 27.
- Every report records the date, git commit, models and settings, and is committed to `eval/reports/`.
- Report counts, not only percentages ("109 / 120 = 90.8%"). With 120 questions, one question moves the score by under a point, but at 90% the 95% confidence range is still about ±5 points. So a gate needs a clear pass, not 90.1%, and the README shows the range.
- LLM answers are cached during eval runs, so repeat runs don't burn free-tier limits.

## 8. Risks

The biggest risks are free-tier limits changing under us and the LLM producing broken drawing commands. Both are handled in the design: a swappable model wrapper, and strict validation before anything reaches the board.

| Risk | What goes wrong | How we handle it |
| --- | --- | --- |
| Free tiers change | Limits drop or models are retired mid-project (Groq retired several models in 2026) | Model wrapper with Gemini first, Groq and local Ollama as fallbacks; model names live in .env, not code |
| Free-tier privacy | Google may use free-tier prompts to improve its products | Only course or open material during development; move to paid before any private use |
| Broken drawing commands | The LLM outputs invalid JSON, wrong shapes or wrong steps | Pydantic schema, validator, one retry with the error, then fall back to text. Drawings come from tools, not from the LLM directly |
| Voice and drawing drift apart | Speech ends before or after its drawing | The player moves on audio-end events, never on fixed timers |
| 90% not reached | Accuracy stalls in the 80s | Better chunking, reranker, query rewriting, narrower scope. Report the real number honestly either way |
| Judge is biased | The LLM judge grades too kindly | Different model from the answerer; checked against your hand grading first |
| Scope creep | New ideas stall the current phase | The Later list and the "Done when" checklists |
| Windows setup pain | CUDA, PyTorch or espeak-ng installs fail | Setup steps written into the README as we go; a CPU fallback for every local model |
| Slow on ordinary PCs | Local models lag on CPU-only machines | Small models (Kokoro 82M, BGE-M3), ONNX builds, API fallback for voice |
| tldraw license | A public deployment needs a license key | Free hobby license (with watermark) for the student project; Excalidraw (MIT) as plan B |
| Copyright | Course slides or video clips in a public demo | Public demo and test set use open-license material only |
| Time | Courses and the graduation project compete for hours | Small phases you can finish in a few sessions; the plan survives pauses |

## 9. Later list

Ideas parked until v1 is done. New ideas that come up mid-step get added here.

- Video clips beside the board that Egaku pauses, explains and resumes (v2)
- General subjects: recipes, physics setups, real objects drawn from verified reference images (v2)
- Arabic questions and answers (v2)
- Learning from feedback: re-rank sources and tune prompts from ratings; fine-tuning later (v2–v3)
- Desktop app with Tauri; tablet mode for the Galaxy Tab S11 (v2)
- Interrupting the voice mid-sentence with a new question
- Quizzes generated from a finished lesson
- OCR for scanned PDFs and handwritten notes
- Drawing on the board yourself and asking "is this right?"
- Exporting a lesson as a video file
- Paid premium voice option
- Multiple users and an online deployment (v3)

## 10. Glossary

The concepts you'll learn, in roughly the order they appear in the phases.

| Term | Meaning |
| --- | --- |
| LLM | Large language model: the AI that reads and writes text (Gemini, Claude, GPT, Llama) |
| Token | A piece of a word; models count input, output and limits in tokens |
| Context window | How many tokens a model can read in one request |
| Rate limit | A cap on requests or tokens per minute or day; exceeding it returns HTTP 429 |
| Streaming | Sending the answer piece by piece as it's generated, instead of all at the end |
| WebSocket | A connection that stays open so server and browser can send messages both ways |
| RAG | Retrieval-augmented generation: find relevant text first, then answer from it |
| Chunk | A small piece of a document (a few paragraphs) stored for search |
| Embedding | A list of numbers that captures a text's meaning; similar texts get close numbers |
| Vector database | A database that finds the embeddings closest to a question's embedding |
| Dense vs sparse search | Dense matches meaning; sparse (like BM25) matches exact words. Hybrid uses both |
| Reranker | A second model that re-scores the top results more carefully |
| Top-k | How many results you keep (top 5, top 10) |
| Grounding | Making the model answer only from the given sources |
| Citation | A marker linking a sentence to the passage that supports it |
| Hallucination | A confident answer that isn't supported by any source |
| Abstaining | Choosing to say "I couldn't find this" instead of guessing |
| Structured output | Making the model return JSON that matches a schema |
| JSON Schema / Pydantic | A formal description of what valid data looks like / the Python library that checks it |
| Lesson script | Egaku's timeline of speak, draw, highlight and pause steps |
| Tracer | Code that runs an algorithm and records every step it takes |
| TTS / STT | Text-to-speech (Kokoro) / speech-to-text (faster-whisper) |
| Dev set / test set | Data for tuning / data kept aside for the final honest score |
| LLM-as-judge | Using a model with a rubric to grade answers |
| Recall@k | Share of questions where the right source is in the top k results |
| Precision | Share of what you returned (citations, results) that is actually correct |
| Confidence range | How far the measured score could be from the true one, given the test-set size |
| ADR | Architecture decision record: a short note on why a big choice was made |

## 11. Progress log

Moved to [PROGRESS.md](PROGRESS.md).

## Sources

Free tiers and licenses checked on 11 Dec 2026:

- [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing) and [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)
- [Groq rate limits](https://console.groq.com/docs/rate-limits) and [deprecations](https://console.groq.com/docs/deprecations)
- [Tavily credits](https://docs.tavily.com/documentation/api-credits) and [student account](https://help.tavily.com/articles/6606514713-student-account)
- [tldraw license key](https://tldraw.dev/sdk-features/license-key) and [hobby license](https://tldraw.dev/get-a-license/hobby)
- [Kokoro-82M model card](https://huggingface.co/hexgrad/Kokoro-82M) and [kokoro on PyPI](https://pypi.org/project/kokoro/)
