// Makes an original demo beat (128 BPM, drop at 1.875 s) so the skill can be tested without anyone's song.
import { writeWav } from './tools.mjs';
import { RATE, Bus, kick, clap, hat, bass, pluck, riser } from './synth.mjs';

export function makeDemoTrack(file, seconds = 34) {
  const beat = 60 / 128, start = 4 * beat, bus = new Bus(seconds);
  const roots = [43, 46, 39, 41], tune = [7, null, null, 3, 0, null, 7, null, 10, null, 7, 5, null, 3, null, null];
  for (let k = 0; k < 8; k++) bus.add(hat(), k * beat / 2, .10, k % 2 ? .3 : -.3);
  for (let k = 0; k < 4; k++) bus.add(pluck(69 + [0, 3, 7, 12][k]), k * beat, .14);
  bus.add(riser(start), 0, .16);
  for (let s = 0; start + s * beat / 4 < seconds - .5; s++) {
    const t = start + s * beat / 4, q = s % 16, bar = Math.floor(s / 16);
    if (q % 4 === 0 || q === 14) bus.add(kick(), t, .80);
    if (q === 4 || q === 12) bus.add(clap(), t, .30);
    if (q % 2 === 0) bus.add(hat(), t, q % 4 === 2 ? .15 : .06, .2);
    if (q % 4 !== 0 && q % 2 === 0) bus.add(bass(roots[bar % 4] - 12, beat * .4), t, .40);
    if (tune[q] != null) bus.add(pluck(roots[bar % 4] + 24 + tune[q]), t, .17, q % 8 < 4 ? -.25 : .25);
  }
  writeWav(file, ...bus.finish(.85), RATE);
}
