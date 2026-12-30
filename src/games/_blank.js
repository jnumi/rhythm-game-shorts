// The smallest possible game: one block per lane that ducks on the note. Copy this file to start a new game.
export default {
  name: 'blocks',                       // used in the title: blocks mode
  layout: 'columns',                    // 'columns' = flat lanes side by side, 'pads' = each lane ends at its own spot
  lanes: ['1', '2', '3'],               // what is written on each target, one entry per lane
  calls: ['ONE', 'TWO', 'THREE'],       // the word shown (and spoken) for each lane
  chords: false,                        // true = both lanes can be hit together (only for games with 2 lanes)
  verb: 'press!',                         // the word in the warm up
  camera: { pos: [0, 2.6, 9.5], look: [0, 2.5, 0], fov: 42 },

  build(stage, cfg) {
    const { ball, block, group } = stage.shapes, { body, lanes } = stage.theme;
    const blocks = [-1.3, 0, 1.3].map((x, i) => { const g = group(undefined, [x, 0, 0]); block(.9, .9, .9, .16, body, g, [0, .45, 0]); ball(.24, lanes[i], g, [0, 1.1, 0]); return g; });

    // Called once per frame. s.press[i] is 0 to 1 and reaches 1 exactly on the note.
    return s => blocks.forEach((g, i) => {
      const down = s.press[i], wobble = s.jiggle[i];
      g.scale.set(1 + .18 * down - .08 * wobble, 1 - .34 * down + .10 * wobble + .10 * s.windup[i], 1 + .18 * down);
      g.rotation.z = s.win * .15 * Math.sin(Math.PI * s.beat + i) + s.strain * .03 * Math.sin(s.t * 60 + i);
    });
  },
};
