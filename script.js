{
const { from: U, to: S } = CONFIG;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const touchy = matchMedia("(hover:none)").matches;
const COL = ["#ffe74a", "#ff8fd2", "#ffffff", "#ff7a3d", "#93e1ff"], INK = "#14102b";
const mouse = { x: -999, y: -999, down: false };
document.title = `For ${S}`;

/* ---------- sound ---------- */
let ac, muted = false, touched = false;
function note(f = 520, len = .16, type = "triangle", to = f * 1.2) {
  if (muted || !touched) return;
  try {
    ac ||= new AudioContext(); if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
  } catch { /* silent is fine */ }
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047];
$("#mute").onclick = e => { muted = !muted; e.target.textContent = muted ? "Sound off" : "Sound on"; e.target.setAttribute("aria-pressed", muted); };

/* ---------- toast ---------- */
let toastT = 0, lastToast = 0;
function toast(t, force) {
  if (!force && Date.now() - lastToast < 3500) return;
  lastToast = Date.now();
  const b = $("#toast"); b.textContent = t; b.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => b.classList.remove("on"), 2800);
}

/* ---------- particles ---------- */
const cv = $("#fx"), cx = cv.getContext("2d");
let bits = [], W, H;
function fit() {
  const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
}
function add(o) { if (bits.length < 450) bits.push({ vx: 0, vy: 0, g: .12, a: 0, va: 0, s: 10, life: 1, fade: .015, c: pick(COL), k: "heart", ...o }); }
function boom(x, y, n = 18, p = 7) {
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), v = rnd(p * .3, p); add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, s: rnd(6, 14), va: rnd(-.15, .15), k: i % 3 ? "heart" : "rect" }); }
}
const rain = n => { for (let i = 0; i < n; i++) add({ x: rnd(0, W), y: rnd(-H * .7, -10), vx: rnd(-1, 1), vy: rnd(2, 4), g: .03, fade: .003, s: rnd(7, 15), va: rnd(-.06, .06), k: i % 2 ? "heart" : "rect" }); };
const word = (t, x, y, s = 30) => add({ x, y, t, k: "word", s, vy: -3.2, vx: rnd(-1, 1), g: .05, a: rnd(-.25, .25), fade: .02 });
function heartPath(s) { cx.beginPath(); cx.moveTo(0, s); cx.bezierCurveTo(-s * 1.9, -s * .2, -s * .8, -s * 1.4, 0, -s * .45); cx.bezierCurveTo(s * .8, -s * 1.4, s * 1.9, -s * .2, 0, s); }
// small hearts are drawn once per colour, then stamped: much lighter than drawing each one
const stamps = {};
function stamp(c) {
  if (stamps[c]) return stamps[c];
  const k = document.createElement("canvas"); k.width = k.height = 80; const g = k.getContext("2d"), s = 20;
  g.translate(40, 40); g.beginPath(); g.moveTo(0, s); g.bezierCurveTo(-s * 1.9, -s * .2, -s * .8, -s * 1.4, 0, -s * .45); g.bezierCurveTo(s * .8, -s * 1.4, s * 1.9, -s * .2, 0, s);
  g.lineJoin = "round"; g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.fillStyle = c; g.fill(); return stamps[c] = k;
}
function drawBits() {
  cx.clearRect(0, 0, W, H);
  bits = bits.filter(b => b.life > 0 && b.y < H + 60);
  cx.lineJoin = "round"; cx.strokeStyle = INK;
  for (const b of bits) {
    b.vy += b.g; b.x += b.vx; b.y += b.vy; b.a += b.va; b.life -= b.fade;
    cx.save(); cx.globalAlpha = Math.min(1, b.life * 2); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c;
    if (b.k === "heart" && b.s < 24) { const z = b.s * 4; cx.drawImage(stamp(b.c), -z / 2, -z / 2, z, z); }
    else if (b.k === "heart") { heartPath(b.s * (b.grow ? 1 + (1 - b.life) * .5 : 1)); cx.lineWidth = b.s > 40 ? 10 : 3; cx.stroke(); cx.fill(); }
    else if (b.k === "rect") { cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); }
    else { cx.font = `${b.s}px Modak, "Arial Black", sans-serif`; cx.textAlign = "center"; cx.lineWidth = 7; cx.strokeText(b.t, 0, 0); cx.fillText(b.t, 0, 0); }
    cx.restore();
  }
}

