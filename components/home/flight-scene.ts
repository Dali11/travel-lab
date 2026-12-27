import * as THREE from "three";

/**
 * The flight over Malawi, in 3D. The ground is real: satellite colour and
 * measured heights, made by scripts/make-terrain.py. One unit is a degree of
 * latitude (111 km), x runs east and z runs south.
 */
export type ScenePlace = { slug: string; name: string; lat: number; lng: number };
/** Where a place's name goes on screen. `near` runs from 0 (far away) to 1. */
export type Marker = { x: number; y: number; visible: boolean; near: number };

export type FlightScene = {
  /** Fly to a stop. Stop 0 is the arrival at Lilongwe, seen from far out. */
  fly: (stop: number, done: () => void) => void;
  /** Be at a stop at once. */
  jump: (stop: number) => void;
  setRunning: (running: boolean) => void;
  dispose: () => void;
};

type Area = { west: number; east: number; south: number; north: number };
const OUTER: Area = { west: 22, east: 46, south: -21, north: -4 };
const INNER: Area = { west: 32, east: 37, south: -18, north: -9 };

const MID = { lat: -13.4, lng: 34.3 };
const EAST = Math.cos((MID.lat * Math.PI) / 180);
/** Heights are drawn six times taller than life, or the country would look flat from here. */
const TALLEST = (3060 / 111_000) * 6;
const CRUISE = 0.34;

const flat = (lat: number, lng: number) => new THREE.Vector3((lng - MID.lng) * EAST, 0, MID.lat - lat);
const mix = THREE.MathUtils.lerp;
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

const SKY = /* glsl */ `
  uniform vec3 sunWay;
  vec3 skyAt(vec3 way) {
    float up = clamp(way.y, 0.0, 1.0);
    vec3 low = vec3(0.74, 0.86, 0.91), middle = vec3(0.33, 0.62, 0.80), high = vec3(0.07, 0.30, 0.48);
    vec3 sky = mix(mix(low, middle, smoothstep(0.0, 0.07, up)), high, smoothstep(0.03, 0.27, up));
    float toSun = max(dot(normalize(way), sunWay), 0.0);
    return sky + vec3(1.0, 0.80, 0.52) * (0.26 * pow(toSun, 12.0) + 0.5 * pow(toSun, 260.0)) * (1.0 - 0.5 * up);
  }
`;

