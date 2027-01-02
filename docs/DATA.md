# Data schema: `data/sentai.json`

The frontend may rely on everything listed here. Any change to this schema (renaming, removing or retyping a field, changing allowed values) goes through a pull request that Axel approves. Adding a new optional field is fine directly, as long as it is documented here in the same commit.

## Top level
| Field | Type | Meaning |
|---|---|---|
| `current` | object | Pointer to what Axel is watching right now |
| `current.id` | string | `id` of a season |
| `seasons` | array | The 42 seasons, in broadcast order: 41 that install the robot's parts, then the launch season (Zenkaiger) |
| `specials` | array | Movies, VS movies, V-Cinema, specials (in the order they came out) |
| `rankings` | array of strings | Season `id`s, best first. Only watched seasons |
| `special_rankings` | array of strings | Special `id`s (movies, VS movies, V-Cinema, specials), best first, ranked separately from seasons. Only watched specials |

`current` only points; it never stores progress. Episode progress lives only in each season's `watched`.

## Season object
| Field | Type | Values |
|---|---|---|
| `id` | string | Lowercase slug, never changes once set |
| `title` | string | Full title |
| `short` | string (optional) | Short name for tight spaces such as key slots (e.g. "Lupinranger VS Patranger"). Frontend uses `short ?? title` |
| `year` | integer | Broadcast start year |
| `era` | string | `"Showa"`, `"Heisei"`, `"Reiwa"` |
| `episodes` | integer or null | Total episodes; `null` = not filled in yet |
| `watched` | integer | Episodes watched, 0 to `episodes` |
| `status` | string | `"planned"`, `"next"`, `"watching"`, `"done"` |
| `note` | string or null | Axel's one-line note on the season, shown beside its place in the ranking (like "very close to the top"). There is no numeric rating: the ranking order is the rating, as in his Ultraman Watch Log |
| `enamel_episode` | integer or null (optional) | Episode at which the key's detail turns to its second enamel (the season's extra-warrior milestone). Missing or `null` = not decided yet. The frontend applies it once `watched >= enamel_episode` and must never display the number before then, to avoid spoilers |
| `launch` | `true` (optional) | Only on the last season (Zenkaiger): its key installs no part and launches the finished robot instead (DESIGN.md, "The ending"). It fires once the season is done and every special in the log is done or put away. Leave the field out on every other season |

## Special object
| Field | Type | Values |
|---|---|---|
| `id` | string | Lowercase slug |
| `title` | string | Full title |
| `year` | integer | Release year |
| `type` | string | `"movie"`, `"vs"`, `"vcinema"`, `"special"` |
| `format` | string | How it first came out, which decides what hangs on the page's screen: `"cinema"` (a ticket), `"tape"` (a rental tape), `"disc"` (a DVD), `"tv"` (a clipping from the TV page), `"3d"` (cardboard 3-D glasses, for the one short shown at amusement parks). Not the same as `type`: the early VS films went straight to video |
| `released` | string | The day it first came out, `"1980-07-12"`: in cinemas, on rental or on sale, whichever was first |
| `after` | string | `id` of the season it belongs to |
| `shows_after` | object | `{ "season", "episode" }`: the last episode that aired before `released`. The film shows up on the page once that episode is logged. For a film that opened after its season ended, that is an episode of the next one |
| `status` | string | `"planned"`, `"watching"`, `"done"`, `"skipped"` (put away: not for him) |
| `note` | string or null (optional) | Axel's one-line note on the special, shown beside its place in `special_rankings` |

## Consistency rules
Whoever updates the data keeps these true. `status` describes an item's own progress; `current.id` alone says what is being watched right now.

### Seasons
| Status | `watched` | `episodes` |
|---|---|---|
| `planned` | 0 | any (may be `null`) |
| `next` | 0 | any (may be `null`) |
| `watching` | above 0; below `episodes` when `episodes` is known | any (may be `null`) |
| `done` | equals `episodes` | must be filled in (not `null`) |

- At most one season is `watching` at a time (the watch-through is in order).
- Logging an episode = increase that season's `watched` and fix its `status` in the same commit.
- Filling in a season's `episodes` must not make `watched` exceed it.

