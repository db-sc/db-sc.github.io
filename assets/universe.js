import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.getElementById('universe');
const reduced = window.__reduceMotion === true;
const small = window.innerWidth < 760;

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, alpha: false, powerPreference: 'high-performance' });
} catch (e) {
  canvas.style.background = 'radial-gradient(ellipse at 50% 30%, #141a3a, #05060f 70%)';
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.75));
renderer.setClearColor(0x05060f, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x05060f, 0.018);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);

// Soft round sprite for stars.
function dotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25, 'rgba(255,255,255,0.8)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
const sprite = dotTexture();

// 1. Deep starfield: a long tunnel the camera flies through as you scroll.
const STARS = small ? 1800 : 4200;
const starPos = new Float32Array(STARS * 3);
const starCol = new Float32Array(STARS * 3);
const palette = [new THREE.Color('#e8ecf5'), new THREE.Color('#7dd3fc'), new THREE.Color('#a78bfa'), new THREE.Color('#fcd34d')];
for (let i = 0; i < STARS; i++) {
  const r = 6 + Math.random() * 60;
  const a = Math.random() * Math.PI * 2;
  starPos[i * 3] = Math.cos(a) * r;
  starPos[i * 3 + 1] = Math.sin(a) * r * 0.7;
  starPos[i * 3 + 2] = 20 - Math.random() * 220;
  const c = palette[Math.random() < 0.82 ? 0 : 1 + Math.floor(Math.random() * 3)];
  starCol.set([c.r, c.g, c.b], i * 3);
}
const starGeo = new THREE.BufferGeometry();
starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
  size: 0.35, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
}));
scene.add(stars);

// 2. The "system": tilted orbit rings with a spoked wagon wheel at the centre.
const system = new THREE.Group();
system.position.set(small ? 0.4 : 3.2, small ? -3.6 : 0, -6);
if (small) system.scale.setScalar(0.75);
scene.add(system);

function ring(radius, color, opacity, segments = 256) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(t) * radius, Math.sin(t) * radius, 0));
  }
  const g = new THREE.BufferGeometry().setFromPoints(pts);
  return new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
}

const rings = [];
[[2.0, '#a78bfa', 0.55, 0.9], [3.1, '#7dd3fc', 0.4, -0.55], [4.3, '#fcd34d', 0.28, 0.32], [5.6, '#e8ecf5', 0.14, -0.2]].forEach(([r, c, o, s], i) => {
  const pivot = new THREE.Group();
  pivot.rotation.x = 1.15 + i * 0.07;
  pivot.rotation.y = -0.35 + i * 0.12;
  const line = ring(r, c, o);
  pivot.add(line);
  // A glowing "planet" riding each ring.
  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(0.09 + i * 0.025, 16, 16),
    new THREE.MeshBasicMaterial({ color: c, transparent: true })
  );
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite, color: c, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  halo.scale.set(0.9, 0.9, 1);
  const holder = new THREE.Group();
  planet.position.x = r;
  halo.position.x = r;
  holder.add(planet, halo);
  pivot.add(holder);
  system.add(pivot);
  rings.push({ holder, speed: s, line });
});

// Wagon wheel: rim + spokes, spinning in the ring plane.
const wheel = new THREE.Group();
const spokeMat = new THREE.LineBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.35 });
const SPOKES = 12;
for (let i = 0; i < SPOKES; i++) {
  const t = (i / SPOKES) * Math.PI * 2;
  const g = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(Math.cos(t) * 0.45, Math.sin(t) * 0.45, 0),
    new THREE.Vector3(Math.cos(t) * 1.45, Math.sin(t) * 1.45, 0)
  ]);
  wheel.add(new THREE.Line(g, spokeMat));
}
wheel.add(ring(1.45, '#7dd3fc', 0.6, 128));
wheel.add(ring(0.45, '#a78bfa', 0.8, 64));
wheel.rotation.x = 1.15;
wheel.rotation.y = -0.35;
system.add(wheel);

// Core glow.
const core = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite, color: '#9fb4ff', transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }));
core.scale.set(2.6, 2.6, 1);
system.add(core);

// Layout.
function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// Scroll drives the flight: the camera moves forward through the stars and past the system.
let scrollP = 0, eased = 0;
function onScroll() {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  scrollP = window.scrollY / max;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Gentle pointer parallax.
let px = 0, py = 0;
window.addEventListener('pointermove', (e) => {
  px = (e.clientX / window.innerWidth - 0.5);
  py = (e.clientY / window.innerHeight - 0.5);
}, { passive: true });

// Phones: tilt the device to look around. iOS asks for permission, so only on a tap.
function onTilt(e) {
  if (e.gamma == null || e.beta == null) return;
  px = Math.max(-1, Math.min(1, e.gamma / 30)) * 0.6;
  py = Math.max(-1, Math.min(1, (e.beta - 45) / 30)) * 0.6;
}
if (!reduced && window.DeviceOrientationEvent && window.matchMedia('(pointer: coarse)').matches) {
  const DOE = window.DeviceOrientationEvent;
  if (typeof DOE.requestPermission === 'function') {
    const btn = document.getElementById('tilt-btn');
    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', () => {
        DOE.requestPermission().then((state) => {
          if (state === 'granted') window.addEventListener('deviceorientation', onTilt, { passive: true });
          btn.hidden = true;
        }).catch(() => { btn.hidden = true; });
      });
    }
  } else {
    window.addEventListener('deviceorientation', onTilt, { passive: true });
  }
}

const clock = new THREE.Clock();
function frame() {
  const t = clock.getElapsedTime();
  eased += (scrollP - eased) * 0.06;

  camera.position.z = 6 - eased * 150;
  camera.position.x += (px * 1.2 - camera.position.x) * 0.04;
  camera.position.y += (-py * 0.8 - camera.position.y) * 0.04;
  camera.lookAt(camera.position.x * 0.3, camera.position.y * 0.3, camera.position.z - 10);

  stars.rotation.z = t * 0.01 + eased * 1.5;
  wheel.rotation.z = t * 0.35 + eased * 12;
  rings.forEach((r, i) => { r.holder.rotation.z = i * 1.9 + t * r.speed * 0.5 + eased * r.speed * 8; });

  // As you pass the system, fade it so it never fights the text.
  const near = Math.max(0, Math.min(1, (camera.position.z - system.position.z) / 10));
  system.children.forEach((c) => c.traverse((o) => { if (o.material) o.material.opacity = (o.userData.o ??= o.material.opacity) * near; }));

  renderer.render(scene, camera);
}

if (reduced) {
  frame();
  window.addEventListener('resize', frame);
} else {
  let running = true;
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) loop();
  });
  function loop() {
    if (!running) return;
    frame();
    requestAnimationFrame(loop);
  }
  loop();
}
