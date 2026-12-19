import * as THREE from 'three';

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
    // Gentle Genshin-inspired pentatonic harp arpeggio (Fmaj7 -> G6 -> Em7 -> Am9)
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
   2. Core Three.js Renderer Setup
   ========================================================================== */
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 420);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

/* ==========================================================================
   3. Game State & DOM References
   ========================================================================== */
const game = {
  phase: 'celestia', // 'celestia' | 'opening_doors' | 'playing'
  selectedTwin: 'aether',
  doorAnimTime: 0,
  questStage: 0, // 0 = intro talk, 1 = defeat 3 slimes, 2 = touch Statue, 3 = free roam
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
  camPitch: 0.34,
  camDist: 8.6,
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
  anemoCountText: document.getElementById('anemoCountText'),
  btnSkillE: document.getElementById('btnSkillE'),
  skillECd: document.getElementById('skillECd'),
  dialogueBox: document.getElementById('dialogueBox'),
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
   4. Shared Sky Dome Helper
   ========================================================================== */
function createSkyDome(topHex, midHex, bottomHex) {
  const geo = new THREE.SphereGeometry(260, 28, 18);
  const pos = geo.attributes.position;
  const colors = [];
  const cTop = new THREE.Color(topHex);
  const cMid = new THREE.Color(midHex);
  const cBot = new THREE.Color(bottomHex);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 260; // -1..1
    if (y >= 0) {
      tmp.lerpColors(cMid, cTop, Math.pow(y, 0.65));
    } else {
      tmp.lerpColors(cMid, cBot, Math.min(1, -y * 2.2));
    }
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  const mat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, depthWrite: false });
  return new THREE.Mesh(geo, mat);
}

/* ==========================================================================
   5. SCENE 1: CELESTIA BRIDGE & DOORS (Opening Title Screen)
   ========================================================================== */
const celestiaScene = new THREE.Scene();
celestiaScene.fog = new THREE.FogExp2(0xdcebff, 0.0095);

const celestiaRefs = {
  leftDoor: null,
  rightDoor: null,
  portalGlow: null,
  clouds: [],
  motes: null,
};

function buildCelestiaScene() {
  celestiaScene.add(createSkyDome(0x4b8be0, 0xbfe2ff, 0xfff0d4));

  const hemi = new THREE.HemisphereLight(0xffffff, 0xffe0b2, 1.15);
  celestiaScene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff4d6, 1.6);
  sun.position.set(22, 36, -45);
  celestiaScene.add(sun);

  // Floating Celestia Bridge
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.45, metalness: 0.06 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6c16c, roughness: 0.3, metalness: 0.65 });

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(10, 1.4, 72), marbleMat);
  bridge.position.set(0, -0.7, -22);
  celestiaScene.add(bridge);

  // Golden center runway trim
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 70), goldMat);
  trim.position.set(0, 0.02, -22);
  celestiaScene.add(trim);

  // Ancient Celestia Columns along both sides
  for (let i = 0; i < 9; i++) {
    const z = 8 - i * 7.4;
    [-4.3, 4.3].forEach((x) => {
      const colGroup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 1.5), marbleMat);
      base.position.y = 0.45;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.56, 7.2, 10), marbleMat);
      shaft.position.y = 4.4;
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.25, 10), goldMat);
      ring.position.y = 7.7;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.6, 1.5), marbleMat);
      cap.position.y = 8.1;
      colGroup.add(base, shaft, ring, cap);
      colGroup.position.set(x, 0, z);
      celestiaScene.add(colGroup);
    });
  }

  // Grand Celestial Gate at z = -54
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, -54);

  const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 17, 3.2), marbleMat);
  leftPillar.position.set(-5.6, 8.5, 0);
  const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(2.8, 17, 3.2), marbleMat);
  rightPillar.position.set(5.6, 8.5, 0);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(16, 2.8, 3.6), marbleMat);
  lintel.position.set(0, 17.5, 0);
  const crown = new THREE.Mesh(new THREE.OctahedronGeometry(2.0, 0), goldMat);
  crown.position.set(0, 20.6, 0);
  gateGroup.add(leftPillar, rightPillar, lintel, crown);

  // Hinged Left & Right Doors
  const doorMat = new THREE.MeshStandardMaterial({ color: 0xeae4d5, roughness: 0.4, metalness: 0.15 });
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-4.2, 0, 0);
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.15, 15.8, 0.85), doorMat);
  leftLeaf.position.set(2.08, 7.9, 0);
  const leftOrnament = new THREE.Mesh(new THREE.BoxGeometry(2.2, 11.5, 0.96), goldMat);
  leftOrnament.position.set(2.08, 7.9, 0);
  leftDoorPivot.add(leftLeaf, leftOrnament);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(4.2, 0, 0);
  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.15, 15.8, 0.85), doorMat);
  rightLeaf.position.set(-2.08, 7.9, 0);
  const rightOrnament = new THREE.Mesh(new THREE.BoxGeometry(2.2, 11.5, 0.96), goldMat);
  rightOrnament.position.set(-2.08, 7.9, 0);
  rightDoorPivot.add(rightLeaf, rightOrnament);

  // Radiant light behind the doors
  const portalGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 16),
    new THREE.MeshBasicMaterial({ color: 0xfff7d6, transparent: true, opacity: 0.95 })
  );
  portalGlow.position.set(0, 8, -0.7);
  gateGroup.add(leftDoorPivot, rightDoorPivot, portalGlow);

  celestiaRefs.leftDoor = leftDoorPivot;
  celestiaRefs.rightDoor = rightDoorPivot;
  celestiaRefs.portalGlow = portalGlow;
  celestiaScene.add(gateGroup);

  // Endless Sea of Floating Clouds
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0.0 });
  for (let i = 0; i < 42; i++) {
    const cluster = new THREE.Group();
    const puffs = 3 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const r = 4.5 + ((i * 7 + p * 3) % 5);
      const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cloudMat);
      sphere.position.set((p - 1) * 4.5, (p % 2) * 1.2, ((p * 3) % 4) - 2);
      sphere.scale.set(1.5, 0.55, 1.15);
      cluster.add(sphere);
    }
    const side = i % 2 === 0 ? -1 : 1;
    cluster.position.set(
      side * (14 + ((i * 19) % 58)),
      -4.5 - ((i * 5) % 8),
      20 - ((i * 13) % 105)
    );
    cluster.userData.speed = 0.4 + (i % 5) * 0.18;
    celestiaScene.add(cluster);
    celestiaRefs.clouds.push(cluster);
  }

  // Shimmering Golden Dust Motes
  const moteCount = 260;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 56;
    motePos[i * 3 + 1] = Math.random() * 24;
    motePos[i * 3 + 2] = 18 - Math.random() * 82;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffe7a0,
    size: 0.35,
    transparent: true,
    opacity: 0.85,
  });
  celestiaRefs.motes = new THREE.Points(moteGeo, moteMat);
  celestiaScene.add(celestiaRefs.motes);
}

