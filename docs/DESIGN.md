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
- File ownership by default: ChatGPT handles the design files; Claude handles `data/` and `docs/`. Axel can reassign.
- Pull before editing; make small, focused commits with clear messages.

## Decisions
- 2026-12-08: GitHub repo as the shared source; public, hosted with GitHub Pages.
- 2026-12-08: Data separated from design (`data/sentai.json`).
