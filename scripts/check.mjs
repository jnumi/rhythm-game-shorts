// Step 5: checks the finished video so problems are found here and not after posting.
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { FPS, ffmpeg, readAudio } from './tools.mjs';
import { loadPlan } from './plan.mjs';

export async function check(file) {
  const { chart: c, song, out, name } = await loadPlan(file), video = path.resolve('out', `${name}.mp4`), rows = [], add = (ok, what, note) => rows.push(`${ok ? 'OK   ' : 'LOOK '} ${what}: ${note}`);
  const log = ffmpeg(['-i', video, '-vf', 'blackdetect=d=0.05:pix_th=0.05,freezedetect=n=0.0003:d=0.4', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { quiet: false }).err;
  const size = log.match(/, (\d{3,4}x\d{3,4})/)?.[1], frames = +[...log.matchAll(/frame=\s*(\d+)/g)].at(-1)?.[1], loud = +[...log.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].at(-1)?.[1], peak = +[...log.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].at(-1)?.[1];
  add(size === '1080x1920', 'size', size); add(frames === c.frames, 'length', `${frames} frames, ${(frames / FPS).toFixed(1)}s`);
  add(!/black_start/.test(log), 'black frames', /black_start/.test(log) ? 'found some' : 'none');
  const frozen = [...log.matchAll(/freeze_start: ([\d.]+)/g)].map(m => +m[1]).filter(t => t < c.intro + c.reset); add(!frozen.length, 'frozen picture', frozen.length ? `at ${frozen.map(t => t.toFixed(1)).join(', ')}s` : 'none');
  add(loud > -20 && loud < -8, 'loudness', `${loud} LUFS`); add(peak <= -.5, 'loudest moment', `${peak} dB (should stay under -0.5)`);

  // Are the hit sounds in the finished video where the notes are? Compared against the hit track on its own.
  const rate = 8000, hits = readAudio(path.join(out, 'hits-only.wav'), rate), edge = n => { const i = Math.round((n.t + c.intro) * rate); let best = 0, where = 0; for (let k = -400; k < 400; k++) { let a = 0, b = 0; for (let q = 0; q < 24; q++) { a += Math.abs(hits[i + k + q] || 0); b += Math.abs(hits[i + k - q - 1] || 0); } if (a - b > best) { best = a - b; where = k; } } return where / rate * 1000; };
  const late = c.notes.map(edge).sort((a, b) => a - b), mid = late[late.length >> 1]; add(Math.abs(mid) < 20, 'hits on their notes', `${mid.toFixed(0)} ms off in the middle of the pack`);
  const strong = c.notes.filter(n => !n.hold).map(n => song.strength[Math.round(n.t / c.beat * 4)] ?? null).filter(v => v != null), avg = strong.reduce((a, b) => a + b, 0) / (strong.length || 1), base = song.strength.reduce((a, b) => a + b, 0) / song.strength.length;
  add(avg >= base, 'notes follow the song', `notes sit on moments ${(avg / base).toFixed(1)}x as strong as average`);

  const a = path.join(out, 'loop-a.png'), b = path.join(out, 'loop-b.png'); ffmpeg(['-i', video, '-frames:v', '1', a]); ffmpeg(['-sseof', '-0.2', '-i', video, '-update', '1', b]);
  const psnr = +ffmpeg(['-i', a, '-i', b, '-lavfi', '[0]scale=270:-1[a];[1]scale=270:-1[b];[a][b]psnr', '-f', 'null', '-'], { quiet: false }).err.match(/average:([\d.]+|inf)/)?.[1] || 99; add(psnr > 22, 'loop', psnr > 22 ? 'last frame flows into the first' : 'the jump at the loop may be visible');
  const sheet = path.join(out, 'whole-video.jpg'); ffmpeg(['-i', video, '-vf', `fps=${(14 / c.total).toFixed(4)},scale=270:-1,tile=7x2`, '-frames:v', '1', '-q:v', '3', sheet]);
  console.log(rows.join('\n') + `\npictures of the whole video: ${sheet}`); fs.writeFileSync(path.join(out, 'check.txt'), rows.join('\n')); return rows.every(r => r.startsWith('OK'));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(await check(process.argv[2]) ? 0 : 1);