buildCelestiaScene();

/* ==========================================================================
   6. SCENE 2: PLAYABLE STARFELL BEACH & STATUE OF THE SEVEN (MONDSTADT)
   ========================================================================== */
const worldScene = new THREE.Scene();
worldScene.fog = new THREE.FogExp2(0xa6d8f8, 0.0055);

const STATUE_POS = new THREE.Vector3(0, 0, -34);
const CHEST_POS = new THREE.Vector3(16, 0, -6);

/**
 * Deterministic terrain elevation for Starfell Beach -> Rolling Mondstadt Hills -> Starfell Lake Pedestal
 */
function getTerrainHeight(x, z) {
  // Soft rolling hills
  let h =
    2.6 +
    Math.sin(x * 0.055) * 1.55 +
    Math.cos(z * 0.05) * 1.45 +
    Math.sin((x + z) * 0.03) * 1.1;

  // Southern shoreline slopes cleanly into Starfell Ocean (z > 14)
  if (z > 10) {
    const t = Math.min(1, (z - 10) / 22);
    h = h * (1 - t) + (-1.8) * t;
  }

  // Flatten coastal spawning beach nicely around (0, 14)
  const distBeach = Math.hypot(x - 0, z - 14);
  if (distBeach < 10) {
    const f = 1 - distBeach / 10;
    h = THREE.MathUtils.lerp(h, 0.85, f * 0.75);
  }

  // Raised scenic plateau around Starfell Lake & Statue of The Seven at (0, -34)
  const distStatue = Math.hypot(x - STATUE_POS.x, z - STATUE_POS.z);
  if (distStatue < 18) {
    const f = Math.cos((distStatue / 18) * (Math.PI / 2));
    const targetH = distStatue < 6.2 ? 4.4 : 3.2; // Island pedestal inside shallow lake ring
    h = THREE.MathUtils.lerp(h, targetH, f);
  }

  // Gentle border cliffs around outer edge of island
  const radial = Math.hypot(x, z + 6);
  if (radial > 52) {
    h -= (radial - 52) * 0.25;
  }

  return h;
}

const world = {
  built: false,
  ocean: null,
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
  facingAngle: Math.PI, // Facing North (-Z) toward Mondstadt hills & Statue
  walkCycle: 0,
  slashAnim: 0,
  nearestInteract: null,
};

function createTraveler(twin = 'aether') {
  const isAether = twin === 'aether';
  const root = new THREE.Group();

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0c8, roughness: 0.6 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0xf4d37e, roughness: 0.45 });
  const outfitMat = new THREE.MeshStandardMaterial({ color: isAether ? 0x2d2926 : 0xf6f3eb, roughness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: 0xe9c46a, roughness: 0.3, metalness: 0.45 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: isAether ? 0xf5f0e6 : 0x7dd3fc, roughness: 0.5, side: THREE.DoubleSide });
  const gemMat = new THREE.MeshBasicMaterial({ color: 0x4be1c3 });

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.92, 10), outfitMat);
  torso.position.y = 1.2;
  torso.castShadow = true;
  root.add(torso);

  // Golden sash / chest trim + Anemo gem
  const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), gemMat);
  chestGem.position.set(0, 1.4, 0.34);
  root.add(chestGem);

  // Flowing scarf / cape
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.05), scarfMat);
  cape.position.set(0, 1.08, -0.34);
  cape.rotation.x = 0.22;
  root.add(cape);

  // Head + Hair
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 14, 12), skinMat);
  head.position.y = 1.94;
  head.castShadow = true;
  root.add(head);

  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.335, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.64), hairMat);
  hairCap.position.y = 1.98;
  root.add(hairCap);

  if (isAether) {
    // Aether's signature golden braid
    const braid = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.92, 8), hairMat);
    braid.position.set(0, 1.5, -0.32);
    braid.rotation.x = 0.28;
    root.add(braid);
  } else {
    // Lumine's white Inteyvat flower accent
    const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
    flower.position.set(0.28, 2.1, 0.14);
    root.add(flower);
  }

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.11, 0.09, 0.78, 8);
  const leftLeg = new THREE.Mesh(legGeo, outfitMat);
  leftLeg.position.set(-0.16, 0.4, 0);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, outfitMat);
  rightLeg.position.set(0.16, 0.4, 0);
  rightLeg.castShadow = true;
  root.add(leftLeg, rightLeg);

  // Arms + Sword Pivot
  const armGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.68, 8);
  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.set(-0.44, 1.28, 0);
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.44, 1.54, 0);
  const rightArm = new THREE.Mesh(armGeo, skinMat);
  rightArm.position.set(0, -0.28, 0);
  rightArmPivot.add(rightArm);

  // Dull Blade / Silver Sword held in right hand
  const swordGroup = new THREE.Group();
  swordGroup.position.set(0, -0.58, 0.18);
  swordGroup.rotation.x = Math.PI * 0.42;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), accentMat);
  const blade = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 1.35, 0.03),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.8, roughness: 0.2 })
  );
  blade.position.y = 0.7;
  swordGroup.add(guard, blade);
  rightArmPivot.add(swordGroup);
  root.add(leftArm, rightArmPivot);

  // Wind Glider Wings (hidden unless gliding)
  const gliderGroup = new THREE.Group();
  gliderGroup.position.set(0, 1.55, -0.35);
  gliderGroup.visible = false;
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45,
    side: THREE.DoubleSide,
  });
  const wingGeo = new THREE.BufferGeometry();
  wingGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute([0, 0, 0, 1.85, 0.45, -0.25, 1.45, -0.45, -0.15, 0, 0, 0, 1.45, -0.45, -0.15, 0.35, -0.55, -0.05], 3)
  );
  wingGeo.computeVertexNormals();
  const rightWing = new THREE.Mesh(wingGeo, wingMat);
  const leftWing = new THREE.Mesh(wingGeo, wingMat);
  leftWing.scale.x = -1;
  gliderGroup.add(leftWing, rightWing);
  root.add(gliderGroup);

  root.userData = { leftLeg, rightLeg, leftArm, rightArmPivot, cape, gliderGroup, chestGem };
  return root;
}