/* ---------- letters with eyes ---------- */
const words = [];
function makeWord(host, text, love) {
  host.setAttribute("aria-label", text);
  const ls = [...text.toUpperCase()].map((ch, i) => {
    const e = el("span", "ltr" + (love ? " love" : "")); e.setAttribute("aria-hidden", "true"); e.style.setProperty("--c", COL[i % COL.length]);
    e.append(el("span", "", ch)); const eyes = el("div", "eyes"); eyes.innerHTML = "<i><b></b></i><i><b></b></i>"; e.append(eyes); host.append(e);
    const L = { e, i, x: 0, y: 0, vx: 0, vy: 0, sq: 0, pupils: [...eyes.querySelectorAll("b")], drag: false };
    e.addEventListener("pointerdown", ev => {
      L.drag = true; L.moved = 0; L.ox = ev.clientX - L.x; L.oy = ev.clientY - L.y; e.setPointerCapture(ev.pointerId);
      L.sq = .3; note(SCALE[i % 8], .35);
    });
    e.addEventListener("pointermove", ev => { if (!L.drag) return; const nx = ev.clientX - L.ox, ny = ev.clientY - L.oy; L.vx = (nx - L.x) * .7; L.vy = (ny - L.y) * .7; L.moved += Math.abs(nx - L.x) + Math.abs(ny - L.y); L.x = nx; L.y = ny; });
    const up = () => { if (L.drag && L.moved > 120) toast(pick(["Put me down. Actually, don't.", "Wheeeee", "That's assault. Cute assault."])); L.drag = false; };
    e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up);
    return L;
  });
  words.push({ host, ls, shy: !love });
}
function moveLetters() {
  for (const w of words) {
    const hr = w.host.getBoundingClientRect(); if (hr.bottom < -200 || hr.top > H + 200) continue;
    for (const L of w.ls) {
      const e = L.e, bw = e.offsetWidth, bh = e.offsetHeight;
      const hx = hr.left + e.offsetLeft - w.host.offsetLeft + bw / 2, hy = hr.top + e.offsetTop - w.host.offsetTop + bh / 2;
      const dx = hx + L.x - mouse.x, dy = hy + L.y - mouse.y, d = Math.hypot(dx, dy) || 1, R = bh * .85;
      if (!L.drag) {
        if (w.shy && d < R) { const f = (1 - d / R) * bh * .055; L.vx += dx / d * f; L.vy += dy / d * f; }
        L.vx += -L.x * .05; L.vy += -L.y * .05; L.vx *= .86; L.vy *= .86; L.x += L.vx; L.y += L.vy;
      }
      L.sq *= .9;
      e.classList.toggle("scared", w.shy && (L.drag || d < R));
      const bob = calm ? 0 : Math.sin(performance.now() / 500 + L.i) * bh * .02;
      e.style.transform = `translate(${L.x}px,${L.y + bob}px) rotate(${Math.max(-40, Math.min(40, L.vx * 1.6 + (L.i % 2 ? 4 : -4)))}deg) scale(${1 + L.sq},${1 - L.sq})`;
      if (mouse.x > -900) for (const p of L.pupils) p.style.transform = `translate(${-dx / d * 42}%,${-dy / d * 42}%)`;
    }
  }
}
// size the letters so each row fills the screen, whatever its shape
function fitWord(host, rows, wide, tall) {
  if (!host.isConnected) return;
  host.style.width = "9999px"; host.style.setProperty("--fs", "100px");
  const ws = [...host.children].map(c => c.offsetWidth), per = Math.ceil(ws.length / rows), sums = [];
  for (let i = 0; i < ws.length; i += per) sums.push(ws.slice(i, i + per).reduce((a, b) => a + b, 0));
  const top = Math.max(...sums), fs = Math.min(wide / top * 100, tall / (rows * .82));
  host.style.setProperty("--fs", fs + "px"); host.style.width = top * fs / 100 + 4 + "px"; host.style.maxWidth = "none";
}
function fitWords() {
  const tallScreen = innerHeight > innerWidth * 1.05, cw = document.documentElement.clientWidth;
  fitWord($("#name"), tallScreen && S.length > 3 ? 2 : 1, cw * .9, innerHeight * .7);
  document.querySelectorAll(".won .word").forEach(w => fitWord(w, 1, cw * .86, innerHeight * .13));
}
makeWord($("#name"), S);
$("#heroHint").textContent = touchy ? "Poke them. Drag them. Fling them. They'll live." : "Go on, chase them. Grab one. Throw it. They'll live.";
setInterval(() => { const w = pick(words), L = pick(w.ls); L.e.classList.add("blink"); setTimeout(() => L.e.classList.remove("blink"), 140); }, 900);

/* ---------- strips that ride the scroll ---------- */
const strips = $$(".strip").map(s => {
  const d = el("div"); for (let k = 0; k < 8; k++) s.dataset.text.split("|").forEach(t => d.append(el("span", "", t)));
  s.append(d); s.setAttribute("aria-hidden", "true"); return { d, x: 0, dir: s.classList.contains("flip") ? 1 : -1 };
});
let sv = 0, lastY = scrollY;
function moveStrips() {
  sv = sv * .9 + (scrollY - lastY) * .1; lastY = scrollY;
  for (const s of strips) {
    const part = s.d.offsetWidth / 8 || 1;
    s.x = (s.x + s.dir * ((calm ? 0 : 1.2) + sv * 1.2)) % part; if (s.x > 0) s.x -= part;
    s.d.style.transform = `translateX(${s.x}px) skewX(${Math.max(-30, Math.min(30, sv * -1.2))}deg)`;
  }
}

/* ---------- torch ---------- */
const torch = $("#torch"), notes = CONFIG.secrets.map((t, i) => { const p = el("p", "note", t); p.style.setProperty("--a", [-5, 4, -2, 6, -4, 3][i % 6] + "deg"); $("#notes").append(p); return p; });
let tx = 0, ty = 0, seen = 0;
const foundText = () => $("#found").textContent = seen < notes.length ? `${touchy ? "Drag your finger" : "Move the cursor"} to snoop. Secrets found: ${seen} of ${notes.length}` : "All secrets found. Mortifying.";
foundText();
function moveTorch(t) {
  const r = torch.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || torch.classList.contains("lit")) return;
  const inside = mouse.y > r.top && mouse.y < r.bottom && mouse.x > -900;
  const gx = inside ? mouse.x : W * (.5 + .3 * Math.sin(t / 900)), gy = (inside ? mouse.y : r.top + 110) - r.top;
  tx += (gx - tx) * .18; ty += (gy - ty) * .18;
  torch.style.setProperty("--x", tx + "px"); torch.style.setProperty("--y", ty + "px");
  if (!inside) return;
  for (const n of notes) {
    if (n.classList.contains("on")) continue;
    const q = n.getBoundingClientRect();
    if (Math.hypot(q.left + q.width / 2 - tx, q.top + q.height / 2 - r.top - ty) < Math.max(50, q.width * .4)) {
      n.classList.add("on"); seen++; note(SCALE[seen % 8], .25); foundText();
      if (seen === notes.length) setTimeout(() => { torch.classList.add("lit"); rain(70); toast("Lights on. Pretend you saw nothing.", 1); }, 900);
    }
  }
}

