// The 3D part of the brand intro (0–6 s): a glass cube drops onto a reflective floor, its ripple
// lifts a swarm of glass and brushed-metal cubes into an orbiting spiral, the cubes snap into the
// logo, a light sweep crosses it, and it folds away like paper as the camera pulls back.
//
// Everything is a pure function of time, so `render(t)` can show any moment of the intro.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { BokehPass } from "three/examples/jsm/postprocessing/BokehPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { FullScreenQuad, Pass } from "three/examples/jsm/postprocessing/Pass.js";
import { ease, lerp, progress, seededRandom, track } from "./motion";
import { TIMELINE as T } from "./timeline";

export type IntroSceneOptions = {
  canvas: HTMLCanvasElement;
  logoText: string;
  /** CSS font-family list the logo is set in (it must already be loaded). */
  logoFont: string;
  logoColor: string;
  colors: { background: string; primary: string; secondary: string };
};

export type IntroScene = {
  /** Times (s) at which cubes rise out of the floor, for the glass-tap sounds. */
  emergeTimes: number[];
  /** Compiles shaders and draws the first frame, so playback starts without a hitch. */
  warmup(): Promise<void>;
  render(t: number, dt: number): void;
  resize(): void;
  dispose(): void;
};

// World layout. The floor is the plane y = 0.
const LOGO_Y = 0.95; // height of the logo's centre
const LOGO_HEIGHT = 1.35; // world height of the logo's glyphs
const LOGO_MAX_WIDTH = 3.4;
const LOGO_ROWS = 12; // rows of cubes the logo is built from
const MAX_CUBES = 180;
const HERO_SIZE = 0.3;
const SWARM_SIZE = 0.2;
const RIPPLE_SPEED = 3.2; // world units per second
const ORBIT_SPEED = 0.9; // radians per second
const FOLD_STRIPS = 3; // paper panels on each side of the logo's centre line
const FOV = 35;

type Cube = {
  kind: number; // 0 glass, 1 metal in the primary colour, 2 metal in the secondary colour
  slot: number; // instance index in its mesh
  start: THREE.Vector3; // where it rises from
  arrive: number; // when the ripple reaches it
  angle: number; // spiral slot
  radius: number;
  height: number;
  axis: THREE.Vector3; // tumble
  spin: number;
  q0: THREE.Quaternion;
  bob: number;
  target: THREE.Vector3; // place in the logo
  snapStart: number;
};

type Fold = {
  root: THREE.Group;
  hinges: THREE.Group[];
  turns: number[]; // each hinge's rotation, in multiples of the fold angle
  facing: number[]; // which way each panel ends up facing (+1 toward the key light)
  shades: { value: number }[];
  opacity: { value: number };
  materials: THREE.ShaderMaterial[];
};