function createPaimon() {
  const group = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.5 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe4cf, roughness: 0.55 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xca8a04, emissiveIntensity: 0.45, metalness: 0.6, roughness: 0.3 });
  const starCapeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x1d4ed8, emissiveIntensity: 0.35, side: THREE.DoubleSide });

  const body = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.58, 10), whiteMat);
  body.position.y = 0.32;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), skinMat);
  head.position.y = 0.78;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.265, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), whiteMat);
  hair.position.y = 0.81;

  // Floating Golden Halo Crown
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 8, 20), goldMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 1.18;

  // Starry Mini Cape
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.55), starCapeMat);
  cape.position.set(0, 0.42, -0.22);
  cape.rotation.x = 0.32;

  // Soft Fairy Glow
  const light = new THREE.PointLight(0xfff1c2, 0.85, 5);
  light.position.set(0, 0.8, 0);

  group.add(body, head, hair, halo, cape, light);
  group.userData = { halo, cape };
  return group;
}

function createSlime(x, z, element = 'anemo') {
  const isAnemo = element === 'anemo';
  const baseColor = isAnemo ? 0x4be1c3 : 0x38bdf8;
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: baseColor,
    emissive: baseColor,
    emissiveIntensity: 0.22,
    roughness: 0.2,
    metalness: 0.05,
    transparent: true,
    opacity: 0.9,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), bodyMat);
  body.scale.set(1.08, 0.82, 1.08);
  body.position.y = 0.6;
  body.castShadow = true;

  // Cute Slime eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), eyeMat);
  leftEye.position.set(-0.24, 0.66, 0.66);
  const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), eyeMat);
  rightEye.position.set(0.24, 0.66, 0.66);

  // Little Anemo wing tufts on sides
  const wingMat = new THREE.MeshBasicMaterial({ color: 0xdcfce7, side: THREE.DoubleSide });
  const lWing = new THREE.Mesh(new THREE.CircleGeometry(0.26, 6), wingMat);
  lWing.position.set(-0.82, 0.78, 0);
  lWing.rotation.y = 0.5;
  const rWing = new THREE.Mesh(new THREE.CircleGeometry(0.26, 6), wingMat);
  rWing.position.set(0.82, 0.78, 0);
  rWing.rotation.y = -0.5;

  group.add(body, leftEye, rightEye, lWing, rWing);

  const groundY = getTerrainHeight(x, z);
  group.position.set(x, groundY, z);
  group.userData = {
    hp: 300,
    maxHp: 300,
    alive: true,
    homeX: x,
    homeZ: z,
    hopPhase: Math.random() * Math.PI * 2,
    hitFlash: 0,
    knockVel: new THREE.Vector3(),
    body,
    bodyMat,
    baseColor,
  };
  return group;
}

function createStatueOfTheSeven() {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0xd9d6ce, roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6c16c, roughness: 0.35, metalness: 0.6 });
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.85,
    roughness: 0.15,
  });

  // Stepped circular altar
  const step1 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.9, 0.6, 16), stoneMat);
  step1.position.y = 0.3;
  step1.receiveShadow = true;
  const step2 = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.65, 16), stoneMat);
  step2.position.y = 0.9;
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.9, 2.2, 12), stoneMat);
  pedestal.position.y = 2.2;
  pedestal.castShadow = true;

  // Stylized Archon Cloaked Statue
  const figure = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.8, 10), stoneMat);
  figure.position.y = 5.1;
  figure.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), stoneMat);
  head.position.y = 7.25;

  // Stone Archon Wings
  const wingGeo = new THREE.BoxGeometry(3.6, 0.9, 0.25);
  const wings = new THREE.Mesh(wingGeo, stoneMat);
  wings.position.set(0, 6.2, -0.55);

  // Glowing Anemo Orb
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 1), orbMat);
  orb.position.set(0, 5.7, 0.95);

  // Tall beacon light beam (brightens dramatically when activated!)
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 1.15, 42, 14, 1, true), beamMat);
  beam.position.y = 24;

  // Halo ring
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.09, 8, 32), goldMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 3.6;

  const glowLight = new THREE.PointLight(0xfbbf24, 2.2, 22);
  glowLight.position.set(0, 6, 1.5);

  group.add(step1, step2, pedestal, figure, head, wings, orb, beam, ring, glowLight);

  const groundY = getTerrainHeight(STATUE_POS.x, STATUE_POS.z);
  group.position.set(STATUE_POS.x, groundY - 0.1, STATUE_POS.z);
  group.userData = { orb, orbMat, beam, beamMat, ring, glowLight };
  return group;
}

