import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { SECTION_DATA, SECTION_ORDER, AI_NOTES, CLI_LAB_HTML, HIGHLIGHT_TARGETS, getCamTargets } from './data.js';
import { initAudioControls } from './audio.js';
import { initNarrator } from './narrator.js';
import { createSkyTex, createLiveScreens } from './textures.js';
import { buildTechHalf } from './room-tech.js';
import { buildWritingHalf } from './room-writing.js';

const body = document.body;
const loadingOverlay = document.getElementById('loading-overlay');
const progressFill = document.getElementById('progress-fill');
const themeToggle = document.getElementById('theme-toggle');
const exploreToggle = document.getElementById('explore-toggle');
const plainToggle = document.getElementById('plain-toggle');
const plainView = document.getElementById('plain-view');
const closePlainBtn = document.getElementById('close-plain-btn');
const infoModal = document.getElementById('info-modal');
const modalBadge = document.getElementById('modal-badge');
const modalTitle = document.getElementById('modal-title');
const modalBody = document.getElementById('modal-body');
const modalExtraBtn = document.getElementById('modal-extra-btn');
const modalJumpBtn = document.getElementById('modal-jump-btn');
const closeModalBtn = document.getElementById('close-modal-btn');
const cozyToast = document.getElementById('cozy-toast');

function hideLoadingOverlay() {
  window.__portfolioReady = true;
  if (!loadingOverlay) return;
  loadingOverlay.classList.add('fade-out');
  setTimeout(() => {
    loadingOverlay.style.display = 'none';
  }, 450);
}

let toastTimer = null;
function showToast(msg) {
  if (!cozyToast) return;
  cozyToast.textContent = msg;
  cozyToast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => cozyToast.classList.remove('show'), 2600);
}

async function copyEmail() {
  const email = 'yramaemstyles@gmail.com';
  try {
    await navigator.clipboard.writeText(email);
    showToast('Email copied: yramaemstyles@gmail.com');
  } catch {
    showToast('Email: yramaemstyles@gmail.com');
  }
}

document.querySelectorAll('.copy-email-btn').forEach((b) => b.addEventListener('click', copyEmail));
document.querySelectorAll('.print-resume-btn').forEach((b) => b.addEventListener('click', () => window.print()));

let audioControls = { setDucking: () => {} };
try {
  audioControls = initAudioControls(
    document.getElementById('music-toggle'),
    document.getElementById('rain-toggle'),
    document.getElementById('music-volume')
  );
} catch (err) {
  console.warn('Audio controls unavailable:', err);
}

let isHologramTalking = false;
try {
  initNarrator({
    audioControls,
    onTalkStateChange: (talking) => {
      isHologramTalking = talking;
    }
  });
} catch (err) {
  console.warn('Narrator unavailable:', err);
}

let isDark = false;
let isFreeExplore = false;
let deskLedOn = true;
let writingLampOn = true;
let activeModalSection = 'about';
let aiNoteIdx = 0;

function openCliModal() {
  activeModalSection = 'techlab';
  modalBadge.textContent = 'Tech Lab // CLI & Packet Notes';
  modalTitle.textContent = 'Linux Mint & Wireshark Practice';
  modalBody.innerHTML = CLI_LAB_HTML;
  modalExtraBtn.hidden = true;
  infoModal.classList.add('open');
  closeModalBtn.focus();
}

document.querySelectorAll('[data-open-cli]').forEach((b) => b.addEventListener('click', openCliModal));

function openSectionModal(secKey, customTitle = null, customExtra = '') {
  const data = SECTION_DATA[secKey] || SECTION_DATA.about;
  activeModalSection = secKey;
  modalBadge.textContent = data.badge;
  modalTitle.textContent = customTitle || data.title;
  modalBody.innerHTML = customExtra ? `<p><strong>${customExtra}</strong></p>${data.html}` : data.html;

  if (data.extraAction) {
    modalExtraBtn.hidden = false;
    modalExtraBtn.textContent = data.extraAction.label;
    modalExtraBtn.onclick = () => {
      if (data.extraAction.type === 'openCli') openCliModal();
      else if (data.extraAction.type === 'copyEmail') copyEmail();
      else if (data.extraAction.type === 'cycleAi') {
        aiNoteIdx = (aiNoteIdx + 1) % AI_NOTES.length;
        const box = document.getElementById('ai-note-box');
        if (box) box.innerHTML = `<strong>Note:</strong> ${AI_NOTES[aiNoteIdx]}`;
      }
    };
  } else {
    modalExtraBtn.hidden = true;
  }

  infoModal.classList.add('open');
  closeModalBtn.focus();
}

