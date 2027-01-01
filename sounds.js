/* Every sound on the page, made from scratch in the browser: no audio files. sfx.play("name") plays one. */
const sfx = (() => {
  let ac, out, room, hissBuf, muted = false, ready = false, peak; const last = {};
  function start() {
    ac = new AudioContext(); out = ac.createGain(); const squash = ac.createDynamicsCompressor(); peak = ac.createAnalyser(); out.connect(squash).connect(peak).connect(ac.destination); out.gain.value = .8;
    hissBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = hissBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const len = ac.sampleRate * 1.8, imp = ac.createBuffer(2, len, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = imp.getChannelData(c); for (let i = 0; i < len; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    const cv = ac.createConvolver(); cv.buffer = imp; room = ac.createGain(); room.gain.value = .3; room.connect(cv).connect(out);
  }
  const on = () => { if (muted || !ready || document.hidden) return false; if (!ac) start(); if (ac.state === "suspended") ac.resume(); return true; };
  function shape(node, t, len, vol, atk, wet) { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0001, t + len); node.connect(g); g.connect(out); if (wet) g.connect(room); }
  function tone(f, { to = f, len = .2, vol = .15, type = "sine", at = 0, atk = .006, wet = 0, wob = 0 } = {}) {
    const t = ac.currentTime + at, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + len);
    if (wob) { const l = ac.createOscillator(), g = ac.createGain(); l.frequency.value = wob; g.gain.value = f * .06; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + len); }
    shape(o, t, len, vol, atk, wet); o.start(t); o.stop(t + len + .03);
  }
  function hiss(f, { to = f, len = .1, vol = .15, q = 1, kind = "bandpass", at = 0, atk = .002, wet = 0 } = {}) {
    const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(); s.buffer = hissBuf; s.loop = true; b.type = kind; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to !== f) b.frequency.exponentialRampToValueAtTime(to, t + len);
    s.connect(b); shape(b, t, len, vol, atk, wet); s.start(t, Math.random()); s.stop(t + len + .03);
  }
  const bell = (f, at = 0, vol = .12, len = 1.1) => { tone(f, { at, vol, len, wet: 1 }); tone(f * 2.76, { at, vol: vol * .3, len: len * .5, wet: 1 }); tone(f * 5.4, { at, vol: vol * .12, len: len * .25 }); };
  const pluck = (f, at = 0, vol = .09) => { tone(f, { at, vol, len: .5, type: "triangle", wet: 1 }); tone(f * 2, { at, vol: vol * .35, len: .25 }); };
  const dhol = (at = 0, v = 1) => { tone(150, { to: 52, at, vol: .32 * v, len: .24 }); hiss(300, { at, vol: .1 * v, len: .05 }); };
  const tak = (at = 0, v = 1) => { tone(430, { to: 300, at, vol: .1 * v, len: .07, type: "triangle" }); hiss(2400, { at, vol: .12 * v, len: .05, q: 2 }); };
  const stick = (at = 0, v = 1) => { tone(1850, { at, vol: .07 * v, len: .05, type: "triangle" }); tone(2630, { at, vol: .04 * v, len: .04 }); hiss(3800, { at, vol: .07 * v, len: .025, q: 3 }); };
  const S = {
    note: (f, len = .16, type = "triangle", to = f * 1.2) => tone(f, { to, len, type: type === "square" || type === "sawtooth" ? "triangle" : type, vol: .13, wet: len > .3 }),
    hover: () => tone(1250, { to: 1500, len: .035, vol: .025 }),
    tap: () => { tone(520, { to: 300, len: .07, vol: .13, type: "triangle" }); hiss(2200, { len: .02, vol: .06 }); },
    toast: () => { tone(660, { len: .09, vol: .07 }); tone(990, { at: .07, len: .13, vol: .07 }); },
    nope: () => { tone(233, { to: 196, len: .14, vol: .15, type: "triangle" }); tone(196, { to: 147, at: .16, len: .24, vol: .15, type: "triangle" }); },
    unlock: () => [523, 659, 784, 1047].forEach((f, i) => bell(f, i * .09, .11, .9)),
    slide: () => hiss(500, { to: 2400, len: .38, vol: .08, atk: .14, q: .8 }),
    squeak: () => tone(900 + Math.random() * 500, { to: 1700, len: .09, vol: .045, wob: 30 }),
    grab: () => { tone(300, { to: 620, len: .12, vol: .13 }); }, drop: () => tone(420, { to: 170, len: .15, vol: .12 }),
    fling: () => hiss(700, { to: 3200, len: .22, vol: .12, atk: .04 }),
    boing: () => { tone(170, { to: 620, len: .42, vol: .16, type: "triangle", wob: 22 }); },
    duck: () => tone(900, { to: 220, len: .28, vol: .1 }), peek: () => tone(260, { to: 780, len: .22, vol: .07 }),
    drawer: () => { hiss(420, { to: 900, len: .12, vol: .13, q: 2 }); tone(190, { to: 130, at: .08, len: .07, vol: .13 }); },
    bonk: () => { tone(340, { to: 75, len: .2, vol: .34, type: "triangle" }); hiss(1300, { len: .05, vol: .3 }); tone(1100, { to: 480, at: .07, len: .22, vol: .07, wob: 26 }); },
    miss: () => { hiss(1600, { to: 500, len: .14, vol: .12, atk: .03 }); tone(130, { to: 80, at: .06, len: .1, vol: .2 }); },
    royal: () => [784, 988, 1175].forEach((f, i) => bell(f, i * .07, .08, .6)),
    thud: v => { tone(150 + 60 * v, { to: 62, len: .1, vol: Math.min(.24, .05 + v * .2) }); },
    clip: () => { hiss(3200, { len: .03, vol: .16, q: 3 }); tone(1500, { len: .05, vol: .06, type: "triangle" }); hiss(2600, { at: .07, len: .03, vol: .14, q: 3 }); },
    love: () => [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, i * .11, .1, 1.3)),
    pop: () => { hiss(1100, { to: 300, len: .09, vol: .5, kind: "lowpass" }); tone(620, { to: 90, len: .08, vol: .24 }); hiss(4000, { len: .03, vol: .14 }); },
    rubber: () => tone(480, { to: 760, len: .13, vol: .05, type: "triangle", wob: 38 }),
    paper: () => { hiss(2600, { to: 5200, len: .28, vol: .1, atk: .05 }); hiss(1800, { at: .2, len: .18, vol: .08 }); },
    tada: () => { [523, 659, 784].forEach(f => { tone(f, { len: .16, vol: .08, type: "triangle" }); tone(f * 1.335, { at: .17, len: .8, vol: .08, type: "triangle", wet: 1 }); }); },
    zip: () => { hiss(900, { to: 5200, len: .2, vol: .13, q: 4, atk: .02 }); bell(1319, .22, .07, .6); },
    cheer: () => { tone(900, { to: 300, len: .05, vol: .25, type: "triangle" }); hiss(1800, { len: .04, vol: .3 }); hiss(900, { to: 1500, at: .12, len: 1.7, vol: .17, atk: .5, q: .6, wet: 1 }); hiss(2200, { at: .2, len: 1.4, vol: .07, atk: .4, q: .8, wet: 1 }); },
    kiss: () => { tone(900, { to: 1900, len: .06, vol: .1 }); hiss(3400, { at: .05, len: .04, vol: .1 }); },
    knock: () => [0, .13, .32].forEach(a => { tone(230, { to: 120, at: a, len: .07, vol: .26, type: "triangle" }); hiss(900, { at: a, len: .03, vol: .14 }); }),
    door: () => { bell(784, .42, .08, .5); bell(1047, .52, .08, .7); },
    steps: () => [0, .1, .2, .3, .4, .5].forEach((a, i) => { hiss(i % 2 ? 700 : 900, { at: a, len: .035, vol: .12 }); tone(110, { to: 70, at: a, len: .05, vol: .12 }); }),
    horn: () => [0, .17].forEach((a, i) => [392, 494].forEach(f => tone(f, { at: a, len: i ? .32 : .1, vol: .1, type: "sawtooth", atk: .01 }))),
    beep: () => tone(1020, { len: .22, vol: .07, type: "triangle", atk: .01 }),
    brake: () => hiss(2600, { to: 1500, len: .3, vol: .05, q: 9, atk: .05 }),
    star: i => bell([523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093, 2349][i % 12], 0, .11, 1.6),
    shoot: () => { tone(2600, { to: 520, len: .7, vol: .05, wet: 1 }); hiss(6500, { to: 1800, len: .6, vol: .05, atk: .05, wet: 1 }); [1568, 1976, 2637].forEach((f, i) => bell(f, .12 + i * .07, .04, .8)); },
    bloom: () => { hiss(200, { to: 3600, len: 1.5, vol: .12, atk: 1.2, wet: 1 }); tone(98, { to: 392, len: 1.5, vol: .1, atk: 1, wet: 1 }); tone(90, { to: 45, at: 1.45, len: .7, vol: .3, wet: 1 }); },
    chord: () => [196, 294, 392, 494, 587].forEach((f, i) => { tone(f, { at: i * .14, len: 3.2, vol: .07, atk: .25, wet: 1 }); bell(f * 2, i * .14, .05, 2); }),
    zoom: () => { tone(300, { to: 1500, len: .17, vol: .1, type: "triangle" }); hiss(900, { to: 4200, len: .2, vol: .11, atk: .02 }); },
    swell: () => [392, 494, 587].forEach((f, i) => tone(f, { at: i * .05, len: .5, vol: .05, atk: .08, wet: 1 })),
    yes: () => { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => bell(f, i * .08, .12, 1.5)); hiss(2500, { to: 7000, len: .9, vol: .06, atk: .2, wet: 1 }); },
    ting: () => bell(2093, 0, .09, .9),
    ring: () => { [1568, 2093, 2637, 3136].forEach((f, i) => bell(f, i * .1, .1, 2)); tone(98, { len: .5, vol: .15 }); },
    fire: () => { tone(420, { to: 1500, len: .22, vol: .04 }); tone(110, { to: 42, at: .2, len: .5, vol: .3, wet: 1 }); hiss(1500, { to: 400, at: .2, len: .4, vol: .17, kind: "lowpass", wet: 1 }); for (let i = 0; i < 9; i++) hiss(5000, { at: .3 + Math.random() * .5, len: .02, vol: .07 }); },
    fanfare: () => { [[392, 0], [392, .15], [392, .3], [523, .45], [659, .8], [587, 1], [659, 1.15], [784, 1.35]].forEach(([f, a], i) => { const l = i === 7 ? 1.4 : .3; tone(f, { at: a, len: l, vol: .09, type: "triangle", wet: 1 }); tone(f * 1.26, { at: a, len: l, vol: .05, type: "triangle" }); tone(f / 2, { at: a, len: l, vol: .08 }); }); [0, .45, .8, 1.35].forEach(a => dhol(a, .9)); },
    sent: () => { hiss(900, { to: 5000, len: .25, vol: .1, atk: .05 }); tone(880, { at: .16, len: .1, vol: .08 }); tone(1320, { at: .25, len: .18, vol: .08 }); },
    key: f => { tone(f, { len: .2, vol: .1, type: "triangle", wet: 1 }); hiss(3000, { len: .015, vol: .08 }); },
    step: () => hiss(800, { to: 2600, len: .3, vol: .07, atk: .1 }),
    phone: () => [0, .28].forEach(a => { for (let i = 0; i < 5; i++) tone(i % 2 ? 1047 : 1319, { at: a * 2.3 + i * .055, len: .06, vol: .07, type: "triangle" }); }),
    spark: () => { tone(1100, { to: 2400, len: .14, vol: .07 }); [1760, 2217, 2794].forEach((f, i) => bell(f, .1 + i * .06, .07, .9)); },
    clink: () => { bell(1865, 0, .1, .7); bell(2489, .03, .07, .6); dhol(.28, .7); tak(.44, .8); tak(.58, .6); dhol(.72, .8); },
    sneak: () => { [0, .18, .36, .54].forEach((a, i) => pluck([196, 233, 262, 277][i], a, .12)); }, crowd: () => { dhol(); stick(.15); stick(.3); dhol(.45); },
    stamp: () => { tone(120, { to: 40, len: .28, vol: .42 }); hiss(700, { len: .09, vol: .34, kind: "lowpass" }); [523, 659, 784, 1047].forEach((f, i) => bell(f, .28 + i * .1, .1, 1.4)); }
  };
  // quiet loops that belong to one place: [ms per step, what to play on each step]
  const LOOPS = {
    dinner: [170, i => { const k = i % 8; if (k === 0 || k === 5) dhol(0, .32); if (k === 3 || k === 6) tak(0, .4); if (i % 32 === 20) bell(1865, 0, .025, .5); }],
    bunk: [230, i => { const c = [[196, 247, 294, 392], [165, 196, 247, 330], [131, 196, 262, 330], [147, 220, 294, 370]][(i >> 3) % 4]; if (i % 8 !== 6) pluck(c[[0, 2, 1, 3, 2, 3, 1, 2][i % 8]] * (i % 8 === 3 ? 2 : 1), 0, .06); if (i % 4 === 2) hiss(6000, { len: .03, vol: .02 }); }],
    garba: [158, i => { const k = i % 12; if (k === 0 || k === 6 || k === 9) dhol(0, .6); if (k === 3 || k === 5 || k === 11) tak(0, .55); if (k % 6 === 0) { stick(0, 1); stick(.045, .6); } const m = [587, 0, 659, 698, 0, 659, 587, 0, 523, 587, 0, 0, 440, 0, 523, 587, 0, 523, 440, 0, 392, 440, 0, 0][i % 24]; if (m) pluck(m, 0, .055); }],
    sky: [560, i => { const m = [523, 784, 659, 1047, 587, 784, 880, 659][i % 8]; if (i % 8 !== 5) bell(m, 0, .028, 1.8); if (i % 8 === 0) tone([131, 110, 87, 98][(i >> 3) % 4], { len: 4, vol: .05, atk: .8, wet: 1 }); }],
    heart: [1000, () => { tone(68, { to: 42, len: .16, vol: .3 }); tone(60, { to: 38, at: .2, len: .2, vol: .22 }); }]
  };
  let loop = null, beat = 0, nextAt = 0;
  // sounds that last as long as the action does
  let eng = null, rub = null;
  function engine(v) { // v: speed from -1 to 1
    if (!eng) { if (!v || !on()) return; const a = ac.createOscillator(), b = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); a.type = "sawtooth"; b.type = "square"; f.type = "lowpass"; f.frequency.value = 260; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g).connect(out); a.start(); b.start(); eng = { a, b, f, g }; }
    const t = ac.currentTime, s = Math.abs(v), q = on() ? 1 : 0; eng.a.frequency.setTargetAtTime(48 + s * 74, t, .06); eng.b.frequency.setTargetAtTime(24.500 + s * 37, t, .06); eng.f.frequency.setTargetAtTime(200 + s * 520, t, .08); eng.g.gain.setTargetAtTime(q * (v ? .05 + s * .075 : 0), t, .09);
  }
  function scrape(v) { // v: how fast she is scratching, 0 to 1
    if (!rub) { if (!v || !on()) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hissBuf; s.loop = true; f.type = "bandpass"; f.frequency.value = 2600; f.Q.value = .9; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); rub = { f, g }; }
    const t = ac.currentTime; rub.f.frequency.setTargetAtTime(1800 + v * 2600, t, .03); rub.g.gain.setTargetAtTime(on() ? v * .2 : 0, t, v ? .015 : .05);
  }
  return {
    log: {}, // how often each sound has played
    wake: () => { ready = true; on(); },
    mute: m => { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .02); },
    play(n, a, b, c, d) { try { if (!on()) return; const t = performance.now(); if (n !== "note" && t - (last[n] || -999) < 45) return; last[n] = t; this.log[n] = (this.log[n] || 0) + 1; S[n](a, b, c, d); } catch { /* silent is fine */ } },
    place(n, t) { if (n !== loop) { loop = n; beat = 0; nextAt = t + 500; } if (!n || t < nextAt) return; nextAt = Math.max(nextAt + LOOPS[n][0], t); try { if (on()) { this.log["loop " + n] = (this.log["loop " + n] || 0) + 1; LOOPS[n][1](beat); } beat++; } catch { /* fine */ } },
    engine, scrape, level: () => { if (!ac) return 0; const d = new Float32Array(peak.fftSize); peak.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }
  };
})();
