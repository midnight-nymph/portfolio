// Original Web Audio API lo-fi music generator (starts ONLY on user click)
const CHORD_PROG = [
  [174.61, 220.00, 261.63, 329.63], // Fmaj7
  [164.81, 196.00, 246.94, 293.66], // Em7
  [146.83, 220.00, 261.63, 329.63], // Dm9
  [130.81, 196.00, 246.94, 329.63]  // Cmaj7
];

export function initMusicControls(musicToggle, musicVolume) {
  let audioCtx = null;
  let masterGain = null;
  let filterIn = null;
  let musicPlaying = false;
  let stepTimer = null;
  let stepIdx = 0;

  function ensureAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = parseFloat(musicVolume.value);
    filterIn = audioCtx.createBiquadFilter();
    filterIn.type = 'lowpass';
    filterIn.frequency.value = 1150;
    filterIn.connect(masterGain);
    masterGain.connect(audioCtx.destination);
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

  musicToggle.addEventListener('click', async () => {
    ensureAudio();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    musicPlaying = !musicPlaying;
    if (musicPlaying) {
      musicToggle.textContent = '⏸ Pause Lo-Fi';
      musicToggle.setAttribute('aria-pressed', 'true');
      tick();
      stepTimer = setInterval(tick, 415);
    } else {
      musicToggle.textContent = '🎵 Play Lo-Fi';
      musicToggle.setAttribute('aria-pressed', 'false');
      clearInterval(stepTimer);
    }
  });

  musicVolume.addEventListener('input', () => {
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(parseFloat(musicVolume.value), audioCtx.currentTime, 0.04);
    }
  });
}
