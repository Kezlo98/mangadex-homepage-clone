import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  loadStylizedTextures,
  createGenshinSkyDome,
  createStylizedWater,
  createInstancedGrassField,
  createDetailedTraveler,
  createDetailedPaimon,
  createDetailedMondstadtTree,
  createDetailedStatueOfTheSeven,
  createDetailedSlime,
  createDetailedAnemoculus,
  createDetailedChest,
  buildDetailedCelestiaScene,
} from './genshin-assets.js';

/* ==========================================================================
   1. Procedural Web Audio Engine (Dreamy Harp Ambience + Combat/Chime SFX)
   ========================================================================== */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.bgmTimer = null;
    this.noteIndex = 0;
  }

  ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) {
      this.stopBgm();
    } else {
      this.ensureCtx();
      this.startBgm();
    }
    return this.enabled;
  }

  playTone(freq, duration = 0.6, type = 'sine', volume = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  startBgm() {
    if (!this.enabled || this.bgmTimer) return;
    const melody = [
      349.23, 440.0, 523.25, 659.25, 587.33, 523.25,
      392.0, 493.88, 587.33, 783.99, 659.25, 587.33,
      329.63, 440.0, 493.88, 659.25, 587.33, 493.88,
      220.0, 329.63, 440.0, 523.25, 659.25, 440.0,
    ];
    this.bgmTimer = setInterval(() => {
      if (!this.enabled) return;
      const freq = melody[this.noteIndex % melody.length];
      this.playTone(freq, 1.45, 'triangle', 0.035);
      if (this.noteIndex % 6 === 0) {
        this.playTone(freq / 2, 2.2, 'sine', 0.03);
      }
      this.noteIndex++;
    }, 520);
  }

  stopBgm() {
    if (this.bgmTimer) {
      clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  playGateOpen() {
    [261.63, 329.63, 392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
      this.playTone(f, 1.8, 'triangle', 0.06, i * 0.11);
    });
  }

  playSlash(comboStep = 0) {
    const base = 360 + comboStep * 75;
    this.playTone(base, 0.14, 'sawtooth', 0.045);
    this.playTone(base * 1.4, 0.1, 'triangle', 0.035, 0.03);
  }

  playHit() {
    this.playTone(170, 0.14, 'square', 0.05);
    this.playTone(540, 0.12, 'sine', 0.04, 0.02);
  }

  playAnemoSkill() {
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      this.playTone(f, 0.75, 'sine', 0.055, i * 0.05);
    });
  }

  playPickup() {
    this.playTone(587.33, 0.3, 'triangle', 0.07, 0);
    this.playTone(880.0, 0.45, 'sine', 0.075, 0.09);
  }

  playResonance() {
    [261.63, 392.0, 493.88, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 2.2, 'triangle', 0.065, i * 0.12);
    });
  }
}

const sound = new SoundEngine();

/* ==========================================================================
   2. Core Three.js Renderer + Dreamy Genshin UnrealBloom Post-Processing
   ========================================================================== */
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 460);
const textures = loadStylizedTextures();

const celestiaScene = new THREE.Scene();
celestiaScene.fog = new THREE.FogExp2(0xd6ebff, 0.0072);

const worldScene = new THREE.Scene();
worldScene.fog = new THREE.FogExp2(0xa6dafc, 0.0044);

// Dual EffectComposers (one for Celestia, one for Starfell Beach) for crisp anime Bloom
function createBloomComposer(scene, strength = 0.42, radius = 0.55, threshold = 0.84) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    strength,
    radius,
    threshold
  );
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return { composer, bloom };
}

const celestiaPost = createBloomComposer(celestiaScene, 0.52, 0.65, 0.8);
const worldPost = createBloomComposer(worldScene, 0.36, 0.48, 0.86);

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  celestiaPost.composer.setSize(w, h);
  worldPost.composer.setSize(w, h);
});

/* ==========================================================================
   3. Game State & DOM References
   ========================================================================== */
const game = {
  phase: 'celestia',
  selectedTwin: 'aether',
  doorAnimTime: 0,
  questStage: 0,
  slimesDefeated: 0,
  slimesGoal: 3,
  anemoculiFound: 0,
  anemoculiTotal: 3,
  statueActivated: false,
  chestOpened: false,
  hp: 1000,
  maxHp: 1000,
  stamina: 100,
  maxStamina: 100,
  skillECooldown: 0,
  skillEMaxCd: 5.0,
  attackCooldown: 0,
  comboStep: 0,
  comboResetTimer: 0,
  dialogueQueue: [],
  dialogueOnDone: null,
  camYaw: 0,
  camPitch: 0.32,
  camDist: 8.2,
  keys: {},
  touchDir: { up: false, down: false, left: false, right: false },
};

const dom = {
  titleScreen: document.getElementById('titleScreen'),
  flashOverlay: document.getElementById('flashOverlay'),
  gameHud: document.getElementById('gameHud'),
  damageLayer: document.getElementById('damageLayer'),
  questTitle: document.getElementById('questTitle'),
  questObjective: document.getElementById('questObjective'),
  questDistance: document.getElementById('questDistance'),
  interactPrompt: document.getElementById('interactPrompt'),
  interactLabel: document.getElementById('interactLabel'),
  staminaWrap: document.getElementById('staminaWrap'),
  staminaFill: document.getElementById('staminaFill'),
  staminaLabel: document.getElementById('staminaLabel'),
  hpBarFill: document.getElementById('hpBarFill'),
  hpText: document.getElementById('hpText'),
  hudCharName: document.getElementById('hudCharName'),
  hudCharAvatar: document.getElementById('hudCharAvatar'),
  anemoCountText: document.getElementById('anemoCountText'),
  btnSkillE: document.getElementById('btnSkillE'),
  skillECd: document.getElementById('skillECd'),
  dialogueBox: document.getElementById('dialogueBox'),
  dialoguePortrait: document.getElementById('dialoguePortrait'),
  dialogueSpeaker: document.getElementById('dialogueSpeaker'),
  dialogueRole: document.getElementById('dialogueRole'),
  dialogueText: document.getElementById('dialogueText'),
  regionBanner: document.getElementById('regionBanner'),
  regionBannerTitle: document.getElementById('regionBannerTitle'),
  regionBannerSub: document.getElementById('regionBannerSub'),
  helpModal: document.getElementById('helpModal'),
  minimapCanvas: document.getElementById('minimapCanvas'),
};