/* ---------- sticker pile ---------- */
const arena = $("#arena"); let balls = [], AW = 0, AH = 0;
function scallop(n, d) { let p = ""; for (let i = 0; i <= 120; i++) { const a = i / 120 * Math.PI * 2, r = 46 - d + d * Math.cos(a * n); p += `${i ? "L" : "M"}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`; } return p + "Z"; }
function buildPile() {
  AW = arena.clientWidth; AH = arena.clientHeight;
  const list = CONFIG.stickers.slice(0, AW < 600 ? 9 : 14);
  const r0 = Math.max(44, Math.min(98, Math.sqrt(AW * AH * .5 / list.length / Math.PI)));
  arena.textContent = "";
  balls = list.map((t, i) => {
    const e = el("div", "stk"), r = r0 * (t.length > 16 ? 1.08 : .92);
    e.style.cssText = `width:${r * 2}px;height:${r * 2}px;font-size:${Math.max(13, r * .27)}px`;
    e.innerHTML = `<svg viewBox="0 0 100 100"><path d="${scallop([12, 8, 0, 6, 16][i % 5], [2, 3, 0, 4, 2][i % 5])}" fill="${["#ff8fd2", "#ffffff", "#93e1ff", "#ff7a3d", "#c5a6ff"][i % 5]}" stroke="${INK}" stroke-width="3"/></svg>`;
    e.append(el("span", "", t)); arena.append(e);
    const b = { e, r, x: rnd(r, AW - r), y: -r - i * r * 1.1, vx: rnd(-3, 3), vy: 0, a: rnd(-.4, .4), drag: false };
    e.onpointerdown = ev => { b.drag = true; const q = arena.getBoundingClientRect(); b.ox = ev.clientX - q.left - b.x; b.oy = ev.clientY - q.top - b.y; e.setPointerCapture(ev.pointerId); note(300 + i * 40); };
    e.onpointermove = ev => { if (!b.drag) return; const q = arena.getBoundingClientRect(), nx = ev.clientX - q.left - b.ox, ny = ev.clientY - q.top - b.oy; b.vx = (nx - b.x) * .8; b.vy = (ny - b.y) * .8; b.x = nx; b.y = ny; };
    e.onpointerup = e.onpointercancel = () => { if (b.drag && Math.hypot(b.vx, b.vy) > 14) toast(`You just yeeted “${t}”`); b.drag = false; };
    return b;
  });
}
function movePile() {
  const q = arena.getBoundingClientRect(); if (q.top > H - 60 || q.bottom < 0) return;
  if (!balls.length) buildPile();
  const mx = mouse.x - q.left, my = mouse.y - q.top;
  for (const b of balls) {
    if (b.drag) continue;
    b.vy += .55; b.vx *= .985; b.vy *= .99;
    const d = Math.hypot(b.x - mx, b.y - my); if (!touchy && !balls.some(o => o.drag) && d < b.r && Math.hypot(mouse.vx || 0, mouse.vy || 0) > 9) { b.vx += (mouse.vx || 0) * .12; b.vy += (mouse.vy || 0) * .12; }
    const v = Math.hypot(b.vx, b.vy); if (v > 34) { b.vx *= 34 / v; b.vy *= 34 / v; }
    b.x += b.vx; b.y += b.vy;
  }
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = (a.r + b.r) * .97 - d; if (o <= 0) continue;
      const nx = dx / d, ny = dy / d, wa = a.drag ? 0 : b.drag ? 1 : .5, wb = b.drag ? 0 : a.drag ? 1 : .5;
      a.x -= nx * o * wa; a.y -= ny * o * wa; b.x += nx * o * wb; b.y += ny * o * wb;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (rel < 0) { const s = rel * .62; if (!a.drag) { a.vx += s * nx; a.vy += s * ny; } if (!b.drag) { b.vx -= s * nx; b.vy -= s * ny; } }
    }
    for (const b of balls) {
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .6; } if (b.x > AW - b.r) { b.x = AW - b.r; b.vx = -Math.abs(b.vx) * .6; }
      if (b.y > AH - b.r) { b.y = AH - b.r; b.vy = Math.abs(b.vy) < 1.5 ? 0 : -Math.abs(b.vy) * .45; b.vx *= .97; }
    }
  }
  for (const b of balls) { if (Math.abs(b.vx) > .15) b.a += b.vx / b.r * .5; b.a *= .985; b.e.style.transform = `translate(${b.x - b.r}px,${b.y - b.r}px) rotate(${b.a}rad)`; }
}
function shakePile() { balls.forEach(b => { b.vy = -rnd(14, 26); b.vx = rnd(-14, 14); }); [0, 90, 180].forEach((d, i) => setTimeout(() => note(300 + i * 150), d)); }
let motion = false;
function listenShake() {
  if (motion) return; motion = true; let last = 0;
  addEventListener("devicemotion", e => { const a = e.accelerationIncludingGravity; if (!a || a.x == null) return; if (Math.hypot(a.x, a.y, a.z) > 24 && Date.now() - last > 900) { last = Date.now(); shakePile(); rain(40); toast(pick(["Earthquake? Or are you just excited?", "I'm not a ketchup bottle."])); } });
}
if (!window.DeviceMotionEvent?.requestPermission) listenShake();
$("#shake").onclick = () => {
  shakePile(); if (touchy) toast("Now shake your actual phone.");
  DeviceMotionEvent?.requestPermission?.().then(r => r === "granted" && listenShake()).catch(() => {});
};

/* ---------- scratch card ---------- */
{ const dl = el("dl"); CONFIG.offer.forEach(([k, v]) => { const d = el("div"); d.append(el("dt", "", k), el("dd", "", v)); dl.append(d); }); $("#letter").append(dl); }
CONFIG.letter.forEach(t => $("#letter").append(el("p", "", t))); $("#letter").append(el("p", "sig", U));
const foil = $("#foil"), fc = foil.getContext("2d"); let cells = new Set(), lastS = null, open = false;
function paintFoil() {
  if (open) return;
  const w = foil.clientWidth, h = foil.clientHeight; foil.width = w; foil.height = h; cells.clear();
  fc.fillStyle = "#c5a6ff"; fc.fillRect(0, 0, w, h);
  fc.fillStyle = "#b28cf7"; for (let y = 0, r = 0; y < h + 50; y += 46, r++) for (let x = r % 2 * 36; x < w + 40; x += 72) { fc.save(); fc.translate(x, y); fc.scale(11, 11); fc.beginPath(); fc.moveTo(0, 1); fc.bezierCurveTo(-1.9, -.2, -.8, -1.4, 0, -.45); fc.bezierCurveTo(.8, -1.4, 1.9, -.2, 0, 1); fc.fill(); fc.restore(); }
  fc.fillStyle = INK; fc.textAlign = "center"; fc.font = `${Math.min(64, w * .14)}px Modak, "Arial Black", sans-serif`;
  fc.fillText("scratch here", w / 2, h / 2); fc.font = "700 18px Gabarito, sans-serif"; fc.fillText("contents: one (1) entire heart", w / 2, h / 2 + 34);
}
function reveal() { if (open) return; open = true; foil.classList.add("gone"); $("#lazy").hidden = true; $("#lazy").style.display = "none"; rain(60); [0, 1, 2].forEach(i => setTimeout(() => note(SCALE[i * 2 + 1], .3), i * 110)); }
foil.addEventListener("pointermove", e => {
  const x = e.offsetX, y = e.offsetY; fc.globalCompositeOperation = "destination-out"; fc.lineWidth = 58; fc.lineCap = "round";
  fc.beginPath(); fc.moveTo(lastS?.x ?? x, lastS?.y ?? y); fc.lineTo(x, y + .1); fc.stroke(); fc.globalCompositeOperation = "source-over"; lastS = { x, y };
  for (let a = -20; a <= 20; a += 20) for (let b = -20; b <= 20; b += 20) if (x + a > 0 && y + b > 0 && x + a < foil.width && y + b < foil.height) cells.add(`${(x + a) / 20 | 0},${(y + b) / 20 | 0}`);
  if (Math.random() < .3) add({ x: e.clientX, y: e.clientY, k: "rect", c: "#c5a6ff", vx: rnd(-2, 2), vy: -2, s: 9, fade: .03 });
  if (cells.size > foil.width * foil.height / 400 * .5) reveal();
});
["pointerleave", "pointerup", "pointerdown"].forEach(k => foil.addEventListener(k, () => lastS = null));
$("#lazy").onclick = reveal;

