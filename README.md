# Ab Hogi Parhai

**A citation-backed study workspace: upload your course PDFs, then ask questions and take quizzes that are answered only from your own material, with the page each answer came from.**

*"Ab hogi parhai": Urdu for "now the studying happens."*

**Live app:** https://ab-hogiparhai.netlify.app

---

## What it does

| Feature | How it works |
| --- | --- |
| **Courses and document upload** | Create a course and upload PDF slides, notes or past papers. Text is extracted in the browser (`pdfjs-dist`) and split into page-level chunks. Pages with no extractable text (scans) go through Gemini OCR. |
| **Grounded Q&A with page citations** | Each question is embedded and matched against your course's chunks (pgvector, top 8). The model answers only from those excerpts and returns 1 to 4 citations (document, page and a short verbatim quote). If the excerpts do not answer the question, it says so instead of guessing, and when retrieval confidence is low no answer is generated at all. |
| **Quizzes from your material** | Generates up to 10 questions per quiz (multiple choice with 4 options and/or short answer). Every question carries a citation to a document and page, and short answers come with a model answer and key points. |
| **Accounts** | Google sign-in through Supabase Auth. Courses, documents and chunks are protected by Row-Level Security, so each student only sees their own data. |
| **Free and Pro plans (PKR)** | Free: 5 Q&A questions per day. Pro: 100 questions per day for 30 days. Pro is paid by local transfer (JazzCash, EasyPaisa or bank), the student submits the transaction ID and a receipt screenshot, and an admin approves it on the `/admin` page. |
| **Prompt-injection guard** | Document text is passed to the model as untrusted data; instructions inside uploaded PDFs are ignored. |

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS
- **Backend:** Express (local) and a Netlify Function (production), sharing one API router
- **Data and auth:** Supabase (Postgres with pgvector, Row-Level Security, Storage for receipts, Google OAuth)
- **AI:** Google Gemini via `@google/genai` (answers, quizzes, OCR, 768-dimension embeddings); model IDs live in `src/config/models.ts`
- **Hosting:** Netlify

## Run it locally

Prerequisites: Node.js and a Supabase project.

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and fill in your own values:
   - `GEMINI_API_KEY`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`: server-only, never prefix them with `VITE_`
   - `ADMIN_EMAILS`: comma-separated emails allowed to review payments on `/admin`
   - `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`: public client configuration
   - Optional: `VITE_PAYMENT_*` (transfer details shown on the Pricing page), `VITE_PRO_PRICE_PKR`, `APP_URL`
3. Apply the SQL migrations in `supabase/migrations/` (in order) to your Supabase project, and enable the Google provider in Supabase Auth.
4. Start the app: `npm run dev`

Other scripts: `npm run build` (frontend), `npm run build:functions` (Netlify API function), `npm run lint` (type check).

## Project structure

```
server/                 API routes (courses, documents, OCR, Q&A, quizzes, payments), quotas, validation
netlify/functions/api.ts  production entry point for the same API
src/components/         workspace, uploader, Q&A and quiz panels, pricing and admin pages
src/lib/                PDF extraction, chunking, API client, Supabase client
supabase/migrations/    schema, Row-Level Security policies, payments
```

## Author

Built by Muhammad Abdullah ([m-abdullah.me](https://m-abdullah.me)).
