import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export function mountHeroCube(container) {
  if (!container) return () => {};
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-cube-canvas';
  container.innerHTML = '';
  container.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch (e) {
    container.dataset.heroVisual = 'fallback';
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 1000);
  camera.position.set(5, 4, 6);
  camera.lookAt(0, 0, 0);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const shape = new THREE.Shape();
  shape.moveTo(-1, -1);
  shape.lineTo(-1, 1);
  shape.lineTo(1, 1);
  shape.lineTo(1, 0.5);
  shape.lineTo(-0.4, 0.5);
  shape.lineTo(-0.4, -0.5);
  shape.lineTo(0.4, -0.5);
  shape.lineTo(0.4, -0.2);
  shape.lineTo(0, -0.2);
  shape.lineTo(0, 0.1);
  shape.lineTo(1, 0.1);
  shape.lineTo(1, -1);
  shape.lineTo(-1, -1);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 2,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 4,
    steps: 1
  });
  geometry.center();

  const material = new THREE.MeshStandardMaterial({
    color: 0xdfc36e,
    roughness: 0.28,
    metalness: 0.92,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(geometry, material);
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xfff5a6, 1.8);
  key.position.set(6, 8, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdde3ff, 1.2);
  fill.position.set(-6, 5, -5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 0.6);
  rim.position.set(0, -5, 5);
  scene.add(rim);

  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  let baseSpeed = 0.133, speed = baseSpeed, targetSpeed = baseSpeed, spin = 0;
  const maxTilt = 0.5;

  function onMove(e) {
    if (reduce) return;
    const r = container.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const nx = (e.clientX - cx) / (r.width / 2);
    const ny = (e.clientY - cy) / (r.height / 2);
    const dist = Math.min(1, Math.hypot(nx, ny));
    targetY = nx * maxTilt;
    targetX = ny * maxTilt;
    targetSpeed = baseSpeed + (1 - dist) * 5.867;
  }
  function onLeave() {
    targetX = 0; targetY = 0; targetSpeed = baseSpeed;
  }
  container.addEventListener('mousemove', onMove);
  container.addEventListener('mouseleave', onLeave);

  function resize() {
    const w = container.clientWidth || 300;
    const h = container.clientHeight || 300;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  resize();
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(container);
  else window.addEventListener('resize', resize);

  let raf = 0;
  let last = performance.now();
  container.dataset.heroVisual = 'webgl';

  function frame(now) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce) {
      currentX += (targetX - currentX) * Math.min(1, dt * 6);
      currentY += (targetY - currentY) * Math.min(1, dt * 6);
      speed += (targetSpeed - speed) * Math.min(1, dt * 3);
      spin += speed * dt;
      group.rotation.x = currentX;
      group.rotation.y = spin + currentY;
    }
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    container.removeEventListener('mousemove', onMove);
    container.removeEventListener('mouseleave', onLeave);
    if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
  };
}
