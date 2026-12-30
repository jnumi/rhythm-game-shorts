// A plain round head shared by the face games. Eyes, brows and mouth are returned so a game can move them.
import { THREE } from './stage.js';

export function makeFace(stage) {
  const { ball, pill, block, group, mesh, paint } = stage.shapes, { body, accent, ink } = stage.theme;
  const skin = paint(body), dark = paint(ink, { roughness: .35 }), head = group(undefined, [0, 1.85, 0]);
  block(2.2, 1.0, 1.1, .42, accent, undefined, [0, .10, -.1]);                          // shoulders
  mesh(new THREE.CylinderGeometry(.38, .42, .7, 40), skin, undefined, [0, .72, -.05]);  // neck
  ball(1.18, skin, head, [0, 0, 0], [1, 1.04, .94]);
  for (const k of [-1, 1]) ball(.24, skin, head, [k * 1.16, -.08, -.05], [.6, 1, .8]);  // ears
  ball(.15, skin, head, [0, -.16, 1.12], [1, .9, .9]);                                  // nose
  const eyes = [-1, 1].map(k => {
    const g = group(head, [k * .43, .16, .84]); g.rotation.y = k * .16;
    const white = ball(.30, '#ffffff', g, [0, 0, 0], [1, 1.08, .8]); white.castShadow = false;
    const pupil = group(g); ball(.135, dark, pupil, [0, 0, .20], [1, 1, .45]); ball(.04, '#ffffff', pupil, [.05, .06, .27]);
    // The lid is half a shell that rolls down over the eye.
    const lid = mesh(new THREE.SphereGeometry(.325, 40, 20, 0, 2 * Math.PI, 0, Math.PI / 2), paint(body, { side: THREE.DoubleSide }), g, [0, 0, 0], [1, 1.08, .86]);
    const lash = mesh(new THREE.TorusGeometry(.325, .030, 10, 40, Math.PI), dark, lid); lash.rotation.x = Math.PI / 2;
    return { g, white, pupil, lid, k };
  });
  const brows = [-1, 1].map(k => { const b = pill(.062, .40, dark, head, [k * .43, .68, 1.00]); b.rotation.set(-.2, k * .3, Math.PI / 2); return b; });
  for (let n = 0; n < 5; n++) { const a = (n - 2) * .34, tuft = pill(.13, .34, accent, head, [Math.sin(a) * .62, 1.10 + .12 * Math.cos(a), .05]); tuft.rotation.z = -a * 1.1; } // hair
  const mouth = ball(.20, '#7a2f3f', head, [0, -.58, 1.00], [1, .3, .3]);
  return {
    head, eyes, brows, mouth,
    /** closed: 0 = open, 1 = shut */
    setLid: (i, closed) => { eyes[i].pupil.visible = closed < .85; eyes[i].lid.rotation.x = -.75 + closed * 1.62; eyes[i].white.scale.set(1 - .25 * closed, 1.08 - .5 * closed, .8 - .35 * closed); eyes[i].white.position.y = .08 * closed; },
    setLook: (i, x, y) => { eyes[i].pupil.rotation.set(-y, x, 0); },
    setMouth: (wide, open) => mouth.scale.set(wide, open, .3),
  };
}
