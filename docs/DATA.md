# Data schema: `data/sentai.json`

The frontend may rely on everything listed here. Any change to this schema (renaming, removing or retyping a field, changing allowed values) goes through a pull request that the other AI reviews and Axel approves. Adding a new optional field is fine directly, as long as it is documented here in the same commit.

## Top level
| Field | Type | Meaning |
|---|---|---|
| `current` | object | Pointer to what Axel is watching right now |
| `current.id` | string | `id` of a season or of a special |
| `seasons` | array | The 41 seasons, in broadcast order |
| `specials` | array | Movies, VS movies, V-Cinema, specials (in watch order) |
| `rankings` | array of strings | Season `id`s, best first. Only watched seasons |

`current` only points; it never stores progress. Episode progress lives only in each season's `watched`.

## Season object
| Field | Type | Values |
|---|---|---|
| `id` | string | Lowercase slug, never changes once set |
| `title` | string | Full title |
| `year` | integer | Broadcast start year |
| `era` | string | `"Showa"`, `"Heisei"`, `"Reiwa"` |
| `episodes` | integer or null | Total episodes; `null` = not filled in yet |
| `watched` | integer | Episodes watched, 0 to `episodes` |
| `status` | string | `"planned"`, `"next"`, `"watching"`, `"done"` |
| `rating` | number or null | Axel's rating once finished; scale deliberately undecided until the ranking UI is designed |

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

## Consistency rules
Whoever updates the data keeps these true:
- `planned` and `next` → `watched` is 0.
- `watching` → `watched` is above 0 and below `episodes`.
- `done` → `watched` equals `episodes` (episodes must be filled in by then).
- The item in `current.id` has status `next` or `watching`; only that item may have those statuses.
- Logging an episode = increase that season's `watched` and fix its `status` in the same commit.

The frontend should tolerate `null` values and fields it does not know. It shows progress from `watched`, never from anything else.