const minimapCtx = dom.minimapCanvas.getContext('2d');

/* ==========================================================================
   4. Build Detailed Celestia Scene
   ========================================================================== */
const celestiaRefs = buildDetailedCelestiaScene(celestiaScene, textures);

/* ==========================================================================
   5. Build Detailed Starfell Beach & Starfell Lake World
   ========================================================================== */
const STATUE_POS = new THREE.Vector3(0, 0, -34);
const CHEST_POS = new THREE.Vector3(16, 0, -6);

function getTerrainHeight(x, z) {
  let h =
    2.6 +
    Math.sin(x * 0.055) * 1.55 +
    Math.cos(z * 0.05) * 1.45 +
    Math.sin((x + z) * 0.03) * 1.1;

  if (z > 10) {
    const t = Math.min(1, (z - 10) / 22);
    h = h * (1 - t) + (-1.8) * t;
  }

  const distBeach = Math.hypot(x - 0, z - 14);
  if (distBeach < 10) {
    const f = 1 - distBeach / 10;
    h = THREE.MathUtils.lerp(h, 0.85, f * 0.75);
  }

  const distStatue = Math.hypot(x - STATUE_POS.x, z - STATUE_POS.z);
  if (distStatue < 18) {
    const f = Math.cos((distStatue / 18) * (Math.PI / 2));
    const targetH = distStatue < 6.4 ? 4.4 : 3.2;
    h = THREE.MathUtils.lerp(h, targetH, f);
  }

  const radial = Math.hypot(x, z + 6);
  if (radial > 52) {
    h -= (radial - 52) * 0.25;
  }

  return h;
}

const world = {
  built: false,
  sky: null,
  ocean: null,
  lake: null,
  grassField: null,
  windMotes: null,
  traveler: null,
  paimon: null,
  slimes: [],
  anemoculi: [],
  chest: null,
  statue: null,
  vfxList: [],
  clouds: [],
  playerVel: new THREE.Vector3(),
  grounded: true,
  gliding: false,
  facingAngle: Math.PI,
  walkCycle: 0,
  slashAnim: 0,
  nearestInteract: null,
};

