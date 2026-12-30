// Two feet seen from above. Toes lift before the note and tap down right on it.
export default {
  name: 'toes', layout: 'pads', lanes: ['L', 'R'], calls: ['LEFT', 'RIGHT'], chords: true, verb: 'step!',
  pads: [[330, 850], [750, 850]],
  camera: { pos: [0, 8.2, 4.2], look: [0, 0, -1.55], fov: 40 },

  build(stage) {
    const { ball, pill, disc, group } = stage.shapes, { body, accent, lanes } = stage.theme;
    const feet = [-1, 1].map((k, i) => {
      disc(.62, .06, lanes[i], undefined, [k * .92, .03, -.75]);                      // spot to tap
      const foot = group(undefined, [k * .86, .16, 1.55]); foot.rotation.y = -k * .10; // turns at the heel
      ball(.42, body, foot, [0, .22, 0], [.92, .85, 1.0]);                            // heel
      ball(.50, body, foot, [0, .22, -.82], [.88, .52, 1.75]);                        // middle
      const ball_ = ball(.50, body, foot, [0, .16, -1.55], [1.12, .46, .95]);
      const leg = pill(.34, 1.5, accent, foot, [0, .95, .75]); leg.rotation.x = .95; // ankle and leg
      const front = group(foot, [0, .14, -1.80]), sizes = [.27, .20, .185, .17, .155];
      const toes = sizes.map((r, n) => { const t = ball(r, body, front, [k * (-.36 + n * .225 + (n ? .06 : 0)), .04, -.36 + n * n * .024], [1, .88, 1.35]); return t; });
      return { foot, front, toes, ball_ };
    });
    return s => feet.forEach(({ foot, front, toes, ball_ }, i) => {
      const p = s.press[i], w = s.windup[i], j = s.jiggle[i];
      foot.rotation.x = .10 * (1 - p) + .20 * w + .015 * j;
      front.rotation.x = .30 * (1 - p) + .45 * w - .06 * p + s.strain * .05 * Math.sin(s.t * 62 + i);
      ball_.scale.set(1.12 + .06 * p + .04 * j, .46 - .04 * p, .95);
      toes.forEach((t, n) => { t.scale.set(1 + .10 * p + .06 * j, .88 - .14 * p, 1.35); t.position.y = .04 + s.win * .16 * Math.max(0, Math.sin(Math.PI * 2 * s.beat - n * .9)); });
      foot.rotation.z = s.win * .16 * Math.sin(Math.PI * s.beat) * (i ? -1 : 1);
    });
  },
};
