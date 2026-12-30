// Step 2 (optional): the spoken callouts. Writes out/<project>/voice/*.wav, one file per line.
//   "voice": { "engine": "none" }        no voice
//   "voice": { "engine": "files", "folder": "my-voice" }   your own recordings, named like the list this prints
//   "voice": { "engine": "computer" }    the voice built into Windows or Mac (or espeak-ng on Linux)
//   "voice": { "engine": "chatterbox" }  the most expressive one, see guides/voice.md
import path from 'node:path';
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { ROOT, ffmpeg, writeJson } from './tools.mjs';
import { loadPlan } from './plan.mjs';

const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const run = (cmd, args, extra = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...extra });

/** Which line is said when. Lane names are only called where there is room, so words never pile up. */
export function script(cfg, chart, game) {
  const say = [], v = cfg.voice || {}, L = { ...{ title: `${(cfg.title || [`${game.name} mode`]).join(', ')}!`, faster: 'Quicker!', hold: 'Keep it there!', mercy: 'All out!', go: 'Come on, come on!', last: 'Last stretch!', win: `${(cfg.win || game.win || ['Nailed it!'])[0].replace(/!*$/, '')}!`, again: 'One more?' }, ...(v.lines || {}) };
  const add = (text, t, room) => text && say.push({ text: text.charAt(0).toUpperCase() + text.slice(1).toLowerCase(), t, room }), beat = chart.beat;
  add(L.title, -chart.intro + .08, chart.intro - .1);
  for (const l of chart.levels) {
    const notes = chart.notes.filter(n => chart.levels[n.level] === l);
    if (l.kind === 1) { let free = -9; for (const n of notes) if (n.t >= free) { add(`${game.calls[n.lanes[0]]}!`, n.t - .04, .6); free = n.t + .62; } }
    if (l.kind === 2) add(L.faster, l.t, 2 * beat);
    if (l.kind === 3) for (const n of notes) add(L.hold, n.t, 1.8 * beat);
    if (l.kind === 4) { add(L.mercy, l.t, 2.5 * beat); add(L.go, l.t + 4 * beat, 3 * beat); }
    if (l.kind === 5) add(L.last, l.t, 2 * beat);
  }
  add(L.win, chart.win, 2 * beat); add(L.again, chart.win + 2.4 * beat, 2 * beat);
  return say;
}

export async function voice(file) {
  const p = await loadPlan(file), v = p.cfg.voice || {}, engine = v.engine || 'none', lines = script(p.cfg, p.chart, p.game), dir = path.join(p.out, 'voice');
  const names = [...new Set(lines.map(l => l.text))].map(text => ({ text, file: path.join(dir, slug(text) + '.wav') }));
  writeJson(path.join(p.out, 'voice-lines.json'), lines);
  if (engine === 'none') { console.log('voice: off'); return; }
  fs.mkdirSync(dir, { recursive: true });
  const raw = path.join(dir, 'raw'); fs.mkdirSync(raw, { recursive: true });
  // Lines are kept between projects, so "All out!" only has to be made once.
  const cache = path.resolve('out', '.voice-cache', slug([engine, v.name, v.like, v.energy].join(' '))); fs.mkdirSync(cache, { recursive: true });
  if (engine !== 'files') for (const n of names) { const c = path.join(cache, path.basename(n.file)); if (fs.existsSync(c)) fs.copyFileSync(c, n.file); else fs.rmSync(n.file, { force: true }); }
  const missing = names.filter(n => !fs.existsSync(n.file) || engine === 'files');
  if (engine === 'files') {
    const from = path.resolve(p.dir, v.folder || 'my-voice');
    for (const n of missing) { const hit = ['wav', 'm4a', 'mp3', 'aac', 'ogg'].map(e => path.join(from, `${slug(n.text)}.${e}`)).find(f => fs.existsSync(f)); if (hit) tidy(hit, n.file); else console.log(`still needed: ${slug(n.text)}.wav  ->  "${n.text}"`); }
  } else if (engine === 'chatterbox') {
    if (missing.length) {
      // The program to run never comes from a project file, so a stranger's file cannot start something else.
      const py = process.env.CHATTERBOX_PYTHON || (process.platform === 'win32' ? 'python' : 'python3'), job = path.join(raw, 'job.json');
      writeJson(job, { lines: missing.map(n => ({ text: n.text, out: path.join(raw, path.basename(n.file)) })), like: v.like ? path.resolve(p.dir, v.like) : null, energy: v.energy ?? 1.1, model: v.model || process.env.CHATTERBOX_MODEL || null });
      const r = run(py, [path.join(ROOT, 'voice/chatterbox_lines.py'), job], { stdio: 'inherit' }); if (r.status !== 0) { console.error('Chatterbox did not run. See guides/voice.md, or use "engine": "computer".'); process.exit(1); }
      for (const n of missing) tidy(path.join(raw, path.basename(n.file)), n.file);
    }
  } else if (engine === 'computer') {
    for (const n of missing) {
      const o = path.join(raw, path.basename(n.file)); let r;
      if (process.platform === 'darwin') { const aiff = o.replace(/wav$/, 'aiff'); r = run('say', [...(v.name ? ['-v', v.name] : []), '-o', aiff, n.text]); if (r.status === 0) tidy(aiff, n.file); continue; }
      if (process.platform === 'win32') r = run('powershell', ['-NoProfile', '-Command', 'Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; if ($env:RG_NAME) { $s.SelectVoice($env:RG_NAME) }; $s.SetOutputToWaveFile($env:RG_OUT); $s.Speak($env:RG_TEXT); $s.Dispose()'], { env: { ...process.env, RG_TEXT: n.text, RG_OUT: o, RG_NAME: v.name || '' } });
      else r = run('espeak-ng', ['-w', o, n.text]);
      if (r.status !== 0) { console.error('No built-in voice worked on this computer. See guides/voice.md.'); process.exit(1); }
      tidy(o, n.file);
    }
  } else { console.error(`Unknown voice engine "${engine}"`); process.exit(1); }
  if (engine !== 'files') for (const n of missing) if (fs.existsSync(n.file)) fs.copyFileSync(n.file, path.join(cache, path.basename(n.file)));
  console.log(`voice: ${names.filter(n => fs.existsSync(n.file)).length} of ${names.length} lines ready`);
}
/** Trim silence and level every line the same, so no word is lost under the hits. */
function tidy(from, to) {
  ffmpeg(['-i', from, '-af', 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,highpass=f=90,loudnorm=I=-16:TP=-2:LRA=7,aresample=48000', '-ac', '1', to]);
}
export { slug };
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await voice(process.argv[2]);
