// Entry point inside the browser. window.shot(frame) draws one frame and returns it as a JPEG.
import { makeStage, W, H } from './stage.js';
import { makeOverlay } from './overlay.js';
import { Timeline } from './timeline.js';
import { themes } from './themes.js';
import { games } from './games/index.js';
import letters from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2';

window.start = async (cfg, chart) => {
  const face = new FontFace('Fredoka', `url(${letters})`, { weight: '700' }); document.fonts.add(await face.load());
  const base = games[cfg.game], theme = { ...themes[cfg.theme || 'plain'], ...(cfg.colors || {}) }, game = { ...base };
  const stage = makeStage(theme, cfg), tl = new Timeline(chart, game.lanes.length), pose = game.build(stage, cfg);
  const flat = document.createElement('canvas'); flat.width = W; flat.height = H;
  const out = document.createElement('canvas'); out.width = W; out.height = H; const o = out.getContext('2d');
  const overlay = makeOverlay(flat.getContext('2d'), tl, game, theme, cfg), cam = { ...game.camera, ...(cfg.camera || {}) };
  window.shot = (frame, quality = .92) => {
    const s = tl.state(frame / 30);
    pose(s);
    const shake = s.strain * .008 + (s.t > chart.end ? Math.exp(-(s.t - chart.end) * 7) * .05 : 0);
    stage.camera.position.set(cam.pos[0] + shake * Math.sin(s.t * 71), cam.pos[1] + shake * Math.cos(s.t * 83), cam.pos[2]);
    stage.camera.lookAt(...cam.look); stage.camera.fov = cam.fov - 1.3 * s.punch - s.strain - 2.5 * s.win; stage.camera.updateProjectionMatrix();
    stage.renderer.render(stage.scene, stage.camera); overlay(s);
    o.drawImage(stage.renderer.domElement, 0, 0); o.drawImage(flat, 0, 0);
    return out.toDataURL('image/jpeg', quality);
  };
  return true;
};