export function createIntroScene(opts: IntroSceneOptions): IntroScene {
  const { canvas } = opts;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = THREE.NeutralToneMapping;

  const background = new THREE.Color(opts.colors.background);
  const primary = new THREE.Color(opts.colors.primary);
  const secondary = new THREE.Color(opts.colors.secondary);
  const white = new THREE.Color(0xffffff);

  const scene = new THREE.Scene();
  scene.background = background;
  scene.fog = new THREE.Fog(background, 9, 24);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  scene.environment = envMap;
  scene.environmentIntensity = 0.85;

  const camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.1, 60);

  // ---------- Lights ----------

  const key = new THREE.SpotLight(0xdde4ff, 160, 30, 0.62, 1, 2);
  key.position.set(1.6, 7.5, 3.5);
  const rimA = new THREE.PointLight(primary, 30, 20, 2);
  rimA.position.set(-3.5, 2.6, -2.5);
  const rimB = new THREE.PointLight(secondary, 30, 20, 2);
  rimB.position.set(3.5, 1.8, -3);
  scene.add(key, key.target, rimA, rimB);

  // ---------- Floor, ripple and contact shadow ----------

  // Semi-transparent, so the mirrored scene underneath shows through as a soft reflection.
  const floorMat = new THREE.MeshStandardMaterial({
    // A shade lighter than the background (mixed in sRGB, so it stays navy rather than turning grey).
    color: background.clone().convertLinearToSRGB().lerp(white, 0.035).convertSRGBToLinear(),
    // Unlit areas match the background, so the floor melts into it instead of darkening the horizon.
    emissive: background,
    roughness: 0.4,
    metalness: 0,
    envMapIntensity: 0.1,
    transparent: true,
    opacity: 0.8,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), floorMat);
  floor.rotation.x = -Math.PI / 2;

  const rings = [
    { start: T.impact, speed: 1.4, life: 0.8, strength: 0.45 },
    { start: T.land, speed: RIPPLE_SPEED, life: 2.3, strength: 1 },
    { start: T.land + 0.16, speed: RIPPLE_SPEED * 0.9, life: 2.1, strength: 0.55 },
    { start: T.land + 0.34, speed: RIPPLE_SPEED * 0.8, life: 1.9, strength: 0.3 },
  ];
  const rippleMat = new THREE.ShaderMaterial({
    uniforms: {
      uRings: { value: rings.map(() => new THREE.Vector4()) },
      uColor: { value: primary.clone().lerp(white, 0.7) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vPos;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vPos = world.xz;
        gl_Position = projectionMatrix * viewMatrix * world;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec4 uRings[4];
      uniform vec3 uColor;
      varying vec2 vPos;
      void main() {
        float d = length(vPos);
        float a = 0.0;
        for (int i = 0; i < 4; i++) {
          float x = (d - uRings[i].x) / uRings[i].z;
          a += uRings[i].y * exp(-x * x);
        }
        a *= 1.0 - smoothstep(3.0, 7.5, d);
        gl_FragColor = vec4(uColor, clamp(a, 0.0, 1.0));
      }`,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const ripple = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), rippleMat);
  ripple.rotation.x = -Math.PI / 2;
  ripple.position.y = 0.003;
  ripple.renderOrder = 1;

  const shadowTex = radialTexture();
  const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, color: 0x000000, transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  shadow.renderOrder = 1;

  scene.add(floor, ripple, shadow);

  // ---------- Logo ----------

  const logo = rasterizeLogo(opts.logoText, opts.logoFont, opts.logoColor);
  const logoTex = new THREE.CanvasTexture(logo.canvas);
  logoTex.colorSpace = THREE.SRGBColorSpace;
  logoTex.premultiplyAlpha = true;
  logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const sweep = { value: -1 };
  const flash = { value: 0 };
  const logoCenter = new THREE.Vector3(0, LOGO_Y, 0);

  // The logo is cut into vertical paper panels hinged to each other, so it can fold like an accordion.
  function buildFold(): Fold {
    const root = new THREE.Group();
    root.position.copy(logoCenter);
    const stripW = logo.width / (2 * FOLD_STRIPS);
    const fold: Fold = { root, hinges: [], turns: [], facing: [], shades: [], opacity: { value: 0 }, materials: [] };

    for (const side of [1, -1]) {
      let parent: THREE.Object3D = root;
      let facing = 0;
      for (let k = 0; k < FOLD_STRIPS; k++) {
        const hinge = new THREE.Group();
        hinge.position.x = k === 0 ? 0 : side * stripW;
        parent.add(hinge);

        const geo = new THREE.PlaneGeometry(stripW, logo.height);
        geo.translate((side * stripW) / 2, 0, 0);
        const uLeft = 0.5 + (side > 0 ? k : -(k + 1)) / (2 * FOLD_STRIPS);
        const uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) uv.setX(i, uLeft + uv.getX(i) / (2 * FOLD_STRIPS));

        const shade = { value: 1 };
        const mat = new THREE.ShaderMaterial({
          uniforms: { uMap: { value: logoTex }, uSweep: sweep, uFlash: flash, uOpacity: fold.opacity, uShade: shade },
          vertexShader: /* glsl */ `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`,
          fragmentShader: /* glsl */ `
            uniform sampler2D uMap;
            uniform float uSweep, uFlash, uOpacity, uShade;
            varying vec2 vUv;
            void main() {
              vec4 tex = texture2D(uMap, vUv); // premultiplied
              float band = (vUv.x * 0.8 + vUv.y * 0.35 - uSweep) / 0.07;
              vec3 col = tex.rgb * uShade + tex.a * (0.9 * exp(-band * band) + uFlash);
              gl_FragColor = vec4(col, tex.a) * uOpacity;
            }`,
          transparent: true,
          premultipliedAlpha: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const panel = new THREE.Mesh(geo, mat);
        panel.renderOrder = 2;
        hinge.add(panel);

        // Alternate the creases (+1, -2, +2, …) so the panels zig-zag into a stack.
        const turn = side * (k === 0 ? 1 : k % 2 ? -2 : 2);
        facing += turn;
        fold.hinges.push(hinge);
        fold.turns.push(turn);
        fold.facing.push(Math.sign(facing));
        fold.shades.push(shade);
        fold.materials.push(mat);
        parent = hinge;
      }
    }
    return fold;
  }

  // ---------- Cubes ----------

  const cubeGeo = new RoundedBoxGeometry(1, 1, 1, 3, 0.09);
  const brushed = brushedTexture();
  // Mostly transmissive with a little diffuse body, so the glass still reads against the dark background.
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeef0ff,
    metalness: 0,
    roughness: 0.1,
    transmission: 0.9,
    thickness: 0.8,
    ior: 1.5,
    attenuationColor: primary.clone().lerp(white, 0.75),
    attenuationDistance: 1.2,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    iridescence: 0.3,
    envMapIntensity: 1.6,
  });
  const metal = (color: THREE.Color) =>
    new THREE.MeshPhysicalMaterial({
      color,
      metalness: 1,
      roughness: 0.48,
      roughnessMap: brushed,
      bumpMap: brushed,
      bumpScale: 0.35,
      clearcoat: 0.4,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.25,
    });
  const cubeMats = [glassMat, metal(primary), metal(secondary)];
  // A material's own envMapIntensity only applies when it has its own envMap
  // (otherwise three uses scene.environmentIntensity for every material).
  for (const mat of [floorMat, ...cubeMats]) mat.envMap = envMap;

  const rand = seededRandom(11);
  const heroRest = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), 0.6);
  const cubes: Cube[] = logo.voxels.map((_, i) => {
    const hero = i === 0;
    const angle = rand() * Math.PI * 2;
    const r = 1.8 + 2.6 * Math.sqrt(rand());
    const u = (angle + (i % 2) * Math.PI * 2) / (Math.PI * 4); // position along a two-turn spiral
    const axis = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize();
    const pick = rand();
    return {
      kind: hero || pick < 0.5 ? 0 : pick < 0.75 ? 1 : 2,
      slot: 0,
      start: hero
        ? new THREE.Vector3(0, HERO_SIZE / 2, 0)
        : new THREE.Vector3(Math.cos(angle) * r, -SWARM_SIZE * 0.6, Math.sin(angle) * r),
      arrive: hero ? T.lift : T.land + r / RIPPLE_SPEED,
      angle,
      radius: 2.0 - 0.9 * u + (rand() - 0.5) * 0.5,
      height: 0.5 + 2.2 * u + (rand() - 0.5) * 0.35,
      axis,
      spin: 1.2 + rand() * 1.8,
      q0: hero
        ? heroRest.clone()
        : new THREE.Quaternion().setFromEuler(new THREE.Euler(rand() * 6.3, rand() * 6.3, rand() * 6.3)),
      bob: rand() * Math.PI * 2,
      target: new THREE.Vector3(),
      snapStart: T.snap,
    };
  });

  const counts = [0, 0, 0];
  for (const c of cubes) c.slot = counts[c.kind]++;
  const cubeMeshes = cubeMats.map((mat, k) => {
    const mesh = new THREE.InstancedMesh(cubeGeo, mat, Math.max(1, counts[k]));
    mesh.count = counts[k];
    mesh.frustumCulled = false;
    mesh.renderOrder = 2;
    return mesh;
  });

  const orbit = (t: number) => {
    const x = t - T.lift;
    const ramp = 0.8; // seconds to reach full orbit speed
    return ORBIT_SPEED * (x <= 0 ? 0 : x < ramp ? (x * x) / (2 * ramp) : x - ramp / 2);
  };
  const swarmPos = (c: Cube, t: number, out: THREE.Vector3) => {
    const a = c.angle + orbit(t);
    return out.set(Math.cos(a) * c.radius, c.height + 0.07 * Math.sin(1.6 * t + c.bob), Math.sin(a) * c.radius);
  };

  // Each cube flies to the nearest free spot in the logo (as seen from the front), so paths stay short.
  {
    const from = cubes.map((c) => swarmPos(c, T.snap, new THREE.Vector3()));
    const free = logo.voxels.map((v) => v);
    const order = cubes.map((_, i) => i).sort(() => rand() - 0.5);
    const dist: number[] = [];
    for (const i of order) {
      let best = 0;
      let bestD = Infinity;
      free.forEach((v, j) => {
        const d = (v.x - from[i].x) ** 2 + (v.y - from[i].y) ** 2;
        if (d < bestD) [best, bestD] = [j, d];
      });
      cubes[i].target.copy(free[best]);
      free.splice(best, 1);
      dist[i] = from[i].distanceTo(cubes[i].target);
    }
    // Far cubes leave a little earlier, so they all land together.
    const maxD = Math.max(...dist, 1e-3);
    cubes.forEach((c, i) => (c.snapStart = T.snap + 0.15 * (1 - dist[i] / maxD)));
  }

  const emergeTimes = cubes
    .slice(1)
    .map((c) => c.arrive)
    .sort((a, b) => a - b)
    .filter((_, i, all) => i % Math.max(1, Math.floor(all.length / 7)) === 0)
    .slice(0, 7);

  // ---------- Reflection: the whole scene mirrored below the floor ----------

  const mirror = new THREE.Group();
  mirror.scale.y = -1;
  for (const [k, mesh] of cubeMeshes.entries()) {
    const reflection = new THREE.InstancedMesh(cubeGeo, cubeMats[k], Math.max(1, counts[k]));
    reflection.instanceMatrix = mesh.instanceMatrix; // same instances, drawn upside down
    reflection.count = counts[k];
    reflection.frustumCulled = false;
    reflection.renderOrder = -1;
    mirror.add(reflection);
  }
  const fold = buildFold();
  const foldReflection = buildFold();
  foldReflection.root.traverse((o) => (o.renderOrder = -1));
  mirror.add(foldReflection.root);
  scene.add(mirror, fold.root, ...cubeMeshes);

  // ---------- Camera path ----------

  const camAz = track([[0, -1.8], [1.0, -1.9], [1.75, -1.95], [T.snap, -0.15], [T.pop, 0], [T.sceneEnd, 0.04]]);
  const camDist = track([[0, 4.2], [1.0, 4.5], [1.75, 7.4], [T.snap, 5.9], [T.pop, 5.25], [T.fold[0], 4.95], [6.15, 9.5]]);
  const camY = track([[0, 0.95], [1.0, 1.05], [1.75, 2.7], [T.snap, 1.9], [T.pop, LOGO_Y + 0.18], [T.fold[0], LOGO_Y + 0.15], [6.15, LOGO_Y + 1.3]]);
  const aimY = track([[0, 0.3], [1.0, 0.3], [1.75, 1.25], [T.snap, 1.3], [T.pop, LOGO_Y], [T.fold[0], LOGO_Y], [6.15, LOGO_Y + 1.8]]);
  // Depth of field: shallow while the cubes orbit, gentler once the logo is on screen.
  const aperture = track([[0, 0.0025], [1.4, 0.003], [2.0, 0.0055], [T.snap, 0.0055], [T.pop, 0.0012], [T.fold[0], 0.0012], [6.0, 0.003]]);
  // Motion blur: how much of the previous frame (at 60 fps) is blended into the next.
  const blur = track([[0, 0.3], [0.5, 0.45], [0.75, 0.25], [T.lift, 0.25], [2.5, 0.4], [3.85, 0.5], [4.15, 0.12], [T.fold[0], 0.12], [5.9, 0.42], [T.sceneEnd, 0]]);
  let fit = 1; // extra distance on narrow (portrait) screens, so the logo still fits

  // ---------- Post-processing ----------

  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 })
  );
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new DepthOfFieldPass(scene, camera, { focus: 5, aperture: 0.003, maxblur: 0.012 });
  composer.addPass(bokeh);
  const blend = new FrameBlendPass();
  composer.addPass(blend);
  composer.addPass(new OutputPass());

  // ---------- Per-frame update ----------

  const pos = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  const tmpQ = new THREE.Quaternion();
  const matrix = new THREE.Matrix4();
  const identity = new THREE.Quaternion();
  const tiltAxis = new THREE.Vector3(1, 0, 0.4).normalize();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const aim = new THREE.Vector3();
  const heroPos = new THREE.Vector3();

  const popScale = (t: number) => {
    if (t < T.pop) return 1;
    const x = t - T.pop;
    return 1 + 0.075 * Math.exp(-x * 7) * Math.sin(x * 22);
  };

  // The first cube: drops in, bounces once, settles.
  function heroDrop(t: number) {
    const rest = HERO_SIZE / 2;
    let y = rest;
    let tilt = 0;
    let wobble = 0;
    let squash = 0;
    if (t < T.impact) {
      const u = t / T.impact;
      y = lerp(2.3, rest, u * u);
      tilt = 0.75 * (1 - u);
    } else if (t < T.land) {
      const u = (t - T.impact) / (T.land - T.impact);
      y = rest + 0.42 * 4 * u * (1 - u);
      wobble = 0.16 * Math.sin(Math.PI * u);
      squash = 0.22 * Math.exp(-(t - T.impact) * 28);
    } else {
      squash = 0.1 * Math.exp(-(t - T.land) * 28);
    }
    pos.set(0, y - rest * squash, 0);
    quat.copy(heroRest).multiply(tmpQ.setFromAxisAngle(tiltAxis, tilt)).multiply(tmpQ.setFromAxisAngle(zAxis, wobble));
    scl.set(HERO_SIZE * (1 + squash * 0.5), HERO_SIZE * (1 - squash), HERO_SIZE * (1 + squash * 0.5));
  }

  function updateCubes(t: number) {
    const pop = popScale(t);
    // Once the logo has formed, the cubes shrink and sink behind it.
    const vanish = progress(t, T.pop, T.pop + 0.12);

    for (const c of cubes) {
      const hero = c === cubes[0];
      if (hero && t < T.lift) {
        heroDrop(t);
      } else if (t < c.arrive) {
        pos.copy(c.start);
        quat.identity();
        scl.setScalar(0);
      } else {
        const lift = ease.outCubic(progress(t, c.arrive, c.arrive + 0.85));
        pos.lerpVectors(c.start, swarmPos(c, t, tmpV), lift);
        quat.copy(c.q0).multiply(tmpQ.setFromAxisAngle(c.axis, c.spin * (t - c.arrive)));
        let size: number;
        if (hero) {
          quat.slerpQuaternions(heroRest, quat, lift);
          size = lerp(HERO_SIZE, SWARM_SIZE, lift);
        } else {
          size = SWARM_SIZE * Math.max(0, ease.outBack(progress(t, c.arrive, c.arrive + 0.5)));
        }
        if (t > c.snapStart) {
          const k = ease.inOutCubic(progress(t, c.snapStart, T.pop));
          tmpV.copy(c.target).sub(logoCenter).multiplyScalar(pop).add(logoCenter);
          pos.lerp(tmpV, k);
          quat.slerp(identity, k);
          size = lerp(size, logo.pitch * 0.96 * pop, k);
          pos.z -= logo.pitch * 1.5 * vanish;
        }
        scl.setScalar(size * (1 - vanish));
      }
      if (hero) heroPos.copy(pos);
      matrix.compose(pos, quat, scl);
      cubeMeshes[c.kind].setMatrixAt(c.slot, matrix);
    }

    const visible = t < T.pop + 0.14;
    for (const mesh of cubeMeshes) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.visible = visible;
    }
    mirror.children.forEach((child) => {
      if (child instanceof THREE.InstancedMesh) child.visible = visible;
    });
  }

  function updateFold(f: Fold, t: number, opacity: number) {
    const angle = 1.48 * ease.inOutCubic(progress(t, T.fold[0], T.fold[1] - 0.08));
    const sin = Math.sin(angle);
    f.hinges.forEach((h, i) => (h.rotation.y = f.turns[i] * angle));
    f.shades.forEach((s, i) => (s.value = f.facing[i] > 0 ? 1 - 0.12 * sin : 1 - 0.55 * sin));
    const k = ease.inOutCubic(progress(t, T.fold[0], T.fold[1]));
    f.root.scale.setScalar(popScale(t) * lerp(1, 0.72, k));
    f.root.position.set(0, LOGO_Y + 0.3 * k, -0.6 * k);
    f.opacity.value = opacity;
    f.root.visible = opacity > 0.001;
  }

  function update(t: number) {
    // Camera
    const dist = camDist(t) * fit;
    const az = camAz(t);
    aim.set(0, aimY(t), 0);
    camera.position.set(Math.sin(az) * dist, camY(t), Math.cos(az) * dist);
    camera.lookAt(aim);
    bokeh.materialBokeh.uniforms.focus.value = camera.position.distanceTo(aim);
    bokeh.materialBokeh.uniforms.aperture.value = aperture(t);

    // Floor fades out as the camera pulls back to a plain background.
    const floorFade = 1 - ease.inOutSine(progress(t, T.fold[0] - 0.05, T.fold[1]));
    floorMat.opacity = 0.8 * floorFade;
    floor.visible = floorFade > 0;

    // Ripple rings: x = radius, y = strength, z = width
    rings.forEach((r, i) => {
      const x = t - r.start;
      const u = x / r.life;
      const v = rippleMat.uniforms.uRings.value[i] as THREE.Vector4;
      if (x < 0 || u > 1) v.set(0, 0, 1, 0);
      else v.set(r.speed * x, r.strength * (1 - u) ** 1.6 * Math.min(1, x * 12), 0.04 + 0.16 * u, 0);
    });
    ripple.visible = t > T.impact && t < T.land + 2.6;

    updateCubes(t);

    // Contact shadow under the first cube while it is near the floor.
    const height = Math.max(0, heroPos.y - HERO_SIZE / 2);
    shadow.position.set(heroPos.x, 0.002, heroPos.z);
    shadow.scale.setScalar(HERO_SIZE * 2.2 * (1 + height * 0.6));
    shadowMat.opacity = 0.55 * Math.max(0, 1 - height / 1.6) * (1 - progress(t, T.lift, T.lift + 0.5));
    shadow.visible = shadowMat.opacity > 0.001;

    // Logo: fades in at the pop, flash + light sweep, then folds away.
    const logoOpacity = progress(t, T.pop - 0.02, T.pop + 0.1) * (1 - progress(t, T.fold[1] - 0.2, T.fold[1]));
    flash.value = t < T.pop ? 0 : 0.55 * (1 - ease.outCubic(progress(t, T.pop, T.pop + 0.35)));
    sweep.value = lerp(-0.4, 1.45, ease.inOutSine(progress(t, T.sweep[0], T.sweep[1])));
    updateFold(fold, t, logoOpacity);
    updateFold(foldReflection, t, logoOpacity * floorFade);
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    // On narrow screens, widen the lens a little and step back a little, so the logo keeps its margins.
    const narrow = Math.sqrt(Math.min(1, w / h / 1.5));
    camera.fov = (2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(FOV / 2)) / narrow) * 180) / Math.PI;
    fit = 1 / narrow;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();
  update(0);

  let quality = pixelRatio;
  let frames = 0;
  let slowFrames = 0;

  return {
    emergeTimes,
    async warmup() {
      fold.root.visible = foldReflection.root.visible = true;
      try {
        await renderer.compileAsync(scene, camera);
      } catch {
        /* compiles on first render instead */
      }
      update(0);
      composer.render(0);
    },
    render(t, dt) {
      update(t);
      blend.amount = Math.pow(blur(t), Math.max(dt, 1 / 240) * 60);
      composer.render(dt);

      // On slow GPUs, render fewer pixels rather than drop frames.
      frames++;
      if (dt > 1 / 40) slowFrames++;
      if (frames === 30) {
        if (slowFrames > 15 && quality > 0.75) {
          quality = Math.max(0.75, quality - 0.5);
          renderer.setPixelRatio(quality);
          composer.setPixelRatio(quality);
          resize();
        }
        frames = slowFrames = 0;
      }
    },
    resize,
    dispose() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        }
      });
      [logoTex, shadowTex, brushed, envMap].forEach((tex) => tex.dispose());
      pmrem.dispose();
      composer.passes.forEach((p) => p.dispose());
      composer.dispose();
      renderer.dispose();
    },
  };
}

// ---------- Helpers ----------

/** Draws the logo text onto a canvas and samples it into a grid of cube positions. */
function rasterizeLogo(text: string, font: string, color: string) {
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.font = `400 100px ${font}`;
  const p = probe.measureText(text);
  const probeH = Math.max(1, p.actualBoundingBoxAscent + p.actualBoundingBoxDescent);
  const probeW = Math.max(1, p.actualBoundingBoxLeft + p.actualBoundingBoxRight);
  // Glyphs about 600px tall, but never wider than a texture can be.
  const size = 100 * Math.min(600 / probeH, 3800 / probeW);
  probe.font = `400 ${size}px ${font}`;
  const m = probe.measureText(text);
  const boxW = Math.max(1, m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
  const boxH = Math.max(1, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
  const pad = Math.ceil(boxH * 0.06);

  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(boxW) + 2 * pad;
  canvas.height = Math.ceil(boxH) + 2 * pad;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.font = probe.font;
  ctx.fillStyle = color;
  ctx.fillText(text, pad + m.actualBoundingBoxLeft, pad + m.actualBoundingBoxAscent);

  const worldH = Math.min(LOGO_HEIGHT, (LOGO_MAX_WIDTH * boxH) / boxW);
  const unit = worldH / boxH; // world units per canvas pixel
  const alpha = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const covered = (x: number, y: number) =>
    x >= 0 && x < canvas.width && alpha[(Math.floor(y) * canvas.width + Math.floor(x)) * 4 + 3] > 127;

  let voxels: THREE.Vector3[] = [];
  let cell = boxH / LOGO_ROWS;
  for (let rows = LOGO_ROWS; rows >= 5; rows--) {
    cell = boxH / rows;
    const cols = Math.ceil(boxW / cell - 0.01);
    const x0 = pad + (boxW - cols * cell) / 2;
    voxels = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let hits = 0;
        for (let sy = 0; sy < 6; sy++) {
          for (let sx = 0; sx < 6; sx++) {
            if (covered(x0 + (c + (sx + 0.5) / 6) * cell, pad + (r + (sy + 0.5) / 6) * cell)) hits++;
          }
        }
        if (hits / 36 >= 0.42) {
          const cx = x0 + (c + 0.5) * cell;
          const cy = pad + (r + 0.5) * cell;
          voxels.push(new THREE.Vector3((cx - canvas.width / 2) * unit, LOGO_Y - (cy - canvas.height / 2) * unit, 0));
        }
      }
    }
    if (voxels.length <= MAX_CUBES) break;
  }
  if (voxels.length === 0) voxels.push(new THREE.Vector3(0, LOGO_Y, 0));

  return { canvas, width: canvas.width * unit, height: canvas.height * unit, pitch: cell * unit, voxels };
}

/** Fine horizontal streaks, used as the roughness and bump map of brushed metal. */
function brushedTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#8c8c8c";
  ctx.fillRect(0, 0, 256, 256);
  const rand = seededRandom(3);
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(70 + rand() * 140);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(rand() * 256 - 40, rand() * 256, 40 + rand() * 200, 1 + rand());
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Soft round blob for the contact shadow. */
function radialTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.45, "rgba(0,0,0,0.55)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

const QUAD_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

/** BokehPass, but the background reads as "far away" in its depth render instead of as a colour. */
class DepthOfFieldPass extends BokehPass {
  render(...args: Parameters<BokehPass["render"]>) {
    const background = this.scene.background;
    this.scene.background = null;
    super.render(...args);
    this.scene.background = background;
  }
}

/** Motion blur by frame blending: mixes a share of the previous output into each new frame. */
class FrameBlendPass extends Pass {
  amount = 0;
  private history = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType });
  private next = this.history.clone();
  private fresh = true;
  private blendMat = new THREE.ShaderMaterial({
    uniforms: { tNew: { value: null }, tOld: { value: null }, uAmount: { value: 0 } },
    vertexShader: QUAD_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D tNew, tOld;
      uniform float uAmount;
      varying vec2 vUv;
      void main() { gl_FragColor = mix(texture2D(tNew, vUv), texture2D(tOld, vUv), uAmount); }`,
    depthTest: false,
    depthWrite: false,
  });
  private copyMat = new THREE.ShaderMaterial({
    uniforms: { tMap: { value: null } },
    vertexShader: QUAD_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D tMap;
      varying vec2 vUv;
      void main() { gl_FragColor = texture2D(tMap, vUv); }`,
    depthTest: false,
    depthWrite: false,
  });
  private blendQuad = new FullScreenQuad(this.blendMat);
  private copyQuad = new FullScreenQuad(this.copyMat);

  render(renderer: THREE.WebGLRenderer, writeBuffer: THREE.WebGLRenderTarget, readBuffer: THREE.WebGLRenderTarget) {
    this.blendMat.uniforms.tNew.value = readBuffer.texture;
    this.blendMat.uniforms.tOld.value = this.history.texture;
    this.blendMat.uniforms.uAmount.value = this.fresh ? 0 : this.amount;
    this.fresh = false;
    renderer.setRenderTarget(this.next);
    this.blendQuad.render(renderer);

    this.copyMat.uniforms.tMap.value = this.next.texture;
    renderer.setRenderTarget(this.renderToScreen ? null : writeBuffer);
    this.copyQuad.render(renderer);

    [this.history, this.next] = [this.next, this.history];
  }

  setSize(width: number, height: number) {
    this.history.setSize(width, height);
    this.next.setSize(width, height);
    this.fresh = true;
  }

  dispose() {
    this.history.dispose();
    this.next.dispose();
    this.blendMat.dispose();
    this.copyMat.dispose();
    this.blendQuad.dispose();
    this.copyQuad.dispose();
  }
}
