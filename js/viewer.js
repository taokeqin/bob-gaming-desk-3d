// Bob RGB Gaming Desk configurator — Three.js viewer for REAL Bob-compiled .glb modules.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';

export const THEMES = {
  green:  { name: '毒液绿',   color: '#00ff55', wave: false },
  purple: { name: '赛博紫',   color: '#a855f7', wave: false },
  cyan:   { name: '极地冰蓝', color: '#00e5ff', wave: false },
  red:    { name: '熔岩红',   color: '#ff2a4b', wave: false },
  wave:   { name: '幻彩流光', color: '#00ff55', wave: true },
};
export const FINISHES = {
  carbon: { name: '碳纤维纹理', color: 0xffffff, metalness: 0.35, roughness: 0.38, clearcoat: 0.9 },
  matte:  { name: '哑光黑铝',   color: 0x15171b, metalness: 0.55, roughness: 0.62, clearcoat: 0.1 },
  walnut: { name: '深胡桃木',   color: 0xffffff, metalness: 0.0,  roughness: 0.42, clearcoat: 0.45 },
};
export const MODULES = {
  monitor:  { file: 'monitor_ultrawide', label: '超宽曲面带鱼屏', price: 499, side: 'center' },
  pc:       { file: 'pc_tower',          label: '侧透 RGB 水冷主机', price: 1299, side: 'pc' },
  keyboard: { file: 'keyboard_mouse',    label: 'RGB 机械键鼠套装 + 发光桌垫', price: 189, side: 'center' },
  headset:  { file: 'headset_stand',     label: 'RGB 电竞耳机与支架', price: 129, side: 'left' },
  speakers: { file: 'speakers',          label: '桌面电竞音箱一对', price: 149, side: 'split' },
};
export const DESK_PRICE = { 120: 299, 150: 349, 180: 399 };
const THEME_NAMES = { en: { green: 'Venom Green', purple: 'Cyber Purple', cyan: 'Ice Cyan', red: 'Crimson Red', wave: 'Chroma Wave' }, zh: { green: '毒液绿', purple: '赛博紫', cyan: '极地冰蓝', red: '熔岩红', wave: '幻彩流光' } };
const FINISH_NAMES = { en: { carbon: 'Carbon Fiber', matte: 'Matte Obsidian', walnut: 'Dark Walnut' }, zh: { carbon: '碳纤维纹理', matte: '哑光黑铝', walnut: '深胡桃木' } };
const MODULE_NAMES = { en: { monitor: 'Ultrawide Curved Monitor', pc: 'Tempered-Glass RGB PC Tower', keyboard: 'RGB Mechanical KB/Mouse + Glow Mat', headset: 'RGB Gaming Headset & Stand', speakers: 'Dual RGB Desktop Speakers' }, zh: { monitor: '超宽曲面带鱼屏', pc: '侧透 RGB 水冷主机', keyboard: 'RGB 机械键鼠套装 + 发光桌垫', headset: 'RGB 电竞耳机与支架', speakers: '桌面电竞音箱一对' } };
const MODEL_DIR = './assets/models/';

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export function carbonTexture() {
  const S = 256, cell = 32;
  const c = canvas(S, S), g = c.getContext('2d');
  g.fillStyle = '#0b0c0e'; g.fillRect(0, 0, S, S);
  for (let y = -cell; y < S + cell; y += cell) {
    for (let x = -cell; x < S + cell; x += cell) {
      const horiz = ((x / cell) + (y / cell)) % 2 === 0;
      const grd = horiz ? g.createLinearGradient(x, y, x, y + cell) : g.createLinearGradient(x, y, x + cell, y);
      grd.addColorStop(0, '#050506'); grd.addColorStop(0.5, '#2a2d33'); grd.addColorStop(1, '#07080a');
      g.fillStyle = grd;
      g.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      g.strokeStyle = 'rgba(255,255,255,0.05)';
      g.lineWidth = 1;
      for (let k = 4; k < cell; k += 5) {
        g.beginPath();
        if (horiz) { g.moveTo(x + 2, y + k); g.lineTo(x + cell - 2, y + k); }
        else { g.moveTo(x + k, y + 2); g.lineTo(x + k, y + cell - 2); }
        g.stroke();
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function walnutTexture() {
  const W = 512, H = 512;
  const c = canvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#3a2014'; g.fillRect(0, 0, W, H);
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 170; i++) {
    const y = rnd() * H;
    const r = 20 + Math.floor(rnd() * 34), gg = 10 + Math.floor(rnd() * 16), b = 6 + Math.floor(rnd() * 8);
    g.strokeStyle = 'rgba(' + r + ',' + gg + ',' + b + ',' + (0.25 + rnd() * 0.45).toFixed(2) + ')';
    g.lineWidth = 0.6 + rnd() * 2.4;
    g.beginPath();
    for (let x = 0; x <= W; x += 8) {
      const yy = y + Math.sin(x * 0.012 + i) * 4 + Math.sin(x * 0.041 + i * 2.3) * 1.6;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function drawScreen(g, W, H, color, t) {
  g.fillStyle = '#020604'; g.fillRect(0, 0, W, H);
  const bg = g.createRadialGradient(W * 0.5, H * 0.55, 10, W * 0.5, H * 0.55, W * 0.6);
  bg.addColorStop(0, color + '55'); bg.addColorStop(1, '#000000');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = color + '66'; g.lineWidth = 1.5;
  const horizon = H * 0.62;
  for (let i = 0; i <= 24; i++) {
    const x = (i / 24) * W;
    g.beginPath(); g.moveTo(W / 2 + (x - W / 2) * 0.15, horizon); g.lineTo(x, H); g.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const p = ((i / 9) + (t * 0.25) % (1 / 9));
    const y = horizon + (H - horizon) * p * p * 1.6;
    if (y > H) continue;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  const sunR = H * 0.26, sx = W * 0.5, sy = horizon - sunR * 0.35;
  const sun = g.createLinearGradient(0, sy - sunR, 0, sy + sunR);
  sun.addColorStop(0, '#ffffff'); sun.addColorStop(0.35, color); sun.addColorStop(1, color + '22');
  g.save(); g.beginPath(); g.arc(sx, sy, sunR, 0, Math.PI * 2); g.clip();
  g.fillStyle = sun; g.fillRect(sx - sunR, sy - sunR, sunR * 2, sunR * 2);
  g.fillStyle = '#020604';
  for (let i = 0; i < 6; i++) g.fillRect(sx - sunR, sy + sunR * 0.05 + i * sunR * 0.16, sunR * 2, 2 + i * 1.5);
  g.restore();
  g.strokeStyle = color; g.lineWidth = 2;
  g.strokeRect(28, 26, 210, 110);
  g.fillStyle = color; g.font = 'bold 22px monospace';
  g.fillText('SYS // ONLINE', 44, 58);
  g.font = '16px monospace';
  for (let i = 0; i < 3; i++) {
    const w = 60 + ((Math.sin(t * 1.7 + i * 2) + 1) / 2) * 110;
    g.fillStyle = color + 'aa'; g.fillRect(44, 74 + i * 18, w, 8);
  }
  g.strokeRect(W - 238, 26, 210, 110);
  g.fillStyle = color; g.font = 'bold 20px monospace';
  g.fillText('FPS ' + (232 + Math.round(Math.sin(t * 3) * 9)), W - 222, 58);
  g.beginPath();
  for (let i = 0; i < 40; i++) {
    const x = W - 222 + i * 4.6, y = 100 - Math.abs(Math.sin(i * 0.45 + t * 4)) * 26;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  g.textAlign = 'center';
  g.font = 'bold 64px sans-serif';
  g.shadowColor = color; g.shadowBlur = 28;
  g.fillStyle = '#ffffff';
  g.fillText('BOB  RGB  ARENA', W / 2, H * 0.47);
  g.shadowBlur = 0;
  g.font = '20px monospace'; g.fillStyle = color;
  g.fillText('PARAMETRIC 3D · COMPILED FROM .bob SCRIPT', W / 2, H * 0.47 + 36);
  g.textAlign = 'left';
  g.fillStyle = 'rgba(0,0,0,0.18)';
  for (let y = 0; y < H; y += 4) g.fillRect(0, y, W, 1.5);
}

function boxUV(geo, scale) {
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const nx = Math.abs(nor.getX(i)), ny = Math.abs(nor.getY(i)), nz = Math.abs(nor.getZ(i));
    let u, v;
    if (ny >= nx && ny >= nz) { u = pos.getX(i); v = pos.getZ(i); }
    else if (nx >= nz) { u = pos.getZ(i); v = pos.getY(i); }
    else { u = pos.getX(i); v = pos.getY(i); }
    uv[i * 2] = u * scale; uv[i * 2 + 1] = v * scale;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

function screenUV(geo) {
  geo.computeBoundingBox();
  const bb = geo.boundingBox;
  const pos = geo.attributes.position, nor = geo.attributes.normal;
  const uv = new Float32Array(pos.count * 2);
  const R = 1.9, cz = bb.max.z + R;
  let maxA = 0.0001;
  for (let i = 0; i < pos.count; i++) maxA = Math.max(maxA, Math.abs(Math.atan2(pos.getX(i), cz - pos.getZ(i))));
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const front = nor.getZ(i) > 0.5;
    const a = Math.atan2(x, cz - z);
    uv[i * 2] = front ? 0.5 + (a / maxA) * 0.5 : 0.001;
    uv[i * 2 + 1] = front ? (y - bb.min.y) / (bb.max.y - bb.min.y) : 0.001;
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}

export class DeskViewer {
  constructor(container, opts = {}) {
    this.container = container;
    this.embed = !!opts.embed;
    this.onProgress = opts.onProgress || (() => {});
    this.state = {
      width: 150, theme: 'green', finish: 'carbon',
      modules: { monitor: true, pc: true, keyboard: true, headset: true, speakers: true },
      autoRotate: !!opts.autoRotate, explode: false,
    };
    this.groups = {};
    this.desks = {};
    this.rgbMats = [];
    this.lights = [];
    this.explodeTarget = 0;
    this.explodeCur = 0;
    this.camAnim = null;
    this.clock = new THREE.Clock();
    this.loaded = false;
  }

  async init() {
    const el = this.container;
    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#07090d');
    scene.fog = new THREE.Fog('#07090d', 9, 22);
    this.scene = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.45;

    const camera = new THREE.PerspectiveCamera(38, el.clientWidth / el.clientHeight, 0.05, 60);
    this.camera = camera;
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.5;
    controls.maxDistance = 7;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.autoRotateSpeed = 1.2;
    controls.autoRotate = this.state.autoRotate;
    this.controls = controls;
    controls.addEventListener('start', () => { this.camAnim = null; });

    scene.add(new THREE.HemisphereLight(0x8fa4c8, 0x050608, 0.4));
    const key = new THREE.DirectionalLight(0xdfe8ff, 2.3);
    key.position.set(-2.2, 3.4, 2.4);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5;
    key.shadow.camera.top = 2.5; key.shadow.camera.bottom = -2.5;
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 10;
    key.shadow.bias = -0.0004;
    key.shadow.radius = 4;
    scene.add(key);
    const rimL = new THREE.SpotLight(0xffffff, 0, 12, Math.PI / 5, 0.5, 1.2);
    rimL.position.set(-3.0, 2.2, -2.2); rimL.target.position.set(0, 0.7, 0); scene.add(rimL, rimL.target);
    const rimR = new THREE.SpotLight(0xcfe6ff, 0, 12, Math.PI / 5, 0.5, 1.2);
    rimR.position.set(3.2, 1.9, -1.8); rimR.target.position.set(0.2, 0.7, 0); scene.add(rimR, rimR.target);
    const fill = new THREE.DirectionalLight(0x9fb4d8, 0.9);
    fill.position.set(0.5, 1.2, 3.5); scene.add(fill);

    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(9, 96),
      new THREE.MeshStandardMaterial({ color: 0x080a0e, roughness: 0.55, metalness: 0.35 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.003;
    floor.receiveShadow = true;
    scene.add(floor);

    const mk = (x, y, z, i, d) => { const p = new THREE.PointLight(0x00ff55, i, d, 1.6); p.position.set(x, y, z); scene.add(p); this.lights.push(p); return p; };
    this.lightRear = mk(0, 0.62, -0.55, 1.6, 2.2);
    this.lightFront = mk(0, 0.66, 0.42, 1.0, 1.6);
    this.lightPC = mk(0.92, 0.28, -0.3, 1.2, 1.4);
    this.lightScreen = mk(0, 1.0, 0.25, 0.8, 1.8);

    this.texCarbon = carbonTexture();
    this.texWalnut = walnutTexture();
    this.screenCanvas = canvas(1024, 420);
    this.screenTex = new THREE.CanvasTexture(this.screenCanvas);
    this.screenTex.colorSpace = THREE.SRGBColorSpace;
    this.screenTex.anisotropy = 8;

    await this.loadAll();
    this.applyTheme();
    this.applyFinish();
    this.applyLayout();
    this.setPreset('hero', true);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(el.clientWidth, el.clientHeight), 0.85, 0.55, 0.75);
    composer.addPass(this.bloom);
    composer.addPass(new OutputPass());
    this.composer = composer;

    new ResizeObserver(() => this.resize()).observe(el);
    this.resize();
    renderer.setAnimationLoop(() => this.frame());
    this.loaded = true;
  }

  async loadAll() {
    const loader = new GLTFLoader();
    const files = ['desk_120', 'desk_150', 'desk_180', ...Object.values(MODULES).map(m => m.file)];
    let done = 0;
    const scenes = await Promise.all(files.map(async (f) => {
      const g = await loader.loadAsync(MODEL_DIR + f + '.glb');
      done++; this.onProgress(done / files.length, f);
      return g.scene;
    }));
    files.forEach((f, i) => {
      const root = scenes[i];
      this.prepare(root);
      if (f.startsWith('desk_')) this.desks[f.slice(5)] = root;
      else this.groups[Object.keys(MODULES).find(k => MODULES[k].file === f)] = root;
      this.scene.add(root);
    });
  }

  prepare(root) {
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      o.receiveShadow = true;
      const name = o.name;
      const m = o.material;
      o.userData.pos = o.position.clone();
      if (name.includes('rgb')) {
        const em = new THREE.MeshStandardMaterial({ color: 0x050505, emissive: new THREE.Color('#00ff55'), emissiveIntensity: 2.6, roughness: 0.4, metalness: 0 });
        o.material = em;
        o.geometry.computeBoundingBox();
        const c = o.geometry.boundingBox.getCenter(new THREE.Vector3());
        this.rgbMats.push({ mesh: o, mat: em, base: c.x });
      } else if (name === 'monitor_screen') {
        screenUV(o.geometry);
        o.material = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: this.screenTex, emissiveIntensity: 1.3, roughness: 0.18, metalness: 0 });
      } else if (name === 'desk_top') {
        boxUV(o.geometry, 3.2);
        o.material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.18 });
        this.deskTops = this.deskTops || [];
        this.deskTops.push(o);
      } else if (name === 'pc_glass_side') {
        o.material = new THREE.MeshPhysicalMaterial({ color: 0x9fb4c4, transmission: 0.9, thickness: 0.004, roughness: 0.04, metalness: 0, transparent: true, ior: 1.5, side: THREE.DoubleSide });
        o.castShadow = false;
      } else if (name === 'kb_keycaps') {
        m.color.set(0x1a1c21); m.roughness = 0.55;
      } else if (name === 'pad_surface') {
        m.color.set(0x0e0f12); m.roughness = 0.95;
      } else if (name === 'desk_edge_trim' || name.startsWith('leg_') || name === 'desk_beam') {
        m.metalness = 0.9; m.roughness = Math.min(m.roughness, 0.38);
      }
    });
  }

  applyTheme() {
    const th = THEMES[this.state.theme];
    this.waveOn = th.wave;
    const c = new THREE.Color(th.color);
    this.screenColor = th.color;
    if (!th.wave) {
      for (const r of this.rgbMats) r.mat.emissive.copy(c);
      for (const l of this.lights) l.color.copy(c);
    }
  }

  applyFinish() {
    const f = FINISHES[this.state.finish];
    for (const o of this.deskTops || []) {
      const m = o.material;
      m.color.set(f.color);
      m.map = this.state.finish === 'carbon' ? this.texCarbon : this.state.finish === 'walnut' ? this.texWalnut : null;
      m.metalness = f.metalness; m.roughness = f.roughness; m.clearcoat = f.clearcoat;
      m.needsUpdate = true;
    }
  }

  sideShift() { return (this.state.width / 100 - 1.5) / 2; }

  applyLayout() {
    const w = String(this.state.width);
    for (const k of Object.keys(this.desks)) this.desks[k].visible = k === w;
    const s = this.sideShift();
    for (const [k, g] of Object.entries(this.groups)) {
      g.visible = !!this.state.modules[k];
      const side = MODULES[k].side;
      g.userData.dx = side === 'left' ? -s : side === 'pc' ? s : 0;
      if (side === 'split') {
        g.traverse((o) => { if (o.isMesh) o.userData.dx = o.name.includes('left') ? -s : s; });
      }
    }
    this.lightPC.position.x = 0.92 + s;
  }

  setWidth(cm) { this.state.width = cm; this.applyLayout(); }
  setTheme(t) { this.state.theme = t; this.applyTheme(); }
  setFinish(f) { this.state.finish = f; this.applyFinish(); }
  setModule(k, on) { this.state.modules[k] = on; this.applyLayout(); }
  setAutoRotate(on) { this.state.autoRotate = on; this.controls.autoRotate = on; }
  setExplode(on) { this.explodeTarget = on ? 1 : 0; this.state.explode = on; }

  setPreset(name, immediate = false) {
    const s = this.sideShift();
    const P = {
      hero:   { pos: [1.55, 1.55, 2.45], tgt: [0.12 + s * 0.3, 0.62, 0] },
      player: { pos: [0.0, 1.12, 1.30], tgt: [0.0, 0.97, -0.05] },
      pc:     { pos: [0.30 + s, 0.50, 0.90], tgt: [1.07 + s, 0.26, -0.02] },
    }[name];
    if (!P) return;
    const pos = new THREE.Vector3(...P.pos), tgt = new THREE.Vector3(...P.tgt);
    if (immediate) { this.camera.position.copy(pos); this.controls.target.copy(tgt); this.controls.update(); }
    else this.camAnim = { pos, tgt };
  }

  resize() {
    const el = this.container;
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
  }

  updateExplode(dt) {
    const cur = this.explodeCur;
    const next = cur + (this.explodeTarget - cur) * Math.min(1, dt * 4.5);
    this.explodeCur = Math.abs(next - this.explodeTarget) < 0.001 ? this.explodeTarget : next;
    const e = this.explodeCur;
    const EX = {
      monitor: [0, 0.38, -0.05], pc: [0.45, 0.05, 0], keyboard: [0, 0.16, 0.30],
      headset: [-0.42, 0.22, 0], speakers: [0, 0.24, 0.0],
    };
    for (const [k, g] of Object.entries(this.groups)) {
      const [x, y, z] = EX[k];
      const dx = g.userData.dx || 0;
      if (k === 'speakers') {
        g.position.set(0, y * e, z * e);
        g.traverse((o) => {
          if (!o.isMesh) return;
          const left = o.name.includes('left');
          o.position.x = o.userData.pos.x + (o.userData.dx || 0) + (left ? -0.4 : 0.4) * e;
        });
      } else {
        g.position.set(dx + x * e, y * e, z * e);
      }
    }
    for (const d of Object.values(this.desks)) {
      d.traverse((o) => {
        if (!o.isMesh) return;
        const n = o.name;
        let y = 0;
        if (n.startsWith('leg_') || n === 'desk_beam') y = -0.22;
        if (n === 'desk_cable_tray') y = -0.10;
        if (n === 'desk_rgb_rear') y = 0.10;
        o.position.y = o.userData.pos.y + y * e;
      });
    }
  }

  frame() {
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;
    if (this.camAnim) {
      const a = this.camAnim;
      this.camera.position.lerp(a.pos, Math.min(1, dt * 4));
      this.controls.target.lerp(a.tgt, Math.min(1, dt * 4));
      if (this.camera.position.distanceTo(a.pos) < 0.005 && this.controls.target.distanceTo(a.tgt) < 0.005) this.camAnim = null;
    }
    this.controls.update();
    this.updateExplode(dt);

    let screenColor = this.screenColor;
    if (this.waveOn) {
      for (const r of this.rgbMats) r.mat.emissive.setHSL(((t * 0.12 + r.base * 0.35) % 1 + 1) % 1, 1, 0.55);
      for (let i = 0; i < this.lights.length; i++) this.lights[i].color.setHSL((t * 0.12 + i * 0.12) % 1, 1, 0.55);
      screenColor = '#' + new THREE.Color().setHSL((t * 0.12) % 1, 1, 0.55).getHexString();
    } else {
      const pulse = 0.92 + 0.08 * Math.sin(t * 2.2);
      for (const r of this.rgbMats) r.mat.emissiveIntensity = 2.6 * pulse;
    }

    this.screenTick = (this.screenTick || 0) + dt;
    if (this.screenTick > 1 / 30 || screenColor !== this.lastScreen) {
      this.screenTick = 0;
      this.lastScreen = screenColor;
      drawScreen(this.screenCanvas.getContext('2d'), 1024, 420, screenColor, t);
      this.screenTex.needsUpdate = true;
    }
    this.composer.render();
    this.frames = (this.frames || 0) + 1;
  }

  summary() {
    const w = this.state.width;
    const mods = Object.keys(MODULES).filter(k => this.state.modules[k]);
    const total = DESK_PRICE[w] + mods.reduce((a, k) => a + MODULES[k].price, 0);
    const code = { green: 'GRN', purple: 'PUR', cyan: 'CYN', red: 'RED', wave: 'WAV' }[this.state.theme];
    const fin = { carbon: 'CF', matte: 'MB', walnut: 'WN' }[this.state.finish];
    const sku = 'BOB-GD' + w + '-' + fin + '-' + code + '-' + (mods.map(k => k.slice(0, 2).toUpperCase()).join('') || 'BASE');
    return { w, mods, total, sku };
  }

  variantJSON(lang = 'en') {
    const s = this.summary();
    return {
      product: { title: lang === 'zh' ? 'Bob RGB 模块化电竞桌搭（示例）' : 'Bob RGB Modular Gaming Desk (demo)', vendor: 'Bob Gaming Lab' },
      variant: {
        sku: s.sku,
        option1: s.w + 'cm',
        option2: FINISH_NAMES[lang][this.state.finish],
        option3: THEME_NAMES[lang][this.state.theme],
        price: s.total.toFixed(2),
        currency: 'USD',
        requires_shipping: true,
        inventory_policy: 'continue',
      },
      add_ons: s.mods.map(k => ({ title: MODULE_NAMES[lang][k], price: MODULES[k].price.toFixed(2) })),
      media: { model_3d: ['desk_' + s.w + '.glb', ...s.mods.map(k => MODULES[k].file + '.glb')] },
      note: lang === 'zh' ? '示例定价，仅用于演示' : 'Demo pricing, for demonstration only',
    };
  }

  async exportGLB() {
    const exporter = new GLTFExporter();
    const root = new THREE.Group();
    root.name = 'bob_gaming_desk_setup';
    root.add(this.desks[String(this.state.width)].clone(true));
    for (const [k, g] of Object.entries(this.groups)) if (this.state.modules[k]) root.add(g.clone(true));
    const buf = await exporter.parseAsync(root, { binary: true });
    return new Blob([buf], { type: 'model/gltf-binary' });
  }
}
