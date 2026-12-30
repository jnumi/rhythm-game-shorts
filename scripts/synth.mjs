// Every sound is made here with math, so there are no sound files to license.
export const RATE = 48000;
const TAU = Math.PI * 2;
let seed = 7;
const noise = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741824 - 1; };
export const hz = midi => 440 * 2 ** ((midi - 69) / 12);

/** make(seconds, (t, i) => sample) with a tiny fade at both ends so nothing clicks. */
function make(secs, fn) {
  const n = Math.round(secs * RATE), o = new Float32Array(n), f = Math.min(96, n >> 2);
  for (let i = 0; i < n; i++) o[i] = fn(i / RATE, i) * Math.min(1, (i + 1) / 24, (n - i) / (f * 4));
  return o;
}
/** Noise kept between two pitches (one-pole low-pass minus another). */
function band(lo, hi) {
  let a = 0, b = 0; const ka = 1 - Math.exp(-TAU * hi / RATE), kb = 1 - Math.exp(-TAU * lo / RATE);
  return () => { a += ka * (noise() - a); b += kb * (a - b); return a - b; };
}
/** Sine whose pitch changes over time. */
function sweep(freq) { let p = 0; return t => { p += freq(t) / RATE; return Math.sin(TAU * p); }; }

// ---- drums for the demo beat
export const kick = () => { const s = sweep(t => 48 + 150 * Math.exp(-t * 34)); return make(.30, t => Math.tanh(2 * s(t) * Math.exp(-t * 11))); };
export const clap = () => { const b = band(900, 6000); return make(.20, t => b() * 2.4 * (Math.exp(-t * 26) + .8 * (t < .03 ? 1 - (t * 100 % 1) : 0))); };
export const hat = () => { const b = band(6000, 16000); return make(.06, t => b() * 2.2 * Math.exp(-t * 70)); };
export const bass = (m, d) => { let p = 0; return make(d, t => { p += hz(m) / RATE; return Math.tanh(1.6 * (Math.sin(TAU * p) + .35 * Math.sin(TAU * 2 * p))) * Math.min(1, (d - t) * 12); }); };
export const pluck = m => { let p = 0; return make(.32, t => { p += hz(m) / RATE; return (Math.sin(TAU * p) + .4 * Math.sin(TAU * 2 * p) + .2 * Math.sin(TAU * 3 * p)) * Math.exp(-t * 9); }); };
export const riser = d => { const b = band(700, 9000); return make(d, t => b() * 1.6 * (t / d) ** 2); };

// ---- game sounds
export const thump = () => { const s = sweep(t => 72 + 120 * Math.exp(-t * 26)); return make(.24, t => Math.tanh(1.7 * s(t) * Math.exp(-t * 13))); };
export const snap = () => { const b = band(2600, 7000), s = sweep(() => 1850); return make(.07, t => b() * 1.9 * Math.exp(-t * 75) + .35 * s(t) * Math.exp(-t * 110)); };          // wooden click
export const pop = m => make(.26, t => (Math.sin(TAU * hz(m) * t) * Math.exp(-t * 15) + .45 * Math.sin(TAU * hz(m) * 3.93 * t) * Math.exp(-t * 42)) * .85);                          // marimba
export const chime = m => make(.60, t => (Math.sin(TAU * hz(m) * t) + .5 * Math.sin(TAU * hz(m) * 1.006 * t) + .22 * Math.sin(TAU * hz(m) * 3 * t) * Math.exp(-t * 9)) * .62 * Math.exp(-t * 6)); // soft bell
export const boing = m => { const s = sweep(t => hz(m) * (.72 + .55 * Math.min(1, t / .11) + .10 * Math.sin(TAU * 9 * t))); return make(.30, t => s(t) * Math.exp(-t * 9)); };           // rubbery bloop
export const swoosh = () => { const b = band(900, 3600); return make(.30, t => b() * 1.9 * Math.sin(Math.PI * t / .30) ** 2); };
export const crash = () => { const b = band(5000, 14000); return make(.7, t => b() * 2.6 * (Math.exp(-t * 7) + .5 * Math.exp(-((t * 11) % 1) * 5) * Math.exp(-t * 5))); };             // tambourine

/** A stereo track you drop sounds onto. */
export class Bus {
  constructor(seconds) { this.n = Math.round(seconds * RATE); this.l = new Float32Array(this.n); this.r = new Float32Array(this.n); }
  add(x, t, gain = 1, pan = 0) {
    const s = Math.round(t * RATE), gl = gain * Math.min(1, 1 - pan), gr = gain * Math.min(1, 1 + pan);
    for (let i = Math.max(0, -s); i < x.length && s + i < this.n; i++) { this.l[s + i] += x[i] * gl; this.r[s + i] += x[i] * gr; }
  }
  /** Soft limit so loud moments never crackle. peak = the loudest allowed sample. */
  finish(peak = .8) {
    for (const c of [this.l, this.r]) for (let i = 0; i < c.length; i++) c[i] = Math.tanh(c[i]) * peak;
    return [this.l, this.r];
  }
}
