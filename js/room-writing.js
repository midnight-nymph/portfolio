import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createTextPlaqueTexture, createWoodPlankTexture } from './textures.js';

export function buildWritingHalf({
  dioramaRoot,
  registerInteractive,
  makeMat,
  warmLedMat,
  daySkyTex
}) {
  // Warm Oak Floor
  const oakTex = createWoodPlankTexture('#cfa176', 'rgba(85,48,20,0.22)');
  oakTex.repeat.set(2, 2);
  const rightFloor = new THREE.Mesh(
    new RoundedBoxGeometry(4.2, 0.22, 5.4, 2, 0.03),
    new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.78 })
  );
  rightFloor.position.set(2.1, -0.11, 0);
  rightFloor.receiveShadow = true;
  registerInteractive(rightFloor, 'reading', 'Reading & Writing Side');
  dioramaRoot.add(rightFloor);

  // Creamy Vintage Wall around Dreamy Arched/Tall Window
  const rightWallMat = makeMat('#efe5d6', 0.9, 0.02);
  [
    [4.2, 1.1, 0.2, 2.1, 0.55, -2.6],
    [4.2, 0.7, 0.2, 2.1, 3.0, -2.6],
    [1.75, 1.55, 0.2, 0.875, 1.875, -2.6],
    [1.15, 1.55, 0.2, 3.625, 1.875, -2.6]
  ].forEach(([w, h, d, x, y, z]) => {
    const wSeg = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.02), rightWallMat);
    wSeg.position.set(x, y, z);
    wSeg.receiveShadow = true;
    registerInteractive(wSeg, 'reading');
    dioramaRoot.add(wSeg);
  });

  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.88, 0.03), makeMat('#d8e0cd', 0.88));
  wainscot.position.set(2.1, 0.44, -2.48);
  registerInteractive(wainscot, 'writing');
  dioramaRoot.add(wainscot);

  const skyMat = new THREE.MeshBasicMaterial({ map: daySkyTex });
  const cottageSky = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.8), skyMat);
  cottageSky.position.set(2.4, 1.875, -2.82);
  registerInteractive(cottageSky, 'reading');
  dioramaRoot.add(cottageSky);

  const winWoodMat = makeMat('#8d6245', 0.75);
  const winSill = new THREE.Mesh(new RoundedBoxGeometry(1.48, 0.06, 0.34, 2, 0.015), winWoodMat);
  winSill.position.set(2.4, 1.1, -2.56);
  registerInteractive(winSill, 'reading');
  dioramaRoot.add(winSill);

  const curtains = [];
  [1.76, 3.04].forEach((cx, i) => {
    const piv = new THREE.Group();
    piv.position.set(cx, 2.75, -2.42);
    const cloth = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.65, 12), makeMat('#f8f1e4', 0.92));
    cloth.scale.set(1.2, 1, 0.45);
    cloth.position.y = -0.82;
    piv.add(cloth);
    registerInteractive(piv, 'reading');
    dioramaRoot.add(piv);
    curtains.push({ pivot: piv, offset: i * 1.5 });
  });

  const rightCove = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.025, 0.03), warmLedMat);
  rightCove.position.set(2.1, 3.12, -2.48);
  registerInteractive(rightCove, 'writing');
  dioramaRoot.add(rightCove);

  // Soft Woven Rug
  const cottageRug = new THREE.Mesh(
    new RoundedBoxGeometry(3.2, 0.024, 3.6, 2, 0.015),
    makeMat('#e7dcc9', 0.95)
  );
  cottageRug.position.set(2.25, 0.012, 0.15);
  cottageRug.receiveShadow = true;
  registerInteractive(cottageRug, 'reading');
  dioramaRoot.add(cottageRug);

  // Vintage Writing Desk & Novel ("Ang Pagkatuyo ng mga Rosas")
  const writingDesk = new THREE.Group();
  writingDesk.position.set(1.55, 0, -1.78);
  dioramaRoot.add(writingDesk);

  const oakDeskMat = makeMat('#a87954', 0.72);
  const wTop = new THREE.Mesh(new RoundedBoxGeometry(1.55, 0.075, 0.88, 3, 0.022), oakDeskMat);
  wTop.position.y = 0.76;
  wTop.castShadow = true;
  wTop.receiveShadow = true;
  writingDesk.add(wTop);

  [[-0.68, 0.37, -0.34], [0.68, 0.37, -0.34], [-0.68, 0.37, 0.34], [0.68, 0.37, 0.34]].forEach(([x, y, z]) => {
    const wLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.022, 0.74, 10), oakDeskMat);
    wLeg.position.set(x, y, z);
    wLeg.castShadow = true;
    writingDesk.add(wLeg);
  });

  const vLampGroup = new THREE.Group();
  writingDesk.add(vLampGroup);
  const vLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.035, 16), makeMat('#c49854', 0.4, 0.55));
  vLampBase.position.set(-0.52, 0.815, -0.2);
  vLampGroup.add(vLampBase);
  const vLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.34, 10), makeMat('#c49854', 0.4, 0.55));
  vLampStem.position.set(-0.52, 0.99, -0.2);
  vLampGroup.add(vLampStem);
  const vShadeMat = new THREE.MeshStandardMaterial({
    color: '#fff2dc',
    emissive: '#ffbd6b',
    emissiveIntensity: 0.35,
    roughness: 0.85,
    side: THREE.DoubleSide
  });
  const vShade = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.18, 0.18, 16, 1, true), vShadeMat);
  vShade.position.set(-0.52, 1.18, -0.2);
  vLampGroup.add(vShade);

  const writingWarmLight = new THREE.PointLight('#ffbe78', 0.8, 3.6, 1.7);
  writingWarmLight.position.set(-0.52, 1.12, -0.15);
  writingDesk.add(writingWarmLight);

  const manuscript = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.022, 0.34, 2, 0.006), makeMat('#fff8ec', 0.88));
  manuscript.position.set(0.02, 0.81, 0.04);
  manuscript.rotation.y = -0.08;
  writingDesk.add(manuscript);

  const novelTitleLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.42, 0.28),
    new THREE.MeshBasicMaterial({
      map: createTextPlaqueTexture(
        'NOVEL • JUL 2026',
        ['Ang Pagkatuyo', 'ng mga Rosas'],
        'Wattpad & AO3',
        '#fff9ee',
        '#b85826'
      )
    })
  );
  novelTitleLabel.rotation.x = -Math.PI / 2;
  novelTitleLabel.rotation.z = -0.08;
  novelTitleLabel.position.set(0.02, 0.824, 0.04);
  writingDesk.add(novelTitleLabel);

  // Dried Rose Vase
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 0.18, 14), makeMat('#d9ccb8', 0.6));
  vase.position.set(0.52, 0.885, -0.16);
  vase.castShadow = true;
  writingDesk.add(vase);
  [-0.02, 0.02].forEach((rx, idx) => {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.18, 6), makeMat('#6b634b', 0.9));
    stem.position.set(0.52 + rx, 1.03, -0.16 + rx);
    stem.rotation.z = idx === 0 ? 0.2 : -0.18;
    writingDesk.add(stem);
    const rose = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), makeMat('#9c5652', 0.85));
    rose.position.set(0.52 + rx * 2, 1.11, -0.16 + rx);
    writingDesk.add(rose);
  });

  const wChair = new THREE.Mesh(new RoundedBoxGeometry(0.44, 0.05, 0.42, 2, 0.018), oakDeskMat);
  wChair.position.set(0, 0.43, 0.72);
  wChair.castShadow = true;
  writingDesk.add(wChair);
  const wChairBack = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.36, 0.04, 2, 0.015), oakDeskMat);
  wChairBack.position.set(0, 0.64, 0.91);
  writingDesk.add(wChairBack);
  [[-0.18, 0.21, 0.54], [0.18, 0.21, 0.54], [-0.18, 0.21, 0.9], [0.18, 0.21, 0.9]].forEach(([x, y, z]) => {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.018, 0.42, 8), oakDeskMat);
    l.position.set(x, y, z);
    writingDesk.add(l);
  });

  registerInteractive(writingDesk, 'writing', 'Writing Desk — Ang Pagkatuyo ng mga Rosas');

  registerInteractive(vLampGroup, 'writing', null, '', 'toggleWritingLamp');

  // Wooden Bookshelves + Shelf Lights + "1984" Text-Only Plaque
  const bookshelf = new THREE.Group();
  bookshelf.position.set(3.55, 0, -2.05);
  dioramaRoot.add(bookshelf);

  const shelfMat = makeMat('#946744', 0.75);
  [-0.48, 0.48].forEach((sx) => {
    const side = new THREE.Mesh(new RoundedBoxGeometry(0.055, 2.2, 0.4, 2, 0.014), shelfMat);
    side.position.set(sx, 1.1, 0);
    side.castShadow = true;
    bookshelf.add(side);
  });
  [0.08, 0.66, 1.24, 1.82, 2.18].forEach((sy) => {
    const p = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.045, 0.4, 2, 0.012), shelfMat);
    p.position.set(0, sy, 0);
    p.castShadow = true;
    bookshelf.add(p);
    if (sy > 0.1 && sy < 2.1) {
      const sLed = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.015, 0.02), warmLedMat);
      sLed.position.set(0, sy - 0.03, 0.15);
      bookshelf.add(sLed);
    }
  });
  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(0.96, 2.16, 0.03), makeMat('#754f34', 0.85));
  shelfBack.position.set(0, 1.1, -0.19);
  bookshelf.add(shelfBack);

  const litColors = ['#9c5a50', '#6d8267', '#c29258', '#56647a', '#b58a7a', '#e3d3bc'];
  [0.7, 1.28].forEach((rowY, rIdx) => {
    for (let b = 0; b < 8; b++) {
      const bh = 0.25 + ((b + rIdx) % 3) * 0.04;
      const bk = new THREE.Mesh(
        new RoundedBoxGeometry(0.072, bh, 0.25, 2, 0.01),
        makeMat(litColors[(b + rIdx * 2) % litColors.length], 0.84)
      );
      bk.position.set(-0.37 + b * 0.1, rowY + bh / 2 - 0.02, 0.02);
      if (b === 7 && rIdx === 0) bk.rotation.z = 0.16;
      bk.castShadow = true;
      bookshelf.add(bk);
    }
  });

  const bookPlaque = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.42),
    new THREE.MeshBasicMaterial({
      map: createTextPlaqueTexture(
        'DYSTOPIAN & LITERARY',
        ['1984'],
        'Reading Shelf',
        '#fff9ee',
        '#8f4938'
      )
    })
  );
  bookPlaque.position.set(0, 1.98, 0.14);
  bookshelf.add(bookPlaque);

  const shelfPot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.14, 12), makeMat('#b8684e', 0.85));
  shelfPot.position.set(-0.22, 2.27, 0.04);
  bookshelf.add(shelfPot);
  for (let i = 0; i < 6; i++) {
    const lf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), makeMat('#658a58', 0.8));
    lf.scale.set(0.7, 1.4, 0.4);
    lf.position.set(-0.22 + Math.cos(i) * 0.08, 2.34 - (i > 3 ? (i - 3) * 0.09 : 0), 0.08 + Math.sin(i) * 0.06);
    bookshelf.add(lf);
  }

  registerInteractive(bookshelf, 'reading', 'Bookshelves — 1984 & Literature');

  // Cozy Reading Nook
  const nookGroup = new THREE.Group();
  nookGroup.position.set(2.85, 0, 1.15);
  nookGroup.rotation.y = -0.7;
  dioramaRoot.add(nookGroup);

  const nookChairMat = makeMat('#8d9c80', 0.92);
  const nookSeat = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.34, 0.84, 3, 0.08), nookChairMat);
  nookSeat.position.y = 0.22;
  nookSeat.castShadow = true;
  nookSeat.receiveShadow = true;
  nookGroup.add(nookSeat);
  const nookBack = new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.56, 0.24, 3, 0.08), nookChairMat);
  nookBack.position.set(0, 0.52, 0.32);
  nookBack.castShadow = true;
  nookGroup.add(nookBack);
  [-0.36, 0.36].forEach((ax) => {
    const arm = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.36, 0.78, 3, 0.06), nookChairMat);
    arm.position.set(ax, 0.36, 0.04);
    arm.castShadow = true;
    nookGroup.add(arm);
  });
  const pillow = new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.32, 0.14, 3, 0.05), makeMat('#e8d5bd', 0.92));
  pillow.position.set(-0.08, 0.48, 0.14);
  pillow.rotation.set(-0.22, 0.2, 0.12);
  nookGroup.add(pillow);

  const sideTable = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 20), oakDeskMat);
  sideTable.position.set(-0.78, 0.48, -0.1);
  sideTable.castShadow = true;
  nookGroup.add(sideTable);
  const sideLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.46, 12), oakDeskMat);
  sideLeg.position.set(-0.78, 0.23, -0.1);
  nookGroup.add(sideLeg);
  const tableBook = new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.04, 0.28, 2, 0.008), makeMat('#753d37', 0.85));
  tableBook.position.set(-0.76, 0.52, -0.08);
  tableBook.rotation.y = 0.3;
  nookGroup.add(tableBook);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.12, 12), warmLedMat);
  lantern.position.set(-0.84, 0.56, -0.2);
  nookGroup.add(lantern);

  registerInteractive(nookGroup, 'reading', 'Cozy Reading Nook');

  return { skyMat, curtains, writingWarmLight, vShadeMat };
}