const NOISE = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
`;

function terrain(area: Area, colour: THREE.Texture, height: THREE.Texture, columns: number, rows: number, shared: Record<string, THREE.IUniform>, inner: boolean) {
  const from = flat(area.north, area.west), to = flat(area.south, area.east);
  const shape = new THREE.PlaneGeometry(to.x - from.x, to.z - from.z, columns, rows).rotateX(-Math.PI / 2).translate((from.x + to.x) / 2, 0, (from.z + to.z) / 2);
  const hole = [flat(INNER.north, INNER.west), flat(INNER.south, INNER.east)];
  const rim = [flat(OUTER.north, OUTER.west), flat(OUTER.south, OUTER.east)];
  const material = new THREE.ShaderMaterial({
    uniforms: { ...shared, colour: { value: colour }, height: { value: height }, hole: { value: new THREE.Vector4(hole[0].x, hole[0].z, hole[1].x, hole[1].z) }, rim: { value: new THREE.Vector4(rim[0].x, rim[0].z, rim[1].x, rim[1].z) } },
    transparent: inner,
    vertexShader: /* glsl */ `
      uniform sampler2D height;
      uniform vec4 hole;
      varying vec2 at; varying vec3 spot; varying float edge;
      void main() {
        at = uv;
        vec3 p = position;
        p.y = texture2D(height, uv).r * ${TALLEST.toFixed(5)};
        vec2 inside = min(p.xz - hole.xy, hole.zw - p.xz);
        edge = min(inside.x, inside.y);
        ${inner ? "" : "p.y -= 0.06 * smoothstep(0.1, 0.4, edge);"}
        spot = p;
        gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D colour, height;
      uniform float time;
      uniform vec3 shade;
      uniform vec4 rim;
      varying vec2 at; varying vec3 spot; varying float edge;
      ${SKY}
      ${NOISE}
      void main() {
        vec3 ground = texture2D(colour, at).rgb;
        float water = texture2D(height, at).g;
        vec3 view = spot - cameraPosition;
        float far = length(view);
        vec3 way = view / far;
        if (water > 0.05) {
          vec2 w = spot.xz * 26.0;
          float a = noise(w + time * 0.35) + 0.5 * noise(w * 2.3 - time * 0.5), b = noise(w.yx + 9.0 - time * 0.3) + 0.5 * noise(w.yx * 2.1 + time * 0.4);
          vec3 face = normalize(vec3((a - 0.75) * 0.10, 1.0, (b - 0.75) * 0.10));
          vec3 back = reflect(way, face);
          float glance = pow(1.0 - max(dot(-way, face), 0.0), 4.0);
          ground = mix(ground, mix(ground, skyAt(vec3(back.x, abs(back.y), back.z)), 0.12 + 0.5 * glance), water);
          ground += vec3(1.0, 0.86, 0.62) * pow(max(dot(back, sunWay), 0.0), 90.0) * 0.55 * water;
        }
        // Shadows: drifting cloud, and the plane's own.
        float cloud = smoothstep(0.60, 0.88, noise(spot.xz * 1.1 + time * 0.012) * 0.7 + noise(spot.xz * 3.1 + time * 0.012) * 0.3);
        ground *= 1.0 - 0.24 * cloud;
        ground *= 1.0 - 0.42 * exp(-dot(spot.xz - shade.xy, spot.xz - shade.xy) * shade.z);
        float haze = 1.0 - exp(-pow(max(far - 1.6, 0.0) / 6.4, 1.7));
        // The ground ends somewhere. It has to be lost in the haze before that.
        vec2 left = min(spot.xz - rim.xy, rim.zw - spot.xz);
        haze = max(haze, 1.0 - smoothstep(0.0, 2.6, min(left.x, left.y)));
        vec3 air = skyAt(normalize(vec3(way.x, 0.012, way.z)));
        gl_FragColor = vec4(mix(ground, air, haze), ${inner ? "smoothstep(0.0, 0.35, edge)" : "1.0"});
      }`,
  });
  const mesh = new THREE.Mesh(shape, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = inner ? 1 : 0;
  return mesh;
}

function sky(shared: Record<string, THREE.IUniform>) {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(40, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: shared, side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying vec3 way; void main() { way = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.0); }",
      fragmentShader: `varying vec3 way; ${SKY} void main() { gl_FragColor = vec4(skyAt(normalize(way)), 1.0); }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}

/** Bends a flat outline into a wing: `points` go round it as [out along the wing, back along the plane]. */
function wing(points: [number, number][], thickness: number, rise: number) {
  const outline = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, z)));
  const shape = new THREE.ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: true, bevelThickness: thickness * 0.5, bevelSize: thickness * 0.6, bevelSegments: 2 }).rotateX(Math.PI / 2);
  const at = shape.attributes.position;
  for (let i = 0; i < at.count; i++) at.setY(i, at.getY(i) + Math.abs(at.getX(i)) * rise);
  shape.computeVertexNormals();
  return shape;
}

