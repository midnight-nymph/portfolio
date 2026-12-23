import * as THREE from 'three';

export function createTextPlaqueTexture(topTag, titleLines, subText, bgHex = '#141c28', accentHex = '#38e0ff', isCert = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 360;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 360);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = isCert ? 10 : 8;
  ctx.strokeRect(16, 16, 480, 328);

  const isLightPaper = bgHex === '#fff9ee' || bgHex === '#fffaf0';

  ctx.fillStyle = isCert ? '#1c1410' : accentHex;
  ctx.font = isCert ? 'bold 24px monospace' : 'bold 20px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(topTag, 256, isCert ? 72 : 74);

  ctx.fillStyle = isLightPaper ? '#0e0907' : '#ffffff';
  ctx.font = isCert ? 'bold 34px system-ui, sans-serif' : 'bold 26px system-ui, sans-serif';
  titleLines.forEach((line, i) => ctx.fillText(line, 256, (isCert ? 154 : 152) + i * (isCert ? 42 : 36)));

  ctx.fillStyle = isLightPaper ? '#1a120d' : '#b8d4e3';
  ctx.font = isCert ? 'bold 24px monospace' : 'bold 20px monospace';
  ctx.fillText(subText, 256, isCert ? 292 : 282);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWoodPlankTexture(baseHex, grainHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  const h = 512 / 9;

  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,230,0.06)' : 'rgba(60,30,15,0.06)';
    ctx.fillRect(0, i * h, 512, h);
    ctx.strokeStyle = grainHex;
    ctx.lineWidth = 1.5;
    for (let g = 0; g < 6; g++) {
      const y = i * h + (g + 0.5) * (h / 6);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y + 3, 340, y - 3, 512, y);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(55,30,15,0.18)';
    ctx.fillRect(0, i * h, 512, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Neutral light base so Light/Dark material.color tinting works cleanly in both modes
export function createSlateFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#e8edf2';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(40,55,75,0.22)';
  ctx.lineWidth = 3;
  for (let p = 128; p < 512; p += 128) {
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createSkyTex(mode) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);

  if (mode === 'day') {
    g.addColorStop(0, '#9ad0f0');
    g.addColorStop(0.6, '#d9eef8');
    g.addColorStop(1, '#fff3dc');
  } else {
    g.addColorStop(0, '#070b1a');
    g.addColorStop(0.6, '#141e38');
    g.addColorStop(1, '#262b4f');
  }

  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLiveScreens() {
  const monitorCanvas = document.createElement('canvas');
  monitorCanvas.width = 320;
  monitorCanvas.height = 190;
  const monitorCtx = monitorCanvas.getContext('2d');
  const monitorTex = new THREE.CanvasTexture(monitorCanvas);
  monitorTex.colorSpace = THREE.SRGBColorSpace;

  const scopeCanvas = document.createElement('canvas');
  scopeCanvas.width = 200;
  scopeCanvas.height = 130;
  const scopeCtx = scopeCanvas.getContext('2d');
  const scopeTex = new THREE.CanvasTexture(scopeCanvas);
  scopeTex.colorSpace = THREE.SRGBColorSpace;

  function drawLiveScreens(t) {
    monitorCtx.fillStyle = '#0c1220';
    monitorCtx.fillRect(0, 0, 320, 190);
    monitorCtx.fillStyle = '#182238';
    monitorCtx.fillRect(0, 0, 320, 20);
    monitorCtx.fillStyle = '#38e0ff';
    monitorCtx.fillRect(10, 6, 48, 8);
    monitorCtx.fillStyle = '#b57bff';
    monitorCtx.fillRect(64, 6, 36, 8);

    for (let i = 0; i < 6; i++) {
      monitorCtx.fillStyle = i % 2 === 0 ? '#38e0ff' : '#ff9c5c';
      monitorCtx.fillRect(14, 34 + i * 19, 55 + ((i * 41) % 120), 6);
    }

    monitorCtx.fillStyle = '#111a2d';
    monitorCtx.fillRect(200, 32, 106, 142);
    for (let b = 0; b < 8; b++) {
      const h = 16 + Math.abs(Math.sin(t * 3.5 + b * 0.7)) * 74;
      monitorCtx.fillStyle = b % 2 === 0 ? '#b57bff' : '#38e0ff';
      monitorCtx.fillRect(210 + b * 11, 158 - h, 7, h);
    }
    monitorTex.needsUpdate = true;

    scopeCtx.fillStyle = '#071412';
    scopeCtx.fillRect(0, 0, 200, 130);
    scopeCtx.strokeStyle = '#4ef2b8';
    scopeCtx.lineWidth = 2.5;
    scopeCtx.beginPath();
    for (let x = 0; x <= 200; x += 4) {
      const y = 65 + Math.sin(x * 0.065 + t * 5) * 28 * Math.cos(x * 0.02 - t);
      if (x === 0) scopeCtx.moveTo(x, y);
      else scopeCtx.lineTo(x, y);
    }
    scopeCtx.stroke();
    scopeTex.needsUpdate = true;
  }

  drawLiveScreens(0);
  return { monitorTex, scopeTex, drawLiveScreens };
}