### Specials
Specials have no `watched` field; their `status` alone is their progress.
- `planned`: not started. A film is never `next`: it waits in its own log. `watching`: started, not finished. `done`: finished. `skipped`: put away unwatched with "Not for me" (Axel, 2027-01-02). It is off the screen, out of the count of films, can't be ranked, and the launch doesn't wait for it; it can come back (`planned`) or be watched after all (`done`).
- At most one special is `watching` at a time.

### Current pointer
- `current.id` names exactly one season, and its status is `next` or `watching`. Exception: once every season is `done`, `current.id` stays on the last season.
- At most one season is `next`, and if one is, it is `current.id`.
- When moving on, the finished item becomes `done` and `current.id` moves in the same commit.

The frontend should tolerate `null` values and fields it does not know. It shows progress from `watched`, never from anything else.

## Sample data
`data/sample.json` is a fake state for testing the design (14 seasons done, Kakuranger at 20 of 50 episodes, placeholder counts of 50 episodes, four sample films, one of them a TV special). Open the page with `?sample` at the end of the URL to load it; the header then says "Sample data". It follows this same schema, so keep it in sync with schema changes. Real progress never goes there.

## Specials list
`specials` in `data/sentai.json` lists the movies, VS movies, V-Cinema and specials from Denziman to Kiramager, in the order they came out. **Films are a log of their own (Axel, 2026-12-26):** "the films i'll watch them chronologically", "it should appear when it came out". So the place of each is its release date against the dates the episodes aired, and nothing in the season waits for it:
- `shows_after` is the last episode that aired **before** the release day. The Denziman film opened on July 12, 1980, the day of episode 24, so it shows up after 23.
- `after` stays the season the film belongs to, for the season details. A VS movie sold in March shows up a few episodes into the next season.
- Sources: Wikipedia (English and Japanese), eiga.com and RangerWiki, read on 2026-12-26. **Still to confirm when their season comes** (the year is sure, the day was not found on a page that could be read): Super Sentai World, Ohre vs. Kakuranger, Gingaman vs. Megaranger, GoGoFive's Sudden Shock and vs. Gingaman, Hurricaneger vs. Gaoranger, Abaranger's film and vs. Hurricaneger, Boukenger vs. Super Sentai, Shinkenger Returns (June 2010), Hurricaneger 10 Years After, Lupinranger VS Patranger VS Kyuranger. The episode dates of Gaoranger, Magiranger and Boukenger around their films were worked out from the weekly schedule, so those could be one or two episodes off.
- **How each came out** (`format`; Axel, 2027-01-02: "when it's a movie when it's a special it has to be something else"; looked up 2027-01-02, eiga.com for every cinema date of a `vs` or `vcinema` entry from 2009 on that isn't on the usual January double bill, and Japanese wikis, mynavi and animeanime for the rest). 56 cinema, 6 tape, 18 disc, 2 TV, one in 3-D.
  - Every `movie`, and every VS film from Go-onger vs. Gekiranger (January 2009) on, opened in cinemas. So did four filed as V-Cinema, in short runs before the disc: Space Squad (2017), Go-onger's 10 Years (four cinemas from July 21, 2018, so its date and place moved from the disc's), Ryusoulger's Memory of Soulmates and Ten Gokaiger.
  - Tapes end and discs begin with **Timeranger vs. GoGoFive** (rental from March 9, 2001 on tape and DVD the same day; the one that moved the series from laserdisc to DVD). Tapes of the later ones were still sold until 2005, next to the DVD; the disc wins. That the seven VS films after it also had a DVD from their first day follows from this and was not checked one by one.
  - A preview evening with the cast is not a cinema release: Dekaranger's 10 Years After toured six cities in the days before its disc and stays a disc. The "Returns" ones were not checked for such evenings.
  - **Super Sentai World** is the one in 3-D: a short shown at amusement parks and events, so it has its own thing, a pair of cardboard glasses (Axel, 2027-01-02: "maybe add them for the fun of it").
- Left out on purpose: Kamen Rider-led crossovers with only a Sentai cameo (Kamen Rider Taisen, Super Hero Taisen GP), the Toei Hero Daishugou compilation, the kids' "Super Video" extras, and anything from Zenkaiger onward.

