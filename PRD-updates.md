# PRD updates waiting to be pasted

Decisions made while building the demo. Paste each one into the PRD section it names, then delete it here.
Newest decisions go at the bottom of each section.

Everything up to 19 November 2026 is in the PRD.

## 11 Technical notes
- Content > Question health (/content/health): for each question, how many answered, % right and average time, from finished real tests (simulated ones only while there are none). Flags after 5 answers: Too hard (under 25% right), Harder than its label (Starter or Easy under 50%), Too easy (95% or more, not Starter), Easier than its label (Hard over 85%), Slow (twice the level's median time). Clicking a question opens it in the bank.
- Questions.csv is the only question file. The sheet's Questions tab is imported from it; the app builds from it with npm run bank.
- Addresses: the student test is the home page (/), the admin is /admin (one test: /admin/<id>), content is /content/<tab>. Students see no tabs. For the demo, admin and content are open with no password; add one before real students take the test.
- Storage: Supabase, one table `tests` (id, data as JSON, status, updated_at). Schema in `supabase/schema.sql`. Without the two env values the app stays a local demo with fake students.
- Students save through one function, `save_test`, and cannot read anything. A finished test can never be overwritten. A save that fails (offline) is kept in the browser and sent again later.
- The admin view needs a team sign-in (Supabase email and password). Sign-ups are off; team accounts are added in Supabase. A sign-in lasts about an hour.
- Change: no team sign-in. The deployed link is the student test only: no Admin or Content tabs, and any other link opens the test. Admin and content run only on the team's laptop (npm run dev), reading Supabase with the service key from `.env.local`, which never goes into a build. The `tests` table has no read policy, so nobody can read results with the public key.
- Change: the deployed site also has the admin at #/admin, behind one team password (no email). A Vercel function (`api/tests.js`) checks the password and reads Supabase with the service key, so neither is ever in the page. The password is remembered until the browser tab closes. Content stays on the laptop only.

## 6 Question bank
- The bank is 600 questions, 100 per level: 8 Starter, 16 Logic, 34 Lower grade, 33 Upper grade, 9 Grade task.
- Match and Sort cards split on the last lone "=" so code like "x = 5" or "4 == 4" can sit on the left. A right side must not contain "=".
- A Sort always has exactly 2 boxes. A question with one box per card is a Match (L5-G10-32 was changed to Match).
- Ages 6 to 9 (levels 1 and 2): cards with no picture get a drawn icon from their words (a coin, a keyboard, a moon). A question gets icons only when every card gets a different one, so a Sort never hints with matching icons. Long text answers (over 3 words) stay text.
- New stages: L1-G2-21 (robot repeats forward twice), L1-G2-22 (closed door: wait or bump), L1-G2-23 (robot turns right four times).
- Scenes (ages 6 to 9): small drawings for word-only questions, never showing the answer before Next. Like stages, they stay still while the student answers (marking the pick where it fits), then play after Next and the test moves on: the stars join, a dot hops along the week, the car drives the picked way, app screens tap Start, count the score, bring the sprite forward, change screen or build in the student's order, AI steps light up in turn, and the chatbot types its reply. Counting stars (L1-G1-23), a week strip (L2-LG-04), children in a line (L2-LG-07, L2-LG-01), app screens for App Lab questions (L2-G3-01, 09, 12, 19, 21, 23, 25, 28), chat bubbles and picture rows for AI questions (L1-G2-24, L2-G4-02, 03, 06, 08, 09, 10, 15, 16, 18, 20, 21, 22, 24).
- 600-question audit (iSchool_Placement_600_Question_Audit_FOR_REVIEW.csv): 36 flagged questions rewritten and 5 fixed for ".0". Each row's Reviewer decision and note say what changed. Rewrites keep the ID, pool, difficulty and (except L6-LG-10, now Text MCQ) the type. New ones get a visual where it helps: robot stages (L1-LG-12, L1-G2-21, L1-G2-28, L6-LG-06), a number line (L6-LG-10), drawn balls (L1-LG-16), icons, and scenes (L2-G4-21, L3-LG-05, L6-LG-09, L6-DL-07).
- Whole numbers never show as "2.0". A test fails if one does, unless the code really makes a float.

- Second audit (iSchool_Placement_All_600_Difficulty_Audit.csv): 54 drafted replacements written in full (options, Arabic, why), mostly plainer Lower-grade and warm-up questions for levels 5 and 6. Difficulty changes: L5-LG-10, L5-G10-17 and L6-LG-16 Hard to Medium, L1-G2-28 Medium to Easy. Each row's decision is in the audit file.
- Game screens for ages 6 to 9 (GameScene.tsx): game-making questions show a small game picture (the cat mid-jump, a coin to collect, a wall). After Next it acts out the student's answer. An Order rebuilds the game in their order, and "Test" only works if what it needs came first; a wrong order just does not work, with no right or wrong shown. Used on L1-G1-22, 24, 29, 30, 31, L1-T-07, L2-G3-11, 14, 16, 29. Still pictures on L1-G1-07 and L2-LG-05; robot stage with a gate on L1-G2-18.
- L1-G2-12 now has a goal: "Repeat 4 times: move forward. Where does the robot stop?" A row with a battery 1 step away, a star 4 away and a flower 5 away. After Next the robot moves to the picked spot. The wrong answers are still the same mistakes (counting the block once, or one step too many).
- Playback after Next is neutral: no shake, no pop at the goal, nothing that reads as right or wrong. A step that cannot work just does nothing (the cat stands still, the robot bumps and stops). Every playback is capped at about 2.5 seconds, and a tap on the stage skips to the next question.
- Game screens no longer show small icon chips in the corner as parts are added.
- Screen readers: drawn stages and scenes are read from the sheet's picture note (On screen column), when it describes a picture.
- Ages 6 to 9: card icons are drawn as filled shapes on a soft blue tile, to match the stage drawings. Older students keep line icons.
- Arabic pass on the rewritten questions: status names in Arabic (جاهزة، جديدة، مُرسلة) instead of English, clearer wording on 17 rows, and L3-LG-09 says "after 12" instead of "right side", which reads the other way in RTL.
- Question stems are full questions: no fragment endings like "Score?", "Which block?" or "Best fix?". 27 stems rewritten in English and Arabic (for example "Which block makes the coin vanish when it is touched?"), all within the age word limits.
- No method names in question text. "Which is the best How Might We question?" became "Which question should the team start with?" (L4-G7-05, L4-G7-07, L4-G7-13, and the first step of L4-T-01).
- Pictures for young ages stay drawings of things in the question (a cat, a coin, a robot), not a character with a name or personality, so the no-mascot rule holds.

## 5 Placement steps
- "Skill check" is now called "Grade check" in the admin and content views: it decides the lower or upper grade of the age's level. "Grade check one level higher" for the step above.

## 6.3 Read-aloud
- Listen still only plays when tapped. While it reads, the student can Pause or Start again; while paused, Resume or Start again.

## 5 Placement (5 December 2026)
- One grade up or down at most. The age gives one grade (age minus 5: 8 is Grade 3, capped 1 to 12) and the test places within one grade of it. The steps are the same, but any step whose every result would land on the same grade is skipped:
  - Warm-up not passed: one grade below the age, Level 1, flagged. No second warm-up a level lower.
  - Grade check high when the age is the lower grade of its level (Grade 3, 5, 7...): one grade above the age, no check a level higher.
  - Grade check high when the age is the upper grade (Grade 4, 6, 8...): grade check one level higher. 0 or 1 right: the age's grade. 2 or 3: one grade above, no final check.
  - Ages 16 to 18 are unchanged (final check at the top level).
- Final check: the upper grade now needs 2 of 4 right (was 3 of 4). Simulated: students whose real grade is the upper grade of a pair (4, 6, 8...) placed right about 6 in 10 times instead of 4 in 10; lower-grade students (3, 5, 7...) about 6 in 10 instead of 7.5 in 10, some placed one grade up. Overall 68% right instead of 65%: fewer placed too low, a few more placed too high. Change the sheet's Settings tab to match.
- Tiers are now Levels: Explorers is Level 1, Creators Level 2, Innovators Level 3. Same cut-offs (45 and 75). The group name is "Grade 4, Level 2". The old pairs of grades (Levels 1 to 6) show as banks L1 to L6, like the question IDs.
- Students never see their result. The last screen says only "Congratulations!" and "Our team will contact you soon." (Arabic: "مبروك!" / "سيتواصل معك فريقنا قريبًا."). The progress-bar rocket takes off above it (a ring and a short trail, then a gentle float; still for reduced motion). The logo stays still (brand rule). The grade icon is no longer shown, since it would give the grade away.

## 7 Admin (5 December 2026)
- Clicking a student in the admin opens a simple reason (the admin is used by operations and sales): "Age 9, started at Grade 4", an arrow up, down or level, "Placed in Grade 5", a 3-bar level meter ("Level 3", no description words), and one sentence about the grade such as "Got most of the Grade 4 questions right, so we moved them up to Grade 5." Short or odd tests add "Worth a quick check in the first session." The CSV has the sentence as a "Reason" column.
- The admin is one simple list: Student, Grade, Level, Overall score (strength %). Search and CSV export stay. The Groups view, filters and the per-test page (journey, answers, flags) are gone.
- The deployed admin and content need one team login: a username and password set in Vercel as ADMIN_USER and ADMIN_PASSWORD, checked on the server by api/tests.js. Kept until the browser tab closes. This replaces the open demo admin.

## Ready for real use (5 December 2026)
- Removed everything that was only for the demo: fake students in the admin, fake student codes, phone and email, the "New student" button after a finished test, the simulator's "Run one and open it" (simulated tests never reach the admin), and question health from simulated tests.
- The student test always uses the official numbers. Content > Settings only tries values in that browser (score table, flowchart, simulator).
- A build without the Supabase values fails, so a live site can never keep results only in students' browsers.
- The admin shows the student ID and phone under each name, and the CSV has both. They will come from the student's iSchool record; for now each test gets a mock ID and phone.

## 6 Student experience: sound (5 December 2026)
- Soft sound effects, made in code (no audio files): a tap when picking or dropping an answer (not while typing), a quick three-note climb ("ta-ta-ting") when the rocket moves after Next, three rising notes when the rocket takes off on the last screen, and small step and bump sounds while a robot, bee, game or scene plays an answer. The same sounds play whatever the answer, so they never hint at right or wrong.
- A speaker button in the student top bar turns sound effects off; the choice is remembered on that device. It does not affect Listen (read-aloud).

## 10 Characters and personas (8 December 2026, replaces the no-mascot rule)
- The last screen shows an animated character for the student's persona, a strength in how they think. Seven personas, each from skill strands in the bank: Builder (Sequencing & algorithms, Events), Puzzle Solver (Logic & patterns, Conditionals & logic, Debugging & tracing), Game Maker (Games, Loops), App Designer (Apps & UI), Code Wizard (Variables & data, Functions), AI Trainer (AI), Cyber Guardian (Web, security & data, Digital basics). Not named Explorer, Creator or Innovator (those are the level names in code).
- Picked by right answers: the persona whose strands have the most right answers; a tie goes to the grade task's strand. Every student gets one, and it only names a strength. It never shows or hints at grade, level, score or right and wrong.
- Two looks: younger kids (Grades 1 to 6) and teens (Grades 7 to 12), by age. Boy and girl versions, from a new gender input on the name and age screen. Gender also makes the Arabic copy correct for boys and girls, and is saved with the test.
- Style: rounded 3D toy look with a soft satin finish (the brand's 3D style), in brand blue, orange and gold. Made with free AI tools on Hugging Face: a still image, then a 3.5 second video of the character acting out their persona (Game Maker: taps the controller, jumps for joy). The video background is cleaned to pure white so it sits on the light screen. It plays once when it appears, then rests with a gentle float; a tap plays it again. Reduced motion shows the still. Files: public/characters/<name>.mp4 and .jpg, about 240 KB each character.
- All 28 characters exist (7 personas, girl and boy, younger and teen) in Content > Characters, with a Grades 1 to 6 / Grades 7 to 12 switch. Teen look: about 14 years old, taller with longer legs, girls in a ponytail, older props (a wheeled robot kit instead of toy blocks, headphones instead of a wizard hat, no cape). Free video quota is about 4 characters a day, so characters without a video yet show their picture with a hop, breathing and a gentle sway; each gets its video as the quota allows.
- Content > Characters (/content/characters) opens without the team login so it can be shared; it holds only public pictures and videos. The other Content tabs and Admin still need the login.
- On the student's last screen (8 December 2026): the character replaces the rocket. Order: character, "Congratulations!", "You think like a" + persona name, the persona line, "Our team will contact you soon." The liftoff chime still plays.
- The look follows the student's age, not the placement: 12 and up (Grade 7 and up by age) gets the teen look. Using the placed grade would hint at the result.
- Gender: "Gender: Female / Male" on the first screen (Arabic الجنس: أنثى / ذكر), each button with a round face of a persona character (public/characters/face-<girl|boy>[-teen].jpg, teen face from age 12 like the last screen), required before Start, saved with the test. Arabic persona copy and the encouragement lines after each answer use girl or boy wording (needs a check by an Arabic speaker). Tests started before this question keep the rocket and no character.
- Picking, exactly: count right answers per persona over every question the student answered (Starter included); most wins; a tie goes to the persona of the grade task's strand if it is among the tied, otherwise the first in this order: Builder, Puzzle Solver, Game Maker, App Designer, Code Wizard, AI Trainer, Cyber Guardian. Tested in engine.test.ts.