/** An airliner in the logo's colours, two units long, nose towards -z. */
function airliner() {
  const paint = (color: string, shine = 0.35) => new THREE.MeshStandardMaterial({ color, roughness: shine, metalness: 0.08 });
  const white = paint("#ffffff"), blue = paint("#2f8fc4"), grey = paint("#c9d3d8", 0.3), dark = paint("#22313a", 0.2);
  const plane = new THREE.Group();
  const add = (shape: THREE.BufferGeometry, material: THREE.Material, x = 0, y = 0, z = 0) => {
    const part = new THREE.Mesh(shape, material);
    part.position.set(x, y, z);
    plane.add(part);
    return part;
  };

  const hull = ([[0, -1], [0.035, -0.985], [0.068, -0.94], [0.094, -0.86], [0.106, -0.74], [0.108, -0.5], [0.108, 0.42], [0.098, 0.6], [0.072, 0.8], [0.04, 0.95], [0.014, 1], [0, 1]] as const).map(([r, z]) => new THREE.Vector2(r, z));
  add(new THREE.LatheGeometry(new THREE.SplineCurve(hull).getPoints(60), 28).rotateX(Math.PI / 2), white);
  // Cockpit glass and a line of cabin windows.
  add(new THREE.SphereGeometry(0.066, 20, 12).scale(1, 0.62, 1.05), dark, 0, 0.044, -0.862);
  for (const side of [-1, 1]) {
    const windows = new THREE.InstancedMesh(new THREE.SphereGeometry(0.0095, 6, 6), dark, 26);
    for (let i = 0; i < 26; i++) windows.setMatrixAt(i, new THREE.Matrix4().makeTranslation(side * 0.1035, 0.026, -0.68 + i * 0.044));
    plane.add(windows);
    const main = add(wing([[0, -0.2], [side * 0.93, 0.28], [side * 0.95, 0.36], [side * 0.34, 0.2], [0, 0.22]], 0.014, 0.09), grey, 0, -0.05, 0);
    if (side < 0) main.material = grey;
    const tip = add(wing([[0, 0], [0.13, 0.12], [0.13, 0.17], [0, 0.1]], 0.008, 0), blue, side * 0.945, 0.03, 0.27);
    tip.rotation.z = side > 0 ? 1.25 : Math.PI - 1.25;
    add(wing([[0, 0], [side * 0.33, 0.19], [side * 0.34, 0.25], [0, 0.19]], 0.009, 0.08), white, 0, 0.035, 0.72);
    add(new THREE.CapsuleGeometry(0.046, 0.15, 6, 18).rotateX(Math.PI / 2), blue, side * 0.33, -0.095, -0.06);
    add(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 18).rotateX(Math.PI / 2), dark, side * 0.33, -0.095, -0.182);
  }
  const fin = add(wing([[0, 0], [0.34, 0.27], [0.34, 0.37], [0, 0.31]], 0.014, 0), blue, 0.007, 0.06, 0.62);
  fin.rotation.z = Math.PI / 2;
  return plane;
}

function clouds() {
  // Fixed, so every visit looks the same.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const maps = [0, 1, 2].map(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const pen = canvas.getContext("2d")!;
    // Shaded puffs first and bright ones above them, heaped towards the middle on a level base.
    for (const [count, tone, lift, strength] of [[70, "196,214,226", 0, 0.16], [110, "255,255,255", 9, 0.2]] as const) {
      for (let i = 0; i < count; i++) {
        const across = (random() + random() + random()) / 1.5 - 1;
        const x = 128 + across * 104, r = 8 + random() * 20 * (1.1 - Math.abs(across));
        const y = 96 - r * 0.7 - lift - random() * 44 * (1 - Math.abs(across)) ** 1.4;
        const puff = pen.createRadialGradient(x, y, r * 0.15, x, y, r);
        puff.addColorStop(0, `rgba(${tone},${strength})`);
        puff.addColorStop(1, `rgba(${tone},0)`);
        pen.fillStyle = puff;
        pen.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    return new THREE.CanvasTexture(canvas);
  });
  const group = new THREE.Group();
  for (let i = 0; i < 30; i++) {
    const size = 0.32 + random() * 0.5;
    const cloud = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[i % 3], transparent: true, depthWrite: false, opacity: 0.75 + random() * 0.25 }));
    cloud.position.set((random() - 0.5) * 9, 0.42 + random() * 0.18, -5 + random() * 9.5);
    cloud.scale.set(size * 2, size, 1);
    cloud.renderOrder = 3;
    group.add(cloud);
  }
  return group;
}

