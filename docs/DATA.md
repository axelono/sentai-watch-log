# Data schema: `data/sentai.json`

The frontend may rely on everything listed here. Any change to this schema (renaming, removing or retyping a field, changing allowed values) goes through a pull request that the other AI reviews and Axel approves. Adding a new optional field is fine directly, as long as it is documented here in the same commit.

## Top level
| Field | Type | Meaning |
|---|---|---|
| `current` | object | What Axel is watching right now |
| `current.season` | string | `id` of a season (or of a special) |
| `current.episode` | integer | Last episode watched in it (0 = not started) |
| `seasons` | array | The 41 seasons, in broadcast order |
| `specials` | array | Movies, VS movies, V-Cinema, specials (in watch order) |
| `rankings` | array of strings | Season `id`s, best first. Only watched seasons |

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
| `rating` | number or null | Axel's rating once finished; scale not decided yet |

## Special object (not used yet; proposal)
| Field | Type | Values |
|---|---|---|
| `id` | string | Lowercase slug |
| `title` | string | Full title |
| `year` | integer | Release year |
| `type` | string | `"movie"`, `"vs"`, `"vcinema"`, `"special"` |
| `after` | string | Season `id` it is watched after (or during) |
| `status` | string | `"planned"`, `"next"`, `"watching"`, `"done"` |

The frontend should tolerate `null` values and fields it does not know.
