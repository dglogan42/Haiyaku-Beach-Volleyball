const SFX = (() => {
  let ctx = null, master, musicGain, sfxGain, musicTimer = 0, theme = "off";

  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0.7; master.connect(ctx.destination);
      musicGain = ctx.createGain(); musicGain.gain.value = 0.18; musicGain.connect(master);
      sfxGain = ctx.createGain(); sfxGain.gain.value = 0.32; sfxGain.connect(master);
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function beep(freq, dur, type, vol, slide) {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || "square";
    o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), c.currentTime + dur);
    g.gain.value = vol || 0.2;
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(sfxGain);
    o.start(); o.stop(c.currentTime + dur);
  }

  function noise(dur, vol) {
    const c = ac();
    const n = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = c.createBufferSource(); s.buffer = n;
    const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 800;
    const g = c.createGain(); g.gain.value = vol || 0.2;
    s.connect(f); f.connect(g); g.connect(sfxGain);
    s.start();
  }

  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16];
  function tickMusic() {
    if (theme === "off") return;
    const c = ac();
    const root = theme === "night" ? 196 : theme === "match" ? 262 : 220;
    const step = SCALE[(Math.random() * SCALE.length) | 0];
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = theme === "match" ? "sawtooth" : "triangle";
    o.frequency.value = root * Math.pow(2, step / 12);
    g.gain.value = theme === "match" ? 0.08 : 0.06;
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.28);
    o.connect(g); g.connect(musicGain);
    o.start(); o.stop(c.currentTime + 0.3);
    if (theme === "match" && Math.random() < 0.3) {
      const o2 = c.createOscillator();
      const g2 = c.createGain();
      o2.type = "square";
      o2.frequency.value = root * 0.5;
      g2.gain.value = 0.04;
      g2.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.18);
      o2.connect(g2); g2.connect(musicGain);
      o2.start(); o2.stop(c.currentTime + 0.2);
    }
  }

  return {
    start() { ac(); },
    setTheme(t) { theme = t; },
    pulse(dt) {
      if (theme === "off") return;
      musicTimer += dt;
      const step = theme === "match" ? 0.22 : 0.38;
      if (musicTimer >= step) { musicTimer = 0; tickMusic(); }
    },
    ui() { beep(660, 0.08, "square", 0.12); },
    hit() { beep(420, 0.1, "square", 0.2, 180); noise(0.08, 0.12); },
    spike() { beep(220, 0.16, "sawtooth", 0.28, 90); noise(0.12, 0.22); },
    whistle() { beep(1400, 0.22, "square", 0.14); },
    cheer() { beep(523, 0.12, "triangle", 0.12); setTimeout(() => beep(784, 0.16, "triangle", 0.1), 80); },
    splash() { noise(0.2, 0.18); beep(180, 0.2, "sine", 0.08, 60); },
    coin() { beep(880, 0.08, "square", 0.12); beep(1320, 0.1, "square", 0.1); },
    lose() { beep(220, 0.28, "sawtooth", 0.16, 80); },
    haptic() {
      try { if (window.HayakuNative) HayakuNative.haptic(); } catch (e) {}
      if (navigator.vibrate) navigator.vibrate(12);
    },
  };
})();
