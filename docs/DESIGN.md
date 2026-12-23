# Sentai Watch Log: design brief

Shared brief for Axel, ChatGPT and Claude. Read this before changing anything. It holds only what is true now (checked against the code and Axel's decisions on 2026-12-21).

- **`docs/KEYS.md`:** what each of the 42 key animations, the EX films, the key drawings and the roll-call scenes looks like today. Before a key, read its table and that season's note.
- **`docs/HISTORY.md`:** replaced versions, old option lists, finished jobs and the dated decision log. Nothing in it is a rule; open it only to find out why something changed.
- **`docs/DATA.md`:** the data format and how logging works.

Axel's newest word wins over this file. When they change a rule, correct the line here in the same pull request and move the old text to HISTORY.md, so this file never holds two answers. When a key is rebuilt, replace its note in KEYS.md and move the old note to HISTORY.md.

## Scope
- Watch-through of Super Sentai from Denziman (1980) to Kiramager (2020): 41 seasons, none skipped. Zenkaiger (2021) comes last as the launch season (see “The ending”), so the data holds 42.
- Includes every movie, VS movie, V-Cinema and special along the way (`specials` in the data file).
- No monster logbook for now (unlike the Ultraman log).

## HQ design

The log is an original Sentai base that you scroll down through, one floor at a time:

- **Roof:** the sign, the count of finished seasons and episodes, and Pause motion.
- **Command deck, 2F:** the roll-call screen with the active season, its premise, its episodes, its specials and the log button.
- **Hangar, 1F:** the original robot in its bay, the workbench, and the details of the season you picked. Browsing a season changes the details while the build follows actual watch progress.
- **Key vault, B1:** the 42 keys in watch order, each in its own glass case with a visible status. `planned` and `next` show **Unwatched**, `watching` shows **On the bench**, `done` shows **Complete**. The cases follow the watch data, so visual changes need no schema changes.
- **Trophy hall, B2:** the rankings, with a switch between seasons and movies and specials. The first three stand on a podium and the rest hang below as brass plaques, each with Axel's one-line note. There is no numeric rating; the order is the rating.

### The living base (Axel's picks 2026-12-20, built by Claude 2026-12-21)

The page is the base, cut open. Every part of the log is a floor (`.floor[data-floor]` in `index.html`): the header on the **roof**, the roll-call on the **command deck**, the robot and workbench in the **hangar**, the key rack in the **key vault** and the rankings in the **trophy hall**. Axel's brief: "go all out on the page itself", and more movement than the calm bay it replaces. The panels inside the rooms are described after this section.

- **Rooms** (`js/base/`): one canvas per floor, right behind that floor's content, scrolling with the page. `engine.js` has the camera: one world pixel is one CSS pixel at z = 0 (the page's plane), the eye hangs in front of the window's middle and only slides, so flat pictures facing the viewer (`e.layer`) are painted once and moved, which is exact perspective. Floors and side walls are strips (`e.level`, `e.side`). Machines are `SentaiKeyTurnKit.canvas.model` meshes on wide screens and pictures of them on phones. Canvas 2D only, no WebGL.
- **One page, two modes.** Over 740 px: about 30 redraws a second, live meshes, a drifting camera, the outside of the base down both sides. Phones: the same rooms from the painted layers, fewer people, and the camera moves only when the page is scrolled. The keys, the send-off and the wing openings play in full on both.
- **Crew**: modelled with the kit, baked to `assets/base/crew-<name>.webp` (three kinds of overalls) by `assets/references/crew-bake.html`. Change a pose there and bake again; the order of a sheet is `SHEET` in `js/base/props.js`.
- **The hangar grows** (Axel, 2026-12-22: "evolve throughout the years, not season by season... divide it in batches where the hangar gets better", and "as more experienced people come in the complexity of the hangar also improves"). Five stages in `looks.js` (`STAGES`, `GROWS`), and the whole base takes its colours from the one it is in. Someone who knows more arrives first, then the room is rebuilt:
  - **0** a cave, two mechanics, the robot in chains; 2 a welder. **5 the steel workshop**, the robot stands by itself; 7 the trophy wall, one medal per finished season; 12 a robotics engineer, who pieces the mascot together on a bench. **15 the assembly line** with robot arms; 17 the mascot is up; 22 a scientist. **25 the glass control room**, the robot's eyes light up; 27 a driver and the team's vehicles; 32 a flight commander. **35 the launch silo**, the roof opens and the robot is powered; 37 the whole team lined up.
  - The **mascot** (an oil drum with a headlight for an eye and a traffic cone for a hat) keeps its shape and is rebuilt with the hangar: scraps, factory shell at 25, hero armour at 35.
  - `hangar.js` draws what the rooms share and the workshop, `stages.js` the other four rooms, `extras.js` who and what joins (`JOINS` has the numbers), `upgrade.js` the four openings: the new room arrives in pieces round the robot, each stage in its own way.
  - On phones the robot covers the middle of the room, so whatever is new goes beside it: on the turntable, on the floor in front, or on the walls left and right of its legs or shoulders. Its wings hide the upper walls from season 23.
  - `?hangar=0` to `42` shows the base after that many seasons (with `?sample` too). The people are baked to `assets/base/team.webp` (`crew-bake.html?team`).