/* ---------- balloons ---------- */
let popped = 0; const order = CONFIG.balloons.map((_, i) => i).sort(() => Math.random() - .5);
CONFIG.balloons.forEach((w, i) => {
  $("#slots").append(el("span"));
  const b = el("button", "bal"), c = ["#ff4fa3", "#ffe74a", "#ff7a3d", "#ffffff", "#c5a6ff"][i % 5];
  b.setAttribute("aria-label", "Pop balloon " + (i + 1)); b.style.cssText = `--m:${[30, 0, 52, 14, 40, 4, 34][i % 7]}px;--d:${-i * .7}s`;
  b.innerHTML = `<svg viewBox="0 0 100 190"><path d="M50 122Q30 145 52 160T48 190" fill="none" stroke="${INK}" stroke-width="3"/><path d="M50 114L40 128H60Z" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M50 116C8 100-4 4 50 4S92 100 50 116Z" fill="${c}" stroke="${INK}" stroke-width="4"/><path d="M27 46Q28 26 42 19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".8"/></svg>`;
  b.onclick = () => {
    const q = b.getBoundingClientRect(), n = order[i]; b.classList.add("dead"); b.disabled = true; popped++;
    boom(q.left + q.width / 2, q.top + q.height * .35, 22, 9); note(700, .08, "square", 120);
    const s = $("#slots").children[n]; s.textContent = CONFIG.balloons[n]; s.classList.add("in");
    if (popped === CONFIG.balloons.length) setTimeout(() => { rain(120); toast("There. I said it. Scroll before I faint.", 1); }, 500);
  };
  $("#balloons").append(b);
});

/* ---------- two TCS ID cards on lanyards ---------- */
const hang = $("#hang"), ropes = $("#ropes"), cards = { w: 0, h: 0, m: 0, joined: false };
const ids = [
  { n: U, img: "img/utsav.webp", role: "Full-time admirer", rep: `Reports to: ${S}`, h: "#ffe74a", b: "#93e1ff", c: "#2b3cff", side: -1 },
  { n: S, img: "img/sneha.webp", role: "CEO of my heart", rep: "Reports to: nobody", h: "#ff8fd2", b: "#ffe74a", c: "#ff4fa3", side: 1 }
].map(d => {
  const e = el("div", "idc"); e.style.setProperty("--h", d.h); e.style.setProperty("--b", d.b);
  const im = el("img"); im.src = d.img; im.alt = d.n; im.width = 190; im.height = 210; im.draggable = false;
  e.append(el("header", "", "Met at TCS"), im, el("b", "", d.n), el("small", "", d.role), el("small", "", d.rep)); hang.append(e);
  const o = { ...d, e, x: 0, y: 0, vx: 0, vy: 0, a: 0, drag: false };
  e.onpointerdown = ev => { o.drag = true; o.ox = ev.clientX - o.x; o.oy = ev.clientY - o.y; e.setPointerCapture(ev.pointerId); note(420, .1); };
  e.onpointermove = ev => {
    if (!o.drag) return; const x = ev.clientX - o.ox, y = ev.clientY - o.oy; o.vx = (x - o.x) * .7; o.vy = (y - o.y) * .7; o.x = x; o.y = y;
    const p = ids[o.side < 0 ? 1 : 0]; if (Math.abs(p.x - o.x) < e.offsetWidth * 1.02 && Math.abs(p.y - o.y) < 130) join();
  };
  e.onpointerup = e.onpointercancel = () => o.drag = false;
  return o;
});
const SV = "http://www.w3.org/2000/svg", ropeEls = ids.map(d => [[INK, 17], [d.c, 10]].map(([c, w]) => { const p = document.createElementNS(SV, "path"); p.setAttribute("stroke", c); p.setAttribute("stroke-width", w); ropes.append(p); return p; }));
function join() {
  if (cards.joined) return; cards.joined = true; ids.forEach(o => o.drag = false); $("#fate").style.visibility = "hidden";
  $("#cardsH").textContent = "Matched by fate. Approved by HR."; $("#cardsP").textContent = "Lakhs of people badge in every day. I only ever looked for one.";
  const q = hang.getBoundingClientRect(); boom(q.left + q.width / 2, q.top + 160, 50, 11); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => note(f, .35), i * 110));
}
$("#fate").onclick = join;
const mix = (a, b, t) => a + (b - a) * t;
function moveCards() {
  const q = hang.getBoundingClientRect(); if (q.bottom < 0 || q.top > H) return;
  const w = q.width, cw = ids[0].e.offsetWidth, cx = w / 2, gap = Math.min(w * .27, cw * 1.5), L = Math.min(150, q.height - ids[0].e.offsetHeight - 40);
  if (cards.w !== w) { cards.w = w; ids.forEach(o => { o.x = cx + o.side * gap * 1.25; o.y = L * .5; }); }
  cards.m += ((cards.joined ? 1 : 0) - cards.m) * .06;
  const hw = Math.min(110, w * .24, L * .8), tip = L * .86;
  ids.forEach((o, i) => {
    const ax = cx + o.side * gap, mx = mouse.x - q.left, my = mouse.y - q.top;
    if (!o.drag) {
      if (cards.joined) { o.vx += (cx + o.side * (cw / 2 - 5) - o.x) * .05; o.vy += (L - o.y) * .05; o.vx *= .84; o.vy *= .84; }
      else {
        o.vy += .7; o.vx += calm ? 0 : Math.sin(performance.now() / 900 + i * 2) * .035;
        if (!touchy && Math.abs(mx - o.x) < cw / 2 && my > o.y && my < o.y + o.e.offsetHeight) o.vx += (mouse.vx || 0) * .05;
        o.vx *= .985; o.vy *= .985;
      }
      o.x = Math.max(cw / 2 + 4, Math.min(w - cw / 2 - 4, o.x + o.vx)); o.y += o.vy;
      if (!cards.joined) { const dx = o.x - ax, dy = o.y + 60, d = Math.hypot(dx, dy), R = L + 60; if (d > R) { const nx = dx / d, ny = dy / d; o.x = ax + nx * R; o.y = ny * R - 60; const v = o.vx * nx + o.vy * ny; if (v > 0) { o.vx -= nx * v; o.vy -= ny * v; } } }
    }
    const want = cards.joined ? -o.side * 3 : Math.max(-35, Math.min(35, -(o.x - ax) / 5 - o.vx * .6)); o.a += (want - o.a) * .2;
    o.e.style.transform = `translate(${o.x - cw / 2}px,${o.y}px) rotate(${o.a}deg)`;
    // the strap: hangs straight, then curls into half a heart once the cards meet
    const m = cards.m, X = (a, b) => mix(a, b, m).toFixed(1), clip = [o.x, o.y + 8];
    const d = `M${X(ax, cx)} ${X(-70, tip * .3)}C${X(ax, cx + o.side * hw * .5)} ${X(clip[1] * .4 - 40, -tip * .22)} ${X(o.x, cx + o.side * hw * 1.7)} ${X(clip[1] * .6, tip * .3)} ${X(clip[0], cx)} ${X(clip[1], tip)}L${clip[0].toFixed(1)} ${clip[1].toFixed(1)}`;
    ropeEls[i].forEach(p => p.setAttribute("d", d));
  });
}

