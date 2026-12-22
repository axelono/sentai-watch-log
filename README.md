# sentai-watch-log

Axel's Super Sentai watch-through log (Denziman → Kiramager), built together with ChatGPT and Claude.

- `data/sentai.json`: progress (the only place it lives)
- `index.html`, `css/`, `app.js` and `js/`: the page that displays it (one stylesheet per HQ component; `app.js` lists what each module in `js/` does)
- `docs/DESIGN.md`: design brief and working rules that hold now. Read it first.
- `docs/KEYS.md`: what every key animation looks like today; `docs/HISTORY.md`: replaced versions, finished jobs and the decision log
- `keys/`: the drawn keys (`vector-keys.js`) and the season-complete key animation (`key-turn.js`, its shared helpers in `key-turn-kit.js` and one theme per season in `seasons/`)
- `robot/`: the robot, the hangar bay and the part install that flies each part to the robot
- `assets/`: images and references

Later this repo also serves as the test case for a multi-AI collaboration extension (separate repo).
- `tools/log.mjs`: logs episodes and specials (see `docs/DATA.md`, "Logging progress")
- `tools/page-check.mjs`: browser check of the page, run by GitHub on every pull request (locally: `npm install`, `npx playwright install chromium`, then `npm run test:page`)
