// Song reader: finds the tempo, the drop, and how hard the song hits on every sixteenth note.
//   node scripts/song.mjs <song or screen recording>
import { readAudio } from './tools.mjs';
import { pathToFileURL } from 'node:url';

const RATE = 22050, SIZE = 1024, HOP = 128;

function fft(re, im) { // small in-place FFT
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = -2 * Math.PI / len, half = len >> 1;
    for (let k = 0; k < half; k++) {
      const c = Math.cos(ang * k), s = Math.sin(ang * k);
      for (let i = k; i < n; i += len) {
        const a = i + half, x = re[a] * c - im[a] * s, y = re[a] * s + im[a] * c;
        re[a] = re[i] - x; im[a] = im[i] - y; re[i] += x; im[i] += y;
      }
    }
  }
}

/** "Something just got louder" per band (low, mid, high) and overall level, one value every HOP samples. */
function onsets(x) {
  const frames = Math.floor(x.length / HOP), win = Float32Array.from({ length: SIZE }, (_, i) => .5 - .5 * Math.cos(2 * Math.PI * i / SIZE));
  const hz = RATE / SIZE, edges = [30, 160, 2500, 10000].map(f => Math.round(f / hz));
  const flux = [0, 1, 2].map(() => new Float32Array(frames)), level = new Float32Array(frames);
  let prev = new Float32Array(SIZE / 2);
  const re = new Float32Array(SIZE), im = new Float32Array(SIZE);
  for (let f = 0; f < frames; f++) {
    let e = 0;
    for (let i = 0; i < SIZE; i++) { const v = x[f * HOP + i - SIZE / 2] || 0; re[i] = v * win[i]; im[i] = 0; e += v * v; }
    level[f] = Math.sqrt(e / SIZE);
    fft(re, im);
    const mag = new Float32Array(SIZE / 2);
    for (let i = 1; i < SIZE / 2; i++) mag[i] = Math.log1p(12 * Math.hypot(re[i], im[i]) / 30);
    for (let b = 0; b < 3; b++) {
      let s = 0; for (let i = Math.max(1, edges[b]); i < edges[b + 1]; i++) s += Math.max(0, mag[i] - prev[i]);
      flux[b][f] = s / (edges[b + 1] - edges[b]);
    }
    prev = mag;
  }
  for (const b of flux) { const top = [...b].sort((p, q) => p - q)[Math.floor(frames * .98)] || 1; for (let i = 0; i < frames; i++) b[i] = Math.min(1.5, b[i] / top); }
  const all = new Float32Array(frames); for (let i = 0; i < frames; i++) all[i] = .45 * flux[0][i] + .30 * flux[1][i] + .25 * flux[2][i];
  return { all, low: flux[0], level };
}
const at = (a, sec) => { const p = sec * RATE / HOP, i = Math.floor(p), u = p - i; return (a[i] || 0) * (1 - u) + (a[i + 1] || 0) * u; };
const near = (a, sec, w = .025) => { let m = 0; for (let d = -w; d <= w; d += HOP / RATE) m = Math.max(m, at(a, sec + d)); return m; };

/**
 * @param {string} file
 * @param {{bpm?:number, drop?:number}} fixed  values the user already knows win over the guess
 */
export function readSong(file, fixed = {}) {
  const x = readAudio(file, RATE), secs = x.length / RATE, on = onsets(x);
  let mean = 0; for (const v of on.all) mean += v; mean /= on.all.length;

  // Tempo: try every speed, keep the one whose beat grid lands on the most hits. Musical range preferred.
  const grid = (bpm, off) => { let s = 0, n = 0; for (let t = off; t < secs; t += 60 / bpm) { s += at(on.all, t) - mean; n++; } return s / n; };
  const best = bpm => { let g = -9, o = 0; for (let off = 0; off < 60 / bpm; off += .008) { const s = grid(bpm, off); if (s > g) { g = s; o = off; } } return [g, o]; };
  let pick = [-9, 0, 0];
  if (fixed.bpm) { const [g, o] = best(fixed.bpm); pick = [g, fixed.bpm, o]; }
  else {
    const tries = [];
    for (let bpm = 84; bpm <= 176; bpm += .5) { const [g, o] = best(bpm); const pref = Math.exp(-.5 * (Math.log2(bpm / 126) / .9) ** 2); tries.push([g * pref, bpm, o]); }
    tries.sort((a, b) => b[0] - a[0]);
    for (const [, near0] of tries.slice(0, 4)) for (let bpm = near0 - .5; bpm <= near0 + .5; bpm += .02) {
      const [g, o] = best(bpm); if (g > pick[0]) pick = [g, bpm, o];
    }
  }
  const bpm = Math.round(pick[1] * 100) / 100, beat = 60 / bpm, off = pick[2];

  // Drop: the beat where the next 4 beats are the most louder than the 4 before. Earliest strong one wins.
  const lev = (a, b) => { let s = 0, n = 0; for (let t = Math.max(0, a); t < Math.min(secs, b); t += .02) { s += at(on.level, t); n++; } return n ? s / n : 0; };
  let drop = fixed.drop;
  if (drop == null) {
    const jumps = [], loud = lev(0, secs);
    for (let t = off; t < secs - 8 * beat; t += beat) {
      const before = lev(t - 4 * beat, t), after = lev(t, t + 4 * beat);
      // The song has to be playing already, otherwise its very first sound looks like the biggest jump of all.
      if (t > 2 * beat && lev(t - 3 * beat, t - 1.5 * beat) > .12 * loud && after > .8 * loud) jumps.push([Math.log2((after + .004) / (before + .004)) + .3 * Math.min(1, at(on.all, t)), t]);
    }
    const top = Math.max(...jumps.map(j => j[0]));
    drop = jumps.length ? jumps.find(j => j[0] >= top * .95)[1] : off;
    // Zoom in: near that spot, the real start is the half beat with the hardest hit right after a quieter moment.
    const half = beat / 2, start = t => near(on.all, t) * lev(t, t + half) / (lev(t - half, t) + .12 * loud);
    drop = [-2, -1, 0, 1, 2].map(k => drop + k * half).filter(t => t > 0).sort((a, b) => start(b) - start(a))[0];
  }
  // Settle on the exact start of that hit.
  if (fixed.drop == null) {
    let g = -9, d0 = drop;
    for (let d = -.05; d <= .05; d += .002) { let s = 0; for (let k = 0; k < 32 && drop + d + k * beat < secs; k++) s += at(on.all, drop + d + k * beat); if (s > g) { g = s; d0 = drop + d; } }
    drop = d0 + .010; // the analysis window sees a hit slightly before it sounds
  }
  const strength = [];
  for (let k = 0; ; k++) { const t = drop + k * beat / 4; if (t > secs - .05) break; strength.push(Math.round((.55 * near(on.all, t) + .45 * near(on.low, t)) * 100) / 100); }
  return { file, seconds: +secs.toFixed(2), bpm, drop: +drop.toFixed(3), confidence: +(pick[0] / (mean || 1)).toFixed(2), strength };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const s = readSong(process.argv[2]);
  console.log(`length ${s.seconds}s, tempo ${s.bpm} BPM, drop at ${s.drop}s, confidence ${s.confidence} (under 0.5 = double-check by ear)`);
  for (let b = 0; b * 16 < Math.min(128, s.strength.length); b++) console.log(`bar ${String(b + 1).padStart(2)}  ` + s.strength.slice(b * 16, b * 16 + 16).map(v => '.:-=+*#%@'[Math.min(8, Math.floor(v * 8))]).join(''));
}
