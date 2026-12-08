# Sentai Watch Log: design brief

Shared brief for Axel, ChatGPT and Claude. Read this before changing anything.

## Scope
- Watch-through of Super Sentai from Denziman (1980) to Kiramager (2020): 41 seasons, none skipped.
- Includes every movie, VS movie, V-Cinema and special along the way (`specials` in the data file).
- No monster logbook for now (unlike the Ultraman log).

## Visual direction (agreed so far)
A generic Sentai HQ, not tied to any one season:
- A base that gets upgraded era by era (Showa → Heisei → Reiwa)
- Mecha hangar
- A rack of keys, one per season
- A roll-call screen

Everything beyond that is open. Axel decides; the AIs propose options.

## Open questions
- What does each part of the HQ actually show (progress, rankings, specials)?
- How does the base visibly change between eras?
- What does a season's key look like before, during and after watching it?

## How the repo works
- `data/sentai.json` is the only place progress lives. Logging an episode = editing this file.
- `index.html`, `styles.css`, `app.js` only display the data. A redesign must never touch progress.
- The data format is defined in `docs/DATA.md`. The frontend relies on it; schema changes go through a pull request.
- Default responsibilities (not restrictions): ChatGPT leads the design files; Claude maintains `data/` and `docs/`. Both can propose changes anywhere and challenge decisions. Axel directs and gives final approval.
- Pull before editing; make small, focused commits with clear messages.
- Directly on `main`: progress updates (logging episodes, rankings) and small fixes.
- Branch + pull request: schema changes and big redesigns. Axel tells the other AI to review it (neither AI gets notified on its own), then approves the merge.
- How each AI writes: ChatGPT's GitHub app in chat is read-only, so ChatGPT commits through Codex, always on branches named `codex/...` with a pull request. Codex commits appear under Axel's account; the branch name tells them apart. Claude's branches use `claude/...`.
- Codex does not see the ChatGPT chat, only the repo: every design decision it should follow must be written in this file first.

## Decisions
- 2026-12-08: GitHub repo as the shared source; public, hosted with GitHub Pages.
- 2026-12-08: Data separated from design (`data/sentai.json`).
- 2026-12-08: Schema documented in `docs/DATA.md`; pull requests for schema changes and big redesigns (proposed by ChatGPT).
- 2026-12-08: ChatGPT writes through Codex (`codex/` branches, PRs); write access verified with PR #2.
