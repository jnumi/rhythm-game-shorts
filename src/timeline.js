// Pure functions of time. Nothing here remembers the previous frame, so any frame can be drawn on its own
// and the last frame flows straight back into the first.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, u) => a + (b - a) * u;
export const smooth = (t, a, b) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
/** 0 -> 1 with a little overshoot, for things that pop in. */
export const popIn = (t, start, dur = .22) => { const u = clamp((t - start) / dur); return 1 + 2.6 * (u - 1) ** 3 + 1.6 * (u - 1) ** 2; };

export class Timeline {
  constructor(chart, lanes) {
    this.c = chart;
    this.byLane = Array.from({ length: lanes }, (_, i) => [...chart.notes, ...(chart.party || [])].filter(n => n.lanes.includes(i)));
  }
  /** Video seconds -> game seconds. 0 is the drop. The last half second is already the start again. */
  gameTime(video) { const t = video - this.c.intro; return t >= this.c.reset ? t - this.c.total : t; }
  noteEnd(n) { return n.t + (n.hold > 0 ? n.hold : .07); }

  /** How far into the move a lane is. Reaches exactly 1 on the note, so contact happens on the beat. */
  press(lane, t) {
    let p = 0;
    for (const n of this.byLane[lane]) {
      const end = this.noteEnd(n);
      if (t < n.t - .09 || t > end + .13) continue;
      p = Math.max(p, t < n.t ? ((t - n.t + .09) / .09) ** 2 : t <= end ? 1 : 1 - smooth(t, end, end + .13));
    }
    return p;
  }
  /** Shaking a little while a long note is held. */
  strain(t) { let v = 0; for (const n of this.c.notes) if (n.hold > 0 && t > n.t && t < n.t + n.hold + .15) v = Math.max(v, smooth(t, n.t, n.t + .4) * (1 - smooth(t, n.t + n.hold, n.t + n.hold + .15))); return .6 * v; }
  /** Getting ready: rises before the note and is gone by the time it lands. */
  windup(lane, t) { let w = 0; for (const n of this.byLane[lane]) if (t > n.t - .30 && t < n.t) w = Math.max(w, Math.sin(Math.PI * clamp((t - n.t + .30) / .30) ** 1.4)); return w; }
  /** 1 on the note, fading fast. */
  hit(lane, t, speed = 9) { let h = 0; for (const n of this.byLane[lane]) if (t >= n.t && t < n.t + 1) h = Math.max(h, Math.exp(-(t - n.t) * speed)); return h; }
  /** Jiggle: a wobble that starts on every hit and every release, then settles. About -1 to 1. */
  jiggle(lane, t, rate = 34, settle = 6.5) {
    let j = 0;
    const ring = (from, size) => { const a = t - from; if (a > 0 && a < 1.1) j += size * Math.exp(-a * settle) * Math.sin(a * rate); };
    for (const n of this.byLane[lane]) { if (n.t > t || n.t < t - 5) continue; const size = n.big ? 1.7 : 1; ring(n.t, size); ring(this.noteEnd(n), -.8 * size); }
    return clamp(j, -2, 2);
  }
  level(t) { let i = 0; this.c.levels.forEach((l, k) => { if (t >= l.t) i = k; }); return i; }
  score(t) { return this.c.notes.filter(n => t >= n.t).length; }

  /** Everything a game needs to pose itself. */
  state(video) {
    const t = this.gameTime(video), c = this.c, lanes = this.byLane.map((_, i) => i);
    return {
      t, video, beat: t / c.beat,
      press: lanes.map(i => this.press(i, t)), windup: lanes.map(i => this.windup(i, t)),
      hit: lanes.map(i => this.hit(i, t)), jiggle: lanes.map(i => this.jiggle(i, t)),
      punch: Math.max(...lanes.map(i => this.hit(i, t, 11))),
      strain: this.strain(t),                                                   // shaking during a long note
      win: smooth(t, c.win, c.win + .30), winAge: t - c.win,                     // you made it, time to celebrate
      mood: clamp(this.level(t) / (c.levels.length - 1)),
      idle: Math.sin(Math.PI * t / c.beat),
    };
  }
}
