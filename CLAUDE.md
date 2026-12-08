# Notes for Claude Code and developers

The PRD is the source of truth: [iSchool Placement Test PRD](https://docs.google.com/document/d/1Tx9PsSYmmA0DU_IToRnGX8upIXgo-ntrOK6l6h2j--c/edit). Read it before changing behavior. This file only lists what is easy to get wrong.

Every decision made while building goes into `PRD-updates.md` (by PRD section) until someone pastes it into the PRD.

## Storage
- Everything goes through `src/store.ts`. With `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set (`.env.local`), tests save to Supabase (`src/cloud.ts`, plain fetch, schema in `supabase/schema.sql`). Without them, `npm run dev` keeps tests in the browser and `npm run build` fails on purpose. No fake students in a build. Exceptions: `npm run dev` without Supabase adds 20 sample students (`samples()` in store.ts) so the admin can be checked; and the student ID and phone are mocked in `newTest` (engine.ts) until they come from the student's iSchool record. Admin copy is for sales and operations: no test words like "warm-up".
- Students can only call `save_test` directly. On the deployed site, `/admin` and `/content` need the one team login (except `/content/characters`, open to anyone with the link: only public pictures and videos) (`ADMIN_USER`, `ADMIN_PASSWORD` in Vercel), checked by `api/tests.js`. `npm run dev` needs no login (it reads with the service key from `.env.local`).

## Rules that must match the PRD
- Placement logic is PRD section 5. `src/engine/engine.ts` implements it, and every row of the "Every possible score" table (5.3) has a test in `src/engine/engine.test.ts`. Change the PRD, the engine and the test together, then run `npm test`.
- Numbers (pass marks, level cut-offs 45 and 75) come from the sheet's Settings tab and live in `DEFAULT_CONFIG` in `engine.ts`; the student test always uses those. Content > Settings is only for trying values (table, flowchart, simulator) in one browser. Questions come from its Questions tab: export as CSV over `Questions.csv` (the only question file), run `npm run bank -- Questions.csv`, then `npm test`.
- 3 to 15 questions. The first is always a Starter, and it does not count toward the warm-up. Warm-up passes at 2 of 3 logic, so one slip is forgiven. No hard question before the final check; there, a hard one only after all right so far. A step stops once it is decided; the grade task is always shown.
- Never more than one grade above or below the age's grade (age minus 5: 8 is Grade 3). A step whose every result lands on the same grade is skipped.
- Levels 1, 2, 3 inside each grade (stored in code and data as Explorers, Creators, Innovators; never shown by those names). Group name is "Grade 4, Level 2". The old pairs of grades are banks L1 to L6 on screen, so "Level" only means 1 to 3.
- Students never see their result (grade, level, score or right and wrong). The last screen shows their persona character, "Congratulations!", "You think like a <persona>" with one line, and "Our team will contact you soon." The persona (`personaOf` in engine.ts) is the skill area with the most right answers, a tie to the grade task's strand; the look follows age (12 and up is the teen look), never the result. Tests started before the girl or boy question keep the rocket.
- The first screen asks name, gender (Male or Female, never "Boy or Girl" on screen; stored as boy or girl), and age. Gender picks the character and the Arabic girl or boy wording; it is saved with the test.
- Sound effects (`src/sound.ts`, made in code, no files): a tap on picking an answer, a quick three-note climb on Next, a liftoff chime on the last screen, steps and bumps while a stage plays. Never different for right or wrong. A speaker button in the student top bar mutes them (remembered on the device); it does not mute Listen.
- Read-aloud plays only when the student taps Listen. Never on its own. Pause, Resume and Start again while it reads.
- Option pictures stay big enough to read. Students should not scroll to reach the answers.
- Stages (robot, bee, number line) stay still while the student answers. Next locks the answer, plays it, then moves on by itself. Never let a student change an answer after Next.
- No XP, no points, no streaks for students.
- No retakes. A finished test is final. An unfinished test resumes within 24 hours, then expires.
- Say Lower grade and Upper grade, and real grade numbers (Grade 1 to 12). Never "Grade A" or "Grade B".

## Views
- Student `/`, Admin `/admin`, Content `/content/<tab>` (Stages, `/content/stages`, plays every robot, bee, game and picture stage on its own). Real paths in `App.tsx`; `vercel.json` sends every non-API path to index.html. Old `#/` links redirect.
- Admin is for the team that talks to parents. It lists finished tests only, one row each: student (ID and phone under the name), grade, level, overall score (strength %). Clicking a row opens a simple reason for operations and sales: started at Grade X, arrow, placed in Grade Y, a 3-bar level meter ("Level 2", no words like "on track"), and one plain sentence about the grade (also the CSV "Reason" column). Keep it that simple. No detail page.

## Brand and copy
- Colors in `src/index.css` (@theme). Blue leads, orange accents, a little gold. Light screens at every age, no dark mode.
- Baloo 2 headings, Nunito Sans body, Noto Sans Arabic. Arabic is full RTL, code stays LTR.
- No emoji as icons, no confetti, no gradient banners. The only praise is the short line by the progress-bar rocket after each answer ("Nice work"), never tied to right or wrong. The only characters are the persona characters on the last screen (`src/characters/`, preview in Content > Characters): a strength, never a hint of grade, level, score or right and wrong. See PRD section 10 and `PRD-updates.md`.
- Plain background on the first screen; after Start it fades into the age's background (brand colors only). The logo never moves or changes (brand rule).
- Copy is short, warm and plain. Never use the long dash character.

## Stack
React 18, TypeScript, Tailwind v4, motion, lucide-react. Don't add dependencies for what a few lines can do.
