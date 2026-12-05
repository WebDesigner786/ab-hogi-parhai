# Ab Hogi Parhai

**An AI study workspace for Pakistani university students, grounded in your own course material.**

*"Ab hogi parhai" — Urdu for "now the studying happens."*

[**Live demo →**](https://ab-hogi-parhai.netlify.app/)

![Ab Hogi Parhai workspace: course-grounded AI assistant with sidebar tools](docs/workspace.png)

General-purpose chatbots answer from the open internet, so they confidently contradict what your instructor actually taught. Ab Hogi Parhai answers from **your uploaded lecture slides, notes and lab handouts first**, cites the page each answer came from, and has a strict mode that keeps answers tied to the course material.

---

## Features

| Module | What it does |
| --- | --- |
| **AI Workspace** | Chat assistant that classifies each request (question, essay/report, rubric check, brainstorming, PDF task) and routes it to the right tool. Answers cite the source document and page. **Strict Grounding** tells the model to answer only from retrieved course evidence, and to say so when nothing in the corpus matches. |
| **Course Corpus** | Upload PDFs and images per course. Gemini's multimodal model extracts text, including handwritten notes and math, into page-level chunks that the assistant retrieves from. |
| **Socratic Partner** | Instead of writing your assignment for you, it asks guided questions to develop your idea, then turns the conversation into a structured draft. |
| **Rubric Evaluator** | Paste a rubric and your draft; get per-criterion feedback and an estimated score range before you submit. |
| **PDF Toolkit** | Real PDF operations with `pdf-lib`: merge, split, reorder/rotate pages, and inspect metadata. |
| **Artifact Studio** | Generate lab reports and academic documents with citations, LaTeX math and Markdown, and export them as PDF. |
| **Voice input** | Dictate questions using the browser's speech recognition. |
| **Google AI Systems** | Panel exposing Gemini image generation, text-to-speech, lecture-audio transcription and embeddings. |
| **AI Memory** | Learns standing rules from your instructions (citation style, formatting, coding conventions, university standards) and applies them to later answers. Stored in the browser. |
| **Bring your own model** | Gemini by default; OpenAI, Groq and OpenRouter keys can be added in Settings. A built-in offline engine keeps the app usable with no API keys at all. |
| **Optional encryption** | Encrypts locally stored content with AES-256-GCM (Web Crypto API, PBKDF2-derived key). |
| **Admin console (demo)** | Prototype of an institutional SaaS layer: roles and permissions (student, TA, instructor, admin), multi-tenant universities, plans in PKR/USD, invoices, audit logs, API keys and webhooks. |

## How it works

```
React client ──► /api/* (Express) ──► Gemini (intent routing, OCR, answers, drafts, rubric scoring)
     │                 │
     │                 ├─ RAG store: page-level chunks + keyword relevance ranking, scoped per course
     │                 └─ PDF service: pdf-lib (merge / split / organize / generate)
     │
     └─ Browser storage: AI memory, settings, provider keys, optional AES-GCM encryption
```

1. **Ingest:** an upload is sent to Gemini's multimodal model, which returns structured text blocks (flagging handwriting and math). The text is split into page-level chunks, each tagged with course, document and page.
2. **Retrieve:** for each question, chunks from attached documents and the best keyword matches from the selected course are gathered (up to 5).
3. **Route:** a lightweight intent classifier decides between grounded Q&A, academic writing, Socratic tutoring, rubric evaluation or PDF help.
4. **Answer:** the model receives the retrieved chunks as context, and the response carries citations back to the source pages. In strict mode, if no course material matches, the answer says so and suggests uploading the relevant slides.
5. **Fail over:** model calls retry across several Gemini models, and the client falls back to its built-in engine if the server is unavailable.

The app ships with sample NUST SEECS course material (Data Structures & Algorithms, Digital Logic Design, Software Engineering), so it can be tried without uploading anything.

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion, React Markdown (GFM)
- **Backend:** Node.js + Express, deployed to Netlify Functions via `serverless-http`
- **AI:** Google Gen AI SDK (`@google/genai`), with optional OpenAI / Groq / OpenRouter providers
- **Documents:** `pdf-lib`
- **Security:** Web Crypto API (AES-256-GCM, PBKDF2-SHA256)

## Run locally

Requires Node.js 20+ and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/WebDesigner786/ab-hogi-parhai.git
cd ab-hogi-parhai
npm install
cp .env.example .env   # then set GEMINI_API_KEY in .env
npm run dev            # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Express server with Vite middleware (hot reload) |
| `npm run build` | Builds the client to `dist/` and bundles the server to `dist/server.cjs` |
| `npm start` | Runs the production build |
| `npm run lint` | Type-checks with `tsc --noEmit` |

**Deploying to Netlify:** `netlify.toml` builds the site, serves `dist/`, and routes `/api/*` to the Express app in `netlify/functions/api.ts`. Set `GEMINI_API_KEY` in the site's environment variables.

## Project structure

```
├── server.ts                 # Express API: chat orchestration, RAG, Socratic, rubric, PDF, admin routes
├── server/
│   ├── gemini.ts             # Gemini calls: intent, OCR, grounded chat, drafts, rubric, voice, model failover
│   ├── ragStore.ts           # Course/document store, chunking and retrieval
│   ├── pdfService.ts         # pdf-lib operations and academic PDF generation
│   └── adminStore.ts         # Demo data for the admin console (users, tenants, billing, audit)
├── netlify/functions/api.ts  # Serverless entry point
└── src/
    ├── App.tsx               # Workspace shell and view routing
    ├── components/           # Chat, corpus, Socratic, rubric, PDF, artifact, admin and settings views
    └── lib/                  # AI providers + offline engine, academic memory, encryption, client store
```

## Current limitations

This is an actively developed student project. Known limitations:

- **No database yet.** Courses and uploaded documents live in server memory and reset when the server restarts or a serverless instance is recycled.
- **Keyword retrieval.** Ranking uses term and phrase matching. Embedding-based semantic search is the next planned step (an embeddings endpoint already exists).
- **The admin console is a prototype.** It runs on seeded demo data: role switching stands in for real authentication, and checkout records a paid invoice without contacting a payment gateway.
- **Encryption key storage.** The encryption passphrase is kept in browser storage for convenience, so local encryption protects data at rest from other tools but not from anyone with access to the same browser profile.

## Roadmap

- Persistent storage (PostgreSQL + object storage) and real sign-in
- Embedding-based retrieval with hybrid keyword + vector ranking
- Integrations with university LMS platforms
- Real payment integration for institutional plans

## Author

Built by **Muhammad Abdullah**, BS Computer Science student at NUST SEECS, Islamabad.

[Portfolio](https://www.m-abdullah.me/) · [GitHub](https://github.com/WebDesigner786) · [LinkedIn](https://www.linkedin.com/in/muhammad-abdullah-97020624b/)
