// Step 3: puts a loud layered hit on every note, adds the voice, and mixes. Writes sound.wav.
// The song is left out unless "song": { "include": true }, because most songs are not yours to publish in a file.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readAudio, readJson, writeWav, writeJson } from './tools.mjs';
import { loadPlan } from './plan.mjs';
import { slug } from './voice.mjs';
import { RATE, Bus, thump, snap, pop, chime, boing, swoosh, crash } from './synth.mjs';

export async function sound(file) {
  const { cfg, chart: c, game, out, audio } = await loadPlan(file), at = t => t + c.intro, vol = { hits: 1, voice: 1, song: .55, ...(cfg.volume || {}) };
  const hits = new Bus(c.total), voice = new Bus(c.total), song = new Bus(c.total), lanes = game.lanes.length, notesOf = [67, 72, 74, 79];
  for (const n of c.notes) {
    hits.add(thump(), at(n.t), .55); hits.add(snap(), at(n.t), .42);
    for (const i of n.lanes) { const pan = lanes > 1 ? (i / (lanes - 1) - .5) * .9 : 0; hits.add(pop(notesOf[i % 4]), at(n.t), .40, pan); hits.add(chime(notesOf[i % 4] + 12), at(n.t), .12, pan); hits.add(boing(notesOf[i % 4] - 12), at(n.t) + .02, .16, pan); }
    if (n.hold > .3) { hits.add(snap(), at(n.t + n.hold), .32); hits.add(chime(93), at(n.t + n.hold), .14); }
  }
  // The big last hit, a little fanfare, and a bouncy boing for every celebration move.
  hits.add(thump(), at(c.end), .8); hits.add(crash(), at(c.end), .30); [0, 7, 4, 12].forEach((m, i) => hits.add(chime(72 + m), at(c.win + i * c.beat / 4), .22));
  c.party.forEach((n, i) => { hits.add(boing(52 + (i % 2) * 5), at(n.t), .42); hits.add(thump(), at(n.t), .32); }); hits.add(swoosh(), at(c.reset - .3), .25);

  const lines = path.join(out, 'voice-lines.json'), speaking = new Float32Array(voice.n); let said = 0;
  if ((cfg.voice?.engine || 'none') !== 'none' && fs.existsSync(lines)) for (const l of readJson(lines)) {
    const f = path.join(out, 'voice', slug(l.text) + '.wav'); if (!fs.existsSync(f)) continue;
    let x = readAudio(f, RATE), len = x.length / RATE;
    // A line that is a little too long is sped up slightly. The pitch stays the same.
    if (len > l.room) { x = readAudio(f, RATE, `atempo=${Math.min(1.18, len / l.room).toFixed(3)}`); len = x.length / RATE; }
    if (len > l.room + .25) console.log(`tight: "${l.text}" is ${len.toFixed(1)}s, there is room for ${l.room.toFixed(1)}s`);
    voice.add(x, at(l.t), 1.6 * vol.voice); said++;
    for (let i = Math.max(0, Math.round(at(l.t) * RATE)), e = Math.min(voice.n, i + x.length); i < e; i++) speaking[i] = 1;
  }
  if (cfg.song?.include) { const x = readAudio(audio, RATE), from = Math.max(0, Math.round(c.songStart * RATE)), part = x.slice(from, from + song.n); const fade = Math.round(.5 * RATE); for (let i = 0; i < part.length; i++) { if (i > song.n - fade) part[i] *= (song.n - i) / fade; } song.add(part, 0, vol.song); }

  // Everything else dips a little while someone is talking, then comes back smoothly.
  let duck = 1; const L = new Float32Array(voice.n), R = new Float32Array(voice.n), k = 1 - Math.exp(-1 / (.025 * RATE));
  for (let i = 0; i < voice.n; i++) {
    duck += k * ((speaking[i] ? .60 : 1) - duck);
    const l = Math.tanh(hits.l[i] * 1.6) * vol.hits * duck + song.l[i] * duck + voice.l[i], r = Math.tanh(hits.r[i] * 1.6) * vol.hits * duck + song.r[i] * duck + voice.r[i];
    L[i] = Math.tanh(l * .95) * .74; R[i] = Math.tanh(r * .95) * .74;
  }
  writeWav(path.join(out, 'sound.wav'), L, R, RATE);
  const hl = hits.l, hr = hits.r; for (let i = 0; i < hl.length; i++) { hl[i] = Math.tanh(hl[i]) * .8; hr[i] = Math.tanh(hr[i]) * .8; } writeWav(path.join(out, 'hits-only.wav'), hl, hr, RATE); // used by the sync check
  writeJson(path.join(out, 'sound.json'), { said });
  console.log(`sound: ${c.notes.length} hits, ${said} spoken lines, song ${cfg.song?.include ? 'included' : 'left out'}`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await sound(process.argv[2]);
