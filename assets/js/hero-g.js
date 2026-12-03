/* GBlock hero mark — faithful port of the gblock.club WebGL hero.
   Falls back to the SVG cube when WebGL2 or the module is unavailable. */

const HOST_ID = 'hero-cube';

function buildShape(THREE) {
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
  return shape;
}

async function init() {
  const host = document.getElementById(HOST_ID);
  if (!host) return;

  // Keep the SVG fallback unless WebGL2 is actually available.
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!context) return;

  let THREE;
  try {
    THREE = await import('./vendor/three.module.js');
  } catch (error) {
    return;
  }

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = motionQuery.matches;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 1000);
  camera.position.set(5, 4, 6);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    context: context,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  const geometry = new THREE.ExtrudeGeometry(buildShape(THREE), {
    depth: 2,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 4,
    steps: 1,
  });
  geometry.center();

  const material = new THREE.MeshStandardMaterial({
    color: 0xdfb04e,
    roughness: 0.28,
    metalness: 0.92,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geometry, material);
  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  const keyLight = new THREE.DirectionalLight(0xfff5e6, 1.8);
  keyLight.position.set(6, 8, 5);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0xddeeff, 1.2);
  fillLight.position.set(-6, 5, -5);
  scene.add(fillLight);

  const bottomLight = new THREE.DirectionalLight(0xffffff, 0.6);
  bottomLight.position.set(0, -5, 5);
  scene.add(bottomLight);

  // Motion: slow idle spin plus a soft pointer-driven tilt.
  const MAX_TILT = 0.5;
  const BASE_SPEED = 0.133;
  const FAST_BOOST = 5.867;
  let targetX = 0;
  let targetY = 0;
  let tiltX = 0;
  let tiltY = 0;
  let targetSpeed = BASE_SPEED;
  let spinSpeed = BASE_SPEED;
  let spinAngle = 0;
  let frameId = 0;
  let lastTime = 0;
  let destroyed = false;
  let resizeObserver = null;
  let visibilityObserver = null;

  function resize() {
    if (destroyed) return;
    const width = Math.round(host.clientWidth);
    const height = Math.round(host.clientHeight);
    // Ignore implausible sizes: keeps a stale stylesheet from feeding a
    // static canvas back into the host and growing the hero without limit.
    if (!width || !height || width > 4096 || height > 4096) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    if (reducedMotion) renderer.render(scene, camera);
  }

  function renderStatic() {
    group.rotation.set(0, 0, 0);
    renderer.render(scene, camera);
  }

  function loop(now) {
    if (reducedMotion || destroyed) return;
    const delta = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const ease = Math.min(1, delta * 6);
    tiltX += (targetX - tiltX) * ease;
    tiltY += (targetY - tiltY) * ease;
    spinSpeed += (targetSpeed - spinSpeed) * Math.min(1, delta * 3);
    spinAngle += spinSpeed * delta;
    group.rotation.x = tiltX;
    group.rotation.y = spinAngle + tiltY;
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(loop);
  }

  function stop() {
    if (frameId) cancelAnimationFrame(frameId);
    frameId = 0;
  }

  function start() {
    if (reducedMotion || destroyed || frameId) return;
    lastTime = performance.now();
    frameId = requestAnimationFrame(loop);
  }

  function onPointerMove(event) {
    if (reducedMotion || (event.pointerType && event.pointerType !== 'mouse')) return;
    const rect = host.getBoundingClientRect();
    const centreX = rect.left + rect.width / 2;
    const centreY = rect.top + rect.height / 2;
    const x = (event.clientX - centreX) / (rect.width / 2);
    const y = (event.clientY - centreY) / (rect.height / 2);
    const distance = Math.min(1, Math.hypot(x, y));
    targetX = y * MAX_TILT;
    targetY = x * MAX_TILT;
    targetSpeed = BASE_SPEED + (1 - distance) * FAST_BOOST;
  }

  function onPointerLeave() {
    targetX = 0;
    targetY = 0;
    targetSpeed = BASE_SPEED;
  }

  host.addEventListener('pointermove', onPointerMove);
  host.addEventListener('pointerleave', onPointerLeave);

  function applyMotionPreference() {
    if (destroyed) return;
    reducedMotion = motionQuery.matches;
    if (reducedMotion) {
      stop();
      renderStatic();
    } else {
      start();
    }
  }
  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', applyMotionPreference);
  }

  if (typeof ResizeObserver === 'function') {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
  } else {
    window.addEventListener('resize', resize);
  }

  canvas.className = 'hero-g-canvas';
  // Inline placement so the canvas never depends on a freshly cached stylesheet.
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);

  resize();
  renderStatic();

  // If the browser loses the WebGL context, fall back to the SVG mark.
  canvas.addEventListener('webglcontextlost', function (event) {
    event.preventDefault();
    destroyed = true;
    stop();
    canvas.remove();
    host.classList.remove('is-webgl');
    const rotorEl = host.querySelector('.cube-rotor');
    if (rotorEl) rotorEl.style.display = '';
    if (resizeObserver) resizeObserver.disconnect();
    if (visibilityObserver) visibilityObserver.disconnect();
    host.removeEventListener('pointermove', onPointerMove);
    host.removeEventListener('pointerleave', onPointerLeave);
  });

  if ('IntersectionObserver' in window) {
    visibilityObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) start();
        else stop();
      });
    }, { threshold: 0 });
    visibilityObserver.observe(host);
  }

  if (!reducedMotion) start();

  host.classList.add('is-webgl');
  // Hide the SVG rotor directly as well, so a stale stylesheet cannot show both marks.
  const rotor = host.querySelector('.cube-rotor');
  if (rotor) rotor.style.display = 'none';
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
