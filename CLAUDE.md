# CLAUDE.md — OT Overview · Recap Edition

Guidance for Claude Code when working in this repository. Read this fully before making changes.

## What this project is

A **recap version** of an Old Testament Overview dashboard, built for a church Bible study. The audience is a regular Bible-study member who may have missed sessions and needs help visualising how the Old Testament reveals God over time. The guiding aim is **clarity and user-friendliness** above cleverness.

- Live site: https://ot-overview-ag.vercel.app/
- Repo: https://github.com/wongtrjohn/OTOverviewAG
- It is a **static multi-file site** (no build step for code, no server, no database). React is loaded via dev `<script>` tags; the app logic is plain `React.createElement` JavaScript in `assets/js/app/`.

## The golden rule: content lives in the workbook, not the code

All **content** (sessions, questions, threads, prayers, division Q&A, Meditate prompts) comes from one Excel workbook: `RECAP MODE - Data Entry USE THIS v9 (synced).xlsx`. The workbook is the single source of truth.

- **Never hand-edit** `assets/js/content-overrides.js` or `assets/js/data.js` — they are generated; manual edits get wiped on the next build.
- To change content: edit the workbook → run the converter (below) → commit & push.
- The converter (`build_site_data.py`) only rewrites `assets/js/content-overrides.js`. Everything else (design, layout, images, arcs/covenants/maps in `data.js`) is left alone.
- If asked to add content fields, prefer adding a **named column** in the workbook — the converter picks columns up by header name with sensible blank-defaults. See `UPDATING.md` for the column list.

## Content vs structural edits

- **Content edit** (questions, prayers, prompts, text shown to members) → workbook → converter → push. Do not touch JS.
- **Structural edit** (layout, CSS, behaviour, new UI, bug fixes) → edit the JS/HTML/CSS in `assets/` directly.

## Build & deploy

Everyday content update loop:

1. Edit the workbook (Sessions tab / Division Questions tab), save, close.
2. Rebuild content: run `update-site.bat` (Windows) or `update-site.command` (Mac), or directly `python build_site_data.py`. Requires `pip install openpyxl`.
3. Commit and push to `main`. Vercel auto-deploys in ~30s.

Claude Code may run the converter and the git commands directly. Always run the converter **after** editing the workbook and **before** committing, or the site won't reflect the spreadsheet.

**Rollback:** Vercel → Deployments → pick an earlier good build → Promote to Production. Then fix the workbook/code and re-push.

## Key files

- `index.html` — entry point; loads the app JS in order, then `content-overrides.js` last.
- `assets/js/words.js` — the short wording that is **not** in the workbook: welcome choices, the six chapter names, three thread lines, what each mode is for, and the tips. Hand-edited; keep such wording here, not in the components.
- `assets/js/app/00-helpers.js` — shared helpers, parsers, the `useLocalStorage` hook, `getNextStep` (what Home offers first) and `OTStoryLine` (the three-thread line).
- `assets/js/app/01-nav.js` … `05-app.js` — navigation and tips, subway map, views, recap mode, app shell.
- `assets/js/app/04-recap.js` — Recap Mode (Study & Meditate): all member-facing answer inputs.
- `assets/js/image-sizes.js`, `assets/img/small/`, `assets/img/medium/` — **generated** by `make_thumbnails.py` (needs `pip install pillow`). Run it after adding or replacing a picture in `assets/img/`. Get a picture through `OTImg(src, 'small' | 'medium')`.
- `assets/js/data.js` — curated structural/visual data (arcs, covenants, maps). Generated-ish; do not hand-edit content into it.
- `assets/js/content-overrides.js` — **generated** from the workbook. Do not edit by hand.
- `build_site_data.py` / `update-site.bat` / `update-site.command` — the converter and runners.
- `UPDATING.md` — the non-technical content-editing guide (authoritative for the workbook columns).

## Recap Mode state model — do not regress

