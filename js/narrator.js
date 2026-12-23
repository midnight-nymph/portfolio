export function initNarrator({ musicControls, onTalkStateChange }) {
  const bar = document.getElementById('narrator-bar');
  const narrateBtn = document.getElementById('narrate-btn');
  const pauseBtn = document.getElementById('narrate-pause-btn');
  const stopBtn = document.getElementById('narrate-stop-btn');
  const captionsBar = document.getElementById('captions-bar');
  const captionsText = document.getElementById('captions-text');

  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  if (!supported) {
    if (bar) bar.hidden = true;
    return;
  }

  const synth = window.speechSynthesis;
  let state = 'idle'; // 'idle' | 'speaking' | 'paused'
  let sessionId = 0;
  let sentences = [];
  let sentenceIdx = 0;
  let activeUtterance = null; // Keep reference so Chrome/Safari doesn't garbage-collect it
  let cachedVoices = synth.getVoices();

  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', () => {
      cachedVoices = synth.getVoices();
    });
  }

  function pickSafeVoice() {
    if (!cachedVoices || !cachedVoices.length) {
      cachedVoices = synth.getVoices();
    }
    if (!cachedVoices.length) return null;

    return (
      cachedVoices.find((v) => v.default && v.lang.toLowerCase().startsWith('en')) ||
      cachedVoices.find((v) => v.localService && v.lang.toLowerCase().startsWith('en')) ||
      null
    );
  }

  function setTalkVisuals(active) {
    musicControls?.setDucking(active);
    onTalkStateChange?.(active);
  }

  function updateUI() {
    if (state === 'idle') {
      narrateBtn.hidden = false;
      narrateBtn.textContent = '🎙️ Narrate';
      pauseBtn.hidden = true;
      stopBtn.hidden = true;
      captionsBar.hidden = true;
      captionsText.textContent = '';
    } else if (state === 'speaking') {
      narrateBtn.hidden = true;
      pauseBtn.hidden = false;
      pauseBtn.textContent = '⏸ Pause';
      stopBtn.hidden = false;
      captionsBar.hidden = false;
    } else if (state === 'paused') {
      narrateBtn.hidden = true;
      pauseBtn.hidden = false;
      pauseBtn.textContent = '▶ Resume';
      stopBtn.hidden = false;
      captionsBar.hidden = false;
    }
  }

  function getVisibleSection() {
    const sections = Array.from(document.querySelectorAll('.story-section'));
    let best = sections[0] || null;
    let bestOverlap = -1;
    const vh = window.innerHeight;

    for (const sec of sections) {
      const r = sec.getBoundingClientRect();
      const overlap = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
      if (overlap > bestOverlap) {
        bestOverlap = overlap;
        best = sec;
      }
    }
    return best;
  }

  function getSectionSentences(section) {
    if (!section) return [];
    const parts = [];
    const nodes = section.querySelectorAll(
      'h1, h2, .headline-role, p:not(.muted-note), .card-item strong, .skill-tag'
    );

    const skillTexts = [];
    nodes.forEach((el) => {
      if (el.classList.contains('skill-tag')) {
        skillTexts.push(el.textContent.trim());
      } else {
        const text = el.textContent.replace(/\s+/g, ' ').trim();
        if (text) parts.push(text);
      }
    });

    if (skillTexts.length > 0) {
      parts.push('Practiced tools include: ' + skillTexts.join(', ') + '.');
    }

    const split = [];
    parts.forEach((block) => {
      const matches = block.match(/[^.!?]+[.!?]+|[^.!?]+$/g);
      if (matches) {
        matches.forEach((s) => {
          const clean = s.trim();
          if (clean) split.push(clean);
        });
      }
    });
    return split;
  }

  function stopNarration() {
    sessionId++;
    state = 'idle';
    sentences = [];
    sentenceIdx = 0;
    activeUtterance = null;
    if (synth.speaking || synth.pending || synth.paused) {
      synth.cancel();
    }
    setTalkVisuals(false);
    updateUI();
  }

  function speakCurrentSentence(currentSession) {
    if (currentSession !== sessionId || state !== 'speaking') return;

    if (sentenceIdx >= sentences.length) {
      stopNarration();
      return;
    }

    const line = sentences[sentenceIdx];
    captionsText.textContent = line;

    const utter = new window.SpeechSynthesisUtterance(line);
    utter.lang = 'en-US';
    utter.volume = 1;
    utter.rate = 0.98;
    utter.pitch = 1.0;

    const voice = pickSafeVoice();
    if (voice) utter.voice = voice;

    activeUtterance = utter;

    utter.onend = () => {
      if (currentSession !== sessionId) return;
      sentenceIdx++;
      speakCurrentSentence(currentSession);
    };

    utter.onerror = (event) => {
      if (currentSession !== sessionId) return;
      if (event.error === 'interrupted' || event.error === 'canceled') return;

      // Retry once using the OS default voice if a specific voice failed
      if (utter.voice) {
        utter.voice = null;
        synth.speak(utter);
        return;
      }

      setTalkVisuals(false);
      state = 'paused';
      updateUI();
      captionsText.textContent = `${line} (Voice playback unavailable in this browser—captions only.)`;
    };

    if (synth.paused) synth.resume();
    synth.speak(utter);
  }

  narrateBtn.addEventListener('click', () => {
    const visibleSec = getVisibleSection();
    const lines = getSectionSentences(visibleSec);
    if (!lines.length) return;

    sessionId++;
    const thisSession = sessionId;

    sentences = lines;
    sentenceIdx = 0;
    state = 'speaking';
    updateUI();
    setTalkVisuals(true);

    // Only cancel if already speaking/pending, then wait briefly so Chrome doesn't drop the new utterance
    if (synth.speaking || synth.pending || synth.paused) {
      synth.cancel();
      setTimeout(() => speakCurrentSentence(thisSession), 75);
    } else {
      // Speak synchronously on first click so mobile Safari/Chrome allows audio in the user gesture
      speakCurrentSentence(thisSession);
    }
  });

  pauseBtn.addEventListener('click', () => {
    if (state === 'speaking') {
      synth.pause();
      state = 'paused';
      setTalkVisuals(false);
      updateUI();
    } else if (state === 'paused') {
      synth.resume();
      state = 'speaking';
      setTalkVisuals(true);
      updateUI();
    }
  });

  stopBtn.addEventListener('click', stopNarration);
  window.addEventListener('beforeunload', () => synth.cancel());

  updateUI();
}
