# Data schema: `data/sentai.json`

The frontend may rely on everything listed here. Any change to this schema (renaming, removing or retyping a field, changing allowed values) goes through a pull request that the other AI reviews and Axel approves. Adding a new optional field is fine directly, as long as it is documented here in the same commit.

## Top level
| Field | Type | Meaning |
|---|---|---|
| `current` | object | Pointer to what Axel is watching right now |
| `current.id` | string | `id` of a season or of a special |
| `seasons` | array | The 42 seasons, in broadcast order: 41 that install the robot's parts, then the launch season (Zenkaiger) |
| `specials` | array | Movies, VS movies, V-Cinema, specials (in watch order) |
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
| `launch` | `true` (optional) | Only on the last season (Zenkaiger): its key installs no part and launches the finished robot instead (DESIGN.md, "The ending"). It fires once the season and every special with `after` set to it are done. Leave the field out on every other season |

## Special object
| Field | Type | Values |
|---|---|---|
| `id` | string | Lowercase slug |
| `title` | string | Full title |
| `year` | integer | Release year |
| `type` | string | `"movie"`, `"vs"`, `"vcinema"`, `"special"` |
| `after` | string | Season `id` it is watched during or after |
| `after_episode` | integer (optional) | For mid-season movies: watched after this episode of `after`. Omitted = after the whole season |
| `status` | string | `"planned"`, `"next"`, `"watching"`, `"done"` |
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

- At most one season is `watching` at a time (the watch-through is in order). It keeps `watching` while `current.id` points to a mid-season special.
- Logging an episode = increase that season's `watched` and fix its `status` in the same commit.
- Filling in a season's `episodes` must not make `watched` exceed it.

### Specials
Specials have no `watched` field; their `status` alone is their progress.
- `planned` / `next`: not started. `watching`: started, not finished. `done`: finished.
- At most one special is `watching` at a time.

### Current pointer
- `current.id` names exactly one season or special, and its status is `next` or `watching`. Exception: once every season and special is `done`, `current.id` stays on the last season.
- At most one item overall is `next`, and if one is, it is the `current.id` item.
- When moving on, the finished item becomes `done` and `current.id` moves in the same commit.

The frontend should tolerate `null` values and fields it does not know. It shows progress from `watched`, never from anything else.

## Sample data
`data/sample.json` is a fake state for testing the design (14 seasons done, Kakuranger at 20 of 50 episodes, placeholder counts of 50 episodes, two sample specials). Open the page with `?sample` at the end of the URL to load it; the header then says "Sample data". It follows this same schema, so keep it in sync with schema changes. Real progress never goes there.

## Specials list
`specials` in `data/sentai.json` lists the movies, VS movies, V-Cinema and specials from Denziman to Kiramager, in watch order. Placement rules used:
- A special goes after its own season. Without `after_episode` it is watched after the whole season; `after_episode` is set only where a source gives the placement.
- VS movies and crossovers go after the most recent season they feature (so they never show a team before its season).
- Anniversary sequels (10 Years After, Returns released years later, Ten Gokaiger) go after the season that was airing when they were released, so they don't reveal anything from seasons in between.
- Super Sentai Strongest Battle!! (2019 four-part TV special) goes after LuPat, where it aired between LuPat's finale and Ryusoulger's premiere. Its short preview of the next team is treated as a trailer, not a spoiler.
- Left out on purpose: Kamen Rider-led crossovers with only a Sentai cameo (Kamen Rider Taisen, Super Hero Taisen GP), the Toei Hero Daishugou compilation, the kids' "Super Video" extras, and anything from Zenkaiger onward.

Run `node tools/validate.mjs` after editing either data file, and `node --test` for the regression tests (`tools/validate.test.mjs`, `tools/log.test.mjs`, `tools/undo.test.mjs`, and `tools/issue-title.test.mjs`, which presses the log button through the whole real log). The tools need Node 22 or later and nothing installed. GitHub runs both on every pull request, and also runs the browser check of the page (see `docs/DESIGN.md`, "How the repo works"). The checker enforces container shapes and every field type listed above, and tells a missing required field apart from an allowed `null`.

## Logging progress
Progress is only ever changed through `tools/log.mjs`, so the data stays consistent:
- `node tools/log.mjs episode <season-id> <n>` sets how many episodes of that season are watched.
- `node tools/log.mjs special <special-id>` marks a special as watched (`unspecial` undoes it).
- `node tools/log.mjs rank <id> <position>` puts a finished season in `rankings`, or a watched special in `special_rankings`, at that place (1 = best; a number past the end puts it last; an already ranked item moves). `unrank <id>` takes it out.
- `node tools/log.mjs note <id> <text>` sets the one-line `note` on a season or special; `note <id>` alone clears it.

All of them are idempotent (repeating one changes nothing). The script stores only `watched` counts and watched specials; every `status` and `current.id` is derived by walking the watch order (each season's episodes, its mid-season specials after their `after_episode`, then its end-of-season specials). It runs the checker and refuses any result that breaks these rules.

Two ways to use it:
- **Chat:** Axel tells Claude what he watched; Claude runs the script and commits.
- **Page button:** the roll-call screen shows "Log episode N of …" or "Mark watched: …" for the current item. It opens a pre-filled GitHub issue titled `log: …`; `.github/workflows/log-from-issue.yml` applies it (only for issues opened by the repo owner), commits to `main`, and comments and closes the issue. On failure it comments the error and changes nothing. If `main` moved meanwhile it rebases and retries the push up to 3 times; if saving still fails, it says so on the issue and leaves it open, so the same issue can be submitted again. A `log: rank …` issue works the same way. The button is hidden in sample mode.
- **One-tap logging (Axel, 2026-12-20):** on a device where "Set up one-tap logging" (the line under the button) holds a token, the button skips the issue. It starts the same workflow directly (`workflow_dispatch` with the same command; only the repo owner's runs apply), shows "Logged ✔" and moves on to the next episode. A tap that finishes a season or a special waits until the new log is live on the page, then reloads, so the install plays. The token is a fine-grained GitHub token for this repo only, with **Actions: Read and write** and nothing else (it cannot edit files); it stays in that browser's localStorage. A rejected token is forgotten and the line asks for a new one. Without a token the button opens the issue as before. Failures show on the button; details are in the workflow run, since there is no issue to comment on.
- **Undo:** an issue titled `log: undo` runs `tools/undo.mjs`, which puts the data file back as it was before the newest change, but only when that change came from a `log: …` issue. It refuses after a hand edit or a merged pull request, and a second undo in a row refuses too, so it can only take back the last button press.
