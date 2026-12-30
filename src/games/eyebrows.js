// A plain face. Each eyebrow jumps up exactly on its note.
import { makeFace } from '../face.js';

export default {
  name: 'eyebrows', layout: 'columns', lanes: ['L', 'R'], calls: ['LEFT', 'RIGHT'], chords: true, verb: 'lift!',
  targetY: 800, laneGap: 80,
  camera: { pos: [0, 2.9, 8.2], look: [0, 3.35, 0], fov: 42 },

  build(stage) {
    const f = makeFace(stage);
    return s => {
      const both = (s.press[0] + s.press[1]) / 2, lean = s.press[1] - s.press[0];
      f.head.rotation.set(-.05 * both + .02 * s.idle, .05 * lean, -.05 * lean); f.head.position.y = 1.85 + .02 * s.idle;
      f.brows.forEach((b, i) => {
        const k = i ? 1 : -1, p = s.press[i], j = s.jiggle[i], shake = s.strain * .012 * Math.sin(s.t * 65 + i);
        b.position.y = .60 + .34 * p + .05 * j - .06 * s.windup[i] + shake + s.win * .08 * Math.sin(Math.PI * 2 * s.beat + i * Math.PI);
        b.position.z = 1.02 - .16 * p; b.rotation.z = Math.PI / 2 + k * (-.10 + .16 * p);
        f.setLid(i, .08 - .08 * p + .05 * s.windup[i]); f.setLook(i, 0, .22 * p);
      });
      f.setMouth(1 - .35 * both + .5 * s.strain, .22 + .5 * both * (1 - s.strain) + .5 * s.win);
    };
  },
};