- **Send-off** (`sendoff.js`, "Both, chained"): when a season's key animation has ended, never over it, the key leaves in a glass capsule, a shutter seals the empty socket, the page rides down with the capsule, the vault door swings open, and the key's case closes, bolts and turns its nameplate. The launch key's ends with every case lit. If the base did not open, the key takes the old short flight.
- **Vault door** (`vault.js`): a round bank door on a hinge, over the whole vault floor. The wall is one button (Axel, 2026-12-21: "i want to appreciate the animation so have it so when i tap or click on the door it opens"): press it and the wheel spins, six bars pull in, the door swings out past you with its works showing, and you go in through the frame, 5 seconds in all. It stays open until **Close door**, and the next visit finds it shut. While it is shut the cases are `inert`. The send-off drives it itself (`setDoor`) and leaves it open. Pause motion opens it at once; reduced motion has no door. Paint order at the hinge is straps, pins, door: the pins stand in front of the face, so the door clears them at every angle, and whatever is still behind the wall is clipped to the hole.
- **Wings** (`wings.js`, `remodel.js`): every tenth finished season opens one. 10 launch bay, 20 radar tower, 30 the carrier on two roof docks, 40 command crown. Scaffolding for the next one climbs a storey per season. An opening plays full screen after the send-off; the page then shows the wing for good. `?remodel=` with 10, 20, 30 or 40 plays one (5, 15, 25 and 35 the hangar's) and keeps the base that size until the page is loaded again (works with `?sample`).
- **The carrier's opening** has to feel as big as the other three (Axel, 2026-12-21: "compared to the other two the carrier feels underwhelming", and of the others "i love them"): two docks rise out of the roof, a shadow crosses the base, the ship breaks through a bank of cloud over the crew's heads, longer than the base is wide, sends off three scouts and settles into the docks' jaws.
- **Signs and controls** (`css/controls.css`; Axel, 2026-12-21: "the buttons and headers need a visual update"): everything the page names or lets you press is hardware of the base. A **sign** is a slanted light box in a steel frame: black glass, lit letters, and an enamel cap with the floor's number (`<i>` before the `<span>` in `.nameplate`). Each floor belongs to a ranger, in the order of the header's lamps: roof red, command deck blue, hangar yellow, vault green, trophy hall pink (`--ranger`, set on `[data-floor]`). A **button** is a push key in a steel housing with a lamp: it sinks and the lamp flares. Graphite keys are for looking around, **gold** ones set something going (open the vault, replay, skip). The only red one is the dome on the **launch panel**, the log button: hazard stripes, the season's key in its lock, an amber readout, green once logged. A new button takes `.console-btn` and nothing else.
- **Skip** (`js/skip.js`): every long scene (key animation, ride, wing opening) shows a Skip button, bottom right; Escape does the same. One press ends one scene and the next one plays, so a test can jump to its own part. It finishes the scene's Web Animation clocks behind a curtain, so **anything a new scene waits on must be an animation clock, not `setTimeout`**.
- **Flashes:** none. Light only rises and falls slowly in all of this; keep it that way. **Pause motion** and reduced motion stop every room; reduced motion also skips the send-off and the openings.
- **Roll-call** (Axel, 2026-12-21): one line of premise per season (`js/premises.js`: the first episode's set-up only, no extra rangers, no twists, not shown in the season details), and the tube takes its colours from the season's key (`tuneScreen` in `js/view.js` keeps them readable whatever the paint is). The **header** counts finished seasons and all episodes watched. On phones the **season details** are a sheet from the bottom.
- **Testing:** `?sample`, `?preview=<id>` for a whole season's end, `?remodel=<n>`. **Frame rate:** add `&fps` to any key's preview (`?sample&preview=<id>&fps`, `js/fps.js`). It shows the rate, average, slowest second and longest freeze while the key plays, and a FILM OVER box at the end for a screenshot: averages per act, the five slowest moments with their times, and how much of a frame is the key's own code (the rest is painting). `&res=1.2` tries a softer canvas. `&bench` instead of `&fps` runs a two-minute test (`js/bench.js`): a few moments, each played as it is and then without one thing at a time, ending in one table. Test every key this way on the A32 and a PC before calling it done. A software-rendered browser shows these rooms at about a frame a second; judge smoothness on a real device.

### The panels

The panels are a colorful Sentai command console: silver housings with red enamel, a glowing roll-call tube and banks of ranger-colored lamps. This palette carries through every stage of the base. Each finished season lights its own case in the vault, so the watch-through gradually adds color to the base.

While a season is marked `watching`, its case in the vault stands open and empty and its key is on the workbench beside the part. Selecting a completed season’s key highlights its installed part on the robot. Keep labels and progress readable as live interface elements.

The bay's height is set in `css/hangar.css`. On a wide screen the workbench stands beside the bay, with a wide gap so the parts have room to fly; on phones it lies under the bay, so every part flies up its full height.

The page may be bold: Axel, 2026-12-19: "we should also go all out on the page itself". The older rule that it "stays flat" no longer holds.

### Season keys and the workbench

Each season has a chunky enamel key that installs its assigned robot part. The vault keeps them in a row of glass cases that scrolls sideways, each with the season’s short name (`short ?? title`) on its plate. Every case can be selected, including an empty one.

- Before a season starts, its case shows the key outline and the Unwatched label.
- While the season is marked `watching`, its key sits in the workbench socket beside the assembling part. A stripe of enamel and a lit edge identify the working key. Its open case shows **On the bench**. The key stays in the socket through mid-season specials.
- When the season becomes `done`, the key turns, the part locks onto the robot, and the key rides down to its case in the vault, with a fully colored enamel face, a lit lamp, a brass plate and the Complete label. Selecting that key opens the season’s Hangar details and highlights the installed part. The highlight must be unmistakable: the selected part is filled with the stage's accent colour while the other installed parts are dimmed; the workbench workpiece stays visible. On phones, tapping a key brings the robot into view so the highlight can be seen.

The watch log drives assembly and installation automatically. On each visit, compare the completed season IDs with those last seen in this browser, saved in `localStorage`. Play the key turn and part lock once for each newly completed season, then remember the current set. On a first visit or when storage is unavailable, show the current assembly directly. Track the sample and real logs separately so switching between them cannot trigger an installation. To watch an install again without changing anything: every season's details have a button that plays its install (**Replay install** once finished, **Preview install** before), and `?preview=<season id>` (e.g. `?preview=dynaman`, works with `?sample` too) plays that season's install once on the real HQ. Both restore the real vault and robot when the landing ends and never touch `localStorage`. Browsing changes the selected details and highlight while the workbench continues to follow episode progress. In the sample, fourteen finished keys are in the vault and Kakuranger’s key is on the workbench beside the boot shells at 20 of 50 episodes.

### Hangar robot

Source: `robot/vector-robot.js` (`SentaiRobot.render(installed, { highlight, ghost, cradle })`), preview `assets/references/robot-vector-stages.html`. Front view; all 41 approved parts in install order, each its own layer, found by `[data-part-number="N"]` (with `data-part` holding the name) inside that robot's own SVG, since ids are unique per render, drawn in the keys' metal and enamel. Draw order is separate from install order, so armour always sits over the frame and the thruster wings behind the body. Growth: a lone spine in a service cradle (a Hangar prop, gone once the leg frame stands), an exposed skeleton through part 9, the cobalt chest at 10, armour broadening the robot through 20, then trims, wings, crest and finally the ignition lights at 41. Each part keeps its enamel colour once installed (the cobalt shin plates stay cobalt under the later rails).

### Hangar bay

The room behind the robot is the living base's hangar (“The hangar grows”). `robot/hangar-bay.js` (`SentaiHangar.scene`) only draws the robot in its 400 × 560 box on the page, and the evening outside once it has launched; its three era bays are left for the preview `assets/references/hangar-eras.html`.

### Part install (season complete)

Source: `robot/part-install.js` (`SentaiInstall.create({ stage, robot, part, bench, accent })` with `outline()`, `fly(fromPt)`, `done()`, `destroy()`), preview `assets/references/part-install.html` (any keyed season; Gingaman and the collar by default). The workpiece on the bench is a copy of the robot's own part layer, so the piece on the bench is the piece that lands; the real part stays hidden until the copy lands exactly on it. The key's own animation lives in `keys/key-turn.js` (`SentaiKeyTurn.mount(holder, id, { accent })`, then `play({ onSeal })`, with each season's theme in `keys/seasons/`) and uses only the shared key layers, so every key gets it. Sequence, about 3 s: the key seats behind the socket lip and turns in 3D with its metal edge showing mid-turn (about 1 s); its seal lights; the lines charge and the milestone enamel floods outward from the seal, the marks pop and a glint sweeps the bow; a thin era-colour outline marks the landing point; a glint runs from the seal across the piece as it lifts; the piece arcs to the robot (lift and flight about 1 s), paired parts that sit either side of the centre line split left and right just before landing; an era-colour trail follows the arc; it snaps in, the outline disappears on contact, a short impact ring marks the landing and the part flashes once; the bench lamp pulses and settles green; the key lifts out of the socket and rides down to its case in the vault, which turns Complete (“The living base”, above). Playback locks the controls until it finishes. On phones the bench lies under the bay; on a short landscape screen the two go side by side during an install, so the bench and the landing point are visible together. Reduced motion goes straight to the installed part and the green lamp.

**Every season now has its own animation, so the short sequence above is the fallback:** it plays when a season's file fails to load. The season's theme takes over the click, the flight and the landing, and runs for as long as it needs.

**Where a theme lives.** `SentaiKeyTurn.themes[id]`: `charge` or `afterFlood` runs on the key, and `flight: { duration, cue, route or path, trail, land }` is passed to `SentaiInstall.create({ flight })` for the part's trip. Each season's theme is its own file, `keys/seasons/<id>.js`, which adds itself to `SentaiKeyTurnKit.themes`; shared helpers are in `keys/key-turn-kit.js` and `keys/key-models.js`; `keys/key-turn.js` keeps `mount()`. Pages load the kit, then `keys/key-turn.js`; the season files are not script tags. `SentaiKeyTurn.load(id)` fetches `keys/seasons/<id>.js` just before that season's key plays and resolves once its theme is in, or with the generic animation if the file fails or takes over 15 s; `SentaiKeyTurn.preload(ids)` fetches seasons while the page is idle. The HQ preloads the seasons installing on this visit, a `?preview=` season and the season being watched, plus any season picked in the vault, so a visit downloads only the season files it may play. A new season's id goes in the `SEASONS` list in `keys/key-turn-kit.js`.

### The ending (Axel, 2026-12-15)

The watch-through doesn't stop at Kiramager: Axel will rewatch **Zenkaiger** last. Kiramager's part completes the robot; **Zenkaiger's key is the launch key**. It installs no part: its season-complete moment *is* the finale, the finished mecha launching off to fight, and it fires when the last thing in the log is done (Zenkaiger and the specials after it). That makes 42 keys for 41 parts. **Wiring:** Zenkaiger is the 42nd season in the data with `launch: true` (DATA.md); it counts as complete once it and the specials after it are done; the HQ numbers parts over the other 41 seasons, its bench shows the finished robot filling up as the season is watched, and its install runs `SentaiInstall.launch()` (`robot/part-install.js`): the key turns, the theme's `flight.trail` plays for its duration with no piece, then `flight.land` plays the launch and calls `launched()` once the robot has left the bay. **After the launch the robot stands outside** (Axel's pick): `SentaiHangar.scene(..., { outside: true })` draws it on a launch pad at dusk with the fused city behind, and the HQ keeps showing that from then on. The animation itself is “Zenkaiger · The Day the Sky Turned” in KEYS.md.

### EX Theatre

The bonus films live in `extras/` and share a player. They never change the rack, launch, part count or progress. Each film uses the supplied SVG key with a detachable ornament, then mounts it on the HQ robot inside that film. Scrub to any frame, use the act name to skip ahead, or append `&speed=0.25` for a slow pass. The player stops its clock in a background tab and waits for Play when reduced motion is on. The two films so far, King-Ohger and Donbrothers, are described in KEYS.md.

### How we make the key animations (playbook)

For Claude's threads and for ChatGPT through Codex alike. All 42 keys are built, so a job is now a rework, a polish pass or a bug fix. The freeze on finished keys ("Final keys", 2026-12-11) is over: Axel lifted it on 2026-12-16 ("after seeing how much better the svg and canvas animations are we are 100% revisiting the previous keys").

#### Every key

- **Season identity comes first (Axel, 2026-12-21).** Every animation should capture what makes its season special, including its premise, personality, world, character dynamics and emotional tone. Visual motifs alone are insufficient. Environments should actively participate in the story, and each animation should build toward a distinctive spectacle.
- **The identity test:** Could this animation belong to another season simply by changing its colors and symbols? If yes, the concept needs more work.
- **Its own signature moment (Axel, 2026-12-19).** "what made gogofive so special wasn't just that it was 3d but that it was unique"; "have the themes of the season be the protagonist not just be the whole basis of it". They praised ChatGPT's keys because "every key has it's topic and tries to do something different". Name the one moment no other key has before building anything.
- **The premise, in its spirit (Axel, 2026-12-20).** The premise "was taken too literally before": take what the show is about, not a recap of its first episode. Premise first, visual motif second, spectacle third. The click, flight and landing tell one connected story, the flight has a turning point of its own, and the strongest payoff is saved for the landing. An emotional ending is optional: a stunt, a joke or a decisive victory can carry it just as well.
- **A named closing shot (Axel, 2026-12-20).** "we have to be specific or else we are gonna get into repeating patterns again". Agree the exact last shot before building, and check it against the last shots in KEYS.md.
- **No spoilers.** Axel is watching in order, starting with Denziman. Use the premise, the first episode and the device the team starts with. Never mention milestone notes, `enamel_episode`, later warriors, later mecha or later plot, in the animation or in chat.
- **No rapid or repeated full-screen flashes.** They are "not great for my eyes" (Axel). Light builds and settles; a flicker stays on the bolt or the lamp that makes it, never on the whole screen.
- **The whole team (Axel, 2026-12-11).** When the members each have their own animal, beast or motif and the key's emblem stands for only one of them, usually the red, show the others too, through their animals, motifs or colours, or one element per member. That doesn't call for the rangers in person: see “Only if justified in the brainstorm”. Seasons with one shared theme don't need this.
- **Its own monster (Axel, 2026-12-21).** It "doesn't have to always use the same monster model but can use it as a base".
- **Seasons that share a theme must look different (Axel, 2026-12-12 and 13).** Lean on each season's premise (who the team is, their job, who they fight) and on the device they start with, never a later power-up. Set so far: GoGoFive is rescue against demons, not cars; Turboranger has the race, Carranger the garage, and Go-onger avoids both; Kyuranger is a pinball table, with its constellations as the lights to hit, so it never looks like a flat star chart. Shinkenger may use ink and brush: the old ban is lifted (2026-12-20).

#### Only if justified in the brainstorm

Axel, 2026-12-20: "some of the rules can get a 'only if justified in the brainstorm'". None of them is a default and none is banned. Say in the plan why this season needs it.

- **The Sentai themselves (Axel, 2026-12-21):** the rangers appear in the animation, in or out of their suits, only when the plan says what this season gains from having them there. The season's theme carries the key by default.
- **A transformation scene:** "having the rangers transform every animation was unnecesary fluff in many of the animations".
- **The part going through a tunnel:** only when the place really is a passage.
- **A chase or follow shot:** "it has to come with a justification why we are following something". Boukenger's temple is the good example.
- **A hint at the extra ranger:** never with a colour or an identity. Many keys already end on an empty sixth place.
- **An ending beam across the whole map:** it is Ohranger's, "the best ending out of any of the keys".

#### Quality

- **References:** Dekaranger for a rework on the modelled kit ("an upgrade from top to bottom", 2026-12-21), Ohranger for the ending, GoGoFive for a real place in 3D. The Flashman key Axel set as the bar on 2026-12-18 was the version before the current one: `git show 856057e:keys/seasons/flashman.js`.
- **What the bar means:** depth and camera (vanishing points, banking, parallax), gradients with highlights, many particles, shaded bodies. No flat side views and no stick figures.
- **Quality before cost and before speed.** "i prefer the better animations than having fewer keys done"; "i prefer quality over performance" (2026-12-21). Don't cut looks for the phone's frame rate. Speed gets its own week later.
- **Fewer, bigger moments (Axel, 2026-12-21).** "some of the tweaks were a bit barely noticeable". Make a change clear at phone size, let it act on real objects, and place it at "necessary moments in the animation", not on every beat.
- **The kit is a toolbox, not a template (2026-12-19).** Axel: "the engine and models after a certain point look cheap". Build the season's own centrepiece from the shapes, and add to the kit only what this key needs, written so another key can reuse it.
- **Canvas and SVG, no WebGL (Axel, 2026-12-21).** SVG for the designed shapes (the key, the parts, emblems, outlines); canvas for energy, light and scenery that may come out different every run.

#### Staging that has worked

- **One world.** The click builds the season's world, the flight carries the part through it and the landing finishes in it. A flight is one continuous line, not two ideas stitched together (Bioman's helix and bloodstream had to be merged).
- **Hand-offs.** What matters stays on screen across the acts instead of vanishing and coming back (the flight's trail cleanup runs before the landing starts, so it can leave the pose for the landing to pick up). One object carried through all three acts is one way to do it, and many keys already use it, so don't reach for it by default.
- **The whole window.** Acts are page-scale (`pageLayer`, `theatre()`), never boxed in the key or the bay.
- **Landing:** show the robot early, with no long empty pause before it appears, and hide the hangar from the start so the bay blends into the key's world.
- **Length is never a reason to cut a beat.** It is a milestone reward, watched once when a season is finished: "i don't mind how long it takes" (Axel). Three acts of roughly 45 to 60 s are normal and an anniversary key runs longer. Give the favourite beats screen time and hold the payoff long enough to read.
- **Don't stack.** Each effect earns its place; Axel cuts extras when there are "enough". Avoid counted three-beat patterns (three pulses, three hits).
- **Things enter from off screen,** not by popping out of the key and going back into it again and again (Bioman).
- **Every prop does its job and reads as what it is.** A stamp leaves its mark (Fiveman's stamp prints the full marks), teeth are attached to the jaw, claw marks look like claw marks, a constellation is shaped like the part it stands for.
- **Even proportions.** Mirrored pairs and paired props match (Jetman's wings, Dairanger's gate doors meet in the middle of the page).
- The finished robot stays hidden until its own parts are in.
- **Filters are allowed** (blur, drop-shadow); keep them off very large or fast-moving shapes. Flicker has always turned out to be a code issue, not a weight issue.
- Draw from the motif and the title (Flashman means supernova), premise only.

#### Process

One key, one fresh conversation, started from a short brief, this playbook and the season's note in KEYS.md.

1. **Read** the key art in `keys/vector-keys.js`, the part in `robot/vector-robot.js` (its name, and whether it is a mirrored pair, which splits the flight in two), the season in `data/sentai.json`, and the table in KEYS.md for what is taken. **Use the part the log installs:** the season's position in the log, not its broadcast number.
2. **Agree the plan before building.** Claude's keys from Timeranger to Kiramager already have a rework plan, or at least one core idea, agreed with Axel on 2026-12-20; it is in Claude's project notes, not in this repo, so ask Axel if you can't see it. ChatGPT builds Gokaiger and Zenkaiger. With no plan yet, send one lean list of options in a single message: multiple choice ("because i often end up using two"), with villain beats and any extra ranger hint inside the act options. Say up front what you can check yourself. Build only what they pick, and push back when you disagree.
3. **Build** in `keys/seasons/<id>.js`. If it uses `canvas.model`, add the id to `MODELLED` in `keys/key-turn-kit.js`.
4. **Test:** `node --test tools/*.test.mjs` and `node tools/validate.mjs`; play all three acts at a phone size (390×800) and a desktop size (1400×900) in Chromium, reduced motion and cleanup included. The test browsers draw without a graphics card and can take a second a frame in heavy scenes, so don't spend long profiling a stall: name the spot and ask Axel to watch it on their phone. Say what you couldn't check.
5. **One pull request per key**, on `claude/<id>-…` or `codex/…`. The report has a preview pinned to the full head commit near the top: `https://raw.githack.com/axelono/sentai-watch-log/<full sha>/index.html?sample&preview=<id>`. `assets/references/part-install.html?season=<id>&speed=0.25` plays it at quarter speed. Send a new link after every push and update it in the pull request. Name the tweaks that are subtle.
6. **One preview, one round, one fix pass.** Axel sends all their comments together.
7. **Merge only on Axel's word** (squash). When main has moved, merge main into the branch; don't rebase.
8. **Update the docs in the same pull request:** replace the season's note and its table row in KEYS.md, and move the old note to HISTORY.md.

#### Code habits that avoided bugs

- Time everything on the animation clock (a WAAPI animation's `currentTime`, or `drAfter`-style helpers built on it), never `performance.now()` or plain `setTimeout`, so `?speed=` slows the whole thing evenly.
- A delayed animation whose first keyframe is visible uses `fill: 'forwards'`, not `'both'`, or it shows before its delay. Keyframe offsets must rise.
- Size everything from the window (`Math.min(vw, vh)`), and check both phone and desktop sizes.
- Reduced motion adds nothing: every custom act checks it and skips.
- Each act returns a stop function that can be called at any moment (a replay or a skip stops the run that is playing), and cleans up after itself.
- Wrap each act's frame so that a frame that throws is skipped, not the act. Unwind the canvas with `save()` and `restore()`; never `setTransform(1, 0, 0, 1, 0, 0)`, which loses the canvas's pixel scale.
- Guard any outline or shape the camera can clip: `proj()` gives null behind the near plane.
- Check the hand-off between acts at both sizes; that is where a part jumps or the world blinks.

#### The shared kit

`SentaiKeyTurnKit.canvas` in `keys/key-turn-kit.js`. `stageLayers()` returns `{ w, h, unit, vector, play }`: two canvas planes with the SVG between them on one Web Animation clock (`play(duration, (back, front, seconds) => …, release)` handles pause, speed and cleanup). `theatre()` is the staging for a three-act key, in units where the window's short side is 1000 and the middle is the origin. Beside them: `phase`, `ease`, `rise`, `gate`, `noise`, `mix`, `shift`, `polar`, `tau`, `line`, `poly`, `disc`, `fade`, `glow` (a cached radial sprite, cheap on phones), `pose`, `box`, `ring`, `label`, `path` and `caretaker()` (Denziman's dog, shared with Zenkaiger). A season destructures what it needs (`const { stageLayers, glow, rise } = root.SentaiKeyTurnKit.canvas;`) and never copies these helpers.

#### Building for depth

Techniques from Hurricaneger's rebuild (2026-12-18), which Axel judged "a lot better than going for the plot beat for beat". Working examples are in `keys/seasons/hurricaneger.js`.
- **Depth and camera:** every act has a near, middle and far layer that move at different speeds; flights race into a vanishing point that drifts, with the camera banking by rotating the context around it; big shapes (funnels, rings, orbs) are drawn in a back pass and a front pass so figures and parts sit inside them.
- **Shading:** no flat fills on anything that matters. Use a three-stop `fade()` (light, base, deep), a thin white rim on the lit edge, and `glow()` behind light sources. Shaded figures (`ninja()` in Hurricaneger: gradient body, shaded far limbs, rim-lit head, scarf with a gradient tail) instead of flat side views or stick figures.
- **Density:** hundreds of particles per scene (debris in funnels, 70 tunnel streaks, speed lines, leaves, dust), each with its own seeded speed, size and shade. Hurricaneger draws about 3,700 calls a frame and runs smoothly; that is a fair budget.
- **Light and sky:** a sky gradient that changes over the act (storm to dawn), lightning that lights the clouds' rims, god rays from the sun, and a wipe (mist, light) between acts.
- **Motion:** speed changes through `ramp()` so spins and travel ease in rather than jump; big beats get a hold of a second or two; things enter from off screen.
- **Kit helpers (lifted from Hurricaneger into `SentaiKeyTurnKit.canvas`):** `rgba`, `light`, `deep`, `frac`, `curve` (quadratic point), `ramp`, `cloud`, `bolt`, `streaks`, `puffs`, `ribbon`, `vortex` (two-pass 3D funnel, with a `bit` callback for its debris) and `tunnel` (vanishing-point rings and streaks). Season-specific figures and props stay in the season file.

#### 3D city / perspective camera

`SentaiKeyTurnKit.canvas.space`, from the GoGoFive rework, which Axel called "your best work yet"; read `keys/seasons/gogofive.js` for it in use. Use it when a key needs a real place to fly through (streets, a hall, a landscape) rather than flat layers.
- **Camera:** `camera(pos, yaw, pitch, roll, { f, near })` or `aim(pos, at, roll, opts)` returns `P` with `view`, `screen`, `proj` (null behind the camera), `horizon` and `pos`. World units: x east, y up, z north. `f` 700 suits the 1000-unit short side; bank by rotating your contexts by `roll`. Fly the camera between two `aim()` shots with `rise()` so cuts ease in.
- **Drawing in the world:** `face()` for flat polygons (roads, floors, walls; fill can be a function of the screen points for a gradient), `seg()` for lines, `ringOn()` for circles on the ground, `farPoint()` for sky objects that never get closer, `vfade()` for a three-stop vertical gradient across a polygon. All clip at the near plane.
- **Boxes:** `blocks()` lays out a grid of boxes (skip streets and squares, give each a height), `inView()` culls one, and `solid(c, P, box, look, depth)` draws it shaded on three sides and the top, with windows batched into four fills per face. `look.pal` is three colours (dark, wall, rim); `nightPal(heat)` is GoGoFive's night city warmed by fire. `look.map` turns the tops into blueprint blocks (GoGoFive's dispatch map tilting up into the city). A box's `xf` maps its corners, to tilt or bend it (the leaning tower).
- **Order:** push `{ d, draw }` items (use `depthKey(P, point)` for d) and call `paint(items)` to draw far to near. Sky first, then ground, then the sorted items, then additive particles on the front plane.
- **Budget:** faces under 6 square units are skipped and windows only show on faces 40 units tall within 1500 units, which keeps about 900 boxes at roughly 3,000 draw calls a frame. Batch any repeated small shapes (windows, far lights, dust) into one path per colour.
- **Keep it distinct:** GoGoFive already owns a city at night (fire and map pins). A later key using `space` needs its own place, time of day and light.

#### Figure and mecha rig

`SentaiKeyTurnKit.canvas.rig`. For anything with a body: members, a giant robot, a monster, a big cast. New work should prefer `canvas.model`'s figures (below), which use the same poses, places and joints with more detail. Demo: `assets/references/kit-rig-light.html` (`?scene=nine|giant|poses`, `?speed=0.25`, `?t=12` holds a frame).
- **Bodies:** `figure(kind, { look, tall, build })` with kind `'ranger'` (rounded limbs, block torso, visor, chest V, belt), `'mecha'` (all boxes, shoulder pads, V crest, visor with two lit eyes, chest emblem, knee plates, wrist bands) or `'brute'` (bulk, horns, back spikes, claws, mottled hide, glowing eyes). 15 bones (`hips`, `chest`, `head`, `arm`/`fore`/`hand` and `leg`/`shin`/`foot` with L and R; mechas add `padL`/`padR`). A figure stands on y = 0, faces -z, is about 185 units tall at scale 1, and its L side is at +x.
- **Look:** `suit`, `trim`, `dark`, `accent`, `visor`, `eye`, `horn`, `light` (a world direction toward the light) and `haze` (`[colour, from, to, most]`, fades toward the colour with distance so a giant sits in the air). `look.decorate(c, part, t)` adds a season's own detail to any part (`part.name`, its screen ends `a` and `b`, `n` across it, `unit` per figure unit, `faces.front` etc. on box parts).
- **Shading:** rounded parts are tapered capsules shaded across their width toward the light (three stops, a rim line on the lit side); box parts shade each face by the light and get a lit-edge highlight; parts behind the figure's middle go a little deeper. Under about 34 px tall a figure drops to flat fills and no trim, so a crowd stays cheap.
- **Poses:** `poses` has `stand`, `ready`, `point`, `henshin`, `victory`, `leap`, `kneel`, `punch` and `roar`. A pose is `{ bone: [rx, ry, rz], root: [dx, dy, dz] }` (rx swings forward, rz swings out for L); author L and mirror it with `sym()`. `blend(a, b, u)`, `track([[t, pose, hold], ...], t)` (eases between keys, holds for `hold` seconds), `cycle('run' | 'walk' | 'idle', phase)` and `idle(pose, t, seed, amount)` (breathing so nobody stands like a statue).
- **Placing:** `draw(c, P, { x, y, z, yaw, scale }, pose, t)` where P is a `space` camera or `flat(f, ground)` for a theatre stage (ground y = 0 sits at screen y `ground`; z pushes back). It returns `{ depth, joints }` with screen points for every bone's end (`joints.head`, `joints.handR`, `joints.footL`…) so beams, glows and props can follow the body. `face(from, to)` gives a yaw; `formation(n, { kind: 'arc' | 'line' | 'v', spread, depth, at, look })` places a team; in a `space` scene push each figure as `{ d: depthOf(P, place), draw }` for `paint()`.
- **Guards:** a part with an end behind the near plane is skipped (the camera-clip lesson), and a part that throws is skipped with one console warning, never the frame. Wrap each act's frame as before.
- **Scale:** a giant reads as giant from a low camera (y 60 to 200) with `space` blocks at its feet and `haze`; give it a three-quarter turn toward the camera, since a box robot seen straight from the side is thin.

#### Modelled objects

`SentaiKeyTurnKit.canvas.model`, in `keys/key-models.js` (2026-12-21): real depth and detail in the models, and faces lit by the light. It is a second file so a normal visit doesn't download it: add a season's id to `MODELLED` in `key-turn-kit.js` and `load()` fetches it first. It adds to the kit and changes nothing in it, so a key that doesn't call `canvas.model` looks as it did. Still plain canvas. Build each season's own objects from the shapes, and don't let two keys share a set. Demo with a before/after line to drag: `assets/references/kit-models.html` (`?scene=city|team|bench`, `?t=12`, `?wipe=0` to `1`).
- **Shapes:** `block(w, h, d, m, { bevel, sides })` (rounded edges; a side can have its own material, picture or detail), `lathe(profile, n, m, { hard })` (anything turned), `loft(sections)` (a body through cross sections, with `mesh()` and `patch()` for a raised strip that follows it), `tube(points, r, n, m)` (cables, horns, rings), `plate(outline, depth, m, { bevel, fan })`, `ball`, `surface(p(u, v), …)`. Combine with `join`, `move({ at, turn, scale })`, `mirror`, `warp` (taper, bend) and `over(mesh, bias)` for a band or badge that must win over the surface under it.
- **Materials:** `mats.matte | paint | plastic | metal | glass | cloth | glow (colour, options)`, or `mat()` for your own: `spec`, `gloss`, `metal`, `rim`, `emit`, `wrap`, `alpha`, `two`.
- **Light:** `lamps({ sun, sky, ground, amb, rim, env, haze, points })`. Every face is lit by its direction to each lamp, and corner to corner, so a rounded object shades smoothly. A point lamp takes `at`, `col`, `power`, `reach`, and `aim` + `cone` to make it a spotlight. Move or dim it as the scene plays. No flicker or strobe.
- **Surface detail:** `texture(w, h, painter)` paints a picture once; `grain.wood | paper | stone | marble | hull` are ready painters. `details.panel | rivets | vent | inlay | all` draw on a face in perspective. `drawing(svg, w, h)` turns a key or the robot into a picture. `sheet(c, P, p(u, v), front, { back, L })` is a bendable picture: a turning page, a flag, a poster; it takes the lamps too.
- **Drawing:** `draw(c, P, mesh, { at, turn, scale }, L)`, or `item()` for a scene's `paint()` list. `shadow(c, P, mesh, place, L, { from, size, level })` throws a real shadow on a floor, softer the further it falls; draw it before the object. `spill()` is a pool of light on a floor in perspective.
- **Figures:** `figure(kind, { look, tall, build, add, drop })` has the rig's poses, places and joints with kinds `'ranger'`, `'mecha'`, `'brute'` and `'person'` (a civilian: face, hair or cap, jacket). `look` colours may be full materials; `add: { boneName: mesh }` hangs a season's own pieces on a bone; `drop` leaves off built-in ones (`'face'` takes off a person’s eyes, brows, nose and lips so a season can hang its own; on a face this simple, eye whites and teeth read as creepy, so prefer plain dark eyes and a closed smile, Axel 2026-12-22). `shadow()` on a figure casts all its parts together. `draw(…, { also: fine => parts })` paints extra parts as one body with the figure (Dekaranger's second pair of arms and the cuffs on the culprit's wrists). **A kind is a base, not a cast member:** don't reuse the same monster model from key to key; start from `'brute'` if it helps, then give each season its own creature (Axel, 2026-12-21, after Dekaranger).
- **Buildings:** `tower()` takes `solid()`'s arguments plus `sun` and `glass`: window bays, storeys, piers, cornice, roof plant.
- **Night city (added with GoGoFive, 2026-12-21):** `highrise(c, P, box, look, depth)` is a building lit by lamps (`look`: `col`, `lit`, `lamp`, `style` 0 to 3, `burn(p)` for windows on fire, `map` to fade it into a blueprint, `B` or `L`). `flames(c, x, y, w, h, t, …)` is a calm fire with no strobe. `puff(seed, colours)` makes a smoke, foam or cloud sprite once and `billow()` draws it.
- **Rooms:** `slab(c, P, corners, m, B, { nu, nv, tex, cut })` is a wall or floor that takes the light patch by patch; draw its seams with `face()` or lines, because a texture's straight lines bend on a steep wall. `crate(c, P, box, m, B)` is a cheap lit box.
- **Lamps in bulk:** `beams(L, eye)` readies a set of lamps and `shine(m, normal, point, B)` lights one point. Pass `{ beams }` to `draw()` with only the lamps near an object.
- **The bay's robot:** `robot(parts)` with `robotLook()` and `robotAt(x, y, z)` gives the hangar robot as armour with that many parts installed, for a landing in depth. `crown(outline, depth, m)` is a faceted plate.
- **The bay's robot with joints (added with Go-Busters, 2026-12-21):** `robotRig(parts, { add })` is the same armour cut at its joints. It takes the figures' bones and poses (in the robot's own units), stands on its lowest sole whatever the legs do (`pose.lift` takes it off the ground), hangs a season's own pieces on a bone with `add`, and `point(J, bone, p)` says where a point of it has gone. In a rest pose `{}` it is `robot(parts)` exactly, so it hands over to the drawing. A negative `rx` on the chest or head leans it forward.
- **Planets, a black hole and a dot screen (added with Kyuranger, 2026-12-22):** `raster(w, h, (u, v, out) => …)` paints a picture pixel by pixel and `fbm(x, y, …)` is smooth noise for it (clouds, gas, dust lanes). `globe(c, P, at, r, picture, { R, L, air, gloss })` wraps a picture round a ball that turns and takes the lamps: planets, moons, a painted ball. `blackHole(c, P, at, size, { R, t, spin, power, warm })` is a black hole from any angle: light really bends round it, so the far side of the disk shows over the top, and the disk turns ring by ring. `lens(c, x, y, ring, reach)` bends what is already on the canvas round that point; call it just before. `dotMatrix(cols, rows)` is an amber dot screen: `show(frame, paint)` turns anything you paint into dots and `pic` is the picture to put on a face.
- **A kaleidoscope (added with Flashman, 2026-12-22):** `kaleido(c, pic, R, { n, res, spin, dim, clear, slip })` lays one painted wedge round the middle in 2n mirrored copies. Paint the wedge once, a little past its edges; every further reflection is slightly darker, as in a real one, and `slip` lets single mirrors slide out of true. `solidsOf(mesh)` gives the separate solids of a joined mesh, to bring a robot in piece by piece.
- **Budget:** a figure is about 900 drawn faces close up and 350 at a distance (it drops by itself under 170 px tall). Aim for under about 5,000 draw calls a frame; quality comes before phone speed, but a frame that takes a quarter of a second stops reading as motion. `node --test` checks that every shape faces outward.

#### Soft light

**Soft light (`SentaiKeyTurnKit.canvas.soft`, 2026-12-19).** Calm light only: Axel finds rapid or repeated full-screen flashes "not great for my eyes", so there is no flash helper and none should be written in a season file. `bloom(c, x, y, r, col, a)` (halo, body, white core), `aura(c, shape, col, a, width)` (a glowing edge round a Path2D, a point list or a path-building function), `shafts(c, x, y, { angle, spread, length, n, width, col, a, t, seed, motes })` (god rays that drift and breathe on periods of 7 s or more, with dust), `pool(c, x, y, rx, ry, col, a)` (a light pool on the ground), `wash(c, X, Y, col, a)` (a whole-stage tint, alpha capped at 0.35), `lightUp(t, a, b)` and `swell(t, a, b, c, d)` (smootherstep build-ups and fades), `breathe(t, period, depth)` (never faster than 2.5 s, never deeper than 0.4) and `calm(rate)`, a slew limiter (`const lim = calm(0.8); lim(target, t)`) for any light value that might otherwise jump. Big moments build light over a second or more and hold it; a cut to white is not used.

### Roll-call scenes

Each season gets a CRT line drawing in the roll-call screen. Draw it in the greens below; the page then recolours it to the season's own colours (the `#tube` filter, `tuneScreen` in `js/view.js`). Green CRT linework (`#7be79a`) with subdued green shading where it helps the subject read, `viewBox 0 0 360 128`, horizon around y 118, everything kept right of x 144, because the screen only shows that part. Premise only, like the keys; overlap with the key's world is fine. Animate details of the chosen subject, such as spray where the waterfall lands or reflections below the rising sun. Each has a little looping life (CSS in the SVG), scoped to its root class `.scene-<id>` with its own keyframe prefix, because the drawing is inlined into the page (`js/scenes.js` fetches only the active season's file) and its style becomes page-wide. Under Pause motion and reduced motion everything stops and every element stays visible. Add a season by drawing `scenes/<id>.svg` and adding the id to `SCENES` in `js/scenes.js`. Review them all at `assets/references/scenes.html` (`?still` freezes them).

**Canvas effects layer (Axel's pick after the formats comparison, `assets/references/scene-formats.html`).** A transparent canvas sits over the SVG scene for what line art can't do: rain, a new random bolt each strike, sparks. The SVG keeps its CSS life underneath. Effects live in one library, `js/scene-fx.js`; a season only declares which it uses and where, in scene units (`FX.denziman = { rain, bolt: { to: [281, 28] } }`). It runs at ~30 fps and only while the roll-call is on screen; Pause motion, reduced motion, a background tab and an install stop it and leave one still frame. Every scene shows through the same window, `viewBox="144 0 216 128"`. Level of detail: Kakuranger's (layered ridges, dark fills under the lines, a phosphor scanline pattern on light sources).

**A new or redrawn scene** has layered depth (a far ridge in the dim green, mid cliffs or buildings with dark fills `#113b30`/`#174633` and hatching, a ground or sea strip, foreground detail), lines in `#7be79a`/`#a5f3af`/`#5fab88`, the phosphor scanline `<pattern>` on light sources (moon, sun, screens, domes) and ids prefixed per season, inside y 0-128, with the bottom faded like the left edge. It gets a steady canvas effect (`atmosphere` in `js/scene-atmosphere.js`) and one **signature event** (`EVENTS` in `js/scene-events.js`): at random intervals, shaped differently every time, with a build, a hit and an aftermath, and touching the drawing at the peak. Events are local bursts, rings, streaks and beams, never a full-screen flash. Effects are general and take parameters; nothing season-specific goes in the loop. Each draws a sensible still frame for Pause motion and reduced motion, one canvas per scene, and nothing runs while hidden, paused or during an install.

All 42 scenes are drawn and have their event; KEYS.md lists them. Check one at 412×915 on the sample's "Preview scenery" picker and in `assets/references/scenes.html`.

### Key art style (current)

Decided by Axel on 2026-12-09.
- **Vertical keys.** Bow on top, blade pointing down into the socket, so the key turns in place on the workbench.
- **Vector, built in layers** (inline SVG or canvas), not raster images. One drawing per season covers both milestone states, stays sharp from workbench to rack size, and keeps all 42 keys consistent.
- **Layers, in order:** shared blade and neck (identical for every season) → bevelled metal frame in the season's bow silhouette → base enamel → detail layer (traces or ornament lines) → main detail → member marks (one per core member at the season's start) → sixth socket with rim and glint.
- **Milestone states:** before the milestone the detail layer and main detail are bare metal and the socket is empty and dark; after it they take the second enamel, the socket fills and the glint appears. Finished seasons always show the after state.
- **Look:** clean and stylised with soft metal gradients, enamel shading and a highlight edge; no photoreal texture or 3D rendering.
- **Source:** `keys/vector-keys.js` holds the drawn keys (`SentaiKeys.renderKey(id, 'after' | 'before' | 'empty')`), all 42 seasons from Denziman to Zenkaiger; previews are `assets/references/vector-keys-*.html` and `zenkaiger-key.html`. Every layer has an id (`blade`, `frame`, `enamel`, `lines`, `emblem`, `marks`, `socket`, `socket-core`, `glint`, prefixed per key) so the season-complete animation can drive them. A design may set `split` for a two-tone enamel or `bare` for emblems that stay gunmetal until the milestone (Lupinranger VS Patranger uses both). The motifs and colours season by season are in KEYS.md.
- **Milestone (decided by Axel):** the detail turns to the second enamel when the season's extra warrior arrives, stored as `enamel_episode` in the data (see DATA.md): the first episode where the extra warrior fights as part of the team, not their first appearance. Extra heroes who aren't technically rangers count. A season with no extra warrior uses the debut of its second main robot, or a major power-up if there is none. The UI never reveals a milestone before it is reached, and the episode numbers are kept out of chat summaries for the same reason.

### Active watch season

Use the season marked `watching` for the roll-call screen and workbench, or the season marked `next` when there is no `watching` season. When `current.id` points to a mid-season special, the season marked `watching` stays active and the special appears in the specials progress. If neither a `watching` nor a `next` season exists, use the first unfinished season in log order, or show the finished HQ state once all seasons are `done`.

### Growing with the log

The base changes with the number of finished seasons, never with the era of the season being watched (Axel, 2026-12-22: Showa lasts nine seasons, Heisei thirty and Reiwa three, so that change "doesn't work that much"). The hangar is rebuilt at 5, 15, 25 and 35 (“The hangar grows”) and a wing goes up outside at 10, 20, 30 and 40. A season's own year and era still show on the roll-call and in its details.

### Robot assembly

One original HQ robot grows across the 41 seasons from Denziman to Kiramager. Each season contributes one permanent part. While a season is being watched, its part assembles on the workbench as the watched episode count rises; finishing the season's episodes installs it and frees the workbench for the next one. The robot is complete at the end of Kiramager. Parts vary in size, from major assemblies to sensors, thrusters and markings: Showa builds the frame and core systems, Heisei adds armor and equipment, and Reiwa applies the final finish and brings the robot online. The season-to-part assignments follow the assembly list in `robot/vector-robot.js`.

The workbench shows assembly progress as `watched / episodes` when the episode total is known. If `episodes` is `null`, show the watched episode count on the roll-call screen and workbench and leave the assembly percentage and proportional visuals unset. Specials have their own progress and do not affect the robot build. The robot is an original design.

### Look and motion

These rules are for the panels, on top of “The living base”:
- **Type:** Saira Condensed (plates, titles, names) and Share Tech Mono (everything on a green screen, chips, status text), self-hosted in `fonts/` (Latin woff2 subsets, OFL licence files beside them, `@font-face` in `css/base.css`, only the 800 weight preloaded) with system fallbacks. Tokens in `:root` (`css/base.css`): `--font-plate`, `--font-screen`, `--enamel`, `--stripe`, `--phosphor*`.
- **Signs and buttons:** see “Signs and controls” in “The living base”. A new button takes `.console-btn`, a new heading takes `.nameplate`, and nothing else is needed.
- **Screens:** the roll-call has a glass highlight (`::before`) and a scan sweep (`::after`) on `.screen`; keep both pseudo-elements free for that.
- **Cases in the vault** (`css/rack.css`): a glass pane, a lamp and a small plate that turns to brass once the season is complete; the status has a coloured dot (green complete, violet on the bench, grey unwatched). `.rack-key` must stay the case's first child with no padding, because the key lands in its exact box.
- **Rankings** (`css/rankings.css`): the season's own key, or a gold film reel for a movie, on the podium; brass plaques with the place for the rest; an empty podium until something is ranked.
- **Season details:** dark readout with chips (`.chip[data-kind]`), an episode bar, the robot part, the specials and the gold replay button. Beside the hangar's panels on a wide screen, a sheet from the bottom on phones.
- **Motion:** only ambient effects (lamp chase, screen power-on and scan, the in-progress slot's glow, bench lamp breathing, roll-call count-up, panel fade-in), all inside `prefers-reduced-motion: no-preference` in `css/motion.css`. The screen power-on is a smooth brightness warm-up that never hides or flashes the text. The header's **Pause motion** / **Play motion** button (`js/motion.js`, shown only when reduced motion is off, saved in `localStorage`) stops the looping effects (lamp chase, scan sweep, slot glow, lamp breathing). Never transform or filter `body`, a `.floor`, the Hangar `figure` or `#stage`: the install animations measure those boxes and use fixed layers on `body`.

### Console finish
The roll-call and the hangar share silver housings with red enamel cheeks. The roll-call tube carries a phosphor illustration for the active season. The sample’s “Preview scenery” selector cycles through all 42 drawings from Denziman to Zenkaiger without changing watch progress. The gallery uses the same drawings. Each scene shows its still composition during an install, with Pause motion, or under reduced motion. Browsing the vault leaves the active season on the tube. The workbench uses the existing key and robot vectors; the stage and its ancestors stay free of transforms and clipping masks.

## How the repo works
- `data/sentai.json` is the only place progress lives. Logging an episode = editing this file.
- `index.html`, the stylesheets, `app.js` and `js/` only display the data. A redesign must never touch progress.
- **Page check** (`tools/page-check.mjs`, the "Page check" workflow on every pull request and push to `main`): opens the real log and the sample in Chromium at 412 px (and the sample at 1280 px) and fails on any console error or warning, failed request, horizontal overflow, heading outline problem (one `h1`, first, no skipped levels) or axe WCAG 2.2 AA / best-practice violation; it also checks the Pause motion button (pauses, remembered, hidden under reduced motion) plays one install preview, which must expose exactly one named key image, opens a wing, and opens the phone's details sheet. Run it locally with `npm install`, `npx playwright install chromium`, then `npm run test:page`. It is the only part of the repo that needs anything installed.
- The data format is defined in `docs/DATA.md`. The frontend relies on it; schema changes go through a pull request.
- **Who does what:** either AI may design and build any part. Each AI updates `docs/` with the change it describes. Claude keeps `data/` consistent. Both can propose changes anywhere and challenge decisions. Two open jobs don't edit the same shared file at once, the kit files above all. Axel directs and gives final approval.
- Pull before editing; make small, focused commits with clear messages.
- Directly on `main`: progress updates (logging episodes, rankings) and small fixes.
- Branch + pull request: everything else. **Nothing merges without Axel's word.** Neither AI is notified of the other's work, so Axel says when one should look at it.
- **ChatGPT's pull requests are merged by Claude (Axel, 2026-12-21),** in a conversation kept for that, because closing them in Codex uses up its tokens. Axel names the ones that go in. 110 and 111 are experiments and stay open, unmerged.
- How each AI writes: ChatGPT's GitHub app in chat is read-only, so ChatGPT commits through Codex, always on branches named `codex/...` with a pull request. Codex commits appear under Axel's account; the branch name tells them apart. Claude's branches use `claude/...`.
- Codex does not see the ChatGPT chat, only the repo: every design decision it should follow must be written in this file first.

### Saving usage
Save on process, never on the look of an animation.
- **Codex builds; it doesn't spend a task on small jobs.** Merges, wording fixes and recording Axel's approvals are done by Claude.
- **One round of comments per pull request,** all in one message, fixed in one pass.
- **Read only what the job needs:** this file, the season's note in KEYS.md and the parts of the code involved. Check a few set moments instead of watching whole runs again and again.
- **When Axel asks ChatGPT for a review,** it reads through the GitHub connector in chat; a Codex task starts only when code has to change.
- **Images sparingly.** One mood reference per direction, not a new image per iteration.

## Decisions

The dated log is in HISTORY.md. Add a line there for a new decision, and correct the rule it changes in this file.

## Known issues

- **GoGoFive lags on a PC.** Left for the optimization week on Axel's word (2026-12-21). First fix: don't draw the buildings hidden behind the front row in the street shots.
- **Logging** still goes through GitHub with a token saved on the device. Axel wants a cleaner way later.
- At 320 px wide the old page had empty space around the bay. Nobody has checked it on the new one.