const TRAIL = 60;

/** Two thin white trails that fade behind the plane. */
function contrail() {
  const shape = new THREE.BufferGeometry();
  shape.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRAIL * 4 * 3), 3).setUsage(THREE.DynamicDrawUsage));
  shape.setAttribute("fade", new THREE.BufferAttribute(new Float32Array(Array.from({ length: TRAIL * 4 }, (_, i) => 1 - Math.floor((i % (TRAIL * 2)) / 2) / (TRAIL - 1))), 1));
  const index: number[] = [];
  for (const start of [0, TRAIL * 2]) for (let i = 0; i < TRAIL - 1; i++) { const a = start + i * 2; index.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  shape.setIndex(index);
  const strength = { value: 0 };
  const mesh = new THREE.Mesh(shape, new THREE.ShaderMaterial({
    uniforms: { strength }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: "attribute float fade; varying float f; void main() { f = fade; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float strength; varying float f; void main() { gl_FragColor = vec4(vec3(1.0), f * f * 0.75 * strength); }",
  }));
  mesh.frustumCulled = false;
  mesh.renderOrder = 4;
  return { mesh, strength, at: shape.attributes.position as THREE.BufferAttribute };
}

const load = (url: string) => new Promise<THREE.Texture>((resolve, reject) => new THREE.TextureLoader().load(url, resolve, undefined, reject));