Member answers are saved in `localStorage`, namespaced per session **and** per mode so nothing collides:

- Study mode: `OT_RECAP_v1_<sessionId>`
- Meditate mode: `OT_RECAP_MED_v1_<sessionId>`
- Flashcards: **removed 2026-06-23** (archived in `archive/flashcards.js`); the old `OT_FLASH_v1_<sessionId>` key is no longer read or written.
- Mode choice: `OT_RECAP_MODE`; last-opened: `OT_LAST_v1`.

**Important invariant (a bug that was fixed — keep it fixed):** each session/mode must keep its inputs in its own box. Two things enforce this:

1. `useLocalStorage` in `00-helpers.js` is **key-aware** — it re-reads storage whenever the key (session/mode) changes. Do not revert it to a one-time `useState` initialiser, or typed notes will "follow" the user across sessions/tabs and overwrite each other.
2. `CR_SessionRecap` and `CR_ReviewReflect` are rendered with `key={mode + ':' + session.id}` so each session/mode gets a fresh component instance.

The Journal lists answers through `recapJournalGroups` in `04-recap.js`. Every new answer box must be added there too, or members won't find it in the Journal or the Excel file. Ticks and "x of 6 done" come only from `getSessionParts` / `getSessionStatus` in `00-helpers.js`.

Prayer is one component, `CR_Prayer` (both modes and Session 12). It keeps the older keys (`acts_a`, `acts_c`, `acts_t`, `acts_s`, `commitPrayer`), so prayers written before stay readable; `amen: true` marks the part done without writing.

If you add new per-session inputs, route them through `useLocalStorage` with a session+mode-scoped key.

## Screens and the Back button

`05-app.js` keeps one `route` (view, session, journal, mode) and writes it to the address, e.g. `#view=recap&s=6&m=study`. Change screens only with its `go()` / `openSession()`, never with a separate piece of state, or the phone's Back button will leave the site again. Pop-ups use `useDialog` (focus moves in, Escape closes, focus returns).

## Home, the session cover and tips

- **Home never shows what a member wrote** (prayers, confessions, reflections), only counts. Phones get shared.
- The welcome shows once (`OT_WELCOME_SEEN_v1`) and offers the same three ways in that Home keeps as rows. `OT_LAST_v1` holds the last session **and its mode** for Home's main button.
- `CR_SessionCover` opens every session except 12. Part names come from `CR_PARTS`, for the cover and the parts alike. In **Study** the cover hides the threads until the member reveals them in part 3, because finding them is the exercise.
- **One tip a screen, once.** `useTip` / `TipBubble` / `TipButton` in `01-nav.js`, seen tips in `OT_TIPS_v1`. They replaced the guided tours (removed December 2026). Don't add a second tip to a screen, or a tour.

## Future: Supabase

The app is intentionally database-free today; content flows through the workbook. `useLocalStorage` is the single place that loads/saves answers — if/when moving to Supabase, swap its get/set for a row keyed by `user_id + session_id + mode`. The key-change re-read already guarantees the right row loads on switch. Don't introduce Supabase unless explicitly asked.

## Conventions

- Keep the code framework-free (no bundler/JSX build); match the existing `React.createElement` style.
- Preserve member privacy: typed answers live only in the member's browser and must never be sent anywhere or wiped by content updates.
- Prioritise readability and accessibility — this is for non-technical Bible-study members.
- Verify JS changes parse (`node --check <file>`) before committing.

## Environment / location

This repo lives at `C:\ClaudeLocal\OTOverviewAG` — a plain local path, deliberately **outside** OneDrive (OneDrive syncing the `.git` folder can corrupt the repo). Do not move it back under OneDrive. The repo is self-contained: the remote is GitHub HTTPS, git config holds no absolute paths, and the build scripts use relative paths, so it can be relocated freely if ever needed. The Data Entry workbook is no longer OneDrive-backed; its backup is the committed copy on GitHub after each push.
