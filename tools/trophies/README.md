# Trophies for the ranking room

Every trophy is a real 3D model, built and rendered with Blender's Python module. The page only loads the finished pictures: a still one (`.webp`, and a small one for the shelves) and a moving one with a see-through background (`.avif`, 96 frames, a six second loop).

```
python3 -m pip install bpy fonttools brotli pillow
python3 boukenger.py /tmp/trophies 0,48      # two frames, to look at (SIZE=.5 SAMPLES=8 for a quick draft)
python3 boukenger.py /tmp/trophies 0:96      # all of them (PART=0/2 and PART=1/2 side by side)
python3 encode.py /tmp/trophies                # into assets/base/trophies
```

- `kit.py`: materials, shapes (boxes, lathes, slabs, rocks, gems, chains), lights, camera, and `picture()`, which adds the glow and keeps the shadow inside the frame.
- One file per trophy: `build()` makes the model and returns `pose(t)`, which puts everything in its place for a moment `t` from 0 to 1. Moment 0 and 1 must look the same, and 0 is the still picture.
- Every trophy has its own shape (Axel, 2026-12-25: "own shape wins 100%"), standing on z = 0 and filling the frame like the others. They come in batches of five, in his watch order.
- After encoding, add the season's id to `TROPHIES` in `js/trophies.js`.
- Rules: recognisable as its season without its colours, no spoilers past episode 1, nothing that flashes.
