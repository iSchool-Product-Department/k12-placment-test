# iSchool Placement Test

An adaptive placement test for ages 6 to 18. It places each student in a grade (at most one grade above or below their age's grade) and a level inside that grade (Level 1, 2 or 3). The team reads the results in the admin and implements them as they are.

Source of truth: the [PRD](https://docs.google.com/document/d/1Tx9PsSYmmA0DU_IToRnGX8upIXgo-ntrOK6l6h2j--c/edit) for the logic, and the **Questions and Settings** sheet for questions and numbers. `CLAUDE.md` lists the rules that are easy to get wrong.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in the Supabase values
npm run dev                  # http://localhost:5173 (admin needs no login here)
npm test                     # every score path, the one-grade limit, all answer keys
npm run build                # fails without the Supabase values, on purpose
```

## Deploy (Vercel)

Set these environment variables in the Vercel project, then deploy:

| Variable | What it is |
|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Supabase project URL and public key. Students save tests with these. |
| `SUPABASE_SERVICE_KEY` | Supabase service key. Used only by `api/tests.js` on the server, never in the page. |
| `ADMIN_USER`, `ADMIN_PASSWORD` | The one team login for `/admin` and `/content`. |

The database is one table and one function: run `supabase/schema.sql` in the Supabase SQL editor.

## Three views

| View | URL | What it is |
|---|---|---|
| Student | `/` | Name and age, a practice question, the adaptive test, then "You're ready for Grade 3, Level 2!". English and Arabic. |
| Admin | `/admin` | Finished tests: student, grade, level, overall score. Search and CSV export. |
| Content | `/content/<tab>` | Question bank, question health, settings to try out, flowchart, levels, simulator. |

## Code

```
src/engine/engine.ts       Placement rules, answer checking, levels, simulator. No UI.
src/engine/engine.test.ts  One test per row of the "Every possible score" table.
src/data/bank.json         600 questions, built from Questions.csv (npm run bank -- Questions.csv).
src/store.ts, src/cloud.ts Storage: the open test stays in the browser for resume, finished tests go to Supabase.
api/tests.js               Admin data, behind the team login.
src/student/ admin/ content/   The three views.
```