function buildStarfellWorld() {
  if (world.built) return;
  world.built = true;

  // Painterly Anime Sky Shader
  world.sky = createGenshinSkyDome('mondstadt');
  worldScene.add(world.sky);

  // Warm Golden Mondstadt Daylight
  const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x5c9452, 1.05);
  worldScene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4d4, 1.85);
  sun.position.set(36, 54, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 165;
  const d = 58;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  sun.shadow.bias = -0.0005;
  worldScene.add(sun);

  // Textured Terrain blended with Vertex Colors (Golden Sand / Painterly Grass / Stone Trail)
  const size = 140;
  const segs = 104;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = [];
  const cSand = new THREE.Color(0xf7e3b2);
  const cGrass = new THREE.Color(0xcff0b8); // Multiplies cleanly with grass_tex.jpg!
  const cDeepGrass = new THREE.Color(0x9bd68e);
  const cPath = new THREE.Color(0xe6d4a8);
  const cStone = new THREE.Color(0xc5cdd6);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const distToPath = Math.abs(x - Math.sin(z * 0.08) * 4.5);
    const distStatue = Math.hypot(x - STATUE_POS.x, z - STATUE_POS.z);

    if (y < 1.38) {
      tmp.copy(cSand);
    } else if (distStatue < 6.4) {
      tmp.copy(cStone);
    } else if (z < 14 && z > -28 && distToPath < 2.6) {
      tmp.copy(cPath);
    } else {
      const grassMix = Math.min(1, Math.max(0, (y - 1.5) / 5.2));
      tmp.lerpColors(cGrass, cDeepGrass, grassMix);
    }
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({
      map: textures.grass,
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.02,
    })
  );
  terrain.receiveShadow = true;
  worldScene.add(terrain);

  // 4,200 Animated Wind-Swaying Grass Blades across Mondstadt Hills!
  world.grassField = createInstancedGrassField(getTerrainHeight, STATUE_POS);
  worldScene.add(world.grassField);

  // Stylized Shimmering Starfell Ocean + Starfell Lake Shaders
  world.ocean = createStylizedWater(360, 360, { isCircle: false });
  world.ocean.position.y = 0.08;
  worldScene.add(world.ocean);

  world.lake = createStylizedWater(32, 32, { isCircle: true, radius: 15.8 });
  world.lake.position.set(STATUE_POS.x, 3.68, STATUE_POS.z);
  worldScene.add(world.lake);

  // Ancient Mondstadt Stone Ruin Archway along the hilltop path
  const ruinMat = new THREE.MeshStandardMaterial({ map: textures.stone, color: 0xe2e0da, roughness: 0.78 });
  const ruinArch = new THREE.Group();
  const rLeft = new THREE.Mesh(new THREE.BoxGeometry(1.4, 6.2, 1.4), ruinMat);
  rLeft.position.set(-3.4, 3.1, 0);
  rLeft.castShadow = true;
  const rRight = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.4, 1.4), ruinMat);
  rRight.position.set(3.4, 2.7, 0);
  rRight.castShadow = true;
  const rTop = new THREE.Mesh(new THREE.BoxGeometry(8.8, 1.2, 1.6), ruinMat);
  rTop.position.set(-0.2, 6.2, 0);
  rTop.rotation.z = -0.06;
  rTop.castShadow = true;
  ruinArch.add(rLeft, rRight, rTop);
  ruinArch.position.set(0.6, getTerrainHeight(0.6, -14) - 0.3, -14);
  worldScene.add(ruinArch);

  // Detailed Multi-Branch Stylized Mondstadt Trees
  const treeSpots = [
    [-16, 4], [-22, -4], [-14, -14], [-26, -18], [-19, -28], [-24, -40],
    [18, 6], [24, -2], [19, -18], [26, -24], [17, -38], [25, -44],
    [-11, 10], [13, 11], [-28, 8], [29, 2], [-10, -48], [12, -48],
    [-32, -10], [33, -14], [-9, -20], [10, -16],
  ];
  treeSpots.forEach(([tx, tz], i) => {
    const ty = getTerrainHeight(tx, tz);
    if (ty < 1.2) return;
    const tree = createDetailedMondstadtTree(textures, i);
    const scale = 0.85 + (i % 4) * 0.16;
    tree.scale.setScalar(scale);
    tree.rotation.y = (i * 1.3) % (Math.PI * 2);
    tree.position.set(tx, ty - 0.15, tz);
    worldScene.add(tree);
  });

  // Textured Coastal Boulders & Mossy Rocks
  const rockMat = new THREE.MeshStandardMaterial({ map: textures.stone, color: 0xb8bec6, roughness: 0.85 });
  const rockSpots = [[-13, 17], [15, 16], [-21, 14], [22, 12], [-9, -6], [11, -24], [-14, -33]];
  rockSpots.forEach(([rx, rz], i) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.3 + (i % 3) * 0.55, 1), rockMat);
    rock.scale.set(1.35, 0.82, 1.12);
    rock.position.set(rx, getTerrainHeight(rx, rz) + 0.35, rz);
    rock.rotation.set(i, i * 0.7, 0);
    rock.castShadow = true;
    rock.receiveShadow = true;
    worldScene.add(rock);
  });

  // Distant Dramatic Mondstadt Mountain Silhouettes on Horizon
  const mountainMat = new THREE.MeshToonMaterial({ color: 0x6ea6c9, gradientMap: textures.toonMap });
  [
    [-85, -95, 34, 48],
    [15, -112, 42, 60],
    [92, -88, 36, 46],
    [-98, -22, 28, 38],
  ].forEach(([mx, mz, mr, mh]) => {
    const peak = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 7), mountainMat);
    peak.position.set(mx, mh * 0.38, mz);
    worldScene.add(peak);
  });

  // Painterly Floating Clouds
  for (let i = 0; i < 18; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.cloudPuff,
        color: 0xffffff,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
      })
    );
    const sc = 22 + (i % 5) * 6;
    sp.scale.set(sc * 1.6, sc * 0.75, 1);
    sp.position.set((i - 9) * 20, 38 + (i % 4) * 5, -85 + (i % 5) * 24);
    worldScene.add(sp);
    world.clouds.push(sp);
  }

  // Drifting Anemo Dandelion & Sunbeam Motes in the Air
  const windCount = 160;
  const windPos = new Float32Array(windCount * 3);
  for (let i = 0; i < windCount; i++) {
    windPos[i * 3] = (Math.random() - 0.5) * 76;
    windPos[i * 3 + 1] = 2 + Math.random() * 14;
    windPos[i * 3 + 2] = 18 - Math.random() * 70;
  }
  const windGeo = new THREE.BufferGeometry();
  windGeo.setAttribute('position', new THREE.BufferAttribute(windPos, 3));
  world.windMotes = new THREE.Points(
    windGeo,
    new THREE.PointsMaterial({
      map: textures.softGlow,
      color: 0xd9fff4,
      size: 0.55,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  worldScene.add(world.windMotes);

  // Detailed Statue of The Seven
  world.statue = createDetailedStatueOfTheSeven(textures, STATUE_POS, getTerrainHeight);
  worldScene.add(world.statue);

  // Detailed Vaulted Chest
  world.chest = createDetailedChest(CHEST_POS.x, CHEST_POS.z, getTerrainHeight, textures);
  worldScene.add(world.chest);

  // 3 Detailed Glowing Anemoculi
  [
    [-12, 15, 2.2],
    [13, -12, 2.5],
    [-8, -28, 3.0],
  ].forEach(([ax, az, ay]) => {
    const c = createDetailedAnemoculus(ax, az, ay, getTerrainHeight, textures);
    worldScene.add(c);
    world.anemoculi.push(c);
  });

  // 5 Glossy Detailed Slimes
  [
    [-4.5, 2, 'anemo'],
    [4.5, -1, 'hydro'],
    [0.5, -8, 'anemo'],
    [13.5, -4, 'anemo'],
    [17.5, -8.5, 'hydro'],
  ].forEach(([sx, sz, el]) => {
    const s = createDetailedSlime(sx, sz, el, getTerrainHeight, textures);
    worldScene.add(s);
    world.slimes.push(s);
  });

  // Detailed Sculpted Traveler & Paimon
  world.traveler = createDetailedTraveler(game.selectedTwin, textures.toonMap);
  const startY = getTerrainHeight(0, 14);
  world.traveler.position.set(0, startY, 14);
  world.traveler.rotation.y = world.facingAngle;
  worldScene.add(world.traveler);

  world.paimon = createDetailedPaimon(textures);
  world.paimon.position.set(1.6, startY + 1.6, 13.4);
  worldScene.add(world.paimon);
}

/* ==========================================================================
   6. VFX Helpers & Floating Damage Numbers
   ========================================================================== */
function spawnFloatingText(worldPos, text, type = '') {
  const projected = worldPos.clone().project(camera);
  if (projected.z > 1) return;
  const x = (projected.x * 0.5 + 0.5) * window.innerWidth;
  const y = (-projected.y * 0.5 + 0.5) * window.innerHeight;
  const el = document.createElement('div');
  el.className = `float-dmg ${type}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  dom.damageLayer.appendChild(el);
  setTimeout(() => el.remove(), 920);
}

function spawnRingVfx(pos, color = 0x4be1c3, maxScale = 6, duration = 0.55) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.6, 1.05, 32),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.copy(pos).add(new THREE.Vector3(0, 0.35, 0));
  worldScene.add(mesh);
  world.vfxList.push({ mesh, age: 0, duration, maxScale, kind: 'ring' });
}

function spawnSlashArc(pos, yaw, color = 0xfff1c2) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 2.4, 22, 1, -Math.PI * 0.48, Math.PI * 0.96),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = yaw - Math.PI / 2;
  mesh.position.copy(pos).add(new THREE.Vector3(0, 1.15, 0));
  worldScene.add(mesh);
  world.vfxList.push({ mesh, age: 0, duration: 0.24, maxScale: 1.4, kind: 'slash' });
}

function spawnBurstParticles(pos, color = 0x4be1c3, count = 16) {
  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
    );
    p.position.copy(pos).add(new THREE.Vector3(0, 0.8, 0));
    const angle = (i / count) * Math.PI * 2;
    const speed = 2.6 + Math.random() * 3.6;
    const vel = new THREE.Vector3(Math.cos(angle) * speed, 3.0 + Math.random() * 3.2, Math.sin(angle) * speed);
    worldScene.add(p);
    world.vfxList.push({ mesh: p, age: 0, duration: 0.78, vel, kind: 'particle' });
  }
}

/* ==========================================================================
   7. Dialogue, Banners & Quest Progression
   ========================================================================== */
let bannerTimer = null;
function showRegionBanner(title, subtitle) {
  dom.regionBannerTitle.textContent = title;
  dom.regionBannerSub.textContent = subtitle;
  dom.regionBanner.hidden = false;
  dom.regionBanner.style.animation = 'none';
  void dom.regionBanner.offsetWidth;
  dom.regionBanner.style.animation = '';
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    dom.regionBanner.hidden = true;
  }, 3600);
}

function startDialogue(lines, onDone = null) {
  game.dialogueQueue = [...lines];
  game.dialogueOnDone = onDone;
  showNextDialogueLine();
}

function showNextDialogueLine() {
  if (!game.dialogueQueue.length) {
    dom.dialogueBox.hidden = true;
    const cb = game.dialogueOnDone;
    game.dialogueOnDone = null;
    if (cb) cb();
    return;
  }
  const line = game.dialogueQueue.shift();
  dom.dialogueSpeaker.textContent = line.speaker;
  dom.dialogueRole.textContent = line.role || '';
  dom.dialogueText.textContent = line.text;
  dom.dialoguePortrait.src = line.portrait || 'assets/paimon.jpg';
  dom.dialogueBox.hidden = false;
}

function skipDialogue() {
  game.dialogueQueue = [];
  showNextDialogueLine();
}

function updateQuestHud() {
  if (game.questStage === 0) {
    dom.questTitle.textContent = 'Người Bạn Đồng Hành Bất Ngờ';
    dom.questObjective.textContent = 'Lắng nghe Paimon trên Bãi Biển Starfell';
  } else if (game.questStage === 1) {
    dom.questTitle.textContent = 'Dọn Đường Lên Đồi';
    dom.questObjective.textContent = `Tiêu diệt Slime cản đường (${game.slimesDefeated} / ${game.slimesGoal}) bằng Click chuột / phím J hoặc E`;
  } else if (game.questStage === 2) {
    dom.questTitle.textContent = 'Cộng Hưởng Thất Thiên Thần Tượng';
    dom.questObjective.textContent = 'Đi lên phía Bắc đến Hồ Starfell và nhấn F chạm vào Thất Thiên Thần Tượng';
  } else {
    dom.questTitle.textContent = 'Hoàn Thành Mở Đầu · Tự Do Khám Phá';
    dom.questObjective.textContent = `Phong Thần Đồng: ${game.anemoculiFound}/${game.anemoculiTotal} · Rương kho báu: ${game.chestOpened ? 'Đã mở' : 'Chưa mở'}`;
  }
}

/* ==========================================================================
   8. Combat & Interactions
   ========================================================================== */
function performNormalAttack() {
  if (game.phase !== 'playing' || !dom.dialogueBox.hidden || game.attackCooldown > 0) return;

  game.attackCooldown = 0.34;
  game.comboResetTimer = 1.2;
  world.slashAnim = 0.28;
  sound.playSlash(game.comboStep);

  const forward = new THREE.Vector3(Math.sin(world.facingAngle), 0, Math.cos(world.facingAngle));
  const slashColor = game.statueActivated ? 0x4be1c3 : 0xfff1c2;
  spawnSlashArc(world.traveler.position, world.facingAngle, slashColor);

  const dmgBase = [115, 142, 198][game.comboStep % 3];
  game.comboStep = (game.comboStep + 1) % 3;

  world.slimes.forEach((slime) => {
    if (!slime.userData.alive) return;
    const toSlime = new THREE.Vector3().subVectors(slime.position, world.traveler.position);
    toSlime.y = 0;
    const dist = toSlime.length();
    if (dist < 3.9) {
      toSlime.normalize();
      if (toSlime.dot(forward) > 0.08 || dist < 1.8) {
        damageSlime(slime, dmgBase + Math.floor(Math.random() * 24), false);
      }
    }
  });
}

function performAnemoSkill() {
  if (game.phase !== 'playing' || !dom.dialogueBox.hidden) return;
  if (game.skillECooldown > 0) return;

  game.skillECooldown = game.skillEMaxCd;
  world.slashAnim = 0.45;
  sound.playAnemoSkill();

  const power = game.statueActivated ? 280 : 185;
  spawnRingVfx(world.traveler.position, 0x4be1c3, 7.8, 0.6);
  spawnBurstParticles(world.traveler.position, 0x4be1c3, 20);

  world.slimes.forEach((slime) => {
    if (!slime.userData.alive) return;
    const dist = slime.position.distanceTo(world.traveler.position);
    if (dist < 7.8) {
      damageSlime(slime, power + Math.floor(Math.random() * 40), true);
    }
  });
}

function damageSlime(slime, amount, isAnemo) {
  const u = slime.userData;
  u.hp -= amount;
  u.hitFlash = 0.18;
  sound.playHit();

  const push = new THREE.Vector3().subVectors(slime.position, world.traveler.position);
  push.y = 0;
  if (push.lengthSq() > 0.001) push.normalize();
  u.knockVel.copy(push.multiplyScalar(isAnemo ? 9.5 : 6.2));

  spawnFloatingText(
    slime.position.clone().add(new THREE.Vector3(0, 1.55, 0)),
    isAnemo ? `KHUẾCH TÁN! ${amount}` : `${amount}`,
    isAnemo ? 'anemo' : ''
  );

  if (u.hp <= 0) {
    u.alive = false;
    slime.visible = false;
    spawnBurstParticles(slime.position, u.baseColor, 18);
    game.slimesDefeated++;

    if (game.questStage === 1 && game.slimesDefeated >= game.slimesGoal) {
      game.questStage = 2;
      updateQuestHud();
      startDialogue([
        {
          speaker: 'Paimon',
          role: 'Bạn đồng hành khẩn cấp',
          portrait: 'assets/paimon.jpg',
          text: 'Tuyệt quá! Đám Slime đã bị đánh bại sạch sẽ rồi. Kìa, trên đỉnh đồi phía Bắc có Thất Thiên Thần Tượng đang tỏa sáng, mau tới chạm vào nó thôi!',
        },
      ]);
    } else {
      updateQuestHud();
    }
  }
}

function performInteract() {
  if (game.phase !== 'playing' || !dom.dialogueBox.hidden) return;
  const target = world.nearestInteract;
  if (!target) return;

  if (target.kind === 'statue' && !game.statueActivated) {
    activateStatueOfTheSeven();
  } else if (target.kind === 'chest' && !game.chestOpened) {
    openTreasureChest();
  } else if (target.kind === 'anemoculus' && !target.obj.userData.collected) {
    collectAnemoculus(target.obj);
  }
}

function activateStatueOfTheSeven() {
  game.statueActivated = true;
  sound.playResonance();

  const u = world.statue.userData;
  u.orbMat.color.setHex(0x4be1c3);
  u.orbMat.emissive.setHex(0x2dd4bf);
  u.orbSprite.material.color.setHex(0x4be1c3);
  u.beamMat.color.setHex(0x4be1c3);
  u.beamMat.opacity = 0.5;
  u.glowLight.color.setHex(0x4be1c3);
  u.glowLight.intensity = 4.6;

  game.hp = game.maxHp;
  dom.hpBarFill.style.width = '100%';
  dom.hpText.textContent = `${game.hp} / ${game.maxHp}`;
  spawnFloatingText(world.traveler.position.clone().add(new THREE.Vector3(0, 2.3, 0)), '✦ CỘNG HƯỞNG PHONG THÀNH CÔNG', 'anemo');
  spawnRingVfx(world.statue.position, 0x4be1c3, 20, 1.3);
  spawnBurstParticles(world.statue.position.clone().add(new THREE.Vector3(0, 4.2, 0)), 0x4be1c3, 30);

  showRegionBanner('Thất Thiên Thần Tượng · Phong', 'Nguyên Tố Phong Đã Thức Tỉnh');
  game.questStage = 3;
  updateQuestHud();

  setTimeout(() => {
    startDialogue([
      {
        speaker: 'Paimon',
        role: 'Bạn đồng hành khẩn cấp',
        portrait: 'assets/paimon.jpg',
        text: 'Oa!! Bạn vừa cảm nhận được Nguyên Tố Phong của thế giới Teyvat mà không cần Vision luôn sao?! Kỹ năng Phong (phím E) của bạn giờ đã mạnh hơn rất nhiều!',
      },
      {
        speaker: 'Paimon',
        role: 'Bạn đồng hành khẩn cấp',
        portrait: 'assets/paimon.jpg',
        text: 'Chúc mừng bạn đã hoàn thành Mở Đầu! Hãy thử nhảy từ đỉnh đồi và bấm Space lần nữa để mở cánh lượn, nhặt 3 Phong Thần Đồng và mở Rương Kho Báu quanh đảo nhé!',
      },
    ]);
  }, 1100);
}

function openTreasureChest() {
  game.chestOpened = true;
  world.chest.userData.opened = true;
  world.chest.userData.lidPivot.rotation.x = -1.75;
  world.chest.userData.aura.visible = false;
  sound.playPickup();
  spawnBurstParticles(world.chest.position, 0xfacc15, 24);
  spawnFloatingText(world.chest.position.clone().add(new THREE.Vector3(0, 1.5, 0)), '+160 Nguyên Thạch ✦', 'heal');
  updateQuestHud();
}

function collectAnemoculus(obj) {
  obj.userData.collected = true;
  obj.visible = false;
  game.anemoculiFound++;
  dom.anemoCountText.textContent = `${game.anemoculiFound} / ${game.anemoculiTotal}`;
  sound.playPickup();
  spawnBurstParticles(obj.position, 0x4be1c3, 18);
  spawnFloatingText(obj.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 'Phong Thần Đồng +1 ❖', 'anemo');
  updateQuestHud();
}

/* ==========================================================================
   9. Transition: Celestia Doors -> Starfell Beach
   ========================================================================== */
function beginOpeningSequence() {
  if (game.phase !== 'celestia') return;
  game.phase = 'opening_doors';
  game.doorAnimTime = 0;

  dom.titleScreen.classList.add('fade-out');
  sound.ensureCtx();
  sound.startBgm();
  sound.playGateOpen();

  buildStarfellWorld();
}

function enterStarfellBeach() {
  game.phase = 'playing';
  dom.titleScreen.style.display = 'none';
  dom.gameHud.hidden = false;
  const isAether = game.selectedTwin === 'aether';
  dom.hudCharName.textContent = isAether ? 'Aether' : 'Lumine';
  dom.hudCharAvatar.src = isAether ? 'assets/aether.jpg' : 'assets/lumine.jpg';
  updateQuestHud();

  setTimeout(() => {
    dom.flashOverlay.classList.remove('active');
    showRegionBanner('Bãi Biển Starfell', 'Mondstadt · Khởi Đầu Hành Trình');
    startDialogue(
      [
        {
          speaker: 'Paimon',
          role: 'Bạn đồng hành khẩn cấp',
          portrait: 'assets/paimon.jpg',
          text: 'Này! Cuối cùng bạn cũng tỉnh lại rồi! Hai tháng trước Paimon câu bạn lên từ biển, may mà có Paimon dẫn đường đấy nhé!',
        },
        {
          speaker: 'Paimon',
          role: 'Bạn đồng hành khẩn cấp',
          portrait: 'assets/paimon.jpg',
          text: 'Phía trước có mấy con Slime đang chặn đường lên đồi. Hãy dùng WASD để di chuyển, bấm Click chuột (hoặc phím J / E) để đánh bại chúng, rồi lên phía Bắc chạm vào Thất Thiên Thần Tượng nhé!',
        },
      ],
      () => {
        game.questStage = 1;
        updateQuestHud();
      }
    );
  }, 350);
}

/* ==========================================================================
   10. Input Controls (Keyboard, Mouse Orbit/Attack, Touch D-Pad)
   ========================================================================== */
window.addEventListener('keydown', (e) => {
  const code = e.code;
  game.keys[code] = true;

  if (game.phase !== 'playing') return;

  if (!dom.dialogueBox.hidden) {
    if (code === 'Space' || code === 'Enter') {
      e.preventDefault();
      showNextDialogueLine();
    }
    return;
  }

  if (code === 'Space') {
    e.preventDefault();
    triggerJumpOrGlide();
  } else if (code === 'KeyJ') {
    performNormalAttack();
  } else if (code === 'KeyE') {
    performAnemoSkill();
  } else if (code === 'KeyF') {
    performInteract();
  } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
    triggerDashImpulse();
  }
});

window.addEventListener('keyup', (e) => {
  game.keys[e.code] = false;
});

function triggerJumpOrGlide() {
  if (world.grounded) {
    world.playerVel.y = 9.6;
    world.grounded = false;
    world.gliding = false;
  } else if (!world.gliding && game.stamina > 8) {
    world.gliding = true;
    sound.playTone(520, 0.25, 'sine', 0.04);
  } else {
    world.gliding = false;
  }
}

function triggerDashImpulse() {
  if (game.stamina < 12) return;
  game.stamina = Math.max(0, game.stamina - 14);
  const f = new THREE.Vector3(Math.sin(world.facingAngle), 0, Math.cos(world.facingAngle));
  world.traveler.position.addScaledVector(f, 1.85);
  spawnRingVfx(world.traveler.position, 0xf4d68c, 2.3, 0.25);
  sound.playTone(300, 0.14, 'triangle', 0.04);
}

let dragging = false;
let dragMoved = 0;
let lastMouseX = 0;
let lastMouseY = 0;

canvas.addEventListener('pointerdown', (e) => {
  if (game.phase !== 'playing') return;
  dragging = true;
  dragMoved = 0;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});

window.addEventListener('pointermove', (e) => {
  if (!dragging || game.phase !== 'playing') return;
  const dx = e.clientX - lastMouseX;
  const dy = e.clientY - lastMouseY;
  dragMoved += Math.abs(dx) + Math.abs(dy);
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;

  game.camYaw -= dx * 0.0065;
  game.camPitch = THREE.MathUtils.clamp(game.camPitch + dy * 0.005, 0.08, 1.05);
});

window.addEventListener('pointerup', () => {
  if (dragging && game.phase === 'playing' && dragMoved < 7 && dom.dialogueBox.hidden) {
    performNormalAttack();
  }
  dragging = false;
});

canvas.addEventListener(
  'wheel',
  (e) => {
    if (game.phase !== 'playing') return;
    game.camDist = THREE.MathUtils.clamp(game.camDist + e.deltaY * 0.006, 4.6, 14.5);
  },
  { passive: true }
);

document.querySelectorAll('.twin-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    game.selectedTwin = btn.dataset.twin;
    document.querySelectorAll('.twin-btn').forEach((b) => b.classList.toggle('active', b === btn));
  });
});

document.getElementById('startGameBtn').addEventListener('click', beginOpeningSequence);
document.getElementById('dialogueNextBtn').addEventListener('click', showNextDialogueLine);
document.getElementById('dialogueSkipBtn').addEventListener('click', skipDialogue);
dom.interactPrompt.addEventListener('click', performInteract);

document.getElementById('btnAttack').addEventListener('click', performNormalAttack);
dom.btnSkillE.addEventListener('click', performAnemoSkill);
document.getElementById('btnDash').addEventListener('click', triggerDashImpulse);
document.getElementById('btnGlide').addEventListener('click', triggerJumpOrGlide);

function syncSoundLabels() {
  const on = sound.enabled;
  document.getElementById('titleSoundBtn').textContent = on ? '🔊 Âm thanh: Bật' : '🔇 Âm thanh: Tắt';
  document.getElementById('hudSoundBtn').textContent = on ? '🔊' : '🔇';
}
document.getElementById('titleSoundBtn').addEventListener('click', () => {
  sound.toggle();
  syncSoundLabels();
});
document.getElementById('hudSoundBtn').addEventListener('click', () => {
  sound.toggle();
  syncSoundLabels();
});

document.getElementById('hudHelpBtn').addEventListener('click', () => {
  dom.helpModal.hidden = false;
});
document.getElementById('closeHelpBtn').addEventListener('click', () => {
  dom.helpModal.hidden = true;
});

document.querySelectorAll('.dpad-btn').forEach((btn) => {
  const dir = btn.dataset.dir;
  const setDir = (val) => {
    game.touchDir[dir] = val;
  };
  btn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    setDir(true);
  });
  btn.addEventListener('pointerup', () => setDir(false));
  btn.addEventListener('pointerleave', () => setDir(false));
});

/* ==========================================================================
   11. Live Minimap Renderer
   ========================================================================== */
function renderMinimap() {
  const ctx = minimapCtx;
  const w = dom.minimapCanvas.width;
  const h = dom.minimapCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const scale = 1.45;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, 0, w, h);

  const px = world.traveler.position.x;
  const pz = world.traveler.position.z;
  const toMap = (wx, wz) => [cx + (wx - px) * scale, cy + (wz - pz) * scale];

  const [ix, iz] = toMap(0, -10);
  ctx.fillStyle = '#3f6e4b';
  ctx.beginPath();
  ctx.arc(ix, iz, 52 * scale, 0, Math.PI * 2);
  ctx.fill();

  const [lx, lz] = toMap(STATUE_POS.x, STATUE_POS.z);
  ctx.fillStyle = '#2da8d8';
  ctx.beginPath();
  ctx.arc(lx, lz, 14 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = game.statueActivated ? '#4be1c3' : '#fbbf24';
  ctx.beginPath();
  ctx.arc(lx, lz, 5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5eead4';
  world.anemoculi.forEach((a) => {
    if (a.userData.collected) return;
    const [ax, az] = toMap(a.position.x, a.position.z);
    ctx.beginPath();
    ctx.arc(ax, az, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  if (!game.chestOpened) {
    const [chx, chz] = toMap(CHEST_POS.x, CHEST_POS.z);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(chx - 3, chz - 3, 6, 6);
  }

  ctx.fillStyle = '#fb7185';
  world.slimes.forEach((s) => {
    if (!s.userData.alive) return;
    const [sx, sz] = toMap(s.position.x, s.position.z);
    ctx.beginPath();
    ctx.arc(sx, sz, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-world.facingAngle + Math.PI);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, -7);
  ctx.lineTo(5, 6);
  ctx.lineTo(0, 3);
  ctx.lineTo(-5, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/* ==========================================================================
   12. Main Animation Loop
   ========================================================================== */
const clock = new THREE.Clock();

function updateCelestia(dt, elapsed) {
  celestiaRefs.sky.userData.uniforms.uTime.value = elapsed;
  if (celestiaRefs.haloRing) {
    celestiaRefs.haloRing.rotation.y = elapsed * 0.45;
  }
  celestiaRefs.clouds.forEach((c) => {
    c.position.x += Math.sin(elapsed * 0.2 + c.position.z) * dt * c.userData.speed;
  });
  if (celestiaRefs.motes) {
    celestiaRefs.motes.rotation.y = elapsed * 0.015;
  }

  if (game.phase === 'celestia') {
    camera.position.set(Math.sin(elapsed * 0.22) * 1.4, 5.4 + Math.sin(elapsed * 0.5) * 0.35, 16);
    camera.lookAt(0, 7.6, -54);
  } else if (game.phase === 'opening_doors') {
    game.doorAnimTime += dt;
    const p = Math.min(1, game.doorAnimTime / 2.6);
    const eased = 1 - Math.pow(1 - p, 3);

    camera.position.set(0, THREE.MathUtils.lerp(5.4, 8.2, eased), THREE.MathUtils.lerp(16, -42, eased));
    camera.lookAt(0, 8.6, -56);

    const openAngle = eased * Math.PI * 0.62;
    celestiaRefs.leftDoor.rotation.y = -openAngle;
    celestiaRefs.rightDoor.rotation.y = openAngle;

    if (p > 0.72) {
      dom.flashOverlay.classList.add('active');
    }
    if (p >= 1) {
      enterStarfellBeach();
    }
  }

  celestiaPost.composer.render();
}

function updatePlaying(dt, elapsed) {
  const traveler = world.traveler;
  const u = traveler.userData;

  // Update custom shaders (sky, water ripples, wind-swaying grass)
  world.sky.userData.uniforms.uTime.value = elapsed;
  world.ocean.userData.uniforms.uTime.value = elapsed;
  world.lake.userData.uniforms.uTime.value = elapsed;
  world.grassField.userData.uniforms.uTime.value = elapsed;

  if (game.attackCooldown > 0) game.attackCooldown = Math.max(0, game.attackCooldown - dt);
  if (game.comboResetTimer > 0) {
    game.comboResetTimer -= dt;
    if (game.comboResetTimer <= 0) game.comboStep = 0;
  }
  if (game.skillECooldown > 0) {
    game.skillECooldown = Math.max(0, game.skillECooldown - dt);
    dom.skillECd.hidden = game.skillECooldown <= 0.05;
    dom.skillECd.textContent = Math.ceil(game.skillECooldown);
  }

  let moveX = 0;
  let moveZ = 0;
  if (dom.dialogueBox.hidden) {
    if (game.keys.KeyW || game.keys.ArrowUp || game.touchDir.up) moveZ -= 1;
    if (game.keys.KeyS || game.keys.ArrowDown || game.touchDir.down) moveZ += 1;
    if (game.keys.KeyA || game.keys.ArrowLeft || game.touchDir.left) moveX -= 1;
    if (game.keys.KeyD || game.keys.ArrowRight || game.touchDir.right) moveX += 1;
  }

  const moving = moveX !== 0 || moveZ !== 0;
  const sprinting = moving && (game.keys.ShiftLeft || game.keys.ShiftRight) && game.stamina > 2 && world.grounded;

  if (sprinting) {
    game.stamina = Math.max(0, game.stamina - 26 * dt);
  } else if (world.gliding) {
    game.stamina = Math.max(0, game.stamina - 14 * dt);
    if (game.stamina <= 0) world.gliding = false;
  } else {
    game.stamina = Math.min(game.maxStamina, game.stamina + 24 * dt);
  }

  const showStamina = game.stamina < 99.5 || world.gliding;
  dom.staminaWrap.hidden = !showStamina;
  dom.staminaFill.style.height = `${game.stamina}%`;
  dom.staminaLabel.textContent = world.gliding ? 'GLIDE' : 'STAMINA';

  if (moving) {
    const inputAngle = Math.atan2(moveX, moveZ);
    const targetYaw = game.camYaw + inputAngle;
    let diff = targetYaw - world.facingAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    world.facingAngle += diff * Math.min(1, dt * 12);

    const speed = world.gliding ? 8.4 : sprinting ? 11.4 : 6.9;
    traveler.position.x += Math.sin(targetYaw) * speed * dt;
    traveler.position.z += Math.cos(targetYaw) * speed * dt;

    traveler.position.x = THREE.MathUtils.clamp(traveler.position.x, -46, 46);
    traveler.position.z = THREE.MathUtils.clamp(traveler.position.z, -52, 22);

    world.walkCycle += dt * (sprinting ? 14 : 9.5);
  } else {
    world.walkCycle = 0;
  }

  traveler.rotation.y = world.facingAngle;

  const groundY = Math.max(0.14, getTerrainHeight(traveler.position.x, traveler.position.z));
  if (!world.grounded) {
    if (world.gliding && world.playerVel.y < 0) {
      world.playerVel.y = Math.max(-2.1, world.playerVel.y - 4.4 * dt);
    } else {
      world.playerVel.y -= 23 * dt;
    }
  }
  traveler.position.y += world.playerVel.y * dt;

  if (traveler.position.y <= groundY) {
    traveler.position.y = groundY;
    world.playerVel.y = 0;
    world.grounded = true;
    world.gliding = false;
  } else if (traveler.position.y > groundY + 0.25) {
    world.grounded = false;
  }

  const swing = moving && world.grounded ? Math.sin(world.walkCycle) * 0.65 : 0;
  u.leftLeg.rotation.x = swing;
  u.rightLeg.rotation.x = -swing;
  u.leftArm.rotation.x = -swing * 0.7;
  u.cape.rotation.x = (moving ? 0.32 : 0.08) + Math.sin(elapsed * 4.2) * 0.08;
  u.gliderGroup.visible = world.gliding;

  if (world.slashAnim > 0) {
    world.slashAnim = Math.max(0, world.slashAnim - dt);
    u.rightArmPivot.rotation.x = -1.65 + Math.sin((world.slashAnim / 0.28) * Math.PI) * 1.4;
    u.rightArmPivot.rotation.z = -0.6;
  } else {
    u.rightArmPivot.rotation.x = world.gliding ? -2.6 : swing * 0.65;
    u.rightArmPivot.rotation.z = 0;
  }

  // Paimon companion floating smoothly beside Traveler
  const paimonTarget = new THREE.Vector3(
    traveler.position.x + Math.cos(world.facingAngle) * 1.5 - Math.sin(world.facingAngle) * 0.65,
    traveler.position.y + 1.85 + Math.sin(elapsed * 3.2) * 0.24,
    traveler.position.z - Math.sin(world.facingAngle) * 1.5 - Math.cos(world.facingAngle) * 0.65
  );
  world.paimon.position.lerp(paimonTarget, Math.min(1, dt * 4.2));
  world.paimon.lookAt(traveler.position.x, traveler.position.y + 1.55, traveler.position.z);
  world.paimon.userData.halo.rotation.y = elapsed * 1.6;
  world.paimon.userData.cape.rotation.x = 0.34 + Math.sin(elapsed * 5) * 0.09;

  // Animate Slimes
  world.slimes.forEach((slime) => {
    const su = slime.userData;
    if (!su.alive) return;

    su.hopPhase += dt * 3.8;
    const hop = Math.max(0, Math.sin(su.hopPhase));

    if (su.knockVel.lengthSq() > 0.05) {
      slime.position.addScaledVector(su.knockVel, dt);
      su.knockVel.multiplyScalar(Math.pow(0.08, dt));
    } else {
      const toPlayer = new THREE.Vector3().subVectors(traveler.position, slime.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();
      if (dist < 10 && dist > 1.7 && hop > 0.2) {
        toPlayer.normalize();
        slime.position.addScaledVector(toPlayer, 2.2 * dt);
        slime.lookAt(traveler.position.x, slime.position.y, traveler.position.z);
      }
    }

    const sy = Math.max(0.2, getTerrainHeight(slime.position.x, slime.position.z));
    slime.position.y = sy + hop * 0.78;
    su.body.scale.set(1.12 - hop * 0.14, 0.82 + hop * 0.28, 1.12 - hop * 0.14);

    if (su.hitFlash > 0) {
      su.hitFlash -= dt;
      su.bodyMat.emissive.setHex(0xffffff);
      su.bodyMat.emissiveIntensity = 0.9;
    } else {
      su.bodyMat.emissive.setHex(su.baseColor);
      su.bodyMat.emissiveIntensity = 0.25;
    }
  });

  // Animate Statue of The Seven & Anemoculi
  world.statue.userData.orb.rotation.y = elapsed * 1.25;
  world.statue.userData.orb.position.y = 5.9 + Math.sin(elapsed * 2.2) * 0.22;
  world.statue.userData.ring.rotation.z = elapsed * 0.65;
  world.statue.userData.ring2.rotation.y = -elapsed * 0.9;

  world.anemoculi.forEach((a) => {
    if (a.userData.collected) return;
    a.position.y = a.userData.baseY + Math.sin(elapsed * 2.6 + a.position.x) * 0.28;
    a.userData.core.rotation.y = elapsed * 1.8;
    a.userData.ring.rotation.x = elapsed * 1.5;
    if (a.position.distanceTo(traveler.position.clone().add(new THREE.Vector3(0, 1.2, 0))) < 1.95) {
      collectAnemoculus(a);
    }
  });

  // Drift clouds & dandelion wind motes
  world.clouds.forEach((c) => {
    c.position.x += dt * 0.85;
    if (c.position.x > 160) c.position.x = -160;
  });
  if (world.windMotes) {
    world.windMotes.position.x = Math.sin(elapsed * 0.3) * 4;
    world.windMotes.position.y = Math.cos(elapsed * 0.4) * 0.8;
  }

  // Update VFX
  for (let i = world.vfxList.length - 1; i >= 0; i--) {
    const v = world.vfxList[i];
    v.age += dt;
    const prog = v.age / v.duration;
    if (prog >= 1) {
      worldScene.remove(v.mesh);
      v.mesh.geometry.dispose();
      v.mesh.material.dispose();
      world.vfxList.splice(i, 1);
      continue;
    }
    if (v.kind === 'ring' || v.kind === 'slash') {
      const s = 1 + prog * v.maxScale;
      v.mesh.scale.set(s, s, s);
      v.mesh.material.opacity = (1 - prog) * 0.9;
    } else if (v.kind === 'particle') {
      v.mesh.position.addScaledVector(v.vel, dt);
      v.vel.y -= 9.5 * dt;
      v.mesh.scale.setScalar(1 - prog);
      v.mesh.material.opacity = 1 - prog;
    }
  }

  // Check nearest interactive object
  let nearest = null;
  if (!game.statueActivated && traveler.position.distanceTo(world.statue.position) < 6.4) {
    nearest = { kind: 'statue', label: 'Chạm vào Thất Thiên Thần Tượng (Phong)' };
  } else if (!game.chestOpened && traveler.position.distanceTo(world.chest.position) < 3.4) {
    nearest = { kind: 'chest', label: 'Mở Rương Kho Báu' };
  } else {
    for (const a of world.anemoculi) {
      if (!a.userData.collected && traveler.position.distanceTo(a.position) < 3.5) {
        nearest = { kind: 'anemoculus', obj: a, label: 'Thu thập Phong Thần Đồng' };
        break;
      }
    }
  }
  world.nearestInteract = nearest;
  if (nearest && dom.dialogueBox.hidden) {
    dom.interactLabel.textContent = nearest.label;
    dom.interactPrompt.hidden = false;
  } else {
    dom.interactPrompt.hidden = true;
  }

  if (game.questStage === 2) {
    const d = Math.round(traveler.position.distanceTo(world.statue.position));
    dom.questDistance.textContent = `Khoảng cách: ${d}m (Hướng Bắc)`;
  } else if (game.questStage === 1) {
    const nextSlime = world.slimes.find((s) => s.userData.alive);
    dom.questDistance.textContent = nextSlime
      ? `Slime gần nhất: ${Math.round(traveler.position.distanceTo(nextSlime.position))}m`
      : '';
  } else {
    dom.questDistance.textContent = '';
  }

  // Smooth Third-Person Orbit Camera
  const lookTarget = new THREE.Vector3(traveler.position.x, traveler.position.y + 1.68, traveler.position.z);
  const desiredCamPos = new THREE.Vector3(
    lookTarget.x + Math.sin(game.camYaw) * Math.cos(game.camPitch) * game.camDist,
    lookTarget.y + Math.sin(game.camPitch) * game.camDist,
    lookTarget.z + Math.cos(game.camYaw) * Math.cos(game.camPitch) * game.camDist
  );
  const camFloor = Math.max(0.85, getTerrainHeight(desiredCamPos.x, desiredCamPos.z) + 0.9);
  if (desiredCamPos.y < camFloor) desiredCamPos.y = camFloor;

  camera.position.lerp(desiredCamPos, Math.min(1, dt * 10));
  camera.lookAt(lookTarget);

  renderMinimap();
  worldPost.composer.render();
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;

  if (game.phase === 'celestia' || game.phase === 'opening_doors') {
    updateCelestia(dt, elapsed);
  } else {
    updatePlaying(dt, elapsed);
  }
}

animate();
