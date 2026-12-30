// One hand, palm facing you. The thumb and the finger for that lane touch exactly on the note.
import { v3 } from '../stage.js';
import { curl } from '../chain.js';

const FINGERS = [ // base of each finger, its length, and the spot where it meets the thumb
  { base: [-.60, 2.42, 0], length: 1.42, meet: [-.52, 2.28, .92] },
  { base: [-.20, 2.52, 0], length: 1.58, meet: [-.24, 2.14, .98] },
  { base: [.20, 2.48, 0], length: 1.46, meet: [.02, 1.98, .96] },
  { base: [.58, 2.32, 0], length: 1.20, meet: [.20, 1.78, .84] },
];
const THUMB = { base: v3(-.70, 1.20, .16), lengths: [.62, .56, .46], open: v3(-1.62, 2.30, .42) }, R = .20, TR = .225;

export default {
  name: 'fingers', layout: 'columns', lanes: ['INDEX', 'MIDDLE', 'RING', 'PINKY'], calls: ['INDEX', 'MIDDLE', 'RING', 'PINKY'], chords: false, verb: 'touch!',
  targetY: 800,
  camera: { pos: [0, 3.6, 9.6], look: [-.08, 3.86, 0], fov: 42 },

  build(stage) {
    const { ball, block, disc, bone } = stage.shapes, { body, accent, lanes } = stage.theme;
    block(1.66, 1.62, .52, .24, body, undefined, [0, 1.72, 0]);                       // palm
    ball(.42, body, undefined, [-.50, 1.36, .12], [1, 1.25, .8]);                     // thumb muscle
    disc(.52, 1.3, body, undefined, [0, .55, 0]); disc(.62, .9, accent, undefined, [0, .40, 0]); // wrist and sleeve
    const parts = (lengths, r, tint) => ({ bones: lengths.map(l => bone(r, l, body)), tip: ball(r * 1.06, tint, undefined) });
    const fingers = FINGERS.map((f, i) => ({ ...f, base: v3(...f.base), meet: v3(...f.meet), lengths: [f.length * .42, f.length * .32, f.length * .26], ...parts([f.length * .42, f.length * .32, f.length * .26], R, lanes[i]) }));
    const thumb = parts(THUMB.lengths, TR, accent);
    const lay = (part, joints) => { part.bones.forEach((b, i) => b.set(joints[i], joints[i + 1])); part.tip.position.copy(joints.at(-1)); };
    const back = v3(0, 0, -1), up = v3(0, 1, 0), left = v3(-1, .1, .5);

    return s => {
      const shake = s.strain * .02 * Math.sin(s.t * 66), wave = s.win * .16;
      let reach = v3(), weight = 0;
      fingers.forEach((f, i) => {
        const p = s.press[i], ease = p * p * (3 - 2 * p), tipOpen = f.base.clone().add(v3((i - 1.5) * .10 + .02 * s.idle + wave * Math.sin(Math.PI * s.beat - i * .5), f.length * (.985 - .03 * s.windup[i]), .06));
        // Both tips stop one radius short of the meeting spot, so they touch instead of passing through each other.
        const gap = v3().subVectors(f.base, f.meet).setZ(0).normalize().multiplyScalar(R * .98), tip = tipOpen.lerp(f.meet.clone().add(gap), ease);
        tip.z += Math.sin(Math.PI * ease) * .35;                                       // swing forward on the way down
        tip.x += shake * (i % 2 ? 1 : -1);
        lay(f, curl(f.base, tip, f.lengths, back.clone().lerp(up, ease)));
        f.tip.scale.setScalar(1 + .10 * s.hit[i]);
        const contact = f.meet.clone().sub(gap.multiplyScalar(TR / R));
        reach.addScaledVector(contact, ease); weight += ease;
      });
      const pull = Math.min(1, weight), goal = THUMB.open.clone().add(v3(.02 * s.idle, .02 * s.idle, 0));
      if (weight > .001) goal.lerp(reach.multiplyScalar(1 / weight), pull);
      goal.x += shake;
      lay(thumb, curl(THUMB.base, goal, THUMB.lengths, left));
    };
  },
};
