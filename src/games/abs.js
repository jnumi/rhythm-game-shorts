// A plain torso with six blocks. Tense the left side, the right side, or crunch both.
export default {
  name: 'abs', layout: 'columns', lanes: ['L', 'R'], calls: ['LEFT', 'RIGHT'], chords: true, verb: 'tighten!',
  targetY: 760, laneGap: 80,
  camera: { pos: [0, 3.2, 9.4], look: [0, 3.72, 0], fov: 42 },

  build(stage) {
    const { ball, pill, block, disc, group } = stage.shapes, { body, accent, lanes } = stage.theme;
    disc(.80, .9, accent, undefined, [0, .42, 0]);                                    // shorts
    const torso = group(undefined, [0, .85, 0]);
    block(1.62, 1.75, .85, .36, body, torso, [0, .78, 0]);
    ball(.95, body, torso, [0, 1.50, 0], [1.10, .62, .52]);                           // chest
    disc(.24, .5, body, torso, [0, 2.05, 0]); const head = ball(.46, body, torso, [0, 2.52, 0]);
    const eyes = [-1, 1].map(k => ball(.055, stage.theme.ink, head, [k * .16, .04, .43]));
    for (const k of [-1, 1]) { const up = pill(.17, .75, body, torso, [k * 1.22, 1.98, -.10]); up.rotation.z = -k * .85; const fore = pill(.15, .75, body, torso, [k * 1.02, 2.46, -.22]); fore.rotation.z = k * 1.05; }
    const cubes = [0, 1].map(i => [0, 1, 2].map(r => block(.50, .31, .26, .10, lanes[i], torso, [(i ? 1 : -1) * .29, 1.02 - r * .35, .40])));
    const button = disc(.10, .05, lanes[2], undefined, [0, .62, .82]); button.rotation.x = Math.PI / 2;

    return s => {
      const [l, r] = s.press, both = Math.min(l, r), lean = r - l;
      torso.rotation.set(.26 * both + .015 * s.idle, .06 * lean, -.13 * lean + s.strain * .012 * Math.sin(s.t * 64)); torso.position.y = .85 - .06 * both;
      torso.scale.set(1 + .04 * both, 1 - .05 * both, 1); head.rotation.x = .15 * both;
      cubes.forEach((col, i) => col.forEach((c, n) => { const p = s.press[i], j = s.jiggle[i]; c.position.z = .40 + .10 * p + .03 * j; c.scale.set(1 + .06 * p + .04 * j, 1 - .12 * p + .05 * j, 1 + .3 * p); }));
      eyes.forEach(e => e.scale.y = 1 - .8 * Math.max(s.strain * .9, both * .7));
      torso.position.y += .14 * s.win * Math.abs(Math.sin(Math.PI * s.beat)); torso.rotation.y += .12 * s.win * Math.sin(Math.PI * s.beat);
    };
  },
};
