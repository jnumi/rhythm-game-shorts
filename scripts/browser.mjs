// Bundles the picture code, opens it in hidden Chrome, and hands back a function that draws any frame.
import esbuild from 'esbuild';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, findChrome, need } from './tools.mjs';

export async function bundle() {
  const r = await esbuild.build({ entryPoints: [path.join(ROOT, 'src/main.js')], bundle: true, write: false, format: 'iife', loader: { '.woff2': 'dataurl' }, logLevel: 'error', minify: true });
  return `<!doctype html><meta charset="utf-8"><body><script>${r.outputFiles[0].text.replaceAll('</script', '<\\/script')}</script>`;
}

/** Reads the facts about a game (lanes, words, sounds) without opening a browser. */
export async function gameInfo(name) {
  const r = await esbuild.build({ entryPoints: [path.join(ROOT, 'src/games/index.js')], bundle: true, write: false, format: 'esm', logLevel: 'error' });
  const { games } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].text).toString('base64'));
  if (!games[name]) { console.error(`There is no game called "${name}". Pick one of: ${Object.keys(games).join(', ')}`); process.exit(1); }
  return games[name];
}

export async function openStage(cfg, chart) {
  const html = path.resolve('out', `.page-${process.pid}.html`); fs.writeFileSync(html, await bundle());
  // Use the graphics card when there is one, and fall back to software drawing when there is not.
  const gpu = { win32: ['--use-angle=d3d11'], darwin: ['--use-angle=metal'] }[process.platform], soft = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
  let lastError;
  for (const flags of process.env.SOFTWARE || !gpu ? [soft] : [gpu, soft]) {
    const browser = await puppeteer.launch({ executablePath: need(findChrome(), 'Chrome'), headless: true, protocolTimeout: 600000, args: [...flags, '--hide-scrollbars', '--ignore-gpu-blocklist', ...(process.getuid?.() === 0 ? ['--no-sandbox'] : [])] });
    try {
      const page = await browser.newPage(); page.on('pageerror', e => console.error('picture code error:', e.message));
      await page.goto('file://' + (process.platform === 'win32' ? '/' : '') + html.replaceAll('\\', '/'));
      await page.evaluate((a, b) => window.start(a, b), cfg, chart);
      const draw = async (frame, q = .92) => Buffer.from((await page.evaluate((f, k) => window.shot(f, k), frame, q)).split(',')[1], 'base64');
      return { draw, close: async () => { await browser.close(); fs.rmSync(html, { force: true }); } };
    } catch (e) { lastError = e; await browser.close(); }
  }
  throw lastError;
}
