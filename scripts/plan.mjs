// Step 1: read the song and turn it into notes. Writes song.json and chart.json.
//   node scripts/plan.mjs projects/my-video.json
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openProject, writeJson, readJson } from './tools.mjs';
import { readSong } from './song.mjs';
import { makeDemoTrack } from './demo-track.mjs';
import { makeChart } from './pattern.mjs';
import { gameInfo } from './browser.mjs';

export async function plan(file) {
  const p = openProject(file), s = p.cfg.song || {}, demo = !s.file || s.file === 'demo';
  const audio = demo ? path.join(p.out, 'demo-track.wav') : path.resolve(p.dir, s.file);
  if (demo) makeDemoTrack(audio);
  if (!fs.existsSync(audio)) { console.error(`Song not found: ${audio}`); process.exit(1); }
  const song = readSong(audio, demo ? { bpm: 128, drop: 1.875 } : { bpm: s.bpm, drop: s.drop }), game = await gameInfo(p.cfg.game);
  const chart = makeChart(p.cfg, song, game);
  writeJson(path.join(p.out, 'song.json'), song); writeJson(path.join(p.out, 'chart.json'), chart);
  const left = song.seconds - (chart.songStart + chart.total);
  console.log(`song: ${song.bpm} BPM, drop at ${song.drop}s${song.confidence < .5 && !demo ? ' (not sure, check by ear)' : ''}`);
  console.log(`video: ${chart.total.toFixed(1)}s, ${chart.notes.length} notes, the video starts at ${chart.songStart.toFixed(2)}s in the recording`);
  if (left < 0) console.log(`note: the recording is ${(-left).toFixed(1)}s shorter than the video, so the end follows a guessed pattern. Use "length": "short" or a longer recording.`);
  return { ...p, song, chart, game, audio };
}
export const loadPlan = async file => { const p = openProject(file), f = n => path.join(p.out, n); if (!fs.existsSync(f('chart.json'))) return plan(file); const song = readJson(f('song.json')); return { ...p, song, chart: readJson(f('chart.json')), game: await gameInfo(p.cfg.game), audio: song.file }; };
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await plan(process.argv[2]);
