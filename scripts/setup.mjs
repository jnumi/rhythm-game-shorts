// Checks what this computer has and installs the four drawing add-ons listed in guides/safety.md.
//   node scripts/setup.mjs          check, then add the drawing add-ons if they are missing
//   node scripts/setup.mjs --check  only check, change nothing
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, findChrome, findFfmpeg } from './tools.mjs';

const checkOnly = process.argv.includes('--check');
const npm = args => spawnSync('npm', args, { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' }).status === 0;
const rows = [], add = (name, ok, note) => rows.push({ name, ok, note });

const major = +process.versions.node.split('.')[0];
add('Node.js 20 or newer', major >= 20, major >= 20 ? process.version : `you have ${process.version}. Get the LTS version from https://nodejs.org`);

const hasAddons = () => ['three', 'esbuild', 'puppeteer-core', '@fontsource/fredoka'].every(d => fs.existsSync(path.join(ROOT, 'node_modules', d)));
if (!hasAddons() && !checkOnly) {
  console.log('Installing the drawing add-ons (three, esbuild, puppeteer-core, Fredoka font) from npm...');
  npm([fs.existsSync(path.join(ROOT, 'package-lock.json')) ? 'ci' : 'install', '--no-audit', '--no-fund']);
}
add('Drawing add-ons', hasAddons(), hasAddons() ? 'in node_modules' : 'run: node scripts/setup.mjs');

// ffmpeg is a whole program, so the person installs it themselves. This script never downloads it.
const ff = findFfmpeg();
const ffHelp = { win32: 'winget install Gyan.FFmpeg', darwin: 'brew install ffmpeg' }[process.platform] || 'sudo apt install ffmpeg';
add('ffmpeg', !!ff, ff || `install it with: ${ffHelp}   Then open a new window (restart Claude too) and run this again. Other ways: https://ffmpeg.org/download.html`);

const chrome = findChrome();
add('Chrome or Edge', !!chrome, chrome || 'get it from https://www.google.com/chrome, then run this again');

console.log('\n' + rows.map(r => `${r.ok ? 'OK     ' : 'MISSING'}  ${r.name}: ${r.note}`).join('\n'));
const ready = rows.every(r => r.ok);
console.log(ready ? '\nReady. Test it with: node scripts/make.mjs projects/test-5-seconds.json' : '\nNot ready yet. Fix the MISSING lines, then run this again.');
process.exit(ready ? 0 : 1);
