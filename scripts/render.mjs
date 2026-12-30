// Step 4: draws every frame and joins it with the sound. Safe to stop and run again: finished pieces are kept.
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { ROOT, FPS, ffmpeg, startFfmpeg, loudestMoment } from './tools.mjs';
import { loadPlan } from './plan.mjs';
import { openStage } from './browser.mjs';

const PIECE = 90; // frames per piece

/** Changes whenever the settings, notes or picture code change, so old pieces are never mixed with new ones. */
function fingerprint(cfg, chart) {
  const h = crypto.createHash('sha1').update(JSON.stringify([cfg, chart]));
  const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)) f.isDirectory() ? walk(path.join(d, f.name)) : h.update(fs.readFileSync(path.join(d, f.name))); };
  walk(path.join(ROOT, 'src')); return h.digest('hex').slice(0, 10);
}

export async function render(file) {
  const { cfg, chart, out, name } = await loadPlan(file), pictureCfg = { ...cfg, voice: undefined, volume: undefined, song: undefined };
  const dir = path.join(out, 'pieces-' + fingerprint(pictureCfg, chart)); fs.mkdirSync(dir, { recursive: true });
  const pieces = Array.from({ length: Math.ceil(chart.frames / PIECE) }, (_, i) => path.join(dir, `${String(i).padStart(3, '0')}.mp4`));
  const todo = pieces.map((f, i) => ({ f, i })).filter(p => !fs.existsSync(p.f)), started = Date.now(); let drawn = 0; const total = todo.length;
  const workers = Math.min(total, cfg.workers || Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2) || 1), os.cpus().length === 2 ? 2 : 1));
  await Promise.all(Array.from({ length: workers }, async () => {
    if (!todo.length) return; const stage = await openStage(pictureCfg, chart);
    for (let p; (p = todo.shift());) {
      const tmp = p.f.replace('.mp4', '.part.mp4'), ff = startFfmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', tmp]);
      const done = once(ff, 'close');
      for (let f = p.i * PIECE; f < Math.min(chart.frames, (p.i + 1) * PIECE); f++) if (!ff.stdin.write(await stage.draw(f))) await once(ff.stdin, 'drain');
      ff.stdin.end(); const [code] = await done; if (code !== 0) throw new Error('ffmpeg stopped while writing a piece'); fs.renameSync(tmp, p.f);
      drawn++; const secs = (Date.now() - started) / 1000; console.log(`drawing: ${Math.round(100 * drawn / total)}%  (about ${Math.ceil(secs / drawn * (total - drawn) / 60)} min left)`);
    }
    await stage.close();
  }));
  const list = path.join(dir, 'list.txt'), video = path.resolve('out', `${name}.mp4`); fs.writeFileSync(list, pieces.map(f => `file '${path.basename(f)}'`).join('\n'));
  const join = gain => ffmpeg(['-f', 'concat', '-safe', '0', '-i', list, '-i', path.join(out, 'sound.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', `volume=${gain}dB`, '-c:a', 'aac', '-b:a', '320k', '-t', String(chart.total), '-movflags', '+faststart', video]);
  // Compressing sound can push loud hits over the limit, which crackles on phones. Measure, and turn down only if needed.
  join(0); for (let gain = 0, i = 0; i < 3; i++) { const peak = loudestMoment(video); if (peak <= -.8) break; gain -= peak + 1.2; join(gain.toFixed(2)); }
  console.log(`video: ${video}`); return video;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await render(process.argv[2]);
