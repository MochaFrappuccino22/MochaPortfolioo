(() => {
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;

  const controls = document.querySelectorAll('[data-audio-toggle]');
  const melody = [
    67, 71, 74, null, 76, 74, 71, null,
    69, 72, 76, null, 79, 76, 72, null,
    71, 74, 78, null, 81, 78, 74, null,
    69, 71, 74, 71, 67, null, 62, null,
  ];
  const bass = [43, 48, 47, 50];
  const beat = 0.255;
  const catCalls = { peek: [1.3, .62], companion: [.85, 1.15], loaf: [.72, 1.4], yarn: [1.1, .7] };
  let muted = false;
  let soundStarted = false;
  let context;
  let master;
  let music;
  let musicLevel;
  let musicTimer = null;
  let nextBeat;
  let step = 0;
  let purrEnds = 0;

  try {
    muted = localStorage.getItem('portfolio-muted') === 'yes';
    soundStarted = sessionStorage.getItem('portfolio-sound-started') === 'yes';
  } catch {
    // Audio still works for this page when storage is disabled.
  }

  function updateControls() {
    for (const button of controls) {
      button.hidden = false;
      button.title = muted ? 'Turn sound on' : 'Turn sound off';
      button.setAttribute('aria-pressed', String(muted));
    }
  }

  function tone(note, wave, time, length, volume, output) {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = 440 * 2 ** ((note - 69) / 12);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + length);
    oscillator.connect(gain).connect(output);
    oscillator.start(time);
    oscillator.stop(time + length);
  }

  function scheduleMusic() {
    if (nextBeat < context.currentTime) nextBeat = context.currentTime + 0.02;
    while (nextBeat < context.currentTime + 0.18) {
      const note = melody[step];
      const root = bass[Math.floor(step / 8)];
      if (note !== null) tone(note, 'square', nextBeat, 0.17, 0.04, music);
      if (step % 4 === 0) tone(root, 'triangle', nextBeat, 0.32, 0.12, music);
      if (step % 4 === 2) tone(root + 12, 'triangle', nextBeat, 0.19, 0.055, music);
      step = (step + 1) % melody.length;
      nextBeat += beat;
    }
  }

  function syncPlayback() {
    if (!context) return;
    const active = !muted && !document.hidden && context.state === 'running';
    master.gain.setTargetAtTime(active ? 0.65 : 0, context.currentTime, 0.025);
    if (active && musicTimer === null) {
      nextBeat = context.currentTime + 0.16;
      scheduleMusic();
      musicTimer = window.setInterval(scheduleMusic, 90);
    } else if (!active && musicTimer !== null) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function meow(time, pitch, length) {
    const voice = context.createOscillator();
    const envelope = context.createGain();
    voice.type = 'sawtooth';
    voice.frequency.setValueAtTime(390 * pitch, time);
    voice.frequency.exponentialRampToValueAtTime(670 * pitch, time + 0.095 * length);
    voice.frequency.exponentialRampToValueAtTime(360 * pitch, time + 0.34 * length);
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(0.23, time + 0.07 * length);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + 0.37 * length);
    for (const [from, to, resonance] of [[760, 430, 2], [1760, 900, 3]]) {
      const formant = context.createBiquadFilter();
      formant.type = 'bandpass';
      formant.Q.value = resonance;
      formant.frequency.setValueAtTime(from, time);
      formant.frequency.exponentialRampToValueAtTime(to, time + 0.34 * length);
      voice.connect(formant).connect(envelope);
    }
    envelope.connect(master);
    voice.start(time);
    voice.stop(time + 0.38 * length);
  }

  function purr(time) {
    if (time < purrEnds) return;
    purrEnds = time + 1.85;
    musicLevel.gain.cancelScheduledValues(time);
    musicLevel.gain.setTargetAtTime(.24, time, .045);
    musicLevel.gain.setTargetAtTime(1, purrEnds - .18, .13);
    const rumble = context.createOscillator();
    const pulse = context.createOscillator();
    const warmth = context.createBiquadFilter();
    const depth = context.createGain();
    const vibration = context.createGain();
    const envelope = context.createGain();
    rumble.type = 'sawtooth';
    rumble.frequency.setValueAtTime(92, time);
    rumble.frequency.linearRampToValueAtTime(85, purrEnds);
    // Keep some upper harmonics so the purr carries through small speakers.
    warmth.type = 'bandpass';
    warmth.frequency.value = 365;
    warmth.Q.value = .65;
    pulse.frequency.value = 23;
    depth.gain.value = .38;
    vibration.gain.value = .58;
    pulse.connect(depth).connect(vibration.gain);
    envelope.gain.setValueAtTime(0, time);
    envelope.gain.linearRampToValueAtTime(.58, time + .16);
    envelope.gain.linearRampToValueAtTime(.45, time + 1.2);
    envelope.gain.linearRampToValueAtTime(0, purrEnds);
    rumble.connect(warmth).connect(vibration).connect(envelope).connect(master);
    rumble.start(time);
    pulse.start(time);
    rumble.stop(purrEnds);
    pulse.stop(purrEnds);
  }

  function playEffect(kind) {
    const now = context.currentTime;
    if (kind === 'start') {
      [72, 76, 79, 84].forEach((note, index) => tone(note, 'triangle', now + index * 0.065, 0.13, 0.17, master));
    } else if (kind === 'details') {
      tone(76, 'triangle', now, 0.085, 0.15, master);
      tone(81, 'triangle', now + 0.05, 0.115, 0.13, master);
    } else if (kind === 'nap') {
      purr(now);
    } else if (catCalls[kind]) {
      meow(now, ...catCalls[kind]);
    } else if (kind === 'click') {
      tone(83, 'triangle', now, 0.08, 0.14, master);
    }
  }

  async function startSound(effect) {
    if (muted || document.hidden) return;
    if (!context) {
      context = new AudioEngine();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      music = context.createBiquadFilter();
      music.type = 'lowpass';
      music.frequency.value = 1500;
      music.Q.value = 0.4;
      musicLevel = context.createGain();
      music.connect(musicLevel).connect(master);
      context.addEventListener('statechange', syncPlayback);
    }
    if (context.state !== 'running') await context.resume();
    syncPlayback();
    if (!muted && !document.hidden && effect) playEffect(effect);
  }

  function remember(key, value, persistent = false) {
    try {
      (persistent ? localStorage : sessionStorage).setItem(key, value);
    } catch {
      // Storage is optional for playback.
    }
  }

  updateControls();
  document.addEventListener('click', event => {
    const control = event.target.closest('a[href], button, summary');
    if (!event.isTrusted || !control) return;
    if (control.matches('[data-audio-toggle]')) {
      muted = !muted;
      remember('portfolio-muted', muted ? 'yes' : 'no', true);
      updateControls();
      if (muted) {
        syncPlayback();
        return;
      }
    }
    if (muted) return;
    soundStarted = true;
    remember('portfolio-sound-started', 'yes');
    const kind = control.dataset.pet || (control.matches('.start-button') ? 'start' : control.matches('.details, .close') ? 'details' : 'click');
    startSound(kind).catch(() => {});
  }, { capture: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) syncPlayback();
    else if (soundStarted) startSound().catch(() => {});
  });
  window.addEventListener('pageshow', () => {
    if (soundStarted) startSound().catch(() => {});
  });
})();