export async function createFlightScene(canvas: HTMLCanvasElement, places: ScenePlace[], stops: string[], still: boolean, onDraw: (markers: Marker[]) => void): Promise<FlightScene> {
  const small = window.matchMedia("(max-width: 1023px)").matches;
  // Every colour here is already the one to show, so nothing may adjust it on the way through.
  THREE.ColorManagement.enabled = false;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  const [near, nearHeight, around, aroundHeight] = await Promise.all([load(`/flight/malawi${small ? "-small" : ""}.webp`), load("/flight/malawi-height.webp"), load("/flight/around.webp"), load("/flight/around-height.webp")]);
  for (const picture of [near, around]) picture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  for (const heights of [nearHeight, aroundHeight]) { heights.generateMipmaps = false; heights.minFilter = THREE.LinearFilter; }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 60);
  const sunWay = new THREE.Vector3(-0.62, 0.30, -0.72).normalize();
  const shared = { time: { value: 0 }, sunWay: { value: sunWay }, shade: { value: new THREE.Vector3(0, 0, 90) } };
  scene.add(sky(shared));
  scene.add(terrain(OUTER, around, aroundHeight, 200, 150, shared, false));
  scene.add(terrain(INNER, near, nearHeight, small ? 170 : 250, small ? 310 : 450, shared, true));
  const plane = airliner();
  plane.scale.setScalar(small ? 0.2 : 0.23);
  plane.traverse((part) => { part.renderOrder = 5; });
  scene.add(plane, new THREE.HemisphereLight("#eaf5fb", "#a89a80", 2.2));
  const sun = new THREE.DirectionalLight("#fff3e0", 1.9);
  sun.position.set(-3, 4, 1.5);
  scene.add(sun);
  const sprites = clouds();
  scene.add(sprites);
  const trail = contrail();
  scene.add(trail.mesh);

  const spots = places.map((p) => flat(p.lat, p.lng).setY(0.12));
  const spot = (stop: number) => spots[places.findIndex((p) => p.slug === stops[stop])];

  // --- the flight
  const ground = new THREE.Vector3(), way = new THREE.Vector3(0, 0, 1), look = new THREE.Vector3();
  let leg: { curve: THREE.QuadraticBezierCurve3; t: number; seconds: number; done: () => void } | null = null;
  let stop = 0, bank = 0, heading = 0, reach = 1, clock = 0, turn = 0;
  /** While waiting at a place, the plane circles it. */
  let circle: { centre: THREE.Vector3; angle: number; radius: number } | null = null;

  const plan = (to: THREE.Vector3, bend: number) => {
    const middle = ground.clone().add(to).multiplyScalar(0.5);
    const across = to.clone().sub(ground);
    return new THREE.QuadraticBezierCurve3(ground.clone(), middle.add(new THREE.Vector3(across.z, 0, -across.x).multiplyScalar(bend)), to.clone());
  };
  const flown = new THREE.Vector3();

  const moveTo = (point: THREE.Vector3, seconds: number) => {
    flown.copy(point).sub(ground);
    if (flown.lengthSq() > 1e-9 && seconds > 0) {
      way.copy(flown).normalize();
      const next = Math.atan2(-way.x, -way.z);
      let change = next - heading;
      change = Math.atan2(Math.sin(change), Math.cos(change));
      heading += change * Math.min(1, seconds * 6);
      bank += (THREE.MathUtils.clamp((change / seconds) * 0.32, -0.7, 0.7) - bank) * Math.min(1, seconds * 3);
    }
    ground.copy(point);
  };

  const CIRCLE = 0.34;
  const wait = () => {
    // Joins the circle at a tangent, turning left.
    const left = new THREE.Vector3(way.z, 0, -way.x);
    const centre = ground.clone().addScaledVector(left, CIRCLE);
    circle = { centre, angle: Math.atan2(ground.z - centre.z, ground.x - centre.x), radius: CIRCLE };
  };

  const frame = (seconds: number) => {
    clock += seconds;
    shared.time.value = clock;
    if (leg) {
      leg.t = Math.min(1, leg.t + seconds / leg.seconds);
      // Leaves and arrives at circling speed, not from a standstill.
      const t = mix(leg.t, ease(leg.t), 0.75);
      moveTo(leg.curve.getPoint(t), seconds);
      if (leg.t === 1) { const { done } = leg; leg = null; wait(); done(); }
    } else if (circle) {
      circle.angle -= seconds * 0.42;
      moveTo(new THREE.Vector3(circle.centre.x + Math.cos(circle.angle) * circle.radius, 0, circle.centre.z + Math.sin(circle.angle) * circle.radius), seconds);
    }
    const height = CRUISE + Math.sin(clock * 0.8) * 0.006;
    plane.position.set(ground.x, height, ground.z);
    plane.rotation.set(0, heading, 0);
    plane.rotateZ(bank);
    shared.shade.value.set(ground.x + 0.16, ground.z + 0.12, 130);

    // Trails.
    const { array } = trail.at;
    const right = new THREE.Vector3(Math.cos(heading), 0, -Math.sin(heading));
    if (seconds > 0) {
      for (const start of [0, TRAIL * 2]) array.copyWithin(start * 3 + 6, start * 3, (start + TRAIL * 2 - 2) * 3);
    }
    for (const [start, side] of [[0, -1], [TRAIL * 2, 1]]) {
      for (const [n, wide] of [[0, -0.004], [1, 0.004]]) {
        const p = plane.position.clone().addScaledVector(right, side * 0.066 + wide).addScaledVector(way, -0.03);
        p.toArray(array, (start + n) * 3);
      }
    }
    trail.at.needsUpdate = true;
    trail.strength.value += ((leg ? 1 : 0.35) - trail.strength.value) * Math.min(1, seconds * 1.5);

    // The camera stays south of the plane and follows it loosely.
    const wide = stop === 0 ? 1 : 0;
    const follow = seconds === 0 ? 1 : 1 - Math.exp(-seconds * 1.7);
    reach += (wide - reach) * (seconds === 0 ? 1 : 1 - Math.exp(-seconds * 0.9));
    const focus = circle ? circle.centre : ground;
    look.lerp(new THREE.Vector3(focus.x, CRUISE, focus.z), follow);
    turn = Math.sin(clock * 0.11) * 0.16 + look.x * -0.12;
    const away = mix(2.35, 3.3, reach) * (small ? 1.12 : 1), high = mix(0.92, 1.3, reach);
    camera.position.set(look.x + Math.sin(turn) * away, CRUISE + high, look.z + Math.cos(turn) * away);
    camera.lookAt(look.x, CRUISE + 0.12, look.z);
    camera.updateMatrixWorld();
    for (const cloud of sprites.children) {
      cloud.position.x += seconds * 0.02;
      if (cloud.position.x > 4.8) cloud.position.x -= 9.6;
      // Fades out before it can fill the view.
      const material = (cloud as THREE.Sprite).material;
      material.userData.full ??= material.opacity;
      material.opacity = material.userData.full * THREE.MathUtils.smoothstep(cloud.position.distanceTo(camera.position), 2.4, 4);
    }
    renderer.render(scene, camera);
    onDraw(spots.map((p) => {
      const far = p.distanceTo(camera.position);
      const on = p.clone().project(camera);
      return { x: (on.x + 1) / 2, y: (1 - on.y) / 2, visible: on.z < 1 && Math.abs(on.x) < 1.05 && Math.abs(on.y) < 1.05, near: THREE.MathUtils.clamp(1 - (far - 1.6) / 5, 0, 1) };
    }));
  };

  let quality = 1;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 1.6) * quality);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w > h ? 36 : 44;
    // The words are on the left of a wide screen, so the flight keeps to the right. On a phone it sits between the words and the search.
    if (w >= 1024) camera.setViewOffset(w, h, -w * 0.17, -h * 0.02, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.09, w, h);
    camera.updateProjectionMatrix();
    if (!running) frame(0);
  };

  let running = false, handle = 0, last = 0, frames = 0, slow = 0;
  const tick = (now: number) => {
    handle = requestAnimationFrame(tick);
    // A frame can be stamped a moment before the last one was measured.
    const seconds = THREE.MathUtils.clamp((now - last) / 1000, 0, 0.05);
    last = now;
    frame(seconds);
    // On a device that cannot keep up, draw fewer pixels.
    if (seconds > 0.03) slow++;
    if (++frames === 45) {
      if (slow > 25 && quality > 0.5) { quality *= 0.75; resize(); }
      frames = slow = 0;
    }
  };

  const jump = (to: number) => {
    stop = to;
    leg = null;
    ground.copy(spot(to)).setY(0);
    way.set(0.75, 0, -0.66).normalize();
    heading = Math.atan2(-way.x, -way.z);
    bank = 0.3;
    circle = null;
    for (let i = 0; i < trail.at.count; i++) trail.at.setXYZ(i, ground.x, CRUISE, ground.z);
    trail.strength.value = 0;
    look.set(ground.x, CRUISE, ground.z);
    wait();
    frame(0);
  };

  jump(0);
  resize();
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);

  return {
    fly(to, done) {
      if (still) { jump(to); done(); return; }
      const home = to === 0;
      if (home && !leg && stop === 0) {
        // The arrival: in from the north, over the length of the lake.
        ground.copy(flat(-9.3, 35.2));
        for (let i = 0; i < trail.at.count; i++) trail.at.setXYZ(i, ground.x, CRUISE, ground.z);
      }
      stop = to;
      circle = null;
      const target = spot(to).clone().setY(0);
      const curve = plan(target, 0.16);
      const length = curve.getLength();
      leg = { curve, t: 0, seconds: THREE.MathUtils.clamp(1.9 + length * 0.75, 2.6, 5.5), done };
    },
    jump,
    setRunning(next) {
      if (next === running) return;
      running = next;
      if (running && !still) { last = performance.now(); handle = requestAnimationFrame(tick); }
      else cancelAnimationFrame(handle);
    },
    dispose() {
      cancelAnimationFrame(handle);
      watcher.disconnect();
      scene.traverse((thing) => {
        if (thing instanceof THREE.Mesh || thing instanceof THREE.Sprite) {
          thing.geometry.dispose();
          for (const m of [thing.material].flat()) m.dispose();
        }
      });
      for (const texture of [near, nearHeight, around, aroundHeight]) texture.dispose();
      renderer.dispose();
    },
  };
}