/* ---------- the drive ---------- */
const drive = $("#drive"), car = $("#car"); let gas = false, speed = 0, dist = 0, arrived = false, puff = 0;
const signs = CONFIG.signs.map(t => { const s = el("div", "sign"); s.append(el("p", "", t.replace(" km", "\u00a0km"))); $("#signs").append(s); return s; });
drive.addEventListener("pointerdown", () => { gas = true; });
["pointerup", "pointercancel", "blur"].forEach(k => addEventListener(k, () => { gas = false; }));
$("#pedal").onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); gas = true; } }; $("#pedal").onkeyup = () => { gas = false; };
function moveDrive() {
  const q = drive.getBoundingClientRect(); if (q.bottom < 0 || q.top > H) { gas = false; return; }
  speed += ((gas ? 13 : 0) - speed) * (gas ? .03 : .05); if (speed < .05) speed = 0; dist += speed;
  const step = Math.max(620, W * .8), total = step * (signs.length - .35), p = Math.min(1, dist / total);
  $(".hills").style.transform = `translateX(${dist * .15 % 600}px)`; $(".trees").style.transform = `translateX(${dist * .6 % 300}px)`; $(".road i").style.transform = `translateX(${dist * 1.4 % 160}px)`;
  signs.forEach((s, i) => { let x = dist - i * step + W * (i ? -.35 : .5); if (i === signs.length - 1) x = Math.min(x, W * .5); s.style.transform = `translateX(${x}px)`; s.style.visibility = x > -300 && x < W + 20 ? "visible" : "hidden"; });
  $(".sunset").style.opacity = Math.max(0, Math.min(1, p * 2.4 - .3)); $(".night").style.opacity = Math.max(0, Math.min(1, p * 2.6 - 1.4)); drive.classList.toggle("dark2", p > .72);
  const now = performance.now(); car.style.transform = `translateY(${-Math.abs(Math.sin(now / 90)) * speed * .45}px) rotate(${Math.sin(now / 130) * speed * .05}deg)`;
  if (speed > 3 && now - puff > 130) { puff = now; const c = car.getBoundingClientRect(); add({ x: c.right - 20, y: c.bottom - c.height * .3, vx: rnd(3, 6), vy: rnd(-1.5, 0), g: -.03, s: rnd(8, 15), fade: .025, c: pick(["#ff4fa3", "#ff8fd2", "#ffffff"]) }); if (Math.random() < .3) note(110, .1, "sawtooth", 130); }
  if (p >= 1 && !arrived) { arrived = true; $("#driveH").textContent = "I don't care where we go, as long as you're on the bonnet."; $("#pedal").textContent = "Keep driving"; rain(80); [523, 659, 784].forEach((f, i) => setTimeout(() => note(f, .4), i * 130)); }
}

/* ---------- every office in the city ---------- */
let knocked = 0;
CONFIG.city.forEach(([name, text], i) => {
  const b = el("button", "bld"); b.setAttribute("aria-label", "Look inside " + name); b.style.cssText = `--h:${[80, 60, 74, 53, 68, 78, 62][i % 7]}%;--c:${["#ffe74a", "#93e1ff", "#ff7a3d", "#ff8fd2", "#c5a6ff", "#ffffff", "#ff8a8a"][i % 7]};--i:${i}`;
  const im = el("img"); im.src = "img/sneha.webp"; im.alt = ""; im.draggable = false; b.append(im, el("span", "", name));
  b.onclick = () => {
    const L = $("#cityLine"); if (!b.classList.contains("on")) knocked++; b.classList.add("on"); L.classList.remove("big2"); L.textContent = text; note(SCALE[i % 8], .3);
    const q = b.getBoundingClientRect(); boom(q.left + q.width / 2, q.top, 12, 6);
    if (knocked === CONFIG.city.length) { knocked = -99; setTimeout(() => { L.textContent = CONFIG.kismat; void L.offsetWidth; L.classList.add("big2"); $("#blocks").classList.add("party"); rain(130); [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => note(f, .4), k * 140)); }, 2600); }
  };
  $("#blocks").append(b);
});

