// Original Web Audio API lo-fi music + synthesized rain ambience (starts ONLY on user click)
const CHORD_PROG = [
  [174.61, 220.00, 261.63, 329.63], // Fmaj7
  [164.81, 196.00, 246.94, 293.66], // Em7
  [146.83, 220.00, 261.63, 329.63], // Dm9
  [130.81, 196.00, 246.94, 329.63]  // Cmaj7
];

export function initAudioControls(musicToggle, rainToggle, volumeInput) {
  let audioCtx = null;
  let masterGain = null;
  let filterIn = null;
  let rainGain = null;
  let rainSource = null;

  let musicPlaying = false;
  let rainPlaying = false;
  let isDucked = false;
  let stepTimer = null;
  let stepIdx = 0;

  function applyGain() {
    if (!masterGain || !audioCtx || !volumeInput) return;
    const baseVol = parseFloat(volumeInput.value);
    const target = isDucked ? baseVol * 0.22 : baseVol;
    masterGain.gain.setTargetAtTime(target, audioCtx.currentTime, 0.12);
  }

  function ensureAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    filterIn = audioCtx.createBiquadFilter();
    filterIn.type = 'lowpass';
    filterIn.frequency.value = 1150;
    filterIn.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    rainGain = audioCtx.createGain();
    rainGain.gain.value = 0;
    rainGain.connect(masterGain);
    applyGain();
  }

  function playChord(freqs, dur) {
    const now = audioCtx.currentTime;
    freqs.forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = f + (Math.random() - 0.5) * 0.4;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.075, now + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(filterIn);
      osc.start(now);
      osc.stop(now + dur + 0.05);
    });
  }

  function playKick() {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  function playSoftHat() {
    const now = audioCtx.currentTime;
    const len = audioCtx.sampleRate * 0.045;
    const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 5000;
    const g = audioCtx.createGain();
    g.gain.value = 0.045;
    src.connect(hp);
    hp.connect(g);
    g.connect(masterGain);
    src.start(now);
  }

  function tick() {
    if (!musicPlaying || !audioCtx) return;
    const beatInBar = stepIdx % 8;
    if (beatInBar === 0) {
      playChord(CHORD_PROG[Math.floor(stepIdx / 8) % CHORD_PROG.length], 3.1);
    }
    if (beatInBar === 0 || beatInBar === 3) playKick();
    if (beatInBar % 2 === 1) playSoftHat();
    stepIdx++;
  }

  function startRainBuffer() {
    if (rainSource) return;
    const sr = audioCtx.sampleRate;
    const len = sr * 3;
    const buf = audioCtx.createBuffer(1, len, sr);
    const data = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099;
      b1 = 0.96300 * b1 + white * 0.296;
      b2 = 0.57000 * b2 + white * 1.052;
      const crackle = Math.random() < 0.0008 ? (Math.random() - 0.5) * 0.35 : 0;
      data[i] = (b0 + b1 + b2 + white * 0.18) * 0.06 + crackle;
    }

    rainSource = audioCtx.createBufferSource();
    rainSource.buffer = buf;
    rainSource.loop = true;

    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1800;

    rainSource.connect(lp);
    lp.connect(rainGain);
    rainSource.start();
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', async () => {
      ensureAudio();
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      musicPlaying = !musicPlaying;
      if (musicPlaying) {
        musicToggle.textContent = '⏸ Lo-Fi';
        musicToggle.classList.add('pill-active');
        musicToggle.setAttribute('aria-pressed', 'true');
        tick();
        stepTimer = setInterval(tick, 415);
      } else {
        musicToggle.textContent = '🎵 Lo-Fi';
        musicToggle.classList.remove('pill-active');
        musicToggle.setAttribute('aria-pressed', 'false');
        clearInterval(stepTimer);
      }
    });
  }

  if (rainToggle) {
    rainToggle.addEventListener('click', async () => {
      ensureAudio();
      if (audioCtx.state === 'suspended') await audioCtx.resume();
      startRainBuffer();
      rainPlaying = !rainPlaying;
      if (rainPlaying) {
        rainToggle.classList.add('pill-active');
        rainToggle.setAttribute('aria-pressed', 'true');
        rainGain.gain.setTargetAtTime(0.45, audioCtx.currentTime, 0.25);
      } else {
        rainToggle.classList.remove('pill-active');
        rainToggle.setAttribute('aria-pressed', 'false');
        rainGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.2);
      }
    });
  }

  if (volumeInput) {
    volumeInput.addEventListener('input', applyGain);
  }

  return {
    setDucking(active) {
      isDucked = active;
      applyGain();
    }
  };
}
