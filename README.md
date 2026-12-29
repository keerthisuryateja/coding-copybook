# CodeCopy

[Open Coding Copybook](https://keerthisuryateja.github.io/coding-copybook/)

Choose **Basic** for 96 Python exercises across 10 topics. The **Top 15** filter starts a shorter practice sequence.

Pushes to main automatically build and deploy to GitHub Pages. To reproduce the Pages build locally, run `npm run build -- --base=/coding-copybook/`.

Run `npm ci` on a fresh checkout, then `npm run dev`. The production command `npm run build` creates a static site in `dist/`. Serve that directory from the root of a website.

The home page is the single-column roadmap. Topics with matching exercises open the filtered catalog; **All problems** opens the full catalog at `#/problems`.

## Editing exercises

The home page lists all exercises. Practice links use `#/practice/<problem-id>/<approach-id>`. The original solution uses the ID `default` and keeps its original progress. Completing all repetitions of any approach marks the problem complete. Checkmarks in the approach menu show which approaches are finished.

Set `approach.name` to describe the original solution. Each entry in `alternatives` needs a stable unique `id`, a display `name` and a complete `solution` that matches the same input and output. Optional `time` and `space` strings hold the expressions inside O(...). Complexity uses unit-cost arithmetic and auxiliary space. See the Fibonacci Series entry for an example.

Each numbered JSON file holds a topic. Open `src/problems/python/05-loops.json` to edit Fibonacci Series. The other language directories are `sql`, `java`, `c`, `cpp`, and `javascript`.

1. Add an object to an existing array or create a new numbered JSON file under the appropriate language directory. The filename sets topic order. Array order sets program order.
2. Give the exercise a unique, stable ID. The app uses IDs to restore practice progress. Use a new ID when changing the solution incompatibly.
3. Match the language name in `src/library.ts`. Use the same category for every exercise in a topic. The subcategory appears below the title when it differs from the category.
4. Use spaces for indentation and escaped newlines in the solution string. Avoid a trailing newline. The editor checks every space and line break.
5. SQL uses PostgreSQL syntax. See `src/problems/sql/10-joins.json` for sample tables. Add setup SQL to `scripts/check-sql.mjs` when a query needs extra database objects.
6. Rebuild before deploying. Vite discovers topic files automatically.

## Code map

- `src/main.tsx` manages the workspace, resizing and repetition transitions.
- `src/practice.ts` holds settings, local storage and mistake counting.
- `src/components/Editor.tsx` handles fixed character positions, navigation and token colors.
- `src/components/editor.css` controls the editor grid. `src/style.css` covers the layout and themes.
- `src/components/Navigation.tsx`, `Question.tsx` and `Preferences.tsx` contain the corresponding controls.

## Practice

Select **DSA · Blind 75** on the home page to browse the Python collection by topic. Its 18 JSON files live in `src/problems/python/blind-75/`. The exercise list follows [NeetCode's Blind 75](https://neetcode.io/practice/practice/blind75). The prompts, examples and solutions are written for CodeCopy.

Use Ctrl+Enter or Command+Enter to Run. A correct copy reveals the stored output. CodeCopy does not execute submissions. To verify the bundled Python examples offline, run `python scripts/check-blind75.py` with Python 3.10 or newer. This script executes the code in the local collection, so review edits before running it.

Click a character to reposition the cursor. Typing overwrites one position. Backspace restores the previous ghost character. Tab enters the configured number of spaces. Shift+Tab leaves the editor. Ctrl+K or Command+K opens search. Progress stays in the current browser and site origin under `codecopy.v1`.

## Checks

Run `npx playwright install chromium` once, then `npm test` for browser tests. Run `npm run check:sql` to execute the SQL exercises in a temporary PGlite database.

## Cognizant Practice

Open `#/cognizant` for 25 Python exercises and 12 SQL queries in a separate practice catalog with progress tracking. Start with strings, arrays and SQL joins, then practice searching, sorting, numerical problems and Python fundamentals. These are original practice questions, not verified previous Cognizant exam questions. The selection is informed by [GenC candidate experience (2025)](https://www.geeksforgeeks.org/interview-experiences/cognizant-hiring-experience-for-genc-role/) and [2025 candidate experience](https://www.naukri.com/code360/interview-experiences/cognizant-technology-pvt-ltd/cognizant-interview-experience-by-shubham-namasudra-off-campus-apr-2025). Confirm your assigned skill cluster in your own assessment invitation. SQL uses the existing PostgreSQL practice dialect. Run `python scripts/check-cognizant.py` for Python sample checks and `npm run check:sql` for SQL checks.

## GATE CSE archive

The GATE practice page groups questions by topic and paper. The 1987–2021 collection is based on the [GATE Overflow archive](https://gateoverflow.in/previous-years), with transcriptions and indexes from [GateR](https://github.com/khushit-shah/gater-frontend) and [Extract GATE CSE Questions](https://github.com/TheSerphh/Extract-Gate-CSE-Questions). Each archived item links to its source. The archive contains exam material only, without forum answers. Some older transcriptions were adapted from scans. Multi-part written questions may be grouped under a single number. For 1997 Q24 the missing end of the question was cross-checked with the [GATE CS Archive](https://gate.nlplug.com/q/CS-1997-Q85/).

The 2022–2026 questions link to the [GATE papers](https://gate2026.iitg.ac.in/download.html). The question URL and local response key use the paper and the printed or archived question label. Keep these stable when correcting text or moving a question to another topic.

The `(excluded)` label is a conservative study-priority annotation against the [GATE 2027 CS syllabus](https://gate2027.iitm.ac.in/static/doc/GATE2027_Syllabus/CS_GATE2027_Syllabus.pdf), not an official question-by-question exclusion list. See `src/gate-2027-excluded.json`. Archived IDs, text and progress are unchanged; mixed questions with relevant material may remain unmarked.
