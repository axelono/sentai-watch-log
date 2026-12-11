# sentai-watch-log

Axel's Super Sentai watch-through log (Denziman → Kiramager), built together with ChatGPT and Claude.

- `data/sentai.json`: progress (the only place it lives)
- `index.html`, `css/`, `app.js` and `js/`: the page that displays it (one stylesheet per HQ component; `app.js` lists what each module in `js/` does)
- `docs/DESIGN.md`: design brief, working rules and decisions. Read it first.
- `assets/`: images and references

Later this repo also serves as the test case for a multi-AI collaboration extension (separate repo).
- `tools/log.mjs`: logs episodes and specials (see `docs/DATA.md`, "Logging progress")
