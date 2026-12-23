export function initNarrator({ audioControls, onTalkStateChange }) {
  const bar = document.getElementById('narrator-bar');
  const narrateBtn = document.getElementById('narrate-btn');
  const tourBtn = document.getElementById('tour-btn');
  const pauseBtn = document.getElementById('narrate-pause-btn');
  const stopBtn = document.getElementById('narrate-stop-btn');
  const settingsBtn = document.getElementById('narrate-settings-btn');
  const popover = document.getElementById('narrator-popover');
  const voiceSelect = document.getElementById('narrate-voice');
  const rateSelect = document.getElementById('narrate-rate');
  const testBtn = document.getElementById('narrate-test-btn');
  const voiceStatus = document.getElementById('narrate-voice-status');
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
  let tourActive = false;
  let sessionId = 0;
  let sentences = [];
  let sentenceIdx = 0;
  let activeSection = null;
  let activeUtterance = null;
  let cachedVoices = [];
  let startWatchdog = null;
  let captionTimer = null;
  let captionsOnlyMode = false;

  function populateVoices() {
    cachedVoices = synth.getVoices();
    if (voiceStatus) {
      voiceStatus.textContent = cachedVoices.length
        ? `${cachedVoices.length} voice${cachedVoices.length === 1 ? '' : 's'} ready`
        : '0 OS voices found';
    }
    if (!voiceSelect) return;

    const prev = voiceSelect.value;
    voiceSelect.innerHTML = '<option value="">System Default</option>';
    const ordered = [
      ...cachedVoices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en')),
      ...cachedVoices.filter((v) => !v.lang || !v.lang.toLowerCase().startsWith('en'))
    ];
    ordered.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v.name;
      opt.textContent = `${v.name} (${v.lang})`;
      voiceSelect.appendChild(opt);
    });
    if (prev) voiceSelect.value = prev;
  }

  populateVoices();
  if (typeof synth.addEventListener === 'function') {
    synth.addEventListener('voiceschanged', populateVoices);
  }

  function clearTimers() {
    clearTimeout(startWatchdog);
    clearTimeout(captionTimer);
  }

  function setTalkVisuals(active) {
    audioControls?.setDucking(active);
    onTalkStateChange?.(active);
  }

  function updateUI() {
    tourBtn.classList.toggle('pill-active', tourActive);
    tourBtn.setAttribute('aria-pressed', String(tourActive));

    if (state === 'idle') {
      narrateBtn.hidden = false;
      tourBtn.hidden = false;
      pauseBtn.hidden = true;
      stopBtn.hidden = true;
      captionsBar.hidden = true;
      captionsText.textContent = '';
    } else if (state === 'speaking') {
      narrateBtn.hidden = true;
      tourBtn.hidden = true;
      pauseBtn.hidden = false;
      pauseBtn.textContent = '⏸ Pause';
      stopBtn.hidden = false;
      captionsBar.hidden = false;
    } else if (state === 'paused') {
      narrateBtn.hidden = true;
      tourBtn.hidden = true;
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
      if (el.closest('.sop-details')) return;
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
    clearTimers();
    state = 'idle';
    tourActive = false;
    captionsOnlyMode = false;
    sentences = [];
    sentenceIdx = 0;
    activeUtterance = null;
    try { synth.cancel(); } catch {}
    setTalkVisuals(false);
    updateUI();
  }

  function handleSectionFinished(currentSession) {
    if (currentSession !== sessionId) return;
    if (tourActive && activeSection) {
      const all = Array.from(document.querySelectorAll('.story-section'));
      const nextIdx = all.indexOf(activeSection) + 1;
      if (nextIdx > 0 && nextIdx < all.length) {
        const nextSec = all[nextIdx];
        setTalkVisuals(false);
        captionsText.textContent = 'Moving to next section...';
        nextSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        captionTimer = setTimeout(() => {
          if (currentSession === sessionId && tourActive && state === 'speaking') {
            startSection(nextSec, true);
          }
        }, 1150);
        return;
      }
    }
    stopNarration();
  }

  function runTimedCaptionStep(currentSession, line) {
    if (currentSession !== sessionId || state !== 'speaking') return;
    captionsText.textContent = `${line} (No browser TTS voice—timed captions)`;
    const ms = Math.min(7000, Math.max(2200, line.length * 75));
    captionTimer = setTimeout(() => {
      if (currentSession !== sessionId || state !== 'speaking') return;
      sentenceIdx++;
      speakCurrentSentence(currentSession);
    }, ms);
  }

  function speakCurrentSentence(currentSession) {
    if (currentSession !== sessionId || state !== 'speaking') return;
    clearTimers();

    if (sentenceIdx >= sentences.length) {
      handleSectionFinished(currentSession);
      return;
    }

    const line = sentences[sentenceIdx];

    if (captionsOnlyMode) {
      runTimedCaptionStep(currentSession, line);
      return;
    }

    captionsText.textContent = line;

    const utter = new window.SpeechSynthesisUtterance(line);
    utter.lang = 'en-US';
    utter.volume = 1;
    utter.rate = parseFloat(rateSelect?.value || '1');
    utter.pitch = 1.0;

    // Only assign a voice if the visitor explicitly chose one; otherwise let OS default handle it
    if (voiceSelect && voiceSelect.value) {
      const chosen = cachedVoices.find((v) => v.name === voiceSelect.value);
      if (chosen) utter.voice = chosen;
    }

    activeUtterance = utter;
    let started = false;

    utter.onstart = () => {
      if (currentSession !== sessionId) return;
      started = true;
      clearTimeout(startWatchdog);
    };

    utter.onend = () => {
      if (currentSession !== sessionId) return;
      clearTimeout(startWatchdog);
      sentenceIdx++;
      speakCurrentSentence(currentSession);
    };

    utter.onerror = (event) => {
      if (currentSession !== sessionId) return;
      clearTimeout(startWatchdog);
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      captionsOnlyMode = true;
      runTimedCaptionStep(currentSession, line);
    };

    // If browser speech engine stays silent for 1.8s, fall back to timed captions automatically
    startWatchdog = setTimeout(() => {
      if (!started && currentSession === sessionId && state === 'speaking') {
        try { synth.cancel(); } catch {}
        captionsOnlyMode = true;
        runTimedCaptionStep(currentSession, line);
      }
    }, 1800);

    try {
      if (synth.paused) synth.resume();
      synth.speak(utter);
    } catch {
      clearTimeout(startWatchdog);
      captionsOnlyMode = true;
      runTimedCaptionStep(currentSession, line);
    }
  }

  function startSection(sectionEl, keepTour = false) {
    const lines = getSectionSentences(sectionEl);
    if (!lines.length) return;

    sessionId++;
    const thisSession = sessionId;
    clearTimers();
    activeSection = sectionEl;
    tourActive = keepTour;
    captionsOnlyMode = false;
    sentences = lines;
    sentenceIdx = 0;
    state = 'speaking';
    updateUI();
    setTalkVisuals(true);

    // Clear only if already active; speak synchronously on fresh click so mobile browsers allow audio
    if (synth.speaking || synth.pending) {
      synth.cancel();
      setTimeout(() => speakCurrentSentence(thisSession), 60);
    } else {
      speakCurrentSentence(thisSession);
    }
  }

  narrateBtn.addEventListener('click', () => startSection(getVisibleSection(), false));
  tourBtn.addEventListener('click', () => startSection(getVisibleSection(), true));

  // Cancel-and-resume-at-sentence is much more reliable than synth.pause() on Chrome & Android
  pauseBtn.addEventListener('click', () => {
    if (state === 'speaking') {
      sessionId++;
      clearTimers();
      try { synth.cancel(); } catch {}
      state = 'paused';
      setTalkVisuals(false);
      updateUI();
    } else if (state === 'paused') {
      sessionId++;
      const thisSession = sessionId;
      state = 'speaking';
      updateUI();
      setTalkVisuals(true);
      speakCurrentSentence(thisSession);
    }
  });

  stopBtn.addEventListener('click', stopNarration);

  settingsBtn.addEventListener('click', () => {
    populateVoices();
    const isHidden = popover.hidden;
    popover.hidden = !isHidden;
    settingsBtn.setAttribute('aria-expanded', String(isHidden));
  });

  if (testBtn) {
    testBtn.addEventListener('click', () => {
      populateVoices();
      const testUtter = new window.SpeechSynthesisUtterance('Hologram narrator online.');
      testUtter.lang = 'en-US';
      testUtter.volume = 1;
      testUtter.rate = parseFloat(rateSelect?.value || '1');
      if (voiceSelect && voiceSelect.value) {
        const chosen = cachedVoices.find((v) => v.name === voiceSelect.value);
        if (chosen) testUtter.voice = chosen;
      }
      if (synth.paused) synth.resume();
      synth.speak(testUtter);
    });
  }

  window.addEventListener('beforeunload', () => {
    try { synth.cancel(); } catch {}
  });

  updateUI();
}
