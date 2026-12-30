// Shared helpers: find Chrome and ffmpeg on Windows, Mac or Linux, run programs, read project files.
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FPS = 30;
const require = createRequire(import.meta.url);

const works = (cmd, args) => { try { return spawnSync(cmd, args, { stdio: 'ignore', timeout: 20000 }).status === 0; } catch { return false; } };

export function findFfmpeg() {
  const list = [process.env.FFMPEG_PATH, 'ffmpeg'];
  try { list.push(require('ffmpeg-static')); } catch { /* only there if setup had to add it */ }
  return list.find(p => p && works(p, ['-version'])) || null;
}

export function findChrome() {
  const home = os.homedir();
  const list = [process.env.CHROME_PATH];
  if (process.platform === 'win32') {
    for (const base of [process.env.PROGRAMFILES, process.env['PROGRAMFILES(X86)'], process.env.LOCALAPPDATA]) {
      if (base) list.push(path.join(base, 'Google/Chrome/Application/chrome.exe'), path.join(base, 'Microsoft/Edge/Application/msedge.exe'));
    }
  } else if (process.platform === 'darwin') {
    for (const base of ['/Applications', path.join(home, 'Applications')]) {
      list.push(path.join(base, 'Google Chrome.app/Contents/MacOS/Google Chrome'), path.join(base, 'Microsoft Edge.app/Contents/MacOS/Microsoft Edge'));
    }
  } else {
    for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
      for (const dir of (process.env.PATH || '').split(':')) list.push(path.join(dir, name));
    }
  }
  return list.find(p => p && fs.existsSync(p)) || null;
}

export function need(value, name) {
  if (value) return value;
  console.error(`${name} was not found. Run: node scripts/setup.mjs`);
  process.exit(1);
}

/** Run ffmpeg and return { out, err }. Stops with a readable message if it fails. */
export function ffmpeg(args, { quiet = true } = {}) {
  const bin = need(findFfmpeg(), 'ffmpeg');
  const r = spawnSync(bin, ['-hide_banner', ...(quiet ? ['-v', 'error'] : []), '-y', ...args], { maxBuffer: 1 << 30 });
  if (r.status !== 0) throw new Error('ffmpeg failed: ' + String(r.stderr).slice(-800));
  return { out: r.stdout, err: String(r.stderr) };
}
export const startFfmpeg = args => spawn(need(findFfmpeg(), 'ffmpeg'), ['-hide_banner', '-v', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });

/** Any audio or video file -> mono float samples. */
export function readAudio(file, rate, filter) {
  const { out } = ffmpeg(['-i', file, '-vn', ...(filter ? ['-af', filter] : []), '-ac', '1', '-ar', String(rate), '-f', 'f32le', '-']);
  return new Float32Array(out.buffer.slice(out.byteOffset, out.byteOffset + (out.length >> 2) * 4));
}

export function writeWav(file, left, right, rate) {
  const n = left.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVEfmt ', 8);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  const s16 = v => Math.round(Math.max(-1, Math.min(1, v)) * 32767);
  for (let i = 0; i < n; i++) { buf.writeInt16LE(s16(left[i]), 44 + i * 4); buf.writeInt16LE(s16(right[i]), 46 + i * 4); }
  fs.writeFileSync(file, buf);
}

/** The loudest moment of a finished file in dB, measured the way phones play it. */
export function loudestMoment(file) {
  const { err } = ffmpeg(['-i', file, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], { quiet: false });
  return +[...err.matchAll(/Peak:\s+(-?[\d.]+) dBFS/g)].at(-1)?.[1];
}

export const readJson = f => JSON.parse(fs.readFileSync(f, 'utf8'));
export const writeJson = (f, v) => fs.writeFileSync(f, JSON.stringify(v, null, 1));

/** Settings file -> { cfg, dir, out }. Working files go to out/<project name>/ in the current folder. */
export function openProject(file) {
  if (!file || !fs.existsSync(file)) { console.error('Give me a project settings file, for example: projects/demo-fingers.json'); process.exit(1); }
  const cfg = readJson(file), name = path.basename(file, '.json');
  const out = path.resolve('out', name);
  fs.mkdirSync(out, { recursive: true });
  return { cfg, name, out, dir: path.dirname(path.resolve(file)) };
}
