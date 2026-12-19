import * as THREE from 'three';

/* ==========================================================================
   Genshin Impact 3D — Modular Stylized Assets, Textures & Custom Shaders
   ========================================================================== */

export function createToonGradientMap() {
  // Crisp 4-band Genshin-style cel-shading ramp
  const colors = new Uint8Array([
    105, 118, 148, 255, // Cool shadowed bounce
    172, 182, 200, 255, // Mid-shadow
    228, 232, 238, 255, // Lit base
    255, 255, 250, 255, // Warm highlight
  ]);
  const tex = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export function loadStylizedTextures() {
  const loader = new THREE.TextureLoader();

  const loadTiled = (path, repeatX = 1, repeatY = 1, fallbackColor = '#66aa55') => {
    const tex = loader.load(
      path,
      (t) => {
        t.needsUpdate = true;
      },
      undefined,
      () => {
        // Fallback solid canvas if texture missing
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');
        ctx.fillStyle = fallbackColor;
        ctx.fillRect(0, 0, 64, 64);
        tex.image = c;
        tex.needsUpdate = true;
      }
    );
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  return {
    toonMap: createToonGradientMap(),
    grass: loadTiled('assets/grass_tex.jpg', 22, 22, '#5da854'),
    marble: loadTiled('assets/marble_tex.jpg', 3, 14, '#f0ece1'),
    marbleCol: loadTiled('assets/marble_tex.jpg', 1, 2, '#f0ece1'),
    stone: loadTiled('assets/stone_tex.jpg', 2, 2, '#9ca3af'),
    doorRelief: createCelestiaDoorTexture(),
    paimonCape: createStarryCapeTexture(),
    softGlow: createRadialGlowTexture('#ffffff', '#fff6d6'),
    anemoGlow: createRadialGlowTexture('#ffffff', '#4be1c3'),
    cloudPuff: createCloudPuffTexture(),
    bark: createBarkTexture(),
  };
}

/* ==========================================================================
   Procedural Stylized Canvas Textures (Faces, Starry Cape, Door Relief, Bark)
   ========================================================================== */
function createRadialGlowTexture(inner = '#ffffff', outer = '#ffe8a3') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, inner);
  g.addColorStop(0.35, outer);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCloudPuffTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const puffs = [
    [128, 128, 86, 'rgba(255,253,248,0.88)'],
    [82, 140, 62, 'rgba(255,248,236,0.78)'],
    [174, 140, 64, 'rgba(255,250,242,0.78)'],
    [128, 95, 58, 'rgba(255,255,255,0.92)'],
  ];
  puffs.forEach(([x, y, r, col]) => {
    const g = ctx.createRadialGradient(x, y - 8, 6, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(0.65, col.replace(/[\d.]+\)$/, '0.38)'));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarryCapeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#0f172a');
  g.addColorStop(0.55, '#1e3a8a');
  g.addColorStop(1, '#312e81');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle nebula swirls
  const neb = ctx.createRadialGradient(140, 120, 10, 140, 120, 110);
  neb.addColorStop(0, 'rgba(96, 165, 250, 0.35)');
  neb.addColorStop(1, 'rgba(30, 58, 138, 0)');
  ctx.fillStyle = neb;
  ctx.fillRect(0, 0, 256, 256);

  // Golden constellations & 4-point stars
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(48, 64);
  ctx.lineTo(118, 96);
  ctx.lineTo(185, 72);
  ctx.lineTo(160, 168);
  ctx.lineTo(84, 196);
  ctx.stroke();

  const drawStar = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.quadraticCurveTo(x, y, x, y + r);
    ctx.quadraticCurveTo(x, y, x - r, y);
    ctx.quadraticCurveTo(x, y, x, y - r);
    ctx.fill();
  };

  [[48, 64, 9], [118, 96, 12], [185, 72, 8], [160, 168, 11], [84, 196, 9]].forEach(([x, y, r]) =>
    drawStar(x, y, r, '#fef08a')
  );
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 3 === 0 ? '#bae6fd' : '#ffffff';
    ctx.beginPath();
    ctx.arc((i * 53) % 256, (i * 89) % 256, 1 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }

  // Gold border trim
  ctx.strokeStyle = '#f4d68c';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCelestiaDoorTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm ivory marble stone base
  const bg = ctx.createLinearGradient(0, 0, 256, 512);
  bg.addColorStop(0, '#f7f3e8');
  bg.addColorStop(0.5, '#eae2d0');
  bg.addColorStop(1, '#dfd5be');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  // Outer carved golden frame
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 14;
  ctx.strokeRect(14, 14, 228, 484);

  ctx.strokeStyle = '#f3d98b';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, 196, 452);

  // Sacred Celestia geometric motifs (sunburst + interlocked diamonds)
  ctx.save();
  ctx.translate(128, 256);
  ctx.strokeStyle = '#c89e2e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 52, Math.sin(a) * 52);
    ctx.lineTo(Math.cos(a) * 96, Math.sin(a) * 96);
    ctx.stroke();
  }

  // Tall diamond relief
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, -180);
  ctx.lineTo(78, 0);
  ctx.lineTo(0, 180);
  ctx.lineTo(-78, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBarkTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#6c4d38';
  ctx.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 28; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#573b29' : '#7f5d44';
    ctx.fillRect((i * 17) % 120, (i * 23) % 240, 5 + (i % 6), 34 + (i % 45));
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAnimeFaceTexture(eyeColor = '#d99a2b', blush = true) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#ffe5cf';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle forehead & chin warm shading
  const shade = ctx.createLinearGradient(0, 0, 0, 256);
  shade.addColorStop(0, 'rgba(235, 180, 145, 0.25)');
  shade.addColorStop(0.5, 'rgba(255, 229, 207, 0)');
  shade.addColorStop(1, 'rgba(225, 165, 130, 0.2)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 256, 256);

  // Eyes placed centered around UV front (+Z on SphereGeometry is u=0.25 or u=0.5 depending on rotation; we rotate head cleanly!)
  const drawEye = (cx, cy) => {
    // Upper lash
    ctx.fillStyle = '#2d1e17';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 6, 17, 11, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // Sclera
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 15, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Iris
    const ig = ctx.createLinearGradient(cx, cy - 12, cx, cy + 12);
    ig.addColorStop(0, '#1e1b18');
    ig.addColorStop(0.45, eyeColor);
    ig.addColorStop(1, '#fff3c4');
    ctx.fillStyle = ig;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 1, 10.5, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Sparkle highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 5, 4, 0, Math.PI * 2);
    ctx.arc(cx + 4, cy + 4, 2, 0, Math.PI * 2);
    ctx.fill();
  };

  drawEye(96, 132);
  drawEye(160, 132);

  if (blush) {
    ctx.fillStyle = 'rgba(251, 146, 156, 0.32)';
    ctx.beginPath();
    ctx.ellipse(76, 152, 12, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(180, 152, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cute gentle anime smile
  ctx.strokeStyle = '#9c5a46';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(128, 162, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* ==========================================================================
   Custom GLSL Shaders: Painterly Genshin Sky + Sparkling Water + Wind Grass
   ========================================================================== */
export function createGenshinSkyDome(preset = 'mondstadt') {
  const isCelestia = preset === 'celestia';
  const uniforms = {
    uTime: { value: 0 },
    uTopColor: { value: new THREE.Color(isCelestia ? 0x2f6fd6 : 0x1e6fe0) },
    uMidColor: { value: new THREE.Color(isCelestia ? 0x9cd3ff : 0x7bcaff) },
    uHorizonColor: { value: new THREE.Color(isCelestia ? 0xffe6b8 : 0xfff0cc) },
    uSunDir: { value: new THREE.Vector3(isCelestia ? 0.12 : 0.45, isCelestia ? 0.28 : 0.42, isCelestia ? -0.95 : 0.35).normalize() },
    uSunColor: { value: new THREE.Color(0xfff5d6) },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTopColor;
      uniform vec3 uMidColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunDir;
      uniform vec3 uSunColor;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }
      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }
      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);

        vec3 sky = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.32, h));
        sky = mix(sky, uTopColor, smoothstep(0.25, 0.92, h));

        // Sun disc + golden Mie atmospheric halo
        float sunDot = max(dot(dir, uSunDir), 0.0);
        sky += uSunColor * pow(sunDot, 10.0) * 0.38;
        sky += vec3(1.0, 0.98, 0.92) * smoothstep(0.9965, 0.9992, sunDot) * 1.4;

        // Painterly drifting high-altitude anime clouds
        if (dir.y > 0.03) {
          vec2 uv = dir.xz / (dir.y + 0.16) * 1.35 + vec2(uTime * 0.014, uTime * 0.006);
          float c = fbm(uv);
          float cloudMask = smoothstep(0.50, 0.76, c) * smoothstep(0.03, 0.26, dir.y);
          vec3 cloudCol = mix(vec3(0.95, 0.97, 1.0), vec3(1.0, 0.96, 0.88), pow(sunDot, 2.0));
          sky = mix(sky, cloudCol, cloudMask * 0.72);
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(290, 32, 20), mat);
  mesh.userData.uniforms = uniforms;
  return mesh;
}

export function createStylizedWater(width, height, { isCircle = false, radius = 16 } = {}) {
  const geo = isCircle
    ? new THREE.CircleGeometry(radius, 48)
    : new THREE.PlaneGeometry(width, height, 64, 64);
  geo.rotateX(-Math.PI / 2);

  const uniforms = {
    uTime: { value: 0 },
    uShallowColor: { value: new THREE.Color(0x52e3e1) },
    uDeepColor: { value: new THREE.Color(0x0f7ec2) },
    uFoamColor: { value: new THREE.Color(0xf0fbff) },
    uSunDir: { value: new THREE.Vector3(0.45, 0.55, 0.35).normalize() },
    uIsCircle: { value: isCircle ? 1.0 : 0.0 },
    uRadius: { value: radius },
  };

  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wave = sin(p.x * 0.25 + uTime * 1.6) * 0.10 + cos(p.z * 0.22 + uTime * 1.3) * 0.09;
        p.y += wave;
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uShallowColor;
      uniform vec3 uDeepColor;
      uniform vec3 uFoamColor;
      uniform vec3 uSunDir;
      uniform float uIsCircle;
      uniform float uRadius;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      float wavePattern(vec2 p) {
        float w1 = sin(p.x * 0.85 + uTime * 1.4 + sin(p.y * 0.6)) * 0.5 + 0.5;
        float w2 = cos(p.y * 0.95 - uTime * 1.1 + cos(p.x * 0.5)) * 0.5 + 0.5;
        return (w1 + w2) * 0.5;
      }

      void main() {
        vec2 wp = vWorldPos.xz;
        float ripple = wavePattern(wp * 0.65);
        float fineRipple = wavePattern(wp * 1.9 + vec2(uTime * 0.4, -uTime * 0.3));

        // Depth gradient
        float radial = length(wp - vec2(0.0, -8.0));
        float depthFactor = uIsCircle > 0.5
          ? smoothstep(0.0, 0.9, length(vUv - 0.5) * 2.0)
          : smoothstep(14.0, 72.0, radial);

        vec3 col = mix(uShallowColor, uDeepColor, depthFactor);

        // Anime cel caustic shimmer bands
        float caustic = smoothstep(0.68, 0.82, ripple * 0.65 + fineRipple * 0.35);
        col = mix(col, uFoamColor, caustic * 0.34);

        // Crisp sun specular sparkle
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        vec3 normal = normalize(vec3((ripple - 0.5) * 0.25, 1.0, (fineRipple - 0.5) * 0.25));
        vec3 halfDir = normalize(uSunDir + viewDir);
        float spec = pow(max(dot(normal, halfDir), 0.0), 90.0);
        col += vec3(1.0, 0.97, 0.85) * smoothstep(0.35, 0.75, spec) * 1.1;

        // Shoreline / lake edge foam
        float foam = 0.0;
        if (uIsCircle > 0.5) {
          float edge = length(vUv - 0.5) * 2.0;
          foam = smoothstep(0.84, 0.98, edge + sin(uTime * 2.0 + edge * 18.0) * 0.03);
        } else {
          float shoreWave = sin(vWorldPos.z * 0.7 - uTime * 2.2) * 0.5 + 0.5;
          foam = smoothstep(22.0, 13.0, vWorldPos.z) * smoothstep(11.0, 16.5, vWorldPos.z) * smoothstep(0.55, 0.85, shoreWave);
        }
        col = mix(col, uFoamColor, clamp(foam * 0.85, 0.0, 0.85));

        gl_FragColor = vec4(col, 0.87);
      }
    `,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.uniforms = uniforms;
  return mesh;
}

export function createInstancedGrassField(getTerrainHeight, statuePos) {
  const count = 4200;

  // Tapered anime grass tuft (2 crossed blades per instance = rich silhouette from every angle!)
  const bladeGeo = new THREE.BufferGeometry();
  const positions = [
    // Blade A
    -0.14, 0.0, 0.0,  0.14, 0.0, 0.0,   0.0, 0.88, 0.08,
    // Blade B (crossed at 70 deg)
    -0.06, 0.0, -0.13, 0.06, 0.0, 0.13, -0.05, 0.76, 0.02,
  ];
  const uvs = [
    0, 0,  1, 0,  0.5, 1,
    0, 0,  1, 0,  0.5, 1,
  ];
  bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  bladeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  bladeGeo.computeVertexNormals();

  const uniforms = { uTime: { value: 0 } };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying float vTip;
      varying float vShade;
      void main() {
        vTip = uv.y;
        vec3 p = position;
        vec4 worldBase = instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        // Rolling wind gust waves across Mondstadt hills
        float gust = sin(worldBase.x * 0.14 + worldBase.z * 0.11 + uTime * 2.1) * 0.24
                   + sin(worldBase.x * 0.35 - uTime * 3.2) * 0.07;
        p.x += gust * uv.y * uv.y;
        p.z += gust * 0.55 * uv.y * uv.y;
        vShade = sin(worldBase.x * 0.09 + worldBase.z * 0.08) * 0.5 + 0.5;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      varying float vTip;
      varying float vShade;
      void main() {
        vec3 rootCol = vec3(0.20, 0.46, 0.22);
        vec3 tipLush = vec3(0.56, 0.84, 0.30);
        vec3 tipWarm = vec3(0.76, 0.89, 0.34);
        vec3 tipCol = mix(tipLush, tipWarm, vShade);
        vec3 col = mix(rootCol, tipCol, smoothstep(0.05, 0.95, vTip));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const inst = new THREE.InstancedMesh(bladeGeo, mat, count);
  const dummy = new THREE.Object3D();
  let placed = 0;

  for (let i = 0; i < count * 2 && placed < count; i++) {
    // Deterministic pseudo-random distribution across the island
    const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const rz = (Math.sin(i * 78.233) * 23421.631) % 1;
    const x = (Math.abs(rx) * 2 - 1) * 46;
    const z = (Math.abs(rz) * 2 - 1) * 42 - 10;

    const y = getTerrainHeight(x, z);
    const distStatue = Math.hypot(x - statuePos.x, z - statuePos.z);
    const distPath = Math.abs(x - Math.sin(z * 0.08) * 4.5);

    // Only grow on lush grass hills (avoid beach sand, dirt road, and Starfell Lake)
    if (y < 1.55 || distStatue < 15.8 || (z < 14 && z > -28 && distPath < 2.7)) continue;

    dummy.position.set(x, y - 0.05, z);
    dummy.rotation.set(0, ((i * 1.7) % (Math.PI * 2)), 0);
    const s = 0.72 + ((i * 7) % 10) * 0.065;
    dummy.scale.set(s, s * (0.85 + ((i * 3) % 5) * 0.1), s);
    dummy.updateMatrix();
    inst.setMatrixAt(placed++, dummy.matrix);
  }

  inst.count = placed;
  inst.instanceMatrix.needsUpdate = true;
  inst.userData.uniforms = uniforms;
  return inst;
}

/* ==========================================================================
   High-Detail 3D Character & World Models
   ========================================================================== */
export function createDetailedTraveler(twin = 'aether', toonMap) {
  const isAether = twin === 'aether';
  const root = new THREE.Group();

  const skinMat = new THREE.MeshToonMaterial({ color: 0xffe4ce, gradientMap: toonMap });
  const faceMat = new THREE.MeshToonMaterial({ map: createAnimeFaceTexture('#d99b26', true), gradientMap: toonMap });
  const hairMat = new THREE.MeshToonMaterial({ color: 0xf4d274, gradientMap: toonMap });
  const darkMat = new THREE.MeshToonMaterial({ color: isAether ? 0x2c2623 : 0xf7f5ee, gradientMap: toonMap });
  const trimGold = new THREE.MeshStandardMaterial({ color: 0xebc361, metalness: 0.65, roughness: 0.25 });
  const scarfMat = new THREE.MeshToonMaterial({
    color: isAether ? 0xf8f4e8 : 0x7dd3fc,
    gradientMap: toonMap,
    side: THREE.DoubleSide,
  });
  const anemoGlow = new THREE.MeshBasicMaterial({ color: 0x4be1c3 });

  // Sculpted Torso & Tunic via LatheGeometry
  const torsoPts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(isAether ? 0.34 : 0.48, 0.02),
    new THREE.Vector2(isAether ? 0.27 : 0.34, 0.42),
    new THREE.Vector2(0.32, 0.82),
    new THREE.Vector2(0.24, 0.98),
    new THREE.Vector2(0.01, 1.0),
  ];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 14), darkMat);
  torso.position.y = 0.76;
  torso.castShadow = true;
  root.add(torso);

  // Golden Belt & Glowing Anemo Chest Emblem
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.045, 8, 18), trimGold);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 1.16;
  root.add(belt);

  const chestDiamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), anemoGlow);
  chestDiamond.position.set(0, 1.48, 0.31);
  root.add(chestDiamond);

  // Shoulder Pauldrons / Collar
  [-0.34, 0.34].forEach((sx) => {
    const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), trimGold);
    pauldron.scale.set(1.1, 0.75, 1.0);
    pauldron.position.set(sx, 1.62, 0);
    root.add(pauldron);
  });

  // Flowing Dual Scarf / Cape with segmented panels
  const capeGroup = new THREE.Group();
  capeGroup.position.set(0, 1.6, -0.24);
  const capeMain = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 1.15, 2, 6), scarfMat);
  capeMain.position.set(0, -0.58, -0.08);
  capeMain.rotation.x = 0.2;
  const capeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.04), trimGold);
  capeTrim.position.set(0, -1.12, -0.18);
  capeGroup.add(capeMain, capeTrim);
  root.add(capeGroup);

  // Anime Head with painted face texture facing +Z
  const headGroup = new THREE.Group();
  headGroup.position.y = 2.02;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 20, 16), faceMat);
  head.rotation.y = -Math.PI / 2; // Aligns face canvas center with +Z
  head.castShadow = true;
  headGroup.add(head);

  // Sculpted Layered Anime Hair (crown + bangs + side locks)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.338, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCrown.position.y = 0.04;
  headGroup.add(hairCrown);

  // Front hair bangs
  [-0.14, 0, 0.14].forEach((bx, idx) => {
    const bang = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 6), hairMat);
    bang.position.set(bx, 0.11, 0.28);
    bang.rotation.x = Math.PI + 0.28;
    bang.rotation.z = (idx - 1) * 0.18;
    headGroup.add(bang);
  });

  // Side locks framing face
  [-0.27, 0.27].forEach((lx) => {
    const lock = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 6), hairMat);
    lock.position.set(lx, -0.05, 0.14);
    lock.rotation.x = Math.PI;
    headGroup.add(lock);
  });

  if (isAether) {
    // Aether's iconic long braided golden tail
    const braidGroup = new THREE.Group();
    braidGroup.position.set(0, -0.02, -0.3);
    for (let i = 0; i < 5; i++) {
      const link = new THREE.Mesh(new THREE.SphereGeometry(0.105 - i * 0.012, 8, 8), hairMat);
      link.position.set(0, -i * 0.17, -i * 0.045);
      braidGroup.add(link);
    }
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.02, 6, 10), trimGold);
    tie.position.set(0, -0.82, -0.2);
    braidGroup.add(tie);
    headGroup.add(braidGroup);
  } else {
    // Lumine's glowing pale-blue Inteyvat twin flowers
    const flowerMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe });
    [-0.08, 0.08].forEach((off) => {
      const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), flowerMat);
      f.position.set(0.28 + off * 0.5, 0.14 + off, 0.15);
      headGroup.add(f);
    });
  }
  root.add(headGroup);

  // Sculpted Legs & Boots
  const makeLeg = (x) => {
    const g = new THREE.Group();
    g.position.set(x, 0.82, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.095, 0.44, 10), darkMat);
    thigh.position.y = -0.22;
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.105, 0.4, 10), trimGold);
    boot.position.y = -0.62;
    thigh.castShadow = true;
    boot.castShadow = true;
    g.add(thigh, boot);
    return g;
  };
  const leftLeg = makeLeg(-0.15);
  const rightLeg = makeLeg(0.15);
  root.add(leftLeg, rightLeg);

  // Arms + Detailed Traveler's Sword
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.38, 1.56, 0);
  const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.68, 8), skinMat);
  lMesh.position.y = -0.32;
  leftArm.add(lMesh);
  root.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.38, 1.56, 0);
  const rMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.68, 8), skinMat);
  rMesh.position.y = -0.32;
  rightArmPivot.add(rMesh);

  // Detailed Fantasy Broadsword (Pommel + Grip + Winged Crossguard + Tapered Metallic Blade + Anemo Edge)
  const sword = new THREE.Group();
  sword.position.set(0, -0.62, 0.15);
  sword.rotation.x = Math.PI * 0.43;
  const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), trimGold);
  pommel.position.y = -0.24;
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.26, 8), darkMat);
  grip.position.y = -0.1;
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.09), trimGold);
  const guardGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), anemoGlow);
  guardGem.position.set(0, 0, 0.05);
  const blade = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 1.48, 4),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.85, roughness: 0.15 })
  );
  blade.scale.set(1.0, 1.0, 0.28);
  blade.position.y = 0.78;
  sword.add(pommel, grip, guard, guardGem, blade);
  rightArmPivot.add(sword);
  root.add(rightArmPivot);

  // Layered Feathered Wind Glider ("Wings of First Flight")
  const gliderGroup = new THREE.Group();
  gliderGroup.position.set(0, 1.62, -0.34);
  gliderGroup.visible = false;
  const featherPrimary = new THREE.MeshStandardMaterial({
    color: 0x1d4ed8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.55,
    side: THREE.DoubleSide,
  });
  const featherTip = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x4be1c3,
    emissiveIntensity: 0.75,
    side: THREE.DoubleSide,
  });

  [-1, 1].forEach((side) => {
    const wing = new THREE.Group();
    for (let f = 0; f < 5; f++) {
      const len = 1.9 - f * 0.22;
      const feather = new THREE.Mesh(new THREE.ConeGeometry(0.22, len, 4), f % 2 === 0 ? featherPrimary : featherTip);
      feather.scale.set(1, 1, 0.18);
      feather.rotation.z = side * (-1.35 + f * 0.16);
      feather.position.set(side * (len * 0.48), 0.18 - f * 0.14, -0.1 - f * 0.04);
      wing.add(feather);
    }
    const spar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.07), trimGold);
    spar.position.set(side * 0.85, 0.35, -0.08);
    spar.rotation.z = side * 0.22;
    wing.add(spar);
    gliderGroup.add(wing);
  });
  root.add(gliderGroup);

  root.userData = { leftLeg, rightLeg, leftArm, rightArmPivot, cape: capeGroup, gliderGroup, chestDiamond };
  return root;
}

export function createDetailedPaimon(textures) {
  const group = new THREE.Group();
  const { toonMap, paimonCape, softGlow } = textures;

  const whiteMat = new THREE.MeshToonMaterial({ color: 0xfdfaf4, gradientMap: toonMap });
  const faceMat = new THREE.MeshToonMaterial({ map: createAnimeFaceTexture('#3b326b', true), gradientMap: toonMap });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.55,
    metalness: 0.7,
    roughness: 0.22,
  });
  const capeMat = new THREE.MeshStandardMaterial({
    map: paimonCape,
    emissive: 0x1e3a8a,
    emissiveIntensity: 0.4,
    side: THREE.DoubleSide,
  });

  // Chibi Tunic
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.62, 12), whiteMat);
  body.position.y = 0.34;
  const sash = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 8, 16), goldMat);
  sash.rotation.x = Math.PI / 2;
  sash.position.y = 0.42;

  // Chibi Head + Anime Face
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 18, 14), faceMat);
  head.position.y = 0.82;
  head.rotation.y = -Math.PI / 2;

  // Fluffy White Bob Hair
  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.278, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.64),
    whiteMat
  );
  hair.position.y = 0.85;
  [-0.22, 0.22].forEach((hx) => {
    const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.3, 6), whiteMat);
    tuft.position.set(hx, 0.72, 0.08);
    tuft.rotation.x = Math.PI;
    group.add(tuft);
  });

  // Floating Golden Crown Halo with top star crest
  const haloGroup = new THREE.Group();
  haloGroup.position.y = 1.24;
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.032, 8, 24), goldMat);
  halo.rotation.x = Math.PI / 2;
  const crownStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), goldMat);
  crownStar.position.set(0, 0.06, 0.21);
  haloGroup.add(halo, crownStar);

  // Starry Constellation Cape
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.78), capeMat);
  cape.position.set(0, 0.45, -0.24);
  cape.rotation.x = 0.34;

  // Soft fairy stardust glow sprite
  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: softGlow, color: 0xfff3c4, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending })
  );
  aura.scale.set(2.1, 2.1, 1);
  aura.position.y = 0.7;

  const light = new THREE.PointLight(0xfff1c2, 1.0, 6);
  light.position.y = 0.8;

  group.add(body, sash, head, hair, haloGroup, cape, aura, light);
  group.userData = { halo: haloGroup, cape, aura };
  return group;
}

export function createDetailedMondstadtTree(textures, variant = 0) {
  const { toonMap, bark } = textures;
  const group = new THREE.Group();

  const barkMat = new THREE.MeshToonMaterial({ map: bark, color: 0x9b765b, gradientMap: toonMap });
  const leafDark = new THREE.MeshToonMaterial({ color: variant % 2 === 0 ? 0x2f7d46 : 0x3b8a4e, gradientMap: toonMap });
  const leafMid = new THREE.MeshToonMaterial({ color: variant % 2 === 0 ? 0x4ca64e : 0x62b850, gradientMap: toonMap });
  const leafTop = new THREE.MeshToonMaterial({ color: 0x86cc52, gradientMap: toonMap });

  // Curved Organic Trunk + 2 Side Branches
  const trunk1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.46, 2.4, 8), barkMat);
  trunk1.position.y = 1.2;
  trunk1.rotation.z = 0.06;
  trunk1.castShadow = true;

  const trunk2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 8), barkMat);
  trunk2.position.set(-0.14, 3.2, 0.06);
  trunk2.rotation.z = -0.1;
  trunk2.castShadow = true;

  const branchL = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 1.6, 7), barkMat);
  branchL.position.set(-0.75, 3.2, 0.25);
  branchL.rotation.z = 0.82;
  const branchR = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.15, 1.5, 7), barkMat);
  branchR.position.set(0.7, 3.5, -0.2);
  branchR.rotation.z = -0.78;
  group.add(trunk1, trunk2, branchL, branchR);

  // Layered Painterly Ghibli/Mondstadt Canopy Blobs
  const clusters = [
    [0.0, 4.9, 0.0, 1.95, 1.45, leafMid],
    [-1.4, 4.1, 0.5, 1.45, 1.15, leafDark],
    [1.35, 4.2, -0.35, 1.4, 1.1, leafDark],
    [0.45, 4.4, 1.25, 1.3, 1.05, leafMid],
    [-0.5, 4.5, -1.2, 1.35, 1.05, leafDark],
    [0.1, 5.85, 0.15, 1.4, 1.0, leafTop],
    [-0.85, 5.2, 0.4, 1.05, 0.85, leafTop],
  ];
  clusters.forEach(([cx, cy, cz, rx, ry, mat]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.0, 2), mat);
    puff.scale.set(rx, ry, rx * 0.92);
    puff.position.set(cx, cy, cz);
    puff.castShadow = true;
    puff.receiveShadow = true;
    group.add(puff);
  });

  return group;
}

export function createDetailedStatueOfTheSeven(textures, pos, getTerrainHeight) {
  const { stone, toonMap, anemoGlow } = textures;
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({ map: stone, color: 0xe2dfd7, roughness: 0.72, metalness: 0.06 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xeac568, metalness: 0.72, roughness: 0.26 });
  const orbMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.12,
  });

  // Multi-tiered Lotus Dais
  const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.4, 0.65, 24), stoneMat);
  dais1.position.y = 0.32;
  dais1.receiveShadow = true;
  const dais2 = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 4.0, 0.7, 20), stoneMat);
  dais2.position.y = 0.95;
  dais2.receiveShadow = true;
  const goldStepRing = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.07, 8, 36), goldMat);
  goldStepRing.rotation.x = Math.PI / 2;
  goldStepRing.position.y = 1.32;

  // Carved Pedestal Column
  const pedPts = [
    new THREE.Vector2(1.9, 0.0),
    new THREE.Vector2(1.45, 0.6),
    new THREE.Vector2(1.25, 1.8),
    new THREE.Vector2(1.6, 2.3),
    new THREE.Vector2(1.3, 2.55),
  ];
  const pedestal = new THREE.Mesh(new THREE.LatheGeometry(pedPts, 16), stoneMat);
  pedestal.position.y = 1.25;
  pedestal.castShadow = true;

  // Sculpted Hooded Barbatos/Anemo Archon Figure
  const robePts = [
    new THREE.Vector2(1.25, 0.0),
    new THREE.Vector2(0.95, 1.4),
    new THREE.Vector2(0.72, 2.8),
    new THREE.Vector2(0.88, 3.3),
    new THREE.Vector2(0.45, 3.85),
    new THREE.Vector2(0.01, 4.0),
  ];
  const archonRobe = new THREE.Mesh(new THREE.LatheGeometry(robePts, 16), stoneMat);
  archonRobe.position.y = 3.7;
  archonRobe.castShadow = true;

  const hood = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), stoneMat);
  hood.scale.set(0.95, 1.15, 1.05);
  hood.position.set(0, 7.6, 0.06);

  // Sweeping Multi-Feather Carved Stone Archon Wings
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 5; i++) {
      const feather = new THREE.Mesh(new THREE.BoxGeometry(2.6 - i * 0.25, 0.42, 0.2), stoneMat);
      feather.position.set(side * (1.75 - i * 0.14), 6.9 - i * 0.48, -0.55 - i * 0.08);
      feather.rotation.z = side * (0.42 - i * 0.16);
      feather.rotation.y = side * -0.22;
      feather.castShadow = true;
      group.add(feather);
    }
  });

  // Levitating Anemo Orb + Glowing Sprite Halo
  const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 1), orbMat);
  orb.position.set(0, 5.9, 1.05);
  const orbSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: anemoGlow, color: 0xfbbf24, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending })
  );
  orbSprite.scale.set(3.4, 3.4, 1);
  orb.add(orbSprite);

  // Counter-rotating Golden Armillary Rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.85, 0.08, 10, 40), goldMat);
  ring1.rotation.x = Math.PI / 2;
  ring1.position.y = 4.2;
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.065, 10, 36), goldMat);
  ring2.rotation.x = Math.PI * 0.35;
  ring2.position.y = 5.4;

  // Volumetric Skyward Beacon
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xfbbf24,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.35, 52, 16, 1, true), beamMat);
  beam.position.y = 29;

  const glowLight = new THREE.PointLight(0xfbbf24, 2.8, 28);
  glowLight.position.set(0, 6.2, 1.4);

  group.add(dais1, dais2, goldStepRing, pedestal, archonRobe, hood, orb, ring1, ring2, beam, glowLight);

  const groundY = getTerrainHeight(pos.x, pos.z);
  group.position.set(pos.x, groundY - 0.12, pos.z);
  group.userData = { orb, orbMat, orbSprite, beam, beamMat, ring: ring1, ring2, glowLight };
  return group;
}

export function createDetailedSlime(x, z, element, getTerrainHeight, textures) {
  const isAnemo = element === 'anemo';
  const baseColor = isAnemo ? 0x3ee0c0 : 0x38bdf8;
  const group = new THREE.Group();

  // Translucent glossy outer jelly + bright inner elemental core
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: baseColor,
    emissive: baseColor,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.86,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.76, 20, 16), bodyMat);
  body.scale.set(1.12, 0.82, 1.12);
  body.position.y = 0.62;
  body.castShadow = true;

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 12, 10),
    new THREE.MeshBasicMaterial({ color: isAnemo ? 0xd1fae5 : 0xe0f2fe })
  );
  core.position.y = 0.62;

  // Expressive glowing golden anime slime eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  [-0.25, 0.25].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 8), eyeMat);
    eye.scale.set(1.15, 0.9, 0.6);
    eye.position.set(ex, 0.68, 0.72);
    const pup = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), pupilMat);
    pup.position.set(ex, 0.68, 0.78);
    group.add(eye, pup);
  });

  // Cute fluttering Anemo leaf wings or Hydro water antenna
  if (isAnemo) {
    const wingMat = new THREE.MeshBasicMaterial({ color: 0xecfdf5, side: THREE.DoubleSide });
    [-1, 1].forEach((side) => {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 4), wingMat);
      wing.position.set(side * 0.88, 0.84, 0);
      wing.rotation.z = side * -1.1;
      group.add(wing);
    });
  } else {
    const horn = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.05, 8, 16),
      new THREE.MeshBasicMaterial({ color: 0xbae6fd })
    );
    horn.position.set(0, 1.32, 0);
    group.add(horn);
  }

  group.add(body, core);

  const groundY = getTerrainHeight(x, z);
  group.position.set(x, groundY, z);
  group.userData = {
    hp: 320,
    maxHp: 320,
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

export function createDetailedAnemoculus(x, z, extraY, getTerrainHeight, textures) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0x4be1c3,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.5,
    roughness: 0.1,
  });

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mat);
  // 4-point wind-star crest
  const wingGeo = new THREE.ConeGeometry(0.14, 0.68, 4);
  for (let i = 0; i < 4; i++) {
    const w = new THREE.Mesh(wingGeo, mat);
    const a = (i / 4) * Math.PI * 2;
    w.position.set(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0);
    w.rotation.z = a - Math.PI / 2;
    core.add(w);
  }

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.9, 0.045, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xccfbf1 })
  );
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: textures.anemoGlow, color: 0x4be1c3, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending })
  );
  glow.scale.set(2.8, 2.8, 1);

  const light = new THREE.PointLight(0x4be1c3, 1.6, 10);
  group.add(core, ring, glow, light);

  const baseY = getTerrainHeight(x, z) + extraY;
  group.position.set(x, baseY, z);
  group.userData = { baseY, collected: false, core, ring };
  return group;
}

export function createDetailedChest(x, z, getTerrainHeight, textures) {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ map: textures.bark, color: 0x9a5b28, roughness: 0.72 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf4c95d, metalness: 0.78, roughness: 0.25 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.72, 0.96), woodMat);
  base.position.y = 0.36;
  base.castShadow = true;

  // Gold straps
  [-0.52, 0.52].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.76, 1.0), goldMat);
    strap.position.set(sx, 0.36, 0);
    group.add(strap);
  });

  // Vaulted curved lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.72, -0.48);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 1.48, 12, 1, false, 0, Math.PI), woodMat);
  lid.rotation.z = Math.PI / 2;
  lid.position.set(0, 0, 0.48);
  const clasp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, 0.14), goldMat);
  clasp.position.set(0, 0.02, 0.98);
  lidPivot.add(lid, clasp);

  const aura = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: textures.softGlow, color: 0xfde047, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending })
  );
  aura.scale.set(2.4, 2.4, 1);
  aura.position.y = 0.85;

  const glow = new THREE.PointLight(0xfde047, 1.4, 7);
  glow.position.set(0, 1.1, 0);

  group.add(base, lidPivot, aura, glow);
  const y = getTerrainHeight(x, z);
  group.position.set(x, y, z);
  group.userData = { lidPivot, glow, aura, opened: false };
  return group;
}

export function buildDetailedCelestiaScene(scene, textures) {
  const { marble, marbleCol, doorRelief, softGlow, cloudPuff } = textures;
  const refs = {
    sky: createGenshinSkyDome('celestia'),
    leftDoor: null,
    rightDoor: null,
    haloRing: null,
    clouds: [],
    motes: null,
  };
  scene.add(refs.sky);

  const hemi = new THREE.HemisphereLight(0xf0f8ff, 0xffe2b5, 1.25);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff3d1, 1.9);
  sun.position.set(16, 32, -55);
  scene.add(sun);

  const marbleMat = new THREE.MeshStandardMaterial({ map: marble, color: 0xffffff, roughness: 0.36, metalness: 0.08 });
  const colMat = new THREE.MeshStandardMaterial({ map: marbleCol, color: 0xfaf7f0, roughness: 0.38, metalness: 0.08 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xebc566, roughness: 0.24, metalness: 0.78 });

  // Grand Stepped Celestial Causeway
  const deck = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.5, 76), marbleMat);
  deck.position.set(0, -0.75, -22);
  const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.25, 76), goldMat);
  trimL.position.set(-5.5, 0.08, -22);
  const trimR = trimL.clone();
  trimR.position.x = 5.5;
  const centerRunway = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.06, 74), goldMat);
  centerRunway.position.set(0, 0.03, -22);
  scene.add(deck, trimL, trimR, centerRunway);

  // Fluted Corinthian Columns + Floating Golden Braziers
  for (let i = 0; i < 9; i++) {
    const z = 9 - i * 7.4;
    [-4.8, 4.8].forEach((x) => {
      const col = new THREE.Group();
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.9, 1.7), colMat);
      plinth.position.y = 0.45;
      const baseTorus = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.14, 8, 18), goldMat);
      baseTorus.rotation.x = Math.PI / 2;
      baseTorus.position.y = 0.95;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 7.6, 12), colMat);
      shaft.position.y = 4.8;
      const neck = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.11, 8, 18), goldMat);
      neck.rotation.x = Math.PI / 2;
      neck.position.y = 8.5;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 1.75), colMat);
      cap.position.y = 8.95;

      // Floating glowing diamond lantern atop every second pillar
      if (i % 2 === 0) {
        const orb = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.32, 0),
          new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
        );
        orb.position.y = 10.1;
        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({ map: softGlow, color: 0xffe49e, transparent: true, opacity: 0.72, blending: THREE.AdditiveBlending })
        );
        glow.scale.set(2.4, 2.4, 1);
        orb.add(glow);
        col.add(orb);
      }

      col.add(plinth, baseTorus, shaft, neck, cap);
      col.position.set(x, 0, z);
      scene.add(col);
    });
  }

  // Monumental Celestial Gate at z = -54
  const gate = new THREE.Group();
  gate.position.set(0, 0, -54);

  const lPillar = new THREE.Mesh(new THREE.BoxGeometry(3.2, 18.2, 3.6), colMat);
  lPillar.position.set(-5.9, 9.1, 0);
  const rPillar = lPillar.clone();
  rPillar.position.x = 5.9;
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(17.5, 3.0, 4.0), colMat);
  lintel.position.set(0, 18.8, 0);
  const lintelGold = new THREE.Mesh(new THREE.BoxGeometry(17.9, 0.45, 4.2), goldMat);
  lintelGold.position.set(0, 17.3, 0);

  // Spinning Celestial Triad Halo above Gate
  const haloRing = new THREE.Group();
  haloRing.position.set(0, 23.2, 0);
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.14, 10, 36), goldMat);
  const innerGem = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), new THREE.MeshBasicMaterial({ color: 0xfff5d6 }));
  haloRing.add(outerRing, innerGem);
  refs.haloRing = haloRing;

  // Embossed Hinged Celestial Doors
  const doorMat = new THREE.MeshStandardMaterial({ map: doorRelief, roughness: 0.35, metalness: 0.25 });
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-4.3, 0, 0);
  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.28, 17.2, 0.9), doorMat);
  leftLeaf.position.set(2.14, 8.6, 0);
  leftDoorPivot.add(leftLeaf);

  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(4.3, 0, 0);
  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(4.28, 17.2, 0.9), doorMat);
  rightLeaf.position.set(-2.14, 8.6, 0);
  rightDoorPivot.add(rightLeaf);

  // Radiant Portal & Volumetric God-Ray Light Shafts
  const portalGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(9.2, 17.4),
    new THREE.MeshBasicMaterial({ color: 0xfff9e2 })
  );
  portalGlow.position.set(0, 8.6, -0.75);

  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xffe8a3,
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const godRay = new THREE.Mesh(new THREE.ConeGeometry(16, 42, 20, 1, true), rayMat);
  godRay.rotation.x = Math.PI / 2;
  godRay.position.set(0, 9.2, 18);

  gate.add(lPillar, rPillar, lintel, lintelGold, haloRing, leftDoorPivot, rightDoorPivot, portalGlow, godRay);
  scene.add(gate);
  refs.leftDoor = leftDoorPivot;
  refs.rightDoor = rightDoorPivot;

  // Painterly Volumetric Cloud Sea (soft glowing cloud sprites + warm golden tint)
  for (let i = 0; i < 64; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const spMat = new THREE.SpriteMaterial({
      map: cloudPuff,
      color: i % 3 === 0 ? 0xfff5e4 : 0xffffff,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(spMat);
    const scale = 18 + (i % 6) * 6;
    sprite.scale.set(scale * 1.45, scale * 0.72, 1);
    sprite.position.set(
      side * (11 + ((i * 19) % 68)),
      -4.5 - ((i * 3) % 7),
      18 - ((i * 11) % 98)
    );
    sprite.userData.speed = 0.5 + (i % 4) * 0.25;
    scene.add(sprite);
    refs.clouds.push(sprite);
  }

  // Shimmering Golden Dust Motes using soft radial glow sprite
  const moteCount = 320;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 52;
    motePos[i * 3 + 1] = Math.random() * 26;
    motePos[i * 3 + 2] = 18 - Math.random() * 82;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    map: softGlow,
    color: 0xffeaa7,
    size: 0.9,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  refs.motes = new THREE.Points(moteGeo, moteMat);
  scene.add(refs.motes);

  return refs;
}
