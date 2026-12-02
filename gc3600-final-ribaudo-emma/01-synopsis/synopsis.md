# Between Sessions: synopsis

## One-line pitch

Between Sessions helps college students in therapy log one small activity a day, see in their own numbers that acting lifts their mood, and walk into their next session with a one-page summary for their therapist.

## Problem

Therapy happens for one hour a week. The rest of the week is where people practice, and it's also where they lose track. Three things get in the way:

- **Low motivation.** On low days, people wait to feel like doing something before they do it, so they do less, and their mood drops further. Behavioral activation, a therapy approach for depression, works by flipping that order: act first, and mood often follows. It's hard to keep doing without seeing that it works.
- **Forgetting.** By the time the session comes, people don't remember what happened on Tuesday or what they wanted to bring up.
- **Hard moments with nowhere to turn.** When anxiety spikes between sessions, people need something to do right now, plus a clear path to crisis help.

## Target users

- **Primary:** college students, roughly 18 to 24, who see a therapist or use campus counseling for low mood, stress or depression. Classes, deadlines and changing schedules make it easy to lose track between sessions, and the app's activity ideas speak to that world ("Read 5 pages for class", "Review class notes for 15 minutes").
- **Also built for:** teens aged 14 to 17 in therapy or counseling, through a separate teen version.
- **Secondary:** therapists, who receive the one-page summary but never use the app themselves.

**The one thing we most want users to do:** log one small activity a day, rating their mood before and after. That single habit feeds everything else: the evidence headline, the week in review, and the therapy summary.

## Core features as built today

Each feature below comes from a file in the repository. Unless noted, everything is in `src/app.html`, a single file of HTML, CSS and JavaScript (3,895 lines).

**Daily practice**
- **Today page:** a list of today's activities, each with a time and a tag: P for pleasure, A for accomplishment, or both. It has a one-line box for quick adds and a "How are you today?" daily check-in card.
- **Rating sheet:** rate mood and "how much do you feel like doing it" before starting, then mood, pleasure and accomplishment after, all 0 to 10. You can also pick feelings and add a note. Buttons: "Save, I'm starting", "I did it", "Didn't happen" and Remove, plus a checkbox labeled "Bring this up in my next session". Skipping shows "Not today. Next time, try a smaller version."
- **Daily check-in:** one mood number, feelings (13 options, from Happy to Overwhelmed) and an optional note.
- **Week plan:** seven days, Monday to Sunday, with previous and next arrows and a "+ Plan" button on each day.
- **Activity ideas:** 21 starter ideas for adults, or 20 in the teen version, each tagged P, A or both and with a life area (Connection, Body, Responsibilities, Fun and creativity, Outside, Learning, Self-care). You can filter, add your own, plan an idea for today in one tap, and see each idea's average mood change.

**Evidence and progress**
- **"How it's going" page:**
  - **Week in review:** daily mood bars, best and hardest day, activities done, most common feelings, and what helped.
  - **Your evidence:** a headline such as "16 of 17 times you didn't feel like it, your mood still went up," with average mood change and the percent of activities that left you feeling better.
  - **Before-and-after chart:** a hollow dot for mood before and a filled dot for after.
  - **What lifts you:** activities ranked by mood change.
  - **14-day mood chart.**
- **Home dashboard:** a greeting with an illustrated scene that responds to mood, a progress ring for today, and cards for Today, Next session, Your evidence, This week, the 14-day mood chart, What lifts you, Try next and Reminders.

**Therapy companion**
- **For therapy page:**
  - **Notes:** tagged as Something hard, Something that happened, A feeling or pattern, Question to ask, or A win, with stars to sort the important ones to the top.
  - **Session dates:** next and last, with a countdown.
- **Session summary:** a one-page summary covering everything since the last session. It has buttons for "Copy as text", "Save as file", "Email it to me" (when email is set up) and "Session done".
- **Video sessions:** save your therapist's video link (Zoom, Google Meet, Teams, Doxy.me and others) for a one-tap Join button. There's also a "Before your call" checklist. The call itself opens in the video app.

**Help and safety**
- **Big Help button** on every screen. It opens:
  - crisis lines: 988 and 911 in the US, plus Crisis Text Line in the teen version, or findahelpline.com outside the US
  - your saved support people, with copyable numbers
  - small calming ideas
  - how-to answers
