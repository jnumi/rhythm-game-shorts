// Does everything in order: plan, voice, sound, render, check.
//   node scripts/make.mjs projects/my-video.json
import { plan } from './plan.mjs';
import { voice } from './voice.mjs';
import { sound } from './sound.mjs';
import { render } from './render.mjs';
import { check } from './check.mjs';

const file = process.argv[2];
await plan(file); await voice(file); await sound(file); await render(file);
const ok = await check(file);
console.log(ok ? '\nAll checks passed. Watch it once with sound before posting.' : '\nFinished, but read the LOOK lines above.');
