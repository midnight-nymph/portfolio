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

  // Hide narration controls if browser doesn't support Web Speech API
  if (!supported) {
    if (bar) bar.hidden = true;
    return;
  }

  const synth = window.speechSynthesis;
  let state = 'idle'; // 'idle' | 'speaking' | 'paused'
  let sessionId = 0;
  let sentences = [];
  let sentenceIdx = 0;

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

  // Find whichever .story-section currently occupies the most of the viewport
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

  // Extract clean, speakable sentences from a story section (skipping "01 //")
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

    // Split longer paragraphs into sentences so captions update smoothly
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
    synth.cancel();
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

    const utter = new SpeechSynthesisUtterance(line);
    utter.rate = 0.98;
    utter.pitch = 1.0;

    const voices = synth.getVoices();
    const enVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
    if (enVoice) utter.voice = enVoice;

    utter.onend = () => {
      if (currentSession !== sessionId) return;
      sentenceIdx++;
      speakCurrentSentence(currentSession);
    };

    utter.onerror = () => {
      if (currentSession !== sessionId) return;
      stopNarration();
    };

    synth.speak(utter);
  }

  narrateBtn.addEventListener('click', () => {
    const visibleSec = getVisibleSection();
    const lines = getSectionSentences(visibleSec);
    if (!lines.length) return;

    sessionId++;
    const thisSession = sessionId;
    synth.cancel();

    sentences = lines;
    sentenceIdx = 0;
    state = 'speaking';
    updateUI();
    setTalkVisuals(true);
    speakCurrentSentence(thisSession);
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