- **Guided "videos":** four exercises (Breathe with me, Box breathing, 5-4-3-2-1 grounding, Relax your body) and five talks (When anxiety spikes, When you can't get started, A hard day, Getting ready for therapy, Winding down for sleep). They're animated, captioned and optionally narrated by an illustrated guide (Ava, Leo or Kai), using the device's built-in voice.
- **Crisis line** in the footer of every screen. The app is described as supporting therapy, not replacing it, on the privacy and terms pages.

**Personalization**
- **Versions:** Adult or Teen (14 to 17), and "I am" (female, male, nonbinary or prefer not to say), which sets a starting look: Blush, Sage or Coastal.
- **Light and dark mode:** follows the device, or you can choose it in Settings or with a toggle.
- **Avatar builder:** skin tone, hair style, hair color and background.
- **Example weeks:** three example people, Maya (mood rising), Daniel (up and down) and Jordan, 16 (teen). Viewing them never touches your own data.

**Privacy and data**
- **Saved in the browser:** data lives in the browser's localStorage, with a "Saved in this browser" status label.
- **Passcode lock:** optional, encrypting your data on the device. It allows five wrong tries before a waiting period.
- **Backups:** automatic daily copies kept for 7 days, plus copy-and-paste backup and restore.
- **Delete all my data:** you have to type DELETE first.
- **Other pages:** a local problem log, privacy and terms pages, and a "page not found" screen.

**Reminders (needs the server)**
- **Server:** the `api/` folder holds seven server functions: `health`, `email-code`, `email-verify`, `email`, `phone-code`, `phone-verify` and `reminders`, plus shared code in `_lib.js`.
- **Email:** confirm your address with a 6-digit code, then get confirmation emails.
- **Texts:** confirm your number with consent, then get scheduled reminders: a daily nudge, a text before each timed activity, and a text the day before therapy. Twilio holds the scheduled texts, so no database is needed.
- **Practice mode:** `npm run practice` prints emails and texts in the terminal instead of sending them.

## Key user flow

1. **First open:** a welcome screen asks for a name (optional), age group, "I am" and country. You choose "See an example week first" or "Start with a blank slate".
2. **Each day:** add one small activity on Today, or tap "Plan today" on an idea. Do the daily check-in.
3. **Do the activity:** tap it, rate mood and motivation before, do it, then tap "I did it" and rate mood, pleasure and accomplishment after. A burst of petals celebrates. Tick "Bring this up in my next session" if it matters.
4. **See the evidence:** "How it's going" shows the week in review and how often mood rose even when you didn't feel like starting.
5. **Before therapy:** on "For therapy", star the most important notes, tap "Build session summary", then copy it, save it, or email it to yourself. Join a video session from the same page.
6. **After therapy:** tap "Session done". Open notes move to "discussed", and today becomes the last session date.
7. **In a hard moment, at any time:** press Help, then use a crisis line, a support person, or a guided calm-down video.

## Tech stack

| Part | What it uses | Where |
| --- | --- | --- |
| App | One HTML file with plain CSS and JavaScript. No framework and no build tools. | `src/app.html` |
| Fonts | Outfit (headings) and Figtree (body) from Google Fonts | `src/app.html` |
| Graphics | Hand-written SVG (icons, logo, avatars, charts) and canvas-painted art | `src/app.html` |
| Storage | Browser localStorage. Optional passcode encryption with the Web Crypto API (PBKDF2 and AES-GCM). | `src/app.html` |
| Motion and voice | CSS animations, the Web Animations API, and the Web Speech API (`speechSynthesis`) | `src/app.html` |
| Server | Node.js 20+ serverless functions, no database, no dependencies | `api/`, `package.json` |
| Email and texts | Resend (email), Twilio Programmable Messaging and Twilio Verify (texts and codes) | `api/_lib.js`, `.env.example` |
| Build and hosting | `build.js` wraps the app into `public/index.html`, set up for Vercel | `build.js`, `vercel.json` |
| Local testing | A local server with a practice mode | `dev-server.js` |
| Published copy | The same `src/app.html` published as a claude.ai artifact | `README.md` |

## Current state and gaps

**Working today**
- The whole app runs in the claude.ai artifact, and locally with `npm run practice`.
- Every page, the Help videos, the example weeks, the versions, the passcode lock and the backups were tested by hand at laptop and phone sizes.
- Dark mode and the Appearance setting were added later and haven't had the same hand testing.

**Gaps**
- **Not deployed.** The code is on GitHub (https://github.com/eribaud/between-sessions), and there's a Vercel setup, but no live website yet.
- **Reminders aren't live.** Email and texts have only been tested in practice mode. Real sending needs Resend and Twilio accounts, a verified email domain, and US text registration (A2P 10DLC), which can take weeks.
- **No sync across devices.** Data lives in one browser. Moving it takes a manual copy-and-paste backup.
- **No real video or people.** The guides are illustrations with a robotic device voice. Video calls only open the therapist's own link.
- **Crisis lines are US-specific.** Other countries are pointed to findahelpline.com.
- **No automated tests or accessibility audit.** It's been checked by hand only, with no screen reader testing.
- **One large file.** At almost 3,900 lines, `src/app.html` is hard to maintain, and it still contains an older example-data generator (`exampleData`) that nothing uses anymore.
- **Legal pages are drafts.** The privacy and terms pages haven't been reviewed by a professional.
- **Not checked with real users.** It hasn't been checked with therapists or clients.

## Corrections to Claude's draft

At Checkpoint 1, Emma asked Claude to make these calls ("you answer how you think will be best for each"). These are the changes from the first draft:

1. **Target user narrowed.** The draft said "adults in therapy." The real primary user is college students in therapy or campus counseling, which matches the activity ideas and example people already in the app.
2. **Main goal made explicit.** The draft listed every feature with equal weight. It now names the one action that matters most, logging one small activity a day with a before-and-after mood rating, and the pitch leads with it.
3. **Testing claim corrected.** The draft said every page was tested by hand. Dark mode and the Appearance setting were added later and haven't had that testing, so the "Current state" section now says so.
4. **Repository status updated.** The draft said the code wasn't in a git repository. It's now on GitHub (see the gaps section and the README).
