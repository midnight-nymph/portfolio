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

  function populateVoices() {
    cachedVoices = synth.getVoices();
    if (!voiceSelect) return;
    const prev = voiceSelect.value;
    voiceSelect.innerHTML = '<option value="">Device Default</option>';
    const englishFirst = [
      ...cachedVoices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en')),
      ...cachedVoices.filter((v) => !v.lang || !v.lang.toLowerCase().startsWith('en'))
    ];
    englishFirst.forEach((v) => {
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

  function pickVoice() {
    if (voiceSelect && voiceSelect.value) {
      const chosen = cachedVoices.find((v) => v.name === voiceSelect.value);
      if (chosen) return chosen;
    }
    return (
      cachedVoices.find((v) => v.default && v.lang.toLowerCase().startsWith('en')) ||
      cachedVoices.find((v) => v.localService && v.lang.toLowerCase().startsWith('en')) ||
      null
    );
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
    state = 'idle';
    tourActive = false;
    sentences = [];
    sentenceIdx = 0;
    activeUtterance = null;
    if (synth.speaking || synth.pending || synth.paused) synth.cancel();
    setTalkVisuals(false);
    updateUI();
  }

  function speakCurrentSentence(currentSession) {
    if (currentSession !== sessionId || state !== 'speaking') return;

    if (sentenceIdx >= sentences.length) {
      if (tourActive && activeSection) {
        const all = Array.from(document.querySelectorAll('.story-section'));
        const nextIdx = all.indexOf(activeSection) + 1;
        if (nextIdx > 0 && nextIdx < all.length) {
          const nextSec = all[nextIdx];
          setTalkVisuals(false);
          captionsText.textContent = 'Moving to next section...';
          nextSec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          setTimeout(() => {
            if (currentSession === sessionId && tourActive && state === 'speaking') {
              startSection(nextSec, true);
            }
          }, 1150);
          return;
        }
      }
      stopNarration();
      return;
    }

    const line = sentences[sentenceIdx];
    captionsText.textContent = line;

    const utter = new window.SpeechSynthesisUtterance(line);
    utter.lang = 'en-US';
    utter.volume = 1;
    utter.rate = parseFloat(rateSelect?.value || '1');
    utter.pitch = 1.0;

    const voice = pickVoice();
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
      if (utter.voice) {
        utter.voice = null;
        synth.speak(utter);
        return;
      }
      setTalkVisuals(false);
      state = 'paused';
      updateUI();
      captionsText.textContent = `${line} (Voice unavailable in this browser—captions only.)`;
    };

    if (synth.paused) synth.resume();
    synth.speak(utter);
  }

  function startSection(sectionEl, keepTour = false) {
    const lines = getSectionSentences(sectionEl);
    if (!lines.length) return;

    sessionId++;
    const thisSession = sessionId;
    activeSection = sectionEl;
    tourActive = keepTour;
    sentences = lines;
    sentenceIdx = 0;
    state = 'speaking';
    updateUI();
    setTalkVisuals(true);

    if (synth.speaking || synth.pending || synth.paused) {
      synth.cancel();
      setTimeout(() => speakCurrentSentence(thisSession), 75);
    } else {
      speakCurrentSentence(thisSession);
    }
  }

  narrateBtn.addEventListener('click', () => startSection(getVisibleSection(), false));
  tourBtn.addEventListener('click', () => startSection(getVisibleSection(), true));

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

  settingsBtn.addEventListener('click', () => {
    const isHidden = popover.hidden;
    popover.hidden = !isHidden;
    settingsBtn.setAttribute('aria-expanded', String(isHidden));
  });

  window.addEventListener('beforeunload', () => synth.cancel());
  updateUI();
}