/* ---------- the sky: stars, then a heart, then the two of you ---------- */
const sky = $("#sky"), heaven = $("#heaven"), HP = [[200, 330], [128, 268], [66, 200], [48, 124], [92, 62], [156, 66], [200, 118], [244, 66], [308, 62], [352, 124], [334, 200], [272, 268]];
const spark = s => `M0 ${-s}Q${s * .16} ${-s * .16} ${s} 0Q${s * .16} ${s * .16} 0 ${s}Q${-s * .16} ${s * .16} ${-s} 0Q${-s * .16} ${-s * .16} 0 ${-s}Z`;
$("#heartSky").innerHTML = `<path class="fill" d="M${HP.map(p => p.join(" ")).join("L")}Z"/>` + HP.map((p, i) => { const q = HP[(i + 1) % 12]; return `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`; }).join("") + HP.map(p => `<g transform="translate(${p[0]} ${p[1]})"><path class="star" d="${spark(17)}"/></g>`).join("");
const stars = [...sky.querySelectorAll(".star")], links = [...sky.querySelectorAll("line")]; let lit = 0, skyT = 0, phase = 0, born = 0, petal = 0, wish = 0;
$("#skyText").textContent = "Connect the stars. Go on, I hung them up for you.";
const cosmos = $("#cosmos"), sc = cosmos.getContext("2d"), tiny = new Image(); let grains = [], back = [], shots = [], SW = 0, SH = 0;
back = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), s: rnd(1, 3.4), p: rnd(0, 6), ox: 0, oy: 0 }));
tiny.onload = () => {
  const c = document.createElement("canvas"), w = c.width = tiny.width, h = c.height = tiny.height, g = c.getContext("2d"); g.drawImage(tiny, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, all = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] > 110) all.push({ u: x / w, v: y / h, c: `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` }); }
  all.sort(() => Math.random() - .5); grains = all.slice(0, innerWidth < 700 ? 3600 : 5200);
};
tiny.src = STARDUST;
function aim() { // size the sky and work out where every star must land
  SW = sky.clientWidth; SH = sky.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); cosmos.width = SW * d; cosmos.height = SH * d; sc.setTransform(d, 0, 0, d, 0, 0);
  const x = heaven.offsetLeft, y = heaven.offsetTop, w = heaven.offsetWidth, h = heaven.offsetHeight;
  grains.forEach(g => { g.tx = x + g.u * w; g.ty = y + g.v * h; });
}
function lightStar(i) {
  if (stars[i].classList.contains("on")) return;
  stars[i].classList.add("on"); lit++; note(SCALE[lit % 8], .5, "sine");
  links.forEach((l, k) => { if (stars[k].classList.contains("on") && stars[(k + 1) % 12].classList.contains("on")) l.classList.add("on"); });
  if (lit === 1) hush();
  if (lit === 12) { setTimeout(() => { sky.classList.add("full"); $("#skyText").textContent = CONFIG.stars; [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => note(f, .7, "sine"), k * 160)); }, 400); setTimeout(becomeUs, 4200); }
}
function becomeUs() {
  aim(); const cx = heaven.offsetLeft + heaven.offsetWidth / 2, cy = heaven.offsetTop + heaven.offsetHeight / 2;
  grains.forEach(g => { const a = rnd(0, 6.28), v = rnd(2, 15); g.x = cx + rnd(-40, 40); g.y = cy + rnd(-40, 40); g.vx = Math.cos(a) * v; g.vy = Math.sin(a) * v; g.wait = 55 + (1 - g.v) * 70 + rnd(0, 40); });
  phase = 1; born = 0; sky.classList.add("gone"); note(180, .9, "sine", 900);
  setTimeout(() => { sky.classList.add("there"); $("#skyText").textContent = CONFIG.us; [392, 523, 659, 784].forEach((f, k) => setTimeout(() => note(f, .9, "sine"), k * 200)); }, 5200);
  setTimeout(() => { phase = 2; }, 7000);
}
function shoot(x, y) {
  const q = sky.getBoundingClientRect(); shots.push({ x: x - q.left, y: y - q.top, t: 0 }); note(1200, .5, "sine", 500);
  if (phase === 2) $("#skyText").textContent = `Wish made: ${CONFIG.wishes[wish++ % CONFIG.wishes.length]}.`;
}
function moveSky(t) {
  const r = sky.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
  if (SW !== sky.clientWidth || SH !== sky.clientHeight) aim();
  const mx = mouse.x - r.left, my = mouse.y - r.top;
  if (lit < 12 && mouse.x > -900) stars.forEach((s, i) => { const q = s.getBoundingClientRect(); if (Math.hypot(q.left + q.width / 2 - mouse.x, q.top + q.height / 2 - mouse.y) < 42) lightStar(i); });
  sc.clearRect(0, 0, SW, SH); sc.fillStyle = "#fff";
  for (const b of back) { // background stars lean towards the cursor
    const X = b.x * SW, Y = b.y * SH; if (phase && X > heaven.offsetLeft - 40 && X < heaven.offsetLeft + heaven.offsetWidth + 40 && Y > heaven.offsetTop) continue;
    const d = Math.hypot(mx - X, my - Y), f = mouse.x > -900 && d < 190 ? (1 - d / 190) * .4 : 0;
    b.ox += ((mx - X) * f - b.ox) * .08; b.oy += ((my - Y) * f - b.oy) * .08;
    sc.globalAlpha = f ? 1 : .35 + .5 * Math.abs(Math.sin(t / 900 + b.p)); const s = b.s * (1 + f * 3); sc.beginPath(); sc.arc(X + b.ox, Y + b.oy, s / 2, 0, 7); sc.fill();
  }
  if (phase === 1) {
    born += Math.min(4, (t - skyT) / 16.7); const s = Math.max(1.7, heaven.offsetWidth / 120 * 1.5), fade = Math.max(0, Math.min(1, (430 - born) / 90)); sc.globalAlpha = fade;
    if (fade > 0) for (const g of grains) {
      if (born > g.wait) { g.vx += (g.tx - g.x) * .016; g.vy += (g.ty - g.y) * .016; g.vx *= .87; g.vy *= .87; } else { g.vx = g.vx * .97 - (g.y - g.ty) * .0008; g.vy = g.vy * .97 + (g.x - g.tx) * .0008; }
      const dx = g.x - mx, dy = g.y - my, d = dx * dx + dy * dy; if (d < 3600 && d > 1) { g.vx += dx / d * 26; g.vy += dy / d * 26; }
      g.x += g.vx; g.y += g.vy; sc.fillStyle = born < g.wait ? "#fff" : g.c; sc.fillRect(g.x, g.y, s, s);
    }
  }
  if (phase === 2 && !calm && t - petal > 260) { petal = t; add({ x: rnd(0, W), y: -10, vx: rnd(-.8, .8), vy: rnd(1, 2), g: .004, fade: .0025, s: rnd(5, 10), va: rnd(-.03, .03), c: pick(["#ff8fd2", "#ffc4e4", "#ff4fa3"]) }); }
  sc.lineCap = "round"; sc.strokeStyle = "#ffe74a";
  shots = shots.filter(s => (s.t += .035) < 1.5);
  for (const s of shots) { const k = Math.min(1, s.t), l = Math.max(0, s.t - .35), D = Math.max(260, SW * .3); sc.globalAlpha = Math.max(0, 1.5 - s.t); sc.lineWidth = 5; sc.beginPath(); sc.moveTo(s.x + D * (1 - l), s.y - D * .6 * (1 - l)); sc.lineTo(s.x + D * (1 - k), s.y - D * .6 * (1 - k)); sc.stroke(); }
  sc.globalAlpha = 1; skyT = t;
}

