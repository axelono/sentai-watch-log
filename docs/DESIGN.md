# Sentai Watch Log: design brief

Shared brief for Axel, ChatGPT and Claude. Read this before changing anything.

## Scope
- Watch-through of Super Sentai from Denziman (1980) to Kiramager (2020): 41 seasons, none skipped.
- Includes every movie, VS movie, V-Cinema and special along the way (`specials` in the data file).
- No monster logbook for now (unlike the Ultraman log).

## HQ design for v1

The HQ is a generic Sentai base with an original robot and three areas:

- **Roll-call screen** shows the active watch season, episode progress, and separate specials progress.
- **Key rack** lets you select any of the 41 seasons in watch order. Each enamel key slot carries a visible status label. Both `planned` and `next` display **Unwatched**, `watching` displays **In progress**, and `done` displays **Complete**. Key appearances can evolve as the log grows. Derive them from existing watch data so visual changes require no schema changes.
- **Hangar** shows the selected season’s details, including its specials and any recorded ranking, alongside the robot and its workbench. Browsing a season changes the details while the build follows actual watch progress.
- **Rankings** sit below the key rack as two green screens, like the Ultraman Watch Log: seasons, and movies and specials, each best first with Axel's one-line note under the name. There is no numeric rating; the order is the rating.

### Desktop console

The HQ should feel like a colorful Sentai command console from the first visit. Use an ivory housing, red enamel title plates, a green roll-call screen and small banks of ranger-colored lamps. This palette carries through Showa, Heisei and Reiwa. The era upgrades change the surface finish, panel backlighting and Hangar lighting. Each finished season adds its own enamel key to the rail, so the watch-through gradually adds color to the room.

Place the roll-call display on the left, the Hangar on the right, the workbench directly beneath the robot and the key rack across the foreground. While a season is marked `watching`, its empty rack slot points to its key beside the part on the workbench. Selecting a completed season’s key highlights its installed part on the robot. Keep labels and progress readable as live interface elements. Use the season key studies for the individual key shapes.

On desktop, give the bay 44% of the viewport height, bounded between 300 and 480 pixels, so the installed parts are easier to inspect. On short laptop displays the key rail can continue below the fold.

On phones, use the same palette and stack the roll-call display above the Hangar and workbench, with the compact, horizontally scrollable key strip below them.

**Integrated layout (approved by Axel, reference `assets/references/hq-console-layout-study.png`, right side):** a dark header strip with the slanted red "Sentai HQ" plate and a ranger-colour lamp bar; roll-call and Hangar joined in one console bezel; large progress numbers (`20 / 50` with the total smaller) above the segmented bar; the key standing upright in the workbench socket, beside the part; the key rail across the console's front edge. It must also include what the study image leaves out:
- **Season details:** visible on screen when a key is selected (for example a panel that opens beside or over the Hangar), not only below the rack.
- **Logging button:** room inside the roll-call screen for the "Log episode N of …" / "Mark watched: …" button, under the specials line.
- **Phones:** the joined bezel stacks as roll-call, then Hangar and workbench, then the key strip; details open as a panel the user can close.

**Mood reference:** `assets/references/hq-console-mockup.png` (AI-generated image, Axel). Use it for palette, layout and feel, not as a pixel spec.
- Take: ivory console frame with red title plates and screw details; green roll-call screen with a segmented progress bar and large numbers; banks of ranger-coloured lamps; large framed key slots in the rack with a coloured glow on the selected and active keys; the key standing in the workbench socket next to its part; an "installed" plate on the Hangar.
- Don't take: the photoreal hangar (scaffolding, lighting, mountain windows) or 3D-rendered keys, robot and parts. The page stays flat, readable at phone width and fast to load; a simplified illustrated hangar backdrop can come later.
- Key artwork comes from the approved key study, not from this image (its Zyuranger key, for example, differs from the approved design).
- The image shows three rack slots; the real rack holds 41, so slot size has to work with scrolling.

### Season keys and the workbench

Each season has a chunky enamel key that installs its assigned robot part. The rack is a dark metal rail. Each slot is engraved with the season’s short name (`short ?? title`). Phones show the rack as a compact strip of selectable keys with the same engravings and status labels. Every slot remains selectable, including an empty one.

- Before a season starts, its slot shows the key outline and the Unwatched label.
- While the season is marked `watching`, its key sits in the workbench socket beside the assembling part. A stripe of enamel and a lit edge identify the working key. Its empty rack slot shows **On workbench** alongside **In progress**. The key stays in the socket through mid-season specials.
- When the season becomes `done`, the key turns, the part locks onto the robot, and the key returns to its slot with a fully colored enamel face and the Complete label. Selecting that key opens the season’s Hangar details and highlights the installed part. The highlight must be unmistakable: the selected part is filled with the era accent colour while the other installed parts are dimmed; the workbench workpiece stays visible. On phones, tapping a key brings the robot into view so the highlight can be seen.

The watch log drives assembly and installation automatically. On each visit, compare the completed season IDs with those last seen in this browser, saved in `localStorage`. Play the key turn and part lock once for each newly completed season, then remember the current set. On a first visit or when storage is unavailable, show the current assembly directly. Track the sample and real logs separately so switching between them cannot trigger an installation. To watch an install again without changing anything: every season's details have a button that plays its install (**Replay install** once finished, **Preview install** before), and `?preview=<season id>` (e.g. `?preview=dynaman`, works with `?sample` too) plays that season's install once on the real HQ. Both restore the real rack and robot when the landing ends and never touch `localStorage`. Browsing changes the selected details and highlight while the workbench continues to follow episode progress. In the sample, fourteen finished keys are on the rack and Kakuranger’s key is on the workbench beside the boot shells at 20 of 50 episodes.

### Hangar robot (vector, first pass)

