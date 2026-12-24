# Animation and Rendering Optimization Inventory

This is a measurement-led backlog for improving animation performance, especially the planned phone mode. It is not a request to make the animation quieter: preserve the bold look, timing, composition, and particle density. Reduce redundant computation and pixel work first. Treat each item as a hypothesis until the benchmark confirms it helps.

## Goal and guardrails

- **Phone-mode floor:** sustain at least 20 rendered frames per second on the supported reference phone in the heaviest representative scenes. That is a 50 ms end-to-end frame interval; test real hardware, since desktop emulation and software-rendered browsers are not representative.
- Keep scene timing on the existing Web Animations clock. A lower render cadence must not shorten, retime, or desynchronize an effect.
- Keep full visual density by default. Do not solve performance by blanket-reducing particle counts, removing effects, shortening scenes, or lowering quality on desktop.
- If a scene misses the goal, profile first; prefer targeted algorithm, geometry, batching, or resolution improvements. Any visual simplification should be deliberate, isolated to phone mode, and reviewed at phone size.
- Keep reduced-motion, pause, hidden-tab, cleanup, and accessibility behavior intact.

## Existing foundations

- Season themes and model assets are loaded lazily (`keys/key-turn-kit.js`).
- `canvas.lightSet()` chooses phone-oriented model detail, with `?models=light|full` available for comparison. Theme files can provide light geometry while preserving their silhouettes and animation.
- Key stages use a shared Web Animations clock and two canvas planes with SVG between them; `stageLayers()` owns the animation loop and cleanup.
- Opaque key scenes can call `canvas.cover(true)` to avoid painting the hidden page, then uncover it before the page shows again.
- `?fps` reports key frame rate, slow moments, freezes, canvas size, and the share of frame time spent in JavaScript. `?bench` compares an effect with/without individual features; `&res=` probes canvas resolution. `docs/DESIGN.md` records A32 measurements and test guidance.
- Roll-call effects run at about 30 FPS only while visible and stop for pause, reduced motion, hidden tabs, and installs.

The phone-mode preference currently informs model detail selection; it is not yet a general rendering-quality controller. Keep that distinction clear as phone mode is implemented.

## Optimization inventory

### P0 — Measure and identify the real bottleneck

- Record a baseline on the reference Android phone (currently the A32 used in `docs/DESIGN.md`) and a desktop. Include portrait and landscape, light/full model sets, and the worst moments from each act.
- Use `?fps` and `?bench` on the same scenes before and after each change. Record average and slowest-second rates, longest freeze, canvas dimensions, and key-code share. Note browser/device, screen size, query options, and scene time with results.
- Distinguish JavaScript/drawing work from browser painting/compositing. A high code share points to computation; low code share with poor FPS suggests pixel fill, layers, or device/browser work.
- Set the phone-mode acceptance check to no sustained one-second interval below 20 FPS in representative heavy scenes. Investigate long freezes separately; an average alone can hide them.

### P1 — Targeted CPU and geometry work

- **Modelled figures and scenes:** these are CPU-rendered Canvas 2D meshes, not WebGL. Profile face transforms, clipping, lighting, painter ordering, and per-face drawing before changing them. Reuse prepared geometry and pose-independent values; omit only details that are sub-pixel or hidden at the current phone scale. Preserve silhouettes, colors, poses, and timing.
- **For mesh-heavy scenes:** when the benchmark shows high key-code time and disabling shapes raises FPS, focus on mesh work before pixel resolution or unrelated effects. Try the shared `leanFaces` renderer with conservative viewport bounds so fully off-screen meshes can be culled before face projection. Benchmark its cost on small meshes too; choose a face-count threshold per scene rather than applying it blindly, and compare shading and silhouettes at desktop and phone sizes.
- **Device-specific detail:** use the shared `canvas.lightSet()` policy for phone-oriented geometry. A lighter model set may simplify surface detail, but keep choreography, timing, composition, and effects intact unless a separate animation change is explicitly intended and measured. Do not add user-agent checks or make a blanket desktop quality reduction.
- **Liveman glass/shard scene (resolved example):** the earlier hundreds-of-shards version was fixed; the current `PANES` set is 48 pieces. Keep it as a regression reference, not an active optimization target. If a future change reintroduces a measured slowdown, profile shard motion/rotation, projection, visibility, sorting, and drawing before changing the effect.
- **Dense effects generally:** retain particle counts while reducing per-particle cost. Precompute deterministic seeds, sizes, colors, and static paths; reuse arrays; avoid repeated trigonometry and object allocation where values can be shared or incrementally advanced. Batch same-style strokes/fills only when compositing and draw order remain correct.
- **Scene setup:** cache static meshes, paths, and lookups across frames and across acts when their inputs are unchanged. Keep caches bounded and invalidate them when viewport, quality, or theme changes.
- Avoid sorting when objects are provably non-overlapping or have a stable order; keep depth sorting for scenes whose transparency or perspective depends on it. Cull before expensive projection when a conservative bound is available.

