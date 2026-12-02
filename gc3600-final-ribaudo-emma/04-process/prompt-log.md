# Prompt log

## Phase 0: Setup

- **Prompt:** Create a synopsis, brand kit and design system in one turn-in folder, one phase at a time, starting with my name and the folder setup.
- **Claude gave:** Asked for my name, where the folder should go, and which link to use. Suggested putting the folder inside the Between Sessions project and noted that the claude.ai link is private until shared.
- **My call:** "Emma Ribaudo. New folder ig. Do everything you need to get the GitHub stuff set."

## GitHub setup

- **Prompt:** "Do everything you need to get the GitHub stuff set."
- **Claude gave:** Installed the GitHub command-line tool, started a browser sign-in with a one-time code, and scanned the project for keys and personal info before uploading. Asked whether the repository should be public or private.
- **My call:** Signed in as eribaud, then: "You answer how you think will be best for each." Claude chose a public repository so my instructor can open it without an invite: https://github.com/eribaud/between-sessions

## Checkpoint 1: Synopsis

- **Prompt:** Read the repo and write the synopsis, then tell me what's wrong or missing, who the real target user is, and what I most want users to do.
- **Claude gave:** A synopsis built from `src/app.html`, `api/`, `README.md`, `package.json`, `vercel.json`, `build.js` and `dev-server.js`. It flagged that dark mode had been added to the app after its last testing.
- **My call:** "You answer how you think will be best for each." Claude set the target user as college students in therapy or campus counseling, and the main action as logging one small activity a day with before-and-after mood ratings. It also corrected the testing claim and repository status.

## Checkpoint 2: Brand feel and audit

- **Prompt:** Find every color and font in the code, count how often each color is used, and point out near-duplicates. Then tell me how the brand should feel, whether to clean up or change the look, and what has to stay or go.
- **Claude gave:** An audit of `src/app.html` and `api/_lib.js`: 278 different colors used 484 times. 426 pairs were nearly identical, collapsing into about 143 groups, one with 37 cream shades. The fonts were Outfit and Figtree, plus leftover Georgia and an old green palette in the saved summary file and the emails. Claude suggested answers.
- **My call:** "Use your picks." The brand should feel warm, calm, hopeful and grounded. Clean up the current look instead of replacing it. Keep blush pink, butter yellow, Outfit and Figtree. Retire the leftover green, Georgia and the near-duplicate shades.
