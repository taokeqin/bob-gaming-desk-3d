// Bob RGB Gaming Room configurator — Three.js viewer for REAL Bob-compiled .glb modules.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { STRINGS } from './i18n.js';

export const THEMES = {
  green:  { name: 'Venom Green',  color: '#00ff55', wave: false },
  purple: { name: 'Cyber Purple', color: '#a855f7', wave: false },
  cyan:   { name: 'Ice Cyan',     color: '#00e5ff', wave: false },
  red:    { name: 'Crimson Red',  color: '#ff2a4b', wave: false },
  wave:   { name: 'Chroma Wave',  color: '#00ff55', wave: true },
};
export const FINISHES = {
  carbon: { name: 'Carbon Fiber',   color: 0xffffff, metalness: 0.35, roughness: 0.38, clearcoat: 0.9 },
  matte:  { name: 'Matte Obsidian', color: 0x15171b, metalness: 0.55, roughness: 0.62, clearcoat: 0.1 },
  walnut: { name: 'Dark Walnut',    color: 0xffffff, metalness: 0.0,  roughness: 0.42, clearcoat: 0.45 },
};
export const MODULES = {
  monitor:  { file: 'monitor_ultrawide', price: 499,  side: 'center', group: 'desk' },
  pc:       { file: 'pc_tower',          price: 1299, side: 'pc',     group: 'desk' },
  keyboard: { file: 'keyboard_mouse',    price: 189,  side: 'center', group: 'desk' },
  headset:  { file: 'headset_stand',     price: 129,  side: 'left',   group: 'desk' },
  speakers: { file: 'speakers',          price: 149,  side: 'split',  group: 'desk' },
  wall_rgb: { file: 'wall_rgb',          price: 399,  side: 'room',   group: 'room' },
  pegboard: { file: 'wall_pegboard',     price: 189,  side: 'room',   group: 'room' },
  consoles: { file: 'consoles',          price: 849,  side: 'room',   group: 'room' },
  chair:    { file: 'gaming_chair',      price: 449,  side: 'room',   group: 'room' },
};
export const DESK_PRICE = { 120: 299, 150: 349, 180: 399 };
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
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function walnutTexture() {
  const W = 512, H = 512;
  const c = canvas(W, H), g = c.getContext('2d');
  g.fillStyle = '#332014'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < H; y++) {
    const n = Math.sin(y * 0.09) * 14 + Math.sin(y * 0.27) * 6 + Math.sin(y * 0.03) * 18;
    const v = Math.max(0, Math.min(255, Math.round(52 + n)));
    g.fillStyle = `rgb(${v + 18},${Math.round(v * 0.65)},${Math.round(v * 0.42)})`;
    g.fillRect(0, y, W, 1);
  }
  g.strokeStyle = 'rgba(18,9,4,0.28)'; g.lineWidth = 1.2;
  for (let i = 0; i < 42; i++) {
    const y0 = (i / 42) * H;
    g.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = y0 + Math.sin(x * 0.02 + i) * 5;
      if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function drawScreen(c, color, t) {
  const W = c.width, H = c.height, g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#020408'); bg.addColorStop(0.55, '#07111a'); bg.addColorStop(1, '#020306');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const horizon = H * 0.58;
  g.strokeStyle = color + '44'; g.lineWidth = 1.4;
  for (let i = -9; i <= 9; i++) {
    const x = W / 2 + i * 70;
    g.beginPath(); g.moveTo(W / 2 + (x - W / 2) * 0.15, horizon); g.lineTo(x, H); g.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const p = ((i / 9) + (t * 0.25) % (1 / 9));
    const y = horizon + (H - horizon) * p * p * 1.6;
    if (y > H) continue;
    g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke();
  }
  const sunR = H * 0.24, sx = W * 0.5, sy = horizon - sunR * 0.35;
  const sun = g.createLinearGradient(0, sy - sunR, 0, sy + sunR);
  sun.addColorStop(0, color + 'cc'); sun.addColorStop(0.45, color + '88'); sun.addColorStop(1, color + '18');
  g.save(); g.beginPath(); g.arc(sx, sy, sunR, 0, Math.PI * 2); g.clip();
  g.fillStyle = sun; g.fillRect(sx - sunR, sy - sunR, sunR * 2, sunR * 2);
  g.fillStyle = '#03080d';
  for (let i = 0; i < 6; i++) g.fillRect(sx - sunR, sy + sunR * 0.06 + i * sunR * 0.16, sunR * 2, 2.5 + i * 1.6);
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
  g.font = 'bold 60px sans-serif';
  g.shadowColor = color; g.shadowBlur = 14;
  g.fillStyle = '#e8f4ff';
  g.fillText('BOB  RGB  ARENA', W / 2, H * 0.47);
  g.shadowBlur = 0;
  g.font = '20px monospace'; g.fillStyle = color;
  g.fillText('PARAMETRIC 3D · COMPILED FROM .bob SCRIPT', W / 2, H * 0.47 + 36);
  g.textAlign = 'left';
  g.fillStyle = 'rgba(0,0,0,0.22)';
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
      modules: {
        monitor: true, pc: true, keyboard: true, headset: true, speakers: true,
        wall_rgb: true, pegboard: true, consoles: true, chair: true,
      },
      autoRotate: !!opts.autoRotate, explode: false,
    };
    this.groups = {};
    this.desks = {};
    this.roomShell = null;
    this.slatMeshes = [];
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
    renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    this.renderer = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#06080c');
    scene.fog = new THREE.Fog('#06080c', 10, 26);
    this.scene = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.52;

    const camera = new THREE.PerspectiveCamera(42, el.clientWidth / el.clientHeight, 0.05, 60);
    this.camera = camera;
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 0.6;
    controls.maxDistance = 9.5;
    controls.maxPolarAngle = Math.PI * 0.495;
    controls.autoRotateSpeed = 0.9;
    controls.autoRotate = this.state.autoRotate;
    this.controls = controls;
    controls.addEventListener('start', () => { this.camAnim = null; });

    scene.add(new THREE.HemisphereLight(0xa3bce2, 0x0b0e16, 0.58));
    const key = new THREE.DirectionalLight(0xe6eeff, 2.1);
    key.position.set(2.8, 3.8, 3.2);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -2.8; key.shadow.camera.right = 2.8;
    key.shadow.camera.top = 2.8; key.shadow.camera.bottom = -2.8;
    key.shadow.camera.near = 0.5; key.shadow.camera.far = 12;
    key.shadow.bias = -0.0005;
    key.shadow.radius = 4;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0xbfd4f5, 1.05);
    fill.position.set(-1.6, 2.1, 3.4);
    scene.add(fill);

    const consoleFill = new THREE.SpotLight(0xdceaff, 0.85, 5.5, Math.PI / 3.5, 0.65, 1.2);
    consoleFill.position.set(2.2, 2.1, 1.7);
    consoleFill.target.position.set(1.58, 0.52, -0.05);
    scene.add(consoleFill, consoleFill.target);

    const wallFill = new THREE.SpotLight(0xcde0ff, 1.2, 6.0, Math.PI / 3, 0.7, 1.2);
    wallFill.position.set(0.6, 2.1, 2.0);
    wallFill.target.position.set(-1.3, 1.35, -0.2);
    scene.add(wallFill, wallFill.target);

    // Subtle dark outer studio plane below the room floor slab
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(12, 64),
      new THREE.MeshStandardMaterial({ color: 0x05070a, roughness: 0.7, metalness: 0.2 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.042;
    scene.add(floor);

    const mk = (x, y, z, i, d, phase = 0) => {
      const p = new THREE.PointLight(0x00ff55, i, d, 1.6);
      p.position.set(x, y, z);
      scene.add(p);
      this.lights.push({ light: p, phase });
      return p;
    };
    this.lightRear     = mk(0.0,  0.72, -0.35, 1.6, 2.8, 0.00);
    this.lightHex      = mk(0.0,  1.65, -0.18, 1.8, 3.0, 0.18);
    this.lightLeftWall = mk(-1.22, 1.38, -0.55, 1.4, 3.0, 0.36);
    this.lightConsole  = mk(1.58, 0.78,  0.22, 0.75, 2.4, 0.54);
    this.lightPC       = mk(1.02, 0.32,  0.22, 1.1, 1.8, 0.72);
    this.lightFront    = mk(0.0,  0.66,  0.42, 0.9, 1.8, 0.88);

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
    // Tuned UnrealBloomPass: lush neon glow on RGB strips & hex panels, razor-sharp monitor HUD
    this.bloom = new UnrealBloomPass(new THREE.Vector2(el.clientWidth, el.clientHeight), 0.46, 0.42, 0.95);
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
    const files = ['desk_120', 'desk_150', 'desk_180', 'room_shell', ...Object.values(MODULES).map(m => m.file)];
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
      else if (f === 'room_shell') this.roomShell = root;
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

      if (name === 'room_slats' || name === 'room_slat_backing') {
        this.slatMeshes.push(o);
      }
      if (name === 'room_slats') {
        boxUV(o.geometry, 1.4);
        o.material = new THREE.MeshStandardMaterial({ color: 0xb8845c, map: this.texWalnut, roughness: 0.52, metalness: 0.04 });
      } else if (name === 'room_floor') {
        o.material = new THREE.MeshStandardMaterial({ color: 0x131720, roughness: 0.46, metalness: 0.25 });
        o.castShadow = false;
      } else if (name === 'room_wall_back' || name === 'room_wall_left') {
        o.material = new THREE.MeshStandardMaterial({ color: 0x161b25, roughness: 0.86, metalness: 0.05 });
        o.castShadow = false;
      } else if (name.includes('rgb')) {
        const isHex = name.startsWith('hex_rgb_');
        const em = new THREE.MeshStandardMaterial({
          color: 0x050505,
          emissive: new THREE.Color('#00ff55'),
          emissiveIntensity: isHex ? 2.1 : 2.25,
          roughness: 0.35,
          metalness: 0,
        });
        o.material = em;
        o.geometry.computeBoundingBox();
        const c = o.geometry.boundingBox.getCenter(new THREE.Vector3());
        let phase = c.x * 0.22 + c.y * 0.14 - c.z * 0.10;
        if (isHex) {
          const num = parseInt(name.slice(8), 10) || 1;
          phase = (num - 1) * 0.11;
        }
        this.rgbMats.push({ mesh: o, mat: em, phase });
      } else if (name === 'switch_led') {
        o.material = new THREE.MeshStandardMaterial({ color: 0x00ff55, emissive: new THREE.Color('#00ff55'), emissiveIntensity: 2.2, roughness: 0.2 });
      } else if (name === 'ps5_fins' || name === 'ps5_dualsense_white' || name === 'pegboard_ctrl_1') {
        m.color.set(0xb8c0ca); m.roughness = 0.42; m.metalness = 0.04;
      } else if (name === 'ps5_core') {
        m.color.set(0x0c0e12); m.roughness = 0.12; m.metalness = 0.2;
      } else if (name === 'switch_joycon_blue') {
        m.color.set(0x00a8e8); m.roughness = 0.38; m.metalness = 0.04;
      } else if (name === 'switch_joycon_red') {
        m.color.set(0xe83344); m.roughness = 0.38; m.metalness = 0.04;
      } else if (name === 'monitor_screen') {
        screenUV(o.geometry);
        o.material = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: 0xffffff, emissiveMap: this.screenTex, emissiveIntensity: 0.92, roughness: 0.18, metalness: 0 });
      } else if (name === 'desk_top') {
        boxUV(o.geometry, 3.2);
        o.material = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.35, roughness: 0.38, clearcoat: 0.9, clearcoatRoughness: 0.18 });
        this.deskTops = this.deskTops || [];
        this.deskTops.push(o);
      } else if (name === 'pc_glass_side' || name === 'shelf_display_glass') {
        o.material = new THREE.MeshPhysicalMaterial({ color: 0x9fb8cc, transmission: 0.88, thickness: 0.004, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.42, ior: 1.5, side: THREE.DoubleSide });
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
      for (const l of this.lights) l.light.color.copy(c);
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
    for (const m of this.slatMeshes) m.visible = !!this.state.modules.wall_rgb;
    this.lightHex.visible = !!this.state.modules.wall_rgb;
    this.lightConsole.visible = !!this.state.modules.consoles;
    this.lightPC.visible = !!this.state.modules.pc;
    this.lightPC.position.x = 1.02 + s;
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
      hero:     { pos: [2.78, 2.08, 3.48], tgt: [0.18, 0.90, -0.06] },
      desk:     { pos: [1.05, 1.38, 1.88], tgt: [0.0,  0.86,  0.02] },
      consoles: { pos: [1.14, 0.90, 1.50], tgt: [1.56, 0.56, -0.02] },
      wall:     { pos: [1.25, 1.58, 2.25], tgt: [-0.78, 1.38, -0.28] },
      player:   { pos: [-0.04, 1.18, 1.15], tgt: [0.0, 0.98, -0.10] },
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
      monitor: [0, 0.34, -0.05], pc: [0.35, 0.05, 0], keyboard: [0, 0.16, 0.28],
      headset: [-0.36, 0.22, 0], speakers: [0, 0.22, 0.0],
      wall_rgb: [0, 0.22, 0.18], pegboard: [0.22, 0.12, 0], consoles: [0.32, 0.12, 0.16], chair: [-0.15, 0.05, 0.35],
    };
    for (const [k, g] of Object.entries(this.groups)) {
      const [x, y, z] = EX[k] || [0, 0, 0];
      const dx = g.userData.dx || 0;
      if (k === 'speakers') {
        g.position.set(0, y * e, z * e);
        g.traverse((o) => {
          if (!o.isMesh) return;
          const left = o.name.includes('left');
          o.position.x = o.userData.pos.x + (o.userData.dx || 0) + (left ? -0.35 : 0.35) * e;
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

    if (this.waveOn) {
      const c = new THREE.Color();
      for (const r of this.rgbMats) {
        c.setHSL(((t * 0.18 + r.phase) % 1 + 1) % 1, 0.98, 0.52);
        r.mat.emissive.copy(c);
      }
      for (const l of this.lights) {
        c.setHSL(((t * 0.18 + l.phase) % 1 + 1) % 1, 0.98, 0.52);
        l.light.color.copy(c);
      }
      c.setHSL((t * 0.18) % 1, 0.95, 0.55);
      this.screenColor = '#' + c.getHexString();
    }

    if (!this._lastScr || t - this._lastScr > 0.06) {
      this._lastScr = t;
      drawScreen(this.screenCanvas, this.screenColor || '#00ff55', t);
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
    const sku = 'BOB-GR' + w + '-' + fin + '-' + code + '-' + (mods.length + 'M');
    return { w, mods, total, sku };
  }

  variantJSON(lang = 'en') {
    const s = this.summary();
    const tr = STRINGS[lang] || STRINGS.en;
    return {
      product: { title: tr.jsonProduct, vendor: 'Bob Gaming Lab' },
      variant: {
        sku: s.sku,
        option1: s.w + 'cm',
        option2: tr.finishes[this.state.finish],
        option3: tr.themes[this.state.theme],
        price: s.total.toFixed(2),
        currency: 'USD',
        requires_shipping: true,
        inventory_policy: 'continue',
      },
      add_ons: s.mods.map(k => ({ title: tr.modules[k], price: MODULES[k].price.toFixed(2) })),
      media: { model_3d: ['room_shell.glb', 'desk_' + s.w + '.glb', ...s.mods.map(k => MODULES[k].file + '.glb')] },
      note: tr.jsonNote,
    };
  }

  async exportGLB() {
    const exporter = new GLTFExporter();
    const root = new THREE.Group();
    root.name = 'bob_gaming_room_setup';
    if (this.roomShell) root.add(this.roomShell.clone(true));
    root.add(this.desks[String(this.state.width)].clone(true));
    for (const [k, g] of Object.entries(this.groups)) if (this.state.modules[k]) root.add(g.clone(true));
    const buf = await exporter.parseAsync(root, { binary: true });
    return new Blob([buf], { type: 'model/gltf-binary' });
  }
}