### P1 — Pixel and compositing cost

- Measure the cost of canvas pixel area and DPR independently with `&res=`. Phone-mode DPR and maximum backing-store dimensions should be selected from measurements, not assumed to be the dominant bottleneck.
- If fill rate or compositing dominates, test a lower backing resolution while retaining CSS display size and all effects/particles. Make the reduction phone-only and verify fine lines, text-like details, glows, and shard edges at actual phone size.
- **Dot-matrix displays:** keep the logical art canvas and animation intact, but consider sampling fewer output dots on phones. Benchmark art generation, dot conversion/readback, image projection, and glow separately; verify text and silhouettes remain legible at actual size.
- Audit full-window transparent planes and SVG/Canvas stacking. Keep the two-plane arrangement where effects need to pass behind and in front of SVG; use fewer/lighter layers only where the scene composition permits it.
- Keep using `cover(true)` only while the key fully hides the page. Verify every scene uncovers before reveal and cleanup always restores the page.
- Reuse cached glow sprites, gradients, and immutable SVG paths. Check cache cardinality so caching dynamic colors or sizes cannot grow without bound.

### P2 — Define a central phone rendering policy

- Give phone mode one explicit quality policy rather than adding unrelated device checks in each season. It may coordinate model detail, canvas resolution, and render cadence; keep visual feature choices visible and documented.
- Preserve the existing `?models=light|full` and `&res=` comparison paths. A future automatic fallback should report which setting changed and should not silently remove particles or alter film timing.
- A 20 FPS render cap can save work only when it skips redundant frames. It cannot make a frame that takes longer than 50 ms meet the goal. Measure before adding a cap, and keep the animation clock independent of draw cadence.
- Consider adaptive resolution or detail only after fixed-mode measurements show a real need. Change one dimension at a time, with hysteresis to avoid quality oscillation; do not make particle count the automatic control.
- Keep desktop behavior unchanged unless a separate desktop optimization is measured and approved.

### P2 — Lifecycle, visibility, and memory

- Ensure only the active scene schedules frames; stop loops and release canvases, observers, listeners, and temporary DOM on completion, cancellation, navigation, and replacement.
- Pause drawing in hidden tabs and when motion is paused. Resume from the animation clock without counting background time as rendered work.
- Avoid allocating scene-wide arrays and closures on every frame; reuse scratch storage where it improves measured performance without obscuring ownership or causing stale state.
- Bound long-lived image/path caches. Test repeated plays and interrupted plays for detached layers, retained canvases, duplicate loops, and memory growth.

### P3 — Loading and maintainability

- Preserve on-demand season loading; do not make every theme or model asset part of the initial page load. Measure script and asset transfer before changing bundle or caching strategy.
- Keep shared rendering primitives in `keys/key-turn-kit.js` and let themes reuse them. If the shared kit becomes difficult to profile or maintain, split it by responsibility only with a loading strategy that does not add avoidable startup requests or delay the animation.
- Avoid a WebGL, worker, or renderer rewrite without profiling evidence and a device-tested prototype. Those approaches add compatibility, synchronization, and maintenance costs and are not presumed wins for these scenes.

## Validation checklist

For each performance change:

1. Capture the baseline and changed `?fps`/`?bench` results on the same reference phone, scene, viewport, and quality settings.
2. Test the slowest scene moments, not just the opening or overall average; confirm the 20 FPS sustained target and inspect freezes.
3. Compare at phone size and desktop size for silhouette, composition, timing, color, particle density, overlap, and fine-detail loss.
4. Check pause/resume, reduced motion, hidden-tab behavior, interrupted playback, cleanup, and page reveal.
5. Run the existing tests and page check when code changes. Update `docs/DESIGN.md` with measured results or changed rendering contracts; keep this file as the optimization backlog, not a substitute for the design brief.

## Known high-value starting points

1. Profile the slowest moments in the existing A32 benchmark before choosing a first optimization.
2. Test canvas resolution separately from model detail and page-cover effects, while leaving particle density unchanged.
3. Only then implement a shared phone-mode quality policy if measurements show the existing model-detail switch is insufficient.