function closeModal() {
  infoModal.classList.remove('open');
}

closeModalBtn.addEventListener('click', closeModal);
infoModal.addEventListener('click', (e) => {
  if (e.target === infoModal) closeModal();
});

modalJumpBtn.addEventListener('click', () => {
  closeModal();
  if (isFreeExplore) setFreeExplore(false);
  const target = document.getElementById('sec-' + activeModalSection);
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

plainToggle.addEventListener('click', () => {
  plainView.classList.add('open');
  body.classList.add('no-scroll');
});

closePlainBtn.addEventListener('click', () => {
  plainView.classList.remove('open');
  if (!isFreeExplore) body.classList.remove('no-scroll');
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (infoModal.classList.contains('open')) closeModal();
    else if (plainView.classList.contains('open')) closePlainBtn.click();
  }
});

document.querySelectorAll('[data-scroll]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (isFreeExplore) setFreeExplore(false);
    const sec = document.getElementById('sec-' + btn.dataset.scroll);
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

themeToggle.addEventListener('click', () => {
  isDark = !isDark;
  body.classList.toggle('theme-dark', isDark);
  themeToggle.textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
});

let setFreeExplore = () => {};

// Detect slower phones / reduced motion to reduce effects smoothly
const isPhone = window.innerWidth <= 768 || /Mobi|Android|iPhone/i.test(navigator.userAgent);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isLowPower =
  isPhone ||
  prefersReducedMotion ||
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
  (navigator.deviceMemory && navigator.deviceMemory <= 4);

try {
  const container = document.getElementById('scene-container');
  const renderer = new THREE.WebGLRenderer({
    antialias: !isLowPower,
    powerPreference: isLowPower ? 'default' : 'high-performance'
  });
  const pixelRatio = Math.min(window.devicePixelRatio, isLowPower ? 1.25 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight);

  const veryLowEnd = (navigator.deviceMemory && navigator.deviceMemory <= 2) || prefersReducedMotion;
  renderer.shadowMap.enabled = !veryLowEnd;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const lightBg = new THREE.Color('#f4efe6');
  const darkBg = new THREE.Color('#070912');
  scene.background = lightBg.clone();

  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 55);
  camera.position.set(0.3, 4.9, 10.2);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 3.2;
  controls.maxDistance = 14.5;
  controls.minAzimuthAngle = -0.35;
  controls.maxAzimuthAngle = Math.PI / 2 - 0.1;
  controls.minPolarAngle = 0.32;
  controls.maxPolarAngle = Math.PI / 2 - 0.05;

  let composer = null;
  let bloomPass = null;
  if (!isLowPower) {
    try {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(window.innerWidth, window.innerHeight);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.08,
        0.55,
        0.84
      );
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    } catch {
      composer = null;
    }
  }

  const currentCamPos = camera.position.clone();
  const currentLookAt = new THREE.Vector3(-0.35, 0.72, -0.35);
  let targetParallax = { x: 0, y: 0 };

  setFreeExplore = (enabled) => {
    isFreeExplore = enabled;
    body.classList.toggle('free-explore', enabled);
    body.classList.toggle('no-scroll', enabled);
    exploreToggle.classList.toggle('pill-active', enabled);
    exploreToggle.textContent = enabled ? 'Back to Story' : 'Explore 3D';
    controls.enabled = enabled;
    if (enabled) {
      controls.target.copy(currentLookAt);
      controls.update();
    }
  };

  exploreToggle.addEventListener('click', () => setFreeExplore(!isFreeExplore));

  const hemiLight = new THREE.HemisphereLight('#ffffff', '#cbb89d', 1.4);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight('#fff6e8', 1.8);
  sunLight.position.set(5.5, 7.5, 5.0);
  sunLight.castShadow = !veryLowEnd;
  const shadowSize = isLowPower ? 512 : 1024;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 22;
  sunLight.shadow.camera.left = -6;
  sunLight.shadow.camera.right = 6;
  sunLight.shadow.camera.top = 6;
  sunLight.shadow.camera.bottom = -6;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);

  const dioramaRoot = new THREE.Group();
  scene.add(dioramaRoot);

  const makeMat = (color, roughness = 0.72, metalness = 0.12) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  const interactiveMeshes = [];
  function registerInteractive(obj, sectionKey, customTitle = null, customExtra = '', action = null) {
    obj.traverse((c) => {
      if (c.isMesh) {
        c.userData.interactive = { sectionKey, customTitle, customExtra, action };
        interactiveMeshes.push(c);
      }
    });
  }

  const ledMaterials = [];
  function makeLedMat(hex, dayInt = 0.65, nightInt = 2.15) {
    const m = new THREE.MeshStandardMaterial({
      color: hex,
      emissive: hex,
      emissiveIntensity: dayInt,
      roughness: 0.25
    });
    m.userData.dayInt = dayInt;
    m.userData.nightInt = nightInt;
    ledMaterials.push(m);
    return m;
  }

  const cyanLedMat = makeLedMat('#38e0ff', 0.65, 2.2);
  const violetLedMat = makeLedMat('#b57bff', 0.65, 2.1);
  const warmLedMat = makeLedMat('#ffba75', 0.45, 1.6);
  const steelMat = makeMat('#242b36', 0.45, 0.55);

  const daySkyTex = createSkyTex('day');
  const nightSkyTex = createSkyTex('night');
  const { monitorTex, scopeTex, drawLiveScreens } = createLiveScreens();

  const techHalf = buildTechHalf({
    dioramaRoot,
    registerInteractive,
    makeMat,
    cyanLedMat,
    violetLedMat,
    steelMat,
    monitorTex,
    scopeTex
  });

  const writingHalf = buildWritingHalf({
    dioramaRoot,
    registerInteractive,
    makeMat,
    warmLedMat,
    daySkyTex
  });

  const highlightRingMat = new THREE.MeshBasicMaterial({
    color: '#38e0ff',
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const highlightRing = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.58, 36), highlightRingMat);
  highlightRing.rotation.x = -Math.PI / 2;
  highlightRing.position.set(-1.92, 0.02, -0.96);
  dioramaRoot.add(highlightRing);

  let activeSectionKey = 'hero';

  function computeScrollPose() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollY = Math.min(Math.max(window.scrollY, 0), maxScroll);
    const progress = scrollY / maxScroll;
    progressFill.style.width = `${progress * 100}%`;

    const camMap = getCamTargets(window.innerWidth <= 768);
    const scaled = progress * (SECTION_ORDER.length - 1);
    const idx = Math.min(Math.floor(scaled), SECTION_ORDER.length - 2);
    const alpha = scaled - idx;
    const smooth = alpha * alpha * (3 - 2 * alpha);

    activeSectionKey = SECTION_ORDER[Math.round(scaled)] || 'hero';

    const a = camMap[SECTION_ORDER[idx]];
    const b = camMap[SECTION_ORDER[idx + 1]];
    return {
      pos: a.pos.clone().lerp(b.pos, smooth),
      look: a.look.clone().lerp(b.look, smooth)
    };
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDown = { x: 0, y: 0, time: 0 };
  let hovered = null;

  function getHit(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    return hits.length > 0 ? hits[0].object.userData.interactive : null;
  }

  window.addEventListener('pointerdown', (e) => {
    pointerDown = { x: e.clientX, y: e.clientY, time: performance.now() };
  });

  window.addEventListener('pointerup', (e) => {
    if (infoModal.classList.contains('open') || plainView.classList.contains('open')) return;
    if (e.target.closest('.story-card') || e.target.closest('.topbar')) return;
    const dist = Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y);
    const elapsed = performance.now() - pointerDown.time;
    if (dist < 12 && elapsed < 450) {
      const hit = getHit(e.clientX, e.clientY);
      if (!hit) return;
      if (hit.action === 'toggleDeskLed') {
        deskLedOn = !deskLedOn;
        showToast(`Under-desk LED turned ${deskLedOn ? 'on' : 'off'}`);
      } else if (hit.action === 'toggleWritingLamp') {
        writingLampOn = !writingLampOn;
        showToast(`Vintage desk lamp turned ${writingLampOn ? 'on' : 'off'}`);
      } else {
        openSectionModal(hit.sectionKey, hit.customTitle, hit.customExtra);
      }
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !prefersReducedMotion) {
      targetParallax.x = (e.clientX / window.innerWidth - 0.5) * 0.06;
      targetParallax.y = (e.clientY / window.innerHeight - 0.5) * 0.03;
    }
    if (infoModal.classList.contains('open') || plainView.classList.contains('open')) return;
    if (e.target.closest('.story-card') || e.target.closest('.topbar')) {
      hovered = null;
      document.body.style.cursor = 'default';
      return;
    }
    hovered = getHit(e.clientX, e.clientY);
    document.body.style.cursor = hovered ? 'pointer' : (isFreeExplore ? 'grab' : 'default');
  });

  function onResize() {
    const aspect = window.innerWidth / window.innerHeight;
    camera.aspect = aspect;
    if (aspect < 1.0) {
      const desiredHFov = THREE.MathUtils.degToRad(58);
      const vFovRad = 2 * Math.atan(Math.tan(desiredHFov / 2) / Math.max(aspect, 0.45));
      camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(vFovRad), 44, 72);
    } else {
      camera.fov = 36;
    }
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (composer) composer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);
  onResize();

  hideLoadingOverlay();

  let lastScreenDraw = 0;
  const screenThrottleMs = isLowPower ? 165 : 70;
  const animScale = prefersReducedMotion ? 0.15 : 1.0;

  renderer.setAnimationLoop((time) => {
    const t = time * 0.001;

    scene.background.lerp(isDark ? darkBg : lightBg, 0.06);

    techHalf.baseTrayMat?.color.lerp(new THREE.Color(isDark ? '#141822' : '#cbd3de'), 0.06);
    techHalf.leftFloorMat?.color.lerp(new THREE.Color(isDark ? '#2b3340' : '#d5dee8'), 0.06);
    techHalf.leftWallMat?.color.lerp(new THREE.Color(isDark ? '#222936' : '#e1e7f0'), 0.06);

    hemiLight.color.lerp(new THREE.Color(isDark ? '#3a4b78' : '#ffffff'), 0.06);
    hemiLight.groundColor.lerp(new THREE.Color(isDark ? '#0e1120' : '#cbb89d'), 0.06);
    hemiLight.intensity = THREE.MathUtils.lerp(hemiLight.intensity, isDark ? 0.52 : 1.4, 0.06);

    sunLight.color.lerp(new THREE.Color(isDark ? '#6699cc' : '#fff6e8'), 0.06);
    sunLight.intensity = THREE.MathUtils.lerp(sunLight.intensity, isDark ? 0.48 : 1.8, 0.06);

    const targetDeskLight = deskLedOn ? (isDark ? 2.2 : 0.55) : 0;
    techHalf.deskPointLight.intensity = THREE.MathUtils.lerp(techHalf.deskPointLight.intensity, targetDeskLight, 0.1);
    if (techHalf.deskLedMat) {
      techHalf.deskLedMat.emissiveIntensity = THREE.MathUtils.lerp(
        techHalf.deskLedMat.emissiveIntensity,
        deskLedOn ? (isDark ? 2.2 : 0.65) : 0.02,
        0.1
      );
    }

    const targetWritingLight = writingLampOn ? (isDark ? 2.4 : 0.65) : 0;
    writingHalf.writingWarmLight.intensity = THREE.MathUtils.lerp(writingHalf.writingWarmLight.intensity, targetWritingLight, 0.1);
    if (writingHalf.vShadeMat) {
      writingHalf.vShadeMat.emissiveIntensity = THREE.MathUtils.lerp(
        writingHalf.vShadeMat.emissiveIntensity,
        writingLampOn ? (isDark ? 0.95 : 0.35) : 0.0,
        0.1
      );
    }

    const targetHoloLight = isHologramTalking
      ? (isDark ? 3.2 : 1.6) + Math.sin(t * 11) * 0.7
      : (isDark ? 1.8 : 0.5);
    techHalf.holoLight.intensity = THREE.MathUtils.lerp(techHalf.holoLight.intensity, targetHoloLight, 0.14);

    const targetHoloEmissive = isHologramTalking
      ? 1.9 + Math.sin(t * 12) * 0.65
      : 0.95;
    techHalf.holoMat.emissiveIntensity = THREE.MathUtils.lerp(
      techHalf.holoMat.emissiveIntensity,
      targetHoloEmissive,
      0.14
    );

    const targetSky = isDark ? nightSkyTex : daySkyTex;
    if (writingHalf.skyMat.map !== targetSky) {
      writingHalf.skyMat.map = targetSky;
      writingHalf.skyMat.needsUpdate = true;
    }

    ledMaterials.forEach((m) => {
      const targetInt = isDark ? m.userData.nightInt : m.userData.dayInt;
      m.emissiveIntensity = THREE.MathUtils.lerp(m.emissiveIntensity, targetInt, 0.06);
    });

    if (bloomPass) {
      bloomPass.strength = THREE.MathUtils.lerp(bloomPass.strength, isDark ? 0.48 : 0.08, 0.06);
    }

    if (!isFreeExplore) {
      const pose = computeScrollPose();
      currentCamPos.lerp(pose.pos, 0.08);
      currentLookAt.lerp(pose.look, 0.08);
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookAt);

      dioramaRoot.rotation.y = THREE.MathUtils.lerp(dioramaRoot.rotation.y, targetParallax.x, 0.05);
      dioramaRoot.rotation.x = THREE.MathUtils.lerp(dioramaRoot.rotation.x, targetParallax.y, 0.05);
    } else {
      dioramaRoot.rotation.y = THREE.MathUtils.lerp(dioramaRoot.rotation.y, 0, 0.08);
      dioramaRoot.rotation.x = THREE.MathUtils.lerp(dioramaRoot.rotation.x, 0, 0.08);
      controls.update();
    }

    const hTarget = !isFreeExplore ? HIGHLIGHT_TARGETS[activeSectionKey] : null;
    if (hTarget) {
      highlightRing.position.lerp(hTarget, 0.09);
      const pulse = 1.0 + Math.sin(t * 3.2) * 0.07 * animScale;
      highlightRing.scale.setScalar(pulse);
      highlightRingMat.opacity = THREE.MathUtils.lerp(highlightRingMat.opacity, isDark ? 0.46 : 0.34, 0.08);
      highlightRingMat.color.lerp(new THREE.Color(isDark ? '#38e0ff' : '#6c3fd1'), 0.08);
    } else {
      highlightRingMat.opacity = THREE.MathUtils.lerp(highlightRingMat.opacity, 0, 0.1);
    }

    if (time - lastScreenDraw > screenThrottleMs) {
      drawLiveScreens(t);
      lastScreenDraw = time;
    }

    const talkPulse = isHologramTalking ? Math.sin(t * 9) * 0.05 * animScale : 0;
    techHalf.holoFigure.position.y = 0.85 + Math.sin(t * 1.8) * 0.025 * animScale + Math.abs(talkPulse) * 0.3;
    techHalf.holoHead.rotation.y = Math.sin(t * (isHologramTalking ? 3.2 : 0.9)) * 0.1 * animScale;
    techHalf.holoHead.rotation.x = isHologramTalking ? Math.sin(t * 7) * 0.06 * animScale : 0;
    techHalf.holoHelpArm.rotation.x = -1.05 + Math.sin(t * (isHologramTalking ? 5.5 : 2.4)) * (isHologramTalking ? 0.18 : 0.08) * animScale;
    techHalf.holoNode.rotation.y = t * (isHologramTalking ? 2.6 : 1.2) * animScale;
    techHalf.holoNode.rotation.x = t * (isHologramTalking ? 1.8 : 0.8) * animScale;
    techHalf.holoMat.opacity =
      (isHologramTalking ? 0.72 : (isDark ? 0.64 : 0.48)) +
      Math.sin(t * (isHologramTalking ? 14 : 16)) * (isHologramTalking ? 0.09 : 0.025) * animScale;

    techHalf.upperBody.rotation.x = -0.15 + Math.sin(t * 2.1) * 0.015 * animScale;
    techHalf.headPivot.rotation.x = 0.08 + Math.sin(t * 3.8) * 0.02 * animScale;
    techHalf.rightArmPivot.rotation.y = Math.sin(t * 4.5) * 0.05 * animScale;

    techHalf.serverLeds.forEach((led) => {
      const blink = Math.sin(t * 4.8 + led.userData.phase) > 0.1 ? (isDark ? 2.2 : 0.9) : 0.15;
      led.material.emissiveIntensity = blink;
    });

    writingHalf.curtains.forEach((c) => {
      c.pivot.rotation.z = 0.02 + Math.sin(t * 1.1 + c.offset) * 0.03 * animScale;
    });

    techHalf.steamPuffs.forEach((puff) => {
      const cycle = (t * 0.55 + puff.userData.phase) % 1;
      puff.position.y = 0.12 + cycle * 0.14;
      puff.scale.setScalar(0.65 + cycle * 0.85);
      puff.material.opacity = (1 - cycle) * 0.32;
    });

    if (composer) {
      try {
        composer.render();
      } catch {
        composer = null;
        renderer.render(scene, camera);
      }
    } else {
      renderer.render(scene, camera);
    }
  });
} catch (err) {
  console.error('3D initialization error:', err);
  hideLoadingOverlay();
  plainView.classList.add('open');
}
