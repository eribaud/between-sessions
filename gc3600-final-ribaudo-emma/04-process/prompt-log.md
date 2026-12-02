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

## Checkpoint 3: Brand direction

- **Prompt:** Give me two directions, each with primary, secondary, neutrals, feedback colors and fonts, check WCAG contrast for every text and background pair, and fix anything under 4.5:1.
- **Claude gave:** Direction A, "Blushing Sands" (a clean-up: blush pink and butter with Outfit and Figtree), and Direction B, "Golden Hour" (a refresh: coral and honey with Fraunces and DM Sans), with a side-by-side preview. All 16 pairs passed in both. Claude also found failing pairs in the current app: white text on blush pink was 2.44:1, and the pink link color on cream was 4.13:1.
- **My call:** "A: Blushing Sands."

## Checkpoint 4: Logo

- **Prompt:** Ask whether I have a logo, want to make one, or want 2 or 3 simple SVG drafts, then confirm the logo.
- **Claude gave:** Round 1: Wavy Sun (a cleaned-up version of the app's current mark), Between (two brackets around a sun) and Bloom (a five-petal flower). Claude recommended Bloom. I passed on all three. Round 2: a lowercase wordmark with a sunrise, a blush app-icon square, and a Sunrise mark (a half sun rising over two horizon lines). Each was shown on light and dark backgrounds and at 48, 32, 24 and 16 px.
- **My call:** "Uhh none" for round 1, then "Sunrise" from round 2.

## Checkpoint 4, continued: Voice

- **Prompt:** Write one "sounds like / doesn't sound like" example for each brand trait, and I'll edit them.
- **Claude gave:** Examples for warm, calm, hopeful and grounded. The "sounds like" lines came straight from the app (for example, "Not today. Next time, try a smaller version."). The "doesn't sound like" lines showed what to avoid: guilt, alarm, medical promises and hype.
- **My call:** "Looks good."

## Checkpoint 5: Semantic tokens

- **Prompt:** Write tokens.json with primitives and semantic tokens, generate tokens.css from it, and show me a table of the semantic tokens so I can check the names and say what's missing.
- **Claude gave:** 124 tokens, a generator script (`build-tokens.mjs`) that refuses broken references, and a table of 40 semantic tokens plus a visual swatch preview. It changed primary hover to a lighter blush and disabled text to Dusk on Sand so both pass 4.5:1. It flagged that the accomplishment (A) tag from my original brief had no color, and offered blue or butter.
- **My call:** "Use butter." Added `color.text.tag-accomplishment` and `color.surface.tag-accomplishment` (Honey 700 on Butter 100, 6.69:1).

## Checkpoint 6: Style guide

- **Prompt:** Build styleguide.html from tokens.css with swatches, fonts, the type scale, spacing and radius, five standard components with states, and one component specific to this app that we choose together. Use only var(--token) values.
- **Claude gave:** Suggested two app-specific components, the mood rating scale or the activity row, and recommended the rating scale. After I picked it, Claude built the guide with 77 named color swatches, both fonts with all nine type sizes, spacing, radius and shadow scales, and buttons, text input, cards, navigation, alerts and an interactive mood rating scale, each with hover, focus and disabled states. It added layout size tokens (and later a card width token) to tokens.json instead of hardcoding them, fixed a cramped card, and checked the page at laptop and phone sizes.
- **My call:** "Mood rating scale" for the app component, then "Looks good" for the finished guide.

## Reflection

- **Prompt:** "Write it for me."
- **Claude gave:** Reminded me that the assignment says the reflection is mine to write and to check my course's AI policy. It then drafted a first-person reflection based on this log (the color audit, Blushing Sands vs. Golden Hour, saying no to the first logos, the contrast fixes, and the checkpoints where I let Claude decide) for me to review and edit.
- **My call:** "Write it for me." I'll review it and change anything that doesn't sound like me before submitting.