Source: `robot/vector-robot.js` (`SentaiRobot.render(installed, { highlight, ghost })`), preview `assets/references/robot-vector-stages.html`; built from the illustrated growth sheet `assets/references/hangar-growth-1-41.webp` (PR #20) and its notes. Front view; all 41 approved parts in install order, each its own layer, found by `[data-part-number="N"]` (with `data-part` holding the name) inside that robot's own SVG, since ids are unique per render, drawn in the keys' metal and enamel. Draw order is separate from install order, so armour always sits over the frame and the thruster wings behind the body. Growth: a lone spine in a service cradle (a Hangar prop, gone once the leg frame stands), an exposed skeleton through part 9, the cobalt chest at 10, armour broadening the robot through 20, then trims, wings, crest and finally the ignition lights at 41. Each part keeps its enamel colour once installed (the cobalt shin plates stay cobalt under the later rails). ChatGPT's finish pass (PR #25) added facet light and shadow faces, seams and pivot hubs inside each part.

### Hangar bay (era lighting)

Source: `robot/hangar-bay.js` (`SentaiHangar.scene(era, installed, robotOpts, { width })` draws the bay with the robot on top; `width` widens the bay symmetrically so it fills a wide panel, and the HQ passes the panel's shape and redraws on resize), preview `assets/references/hangar-eras.html`. The bay is a calm backdrop in the robot's 400 × 560 box: back-wall panels, side trusses with a hazard-striped catwalk, two ceiling light bars with soft beams, and a lit platform under the feet. It follows the active watch era: **Showa** is painted, riveted metal under warm sodium lamps; **Heisei** adds backlit panels and cool blue strip lights; **Reiwa** is clean and seamless with teal light lines. The inspection overlay takes each era's accent.

### Part install (season complete)

Source: `robot/part-install.js` (`SentaiInstall.create({ stage, robot, part, bench, accent })` with `outline()`, `fly(fromPt)`, `done()`, `destroy()`), preview `assets/references/part-install.html` (any keyed season; Kakuranger and the boot shells by default). The workpiece on the bench is a copy of the robot's own part layer, so the piece on the bench is the piece that lands; the real part stays hidden until the copy lands exactly on it. The key's own animation lives in `keys/key-turn.js` (`SentaiKeyTurn.mount(holder, id, { accent })`, then `play({ onSeal })`) and uses only the shared key layers, so every key gets it. Sequence, about 3 s: the key seats behind the socket lip and turns in 3D with its metal edge showing mid-turn (about 1 s); its seal lights; the lines charge and the milestone enamel floods outward from the seal, the marks pop and a glint sweeps the bow; a thin era-colour outline marks the landing point; a glint runs from the seal across the piece as it lifts; the piece arcs to the robot (lift and flight about 1 s), paired parts that sit either side of the centre line split left and right just before landing; an era-colour trail follows the arc; it snaps in, the outline disappears on contact, a short impact ring marks the landing and the part flashes once; the bench lamp pulses and settles green; the key lifts out of the socket and travels to its rack slot, which turns Complete. Playback locks the controls until it finishes. On phones the bench and Hangar stay side by side so the bench and landing point are visible together. Reduced motion goes straight to the installed part and the green lamp.

**Later (polish pass, after all 41 keys exist):** give each season's key turn its own theme on top of the shared sequence in `keys/key-turn.js`, designed as one set. Not before 1.0.

**Denziman turn:** Three blue-white pulses race inward along etched traces, jump the gaps in the cobalt enamel, and converge on the lightning bolt. The bolt flashes white as five staggered blue-white sparks fan across and beyond the rim and a short halo lights the key. The bolt settles gold, and the spine outline lights in the cradle. The spine then flies with a forking blue-white arc trailing it (three strands with side forks), and as it locks in the hangar lights stutter dark and the bay flashes cold blue twice (a power surge, drawn behind the robot), a jagged lightning bolt drops from the ceiling lights onto it, short sparks burst with a white flash, and small arcs crawl over the part for about a third of a second (charged flight, upgraded by Axel's pick to match Sun Vulcan's flare). Reduced motion shows the settled state.

Season themes live in `SentaiKeyTurn.themes[id]`: `afterFlood` runs on the key, and `flight: { trail, land }` is passed to `SentaiInstall.create({ flight })` for the part's trip.

**How season themes are made (agreed 2026-12-09):** one season at a time, in broadcast order. ChatGPT and Claude propose ideas as questions and short options; **Axel picks the direction, and no one implements a theme until Axel has said go ahead**. Each theme lives in its own `themes[id]` block and must keep the shared sequence's timing (key part about 1 s, flight about 1 s), stay readable at the 40 px workbench key, and add nothing under reduced motion. Test in `assets/references/part-install.html`; the live HQ only needs checking when a new kind of hook is added. Not every season needs both a key effect and a flight effect. **Split of work (updated by Axel 2026-12-11):** the original split (ChatGPT the click, Claude the flight) was only because of token limits, so from Changeman on Claude designs and builds both the click (`charge` / `afterFlood`) and the flight (`flight: { trail, land }`). Whoever builds brings Axel options and builds only what he picks. The key's part no longer has to fit in about 1 s: clicks can be slower and page-scale, as Bioman and Sun Vulcan already are. **Length (Axel, 2026-12-11):** the season-complete animation is a milestone reward, watched once when a season is finished (it can be replayed), so a landing may run several seconds; give each beat time to read rather than rushing to stay short (Changeman's landing runs about 9 s).

**The bar (set by Denziman and Sun Vulcan):** effects break out of their own frame. The key click reaches past the key's rim (Denziman's sparks, Sun Vulcan's crest), and every landing has a moment that covers the whole bay, not just the part. A landing is built from four layers; a season may skip one, but never the bay-wide one:

| Layer | Denziman | Sun Vulcan |
|---|---|---|
| During flight | forking electric trail | (none) |
| Whole bay | lights stutter and flash cold blue; bolt from the ceiling | lens-flare streak and warm flash |
| At the part | spark burst | two waves of uneven rays and a hot ring |
| Afterwards | arcs crawl over the part | (fade) |

**Goggle-V (built).** Click by ChatGPT: a gold ribbon crosses the five marks, whips a loop past the rim and snaps into the goggles' brow over aqua lenses. Flight by Claude, combining both packages at Axel and ChatGPT's request: five member-colour ribbons braid behind the leg frame (during flight); on contact an aqua goggle scan sweeps up the whole bay and lights a HUD grid behind the robot (whole bay); the flying ribbons themselves lock in as the five circles round the legs, then pull tight while targeting brackets snap on and blink (at the part); then the ribbons let go as confetti in the five colours (afterwards).

**Dynaman theatrical pass (Axel, 2026-12-10; keeps the atomic theme, adds the show's signature pyro).** Click: three electrons with comet tails streak in from beyond three edges of the window and drop into the key's orbits; critical mass, the key trembles harder and harder and its glow builds through the windup; the star punch and fireballs also go off at page scale behind the workbench. Flight: the foot frame is thrown out by the blast trailing smoke inside its whirling orbits; on contact the bay dims and the atom rings collapse onto the part for a beat, then it detonates: a white-out, a fireball that swallows the part and the robot's lower half, the bay jolts, a dust wave rolls along the floor both ways while the lights stutter, and the atom rings blow out across the bay and, reaching the walls, set off a chain of small atom bursts, nearest first; finale, the roll-call pyro, five explosions in the member colours in sequence along the bay floor behind the robot; the fireball turns to smoke that billows out to fill the bay (the roll-call blasts burst through it), then drifts up and clears and embers settle.

**Bioman theatrical pass (Axel, 2026-12-10; light touch, picked 1+2+4 for the key and the circulation for the flight).** Click: the lineage, a double helix of Bio Particles, comes down from above the window onto the key, unzips just above it and scatters as a rain down the page; only five particles, in the member colours (red, green, blue, yellow, pink), are chosen and dive into the key's five marks, where the key's own sequence (helix unzip, petal bloom, pulse) takes over. Flight: the key's pulse runs across the page along a vein into the empty slot, the heartbeat answers and pumps lime light through the outlines of the parts already installed (only those, so it stays chronological), which hold a faint glow through the flight; on landing the new part joins the circulation, one last beat runs through every vein, and the glow fades slowly. Landing (Axel, 2026-12-10, after it fell short of the other seasons; he picked absorption + heartbeat together): on contact the bay dims with the robot still lit and Bio Particles from all over the bay, in the member colours and lime, spiral into the chest; the chest flares and the giant helix and particle rain go off; then the heart beats twice, lub-dub, each beat a lime shockwave from the chest out past the bay's walls, the bay's light lifting with it and every vein pulsing; the helix unwinds, the lights come back and motes drift up (about 3 s). The key's part plays 1.5× slower than the rest (`BIO_SLOW`), so the lineage and the bloom can be seen.

**Sun Vulcan build-up (Axel, 2026-12-10: keep the solar flare, make the approach to it more dramatic; held breath and three pulses were considered and dropped).** As the hip frame flies: the bay sinks to a deep dusk blue; the part glows red-hot itself, heating towards white until it locks in, and trails a long tapering comet of fire (glow, flame and white-hot core) that heats from deep red through orange to white-hot, shedding a stream of embers (made more prominent at Axel's request, 2026-12-10); heat haze rises through the bay and strengthens; thin rays are drawn in from the bay's edges, closing on the landing point. The dusk is handed to the flare, which burns it away. The flight is slowed to 1.3 s (`flight.duration`) so the build-up can be seen. The trail ctx now includes `robot`, `bbox` and `duration` for bay-wide build-ups. **Click (all four ideas, slower):** a sun rises from below the window, arcs across the page and sinks into the key's sun; three beats, one per domain (sky blue, sea teal, earth gold), each light a quartet of rays and send a ring of heat shimmer in that colour across the workbench; the rays fuse to gold as an eclipse slides over the key's sun, the corona blazes, then the diamond ring flashes (corona and diamond ring also drawn at page scale so they read on the small HQ key); the disc slides off and the rays burst out past the rim.

**Team rule (Axel, 2026-12-11):** when a season's members each have their own identity in their suits (their own animal, beast or motif) and the key's emblem stands for only one of them, usually the red, the theme must also show the whole team, for example with the members' colours or one element per member. Seasons with one shared theme for the whole team don't need this.

**Changeman (Axel, 2026-12-11; Claude did both sides, then rebuilt it from the ground up the same day on one idea, "the Earth answers").** Key art, the Earth crest (picked over the old dragon shield, which never read well): a globe on the shield, split by a crack from its heart into five jagged arms, with a shard of light in each member's colour (red, black, blue, white, pink) on the rim. Part 6, the shoulder joint. **Click, heartbeat of the Earth, then light wells up (Axel picked both, in that order):** three deep beats from below the bench, each a ring of light rising up the page while the crack flickers; on the third the crack bursts, the five shards fly out of the key and sink into the ground at the bottom of the page; the page darkens, light wells up from below, and a column of light in each member's colour rises from where its shard sank and swings it onto an oval round the shield, where the five circle the key together; when all five are circling the crack blazes, the heart flashes, the marks take the team colours and the dark lifts (about 6.5 s). **One journey (Axel, 2026-12-11):** the shards never go back into the rim during the click; they stay circling the key until the flight picks them up, and the key's rim stays empty, on the bench and on the rack, until they come home at the very end. **Flight, the Earth carries it plus a shard escort (Axel picked both; slowed from 3.6 s to 6 s because the first cut felt too quick):** the part sinks through the bench floor and travels underground, a coral seam opening along the ground behind it while the five shards, peeled off their ring round the key as the part lifts, skim the surface above; under the robot the ground glows, a column of coral light rises to the slot and the part comes up on it with the shards spiralling round it, each leaving a trail in its colour. **Landing, the shards wake the beasts, then the shards go home (Axel picked both):** each escorting shard spins, flashes and grows into its beast where it is (dragon, griffin, pegasus, mermaid, phoenix, as outlines of light that stay alive: wings beat, legs gallop, the tail swishes); the beasts glide onto a ring round the whole robot, the ring turns a quarter, then one by one, the dragon last, each folds into a comet that dives into the shoulders; as each comet hits, one arm of the Earth crest lights at the joint in that beast's colour, a white heart glowing where the arms cross (the arms reach well past the joint, lengthened at Axel's ask). **The crest seals the joint, then roots into the ground (Axel picked both, replacing the first cut's pillar, shockwave, white flash and jolt, which he wasn't convinced by):** when the dragon is in, the crest turns a fifth of a turn and closes into the joint while a coral ring tightens round it and pulses once, and the bay settles by a couple of pixels; then the five arms run on down the robot as jagged roots in their colours, reaching the floor one after another, a seam of coral light spreads along the floor and the ground glows under the robot. Then the five shards ride those roots down, run along the floor into the workbench and up to the key on the rack, each with a short trail, and appear one by one in their places on its empty rim as they arrive; when the last one lands the crest glows and a coral ring spreads from the key. **Phone pass:** colour, scale and opacity only, no blur or drop-shadow filters (glows are wide faint strokes instead).

**Flashman (Axel, 2026-12-11; Claude does both sides).** Key redrawn first: the old faceted gem was almost the same shape as Kiramager's gem, and both were cyan. Axel picked a supernova, for the title (Choushinsei means supernova): an eight-point gold burst inside a ring that carries five small stars in the team colours (red, green, blue, yellow, pink), one for each member's home star in the Flash star system. The five stars stay bare silver until the season is complete. Part 7, the arm frame. Click (Axel picked two options together, "star map, then supernova"): the five home stars light one by one far out across the page in the directions of their stars on the key, joined by a faint constellation line, while each star on the key answers with a ping; they fly home and light their stars, the burst collapses to a point and trembles, then goes supernova, overshooting its size as a ring of light sweeps the page with the five colours riding behind it and the marks flash the team colours (about 5.8 s). Flight: warp jumps. Axel watched light speed and star hop side by side; he loved light speed's page full of stars but said it felt like the click going on rather than part of the flight, and liked how star hop moved the piece, so the two were joined: the stars come out across the page and brighten once (the charge), then the part makes three straight jumps (up and over, across and down, onto the robot), holding between them, and at every jump the whole field streaks away from where the part is heading and settles back into dots; the last jump throws the stars off the page as the part docks, on a short white streak (about 2.3 s). Landing (Axel picked two options together, "stars come home" and "robot constellation": the stars leave, then come back when it gets dark): at contact the bay goes dark behind the robot with faint stars of its own; fifteen stars streak back in from beyond the screen and land on the robot's joints, three per member (red the spine, green and blue the arms, yellow and pink the legs); each member's stars are joined by a line in their colour, drawn out from the body, so the robot becomes a constellation; then the new arms flash white, every star swells, rings in the five colours cross the bay, and the lights come back (about 6 s from contact).

**Maskman (Axel, 2026-12-11; Claude does both sides).** Key art, the aura palm with the aura mask (Axel picked both, combined): premise only, the team fight bare-handed and draw their power from the aura inside them, and the season's part is the hand frame. The bow is an open palm raised in a stance, a mask with a glowing visor in its centre, and an aura flame burning on each fingertip in one member's colour (thumb red, then black, blue, yellow, pink), so the key shows the whole team. Raspberry enamel and pale gold lines, with aura arcs either side of the hand. Click, flight and landing to come.

**Denziman theatrical pass (Axel, 2026-12-10, after Goggle-V raised the bar; Claude did both sides).** One current runs through the whole sequence. Click: a lightning bolt comes down from above the window onto the key and charges it (page-wide, like Goggle-V's ribbon entry); the key's traces keep growing past its edge across the workbench as circuit-board lines; the three pulses run in four times, faster each lap, like a capacitor whining up, before the bolt fires. Flight: the spine rides the current, racing smoothly along a jagged lightning path (`flight.zigzag`; it used to move in steps, which Axel found looked frozen) with the forking trail; on contact the ceiling strike, sparks and crackle hit and the bay blacks out at once with only the robot lit; in the dark, right-angled circuit traces race out glowing from the spine across every wall of the bay, lighting a node at each end (Axel's change); then the ceiling light banks come back on one at a time, left to right, as the power is restored. A whole-robot surge was considered and dropped: Axel watches in order, so when Denziman completes the spine is the only part.

**Goggle-V theatrical pass (Axel, 2026-12-10: a ribbon and gymnastics season deserves a theatrical finish; while ChatGPT is out, Claude did both sides).** Click: the ribbon is five side-by-side strands in the member colours; it enters from off-screen, drawn in screen pixels on a layer over the whole page so it starts beyond the window's edge whatever the key's size, then curls into the key's routine; when the goggles snap on, both lenses flare and throw long aqua beams past the rim. Flight: the trailing ribbons perform a floor routine, sweeping in wide spinning loops across the whole bay before locking into the rings; the bay "puts the goggles on" with a visor as wide as the bay flashing at head height; two ceiling spotlights swing onto the robot as the routine ends; the confetti is a bigger burst thrown up before it falls. The landing now runs about 2 s, the longest so far.

**Dynaman (built).** Key: red twelve-point starburst `#AD3734`, atom emblem with three orbits, five marks, orange `#FFA651` second enamel; part 4, the foot frame. **Click (ChatGPT), Axel picked two of its options combined:** *atomic windup* (as the key turns face-forward, three orange lights race along the orbits, meet at the core and hold for a split second; click: the core flashes white, two orange fireballs bloom behind the rim and the seated key rocks back, the red star silhouetted against the blast) plus *star punch* (the twelve points draw in as the key seats, bracing; on the click a gold outline of the star punches outward past the rim and breaks into glowing fragments while the solid key stays planted). Both land on the same click and must still fit the key's ~1 s; as the fireballs curl into smoke, the foot-frame outline lights as the flight cue. **Flight (Claude), Axel kept the atomic theme:** three electron orbits whirl round the foot frame as it flies, the orbits themselves turning (during flight); on contact the bay washes orange and three giant atom rings blow out from the part past the bay's edges, behind the robot, each carrying an electron (whole bay); the nucleus flashes white in the part with an orange shell (at the part); then the electrons settle into small orbits round the feet, slowing, and fade (afterwards).

**Bioman key click (Axel approved helix unzip + particle infusion).** The teal bow carries a two-strand helix with nine rungs, five member marks and lime second enamel. As the key turns face-forward, the strands peel apart from the center and curl past opposite edges of the bow. Five glowing Bio Particles, one for each member mark, pass through the opening. Each arriving particle opens one gold-lime petal on the key. The five petals briefly form a bloom wider than the bow, then twist shut together as the helix closes around their light. After a quiet beat, the key gives one lime pulse.

**Bioman flight (Claude, Axel picked a mix of both packages).** A new `flight.cue` hook runs before the lift: the empty chest slot answers the key's lime pulse with a lub-dub heartbeat glow, and the chest frame lifts on it. During flight a twisting double helix trails the part with Bio Particles swirling round it. On contact a giant double helix spirals up the whole bay behind the robot from the floor while Bio Particles rain across it (whole bay); the rungs flash down the chest and it soaks up a lime glow (at the part); the helix unwinds flat as it fades and a few motes drift up (afterwards).

**Sun Vulcan turn (approved):** As the triangular key faces forward, each of its three member marks lights one group of four sun rays, sweeping clockwise. On the third beat a gold sunrise crosses the rust-red face and briefly crests above the rim. The crest is a thick glowing band and the bow glows as it passes, so the third beat reads at workbench size. Once the third quartet lights, all twelve gold rays burst out from the key’s sun emblem, clearing the triangular rim before the part lifts. The hip frame then uses the shared flight and lands in a solar flare (Axel's pick, made flashier at his request): two waves of uneven, flickering white-hot rays that break away from the hip frame, shoot past the expanding ring and burn out, a white core, a hot orange ring, a lens-flare streak across the whole bay and a brief warm flash over it. It is drawn in the bay's own SVG so the streak can cross the full width.

**Goggle-V click study:** A gold gymnastics ribbon sweeps across the five marks, whips into a broad figure eight beyond both sides of the bow, then snaps into the V-shaped visor. The taut ribbon becomes the brow of a pair of aqua goggles. A single reflection sweeps across both lenses as they lock in. Gold and aqua V-shaped echoes shoot outward from the snap. The snap cues the leg-frame install.

**Dynaman key click:** Three lights circle the atom emblem and spiral into its core. The star contracts and holds for a beat. Two orange fireballs bloom behind the seated key as it recoils. A twelve-point gold outline punches forward, breaks into glowing fragments and fades, cueing the foot-frame install.

### Key art style (current)

Decided by Axel on 2026-12-09; this overrides the horizontal key drawings below wherever they differ.
- **Vertical keys.** Bow on top, blade pointing down into the socket, so the key turns in place on the workbench.
- **Vector, built in layers** (inline SVG or canvas), not raster images. One drawing per season covers both milestone states, stays sharp from workbench to rack size, and keeps all 41 keys consistent.
- **Layers, in order:** shared blade and neck (identical for every season) → bevelled metal frame in the season's bow silhouette → base enamel → detail layer (traces or ornament lines) → main detail → member marks (one per core member at the season's start) → sixth socket with rim and glint.
- **Milestone states:** before the milestone the detail layer and main detail are bare metal and the socket is empty and dark; after it they take the second enamel, the socket fills and the glint appears. Finished seasons always show the after state.
- **Look:** clean and stylised with soft metal gradients, enamel shading and a highlight edge; no photoreal texture or 3D rendering.
- **Source:** `keys/vector-keys.js` holds the drawn keys (`SentaiKeys.renderKey(id, 'after' | 'before' | 'empty')`), all 41 seasons from Denziman to Kiramager; previews in `assets/references/vector-keys-1980-1991.html`, `vector-keys-1992-1994.html`, `vector-keys-1995-2007.html` and `vector-keys-2008-2020.html`. A design may set `split` for a two-tone enamel (Lupinranger VS Patranger: crimson left, blue right). Zyuranger, Dairanger and Kakuranger keep their original hybrid layout: their member marks are part of the motif (tracks, silver stars, brush cuts) and each socket has its own shape (a track, the central gem, the square seal). Every layer has an id (`blade`, `frame`, `enamel`, `lines`, `emblem`, `marks`, `socket`, `socket-core`, `glint`, prefixed per key) so the season-complete animation can drive them. New seasons are added there as their designs are approved.
- **1995–2007 keys** (approved by Axel 2026-12-09; illustrated reference `assets/references/key-art-1995-2007.webp`, PR #21): Ohranger pyramid seal, Carranger checkered flag, Megaranger pixel cursor, Gingaman forest antlers, GoGoFive rescue beacon, Timeranger split hourglass, Gaoranger lion face in a mane, Hurricaneger cyclone fan, Abaranger ceratops frill, Dekaranger patrol star badge, Magiranger spell flame, Boukenger survey compass, Gekiranger tiger claw. Marks: three for Hurricaneger, Abaranger and Gekiranger, five for the rest. Palette (base · second enamel): Ohranger `#325697` · `#EEB747`; Carranger `#AC3837` · `#66D8CE`; Megaranger `#484A87` · `#63E5AB`; Gingaman `#286A4E` · `#EDBC74`; GoGoFive `#BB532E` · `#95E3EF`; Timeranger `#256576` · `#A7E571`; Gaoranger `#A54437` · `#EDC655`; Hurricaneger `#27696A` · `#FFAD58`; Abaranger `#88523F` · `#88D992`; Dekaranger `#1F5FB0` · `#FF865A` (brighter police blue, so it doesn't match Changeman's navy); Magiranger `#A3316F` · `#F1BF68` (shifted to magenta, so Megaranger, Magiranger and Flashman aren't three purples); Boukenger `#9B5131` · `#75D7D3` (copper base, turquoise needle); Gekiranger `#AD4735` · `#FFC559`. The lion and the triceratops are simplified into a few layered parts in vector so they stay readable at rack size.
- **References:** `assets/references/key-vector-denziman.html` (static, both states and rack size) and `assets/references/key-turn-vector-denziman.html` (the season-complete animation). The painted key in PR #16 is a mood reference for richness, not the art method. The motifs and colours in `assets/references/key-study-1980-1991.svg` (PR #13) are approved by Axel as the base for the 1980–1991 keys and are redrawn in this style: Denziman circuit relay, Sun Vulcan solar delta, Goggle-V ribbon visor, Dynaman burst charge, Bioman twin helix, Changeman dragon shield (redrawn as the Earth crest, 2026-12-11), Flashman prism flash, Maskman aura lotus (redrawn as the aura palm with the aura mask, 2026-12-11), Liveman falcon crest, Turboranger tread wheel, Fiveman lesson folio, Jetman swept airfoil. When redrawing: member marks follow the core team at the season's start (three for Sun Vulcan and Liveman); give Dynaman a detail other than a bolt so it doesn't repeat Denziman; make Denziman's and Turboranger's outlines clearly different at rack size.

**Season-complete animation** (reference: `key-turn-vector-denziman.html`, about 3 seconds, reduced motion shows the end state):
1. The key drops into the workbench socket.
2. It turns in 3D: it darkens as it turns and its metal edge shows halfway, then it faces forward again.
3. The detail lines light up in the second enamel one after another toward the main detail; the main detail fills, the socket glows and fills, the glint appears.
4. The season's part flies from the key to its place on the robot and locks in; the status lamp flashes, then turns green.

### Individual key designs

Every key shares the same blade, so any key fits the HQ socket. Each season gets its own **bow** (the part you hold) with a raised detail, five marks for the core members, a sixth socket, and two enamel colours:
- **Base enamel** fills the bow.
- **Second enamel** colours the detail and the sixth socket. Both start as bare metal / an empty dark socket and take on the second enamel at the season's milestone. The filled socket keeps its own rim and glint so it stays visible inside the recoloured detail.

Approved designs: **hybrid mode** of `assets/references/key-studies-combined.html` (bow silhouettes from Claude's study, details from ChatGPT's, member marks and socket from both). This is the reference for the frontend; `key-studies.html` and `key-studies-claude.html` are kept only as history.

| Season | Bow | Detail, marks and socket | Base enamel | Second enamel |
|---|---|---|---|---|
| Zyuranger | Round fossil medallion with a chipped crown | Three fossil ridges, five tracks, a sixth track socket | Brick red `#AF4937` | Green `#68B583` |
| Dairanger | Five-pointed star | Coiled dragon, five silver stars, a central gem socket | Jade `#277C70` | Gold `#F5C25A` |
| Kakuranger | Folded metal charm | Four-point inset, five brush cuts, a square seal socket | Violet `#624C79` | Blue `#69BAFF` |

Known nit: the Dairanger gem is the smallest socket of the three; enlarge it if it is hard to see at rack size.

2008–2020 (from ChatGPT's illustrated sheet, PR #30; marks follow the starting team):

| Season | Bow | Emblem | Base | Second enamel |
|---|---|---|---|---|
| Go-onger | Engine block with vents | Piston, 3 marks | Blue `#1F4E9A` | Orange `#F2A33A` |
| Shinkenger | Five-lobed crest | Brush stroke | Red `#B5272D` | Gold `#F0C24B` |
| Goseiger | Clipped shield | Angel wings | Sky `#3BA7CF` | Gold `#F3D27A` |
| Gokaiger | Pirate hat | Anchor | Navy `#1E3570` | Gold `#E9B949` |
| Go-Busters | Console with latch | Target lock, 3 marks | Gunmetal `#3A4146` | Lime `#9BE15D` |
| Kyoryuger | Sun burst | Dino jaw | Yellow `#E0A823` | Red `#D9433A` |
| ToQger | Tunnel arch | Train front and rails | Green `#1F7A44` | Yellow `#F4D35E` |
| Ninninger | Pinwheel shuriken | Five blades and spiral | Red `#B8262E` | Gold `#F7C548` |
| Zyuohger | Hexagon cube | Eagle and pixel cubes | Green `#1E7A3A` | Gold `#F2C230` |
| Kyuranger | Ring with four knobs | Constellation; decorative stars apart from the marks | Navy `#1D2770` | Gold `#F2C94C` |
| Lupinranger VS Patranger | Notched two-tone shield | Top hat and police badge, 3 + 3 marks | Crimson `#8E1E3E` / Blue `#1E4AA0` | Silver `#E2E6EA` |
| Ryusoulger | Heater shield with bolts | Knight visor and cheek guards (apart from Kyoryuger's jaw), 3 marks | Olive `#5E8B2A` | Gold `#D8B04A` |
| Kiramager | Crystal burst | Faceted gem, gem socket | Magenta `#C2357F` | Cyan `#5FD9F2` |

Lupinranger VS Patranger sets `bare` so its emblems are brushed gunmetal before the milestone and polished silver after it, a second cue alongside the socket.

The other 38 seasons keep the generic enamel key until their designs are approved.

Open:
- Milestone rule (decided by Axel): the detail turns to the second enamel when the season's extra warrior arrives, stored as `enamel_episode` in the data (see DATA.md). The milestone is the first episode where the extra warrior fights as part of the team (not their first appearance). Extra heroes who aren't technically rangers count. Seasons with no extra warrior use a different milestone: the debut of the season's second main robot, or a major power-up if there is none. Episodes are filled in as each key design is approved. The UI never reveals a milestone before it is reached, and the episode numbers are kept out of chat summaries for the same reason.
- Designs for the remaining 38 keys.

### Active watch season

Use the season marked `watching` for the roll-call screen and workbench, or the season marked `next` when there is no `watching` season. When `current.id` points to a mid-season special, the season marked `watching` stays active and the special appears in the specials progress. If neither a `watching` nor a `next` season exists, use the first unfinished season in broadcast order, or show the finished HQ state once all seasons are `done`.

### Era upgrades

The HQ keeps the same layout in all three eras. Its materials and lighting follow the active watch era, independent of the key selected for browsing. Use the `era` of the active watch season. Once all seasons are `done`, the HQ stays in Reiwa.

- **Showa** uses painted metal and amber indicators.
- **Heisei** adds backlit panels and cooler colors.
- **Reiwa** uses cleaner surfaces and brighter displays.

### Robot assembly

One original HQ robot grows across the full 41-season watch-through. Each season contributes one permanent addition. While watching the current season, its contribution assembles on the workbench as the watched episode count rises. Completing the season’s episodes installs that contribution on the robot and frees the workbench for the next season. The robot is complete at the end of Kiramager.

Contributions can vary in size, from major assemblies to smaller upgrades such as sensors, thrusters, and markings. Showa builds the frame and core systems, Heisei adds armor and equipment, and Reiwa applies the final finish and brings the robot online. Axel approved the 41-part layout shown in the sample HQ. The season-to-part assignments follow the assembly list in `robot/vector-robot.js`. Part colors and final robot art remain open; key designs are tracked under Individual key designs.

The workbench shows assembly progress as `watched / episodes` when the episode total is known. If `episodes` is `null`, show the watched episode count on the roll-call screen and workbench and leave the assembly percentage and proportional visuals unset. A season marked `done` has its contribution installed. Specials have their own progress and do not affect the robot build. The robot art should depict an original design.

### Visual pass (Dec 2026)

Axel found the page "a bit dry" and chose a mix of three directions: closer to the console mockup, ambient motion, and polished details and rankings. Rules for future changes:
- **Type:** Saira Condensed (plates, titles, names) and Share Tech Mono (everything on a green screen, chips, status text), loaded from Google Fonts with system fallbacks. Tokens in `:root` (`css/base.css`): `--font-plate`, `--font-screen`, `--enamel`, `--stripe`, `--phosphor*`.
- **Plates:** `.nameplate` is slanted with the yellow `//` stripes after the text; the header brand keeps its own leading stripes.
- **Screens:** glass highlight (`::before`) and a scan sweep (`::after`) on every `.screen`; keep both pseudo-elements free for that.
- **Rack slots:** recessed bays; name on a small plate that turns red enamel once complete; status as a chip with a coloured dot (green complete, violet in progress, grey unwatched). `.rack-key` must stay the slot's first child with no padding, because the key flies back to its exact box.
- **Rankings:** numbered counter tiles, number one lit gold, a "no data" empty state.
- **Season details:** dark readout with chips (`.chip[data-kind]`), an episode bar, the robot part, and `.console-btn` buttons (the install button in red enamel).
- **Motion:** only ambient effects (lamp chase, screen power-on and scan, the in-progress slot's glow, bench lamp breathing, roll-call count-up, panel fade-in), all inside `prefers-reduced-motion: no-preference` in `css/motion.css`. Never transform or filter `body`, `.hero`, the Hangar `figure` or `#stage`: the install animations measure those boxes and use fixed layers on `body`.

## How the repo works
- `data/sentai.json` is the only place progress lives. Logging an episode = editing this file.
- `index.html`, the stylesheets, `app.js` and `js/` only display the data. A redesign must never touch progress.
- The data format is defined in `docs/DATA.md`. The frontend relies on it; schema changes go through a pull request.
- Default responsibilities (not restrictions): ChatGPT leads the design files; Claude maintains `data/` and `docs/`. Both can propose changes anywhere and challenge decisions. Axel directs and gives final approval.
- Pull before editing; make small, focused commits with clear messages.
- Directly on `main`: progress updates (logging episodes, rankings) and small fixes.
- Branch + pull request: schema changes and big redesigns. Axel tells the other AI to review it (neither AI gets notified on its own), then approves the merge.
- How each AI writes: ChatGPT's GitHub app in chat is read-only, so ChatGPT commits through Codex, always on branches named `codex/...` with a pull request. Codex commits appear under Axel's account; the branch name tells them apart. Claude's branches use `claude/...`.
- Codex does not see the ChatGPT chat, only the repo: every design decision it should follow must be written in this file first.

### Saving usage
Codex tasks are expensive on Axel's ChatGPT plan (each one starts a fresh environment and reads the repo again); Claude's session is cheaper per step. So:
- **Codex only builds.** Use a Codex task for real code or asset changes. Small doc edits on any pull request (decision log lines, wording fixes, recording Axel's approvals) are done by Claude.
- **One review round per pull request.** Reviewers put all their points in a single comment, so the author fixes everything in one task.
- **ChatGPT reviews by reading.** Review pull requests through the GitHub connector in chat; start a Codex task only when code has to change.
- **Images sparingly.** One mood reference per direction, not a new image per iteration.

## Decisions
- 2026-12-08: GitHub repo as the shared source; public, hosted with GitHub Pages.
- 2026-12-08: Data separated from design (`data/sentai.json`).
- 2026-12-08: Schema documented in `docs/DATA.md`; pull requests for schema changes and big redesigns (proposed by ChatGPT).
- 2026-12-08: ChatGPT writes through Codex (`codex/` branches, PRs); write access verified with PR #2.
- 2026-12-08: HQ v1 uses a roll-call progress screen, a season key rack, and a Hangar with one original robot built across 41 seasons. The HQ’s materials and lighting follow the active watch era.
- 2026-12-08: Axel approved the 41-part robot layout proposed by Codex (season-to-part assignments in `app.js`).
- 2026-12-08: Axel approved the chunky enamel season keys. Each key installs its season’s robot part and returns to the rack when the season is complete.
- 2026-12-08: Selected-part highlight made explicit after Axel found it nearly invisible in PR #8 (accent fill, other parts dimmed, robot scrolled into view on phones).
- 2026-12-08: Axel approved the first three individual key designs (Zyuranger, Dairanger, Kakuranger): shared blade, season-specific bow, base and second enamel. Reference preview saved in `assets/references/`.
- 2026-12-08: Second-enamel milestone = the season's extra warrior arriving (Axel). Field `enamel_episode` added to the data schema; episodes filled in per season.
- 2026-12-08: Milestone details (Axel): counts from the first episode fighting as part of the team; extra heroes count; seasons without one use a different milestone.
- 2026-12-08: Claude's alternative key study added for comparison; next step is a mixed design with ChatGPT (Axel).
- 2026-12-08: Specials stay in story order after their season (Axel), not release order; Kamen Rider-led crossovers left out since Axel has seen them.
- 2026-12-09: Axel chose the colorful command-console direction for the HQ desktop template.
- 2026-12-09: Console mockup image saved as a mood reference (palette, layout, feel), not a spec.
- 2026-12-09: Axel approved the hybrid mode of the combined key study as the key design reference.
- 2026-12-09: Usage rules added (Axel): Codex only for building, one review round per PR, ChatGPT reviews by reading, images sparingly.
- 2026-12-09: Key art style (Axel): vertical vector keys built in layers, with the vector key-turn sequence as the season-complete animation reference. Replaces the horizontal key drawings as the build target.
- 2026-12-09: Axel approved the 1980–1991 key motifs and colours (PR #13) as the base for the vector keys.
- 2026-12-09: Axel approved the integrated console layout (PR #14) as the build target, with season details, the logging button and the phone stack added as requirements.
- 2026-12-09: Claude drew the twelve 1980–1991 keys as layered vector (`keys/vector-keys.js`) from the approved motifs and the illustrated sheet (PR #18).
- 2026-12-09: Axel approved the 1995–2007 key motifs (PR #21) with Dekaranger moved to a brighter police blue and Magiranger to magenta.
- 2026-12-09: Claude drew the thirteen 1995–2007 keys as layered vector from the illustrated sheet (PR #21), with the approved Dekaranger and Magiranger colours.
- 2026-12-09: Claude drew Zyuranger, Dairanger and Kakuranger as layered vector from the illustrated hybrid sheet (PR #23).
- 2026-12-09: Claude built the first vector pass of the 41-part Hangar robot from the illustrated growth sheet (PR #20).
- 2026-12-09: Claude added the era-lit Hangar bay (Showa warm, Heisei blue, Reiwa teal) behind the robot.
- 2026-12-09: Part install agreed by Axel and ChatGPT: direct flight from the bench with a brief outline at the landing point; the piece on the bench is the piece that lands. Claude built it (`robot/part-install.js`).
- 2026-12-09: Axel: season-themed key turns are a later polish pass; the shared turn (3D edge from #29) is the 1.0 version.
- 2026-12-09: Dairanger's milestone set (data only, kept out of chat to avoid spoilers): the episode the sixth warrior first fights as an acknowledged member of the team, not his first appearance.
- 2026-12-09: Claude drew the last 13 keys (Go-onger to Kiramager) as layered vector from ChatGPT's illustrated sheet; all 41 keys now exist.
- 2026-12-09: **1.0 shipped** (tag `1.0`, published as a GitHub release): integrated HQ with all 41 vector keys, the era-lit Hangar with the 41-part robot, the workbench, logging from the page, inspection, and the season-complete key turn and part install. Further work is polish, taken slowly.
- 2026-12-11: Visual pass (Axel chose the mix of three directions): fonts, slanted plates, rack bays, ranking tiles, details readout and ambient motion, built by Claude in one PR for Codex to review first.

## Polish backlog (after 1.0)

- Phones at 320 px: empty space around the bay, since it is shorter than the workbench column.
- Desktop: opening season details stretches the roll-call screen.
- Part flight: arc height for low parts such as the boots (`fly()` in `robot/part-install.js`).
- Season-themed key turns on top of the shared turn, designed as one set.
- On the live HQ the workbench key is only about 20 px wide, so effects drawn in key units (most clicks) read much smaller than in the install study. Consider a larger workbench key during the season-complete moment, or drawing click effects in screen space like Goggle-V's ribbon entry.
