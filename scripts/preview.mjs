// Draws a few still pictures so you can check the look before the long render.
//   node scripts/preview.mjs projects/my-video.json            five useful moments, side by side
//   node scripts/preview.mjs projects/my-video.json 0,90,200   exact frame numbers
import path from 'node:path';
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { FPS, ffmpeg } from './tools.mjs';
import { plan } from './plan.mjs';
import { openStage } from './browser.mjs';

export async function preview(file, frames) {
  const { out, cfg, chart } = await plan(file), f = t => Math.round((t + chart.intro) * FPS), first = k => chart.notes.find(n => chart.levels[n.level].kind === k);
  frames ||= [f(-chart.intro * .4), f(first(0).t) + 1, f((first(3) || first(0)).t) + 6, f((first(4) || first(1) || first(5)).t) + 2, f(chart.end) + 1, f(chart.win + 2.9 * chart.beat)];
  const stage = await openStage(cfg, chart), files = [];
  for (const n of frames) { const o = path.join(out, `preview-${String(files.length).padStart(2, '0')}.jpg`); fs.writeFileSync(o, await stage.draw(n)); files.push(o); }
  await stage.close();
  const sheet = path.join(out, 'preview.jpg');
  ffmpeg(['-framerate', '1', '-start_number', '0', '-i', path.join(out, 'preview-%02d.jpg'), '-frames:v', '1', '-vf', `scale=360:-1,tile=${files.length}x1`, '-q:v', '3', sheet]);
  console.log(`preview: ${sheet}`); return sheet;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await preview(process.argv[2], process.argv[3]?.split(',').map(Number));