/* ---------- the question ---------- */
let running = null;
function ask() {
  const box = $("#askBox"); $("#ask").classList.remove("won"); box.textContent = "";
  box.append(el("h2", "big", `${S}, ${CONFIG.question[0].toLowerCase()}${CONFIG.question.slice(1)}`));
  const duel = el("div", "duel"), yes = el("button", "btn", "Yes"), no = el("button", "no"), lab = el("span", "", "No"); yes.id = "yes"; no.id = "no"; no.append(lab); duel.append(yes, no); box.append(duel);
  // "No" can never be picked: it runs from the cursor, from taps and from the keyboard
  const L = ["nope", "too slow", "I have legs", "lol", "skill issue", "nice try", "error 404", "out of stock", "not today", "still no no"]; let n = 0, ready = 0, dx = 0, dy = 0;
  no.tabIndex = -1;
  const flee = () => {
    if (Date.now() < ready) return; ready = Date.now() + 260;
    lab.textContent = L[n % L.length]; n++; yes.style.setProperty("--n", Math.min(n, 7)); note(900, .14, "square", 300); no.classList.add("legs");
    if (n === 6) toast("That button is decorative.", 1); if (n === 12) toast("My heart can do this all day.", 1);
    const b = no.getBoundingClientRect(), y = yes.getBoundingClientRect(), z = $("#ask").getBoundingClientRect(), bx = no.offsetLeft - yes.offsetLeft + y.left, by = no.offsetTop - yes.offsetTop + y.top;
    const lo = Math.max(z.top, 0) + 16, hi = Math.min(z.bottom, H) - b.height - 80; let X, Y, k = 0;
    do { X = rnd(14, W - b.width - 14); Y = rnd(lo, Math.max(lo, hi)); } while (++k < 80 && ((X < y.right + 14 && X + b.width > y.left - 14 && Y < y.bottom + 14 && Y + b.height > y.top - 14) || Math.hypot(X + b.width / 2 - mouse.x, Y + b.height / 2 - mouse.y) < 170));
    dx = X - bx; dy = Y - by; no.style.translate = `${dx}px ${dy}px`;
  };
  running = () => { if (touchy || !no.isConnected) return; const b = no.getBoundingClientRect(); if (Math.hypot(Math.max(b.left - mouse.x, 0, mouse.x - b.right), Math.max(b.top - mouse.y, 0, mouse.y - b.bottom)) < 45) flee(); };
  no.onclick = flee;
  yes.onclick = ringTime;
}
const hush = () => $("#toast").classList.remove("on");
function ringTime() {
  running = null; hush(); const box = $("#askBox"); box.textContent = "";
  [523, 659, 784].forEach((f, i) => setTimeout(() => note(f, .3), i * 120)); rain(90);
  const st = el("div", "stage"), F = [[186, 128], [236, 92], [288, 112], [336, 170]], line = (c, w) => F.map(f => `<path d="M${f[0]} ${f[1]}V300" stroke="${c}" stroke-width="${w}"/>`).join("") + `<path d="M196 350L104 252" stroke="${c}" stroke-width="${w}"/>`;
  st.innerHTML = `<svg viewBox="0 0 480 420" aria-hidden="true"><g fill="none" stroke-linecap="round">${line(INK, 58)}</g><path d="M157 270H365V340Q360 392 330 425H200Q157 380 157 330Z" fill="${INK}"/><g fill="none" stroke-linecap="round">${line("#d79a6c", 46)}</g><path d="M163 270H359V340Q354 390 326 425H204Q163 378 163 330Z" fill="#d79a6c"/><path d="M211 268V292M262 262V290M312 270V292" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>${F.map(f => `<rect x="${f[0] - 13}" y="${f[1] - 14}" width="26" height="30" rx="12" fill="#ff4fa3"/>`).join("")}<ellipse class="target" cx="288" cy="222" rx="38" ry="18" fill="none" stroke="#ffe74a" stroke-width="6" stroke-dasharray="10 8"/></svg>`;
  const r = el("button", "ring"); r.setAttribute("aria-label", "Put the ring on the finger"); r.innerHTML = '<svg viewBox="0 0 100 120"><use href="#ringArt"/></svg>'; st.append(r);
  box.append(el("h2", "big", "Forever, please. Put the ring on."), st, el("p", "", `${touchy ? "Drag" : "Grab"} the ring to the finger. No pressure. (Some pressure.)`));
  box.querySelector(".big").style.fontSize = "clamp(38px,min(7vw,14vh),92px)";
  let x = 0, y = 0, ox, oy, drag = false, done = false;
  const put = s => r.style.transform = `translate(${x}px,${y}px) scale(${s})`;
  // middle of the ring's band when it sits on the finger
  const goal = () => { const k = st.clientWidth / 480; return [288 * k - r.offsetWidth / 2, 222 * k - r.offsetHeight * .667]; };
  const wear = () => {
    if (done) return; done = true; [x, y] = goal(); r.classList.add("on"); put(.72); st.querySelector(".target").remove();
    const q = r.getBoundingClientRect(); boom(q.left + q.width / 2, q.top + q.height / 2, 60, 12); [784, 1047, 1319].forEach((f, i) => setTimeout(() => note(f, .4), i * 110));
    toast("It fits. So do we.", 1); setTimeout(won, 2200);
  };
  r.onpointerdown = e => { drag = true; ox = e.clientX - x; oy = e.clientY - y; r.setPointerCapture(e.pointerId); cur.classList.add("gone"); };
  r.onpointermove = e => { if (!drag || done) return; x = e.clientX - ox; y = e.clientY - oy; put(1.15); };
  r.onpointerup = r.onpointercancel = () => {
    if (!drag || done) return; drag = false; cur.classList.remove("gone"); const g = goal();
    if (Math.hypot(x - g[0], y - g[1]) < st.clientWidth * .13) wear();
    else { x = y = 0; put(1); toast(pick(["That's air. Aim for the finger.", "Wrong finger. The glowing one.", "Close. We believe in you."]), 1); }
  };
  r.onclick = e => { if (!e.detail) wear(); };
  $("#ask").scrollIntoView({ block: "start" });
}
function won() {
  hush(); cur.classList.remove("gone", "ringy"); tipText = ""; $("#ask").dataset.tip = "yours, forever"; const sec = $("#ask"), box = $("#askBox"); sec.classList.add("won"); box.textContent = "";
  const a = el("div", "word"), b = el("div", "word"); a.setAttribute("role", "img"); b.setAttribute("role", "img");
  const pic = el("div", "amp"), im = el("img"); im.src = "img/dance.webp"; im.alt = `${U} twirling ${S}`; im.draggable = false; pic.append(im); box.append(a, pic, b); makeWord(a, S, 1); makeWord(b, U, 1);
  box.append(el("p", "", `Forever starts now. No returns, no exchanges. Cancel all my meetings. ${touchy ? "Tap" : "Click"} anywhere for fireworks.`));
  const r = el("div", "row"), t = el("a", "btn", `Tell ${U} on WhatsApp`); t.id = "tell"; t.target = "_blank"; t.rel = "noopener";
  t.href = `https://wa.me/${(CONFIG.whatsapp || "").replace(/\D/g, "")}?text=${encodeURIComponent(`It's a YES, ${U}. We're getting MARRIED. Now stop refreshing WhatsApp and come here.`)}`;
  r.append(t); box.append(r); fitWords(); sec.scrollIntoView({ block: "start" });
  [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => note(f, .4), i * 130));
  rain(180); for (let i = 0; i < 6; i++) setTimeout(() => boom(rnd(W * .1, W * .9), rnd(H * .1, H * .6), 26, 11), 300 + i * 350);
}
ask();