function createAnemoculus(x, z, extraY = 1.9) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x4be1c3,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.9,
    roughness: 0.1,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mat);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.05, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0xa7f3d0 })
  );
  const light = new THREE.PointLight(0x4be1c3, 1.2, 8);
  group.add(core, ring, light);

  const baseY = getTerrainHeight(x, z) + extraY;
  group.position.set(x, baseY, z);
  group.userData = { baseY, collected: false, core, ring };
  return group;
}

function createChest(x, z) {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x854d0e, roughness: 0.75 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.7, roughness: 0.3 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 0.92), woodMat);
  base.position.y = 0.36;
  base.castShadow = true;

  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.72, -0.46);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.32, 0.96), woodMat);
  lid.position.set(0, 0.16, 0.46);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, 0.12), trimMat);
  clasp.position.set(0, 0.04, 0.95);
  lidPivot.add(lid, clasp);

  const glow = new THREE.PointLight(0xfde047, 1.0, 6);
  glow.position.set(0, 1.1, 0);

  group.add(base, lidPivot, glow);
  const y = getTerrainHeight(x, z);
  group.position.set(x, y, z);
  group.userData = { lidPivot, glow, opened: false };
  return group;
}

function buildStarfellWorld() {
  if (world.built) return;
  world.built = true;

  worldScene.add(createSkyDome(0x2d7be8, 0x99d6ff, 0xfff3d4));

  // Warm Mondstadt daylight
  const hemi = new THREE.HemisphereLight(0xdbf0ff, 0x5c8c4a, 0.95);
  worldScene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff5db, 1.65);
  sun.position.set(34, 52, 26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 10;
  sun.shadow.camera.far = 160;
  const d = 58;
  sun.shadow.camera.left = -d;
  sun.shadow.camera.right = d;
  sun.shadow.camera.top = d;
  sun.shadow.camera.bottom = -d;
  worldScene.add(sun);

  // Terrain Mesh with Vertex Colors (Golden Sand -> Lush Mondstadt Grass -> Stone Trail -> Lake Bed)
  const size = 140;
  const segs = 92;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position;
  const colors = [];
  const cSand = new THREE.Color(0xe6d3a3);
  const cGrass = new THREE.Color(0x5da854);
  const cDeepGrass = new THREE.Color(0x428744);
  const cPath = new THREE.Color(0xcab993);
  const cStone = new THREE.Color(0x8e99a4);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = getTerrainHeight(x, z);
    pos.setY(i, y);

    const distToPath = Math.abs(x - Math.sin(z * 0.08) * 4.5);
    const distStatue = Math.hypot(x - STATUE_POS.x, z - STATUE_POS.z);

    if (y < 1.35) {
      tmp.copy(cSand);
    } else if (distStatue < 6.4) {
      tmp.copy(cStone);
    } else if (z < 14 && z > -28 && distToPath < 2.6) {
      tmp.copy(cPath);
    } else {
      const grassMix = Math.min(1, Math.max(0, (y - 1.5) / 5));
      tmp.lerpColors(cGrass, cDeepGrass, grassMix);
    }
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  terrainGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0.02 })
  );
  terrain.receiveShadow = true;
  worldScene.add(terrain);

  // Shimmering Starfell Ocean
  const oceanGeo = new THREE.PlaneGeometry(360, 360, 20, 20);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMat = new THREE.MeshStandardMaterial({
    color: 0x22a6d8,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.25,
    roughness: 0.22,
    metalness: 0.15,
    transparent: true,
    opacity: 0.86,
  });
  world.ocean = new THREE.Mesh(oceanGeo, oceanMat);
  world.ocean.position.y = 0.05;
  worldScene.add(world.ocean);

  // Shallow Starfell Lake ring around the Statue of The Seven
  const lake = new THREE.Mesh(
    new THREE.CircleGeometry(15.5, 32),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      roughness: 0.18,
      transparent: true,
      opacity: 0.78,
    })
  );
  lake.rotation.x = -Math.PI / 2;
  lake.position.set(STATUE_POS.x, 3.65, STATUE_POS.z);
  worldScene.add(lake);

  // Stylized Mondstadt Pine & Birch Trees
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f3a, roughness: 0.9 });
  const leafMat1 = new THREE.MeshStandardMaterial({ color: 0x3a8f49, roughness: 0.82 });
  const leafMat2 = new THREE.MeshStandardMaterial({ color: 0x56ab53, roughness: 0.82 });

  const treeSpots = [
    [-16, 4], [-22, -4], [-14, -14], [-26, -18], [-19, -28], [-24, -40],
    [18, 6], [24, -2], [19, -18], [26, -24], [17, -38], [25, -44],
    [-11, 10], [13, 11], [-28, 8], [29, 2], [-10, -48], [12, -48],
    [-32, -10], [33, -14], [-7, -19], [9, -15],
  ];

  treeSpots.forEach(([tx, tz], i) => {
    const ty = getTerrainHeight(tx, tz);
    if (ty < 1.2) return;
    const tree = new THREE.Group();
    const scale = 0.85 + (i % 4) * 0.18;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.8, 7), trunkMat);
    trunk.position.y = 1.4;
    trunk.castShadow = true;
    const crown1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 3.4, 8), i % 2 === 0 ? leafMat1 : leafMat2);
    crown1.position.y = 3.8;
    crown1.castShadow = true;
    const crown2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2.8, 8), leafMat2);
    crown2.position.y = 5.4;
    crown2.castShadow = true;
    tree.add(trunk, crown1, crown2);
    tree.scale.setScalar(scale);
    tree.position.set(tx, ty - 0.15, tz);
    worldScene.add(tree);
  });

  // Coastal Boulders & Sweet Flowers
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8c929a, roughness: 0.88 });
  const rockSpots = [[-13, 17], [15, 16], [-21, 14], [22, 12], [-9, -6], [11, -24], [-14, -33]];
  rockSpots.forEach(([rx, rz], i) => {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2 + (i % 3) * 0.55, 0), rockMat);
    rock.scale.set(1.3, 0.85, 1.1);
    rock.position.set(rx, getTerrainHeight(rx, rz) + 0.35, rz);
    rock.rotation.set(i, i * 0.7, 0);
    rock.castShadow = true;
    worldScene.add(rock);
  });

  // Glowing Sweet Flowers & Windwheel Asters
  const flowerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const asterMat = new THREE.MeshBasicMaterial({ color: 0xfda4af });
  for (let i = 0; i < 34; i++) {
    const fx = Math.sin(i * 1.9) * 28;
    const fz = 10 - (i * 1.6);
    const fy = getTerrainHeight(fx, fz);
    if (fy < 1.3) continue;
    const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), i % 3 === 0 ? asterMat : flowerMat);
    flower.position.set(fx, fy + 0.25, fz);
    worldScene.add(flower);
  }

  // Drifting Fluffy Mondstadt Clouds
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  for (let i = 0; i < 16; i++) {
    const cg = new THREE.Group();
    for (let p = 0; p < 3; p++) {
      const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(4.2 + p, 1), cloudMat);
      puff.position.set((p - 1) * 4.2, p % 2, 0);
      puff.scale.set(1.4, 0.5, 1);
      cg.add(puff);
    }
    cg.position.set((i - 8) * 18, 36 + (i % 4) * 4, -75 + (i % 5) * 24);
    worldScene.add(cg);
    world.clouds.push(cg);
  }

  // Statue of The Seven
  world.statue = createStatueOfTheSeven();
  worldScene.add(world.statue);

  // Common Chest
  world.chest = createChest(CHEST_POS.x, CHEST_POS.z);
  worldScene.add(world.chest);

  // 3 Collectibles: Anemoculi
  const anemoCoords = [
    [-12, 15, 2.2],
    [13, -12, 2.5],
    [-8, -28, 3.0],
  ];
  anemoCoords.forEach(([ax, az, ay]) => {
    const c = createAnemoculus(ax, az, ay);
    worldScene.add(c);
    world.anemoculi.push(c);
  });

  // 3 Wandering Slimes along the Starfell Beach path + 2 bonus slimes near chest
  const slimeCoords = [
    [-4.5, 2, 'anemo'],
    [4.5, -1, 'hydro'],
    [0.5, -8, 'anemo'],
    [13.5, -4, 'anemo'],
    [17.5, -8.5, 'hydro'],
  ];
  slimeCoords.forEach(([sx, sz, el]) => {
    const s = createSlime(sx, sz, el);
    worldScene.add(s);
    world.slimes.push(s);
  });

  // Traveler & Paimon
  world.traveler = createTraveler(game.selectedTwin);
  const startY = getTerrainHeight(0, 14);
  world.traveler.position.set(0, startY, 14);
  world.traveler.rotation.y = world.facingAngle;
  worldScene.add(world.traveler);

  world.paimon = createPaimon();
  world.paimon.position.set(1.6, startY + 1.6, 13.4);
  worldScene.add(world.paimon);
}

