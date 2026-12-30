// A plain face. Wink left, wink right, or blink both. The lid is fully shut exactly on the note.
import { makeFace } from '../face.js';

export default {
  name: 'eyes', layout: 'columns', lanes: ['L', 'R'], calls: ['LEFT', 'RIGHT'], chords: true, verb: 'wink!',
  targetY: 800, laneGap: 80,
  camera: { pos: [0, 2.9, 8.2], look: [0, 3.35, 0], fov: 42 },

  build(stage) {
    const f = makeFace(stage);
    return s => {
      const lean = s.press[1] - s.press[0], both = Math.min(s.press[0], s.press[1]);
      f.head.rotation.set(.04 * both + .02 * s.idle, 0, .06 * lean); f.head.position.y = 1.85 + .02 * s.idle - .03 * both;
      f.brows.forEach((b, i) => { const k = i ? 1 : -1, p = s.press[i]; b.position.y = .68 - .13 * p + .03 * s.jiggle[i] + .06 * s.windup[i]; b.rotation.z = Math.PI / 2 - k * .10 + k * .16 * p; });
      f.eyes.forEach((e, i) => {
        const p = s.press[i], j = s.jiggle[i];
        f.setLid(i, p); e.g.scale.set(1 + .05 * p - .04 * j, 1 - .05 * p + .05 * j, 1);
        f.setLook(i, s.win * .18 * Math.sin(Math.PI * s.beat), .10 * s.windup[i]);
      });
      f.setMouth(1 + .25 * Math.abs(lean) + .3 * s.strain, .25 + .25 * s.punch + .6 * s.win);
    };
  },
};
