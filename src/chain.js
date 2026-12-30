// Bends a finger. Given where it starts and where its tip must be, returns every joint.
// All joints bend by the same angle, so it always looks like a natural curl and the tip always arrives.
import { v3 } from './stage.js';

export function curl(base, tip, lengths, side) {
  const total = lengths.reduce((a, b) => a + b, 0), chord = v3().subVectors(tip, base), want = Math.min(chord.length(), total * .9995);
  const along = chord.normalize(), out = side.clone().addScaledVector(along, -side.dot(along)).normalize();
  const walk = bend => { const pts = [[0, 0]]; let ang = 0, x = 0, y = 0; for (const l of lengths) { x += l * Math.cos(ang); y += l * Math.sin(ang); pts.push([x, y]); ang -= bend; } return pts; };
  let lo = 0, hi = 2.2; for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2, e = walk(mid).at(-1); if (Math.hypot(...e) > want) lo = mid; else hi = mid; }
  const pts = walk((lo + hi) / 2), end = pts.at(-1), turn = Math.atan2(end[1], end[0]), c = Math.cos(-turn), n = Math.sin(-turn);
  return pts.map(([x, y]) => base.clone().addScaledVector(along, x * c - y * n).addScaledVector(out, x * n + y * c));
}