/* ==========================================================================
   7. VFX Helpers & Floating Damage Numbers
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
    new THREE.RingGeometry(0.6, 1.0, 28),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.copy(pos).add(new THREE.Vector3(0, 0.35, 0));
  worldScene.add(mesh);
  world.vfxList.push({ mesh, age: 0, duration, maxScale, kind: 'ring' });
}

function spawnSlashArc(pos, yaw, color = 0xfff1c2) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(1.0, 2.25, 18, 1, -Math.PI * 0.45, Math.PI * 0.9),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = yaw - Math.PI / 2;
  mesh.position.copy(pos).add(new THREE.Vector3(0, 1.15, 0));
  worldScene.add(mesh);
  world.vfxList.push({ mesh, age: 0, duration: 0.24, maxScale: 1.35, kind: 'slash' });
}

function spawnBurstParticles(pos, color = 0x4be1c3, count = 14) {
  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.95 })
    );
    p.position.copy(pos).add(new THREE.Vector3(0, 0.8, 0));
    const angle = (i / count) * Math.PI * 2;
    const speed = 2.5 + Math.random() * 3.5;
    const vel = new THREE.Vector3(Math.cos(angle) * speed, 2.8 + Math.random() * 3, Math.sin(angle) * speed);
    worldScene.add(p);
    world.vfxList.push({ mesh: p, age: 0, duration: 0.75, vel, kind: 'particle' });
  }
}

/* ==========================================================================
   8. Dialogue, Banners & Quest Progression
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
   9. Combat & Interactions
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

  const dmgBase = [112, 134, 188][game.comboStep % 3];
  game.comboStep = (game.comboStep + 1) % 3;

  // Hit slimes in front arc
  world.slimes.forEach((slime) => {
    if (!slime.userData.alive) return;
    const toSlime = new THREE.Vector3().subVectors(slime.position, world.traveler.position);
    toSlime.y = 0;
    const dist = toSlime.length();
    if (dist < 3.8) {
      toSlime.normalize();
      if (toSlime.dot(forward) > 0.1 || dist < 1.8) {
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

  const power = game.statueActivated ? 265 : 175;
  spawnRingVfx(world.traveler.position, 0x4be1c3, 7.5, 0.6);
  spawnBurstParticles(world.traveler.position, 0x4be1c3, 18);

  world.slimes.forEach((slime) => {
    if (!slime.userData.alive) return;
    const dist = slime.position.distanceTo(world.traveler.position);
    if (dist < 7.5) {
      damageSlime(slime, power + Math.floor(Math.random() * 40), true);
    }
  });
}

function damageSlime(slime, amount, isAnemo) {
  const u = slime.userData;
  u.hp -= amount;
  u.hitFlash = 0.18;
  sound.playHit();

  // Knockback away from player
  const push = new THREE.Vector3().subVectors(slime.position, world.traveler.position);
  push.y = 0;
  if (push.lengthSq() > 0.001) push.normalize();
  u.knockVel.copy(push.multiplyScalar(isAnemo ? 9 : 6));

  spawnFloatingText(
    slime.position.clone().add(new THREE.Vector3(0, 1.5, 0)),
    isAnemo ? `KHUẾCH TÁN! ${amount}` : `${amount}`,
    isAnemo ? 'anemo' : ''
  );

  if (u.hp <= 0) {
    u.alive = false;
    slime.visible = false;
    spawnBurstParticles(slime.position, u.baseColor, 16);
    game.slimesDefeated++;

    if (game.questStage === 1 && game.slimesDefeated >= game.slimesGoal) {
      game.questStage = 2;
      updateQuestHud();
      startDialogue([
        {
          speaker: 'Paimon',
          role: 'Bạn đồng hành khẩn cấp',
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
  u.beamMat.color.setHex(0x4be1c3);
  u.beamMat.opacity = 0.45;
  u.glowLight.color.setHex(0x4be1c3);
  u.glowLight.intensity = 4.2;

  // Full heal + dramatic Anemo shockwaves
  game.hp = game.maxHp;
  dom.hpBarFill.style.width = '100%';
  dom.hpText.textContent = `${game.hp} / ${game.maxHp}`;
  spawnFloatingText(world.traveler.position.clone().add(new THREE.Vector3(0, 2.3, 0)), '✦ CỘNG HƯỞNG PHONG THÀNH CÔNG', 'anemo');
  spawnRingVfx(world.statue.position, 0x4be1c3, 18, 1.2);
  spawnBurstParticles(world.statue.position.clone().add(new THREE.Vector3(0, 4, 0)), 0x4be1c3, 28);

  showRegionBanner('Thất Thiên Thần Tượng · Phong', 'Nguyên Tố Phong Đã Thức Tỉnh');
  game.questStage = 3;
  updateQuestHud();

  setTimeout(() => {
    startDialogue([
      {
        speaker: 'Paimon',
        role: 'Bạn đồng hành khẩn cấp',
        text: 'Oa!! Bạn vừa cảm nhận được Nguyên Tố Phong của thế giới Teyvat mà không cần Vision luôn sao?! Kỹ năng Phong (phím E) của bạn giờ đã mạnh hơn rất nhiều!',
      },
      {
        speaker: 'Paimon',
        role: 'Bạn đồng hành khẩn cấp',
        text: 'Chúc mừng bạn đã hoàn thành Mở Đầu! Hãy thử nhảy từ đỉnh đồi và bấm Space lần nữa để mở cánh lượn, nhặt 3 Phong Thần Đồng và mở Rương Kho Báu quanh đảo nhé!',
      },
    ]);
  }, 1100);
}

function openTreasureChest() {
  game.chestOpened = true;
  world.chest.userData.opened = true;
  world.chest.userData.lidPivot.rotation.x = -1.75;
  sound.playPickup();
  spawnBurstParticles(world.chest.position, 0xfacc15, 22);
  spawnFloatingText(world.chest.position.clone().add(new THREE.Vector3(0, 1.5, 0)), '+160 Nguyên Thạch ✦', 'heal');
  updateQuestHud();
}

function collectAnemoculus(obj) {
  obj.userData.collected = true;
  obj.visible = false;
  game.anemoculiFound++;
  dom.anemoCountText.textContent = `${game.anemoculiFound} / ${game.anemoculiTotal}`;
  sound.playPickup();
  spawnBurstParticles(obj.position, 0x4be1c3, 16);
  spawnFloatingText(obj.position.clone().add(new THREE.Vector3(0, 0.8, 0)), 'Phong Thần Đồng +1 ❖', 'anemo');
  updateQuestHud();
}

/* ==========================================================================
   10. Transition: Celestia Doors -> Starfell Beach
   ========================================================================== */
