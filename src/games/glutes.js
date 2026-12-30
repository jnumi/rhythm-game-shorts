// A peach with legs, facing you. Each half squeezes in and up on its note, then jiggles.
import { THREE } from '../stage.js';

export default {
  name: 'glutes', layout: 'columns', lanes: ['L', 'R'], calls: ['LEFT', 'RIGHT'], chords: true, verb: 'squeeze!',
  targetY: 880, laneWidth: 230, laneGap: 90,           // two lanes with space between them
  camera: { pos: [0, 2.6, 10.4], look: [0, 3.36, 0], fov: 42 },

  build(stage) {
    const { ball, pill, block, disc, group, mesh, paint } = stage.shapes, { lanes, accent } = stage.theme;
    disc(1.95, .12, accent, undefined, [0, .06, 0]);                                  // stand

    // Peach skin: warm yellow underneath, orange in the middle, a red blush on the outer cheek.
    const half = k => {
      const g = new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position, colors = [], c = new THREE.Color(), low = new THREE.Color('#ffc878'), mid = new THREE.Color('#ff9f68'), red = new THREE.Color('#f4606a');
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const grow = 1 + .07 * Math.max(0, -y) - .05 * Math.max(0, y);
        c.copy(low).lerp(mid, THREE.MathUtils.smoothstep(y, -.8, .1)).lerp(red, .85 * THREE.MathUtils.smoothstep(k * x * .75 + y * .55, .15, .95)); colors.push(c.r, c.g, c.b);
        p.setXYZ(i, x * grow, y, z * grow);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3)); g.computeVertexNormals(); return g;
    };
    const body = group(undefined, [0, 1.70, 0]);
    const sides = [-1, 1].map((k, i) => {
      const cheek = group(body), skin = paint('#ffffff', { vertexColors: true, emissive: '#ff5a5a', emissiveIntensity: 0 });
      mesh(half(k), skin, cheek, [0, 0, 0], [.95, .98, .88]);
      const shine = ball(.13, '#fff0dc', cheek, [k * .30, .52, .69], [1.5, .75, .25]); shine.rotation.z = -k * .5; shine.children.forEach(o => o.visible = false); shine.castShadow = false;
      const leg = pill(.13, .46, '#ffb07a', undefined, [k * .50, .66, 0]);
      const shoe = group(undefined, [k * .56, .24, .10]); shoe.rotation.y = k * .30; ball(.25, lanes[i], shoe, [0, 0, .10], [.95, .72, 1.35]);
      return { k, cheek, skin, leg, shoe };
    });
    // Stem and two leaves sit in the dip on top.
    const top = group(body, [0, .80, -.02]), stem = pill(.065, .30, '#7a4a2b', top, [0, .20, 0]); stem.rotation.z = .18;
    const leaves = [-1, 1].map(k => { const g = group(top, [k * .02, .20, .04]); ball(.40, k < 0 ? '#58b368' : '#3f9a57', g, [k * .36, .05, 0], [1, .42, .16]); return { g, k }; });

    return s => {
      const both = (s.press[0] + s.press[1]) / 2, hop = s.win * .16 * Math.abs(Math.sin(Math.PI * s.beat)), wob = (s.jiggle[0] + s.jiggle[1]) / 2; // hops when you win
      body.position.y = 1.70 + .025 * s.idle - .07 * both + hop;
      body.rotation.z = .05 * (s.press[0] - s.press[1]) + s.win * .10 * Math.sin(Math.PI * s.beat);
      sides.forEach(({ k, cheek, skin, leg, shoe }, i) => {
        const p = s.press[i], j = s.jiggle[i], shake = s.strain * .022 * Math.sin(s.t * 64 + i * 2), up = s.windup[i];
        cheek.position.set(k * (.62 - .09 * p + .03 * up), .10 * p - .05 * j - .03 * up, .10 * p);
        cheek.scale.set(1 - .14 * p + .09 * j + shake, 1 + .07 * p - .10 * j - .04 * up, 1 - .02 * p + .06 * j);
        cheek.rotation.z = k * (.10 - .10 * p);
        skin.emissiveIntensity = .16 * p + .12 * s.strain;
        leg.scale.y = 1 - .08 * both + .25 * hop; shoe.position.y = .24;
      });
      leaves.forEach(({ g, k }) => { g.rotation.set(.1, 0, k * (.30 + .16 * wob - .20 * both + .10 * s.win * Math.sin(Math.PI * 2 * s.beat))); });
    };
  },
};
