// Turns the song's strongest hits into notes, level by level.
import { FPS } from './tools.mjs';

const DIFFICULTY = { // notes per bar for the slow, middle and fast levels, and the closest two notes may be (seconds)
  easy: { perBar: [3, 4, 5], gap: .36 },
  normal: { perBar: [4, 5, 7], gap: .27 },
  hard: { perBar: [5, 7, 9], gap: .20 },
};
const LENGTH = { // beats per level: easy, one by one, quicker, keep it there, all out, last stretch
  test: [4, 0, 0, 0, 0, 2],
  short: [4, 4, 0, 4, 8, 4],
  full: [8, 8, 8, 8, 8, 8],
};

export function makeChart(cfg, song, game) {
  const diff = DIFFICULTY[cfg.difficulty] || DIFFICULTY.normal, beat = 60 / song.bpm;
  const sizes = LENGTH[cfg.length] || LENGTH.full, lanes = game.lanes.length;
  const sixteenth = k => song.strength[k] ?? song.strength[k % Math.max(16, song.strength.length - song.strength.length % 16)] ?? .3;

  // The n strongest sixteenths of a bar that are far enough apart. Beat 1 gets a nudge so bars feel grounded.
  let lastSlot = -99;
  const minSlots = Math.max(1, Math.ceil(diff.gap / (beat / 4) - .15));
  const strongest = (firstBeat, beats, n) => {
    const slots = Array.from({ length: beats * 4 }, (_, i) => firstBeat * 4 + i);
    const score = k => sixteenth(k) + (k % 16 === 0 ? .5 : k % 4 === 0 ? .18 : k % 2 === 0 ? .08 : 0);
    const kept = [];
    for (const k of [...slots].sort((a, b) => score(b) - score(a))) {
      if (kept.length >= n) break;
      if (k - lastSlot >= minSlots && kept.every(q => Math.abs(q - k) >= minSlots)) kept.push(k);
    }
    kept.sort((a, b) => a - b); if (kept.length) lastSlot = kept.at(-1);
    return kept;
  };

  const names = ['easy', 'one by one', 'quicker', 'keep it there', 'all out', 'last stretch'];
  const notes = [], levels = [];
  const put = (slot, lane, hold, level, call) => notes.push({ t: slot * beat / 4, lanes: lane, hold: hold * beat, level, call });
  const all = Array.from({ length: lanes }, (_, i) => i), chord = game.chords && lanes <= 2;
  let b0 = 0, rnd = 11, prev = -1;
  const random = () => (rnd = (rnd * 16807) % 2147483647) / 2147483647;
  const other = () => { let l; do l = Math.floor(random() * lanes); while (l === prev && lanes > 1); return prev = l; };

  sizes.forEach((beats, kind) => {
    if (!beats) return;
    const level = levels.length, bars = beats / 4;
    levels.push({ name: cfg.levelNames?.[kind] || names[kind], kind, t: b0 * beat, end: (b0 + beats) * beat });
    if (kind === 0) strongest(b0, beats, Math.round(diff.perBar[0] * bars)).forEach((k, i, a) => put(k, chord ? all : [i < a.length / 2 ? 0 : Math.min(1, lanes - 1)], 0, level));
    if (kind === 1) strongest(b0, beats, Math.round(diff.perBar[0] * bars)).forEach((k, i) => put(k, [i % lanes], 0, level, true));
    if (kind === 2) strongest(b0, beats, Math.round(diff.perBar[1] * bars)).forEach((k, i) => put(k, chord && k % 16 === 0 ? all : [(lanes * 99 - 1 - i) % lanes], 0, level));
    if (kind === 3) for (let h = 0, i = 0; h + 2 <= beats; h += 2, i++) { put((b0 + h) * 4, [i % lanes], 1.5, level); lastSlot = (b0 + h) * 4 + 6; }
    if (kind === 4) strongest(b0, beats, Math.round(diff.perBar[2] * bars)).forEach(k => put(k, chord && k % 16 === 0 ? all : [other()], 0, level));
    if (kind === 5) { // a fast run that goes straight into one big last hit, right on the next strong beat
      const end = (b0 + beats) * 4;
      strongest(b0, beats, Math.max(2, Math.round((diff.perBar[2] + 1) * bars))).filter(k => end - k >= minSlots).forEach((k, i) => put(k, [i % lanes], 0, level));
      put(end, chord ? all : [0], 0, level); notes.at(-1).big = true;
    }
    b0 += beats;
  });

  const intro = cfg.intro ?? Math.min(song.drop, 4 * beat), end = b0 * beat; // end = the big last hit
  // After the last hit the character celebrates on the beat. These moves are not scored and make no notes.
  const party = Array.from({ length: 5 }, (_, i) => ({ t: end + (i + 1) * beat, lanes: chord && i % 2 ? all : [i % lanes], hold: 0, big: true }));
  const total = Math.round((intro + end + 7 * beat) * FPS) / FPS;
  return { bpm: song.bpm, beat, intro, total, frames: Math.round(total * FPS), end, win: end + .8 * beat, reset: total - intro - .5, levels, notes, party, songStart: song.drop - intro };
}