function beginOpeningSequence() {
  if (game.phase !== 'celestia') return;
  game.phase = 'opening_doors';
  game.doorAnimTime = 0;

  dom.titleScreen.classList.add('fade-out');
  sound.ensureCtx();
  sound.startBgm();
  sound.playGateOpen();

  // Pre-build Starfell World right before transition completes
  buildStarfellWorld();
}

function enterStarfellBeach() {
  game.phase = 'playing';
  dom.titleScreen.style.display = 'none';
  dom.gameHud.hidden = false;
  dom.hudCharName.textContent = game.selectedTwin === 'aether' ? 'Aether' : 'Lumine';
  updateQuestHud();

  // Fade out white flash
  setTimeout(() => {
    dom.flashOverlay.classList.remove('active');
    showRegionBanner('Bãi Biển Starfell', 'Mondstadt · Khởi Đầu Hành Trình');
    startDialogue(
      [
        {
          speaker: 'Paimon',
          role: 'Bạn đồng hành khẩn cấp',
          text: 'Này! Cuối cùng bạn cũng tỉnh lại rồi! Hai tháng trước Paimon câu bạn lên từ biển, may mà có Paimon dẫn đường đấy nhé!',
        },
        {
          speaker: 'Paimon',
          role: 'Bạn đồng hành khẩn cấp',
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
   11. Input Controls (Keyboard, Mouse Orbit/Attack, Touch D-Pad)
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
    world.playerVel.y = 9.4;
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
  world.traveler.position.addScaledVector(f, 1.8);
  spawnRingVfx(world.traveler.position, 0xf4d68c, 2.2, 0.25);
  sound.playTone(300, 0.14, 'triangle', 0.04);
}

// Mouse Drag to Orbit Camera + Quick Click to Attack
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
    game.camDist = THREE.MathUtils.clamp(game.camDist + e.deltaY * 0.006, 4.8, 14.5);
  },
  { passive: true }
);

// UI Button Bindings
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
   12. Live Minimap Renderer
   ========================================================================== */
function renderMinimap() {
  const ctx = minimapCtx;
  const w = dom.minimapCanvas.width;
  const h = dom.minimapCanvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const scale = 1.45; // pixels per world unit

  ctx.clearRect(0, 0, w, h);

  // Ocean / grass background
  ctx.fillStyle = '#1e3a5f';
  ctx.fillRect(0, 0, w, h);

  const px = world.traveler.position.x;
  const pz = world.traveler.position.z;

  const toMap = (wx, wz) => [cx + (wx - px) * scale, cy + (wz - pz) * scale];

  // Island landmass silhouette
  const [ix, iz] = toMap(0, -10);
  ctx.fillStyle = '#3f6e4b';
  ctx.beginPath();
  ctx.arc(ix, iz, 52 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Starfell Lake
  const [lx, lz] = toMap(STATUE_POS.x, STATUE_POS.z);
  ctx.fillStyle = '#2da8d8';
  ctx.beginPath();
  ctx.arc(lx, lz, 14 * scale, 0, Math.PI * 2);
  ctx.fill();

  // Statue marker
  ctx.fillStyle = game.statueActivated ? '#4be1c3' : '#fbbf24';
  ctx.beginPath();
  ctx.arc(lx, lz, 5, 0, Math.PI * 2);
  ctx.fill();

  // Uncollected Anemoculi
  ctx.fillStyle = '#5eead4';
  world.anemoculi.forEach((a) => {
    if (a.userData.collected) return;
    const [ax, az] = toMap(a.position.x, a.position.z);
    ctx.beginPath();
    ctx.arc(ax, az, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Unopened Chest
  if (!game.chestOpened) {
    const [chx, chz] = toMap(CHEST_POS.x, CHEST_POS.z);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(chx - 3, chz - 3, 6, 6);
  }

  // Living Slimes
  ctx.fillStyle = '#fb7185';
  world.slimes.forEach((s) => {
    if (!s.userData.alive) return;
    const [sx, sz] = toMap(s.position.x, s.position.z);
    ctx.beginPath();
    ctx.arc(sx, sz, 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Player directional arrow at center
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
   13. Main Animation Loop
   ========================================================================== */
const clock = new THREE.Clock();

function updateCelestia(dt, elapsed) {
  // Drift clouds & golden motes
  celestiaRefs.clouds.forEach((c) => {
    c.position.x += Math.sin(elapsed * 0.25 + c.position.z) * dt * c.userData.speed;
  });
  if (celestiaRefs.motes) {
    celestiaRefs.motes.rotation.y = elapsed * 0.015;
  }

  if (game.phase === 'celestia') {
    camera.position.set(Math.sin(elapsed * 0.22) * 1.4, 5.2 + Math.sin(elapsed * 0.5) * 0.35, 16);
    camera.lookAt(0, 7.2, -54);
  } else if (game.phase === 'opening_doors') {
    game.doorAnimTime += dt;
    const p = Math.min(1, game.doorAnimTime / 2.6);
    const eased = 1 - Math.pow(1 - p, 3);

    // Glide forward along the Celestia bridge toward the doors
    camera.position.set(0, THREE.MathUtils.lerp(5.2, 7.8, eased), THREE.MathUtils.lerp(16, -42, eased));
    camera.lookAt(0, 8.2, -56);

    // Swing the massive Celestial Doors open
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

  renderer.render(celestiaScene, camera);
}

function updatePlaying(dt, elapsed) {
  const traveler = world.traveler;
  const u = traveler.userData;

  // Cooldowns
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

  // Movement Input (WASD + Arrows + Touch D-Pad)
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

  // Stamina drain / regen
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

  // Camera-relative movement direction
  if (moving) {
    const inputAngle = Math.atan2(moveX, moveZ);
    const targetYaw = game.camYaw + inputAngle;
    // Smooth angular turn
    let diff = targetYaw - world.facingAngle;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    world.facingAngle += diff * Math.min(1, dt * 12);

    const speed = world.gliding ? 8.2 : sprinting ? 11.4 : 6.8;
    traveler.position.x += Math.sin(targetYaw) * speed * dt;
    traveler.position.z += Math.cos(targetYaw) * speed * dt;

    // Keep player within playable Mondstadt island bounds
    traveler.position.x = THREE.MathUtils.clamp(traveler.position.x, -46, 46);
    traveler.position.z = THREE.MathUtils.clamp(traveler.position.z, -52, 22);

    world.walkCycle += dt * (sprinting ? 14 : 9.5);
  } else {
    world.walkCycle = 0;
  }

  traveler.rotation.y = world.facingAngle;

  // Vertical Physics (Gravity + Wind Gliding + Terrain Snap)
  const groundY = Math.max(0.12, getTerrainHeight(traveler.position.x, traveler.position.z));
  if (!world.grounded) {
    if (world.gliding && world.playerVel.y < 0) {
      world.playerVel.y = Math.max(-2.2, world.playerVel.y - 4.5 * dt);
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

  // Character limb & glider animation
  const swing = moving && world.grounded ? Math.sin(world.walkCycle) * 0.65 : 0;
  u.leftLeg.rotation.x = swing;
  u.rightLeg.rotation.x = -swing;
  u.leftArm.rotation.x = -swing * 0.7;
  u.cape.rotation.x = 0.22 + (moving ? 0.35 : 0) + Math.sin(elapsed * 4) * 0.06;
  u.gliderGroup.visible = world.gliding;

  if (world.slashAnim > 0) {
    world.slashAnim = Math.max(0, world.slashAnim - dt);
    u.rightArmPivot.rotation.x = -1.65 + Math.sin((world.slashAnim / 0.28) * Math.PI) * 1.4;
    u.rightArmPivot.rotation.z = -0.6;
  } else {
    u.rightArmPivot.rotation.x = world.gliding ? -2.6 : swing * 0.65;
    u.rightArmPivot.rotation.z = 0;
  }

  // Paimon smoothly hovers near player's right shoulder
  const paimonTarget = new THREE.Vector3(
    traveler.position.x + Math.cos(world.facingAngle) * 1.45 - Math.sin(world.facingAngle) * 0.7,
    traveler.position.y + 1.8 + Math.sin(elapsed * 3.2) * 0.22,
    traveler.position.z - Math.sin(world.facingAngle) * 1.45 - Math.cos(world.facingAngle) * 0.7
  );
  world.paimon.position.lerp(paimonTarget, Math.min(1, dt * 4.2));
  world.paimon.lookAt(traveler.position.x, traveler.position.y + 1.5, traveler.position.z);
  world.paimon.userData.halo.rotation.z = elapsed * 1.4;

  // Animate Slimes (Hop, Chase, Knockback, Hit Flash)
  world.slimes.forEach((slime) => {
    const su = slime.userData;
    if (!su.alive) return;

    su.hopPhase += dt * 3.8;
    const hop = Math.max(0, Math.sin(su.hopPhase));

    // Apply knockback decay
    if (su.knockVel.lengthSq() > 0.05) {
      slime.position.addScaledVector(su.knockVel, dt);
      su.knockVel.multiplyScalar(Math.pow(0.08, dt));
    } else {
      // Gentle chase if player is within 10 units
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
    slime.position.y = sy + hop * 0.75;
    su.body.scale.set(1.08 - hop * 0.14, 0.82 + hop * 0.26, 1.08 - hop * 0.14);

    if (su.hitFlash > 0) {
      su.hitFlash -= dt;
      su.bodyMat.emissive.setHex(0xffffff);
      su.bodyMat.emissiveIntensity = 0.85;
    } else {
      su.bodyMat.emissive.setHex(su.baseColor);
      su.bodyMat.emissiveIntensity = 0.22;
    }
  });

  // Animate Statue of The Seven & Anemoculi
  world.statue.userData.orb.rotation.y = elapsed * 1.2;
  world.statue.userData.orb.position.y = 5.7 + Math.sin(elapsed * 2.2) * 0.22;
  world.statue.userData.ring.rotation.z = elapsed * 0.7;

  world.anemoculi.forEach((a) => {
    if (a.userData.collected) return;
    a.position.y = a.userData.baseY + Math.sin(elapsed * 2.6 + a.position.x) * 0.28;
    a.userData.core.rotation.y = elapsed * 1.8;
    a.userData.ring.rotation.x = elapsed * 1.5;
    // Auto-collect if player touches it directly!
    if (a.position.distanceTo(traveler.position.clone().add(new THREE.Vector3(0, 1.2, 0))) < 1.9) {
      collectAnemoculus(a);
    }
  });

  // Animate Ocean & Clouds
  world.ocean.position.y = 0.05 + Math.sin(elapsed * 1.4) * 0.08;
  world.clouds.forEach((c) => {
    c.position.x += dt * 0.9;
    if (c.position.x > 140) c.position.x = -140;
  });

  // Update VFX meshes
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

  // Check Nearest Interactive Object (Statue / Chest / Anemoculus)
  let nearest = null;
  if (!game.statueActivated && traveler.position.distanceTo(world.statue.position) < 6.2) {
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

  // Update Quest Distance Indicator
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
  const lookTarget = new THREE.Vector3(traveler.position.x, traveler.position.y + 1.65, traveler.position.z);
  const desiredCamPos = new THREE.Vector3(
    lookTarget.x + Math.sin(game.camYaw) * Math.cos(game.camPitch) * game.camDist,
    lookTarget.y + Math.sin(game.camPitch) * game.camDist,
    lookTarget.z + Math.cos(game.camYaw) * Math.cos(game.camPitch) * game.camDist
  );
  // Prevent camera clipping below terrain
  const camFloor = Math.max(0.8, getTerrainHeight(desiredCamPos.x, desiredCamPos.z) + 0.9);
  if (desiredCamPos.y < camFloor) desiredCamPos.y = camFloor;

  camera.position.lerp(desiredCamPos, Math.min(1, dt * 10));
  camera.lookAt(lookTarget);

  renderMinimap();
  renderer.render(worldScene, camera);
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
