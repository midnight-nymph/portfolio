import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createTextPlaqueTexture, createSlateFloorTexture } from './textures.js';

export function buildTechHalf({
  dioramaRoot,
  registerInteractive,
  makeMat,
  cyanLedMat,
  violetLedMat,
  steelMat,
  monitorTex,
  scopeTex
}) {
  // Base Platform (tintable for Light/Dark mode)
  const baseTrayMat = makeMat('#cbd3de', 0.85, 0.05);
  const baseTray = new THREE.Mesh(
    new RoundedBoxGeometry(9.2, 0.16, 6.2, 3, 0.05),
    baseTrayMat
  );
  baseTray.position.set(0, -0.28, 0);
  baseTray.receiveShadow = true;
  registerInteractive(baseTray, 'about', 'Two-Part Workspace');
  dioramaRoot.add(baseTray);

  // Left Floor & Walls (tintable so Light mode is bright and airy!)
  const slateTex = createSlateFloorTexture();
  slateTex.repeat.set(2, 2);
  const leftFloorMat = new THREE.MeshStandardMaterial({
    color: '#cfd8e3',
    map: slateTex,
    roughness: 0.68,
    metalness: 0.08
  });
  const leftFloor = new THREE.Mesh(
    new RoundedBoxGeometry(4.2, 0.22, 5.4, 2, 0.03),
    leftFloorMat
  );
  leftFloor.position.set(-2.1, -0.11, 0);
  leftFloor.receiveShadow = true;
  registerInteractive(leftFloor, 'techlab', 'Tech & Gaming Side');
  dioramaRoot.add(leftFloor);

  const leftWallMat = makeMat('#e1e7f0', 0.85, 0.04);
  const backLeftWall = new THREE.Mesh(new RoundedBoxGeometry(4.3, 3.35, 0.2, 2, 0.03), leftWallMat);
  backLeftWall.position.set(-2.15, 1.65, -2.6);
  backLeftWall.receiveShadow = true;
  registerInteractive(backLeftWall, 'techlab');
  dioramaRoot.add(backLeftWall);

  const sideLeftWall = new THREE.Mesh(new RoundedBoxGeometry(0.2, 3.35, 5.4, 2, 0.03), leftWallMat);
  sideLeftWall.position.set(-4.2, 1.65, 0);
  sideLeftWall.receiveShadow = true;
  registerInteractive(sideLeftWall, 'techlab');
  dioramaRoot.add(sideLeftWall);

  // Tasteful LED Strips
  const ledCoveBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.03, 0.035), cyanLedMat);
  ledCoveBack.position.set(-2.1, 3.12, -2.48);
  registerInteractive(ledCoveBack, 'techlab');
  dioramaRoot.add(ledCoveBack);

  const ledCoveSide = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.03, 5.1), violetLedMat);
  ledCoveSide.position.set(-4.08, 3.12, 0);
  registerInteractive(ledCoveSide, 'gaming');
  dioramaRoot.add(ledCoveSide);

  const ledBaseBack = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.025, 0.03), violetLedMat);
  ledBaseBack.position.set(-2.1, 0.06, -2.48);
  registerInteractive(ledBaseBack, 'techlab');
  dioramaRoot.add(ledBaseBack);

  // Main Desk + Underglow
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-1.65, 0, -1.78);
  dioramaRoot.add(deskGroup);

  const deskTop = new THREE.Mesh(
    new RoundedBoxGeometry(2.35, 0.08, 1.05, 3, 0.025),
    makeMat('#2d3645', 0.55, 0.2)
  );
  deskTop.position.set(0, 0.78, 0);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  registerInteractive(deskTop, 'about');
  deskGroup.add(deskTop);

  const deskLedMat = cyanLedMat.clone();
    const deskUnderglow = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.022, 0.025), deskLedMat);
    deskUnderglow.position.set(0, 0.735, 0.48);
    registerInteractive(deskUnderglow, 'techlab', null, '', 'toggleDeskLed');
    deskGroup.add(deskUnderglow);

  const deskPointLight = new THREE.PointLight('#38e0ff', 0.5, 3.8, 1.7);
  deskPointLight.position.set(0, 0.55, 0.65);
  deskGroup.add(deskPointLight);

  [[-1.05, 0.37, -0.42], [-1.05, 0.37, 0.42], [1.05, 0.37, -0.42], [1.05, 0.37, 0.42]].forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.74, 0.08, 2, 0.012), steelMat);
    leg.position.set(x, y, z);
    leg.castShadow = true;
    registerInteractive(leg, 'techlab');
    deskGroup.add(leg);
  });

  // PC Tower & Monitor/Laptop Setup
  const pcGroup = new THREE.Group();
  pcGroup.position.set(0.88, 0.82, -0.1);
  deskGroup.add(pcGroup);
  const pcCase = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.46, 0.48, 2, 0.015), makeMat('#181f2b', 0.4, 0.45));
  pcCase.position.y = 0.23;
  pcCase.castShadow = true;
  pcGroup.add(pcCase);
  const pcLed = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.36, 0.02), violetLedMat);
  pcLed.position.set(-0.142, 0.23, 0.16);
  pcGroup.add(pcLed);
  registerInteractive(pcGroup, 'projects', 'PC & Laptop Setup');

  const setupGroup = new THREE.Group();
  setupGroup.position.set(-0.08, 0.82, -0.14);
  deskGroup.add(setupGroup);

  const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.16, 12), steelMat);
  monStand.position.set(0.18, 0.08, -0.16);
  setupGroup.add(monStand);
  const monFrame = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.44, 0.025, 2, 0.01), makeMat('#141a24', 0.4, 0.4));
  monFrame.position.set(0.18, 0.33, -0.15);
  monFrame.castShadow = true;
  setupGroup.add(monFrame);
  const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.38), new THREE.MeshBasicMaterial({ map: monitorTex }));
  monScreen.position.set(0.18, 0.33, -0.135);
  setupGroup.add(monScreen);

  const lapMat = makeMat('#2b3544', 0.38, 0.45);
  const lapBase = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.018, 0.3, 2, 0.006), lapMat);
  lapBase.position.set(-0.05, 0.01, 0.22);
  setupGroup.add(lapBase);
  const lapLid = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.28, 0.016, 2, 0.006), lapMat);
  lapLid.position.set(-0.05, 0.145, 0.065);
  lapLid.rotation.x = -0.22;
  setupGroup.add(lapLid);
  const lapScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.24), new THREE.MeshBasicMaterial({ map: monitorTex }));
  lapScreen.position.set(-0.05, 0.145, 0.075);
  lapScreen.rotation.x = -0.22;
  setupGroup.add(lapScreen);
  registerInteractive(setupGroup, 'projects', 'Workstation & Projects');

  // Keyboard & Mousepad
  const kbGroup = new THREE.Group();
  kbGroup.position.set(0.32, 0.825, 0.24);
  deskGroup.add(kbGroup);
  kbGroup.add(new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.006, 0.28, 2, 0.003), makeMat('#262238', 0.85)));
  const kbBoard = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.018, 0.14, 2, 0.005), makeMat('#1a202c', 0.5));
  kbBoard.position.set(-0.04, 0.012, 0);
  kbGroup.add(kbBoard);
  const kbGlow = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.006, 0.12), cyanLedMat);
  kbGlow.position.set(-0.04, 0.022, 0);
  kbGroup.add(kbGlow);
  registerInteractive(kbGroup, 'skills', 'Tools & Skills');

  // Brewed Coffee Maker & Mug
  const coffeeGroup = new THREE.Group();
  coffeeGroup.position.set(-0.88, 0.82, -0.05);
  deskGroup.add(coffeeGroup);

  const brewerBase = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.03, 0.24, 2, 0.01), steelMat);
  brewerBase.position.y = 0.015;
  coffeeGroup.add(brewerBase);
  const brewerTower = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.28, 0.1, 2, 0.01), steelMat);
  brewerTower.position.set(0, 0.16, -0.06);
  coffeeGroup.add(brewerTower);
  const brewerTop = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.06, 0.22, 2, 0.01), makeMat('#2c3442', 0.5));
  brewerTop.position.set(0, 0.29, 0);
  coffeeGroup.add(brewerTop);
  const glassCarafe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.065, 0.075, 0.13, 14),
    new THREE.MeshStandardMaterial({ color: '#3b2012', transparent: true, opacity: 0.82, roughness: 0.15 })
  );
  glassCarafe.position.set(0, 0.095, 0.04);
  coffeeGroup.add(glassCarafe);

  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.1, 16), makeMat('#f2e6d8', 0.35));
  mug.position.set(0.22, 0.05, 0.22);
  mug.castShadow = true;
  coffeeGroup.add(mug);
  const coffeeLiquid = new THREE.Mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.01, 14), makeMat('#2e180e', 0.2));
  coffeeLiquid.position.set(0.22, 0.096, 0.22);
  coffeeGroup.add(coffeeLiquid);

  const steamPuffs = [];
  for (let i = 0; i < 3; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.02, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#fff3e2', transparent: true, opacity: 0.35 })
    );
    p.position.set(0.22, 0.12, 0.22);
    p.userData.phase = i * 2.1;
    coffeeGroup.add(p);
    steamPuffs.push(p);
  }
  registerInteractive(coffeeGroup, 'about', 'Brewed Coffee & Daily Routine');

  // Contact Pad on Main Desk Edge
  const contactPad = new THREE.Group();
  contactPad.position.set(-0.42, 0.83, -1.36);
  dioramaRoot.add(contactPad);
  contactPad.add(new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.018, 0.32, 2, 0.006), steelMat));
  const padScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.28),
    new THREE.MeshBasicMaterial({
      map: createTextPlaqueTexture('CONTACT', ['GitHub • Email', 'Raket.ph'], 'Tap to connect', '#101824', '#38e0ff')
    })
  );
  padScreen.rotation.x = -Math.PI / 2;
  padScreen.position.y = 0.011;
  contactPad.add(padScreen);
  registerInteractive(contactPad, 'contact', 'Contact & Public Links');

  // E-Girl Gamer Avatar in Gaming Chair — TURNED so she is clearly visible!
  const chairRig = new THREE.Group();
  chairRig.position.set(-1.92, 0, -0.96);
  chairRig.rotation.y = -1.35; // Turned clearly toward center/camera & hologram beside her!
  dioramaRoot.add(chairRig);

  const gChairMat = makeMat('#1f2633', 0.72);
  const gTrimMat = makeMat('#a863ff', 0.5);
  const seat = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.08, 0.48, 2, 0.025), gChairMat);
  seat.position.y = 0.44;
  seat.castShadow = true;
  chairRig.add(seat);
  const chairBack = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.72, 0.09, 2, 0.03), gChairMat);
  chairBack.position.set(0, 0.82, 0.21);
  chairBack.castShadow = true;
  chairRig.add(chairBack);
  const chairAccent = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.56, 0.1, 2, 0.02), gTrimMat);
  chairAccent.position.set(0, 0.82, 0.215);
  chairRig.add(chairAccent);
  const chairPedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 10), steelMat);
  chairPedestal.position.y = 0.22;
  chairRig.add(chairPedestal);
  const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 5), steelMat);
  chairBase.position.y = 0.03;
  chairRig.add(chairBase);

  const avatar = new THREE.Group();
  avatar.position.set(0, 0.48, 0.02);
  chairRig.add(avatar);

  const skinMat = makeMat('#eac1a2', 0.7);
  const hairMat = makeMat('#191522', 0.75);
  const streakMat = makeMat('#c47aff', 0.65);
  const hoodieMat = makeMat('#2b2645', 0.85);
  const skirtMat = makeMat('#1a1626', 0.85);

  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.16, 16), skirtMat);
  skirt.position.set(0, 0.06, -0.04);
  avatar.add(skirt);
  [-0.08, 0.08].forEach((lx) => {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.2, 6, 10), skinMat);
    thigh.rotation.x = Math.PI / 2;
    thigh.position.set(lx, 0.05, -0.17);
    avatar.add(thigh);
    const sock = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.26, 6, 10), makeMat('#1c1b29', 0.85));
    sock.position.set(lx, -0.15, -0.3);
    avatar.add(sock);
  });

  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.12, -0.02);
  upperBody.rotation.x = -0.15;
  avatar.add(upperBody);

  const hoodie = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.165, 0.36, 16), hoodieMat);
  hoodie.scale.set(1.12, 1, 0.78);
  hoodie.position.y = 0.2;
  hoodie.castShadow = true;
  upperBody.add(hoodie);

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 10), hoodieMat);
  leftArm.position.set(-0.17, 0.22, -0.14);
  leftArm.rotation.x = 1.05;
  leftArm.rotation.z = -0.15;
  upperBody.add(leftArm);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.17, 0.34, -0.02);
  upperBody.add(rightArmPivot);
  const rightSleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 10), hoodieMat);
  rightSleeve.position.set(0.02, -0.11, -0.14);
  rightSleeve.rotation.x = 1.08;
  rightSleeve.rotation.z = 0.12;
  rightArmPivot.add(rightSleeve);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.46, -0.02);
  headPivot.rotation.x = 0.08;
  headPivot.rotation.y = -0.22; // Slight friendly turn toward camera/viewer!
  upperBody.add(headPivot);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.132, 20, 20), skinMat);
  headMesh.scale.set(0.92, 1.04, 0.96);
  headMesh.position.y = 0.1;
  headMesh.castShadow = true;
  headPivot.add(headMesh);

  // Subtle face features on -Z side so she looks clearly expressive
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#1b141c' });
  [-0.042, 0.042].forEach((ex) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), eyeMat);
    eye.position.set(ex, 0.098, -0.123);
    headPivot.add(eye);
  });
  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.018, 0.004, 6, 12, Math.PI),
    new THREE.MeshBasicMaterial({ color: '#8f4c45' })
  );
  smile.rotation.z = Math.PI;
  smile.position.set(0, 0.056, -0.123);
  headPivot.add(smile);

  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.142, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.62),
    hairMat
  );
  hairCap.position.y = 0.105;
  hairCap.rotation.x = 0.26;
  headPivot.add(hairCap);

  [-0.105, 0.105].forEach((bx, idx) => {
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 14), hairMat);
    bun.position.set(bx, 0.22, 0.04);
    headPivot.add(bun);

    const frontStreak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.22, 8), streakMat);
    frontStreak.rotation.x = Math.PI;
    frontStreak.rotation.z = idx === 0 ? -0.14 : 0.14;
    frontStreak.position.set(bx * 0.95, 0.04, -0.06);
    headPivot.add(frontStreak);
  });

  const hpBand = new THREE.Mesh(new THREE.TorusGeometry(0.146, 0.015, 8, 22, Math.PI), makeMat('#222638', 0.4));
  hpBand.position.set(0, 0.12, 0.01);
  hpBand.rotation.y = Math.PI / 2;
  headPivot.add(hpBand);
  [-0.14, 0.14].forEach((px, idx) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 16), makeMat('#222638', 0.4));
    cup.rotation.z = Math.PI / 2;
    cup.position.set(px, 0.09, 0.01);
    headPivot.add(cup);
    const earCone = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.055, 4), violetLedMat);
    earCone.position.set(idx === 0 ? -0.11 : 0.11, 0.245, 0.01);
    earCone.rotation.z = idx === 0 ? 0.35 : -0.35;
    headPivot.add(earCone);
  });

  registerInteractive(chairRig, 'about', 'About Me');

  // Ceiling-Projected Unnamed Hologram Companion — Placed BESIDE Her (not in front!)
  const ceilingHoloSystem = new THREE.Group();
  ceilingHoloSystem.position.set(-0.78, 0, -1.86);
  dioramaRoot.add(ceilingHoloSystem);

  const ceilingMount = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.12, 20), steelMat);
  ceilingMount.position.y = 3.2;
  ceilingHoloSystem.add(ceilingMount);
  const emitterLens = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20), cyanLedMat);
  emitterLens.position.y = 3.13;
  ceilingHoloSystem.add(emitterLens);

  const projCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.56, 2.35, 20, 1, true),
    new THREE.MeshBasicMaterial({
      color: '#38e0ff',
      transparent: true,
      opacity: 0.065,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    })
  );
  projCone.position.y = 1.95;
  ceilingHoloSystem.add(projCone);

  const holoMat = new THREE.MeshStandardMaterial({
    color: '#52e8ff',
    emissive: '#38e0ff',
    emissiveIntensity: 0.95,
    transparent: true,
    opacity: 0.6,
    roughness: 0.2
  });
  const holoWireMat = new THREE.MeshBasicMaterial({
    color: '#b8f7ff',
    wireframe: true,
    transparent: true,
    opacity: 0.25
  });

  const holoFigure = new THREE.Group();
  holoFigure.position.set(0, 0.85, 0);
  holoFigure.rotation.y = -1.25; // Turned right beside the laptop, facing her & the laptop screen!
  ceilingHoloSystem.add(holoFigure);

  function addHoloMesh(geo, pos, rot = [0, 0, 0], scale = [1, 1, 1], parent = holoFigure) {
    const m = new THREE.Mesh(geo, holoMat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    m.scale.set(...scale);
    m.add(new THREE.Mesh(geo, holoWireMat));
    parent.add(m);
    return m;
  }

  addHoloMesh(new THREE.ConeGeometry(0.18, 0.62, 12), [0, 0.28, 0], [Math.PI, 0, 0], [1, 1, 0.7]);
  addHoloMesh(new THREE.CylinderGeometry(0.145, 0.105, 0.42, 12), [0, 0.72, 0], [0, 0, 0], [1.1, 1, 0.7]);
  addHoloMesh(new THREE.CapsuleGeometry(0.036, 0.28, 6, 8), [-0.19, 0.68, 0.02], [0.1, 0, -0.15]);
  const holoHelpArm = addHoloMesh(
    new THREE.CapsuleGeometry(0.036, 0.3, 6, 8),
    [0.18, 0.74, 0.18],
    [-1.05, 0.25, 0.1]
  );
  const holoNode = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.06, 0),
    new THREE.MeshBasicMaterial({ color: '#ffad66', wireframe: true })
  );
  holoNode.position.set(0.24, 0.72, 0.38);
  holoFigure.add(holoNode);

  const holoHead = new THREE.Group();
  holoHead.position.set(0, 1.04, 0.02);
  holoFigure.add(holoHead);
  addHoloMesh(new THREE.SphereGeometry(0.115, 16, 16), [0, 0, 0], [0, 0, 0], [0.9, 1.06, 0.94], holoHead);
  addHoloMesh(new THREE.CylinderGeometry(0.12, 0.11, 0.08, 14), [0, 0.06, -0.01], [-0.2, 0, 0], [0.95, 1, 0.98], holoHead);

  const holoLight = new THREE.PointLight('#38e0ff', 1.2, 2.8, 1.8);
  holoLight.position.set(0, 1.5, 0.1);
  ceilingHoloSystem.add(holoLight);

  registerInteractive(ceilingHoloSystem, 'ai', 'AI Collaborator (Unnamed Hologram)');

  // Small Server Setup
  const serverGroup = new THREE.Group();
  serverGroup.position.set(-3.45, 0, -1.95);
  dioramaRoot.add(serverGroup);

  const rackFrame = new THREE.Mesh(new RoundedBoxGeometry(0.88, 1.95, 0.48, 2, 0.015), steelMat);
  rackFrame.position.y = 0.975;
  rackFrame.castShadow = true;
  serverGroup.add(rackFrame);

  const serverLeds = [];
  [0.3, 0.72, 1.14, 1.56].forEach((sy, idx) => {
    const unit = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.26, 0.5, 2, 0.01), makeMat('#222c3b', 0.5, 0.45));
    unit.position.y = sy;
    serverGroup.add(unit);
    for (let l = 0; l < 4; l++) {
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.016, 8, 8),
        l % 2 === 0 ? cyanLedMat.clone() : violetLedMat.clone()
      );
      led.position.set(0.14 + l * 0.06, sy + 0.04, 0.255);
      led.userData.phase = idx * 1.4 + l * 0.8;
      serverGroup.add(led);
      serverLeds.push(led);
    }
  });
  registerInteractive(serverGroup, 'techlab', 'Home Server Setup');

  // TESDA CSS NC II Electronics & Repair Bench — WITH CLEAR STURDY LEGS ON THE FLOOR!
  const benchGroup = new THREE.Group();
  benchGroup.position.set(-3.45, 0, -0.05);
  dioramaRoot.add(benchGroup);

  const benchTop = new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.075, 1.75, 2, 0.02), makeMat('#3a4352', 0.62, 0.15));
  benchTop.position.y = 0.76;
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  benchGroup.add(benchTop);

  // Sturdy brushed-steel legs with visible footpads standing firmly at y = 0 + lower crossbar frame!
  const benchLegMat = makeMat('#738091', 0.42, 0.65);
  const footMat = makeMat('#252d38', 0.7);
  [[-0.38, -0.74], [0.38, -0.74], [-0.38, 0.74], [0.38, 0.74]].forEach(([x, z]) => {
    const leg = new THREE.Mesh(new RoundedBoxGeometry(0.09, 0.72, 0.09, 2, 0.012), benchLegMat);
    leg.position.set(x, 0.37, z);
    leg.castShadow = true;
    leg.receiveShadow = true;
    benchGroup.add(leg);

    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.03, 12), footMat);
    foot.position.set(x, 0.015, z);
    benchGroup.add(foot);
  });

  // Lower crossbars connecting the legs so the frame reads cleanly
  [-0.74, 0.74].forEach((z) => {
    const barX = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.045, 0.045), benchLegMat);
    barX.position.set(0, 0.18, z);
    benchGroup.add(barX);
  });
  [-0.38, 0.38].forEach((x) => {
    const barZ = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, 1.48), benchLegMat);
    barZ.position.set(x, 0.18, 0);
    benchGroup.add(barZ);
  });

  const esdMat = new THREE.Mesh(new RoundedBoxGeometry(0.6, 0.008, 0.9, 2, 0.003), makeMat('#173b3f', 0.85));
  esdMat.position.set(0.08, 0.8, 0.05);
  benchGroup.add(esdMat);

  const mobo = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.014, 0.38, 2, 0.004), makeMat('#1c6b54', 0.45));
  mobo.position.set(0.08, 0.81, 0.05);
  benchGroup.add(mobo);

  const scopeBox = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.24, 0.32, 2, 0.012), makeMat('#1e2530', 0.55));
  scopeBox.position.set(-0.18, 0.915, -0.52);
  scopeBox.rotation.y = 0.3;
  benchGroup.add(scopeBox);
  const scopeScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ map: scopeTex }));
  scopeScreen.rotation.y = Math.PI / 2 + 0.3;
  scopeScreen.position.set(-0.03, 0.93, -0.47);
  benchGroup.add(scopeScreen);

  const iron = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.16, 10), makeMat('#e07c3e', 0.5));
  iron.rotation.z = -0.65;
  iron.position.set(0.02, 0.87, -0.2);
  benchGroup.add(iron);
  const ironTip = new THREE.Mesh(
    new THREE.ConeGeometry(0.007, 0.07, 8),
    new THREE.MeshStandardMaterial({ color: '#ff9042', emissive: '#ff5511', emissiveIntensity: 1.8 })
  );
  ironTip.rotation.z = -0.65 + Math.PI;
  ironTip.position.set(0.09, 0.82, -0.2);
  benchGroup.add(ironTip);

  const benchShelf = new THREE.Mesh(new RoundedBoxGeometry(0.35, 0.04, 1.5, 2, 0.01), steelMat);
  benchShelf.position.set(-0.42, 1.65, 0);
  benchGroup.add(benchShelf);
  const benchShelfLed = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, 1.44), cyanLedMat);
  benchShelfLed.position.set(-0.28, 1.625, 0);
  benchGroup.add(benchShelfLed);

  registerInteractive(benchGroup, 'techlab', 'TESDA CSS NC II Electronics & Repair Bench');

  // TESDA CSS NC II Plaque (Larger & Darker High-Contrast Text!)
  const tesdaPlaque = new THREE.Group();
  tesdaPlaque.position.set(-4.08, 2.1, -0.05);
  tesdaPlaque.rotation.y = Math.PI / 2;
  dioramaRoot.add(tesdaPlaque);

  tesdaPlaque.add(new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.78, 0.04, 2, 0.01), steelMat));
  const tFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.02, 0.68),
    new THREE.MeshBasicMaterial({
      map: createTextPlaqueTexture(
        'TESDA CSS NC II',
        ['Computer Systems', 'Servicing'],
        'In progress • Early 2027',
        '#fffaf0',
        '#b85826',
        true
      )
    })
  );
  tFace.position.z = 0.024;
  tesdaPlaque.add(tFace);
  registerInteractive(tesdaPlaque, 'certificates', 'TESDA CSS NC II (In Progress, Target Early 2027)');

  // Gaming Corner (Shifted slightly forward-right so bench legs stay visible!)
  const gamingCorner = new THREE.Group();
  gamingCorner.position.set(-1.75, 0, 1.92);
  dioramaRoot.add(gamingCorner);

  const consoleStand = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.34, 0.44, 2, 0.02), makeMat('#1f2736', 0.65));
  consoleStand.position.set(-0.6, 0.17, 0.1);
  consoleStand.rotation.y = 0.55;
  consoleStand.castShadow = true;
  gamingCorner.add(consoleStand);

  const consoleBox = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.08, 0.22, 2, 0.01), makeMat('#121822', 0.4));
  consoleBox.position.set(-0.48, 0.38, 0.18);
  consoleBox.rotation.y = 0.55;
  gamingCorner.add(consoleBox);
  const consoleLed = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 0.015), cyanLedMat);
  consoleLed.position.set(-0.41, 0.39, 0.24);
  consoleLed.rotation.y = 0.55;
  gamingCorner.add(consoleLed);

  const gameDisplay = new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.48, 0.03, 2, 0.01), steelMat);
  gameDisplay.position.set(-0.68, 0.62, 0.04);
  gameDisplay.rotation.y = 0.55;
  gamingCorner.add(gameDisplay);

  const gameScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.4),
    new THREE.MeshBasicMaterial({
      map: createTextPlaqueTexture(
        'STORY-DRIVEN GAMING',
        ['Detroit:', 'Become Human'],
        'Interactive Narrative',
        '#111726',
        '#38e0ff'
      )
    })
  );
  gameScreen.position.set(-0.665, 0.62, 0.058);
  gameScreen.rotation.y = 0.55;
  gamingCorner.add(gameScreen);

  const beanbag = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 16), makeMat('#423361', 0.88));
  beanbag.scale.set(1.15, 0.62, 1.1);
  beanbag.position.set(0.38, 0.2, 0.1);
  beanbag.castShadow = true;
  gamingCorner.add(beanbag);

  const controller = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.04, 0.1, 2, 0.015), makeMat('#e5ecf2', 0.45));
  controller.position.set(0.05, 0.37, 0.38);
  controller.rotation.y = 0.2;
  gamingCorner.add(controller);

  registerInteractive(gamingCorner, 'gaming', 'Gaming Corner — Detroit: Become Human');

  // Wall Certificates (Larger & Darker High-Contrast Text!) + Roadmap Board
  function addWallCert(x, y, z, titleLines, subText, accentHex, modalTitle) {
    const grp = new THREE.Group();
    grp.position.set(x, y, z);
    dioramaRoot.add(grp);
    const frame = new THREE.Mesh(new RoundedBoxGeometry(1.12, 0.8, 0.045, 2, 0.012), steelMat);
    frame.castShadow = true;
    grp.add(frame);
    const face = new THREE.Mesh(
      new THREE.PlaneGeometry(1.02, 0.7),
      new THREE.MeshBasicMaterial({
        map: createTextPlaqueTexture('CERTIFICATE', titleLines, subText, '#fffaf0', accentHex, true)
      })
    );
    face.position.z = 0.026;
    grp.add(face);
    registerInteractive(grp, 'certificates', modalTitle);
  }

  addWallCert(-2.26, 1.98, -2.49, ['Google Cybersecurity', 'Certificate'], 'Dec 2026', '#6c3fd1', 'Google Cybersecurity Certificate, Dec 2026');
  addWallCert(-1.02, 1.98, -2.49, ['Cisco Introduction', 'to Cybersecurity'], 'Dec 2026', '#007796', 'Cisco Introduction to Cybersecurity, Dec 2026');

  const roadmapBoard = new THREE.Group();
  roadmapBoard.position.set(0.18, 1.85, -2.49);
  dioramaRoot.add(roadmapBoard);
  roadmapBoard.add(new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.95, 0.045, 2, 0.012), makeMat('#5a3d2b', 0.75)));
  const rbFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.84),
    new THREE.MeshBasicMaterial({
      map: createTextPlaqueTexture(
        'ROADMAP',
        ['2026: Cyber Certs', 'Early 2027: CSS NC II'],
        'Target: IT / Security OJT',
        '#171d29',
        '#38e0ff'
      )
    })
  );
  rbFace.position.z = 0.026;
  roadmapBoard.add(rbFace);
  registerInteractive(roadmapBoard, 'roadmap', '2026–2027 Roadmap');

  return {
    baseTrayMat,
    leftFloorMat,
    leftWallMat,
    deskLedMat,
    deskPointLight,
    holoLight,
    holoFigure,
    holoHead,
    holoHelpArm,
    holoNode,
    holoMat,
    upperBody,
    headPivot,
    rightArmPivot,
    serverLeds,
    steamPuffs
  };
}