Run `node tools/validate.mjs` after editing either data file, and `node --test` for the regression tests (`tools/validate.test.mjs`, `tools/log.test.mjs`, `tools/undo.test.mjs`, `tools/issue-title.test.mjs`, which presses the log button through the whole real log and then tears every ticket, and `tools/log-dispatch.test.mjs`, which covers the button's token and request). The tools need Node 22 or later and nothing installed. GitHub runs both on every pull request, and also runs the browser check of the page (see `docs/DESIGN.md`, "How the repo works"). The checker enforces container shapes and every field type listed above, and tells a missing required field apart from an allowed `null`.

## Logging progress
Progress is only ever changed through `tools/log.mjs`, so the data stays consistent:
- `node tools/log.mjs episode <season-id> <n>` sets how many episodes of that season are watched.
- `node tools/log.mjs special <special-id>` marks a special as watched; `skip <special-id>` puts it away unwatched. `unspecial` undoes either.
- `node tools/log.mjs rank <id> <position>` puts a finished season in `rankings`, or a watched special in `special_rankings`, at that place (1 = best; a number past the end puts it last; an already ranked item moves). `unrank <id>` takes it out.
- `node tools/log.mjs note <id> <text>` sets the one-line `note` on a season or special; `note <id>` alone clears it.

All of them are idempotent (repeating one changes nothing). The script stores only `watched` counts and which specials are watched or put away; every season's `status` and `current.id` follow from the counts, and which films are out follows from `shows_after` (`js/films-out.js`, used by the page and the script). It runs the checker and refuses any result that breaks these rules.

Two ways to use it:
- **Chat:** Axel tells Claude what he watched; Claude runs the script and commits.
- **Page button (Axel, 2026-12-20):** the roll-call screen shows "Log episode EP N of …" for the current season (a phone also gets a pinned copy at the bottom), and a ticket for each film that is out (`js/films.js`). All are real buttons that log directly: they start `.github/workflows/log-from-issue.yml` through its `workflow_dispatch` trigger with the command (`episode <id> <n>`, `special <id>`, `skip <id>` or `unspecial <id>`), and the workflow applies it as `log: <command>`, only for runs started by the repo owner. Nothing opens and the page never leaves, so it works the same in the installed app. The button then shows "Logged ✔" and moves on to the next episode; a tap that finishes a season waits until the new log is live on the page, then reloads, so the install plays. Failures show on the button ("No connection" or "GitHub said 500 · tap to retry"); details are in the workflow run, since there is no issue to comment on. The button is inactive in sample mode and on any address but the live page or one's own computer (`canLogFrom`): a preview's address is shared with other people's projects, which could read a token saved there. **The count can't slip** (Axel, 2026-12-25): the page always asks the server whether its copy of the log is still good; the button stays shut for 2.5 seconds after a log; the workflow runs the button's commands with `--only-forward`, so a number below the saved one changes nothing (an issue written by hand can still lower it); and a page that comes back to the screen after a minute or more opens afresh if the log has moved on. The code is `js/log-button.js` (the button) and `js/log-dispatch.js` (the token and the request), tested by `tools/log-dispatch.test.mjs` and the "log button" part of the browser check.
- **The token:** the first tap on a device asks for a fine-grained GitHub token for this repo only, with **Actions: Read and write** and nothing else (it cannot edit files). It is saved in that browser's localStorage and nowhere else, never in the repo. Cancelling, a paste that isn't a token, or a browser that can't save it changes nothing: no request, nothing opens. A token GitHub turns down (expired, revoked, or without Actions access: 401, 403 or 404) is forgotten; the button says "Token not accepted" and the next tap asks for a new one. The line under the button sets the token up ahead of time ("Set up logging on this device") or removes it ("Logging on this device · turn off"); after turning it off, logging from that device needs the token set up again.
- **By issue (by hand):** an issue titled `log: …` opened by the repo owner still works, for anything the button doesn't do or from a device without a token. The workflow applies it, commits to `main`, and comments and closes the issue. On failure it comments the error and changes nothing. If `main` moved meanwhile it rebases and retries the push up to 3 times (button runs too); if saving still fails, it says so on the issue and leaves it open, so the same issue can be submitted again. A `log: rank …` issue works the same way.
- **Undo:** an issue titled `log: undo` runs `tools/undo.mjs`, which puts the data file back as it was before the newest change, but only when that change came from the log button or a `log: …` issue (the watch-log bot's `log: …` commits). It refuses after a hand edit or a merged pull request, and a second undo in a row refuses too, so it can only take back the last button press.
