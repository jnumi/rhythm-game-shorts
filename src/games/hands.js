// Two hands drumming on a table: slap left, slap right, or both.
export default {
  name: 'hands', layout: 'pads', lanes: ['L', 'R'], calls: ['LEFT', 'RIGHT'], chords: true, verb: 'drum!',
  pads: [[340, 930], [740, 930]],
  camera: { pos: [0, 6.4, 6.2], look: [0, 1.0, -.95], fov: 40 },

  build(stage) {
    const { ball, pill, block, disc, group } = stage.shapes, { body, accent, lanes } = stage.theme;
    block(5.2, .24, 4.4, .10, '#c99a6b', undefined, [0, .12, .1]);                    // table
    const cup = group(undefined, [0, .24, -1.35]); disc(.26, .62, lanes[2], cup, [0, .31, 0]); disc(.21, .02, '#5a3a22', cup, [0, .625, 0]);
    const hands = [-1, 1].map((k, i) => {
      disc(.80, .05, lanes[i], undefined, [k * .90, .26, -.05]);                     // drum pad
      const hand = group(undefined, [k * .90, .42, 1.35]); hand.rotation.y = k * .06; // turns at the wrist
      const arm = pill(.27, 1.7, accent, hand, [0, .10, 1.05]); arm.rotation.x = Math.PI / 2 - .10;
      block(.86, .28, .92, .13, body, hand, [0, 0, -.62]);
      const fingers = [0, 1, 2, 3].map(n => { const f = pill(.105, .50 - .06 * Math.abs(n - 1.4), body, hand, [(n - 1.5) * .215, 0, -1.32]); f.rotation.x = Math.PI / 2; f.rotation.z = -(n - 1.5) * .10; return f; });
      const thumb = pill(.115, .36, body, hand, [-k * .52, -.01, -.62]); thumb.rotation.set(Math.PI / 2, 0, -k * -.75);
      return { hand, fingers };
    });
    return s => {
      hands.forEach(({ hand, fingers }, i) => {
        const p = s.press[i], w = s.windup[i], up = (1 - p) * .16 + .55 * w;
        hand.rotation.x = up + .03 * s.jiggle[i]; hand.position.y = .42 + .22 * (1 - p) + .35 * w;
        hand.rotation.z = s.strain * .04 * Math.sin(s.t * 60 + i * 3);
        fingers.forEach((f, n) => { f.scale.y = 1; f.position.y = .10 * (1 - p) * Math.sin(n * 1.1 + .4) * .5; });
      });
      cup.position.y = .24 + .05 * s.punch + .22 * s.win * Math.abs(Math.sin(Math.PI * s.beat)); cup.rotation.z = .05 * s.jiggle[0] + .12 * s.win * Math.sin(Math.PI * s.beat);
    };
  },
};
