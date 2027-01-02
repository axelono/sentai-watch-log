// The game is silent until somebody brings its sounds. Put a file called <name>.mp3, .ogg or .wav in the sounds folder and it
// plays by itself; a name with no file stays quiet. Nothing is fetched before the first touch.
export const SLOTS = {
  music:     { loop: true, gain: 0.5,  about: 'the whole level, 60 to 120 s' },
  storm:     { loop: true, gain: 0.5,  about: 'optional second track, from the tear on; without it the music goes on' },
  shot:      { gain: 0.16, gap: 0.09,  about: 'our guns, under 0.1 s, eight a second' },
  hit:       { gain: 0.7,  about: 'we are hit, 0.4 s' },
  lamp:      { gain: 0.6,  about: 'a wingman\'s lamp goes out, 0.5 s' },
  link:      { gain: 0.6,  about: 'a wingman is back, 0.5 s' },
  burst:     { gain: 0.4,  gap: 0.05,  about: 'a small enemy breaks, 0.3 s' },
  boom:      { gain: 0.7,  about: 'a big one breaks, or a tower lands, 1 s' },
  close:     { gain: 0.3,  gap: 0.08,  about: 'a near miss, 0.1 s' },
  ready:     { gain: 0.5,  about: 'the big bird is charged, 0.4 s' },
  formation: { gain: 0.8,  about: 'five become one bird, 1.5 s' },
  warning:   { gain: 0.5,  about: 'it shows up in a mirror, 0.4 s' },
  overhead:  { gain: 0.9,  about: 'the attacker passes right over us, 2 s' },
  lunge:     { gain: 0.7,  about: 'it charges past, 0.7 s' }
};
let ctx, out, asked = false, quiet = false, track = null, wanted = null; const clips = {}, last = {};
const fetchOne = async name => { for (const ext of ['mp3', 'ogg', 'wav']) try { const file = `sounds/${name}.${ext}`; if (!(await fetch(file, { method: 'HEAD' })).ok) continue; const r = await fetch(file); clips[name] = await ctx.decodeAudioData(await r.arrayBuffer()); document.dispatchEvent(new Event('sound-found')); if (name === wanted) music(name); return; } catch { /* not a sound we can play: the next kind, or silence */ } };
export function wake() { try { if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = quiet ? 0 : 1; out.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch { return; } if (!asked) { asked = true; (async () => { for (const name in SLOTS) await fetchOne(name); })(); } }
export function play(name, pitch = 1) { const clip = clips[name], s = SLOTS[name]; if (!clip || quiet || ctx.state !== 'running' || ctx.currentTime - (last[name] ?? -9) < (s.gap || 0)) return; last[name] = ctx.currentTime; const a = ctx.createBufferSource(), v = ctx.createGain(); a.buffer = clip; a.playbackRate.value = pitch; v.gain.value = s.gain; a.connect(v); v.connect(out); a.start(); }
export function music(name) { if (name) wanted = name; if (!clips[name]) { if (!name) { wanted = null; stop(); } return; } if (track?.name === name) return; stop(); const a = ctx.createBufferSource(), v = ctx.createGain(); a.buffer = clips[name]; a.loop = true; v.gain.value = SLOTS[name].gain; a.connect(v); v.connect(out); a.start(); track = { name, a, v }; }
const stop = () => { if (!track) return; const { a, v } = track; v.gain.setTargetAtTime(0, ctx.currentTime, 0.4); a.stop(ctx.currentTime + 2); track = null; };
export const mute = on => { quiet = on; if (out) out.gain.value = on ? 0 : 1; }, hold = on => { if (ctx) (on ? ctx.suspend() : ctx.resume()).catch(() => {}); }, any = () => Object.keys(clips).length > 0;