/* ---------- things that react to everything else ---------- */
let trail = 0, dir = 0, flips = [], idleT, tipX = 0, tipY = 0, tipText = "";
const cur = $("#cur"), tip = $("#tip");
const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => toast(pick(["Hello? Did you fall asleep?", "Take your time. This isn't a deadline.", `${U} is probably sweating right now.`])), 14000); };
function track(x, y) {
  const dx = x - mouse.x, dy = y - mouse.y, fresh = mouse.x < -900; mouse.x = x; mouse.y = y; idle(); if (fresh) return;
  mouse.vx = dx; mouse.vy = dy; trail += Math.hypot(dx, dy);
  if (trail > 46 && !calm) { trail = 0; add({ x, y, vx: rnd(-1, 1), vy: rnd(-1, .5), s: rnd(5, 10), fade: .03, va: rnd(-.1, .1) }); }
  if (Math.abs(dx) > 12 && Math.sign(dx) !== dir) { dir = Math.sign(dx); const t = Date.now(); flips = flips.filter(f => t - f < 900); flips.push(t);
    if (flips.length > 7) { flips = []; const m = $("#main"); m.classList.remove("dizzy"); void m.offsetWidth; m.classList.add("dizzy"); toast("Stop, everyone in here is dizzy."); } }
}
addEventListener("pointermove", e => { if (e.pointerType === "touch") return; document.body.classList.add("mouse"); track(e.clientX, e.clientY); const t = e.target.closest?.("[data-tip]"); tipText = t ? t.dataset.tip : ""; cur.classList.toggle("ringy", !!(e.target.closest?.("#ask") && $("#yes"))); cur.classList.toggle("hot", !!e.target.closest?.("button,a,.ltr,.stk,.idc")); running?.(); });
addEventListener("touchstart", e => { mouse.x = -999; track(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
addEventListener("touchmove", e => track(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
addEventListener("touchend", () => setTimeout(() => { mouse.x = mouse.y = -999; }, 350), { passive: true });
document.documentElement.addEventListener("mouseleave", () => { mouse.x = mouse.y = -999; tipText = ""; toast("Where are you going?"); });
addEventListener("pointerdown", () => { touched = true; cur.classList.add("down"); }); addEventListener("pointerup", () => cur.classList.remove("down"));
let lastClick = 0;
addEventListener("click", e => {
  if (!e.detail) return; const x = e.clientX, y = e.clientY, t = Date.now(), won = $("#ask.won")?.contains(e.target);
  if (won) { boom(x, y, 34, 12); note(pick(SCALE), .3); }
  else if (!e.target.closest("button,a")) {
    if (e.target.closest("#sky")) shoot(x, y);
    else if (e.target.closest("#drive")) note(330, .25, "square", 325);
    else if (t - lastClick < 330) { add({ x, y, s: 80, k: "heart", c: "#ff4fa3", g: 0, vy: -1, fade: .022, grow: 1 }); note(784, .3); }
    else { boom(x, y, 6, 4); word(pick(["boop", "hehe", "ow", "again!", "rude", "mwah", "bestie??", "slay"]), x, y - 14); note(pick(SCALE), .12); }
  }
  lastClick = t;
});
addEventListener("contextmenu", e => { e.preventDefault(); if (!touchy) toast("Right-click? You already have my heart.", 1); });
let typed = "";
addEventListener("keydown", e => {
  if (e.key.length !== 1 || e.key === " " || e.ctrlKey || e.metaKey || e.altKey) return; touched = true;
  word(e.key.toUpperCase(), rnd(W * .15, W * .85), H * .8, 90); note(SCALE[e.key.charCodeAt(0) % 8], .2); idle();
  typed = (typed + e.key.toLowerCase()).slice(-20);
  if (typed.endsWith(U.toLowerCase())) { rain(150); toast(`You typed ${U}. Unprompted. Interesting.`, 1); }
  else if (typed.endsWith(S.toLowerCase())) { rain(80); toast("Yes, that's you. Icon behaviour.", 1); }
});
document.addEventListener("copy", () => toast("Screenshotting for the group chat, are we?", 1));
document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "Wow. Left me on read." : `For ${S}`; if (!document.hidden) toast("Oh, look who came back.", 1); });
addEventListener("scroll", () => { idle(); tipText = ""; if (Math.abs(sv) > 90) toast("Slow down, you'll miss the good parts."); }, { passive: true });
let rz, lw = innerWidth;
addEventListener("resize", () => { fit(); fitWords(); clearTimeout(rz); rz = setTimeout(() => { if (innerWidth === lw) return; lw = innerWidth; if (balls.length) buildPile(); paintFoil(); cards.w = 0; aim(); toast("Stop squishing me."); }, 250); });

function loop(t) {
  moveLetters(); moveStrips(); moveTorch(t); moveSky(t); movePile(); moveCards(); moveDrive(); drawBits();
  if (!touchy) {
    cur.style.transform = `translate(${mouse.x}px,${mouse.y}px)`; tipX += (mouse.x + 24 - tipX) * .16; tipY += (mouse.y + 26 - tipY) * .16;
    if (tip.textContent !== tipText) tip.textContent = tipText; tip.style.opacity = tipText ? 1 : 0;
    tip.style.transform = `translate(${Math.min(tipX, W - tip.offsetWidth - 8)}px,${Math.min(tipY, H - 36)}px)`;
  }
  mouse.vx = (mouse.vx || 0) * .8; mouse.vy = (mouse.vy || 0) * .8;
  requestAnimationFrame(loop);
}
fit(); fitWords(); idle(); paintFoil(); document.fonts?.load("40px Modak").then(paintFoil).catch(() => {});
document.fonts?.load("40px Modak").then(fitWords).catch(() => {});
document.fonts?.ready.then(() => { fitWords(); paintFoil(); });
requestAnimationFrame(loop);
}
