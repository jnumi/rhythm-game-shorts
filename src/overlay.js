// Everything flat on top of the 3D picture: note paths, notes, hit bursts, words, progress ring, title, winning words.
import { W, H, ZOOM, DROP } from './stage.js';
import { clamp, mix, smooth, popIn } from './timeline.js';

export function makeOverlay(ctx, tl, game, theme, cfg) {
  const X = ctx, c = tl.c, INK = theme.ink, colors = theme.lanes, pads = game.layout === 'pads', beat = c.beat;
  const lane = i => colors[i % colors.length], HALO = theme.night ? INK : '#fff', TEXT = theme.night ? '#fff' : INK;

  // ---- where things are
  // Every lane is a straight line down. columns: 1 to 4 lanes side by side. pads: each lane ends at its own spot.
  const AHEAD = cfg.notesAhead || 3.8, SIZE = 80;      // how many beats of notes you can see coming (fewer = faster and more spread out, more = longer to react), and how big a target is
  const colW = game.laneWidth || Math.min(230, 940 / game.lanes.length), colX = i => W / 2 + (i - (game.lanes.length - 1) / 2) * (colW + (game.laneGap || 0)), colTop = 290, colHit = game.targetY || 930;
  const lower = y => H / 2 + (y - H / 2) * ZOOM + DROP;  // the 3D picture sits a bit lower and smaller, so the lines can be long
  const place = (i, ahead) => { // screen position and size of a note this many beats away
    const u = ahead / AHEAD, [x, y] = pads ? [W / 2 + (game.pads[i][0] - W / 2) * ZOOM, lower(game.pads[i][1])] : [colX(i), lower(colHit)]; return [x, y - u * (y - colTop), mix(1, .85, clamp(u))];
  };
  const target = i => place(i, 0);

  // ---- small drawing helpers
  const round = (x, y, r) => { X.beginPath(); X.arc(x, y, r, 0, 7); };
  /** Round letters that bob a little, with a soft outline and no box behind them. */
  function words(text, x, y, size, color, scale = 1, wave = 0) {
    if (scale <= .01) return;
    text = String(text).toLowerCase(); X.save(); X.translate(x, y); X.font = `700 ${size}px Fredoka`; X.textAlign = 'left'; X.textBaseline = 'middle'; X.lineJoin = 'round';
    const full = X.measureText(text).width, fit = Math.min(1, 940 / full); X.scale(scale * fit, scale * fit);
    const spots = [...text].map((ch, n) => [ch, X.measureText(text.slice(0, n)).width - full / 2, Math.sin(n * 1.1 + wave) * size * .045]);
    X.strokeStyle = HALO; X.lineWidth = size * .30; for (const [ch, cx, cy] of spots) X.strokeText(ch, cx, cy);
    X.fillStyle = color; for (const [ch, cx, cy] of spots) X.fillText(ch, cx, cy); X.restore();
  }

  // ---- paths and notes
  function drawPaths(s) {
    game.lanes.forEach((name, i) => { // a string of beads that flows toward the target
      const flow = ((s.t / beat * 4) % 1 + 1) % 1;
      for (let k = 0; k < AHEAD * 4; k++) { const u = (k + 1 - flow) / 4, [x, y, f] = place(i, u); X.globalAlpha = .75 * smooth(u, AHEAD, AHEAD - .4); X.fillStyle = lane(i); X.beginPath(); X.arc(x, y, 9 * f, 0, 7); X.fill(); }
      X.globalAlpha = 1;
    });
  }
  function drawNotes(s) {
    const { t } = s, list = c.notes.filter(n => tl.noteEnd(n) > t && n.t - t < AHEAD * beat).reverse();
    for (const n of list) for (const i of n.lanes) {
      if (n.hold > 0) { // long note: a ribbon from its start to its end
        const from = Math.max(0, (n.t - t) / beat), to = Math.min(AHEAD, (n.t + n.hold - t) / beat);
        for (const [w, color] of [[62, HALO], [44, lane(i)], [10, HALO]]) { X.strokeStyle = color; X.lineWidth = w; X.lineCap = X.lineJoin = 'round'; X.beginPath(); for (let k = 0; k <= 12; k++) { const [x, y] = place(i, mix(from, to, k / 12)); k ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke(); }
      }
      if (n.t <= t) continue;
      const [x, y, f] = place(i, (n.t - t) / beat), r = (n.big ? 62 : 46) * f; X.globalAlpha = smooth((n.t - t) / beat, AHEAD, AHEAD - .3);
      round(x, y, r + 9); X.fillStyle = HALO; X.fill(); round(x, y, r); X.fillStyle = lane(i); X.fill(); X.fillStyle = HALO; X.beginPath(); X.arc(x, y, r * .30, 0, 7); X.fill();
      X.globalAlpha = 1;
    }
  }
  function drawTargets(s) {
    game.lanes.forEach((name, i) => {
      const [x, y] = target(i), on = s.press[i] > .5, r = SIZE * (1 + .14 * s.hit[i] - .05 * s.windup[i]), text = name.toLowerCase();
      round(x, y, r + 14); X.fillStyle = HALO; X.fill(); round(x, y, r); X.fillStyle = on ? lane(i) : theme.night ? '#43295a' : '#fff'; X.fill(); X.strokeStyle = lane(i); X.lineWidth = 12; X.stroke();
      X.fillStyle = on ? (theme.night ? INK : '#fff') : theme.night ? '#fff' : INK; X.font = `700 ${text.length > 1 ? 34 : 70}px Fredoka`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(text.length > 1 ? text : name, x, y + 3, SIZE * 1.5);
    });
  }
  /** On every hit: short rays fly out and a circle grows and fades. */
  function drawHits(s) {
    c.notes.forEach(n => {
      const a = s.t - n.t; if (a < 0 || a > .42) return;
      const u = a / .42, far = 1 - (1 - u) ** 3, big = n.big ? 1.6 : 1;
      for (const i of n.lanes) {
        const [x, y] = target(i); X.strokeStyle = lane(i); X.lineCap = 'round'; X.globalAlpha = 1 - u * u;
        X.lineWidth = 16 * (1 - u) + 2; for (let k = 0; k < 12; k++) { const g = k / 12 * 2 * Math.PI + .26, r0 = SIZE * (1.15 + .75 * far * big), r1 = r0 + 64 * big * (1 - u); X.beginPath(); X.moveTo(x + Math.cos(g) * r0, y + Math.sin(g) * r0); X.lineTo(x + Math.cos(g) * r1, y + Math.sin(g) * r1); X.stroke(); }
        X.lineWidth = 10 * (1 - u); round(x, y, SIZE * (1.1 + .7 * far * big)); X.stroke(); X.globalAlpha = 1;
      }
    });
  }

  // ---- words
  function drawWord(s) {
    const { t } = s; if (t < -.02 || t > c.win) return;
    if (t >= c.end) return words(game.verb, W / 2 + 40, 170, 140, theme.accent, popIn(t, c.end - .03, .16), t * 5);
    const l = c.levels[tl.level(t)], say = { ...{ 0: game.verb, 3: 'keep it there', 4: 'all out!', 5: 'last stretch!' }, ...(cfg.words || {}) };
    let text, at, color = theme.accent;
    if (l.kind === 1) { const n = c.notes.filter(n => n.level === tl.level(t) && t >= n.t - .02).at(-1); if (!n) return; text = game.calls[n.lanes[0]]; at = n.t; color = lane(n.lanes[0]); }
    else { text = l.kind === 2 ? 'quicker!' : say[l.kind]; at = l.t; if (l.kind !== 3 && t - l.t > 4 * beat) return; }
    words(text, W / 2 + 60, 170, 104, color, popIn(t, at - .03, .16) * (1 + .05 * s.punch), t * 5);
  }
  /** Progress is a ring: one colored slice per level, with the number of hits in the middle. */
  function drawRing(s) {
    if (s.t < -.1 || s.t >= c.win) return;
    const x = 126, y = 170, r = 70, n = c.levels.length, gap = .16, part = 2 * Math.PI / n;
    X.fillStyle = HALO; X.beginPath(); X.arc(x, y, r + 18, 0, 7); X.fill(); X.lineCap = 'round'; X.lineWidth = 17;
    c.levels.forEach((l, i) => {
      const a = -Math.PI / 2 + i * part + gap, len = part - 2 * gap, u = clamp((s.t - l.t) / (l.end - l.t));
      X.strokeStyle = theme.night ? '#43295a' : theme.stripe || '#ddd'; X.beginPath(); X.arc(x, y, r, a, a + len); X.stroke(); if (u > 0) { X.strokeStyle = lane(i); X.beginPath(); X.arc(x, y, r, a, a + Math.max(.01, len * u)); X.stroke(); }
    });
    X.fillStyle = TEXT; X.font = `700 ${56 + 10 * s.punch}px Fredoka`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(tl.score(s.t), x, y + 4);
  }
  function drawTitle(s) {
    if (s.t >= 0) return;
    const lines = cfg.title || [`${game.name} mode`, 'stay on the beat'], k = popIn(s.t, -c.intro - .42, .24) * (1 - smooth(s.t, -.18, -.04)), w = s.beat * 2;
    words(lines[0], W / 2, 190, 168, theme.accent, k, w); if (lines[1]) words(lines[1], W / 2, 336, 88, TEXT, k, w + 2);
    if (cfg.subtitle) words(cfg.subtitle, W / 2, 432, 54, lane(1), k, w + 4);
  }
  function drawWin(s) {
    // The scene jumps back to the start while the color covers it, so the loop has no visible cut.
    const t = s.t < -c.intro ? s.t + c.total : s.t; if (t < c.win) return;
    const win = cfg.win || game.win || ['nailed it!', 'one more?'];
    if (t < c.reset) {
      words(win[0], W / 2, 250, 190, theme.accent, popIn(t, c.win) * (1 + .06 * s.punch), t * 7); words(`${c.notes.length} of ${c.notes.length}`, W / 2, 410, 92, TEXT, popIn(t, c.win + .22), t * 5);
      if (win[1]) words(win[1], W / 2, 520, 72, lane(1), popIn(t, c.win + 2.4 * beat), t * 5);
    }
    // Bars slide in from both sides, then slide on out.
    const rows = 8; X.fillStyle = theme.wipe;
    for (let k = 0; k < rows; k++) { const d = k * .012, shut = smooth(t, c.reset - .32 + d, c.reset - .12 + d), open = smooth(t, c.reset + d, c.reset + .20 + d), x0 = W * open, x1 = W * shut; if (x1 > x0) X.fillRect(k % 2 ? W - x1 : x0, k * H / rows, x1 - x0, H / rows + 1); }
  }

  return s => {
    X.clearRect(0, 0, W, H);
    if (s.t < c.win) {
      X.save(); X.beginPath(); X.rect(0, mix(490, 0, smooth(s.t, -.15, .05)), W, H); X.clip(); // the lines start under the title, then grow to full length
      drawPaths(s); drawHits(s); drawNotes(s); drawTargets(s); X.restore();
    }
    drawRing(s); drawWord(s); drawTitle(s); drawWin(s);
  };
}
