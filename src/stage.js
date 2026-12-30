// The studio every game stands in: camera, lights, floor, back wall, plus simple shape builders.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };
export const W = 1080, H = 1920;
export const ZOOM = .93, DROP = 105;                    // makes the 3D picture a bit smaller and moves it down
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function makeStage(theme, cfg) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.background = backdrop(theme);
  const key = new THREE.DirectionalLight('#fff4e6', theme.night ? 1.9 : 2.1);
  key.position.set(-3.5, 7, 5); key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -.0004; key.shadow.normalBias = .03;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5, near: 1, far: 20 });
  scene.add(key, new THREE.HemisphereLight('#ffffff', theme.floor, theme.night ? 1.1 : 1.35));
  const camera = new THREE.PerspectiveCamera(40, W / H, .1, 60); camera.zoom = ZOOM; camera.setViewOffset(W, H, 0, -DROP, W, H);

  /** Flat comic color with three steps of light. */
  const steps = new THREE.DataTexture(new Uint8Array([150, 205, 255]), 3, 1, THREE.RedFormat); steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
  const paint = (color, { roughness, ...extra } = {}) => new THREE.MeshToonMaterial({ color, gradientMap: steps, ...extra });
  // Ink line: the same shape again, a little bigger and inside out, pushed back so parts that belong together stay joined.
  const line = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { ink: { value: new THREE.Color(theme.ink) } }, vertexShader: 'void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*.032;p.z-=.10;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform vec3 ink;void main(){gl_FragColor=vec4(ink,1.);\n#include <colorspace_fragment>\n}' });
  const mesh = (geometry, color, parent = scene, pos = [0, 0, 0], scale = [1, 1, 1]) => {
    const m = new THREE.Mesh(geometry, color.isMaterial ? color : paint(color));
    m.position.set(...pos); m.scale.set(...scale); m.castShadow = m.receiveShadow = true; parent.add(m);
    if (geometry.type !== 'PlaneGeometry' && m.material.side !== THREE.DoubleSide) m.add(new THREE.Mesh(geometry, line));
    return m;
  };
  const shapes = {
    mesh, paint,
    group: (parent = scene, pos = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; },
    ball: (r, color, parent, pos, scale) => mesh(new THREE.SphereGeometry(r, 40, 28), color, parent, pos, scale),
    pill: (r, length, color, parent, pos, scale) => mesh(new THREE.CapsuleGeometry(r, length, 10, 28), color, parent, pos, scale),
    block: (w, h, d, r, color, parent, pos) => mesh(new RoundedBoxGeometry(w, h, d, 5, r), color, parent, pos),
    disc: (r, h, color, parent, pos) => mesh(new THREE.CylinderGeometry(r, r, h, 48), color, parent, pos),
    /** A pill that can be stretched between two moving points with bone.set(a, b). */
    bone: (r, length, color, parent = scene) => {
      const m = shapes.pill(r, length, color, parent), up = v3(0, 1, 0), d = v3();
      m.set = (a, b) => { d.subVectors(b, a); m.position.addVectors(a, b).multiplyScalar(.5); m.scale.y = 1; m.quaternion.setFromUnitVectors(up, d.normalize()); };
      return m;
    },
  };

  mesh(new THREE.PlaneGeometry(40, 40), paint(theme.floor, { roughness: .8 }), scene, [0, 0, 0]).rotation.x = -Math.PI / 2;
  if (cfg.sign) sign(cfg.sign);
  /** Optional wall sign: "sign": "ANY TEXT" in the settings. "signAt" moves it. */
  function sign(text) {
    const lines = [].concat(text), c = document.createElement('canvas'); c.width = 1024; c.height = 200 * lines.length + 80;
    const k = c.getContext('2d'); k.fillStyle = '#fff'; k.fillRect(0, 0, c.width, c.height); k.strokeStyle = theme.accent; k.lineWidth = 18; k.strokeRect(18, 18, c.width - 36, c.height - 36);
    k.fillStyle = theme.ink; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '700 150px Fredoka'; lines.forEach((l, i) => k.fillText(l, 512, 145 + 200 * i, 900));
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const at = cfg.signAt || [1.3, 2.6, -5], w = cfg.signWidth || 2.6;
    mesh(new THREE.PlaneGeometry(w, w * c.height / c.width), paint('#fff', { map: tex, fog: false }), scene, at);
  }
  return { renderer, scene, camera, key, shapes, theme };
}
/** Wide diagonal stripes behind everything. */
function backdrop(theme) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const k = c.getContext('2d');
  k.fillStyle = theme.back; k.fillRect(0, 0, W, H); k.fillStyle = theme.stripe || theme.back;
  for (let x = -H; x < W + H; x += 260) { k.beginPath(); k.moveTo(x, 0); k.lineTo(x + 130, 0); k.lineTo(x + 130 - H * .5, H); k.lineTo(x - H * .5, H); k.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
