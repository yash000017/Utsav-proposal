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

/* ---------- one thing at a time ----------
   Everything after the current scene is taken off the page until that scene is finished.
   Add ?preview to the address to open every scene at once (for Utsav, not for Sneha). */
const LEVELS = [ // [scene, how many steps, what to tell her]
  ["hero", 1, "Hold the heart till the sun comes up"], ["bonk", CONFIG.secrets.length, "Bonk every secret out of Utsav"], ["cards", 1, "Bring the two ID cards together"],
  ["scratch", 1, "Scratch the card open"], ["pop", CONFIG.balloons.length, "Pop every balloon"],
  ["drive", CONFIG.story.length + 1, "Hold Forward and stop at every date"], ["city", CONFIG.city.length, "Knock on every office"], ["sky", 1, "Send up every wish, then watch"], ["ask", 1, ""]
];
const PREVIEW = /[?&]preview\b/.test(location.search), doneSteps = {}, next = $("#next"); let level = 0, unlocked = 0, stuck = 0;
try { sessionStorage.removeItem("level"); } catch { /* fine */ } // nothing is remembered: every visit starts at the first scene
if (PREVIEW) unlocked = LEVELS.length - 1;
level = unlocked; history.scrollRestoration = "manual"; scrollTo(0, 0);
const shown = id => !$("#" + id).classList.contains("locked");
function applyLocks() { let past = false; for (const c of $("#main").children) { c.classList.toggle("locked", past); if (c.id === LEVELS[unlocked][0]) past = true; } }
applyLocks();
const task = () => { const [id, n, t] = LEVELS[level], k = doneSteps[id] || 0; return t + (n > 1 ? ` (${k} of ${n})` : ""); };
function did(id, count) { // call it whenever something in a scene gets done
  const i = LEVELS.findIndex(l => l[0] === id); doneSteps[id] = count ?? (doneSteps[id] || 0) + 1; stuck = 0;
  if (i !== level || i !== unlocked || doneSteps[id] < LEVELS[i][1] || i === LEVELS.length - 1) return;
  unlocked = level = i + 1; applyLocks();
  paintFoil(); cards.w = 0; next.textContent = "Unlocked! Next ↓"; next.classList.add("on"); setTimeout(() => sfx.play("unlock"), 250);
}
next.onclick = () => { if (next.dataset.skip) { delete next.dataset.skip; did(LEVELS[level][0], 99); } next.classList.remove("on"); $("#" + LEVELS[level][0]).scrollIntoView({ behavior: calm ? "auto" : "smooth" }); };
const atEnd = () => innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
function nag() { if (unlocked < LEVELS.length - 1 && atEnd() && !next.classList.contains("on") && Date.now() - lastToast > 3500) sfx.play("nope"), toast(`${pick(["Not so fast.", "Nice try.", "No skipping."])} ${task()}.`); }
addEventListener("wheel", e => { if (e.deltaY > 0) nag(); }, { passive: true });
addEventListener("keydown", e => { if (["ArrowDown", "PageDown", "End"].includes(e.key)) nag(); });
let swipe = null;
addEventListener("touchstart", e => { swipe = e.target.closest("button,.ltr,.idc,#foil,.sky,.drive") ? null : e.touches[0].clientY; }, { passive: true });
addEventListener("touchmove", e => { if (swipe !== null && swipe - e.touches[0].clientY > 60) { swipe = null; nag(); } }, { passive: true });
setInterval(() => { // never leave her stranded: after 90 seconds with no progress, offer a way on
  if (document.hidden || unlocked >= LEVELS.length - 1) return; const r = $("#" + LEVELS[level][0]).getBoundingClientRect(); if (r.top > H * .5) return;
  if (++stuck > 90 && !next.classList.contains("on")) { next.dataset.skip = 1; next.textContent = "Stuck? Let me through"; next.classList.add("on"); }
}, 1000);
function moveNext() { if (next.classList.contains("on") && !next.dataset.skip && $("#" + LEVELS[level][0]).getBoundingClientRect().top < H * .35) next.classList.remove("on"); }

/* ---------- the little two ---------- */
const crew = [];
const cast = (host, w, o) => { const a = avatar(w, o); crew.push(a); host.append(a); return a; };
function moveCrew() { // their heads turn towards the cursor
  for (const a of crew) {
    if (!a.isConnected) continue; const r = a.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || !r.width) continue;
    const far = mouse.x < -900, dx = far ? 0 : mouse.x - r.left - r.width / 2, dy = far ? 0 : mouse.y - r.top - r.height * .35, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 90);
    a.ex = (a.ex || 0) + (dx / d * k * 3.4 - (a.ex || 0)) * .2; a.ey = (a.ey || 0) + (dy / d * k * 4 - (a.ey || 0)) * .2;
    for (const p of a.pu) p.setAttribute("transform", `translate(${(a.ex * 1.6).toFixed(1)} ${a.ey.toFixed(1)}) rotate(${((a.classList.contains("av-u") ? 1 : -1) * a.ey * 2.6 + a.ex).toFixed(1)} 120 185)`);
  }
}

/* ---------- sound ---------- */
let muted = false, touched = false;
const note = (f = 520, len, type, to) => sfx.play("note", f, len, type, to);
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047];
$("#mute").onclick = e => { muted = !muted; sfx.mute(muted); e.target.textContent = muted ? "Sound off" : "Sound on"; e.target.setAttribute("aria-pressed", muted); };

/* ---------- toast ---------- */
let toastT = 0, lastToast = 0;
function toast(t, force) {
  if (!force && Date.now() - lastToast < 3500) return;
  lastToast = Date.now(); if (!/No skipping|Nice try|Not so fast/.test(t)) sfx.play("toast");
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
      L.sq = .3; note(SCALE[i % 8], .35); sfx.play("grab");
    });
    e.addEventListener("pointermove", ev => { if (!L.drag) return; const nx = ev.clientX - L.ox, ny = ev.clientY - L.oy; L.vx = (nx - L.x) * .7; L.vy = (ny - L.y) * .7; L.moved += Math.abs(nx - L.x) + Math.abs(ny - L.y); L.x = nx; L.y = ny; });
    const up = () => { if (L.drag && L.moved > 120) sfx.play("fling"), toast(pick(["Put me down. Actually, don't.", "Wheeeee", "That's assault. Cute assault."])); L.drag = false; };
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
      const sc = w.shy && (L.drag || d < R); if (sc && !L.sc) sfx.play("squeak"); L.sc = sc; e.classList.toggle("scared", sc);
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
  const cw = document.documentElement.clientWidth;
  fitWord($("#name"), 1, cw * .93, innerHeight * .46);
  document.querySelectorAll(".won .word").forEach(w => fitWord(w, 1, cw * .86, innerHeight * .13));
}
setInterval(() => { if (!words.length) return; const w = pick(words), L = pick(w.ls); L.e.classList.add("blink"); setTimeout(() => L.e.classList.remove("blink"), 140); }, 900);

/* ---------- the opening: she holds the heart and the sun comes up ---------- */
const hero = $("#hero"), hold = $("#hold"), lit = $("#lit"), pc = $("#petals"), pg = pc.getContext("2d"); let holding = false, sunUp = 0, risen = false, lineNow = -1, heroT = 0, PW = 0, PH = 0, glowX = 0, glowY = 0, glowR = 0, heroOff = false;
$("#name").setAttribute("aria-label", S); const glow = [...S.toUpperCase()].map(ch => { const e = el("span", "gl", ch); e.setAttribute("aria-hidden", "true"); $("#name").append(e); return e; });
const line = i => { if (i === lineNow) return; lineNow = i; const p = $("#line1"); p.textContent = CONFIG.opening[i]; p.classList.remove("on"); void p.offsetWidth; p.classList.add("on"); };
line(0);
const press = on => { if (risen || on === holding) return; holding = on; hold.classList.toggle("down", on); if (on) { touched = true; sfx.wake(); sfx.play("swell"); stuck = 0; $("#holdT").textContent = "Don't let go"; } else $("#holdT").textContent = sunUp > .1 ? "Hey, come back. Hold it" : "Press and hold"; };
hold.addEventListener("pointerdown", e => { hold.setPointerCapture(e.pointerId); press(true); });
["pointerup", "pointercancel", "blur"].forEach(k => hold.addEventListener(k, () => press(false)));
hold.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(true); } }; hold.onkeyup = e => { if (e.key === " " || e.key === "Enter") press(false); };
const drops = Array.from({ length: innerWidth < 700 ? 34 : 64 }, (_, i) => ({ x: Math.random(), y: Math.random(), vx: 0, vy: 0, s: rnd(5, 13), a: rnd(0, 6), r: rnd(-.02, .02), f: rnd(.5, 1.3), bo: i % 4 === 0, c: pick(["#ffb3d1", "#ff8fb8", "#ffd3e2", "#f76a9c"]) }));
function moveHero(t) {
  const off = scrollY > H * 1.05; if (off !== heroOff) { heroOff = off; hero.classList.toggle("off", off); } if (off) return;
  const dt = Math.min(3, (t - heroT) / 16.7 || 1); heroT = t;
  if (!risen) {
    const was = sunUp; sunUp = Math.max(0, Math.min(1, sunUp + (holding ? 1 / 190 : -1 / 260) * dt)); const n = glow.length;
    for (let i = 0; i < n; i++) if (was < (i + 1) / (n + 1) && sunUp >= (i + 1) / (n + 1)) sfx.play("star", i * 2);
    if (holding) line(sunUp > .58 ? 2 : sunUp > .12 ? 1 : Math.max(0, lineNow)); else if (sunUp === 0) line(0);
    if (sunUp >= 1) { risen = true; holding = false; hold.classList.remove("down"); hero.classList.add("risen"); line(3); sfx.play("bloom"); setTimeout(() => sfx.play("love"), 350); drops.forEach(d => { d.vx = rnd(-7, 7); d.vy = rnd(-11, -2); }); setTimeout(() => did("hero", 1), 1500); }
  }
  const p = sunUp, e = p * p * (3 - 2 * p); hero.style.setProperty("--p", e.toFixed(4)); $("#ringB").style.strokeDashoffset = 100 - p * 100;
  // her cursor is a small light: it shows the real colours wherever it goes
  const q = lit.getBoundingClientRect(), on = mouse.x > -900, tx = on && p < .5 ? mouse.x - q.left : q.width / 2, ty = on && p < .5 ? mouse.y - q.top : q.height * .4;
  if (!glowR) { glowX = tx; glowY = ty; } glowX += (tx - glowX) * .12 * dt; glowY += (ty - glowY) * .12 * dt; glowR += ((on ? H * .17 : 1) + e * H * 1.5 - glowR) * .1 * dt;
  const m = risen && glowR > H ? "none" : `radial-gradient(circle at ${glowX.toFixed(0)}px ${glowY.toFixed(0)}px,#000 ${(glowR * .25).toFixed(0)}px,#0000 ${glowR.toFixed(0)}px)`; lit.style.webkitMaskImage = lit.style.maskImage = m;
  glow.forEach((g, i) => { const r = g.getBoundingClientRect(), d = on ? Math.hypot(r.left + r.width / 2 - mouse.x, r.top + r.height / 2 - mouse.y) : 1e4, near = Math.max(0, 1 - d / (H * .42)) * .75, k = Math.max(0, Math.min(1, p * (glow.length + 1) - i)); g.style.setProperty("--l", Math.max(near, k).toFixed(3)); });
  if (PW !== hero.clientWidth || PH !== hero.clientHeight) { PW = hero.clientWidth; PH = hero.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); pc.width = PW * d; pc.height = PH * d; pg.setTransform(d, 0, 0, d, 0, 0); }
  pg.clearRect(0, 0, PW, PH);
  for (const d of drops) { // petals drift, scatter from the cursor, and lift while she holds
    let x = d.x * PW, y = d.y * PH; const ax = x - mouse.x, ay = y + scrollY - mouse.y, g = Math.hypot(ax, ay);
    if (on && g < 130 && g > 1) { const f = (1 - g / 130) * 1.1; d.vx += ax / g * f; d.vy += ay / g * f; }
    d.vx += (Math.sin(t / 1400 + d.a) * .5 * d.f - d.vx) * .03 * dt; d.vy += ((holding ? -2.6 : .75) * d.f - d.vy) * .03 * dt; if (calm) d.vx = d.vy = 0;
    x += d.vx * dt; y += d.vy * dt; if (y > PH + 20) y = -18; if (y < -22) y = PH + 16; if (x > PW + 20) x = -18; if (x < -22) x = PW + 16; d.x = x / PW; d.y = y / PH; d.a += (d.r + d.vx * .008) * dt;
    if (d.bo) { pg.globalAlpha = .16 + .2 * Math.abs(Math.sin(t / 1300 + d.f * 9)); pg.fillStyle = "#ffe2a8"; pg.beginPath(); pg.arc(x, y, d.s * .55, 0, 7); pg.fill(); continue; }
    pg.globalAlpha = .55 + .4 * e; pg.fillStyle = d.c; pg.save(); pg.translate(x, y); pg.rotate(d.a); pg.scale(1, .35 + .65 * Math.abs(Math.sin(d.a * 1.7))); pg.beginPath(); pg.moveTo(0, d.s); pg.bezierCurveTo(-d.s * 1.1, d.s * .2, -d.s * .7, -d.s, 0, -d.s * .6); pg.bezierCurveTo(d.s * .7, -d.s, d.s * 1.1, d.s * .2, 0, d.s); pg.fill(); pg.restore();
  }
  pg.globalAlpha = 1;
}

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

/* ---------- bonk Utsav ---------- */
const bonk = $("#bonk"), LABELS = ["Leave forms", "Tiffin", "Do not open", "Meeting room", "HR files", "Lost pens"];
const holes = LABELS.map((t, i) => {
  const b = el("button", "hole"), h = el("span", "pop-up"); b.setAttribute("aria-label", "Drawer: " + t); b.style.setProperty("--c", COL[i % 5]);
  const u = cast(h, "u", { look: ["office", "date", "road"][i % 3], crop: "bust" }); b.append(h, el("span", "plate", t)); $("#drawers").append(b);
  const o = { b, h, u, who: null }; b.addEventListener("pointerdown", e => slap(o, e.clientX, e.clientY)); b.onclick = e => { if (!e.detail) { const q = b.getBoundingClientRect(); slap(o, q.left + q.width / 2, q.top + q.height / 3); } }; return o;
});
const her = cast(el("span"), "s", { look: "office", crop: "bust" });
let bonks = 0, popAt = 0, pops = 0, lastHole = null;
$("#confess").textContent = `He's hiding in the drawers. ${touchy ? "Tap" : "Hit"} him when he pops up.`;
function down(o) { if (o.who === "u") o.u.mood(); o.who = null; o.b.classList.remove("up"); }
function slap(o, x, y) {
  const c = el("div", "swat"); c.innerHTML = '<svg viewBox="0 0 80 130"><use href="#chappal"/></svg>'; c.style.left = x + "px"; c.style.top = y + "px"; document.body.append(c); setTimeout(() => c.remove(), 320);
  if (o.who === "s") { toast("Never bonk the queen.", 1); her.mood("shock", 900); sfx.play("royal"); popAt = performance.now() + 900; return; }
  if (o.who !== "u" || o.hit) { sfx.play("miss"); if (bonks < CONFIG.secrets.length) toast(pick(["Missed. He's quick when he's scared.", "That drawer did nothing wrong.", "So close. To the wrong drawer."])); return; }
  o.hit = true; sfx.play("bonk"); word(pick(["BONK", "THWACK", "PHAT"]), x, y - 30, 54); boom(x, y, 14, 8); o.b.classList.add("bonked"); o.u.mood("nerv");
  $("#confess").textContent = `“${CONFIG.secrets[bonks]}”`; $("#confess").classList.remove("big3"); void bonk.offsetWidth; $("#confess").classList.add("big3"); bonks++; did("bonk", Math.min(bonks, CONFIG.secrets.length - .5));
  setTimeout(() => { o.b.classList.remove("bonked"); o.hit = false; down(o); }, 1100); popAt = performance.now() + 1900;
  if (bonks === CONFIG.secrets.length) { popAt = Infinity; setTimeout(() => { $("#confess").textContent = "That's everything. I have no secrets left. And a headache."; holes.forEach((h, i) => setTimeout(() => { h.h.replaceChildren(h.u); h.b.classList.add("up"); h.u.mood("love"); note(SCALE[i], .2); }, i * 110)); rain(70); did("bonk", CONFIG.secrets.length); }, 2600); }
}
function moveBonk(t) { // one drawer pops open at a time; now and then it's her instead of him
  if (!shown("bonk") || t < popAt || bonks >= CONFIG.secrets.length) return; const r = bonk.getBoundingClientRect(); if (r.top > H * .5 || r.bottom < H * .4) return;
  holes.forEach(o => { if (!o.hit) down(o); }); const o = pick(holes.filter(h => h !== lastHole && !h.hit)); lastHole = o; pops++;
  const queen = pops % 5 === 4; o.h.replaceChildren(queen ? her : o.u); o.who = queen ? "s" : "u"; o.b.classList.add("up"); if (!queen) o.u.mood(); sfx.play("drawer"); popAt = t + (touchy ? 1500 : 1300);
}

/* ---------- the six dates: each one is a stop on the drive ---------- */
const stand = $("#stand"), P = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const H9 = (x, y, s, c, cls = "") => `<path class="${cls}" d="M${x} ${y + 10 * s}c${-19 * s} ${-12 * s} ${-8 * s} ${-24 * s} 0 ${-14.5 * s}c${8 * s} ${-9.5 * s} ${19 * s} ${2.500 * s} 0 ${14.5 * s}Z" fill="${c}" ${P}/>`;
const board = (t1, t2, c) => `<g transform="translate(0 -100)"><path d="M150 70V400" stroke="${INK}" stroke-width="12"/><rect x="24" y="10" width="252" height="76" rx="14" fill="${c}" ${P}/><text x="150" y="${t2 ? 44 : 58}" class="bt">${t1}</text>${t2 ? `<text x="150" y="72" class="bt sm">${t2}</text>` : ""}</g>`;
// an open-air food park at dusk: a ring of stalls, a little stage in the middle, lights overhead
const txt = (x, y, t, s, c = INK) => `<text x="${x}" y="${y}" class="bt" style="fill:${c};font:${s < 24 ? `900 ${s}px Gabarito` : `400 ${s}px Modak`},sans-serif">${t}</text>`;
function chowk() {
  const stall = (x, name, a, b) => `<g transform="translate(${x} 0)"><path d="M10 20V300M170 20V300" stroke="${INK}" stroke-width="9"/><rect x="10" y="40" width="160" height="140" fill="#ffdf9a" stroke="${INK}" stroke-width="5"/><path d="M22 92H158M22 134H158" stroke="${INK}" stroke-width="5"/>${[34, 62, 90, 118, 142].map((q, i) => `<rect x="${q - 9}" y="${i % 2 ? 70 : 74}" width="18" height="${i % 2 ? 20 : 16}" rx="4" fill="${[a, "#fff", b][i % 3]}" stroke="${INK}" stroke-width="3"/><circle cx="${q}" cy="124" r="8" fill="${[b, "#ffb01f", a][i % 3]}" stroke="${INK}" stroke-width="3"/>`).join("")}<rect x="2" y="180" width="176" height="120" fill="${a}" ${P}/><path d="M2 204H178" stroke="${INK}" stroke-width="5"/>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-6 + i * 32} -6H${26 + i * 32}V38a16 16 0 0 1-32 0Z" fill="${i % 2 ? "#fff" : b}" stroke="${INK}" stroke-width="4"/>`).join("")}<rect x="14" y="-50" width="152" height="42" rx="9" fill="#fff" ${P}/>${txt(90, -19, name, 29)}</g>`;
  const bulbs = (y, d) => { let o = ""; for (let i = 0; i <= 26; i++) { const x = -560 + i * 55, yy = y + 24 * Math.sin(i * 1.05 + d); o += `<circle class="bulb" style="animation-delay:${-(i % 5) * .2}s" cx="${x}" cy="${yy + 9}" r="7" fill="${i % 2 ? "#ffe74a" : "#ffb870"}"/>`; } let p = ""; for (let i = 0; i <= 104; i++) p += `${i ? "L" : "M"}${-560 + i * 13.75} ${(y + 24 * Math.sin(i * .2625 + d)).toFixed(1)}`; return `<path d="${p}" fill="none" stroke="#072a33" stroke-width="4"/>${o}`; };
  return `<path d="M-900 120Q-300 60 150 60T1200 120V300H-900Z" fill="#0a3642"/>${stall(-450, "Momos", "#ff4fa3", "#c5a6ff")}${stall(-245, "Chaat", "#ff7a3d", "#ffe74a")}${stall(-40, "Pizza", "#e0263c", "#8fe3a5")}${stall(160, "Shakes", "#2b3cff", "#ff8fd2")}${stall(365, "Dosa", "#1f7a50", "#ffb01f")}${stall(570, "Kulfi", "#ff8fd2", "#93e1ff")}
  <path d="M84 250H216L236 300H64Z" fill="#8a5a3a" ${P}/><path d="M150 252V176" stroke="${INK}" stroke-width="6"/><circle cx="150" cy="170" r="11" fill="#c8c8d4" ${P}/>
  ${bulbs(-92, 0)}<g transform="translate(150 -86)"><rect x="-126" y="-30" width="252" height="58" rx="14" fill="#ffe74a" stroke="${INK}" stroke-width="7"/>${txt(0, 13, "URBAN CHOWK", 36)}</g>
  ${[[-14, -118], [312, -122], [-250, -126], [540, -124]].map(([x, y], i) => `<g class="tune" style="animation-delay:${-i * .6}s"><path transform="translate(${x} ${y})" d="M0 20V-10L20-15V14" fill="none" stroke="#fff" stroke-width="5"/><ellipse cx="${x - 6}" cy="${y + 21}" rx="8" ry="6" fill="#fff"/><ellipse cx="${x + 14}" cy="${y + 15}" rx="8" ry="6" fill="#fff"/></g>`).join("")}`;
}
// a loud, happy Punjabi dhaba: truck art, brass, marigolds, and a wall of legends
function dhaba() {
  const flower = (x, y, r, a, b) => `<g transform="translate(${x} ${y})">${[0, 45, 90, 135, 180, 225, 270, 315].map(d => `<ellipse cy="${-r * .62}" rx="${r * .3}" ry="${r * .45}" fill="${a}" stroke="${INK}" stroke-width="2.5" transform="rotate(${d})"/>`).join("")}<circle r="${r * .36}" fill="${b}" stroke="${INK}" stroke-width="3"/></g>`;
  const frame = (x, y, pic, name, a) => `<g class="hangs" transform="rotate(${a} ${x + 62} ${y})"><path d="M${x + 62} ${y - 16}L${x + 20} ${y}M${x + 62} ${y - 16}L${x + 104} ${y}" stroke="${INK}" stroke-width="3"/><rect x="${x}" y="${y}" width="124" height="142" rx="6" fill="#ffc928" ${P}/><rect x="${x + 12}" y="${y + 12}" width="100" height="94" fill="#93e1ff" stroke="${INK}" stroke-width="3"/><svg x="${x + 13.500}" y="${y + 13}" width="97" height="91" viewBox="0 0 97 91"><image href="img/${pic}.webp" x="4" y="4" width="89" height="110" preserveAspectRatio="xMidYMin meet"/></svg>${txt(x + 62, y + 131, name, 20)}</g>`;
  const pot = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14-40H14L10-28Q34-20 34 4 34 28 0 28T-34 4Q-34-20-10-28Z" fill="#e8a42c" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-22-4Q-20-14-10-18" fill="none" stroke="#fff3b8" stroke-width="5" stroke-linecap="round"/></g>`;
  let dado = "", garland = ""; for (let i = 0; i < 30; i++) { const x = -720 + i * 60; dado += `<path d="M${x} 262l30-26 30 26-30 26Z" fill="${["#ff4fa3", "#ffe74a", "#1fa37a"][i % 3]}" stroke="${INK}" stroke-width="3"/><path d="M${x + 18} 262l12-10 12 10-12 10Z" fill="#fff"/>`; }
  for (let i = 0; i < 9; i++) for (let k = 0; k <= 8; k++) garland += `<circle cx="${-570 + i * 160 + k * 20}" cy="${-34 + 30 * Math.sin(k / 8 * Math.PI)}" r="10.500" fill="${k % 2 ? "#ffb01f" : "#ff7a3d"}" stroke="${INK}" stroke-width="2.500"/>`;
  return `<rect x="-900" y="-60" width="2100" height="360" fill="#ff8a1f"/><rect x="-900" y="224" width="2100" height="76" fill="#14574a"/><path d="M-900 224H1200" stroke="${INK}" stroke-width="6"/>${dado}
  ${frame(-350, 34, "utsav-road", "Legend", -3)}${frame(520, 34, "sneha-road", "Legend", 3)}
  <path d="M-205 120H-95M400 120H505" stroke="#6b3a1e" stroke-width="12"/>${pot(-176, 92, .9)}${pot(-122, 94, .8)}${pot(428, 94, .8)}${pot(480, 92, .9)}
  ${garland}<rect x="-900" y="-112" width="2100" height="72" fill="#14574a" stroke="${INK}" stroke-width="6"/>
  ${[-500, -400, -300, -200, -100, 400, 500, 600, 700, 800].map((x, i) => flower(x, -76, 30, ["#ff4fa3", "#ffe74a", "#93e1ff"][i % 3], ["#ffe74a", "#e0263c", "#ff7a3d"][i % 3])).join("")}
  <rect x="-22" y="-122" width="344" height="90" rx="18" fill="#ffe74a" stroke="${INK}" stroke-width="7"/><rect x="-10" y="-110" width="320" height="66" rx="11" fill="none" stroke="#e0263c" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>${txt(150, -74, "LEGENDS OF PUNJAB", 32, "#c4162f")}${txt(150, -51, "hungry ok please", 21)}
  ${[-58, 358].map(x => `<g class="parandi" style="transform-origin:${x}px -40px"><path d="M${x} -40V0" stroke="${INK}" stroke-width="5"/><path d="M${x - 12} 0H${x + 12}L${x + 17} 44H${x - 17}Z" fill="#ff2f7e" ${P}/><path d="M${x - 5} 10L${x - 7} 40M${x + 5} 10L${x + 7} 40" stroke="#ffe74a" stroke-width="4"/></g>`).join("")}`;
}
const box = (x, y, w, h, c, r = 8, sw = 5) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${INK}" stroke-width="${sw}"/>`;
// a strictly professional work call: his desk on the left, the new intern's on the right, and a clock that knows better
function workcall() {
  const clock = (x, h, m, t, c) => `<g transform="translate(${x} -78)"><circle r="33" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M0 0L${20 * Math.sin(m / 30 * Math.PI)} ${-20 * Math.cos(m / 30 * Math.PI)}M0 0L${13 * Math.sin((h + m / 60) / 6 * Math.PI)} ${-13 * Math.cos((h + m / 60) / 6 * Math.PI)}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle r="4" fill="#ff4fa3"/></g>${box(x - 46, -38, 92, 28, c, 8, 4)}${txt(x, -17, t, 18)}`;
  const left = (x, y, t, n, c = INK) => t.map((l, k) => `<text x="${x}" y="${y + k * n * 1.35}" style="font:900 ${n}px Gabarito,sans-serif;fill:${c}">${l}</text>`).join("");
  const desk = (x, c) => `${box(x, 204, 250, 18, c, 6)}<path d="M${x + 18} 222V300M${x + 232} 222V300" stroke="${INK}" stroke-width="10"/>`;
  const note = (x, y, c, a) => `<rect x="${x}" y="${y}" width="34" height="34" fill="${c}" stroke="${INK}" stroke-width="3" transform="rotate(${a} ${x + 17} ${y + 17})"/><path d="M${x + 8} ${y + 13}h18M${x + 8} ${y + 21}h12" stroke="${INK}" stroke-width="3" transform="rotate(${a} ${x + 17} ${y + 17})"/>`;
  let flags = ""; for (let k = 0; k < 17; k++) flags += `<path d="M${196 + k * 40} -130h34l-17 26Z" fill="${COL[k % 5]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
  return `<rect x="-1400" y="-1000" width="1550" height="1300" fill="#8ccbff"/><rect x="150" y="-1000" width="1550" height="1300" fill="#ffb3dd"/><rect x="-1400" y="262" width="1550" height="38" fill="#4a78c9"/><rect x="150" y="262" width="1550" height="38" fill="#e06aa8"/>
  ${box(-540, -30, 230, 150, "#fff", 10, 6)}${txt(-425, -4, "Today's tickets", 21)}${[["Login bug", "#ffe74a"], ["Server down", "#ff7a3d"], ["Call the intern", "#ff8fd2"]].map(([t, c], k) => `${box(-524, 8 + k * 36, 198, 29, c, 6, 3)}${left(-512, 28 + k * 36, [t], 17)}`).join("")}<path d="M-350 98l8 8 15-18" fill="none" stroke="#1f7a50" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  ${desk(-540, "#8a5a3a")}${box(-486, 132, 116, 62, "#1b1638", 8, 6)}<rect x="-477" y="141" width="98" height="44" fill="#93e1ff"/><path d="M-468 176v-12h12v12M-448 176v-22h12v22M-428 176v-16h12v16M-408 176v-28h12v28" fill="#ff4fa3"/><path d="M-428 194v10" stroke="${INK}" stroke-width="8"/>${box(-346, 180, 22, 24, "#ff4fa3", 4, 4)}
  ${box(-92, 24, 92, 104, "#ffe74a", 6)}${txt(-46, 54, "Agenda", 20)}${txt(-46, 80, "1. work", 18)}${txt(-46, 104, "2. only work", 15)}
  ${box(300, 24, 92, 104, "#fff", 6)}${txt(346, 54, "Notes", 20)}${txt(346, 80, "nice voice", 17)}${H9(346, 104, 1, "#ff4fa3")}
  ${box(610, -30, 230, 150, "#fff", 10, 6)}${left(630, 2, ["Intern to-do"], 23, "#d8335f")}${left(630, 34, ["1. learn everything", "2. look confident", "3. who is this Utsav?"], 18)}
  ${desk(590, "#c98a4a")}<path d="M664 196L674 142H780L790 196Z" fill="#c8c8d4" ${P}/><path d="M640 200H814" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>${H9(727, 168, 1, "#ff4fa3")}${[["#2b3cff", 0], ["#1fa37a", 1], ["#ffb01f", 2]].map(([c, k]) => box(600 + k * 3, 186 - k * 17, 50, 17, c, 3, 4)).join("")}${note(808, 158, "#ffe74a", 8)}
  ${note(430, 20, "#ffe74a", -8)}${note(560, 60, "#93e1ff", 7)}${note(-260, 30, "#ff8fd2", 6)}${flags}
  <path d="M150 -126V300" stroke="${INK}" stroke-width="9" stroke-dasharray="26 16" stroke-linecap="round"/>${clock(56, 11, 0, "11:00 AM", "#ffe74a")}${clock(244, 11, 47, "11:47 AM", "#fff")}`;
}
// the office floor, frozen: papers hang in the air and the clock has stopped
function office() {
  const desk = (x, c, scr) => `${box(x, 196, 190, 16, "#8a5a3a", 5)}<path d="M${x + 14} 212V300M${x + 176} 212V300" stroke="${INK}" stroke-width="9"/>${box(x - 8, 130, 206, 66, c, 8)}${box(x + 48, 96, 94, 66, "#1b1638", 8, 6)}<rect x="${x + 56}" y="104" width="78" height="50" fill="#93e1ff"/>${scr === "love" ? H9(x + 95, 128, 1.6, "#ff4fa3") : `<path d="M${x + 64} 116h40M${x + 64} 128h56M${x + 64} 140h30" stroke="#2b3cff" stroke-width="5" stroke-linecap="round"/>`}<path d="M${x + 95} 162V192M${x + 74} 192H${x + 116}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>${box(x + 156, 170, 20, 24, "#ff4fa3", 4, 4)}`;
  const paper = (x, y, a) => `<g class="drift" style="animation-delay:${-(x & 7) * .3}s"><path transform="translate(${x} ${y}) rotate(${a})" d="M-15-20H8L15-12V20H-15ZM-8-8H6M-8 1H8M-8 10H3" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`;
  let win = ""; for (let i = 0; i < 11; i++) { const x = -690 + i * 156; win += `${box(x, -34, 132, 122, "#bfeaff", 4, 6)}<path d="M${x + 10} 85V50H${x + 38}V85M${x + 46} 85V28H${x + 76}V85M${x + 84} 85V56H${x + 120}V85" fill="#7fb9dd"/><path d="M${x + 66} -34V88" stroke="${INK}" stroke-width="4"/>`; }
  return `<rect x="-1400" y="-1000" width="3100" height="1300" fill="#ffe26a"/><rect x="-1400" y="250" width="3100" height="50" fill="#d8a93c"/>${win}
  ${desk(-480, "#8fe3a5")}${desk(-130, "#ff8fd2", "love")}${desk(240, "#c5a6ff", "love")}${desk(590, "#ff9a5c")}
  <g transform="translate(470 0)">${box(0, 150, 62, 150, "#fff", 8)}${box(8, 76, 46, 74, "#93e1ff", 14)}<path d="M20 180h22" stroke="${INK}" stroke-width="7"/></g>
  <g transform="translate(150 -84)">${box(-96, -34, 192, 66, "#2b3cff", 14, 7)}${txt(0, 3, "TCS", 34, "#fff")}${txt(0, 23, "time stopped here", 17, "#ffe74a")}</g>
  ${paper(-20, -62, -18)}${paper(318, -70, 22)}${paper(-250, 20, 30)}${paper(560, 10, -26)}${paper(-420, -60, 12)}${paper(720, -60, -14)}`;
}
// Navratri night: the lit garbo in the middle, torans above, everyone circling behind them
function navratri() {
  const skirt = ["#ff2f7e", "#ffb01f", "#1fa37a", "#2b9bff", "#ff7a3d", "#c5a6ff"];
  const dancer = (x, i, far) => { const c = skirt[i % 6], d = skirt[(i + 2) % 6], k = far ? .62 : .84, y = far ? 168 : 196; return `<g transform="translate(${x} ${y}) scale(${k})"><g class="sway" style="animation-delay:${-i * .17}s"><path d="M-10 4L-40-26M10 4L38-34" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M-10 4L-40-26M10 4L38-34" stroke="#c98f6c" stroke-width="6" stroke-linecap="round"/><path d="M-50-12L-34-52M30-16L48-58" stroke="#ffe74a" stroke-width="6" stroke-linecap="round"/>${i % 3 === 2 ? `<path d="M-17-4H17L24 62H-24Z" fill="#fff" ${P}/><path d="M-24 62h48" stroke="${c}" stroke-width="9"/><path d="M-12 62V96M12 62V96" stroke="${INK}" stroke-width="13"/>` : `<path d="M-15-4H15L58 84Q0 104 -58 84Z" fill="${c}" ${P}/><path d="M-42 58Q0 76 42 58" fill="none" stroke="${d}" stroke-width="9"/><path d="M-50 74Q0 92 50 74" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="1 10" stroke-linecap="round"/>`}<circle cy="-22" r="17" fill="#c98f6c" ${P}/><path d="M-18-22A18 18 0 0 1 18-22Q0-34-18-22Z" fill="${i % 3 === 2 ? c : "#231a2b"}" ${P}/></g></g>`; };
  let crowd = "", toran = "", lamps = ""; for (let i = 0; i < 20; i++) crowd += dancer(-760 + i * 92, i, 1); for (const [i, x] of [-620, -490, -360, -230, 530, 660, 790, 920].entries()) crowd += dancer(x, i + 1, 0);
  for (let i = 0; i < 44; i++) { const x = -900 + i * 48; toran += `<path d="M${x} -106h42l-21 ${i % 2 ? 42 : 32}Z" fill="${skirt[i % 6]}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="${x + 21}" cy="-94" r="5" fill="#fff"/>`; }
  for (let i = 0; i < 24; i++) lamps += `<circle class="bulb" style="animation-delay:${-(i % 5) * .2}s" cx="${-840 + i * 86}" cy="${-28 + 16 * Math.sin(i * 1.2)}" r="7" fill="${i % 2 ? "#ffe74a" : "#ff8fd2"}"/>`;
  const holes = [[-34, 20], [-12, 26], [12, 26], [34, 20], [-44, 46], [-22, 52], [0, 54], [22, 52], [44, 46], [-34, 74], [-11, 80], [11, 80], [34, 74]].map(([x, y], i) => `<path class="bulb" style="animation-delay:${-i * .13}s" d="M${x} ${y - 8}l7 8-7 8-7-8Z" fill="#ffe74a"/>`).join("");
  return `<rect x="-1400" y="140" width="3100" height="160" fill="#8a3f7a"/><ellipse cx="150" cy="290" rx="560" ry="76" fill="#b2589a"/><ellipse cx="150" cy="294" rx="330" ry="46" fill="#ffb01f" opacity=".55"/>${[-250, -130, -20, 90, 210, 320, 430, 550].map((x, i) => `<path d="M${x - 16} 286q16-22 32 0t-32 0Z" fill="${skirt[i % 6]}" stroke="#fff" stroke-width="3"/>`).join("")}
  <path d="M-900 -28${Array.from({ length: 24 }, (_, i) => `L${-840 + i * 86} ${(-28 + 16 * Math.sin(i * 1.2)).toFixed(1)}`).join("")}" fill="none" stroke="#2b1047" stroke-width="4"/>${lamps}${crowd}
  <circle cx="150" cy="126" r="150" fill="#ffd23c" opacity=".16"/><path d="M104 300L118 190H182L196 300Z" fill="#2b9bff" ${P}/><path d="M112 246H188" stroke="#ffe74a" stroke-width="7" stroke-dasharray="1 13" stroke-linecap="round"/><g transform="translate(150 84)"><path d="M-30 0Q-78 20 -66 62 -52 104 0 104T66 62Q78 20 30 0Z" fill="#e0562c" ${P}/>${holes}<path d="M-38-2Q0 12 38-2L32-16H-32Z" fill="#ffb01f" ${P}/><path class="flame" d="M0-20Q-20-38 0-66 20-38 0-20Z" fill="#ffe74a" stroke="#ff7a3d" stroke-width="5"/></g>
  ${toran}<path d="M-900 -108H1300" stroke="${INK}" stroke-width="8"/><g transform="translate(150 -92)">${box(-122, -30, 244, 66, "#ff2f7e", 16, 7)}${txt(0, 5, "NAVRATRI", 36, "#fff")}${txt(0, 26, "garba till our feet give up", 16, "#ffe74a")}</g>`;
}
// the TCS building, every window celebrating
function campus() {
  let win = ""; for (let y = 0; y < 3; y++) for (let i = 0; i < 17; i++) { const x = -434 + i * 70, yy = -4 + y * 72, h = (i * 3 + y * 5) % 4 === 0; win += `<g class="${h ? "bulb" : ""}" style="animation-delay:${-(i % 5) * .2}s">${box(x, yy, 50, 50, h ? "#ffe74a" : "#bfeaff", 5, 4)}${h ? H9(x + 25, yy + 24, 1.1, "#ff4fa3") : ""}</g>`; }
  const tree = x => `<path d="M${x} 300V226" stroke="${INK}" stroke-width="14"/><circle cx="${x}" cy="196" r="46" fill="#2c9562" ${P}/>`;
  return `<rect x="-460" y="-46" width="1220" height="346" fill="#fff" stroke="${INK}" stroke-width="7"/>${win}${[-270, 570].map(x => `${box(x - 74, -100, 148, 62, "#2b3cff", 12, 7)}${txt(x, -56, "TCS", 42, "#fff")}`).join("")}${tree(-520)}${tree(820)}<rect x="-1400" y="284" width="3100" height="16" fill="#8fe3a5" stroke="${INK}" stroke-width="4"/>`;
}
// a full stadium, with the only ranking that matters on the scoreboard
function stadium() {
  let crowd = "", lights = ""; for (let r = 0; r < 5; r++) for (let i = 0; i < 44; i++) crowd += `<circle class="${(i * 7 + r) % 5 ? "" : "sway"}" style="animation-delay:${-(i % 6) * .11}s" cx="${-1090 + i * 58 + r % 2 * 29}" cy="${14 + r * 30}" r="13" fill="${["#1f6fe0", "#ff8a1f", "#fff", "#1f6fe0", "#ffe74a", "#1fa37a"][(i * 3 + r * 5) % 6]}" stroke="${INK}" stroke-width="4"/>`;
  for (const x of [-400, 700]) lights += `<path d="M${x} 160V-40" stroke="${INK}" stroke-width="12"/>${box(x - 62, -112, 124, 72, "#3b3654", 8, 6)}${[0, 1, 2, 3, 4, 5].map(k => `<circle class="bulb" cx="${x - 38 + k % 3 * 38}" cy="${-92 + (k > 2 ? 32 : 0)}" r="12" fill="#fff6b8" stroke="${INK}" stroke-width="3"/>`).join("")}`;
  return `<rect x="-1400" y="-8" width="3100" height="172" fill="#3a4a9c" stroke="${INK}" stroke-width="6"/>${crowd}${lights}<rect x="-1400" y="164" width="3100" height="136" fill="#4fb45c"/>${[-3, -2, -1, 0, 1, 2, 3, 4].map(i => `<rect x="${i * 300}" y="164" width="150" height="136" fill="#5cc46a"/>`).join("")}<path d="M-1400 166H1700" stroke="#fff" stroke-width="9" stroke-dasharray="40 16"/><path d="M-90 236H1100L1200 300H-180Z" fill="#dcb878" ${P}/><path d="M-60 222V284M-44 222V284M-28 222V284M-64 220H-24" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-60 222V284M-44 222V284M-28 222V284" stroke="#ffe7b0" stroke-width="4"/>
  <g transform="translate(150 -76)">${box(-142, -42, 284, 84, "#14102b", 12, 7)}${txt(0, -14, "MY FAVOURITES", 21, "#ffe74a")}${txt(0, 10, "1. Sneha", 22, "#fff")}${txt(0, 33, "18. Virat", 19, "#93e1ff")}</g>`;
}
const SCENES = { // how far apart, what they wear, how they stand, what is around them
  call: { c: "#8ccbff", back: workcall(), extra: [null, "intern"], k: 1, look: "office", pose: "call", art: `<path class="wire" d="M20 70C60 10 100 130 150 70S240 10 280 70" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/><g class="thump">${box(108, 40, 84, 54, "#fff", 8, 5)}${txt(150, 62, "work call", 16)}${H9(150, 78, .8, "#ff4fa3")}</g>` },
  eyes: { c: "#ffe26a", back: office(), k: .72, look: "office", mood: "shock", art: `<path class="wire" d="M10 120H290" fill="none" stroke="#ff4fa3" stroke-width="8" stroke-dasharray="4 18" stroke-linecap="round"/><path class="thump" d="M150 74L162 106 196 98 176 124 200 148 166 146 152 178 138 146 102 150 124 126 104 98 138 106Z" fill="#fff" ${P}/>` },
  dinner: { c: "#a8231c", ink: "#fff", back: dhaba(), k: innerWidth < 700 ? .8 : .24, look: "date", mood: "love", front: 1, art: `<path d="M150 214V300M104 298H196" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M20 196H280L266 220H34Z" fill="#2b3cff" ${P}/><path d="M40 208H262" stroke="#ffe74a" stroke-width="6" stroke-dasharray="2 14" stroke-linecap="round"/><ellipse cx="150" cy="188" rx="62" ry="13" fill="#ffd27a" ${P}/><path d="M112 184q14-24 30 0Z" fill="#ffb01f" ${P}/><path d="M146 184q14-22 28 0Z" fill="#6f8f2a" ${P}/><path d="M52 156H82L78 194H56ZM218 156H248L244 194H222Z" fill="#fff" ${P}/><path d="M148 150v-26" ${P} fill="none"/>${H9(148, 108, 1.1, "#ff4fa3", "thump")}` },
  bunk: { c: "#0f4c5c", ink: "#fff", k: .3, look: "road", run: 1, back: chowk(), art: "" },
  garba: { c: "#3d1763", back: navratri(), ink: "#fff", k: innerWidth < 700 ? 1 : .55, look: "shaadi", extra: "dandiya", spin: 1, art: "" },
  match: { c: "#1c2561", ink: "#fff", back: stadium(), k: 0, look: "match", pose: "hold", art: "" },
  yes: { c: "#ff8fd2", back: campus(), k: 0, look: "office", pose: "hold", mood: "love", art: `${H9(150, 150, 13, "#ff4fa3", "thump")}<g class="stampd"><rect x="22" y="-66" width="256" height="66" rx="12" fill="#fff" stroke="#1f7a50" stroke-width="8"/><text x="150" y="-20" class="bt" style="fill:#1f7a50;font-size:44px">ACCEPTED</text></g>` }
};
const pair = ["u", "s"].map((w, i) => { const d = el("div", "one o" + i), n = el("div", "spinr"); const a = cast(n, w, {}); d.append(n); stand.append(d); return { d, a }; });
let moment = -1, parked = false, stepT;
const day = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
function place() { // the gap between them shrinks from the first call to the yes
  if (moment < 0) return; const w = pair[0].d.offsetWidth, far = Math.min(stand.clientWidth / 2 - w / 2 - 6, w * 1.9), near = w * .49, x = near + Math.max(0, far - near) * SCENES[CONFIG.story[moment].scene].k * parked; // in the car they are side by side
  pair.forEach((p, i) => (p.d.style.setProperty("--dx", x * 2 + "px"), p.d.style.transform = `translateX(${i ? x : -x}px)`));
}
function tell(i) { // set up the next stop while it is still out of sight
  const m = CONFIG.story[i], s = SCENES[m.scene]; moment = i;
  const sc = $("#stop"); sc.style.backgroundColor = s.c; sc.style.color = s.ink || INK;
  const w = $("#when"); w.textContent = ""; w.append(el("b", "", m.when || day(m.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })), el("strong", "", m.title + (m.place ? ` · ${m.place}` : "")), el("p", "", m.line.replace("{days}", () => Math.floor((Date.now() - day(m.date)) / 864e5).toLocaleString("en-IN"))));
  $("#backdrop").innerHTML = s.back ? `<svg viewBox="0 0 300 300">${s.back}</svg>` : "";
  $("#prop").innerHTML = `<svg viewBox="0 0 300 300">${s.art}</svg>`; $("#prop").classList.toggle("front", !!s.front);
  stand.classList.remove("garba", "go"); pair.forEach((p, k) => { p.a.dress(s.look, s.pose || "stand", Array.isArray(s.extra) ? s.extra[k] : s.extra); p.a.mood(); }); place();
}
let six = false;
function bowl() { // she bowls, he hits it out of the ground, every time
  if (six || !parked || CONFIG.story[moment].scene !== "match") return; six = true;
  const r = stand.getBoundingClientRect(), h = pair[0].d.offsetHeight, mid = r.width / 2, bat = mid - h * .52, y = r.height - h * .3, e = el("div", "ball"); stand.append(e);
  const go = (x1, y1, x2, y2, ms) => e.animate([{ transform: `translate(${x1}px,${y1}px)` }, { transform: `translate(${x2}px,${y2}px) rotate(900deg)` }], { duration: calm ? 1 : ms, fill: "forwards" });
  sfx.play("fling"); go(-20, y - h * .35, bat, y, 700);
  setTimeout(() => { sfx.play("cheer"); pair[0].d.classList.add("bat"); pair[1].a.mood("love", 2600); go(bat, y, r.width * .8, -r.height, 900); word("SIX!", r.left + mid, r.top + r.height * .45, Math.min(110, W * .2)); rain(50); }, 700);
  setTimeout(() => { pair[0].d.classList.remove("bat"); e.remove(); six = false; }, 1900);
}
stand.onclick = bowl;
const seen = new Set();
function arrive() { // the car pulls over and the two of them hop out
  const m = CONFIG.story[moment], s = SCENES[m.scene]; parked = true; gas = 0; drive.classList.add("parked"); hush();
  stand.classList.toggle("garba", !!s.spin); stand.classList.add("go"); clearTimeout(stepT); if (!s.run) stepT = setTimeout(() => stand.classList.remove("go"), 850);
  pair.forEach(p => p.a.mood(s.mood)); place(); if (m.scene === "match") setTimeout(bowl, 900); car.style.transition = "translate .9s ease-in"; car.style.translate = "-112%";
  sfx.play("door"); sfx.play("step"); setTimeout(() => { if (parked) sfx.play({ call: "phone", eyes: "spark", dinner: "clink", bunk: "sneak", garba: "crowd", yes: "stamp", match: "cheer" }[m.scene]); }, 350);
  if (!seen.has(moment)) { seen.add(moment); hearts[moment].classList.add("on"); if (m.scene === "yes") rain(110); did("drive", seen.size); }
}
function leave(g) { // back in: the car comes past and picks them up
  parked = false; drive.classList.remove("parked"); stand.classList.remove("garba", "go"); clearTimeout(stepT); place();
  car.style.transition = "none"; car.style.translate = g > 0 ? W + "px" : "-112%"; void car.offsetWidth; car.style.transition = "translate .75s ease-out"; car.style.translate = "0"; sfx.play("door");
}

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
function reveal() { if (open) return; open = true; setTimeout(() => did("scratch", 1), 1500); foil.classList.add("gone"); sfx.scrape(0); sfx.play("paper"); setTimeout(() => sfx.play("tada"), 250); $("#lazy").hidden = true; $("#lazy").style.display = "none"; rain(60); }
foil.addEventListener("pointermove", e => {
  const x = e.offsetX, y = e.offsetY; if (lastS) { sfx.scrape(Math.min(1, .25 + Math.hypot(x - lastS.x, y - lastS.y) / 40)); clearTimeout(foil.q); foil.q = setTimeout(() => sfx.scrape(0), 70); } fc.globalCompositeOperation = "destination-out"; fc.lineWidth = 58; fc.lineCap = "round";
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
    boom(q.left + q.width / 2, q.top + q.height * .35, 22, 9); sfx.play("pop"); setTimeout(() => note(SCALE[popped % 8], .25), 90);
    const s = $("#slots").children[n]; s.textContent = CONFIG.balloons[n]; s.classList.add("in"); did("pop", popped);
    if (popped === CONFIG.balloons.length) setTimeout(() => { rain(120); toast("There. I said it. Scroll before I faint.", 1); }, 500);
  };
  $("#balloons").append(b);
});

/* ---------- two TCS ID cards on lanyards ---------- */
const hang = $("#hang"), ropes = $("#ropes"), cards = { w: 0, h: 0, m: 0, joined: false };
const ids = [
  { n: U, av: "u", role: "Full-time admirer", rep: `Reports to: ${S}`, h: "#ffe74a", b: "#93e1ff", c: "#2b3cff", side: -1 },
  { n: S, av: "s", role: "CEO of my heart", rep: "Reports to: nobody", h: "#ff8fd2", b: "#ffe74a", c: "#ff4fa3", side: 1 }
].map(d => {
  const e = el("div", "idc"); e.style.setProperty("--h", d.h); e.style.setProperty("--b", d.b);
  const im = el("div", "face"), av = cast(im, d.av, { crop: "bust" });
  e.append(el("header", "", "Met at TCS"), im, el("b", "", d.n), el("small", "", d.role), el("small", "", d.rep)); hang.append(e);
  const o = { ...d, e, face: av, x: 0, y: 0, vx: 0, vy: 0, a: 0, drag: false };
  e.onpointerdown = ev => { o.drag = true; o.ox = ev.clientX - o.x; o.oy = ev.clientY - o.y; e.setPointerCapture(ev.pointerId); sfx.play("grab"); };
  e.onpointermove = ev => {
    if (!o.drag) return; const x = ev.clientX - o.ox, y = ev.clientY - o.oy; o.vx = (x - o.x) * .7; o.vy = (y - o.y) * .7; o.x = x; o.y = y;
    const p = ids[o.side < 0 ? 1 : 0]; if (Math.abs(p.x - o.x) < e.offsetWidth * 1.02 && Math.abs(p.y - o.y) < 130) join();
  };
  e.onpointerup = e.onpointercancel = () => o.drag = false;
  return o;
});
const SV = "http://www.w3.org/2000/svg", ropeEls = ids.map(d => [[INK, 17], [d.c, 10]].map(([c, w]) => { const p = document.createElementNS(SV, "path"); p.setAttribute("stroke", c); p.setAttribute("stroke-width", w); ropes.append(p); return p; }));
function join() {
  if (cards.joined) return; cards.joined = true; setTimeout(() => did("cards", 1), 1500); ids.forEach(o => { o.drag = false; o.face.mood("love"); }); $("#fate").style.visibility = "hidden";
  $("#cardsH").textContent = "Matched by fate. Approved by HR."; $("#cardsP").textContent = "Lakhs of people badge in every day. I only ever looked for one.";
  const q = hang.getBoundingClientRect(); boom(q.left + q.width / 2, q.top + 160, 50, 11); sfx.play("clip"); setTimeout(() => sfx.play("love"), 180);
}
$("#fate").onclick = join;
const mix = (a, b, t) => a + (b - a) * t;
function moveCards() {
  if (!shown("cards")) return;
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
// The car faces left, so forward is left. The road, signs and trees all move by the same distance, slower the further away they are.
const drive = $("#drive"), car = $("#car"), stopEl = $("#stop"), STOPS = CONFIG.story.length, END = STOPS + 1;
let gas = 0, speed = 0, at = 0, arrived = false, puff = 0, beepAt = 0, driveT = 0; // "at" counts stops: 0 is the start, 1 the first date, END is forever
const signs = CONFIG.signs.map((t, i, all) => { const s = el("div", "sign"); s.append(el("p", "", t.replace(" km", "\u00a0km"))); s.at = i === 0 ? 0 : i === all.length - 1 ? END : i + .5; $("#signs").append(s); return s; });
const hearts = CONFIG.story.map((m, i) => { const h = el("span", "pin"); h.innerHTML = '<svg viewBox="0 0 100 100"><path d="M50 92C-22 46 14-8 50 24 86-8 122 46 50 92Z"/></svg>'; h.style.left = (i + 1) / END * 100 + "%"; $(".bar").insertBefore(h, $("#tripCar")); return h; });
const pedals = [["#pedal", 1], ["#back", -1]].map(([q, g]) => { const b = $(q);
  b.addEventListener("pointerdown", e => { gas = g; b.setPointerCapture(e.pointerId); }); b.addEventListener("contextmenu", e => e.preventDefault());
  b.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!e.repeat) gas = g; } }; b.onkeyup = () => { gas = 0; }; return [b, g]; });
["pointerup", "pointercancel", "blur"].forEach(k => addEventListener(k, () => { gas = 0; }));
addEventListener("keydown", e => { const q = drive.getBoundingClientRect(); if (e.repeat || !shown("drive") || q.top > H * .5 || q.bottom < H * .5) return; if (e.key === "ArrowLeft") gas = 1; if (e.key === "ArrowRight") gas = -1; });
addEventListener("keyup", e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") gas = 0; });
function moveDrive(t) {
  if (!shown("drive")) return; const q = drive.getBoundingClientRect(), dt = Math.min(3, (t - driveT) / 16.7 || 1); driveT = t;
  if (q.bottom < 0 || q.top > H) { gas = 0; speed = 0; sfx.engine(0); return; }
  const gap = Math.max(1300, W * 2.3), top = gap / 150; // px between two stops, and the top speed that covers it in about three seconds
  if (parked && gas) leave(gas);
  const was = speed, old = at; speed += ((gas > 0 ? top : gas * top * .8) - speed) * Math.min(1, (gas ? .05 : .07) * dt); if (!gas && Math.abs(speed) < .08) speed = 0;
  if (!parked && speed) { // ease off before the next stop, then pull over
    const on = speed > 0 ? Math.floor(at + 1e-6) + 1 : Math.ceil(at - 1e-6) - 1, left = Math.abs(on - at) * gap; if (on >= 0 && on <= END) speed = Math.sign(speed) * Math.min(Math.abs(speed), Math.max(1.5, left * .05));
    at += speed * dt / gap;
    if (on >= 1 && on <= STOPS && (speed > 0 ? at >= on - .0006 : at <= on + .0006)) { at = on; speed = 0; if (moment !== on - 1) tell(on - 1); arrive(); }
  }
  if (was > top * .6 && !gas && drive.dataset.g === "1") sfx.play("brake"); drive.dataset.g = gas;
  if (at <= 0 && gas < 0) { toast("Can't reverse past TCS. That's where I found you."); } if (at < 0) { at = 0; speed = 0; }
  if (at >= END) { at = END; speed = 0; if (arrived && gas > 0) toast("This is it. Forever. There's nothing after this."); }
  if (speed < -4) { if (t - beepAt > 520) { beepAt = t; sfx.play("beep"); } if (at > .1) toast(pick(["Reversing? To see the good bits again?", "You can go back. I'm still coming with you."])); }
  sfx.engine(parked ? 0 : gas || Math.abs(speed) > .3 ? Math.max(-1, Math.min(1, speed / top)) || .02 : 0);
  const dist = at * gap, p = at / END; $("#tripFill").style.transform = `scaleX(${p})`; $("#tripCar").style.left = p * 100 + "%"; $("#tripCar").style.transform = `translate(-50%,-50%) scaleX(${gas < 0 ? 1 : -1})`;
  pedals.forEach(([b, g]) => b.classList.toggle("held", gas === g));
  $(".hills").style.transform = `translateX(${dist * .2 % 600}px)`; $(".trees").style.transform = `translateX(${dist * .75 % 300}px)`; $(".road i").style.transform = `translateX(${dist % 160}px)`;
  const sw = signs[0].offsetWidth; signs.forEach(s => { const x = W * .56 + (at - s.at) * gap; s.style.transform = `translateX(${x}px)`; s.style.visibility = x > -sw - 20 && x < W + 20 ? "visible" : "hidden"; });
  const n = Math.max(1, Math.min(STOPS, Math.round(at))), x = (at - n) * gap; if (n - 1 !== moment) tell(n - 1); stopEl.style.transform = `translateX(${x}px)`; stopEl.style.visibility = Math.abs(x) < W + 20 ? "visible" : "hidden";
  $(".sunset").style.opacity = Math.max(0, Math.min(1, p * 2.4 - .3)); $(".night").style.opacity = Math.max(0, Math.min(1, p * 2.6 - 1.4)); drive.classList.toggle("dark2", p > .72);
  const v = Math.abs(speed) / top * 13; car.style.transform = `translateY(${-Math.abs(Math.sin(t / 90)) * v * .3}px) rotate(${Math.sin(t / 130) * v * .03}deg)`;
  if (v > 3 && speed > 0 && t - puff > 130) { puff = t; const c = car.getBoundingClientRect(); add({ x: c.right - 20, y: c.bottom - c.height * .3, vx: rnd(3, 6), vy: rnd(-1.5, 0), g: -.03, s: rnd(8, 15), fade: .025, c: pick(["#ff4fa3", "#ff8fd2", "#ffffff"]) }); }
  if (at >= END && !arrived) { arrived = true; did("drive", END); $("#driveH").textContent = "I don't care where we go, as long as you're on the bonnet."; rain(80); sfx.play("horn"); setTimeout(() => sfx.play("love"), 550); }
}

/* ---------- every office in the city ---------- */
let knocked = 0;
const runner = el("div", "runner"), runU = cast(runner, "u", { look: "office" }); $("#street").append(runner); let runT;
function runTo(b) { // tiny Utsav sprints to whichever office she taps
  const s = $("#street").getBoundingClientRect(), q = b.getBoundingClientRect(), x = q.left + q.width / 2 - s.left, was = runner.x ?? s.width / 2; runner.x = x;
  runner.style.setProperty("--f", x < was ? -1 : 1); runner.style.left = x + "px"; runner.classList.add("go"); runU.mood(); clearTimeout(runT); runT = setTimeout(() => { runner.classList.remove("go"); runU.mood("love"); }, 620);
}
CONFIG.city.forEach(([name, text], i) => {
  const b = el("button", "bld"); b.setAttribute("aria-label", "Look inside " + name); b.style.cssText = `--h:${[80, 60, 74, 53, 68, 78, 62][i % 7]}%;--c:${["#ffe74a", "#93e1ff", "#ff7a3d", "#ff8fd2", "#c5a6ff", "#ffffff", "#ff8a8a"][i % 7]};--i:${i}`;
  const im = el("div", "inside"); cast(im, "s", { crop: "bust", look: ["office", "date", "road", "date", "shaadi", "office", "date"][i % 7], extra: [null, null, null, "samosa", "file", "mug", null][i % 7] }); b.append(im, el("span", "", name));
  b.onclick = () => {
    runTo(b); const L = $("#cityLine"); if (!b.classList.contains("on")) { knocked++; if (knocked > 0 && knocked < CONFIG.city.length) did("city", knocked); } b.classList.add("on"); L.classList.remove("big2"); L.textContent = text; sfx.play("knock"); sfx.play("steps"); sfx.play("door");
    const q = b.getBoundingClientRect(); boom(q.left + q.width / 2, q.top, 12, 6);
    if (knocked === CONFIG.city.length) { knocked = -99; setTimeout(() => { L.textContent = CONFIG.kismat; void L.offsetWidth; L.classList.add("big2"); did("city", CONFIG.city.length); $("#blocks").classList.add("party"); rain(130); sfx.play("love"); setTimeout(() => sfx.play("tada"), 600); }, 2600); }
  };
  $("#blocks").append(b);
});

/* ---------- the sky: wish lanterns, then a heart, then the two of you ---------- */
const sky = $("#sky"), heaven = $("#heaven"), lantern = $("#lantern");
const LAN = '<defs><radialGradient id="lg"><stop stop-color="#ffc24a" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a3c" stop-opacity="0"/></radialGradient><linearGradient id="lb" x2="0" y2="1"><stop stop-color="#ff6a3d"/><stop offset="1" stop-color="#ffe27a"/></linearGradient></defs><circle class="glow" cx="80" cy="90" r="80" fill="url(#lg)"/><path class="paper" d="M50 42Q80 26 110 42L119 122Q80 138 41 122Z" fill="url(#lb)" stroke="#8a2b1c" stroke-width="4" stroke-linejoin="round"/><path d="M66 37L61 130M94 37L99 130" stroke="#8a2b1c" stroke-width="2" opacity=".45"/><path class="glow" d="M80 92C46 72 62 46 80 62 98 46 114 72 80 92Z" fill="#ff2f7e"/><path class="glow" d="M80 104Q94 118 80 128 66 118 80 104Z" fill="#fff6c8"/>';
lantern.innerHTML = `<svg viewBox="0 0 160 180">${LAN}</svg>`;
const shorePair = ["u", "s"].map(w => cast($("#us2"), w, { look: "shaadi", pose: "hold" }));
const sprite = document.createElement("canvas"); sprite.width = 160; sprite.height = 180;
{ const i = new Image(); i.onload = () => sprite.getContext("2d").drawImage(i, 0, 0, 160, 180); i.src = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="180" viewBox="0 0 160 180">${LAN}</svg>`); }
let lans = [], sent = 0, lifting = false, skyT = 0, phase = 0, born = 0, petal = 0, wish = 0, beatAt = 0;
$("#skyText").textContent = "Make a wish. Light the lantern and let it go.";
lantern.onclick = () => { // one lantern, one wish
  if (lifting || sent >= CONFIG.wishes.length) return; lifting = true; stuck = 0; hush(); lantern.classList.add("lit"); sfx.play("swell"); shorePair.forEach(a => a.mood("love", 2600));
  setTimeout(() => {
    const r = lantern.getBoundingClientRect(), q = sky.getBoundingClientRect(), n = CONFIG.wishes.length, i = sent++, slot = (i * 2 + 1) % n; // spread them out instead of left to right
    lans.push({ x: r.left + r.width / 2 - q.left, y: r.top + r.height / 2 - q.top, s: r.width / 160, ts: r.width / 160 * .8, fx: n > 1 ? .12 + .76 * slot / (n - 1) : .5, fy: .36 + (i % 2) * .13, e: .022, p: rnd(0, 6), wait: 0 });
    lantern.classList.add("off"); lantern.classList.remove("lit"); sfx.play("star", i * 2); sfx.play("shoot"); $("#skyText").textContent = `I wished for ${CONFIG.wishes[i]}.`;
    if (sent < n) setTimeout(() => { lantern.classList.remove("off"); lifting = false; }, 1100); else setTimeout(swarm, 2600);
  }, 600);
};
function swarm() { // hundreds more rise from behind the hill and find their places in a heart
  const n = W < 700 ? 150 : 240, size = Math.min(SW * .9 / 34, SH * .46 / 30); sfx.play("bloom"); clearTimeout(idleT); hush(); sky.classList.add("full"); $("#skyText").textContent = "Wait. Look up.";
  while (lans.length < n) lans.push({ x: rnd(0, SW), y: SH * .82 + rnd(0, SH * .3), s: .1, ts: .2, e: rnd(.014, .024), p: rnd(0, 6), wait: rnd(0, 130) });
  lans.forEach((l, i) => { const rim = Math.round(n * .36), k = i < rim ? 1 : Math.sqrt((i - rim + .5) / (n - rim)) * .9, A = i < rim ? i / rim * 6.283 : i * 2.39996; l.hx = 16 * Math.sin(A) ** 3 * k * size; l.hy = -(13 * Math.cos(A) - 5 * Math.cos(2 * A) - 2 * Math.cos(3 * A) - Math.cos(4 * A)) * k * size; l.ts = size * rnd(2.6, 3.8) / 100; l.fx = null; });
  setTimeout(() => { $("#skyText").textContent = CONFIG.stars; sfx.play("love"); beatAt = 1; }, 4600);
  setTimeout(becomeUs, 9400);
}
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
function becomeUs() {
  aim(); const cx = heaven.offsetLeft + heaven.offsetWidth / 2, cy = heaven.offsetTop + heaven.offsetHeight / 2;
  grains.forEach(g => { const a = rnd(0, 6.28), v = rnd(2, 15); g.x = cx + rnd(-40, 40); g.y = cy + rnd(-40, 40); g.vx = Math.cos(a) * v; g.vy = Math.sin(a) * v; g.wait = 55 + (1 - g.v) * 70 + rnd(0, 40); });
  lans.forEach(l => { l.up = rnd(1.5, 5); }); beatAt = 0; phase = 1; born = 0; clearTimeout(idleT); hush(); $("#skyText").textContent = "\u00a0"; sky.classList.add("gone"); sfx.play("bloom");
  setTimeout(() => { sky.classList.add("there"); $("#skyText").textContent = CONFIG.us; sfx.play("chord"); }, 5200);
  setTimeout(() => { phase = 2; did("sky", 1); }, 7000);
}
function shoot(x, y) {
  const q = sky.getBoundingClientRect(); shots.push({ x: x - q.left, y: y - q.top, t: 0 }); sfx.play("shoot");
  if (phase === 2) $("#skyText").textContent = `Wish made: ${CONFIG.wishes[wish++ % CONFIG.wishes.length]}.`;
}
function moveSky(t) {
  if (!shown("sky")) return;
  const r = sky.getBoundingClientRect(); if (r.bottom < 0 || r.top > H) return;
  if (SW !== sky.clientWidth || SH !== sky.clientHeight) aim();
  const mx = mouse.x - r.left, my = mouse.y - r.top;
  const dk = Math.min(4, (t - skyT) / 16.7);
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
  const hb = beatAt ? 1 + .045 * Math.max(0, Math.sin(t / 190)) : 1;
  for (const l of lans) {
    if ((l.wait -= dk) > 0) continue; l.s += (l.ts - l.s) * .03 * dk;
    if (l.up) { l.y -= l.up * dk; l.x += Math.sin(t / 700 + l.p) * dk; }
    else { const gx = l.fx != null ? l.fx * SW : SW / 2 + l.hx * hb, gy = l.fx != null ? l.fy * SH : SH * .43 + l.hy * hb, e = Math.min(1, l.e * dk); l.x += (gx - l.x) * e; l.y += (gy - l.y) * e; const d = Math.hypot(l.x - mx, l.y - my); if (d < 90 && d > 1) { l.x += (l.x - mx) / d * 3 * dk; l.y += (l.y - my) / d * 3 * dk; } }
    const w = 160 * l.s, h = 180 * l.s; sc.globalAlpha = .9 + .1 * Math.sin(t / 160 + l.p); sc.drawImage(sprite, l.x - w / 2 + Math.sin(t / 900 + l.p) * 4, l.y - h / 2 + Math.cos(t / 800 + l.p) * 3, w, h);
  }
  if (phase) lans = lans.filter(l => l.y > -120);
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
  if (CONFIG.askIntro) box.append(el("p", "pre", CONFIG.askIntro));
  box.append(el("h2", "big", `${S}, ${CONFIG.question[0].toLowerCase()}${CONFIG.question.slice(1)}`));
  const duel = el("div", "duel"), yes = el("button", "btn", "Yes"), no = el("button", "no"), lab = el("span", "", "No"); yes.id = "yes"; no.id = "no"; no.append(lab); duel.append(yes, no);
  const knee = el("div", "knee"), him = cast(knee, "u", { look: "shaadi", pose: "kneel" }), low = el("div", "low"); him.mood("nerv"); low.append(knee, duel); box.append(low);
  yes.onpointerenter = yes.onfocus = () => { him.mood("love"); sfx.play("swell"); }; yes.onpointerleave = yes.onblur = () => him.mood("nerv");
  // "No" can never be picked: it runs from the cursor, from taps and from the keyboard
  const L = ["nope", "too slow", "I have legs", "lol", "skill issue", "nice try", "error 404", "out of stock", "not today", "still no no"]; let n = 0, ready = 0, dx = 0, dy = 0;
  no.tabIndex = -1;
  const flee = () => {
    if (Date.now() < ready) return; ready = Date.now() + 260;
    lab.textContent = L[n % L.length]; n++; yes.style.setProperty("--n", Math.min(n, 7)); sfx.play("zoom"); no.classList.add("legs"); him.mood("shock"); clearTimeout(him.t2); him.t2 = setTimeout(() => him.mood("nerv"), 900);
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
  sfx.play("yes"); rain(90);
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
    const q = r.getBoundingClientRect(); boom(q.left + q.width / 2, q.top + q.height / 2, 60, 12); sfx.play("ring");
    toast("It fits. So do we.", 1); setTimeout(won, 2200);
  };
  r.onpointerdown = e => { drag = true; ox = e.clientX - x; oy = e.clientY - y; r.setPointerCapture(e.pointerId); cur.classList.add("gone"); sfx.play("ting"); };
  r.onpointermove = e => { if (!drag || done) return; x = e.clientX - ox; y = e.clientY - oy; put(1.15); };
  r.onpointerup = r.onpointercancel = () => {
    if (!drag || done) return; drag = false; cur.classList.remove("gone"); const g = goal();
    if (Math.hypot(x - g[0], y - g[1]) < st.clientWidth * .13) wear();
    else { x = y = 0; put(1); sfx.play("drop"); toast(pick(["That's air. Aim for the finger.", "Wrong finger. The glowing one.", "Close. We believe in you."]), 1); }
  };
  r.onclick = e => { if (!e.detail) wear(); };
  $("#ask").scrollIntoView({ block: "start" });
}
function won() {
  hush(); cur.classList.remove("gone", "ringy"); tipText = ""; $("#ask").dataset.tip = "yours, forever"; const sec = $("#ask"), box = $("#askBox"); sec.classList.add("won"); box.textContent = "";
  const a = el("div", "word"), b = el("div", "word"); a.setAttribute("role", "img"); b.setAttribute("role", "img");
  const pic = el("div", "amp"), im = el("img"); im.src = "img/dance.webp"; im.alt = `${U} twirling ${S}`; im.draggable = false; pic.append(im); box.append(a, pic, b); makeWord(a, S, 1); makeWord(b, U, 1);
  box.append(el("p", "", `Forever starts now. No returns, no exchanges. Cancel all my meetings. ${touchy ? "Tap" : "Click"} anywhere for fireworks.`));
  fitWords(); sec.scrollIntoView({ block: "start" });
  sfx.play("fanfare");
  rain(180); for (let i = 0; i < 6; i++) setTimeout(() => { boom(rnd(W * .1, W * .9), rnd(H * .1, H * .6), 26, 11); sfx.play("fire"); }, 300 + i * 350);
}
ask();

/* ---------- things that react to everything else ---------- */
let trail = 0, dir = 0, flips = [], idleT, tipX = 0, tipY = 0, tipText = "";
const cur = $("#cur"), tip = $("#tip");
const idle = () => { clearTimeout(idleT); idleT = setTimeout(() => toast(pick(["Hello? Did you fall asleep?", "Take your time. This isn't a deadline.", ...(task() && !next.classList.contains("on") ? [`Psst. ${task()}.`, `Psst. ${task()}.`] : []), `${U} is probably sweating right now.`])), 14000); };
function track(x, y) {
  const dx = x - mouse.x, dy = y - mouse.y, fresh = mouse.x < -900; mouse.x = x; mouse.y = y; idle(); if (fresh) return;
  mouse.vx = dx; mouse.vy = dy; trail += Math.hypot(dx, dy);
  if (trail > 46 && !calm) { trail = 0; add({ x, y, vx: rnd(-1, 1), vy: rnd(-1, .5), s: rnd(5, 10), fade: .03, va: rnd(-.1, .1) }); }
  if (Math.abs(dx) > 12 && Math.sign(dx) !== dir) { dir = Math.sign(dx); const t = Date.now(); flips = flips.filter(f => t - f < 900); flips.push(t);
    if (flips.length > 7) { flips = []; const m = $("#main"); m.classList.remove("dizzy"); void m.offsetWidth; m.classList.add("dizzy"); toast("Stop, everyone in here is dizzy."); } }
}
addEventListener("pointermove", e => { if (e.pointerType === "touch") return; document.body.classList.add("mouse"); track(e.clientX, e.clientY); const t = e.target.closest?.("[data-tip]"); tipText = t ? t.dataset.tip : ""; cur.classList.toggle("ringy", !!(e.target.closest?.("#ask") && $("#yes"))); cur.classList.toggle("slap", !!e.target.closest?.("#bonk")); cur.classList.toggle("hot", !!e.target.closest?.("button,a,.ltr,.stk,.idc")); running?.(); });
addEventListener("touchstart", e => { mouse.x = -999; track(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
addEventListener("touchmove", e => track(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
addEventListener("touchend", () => setTimeout(() => { mouse.x = mouse.y = -999; }, 350), { passive: true });
document.documentElement.addEventListener("mouseleave", () => { mouse.x = mouse.y = -999; tipText = ""; toast("Where are you going?"); });
addEventListener("pointerover", e => { if (e.pointerType === "touch") return; const b = e.target.closest?.("button,a,.stk,.idc"); if (b && !b.contains(e.relatedTarget)) sfx.play(b.classList.contains("bal") ? "rubber" : "hover"); });
addEventListener("click", e => { if (e.target.closest?.("button:not(.bal,.bld,.hole,.ring,.no,#yes),a")) sfx.play("tap"); });
addEventListener("pointerdown", () => { touched = true; sfx.wake(); cur.classList.add("down"); }); addEventListener("pointerup", () => cur.classList.remove("down"));
let lastClick = 0;
addEventListener("click", e => {
  if (!e.detail) return; const x = e.clientX, y = e.clientY, t = Date.now(), won = $("#ask.won")?.contains(e.target);
  if (won) { boom(x, y, 34, 12); sfx.play("fire"); }
  else if (!e.target.closest("button,a,.ltr")) {
    if (e.target.closest("#sky")) shoot(x, y);
    else if (e.target.closest("#drive")) { const q = car.getBoundingClientRect(); if (x < q.right && y > q.top) { sfx.play("horn"); word("beep beep", x + 40, y - 20, 34); } }
    else if (t - lastClick < 330) { add({ x, y, s: 80, k: "heart", c: "#ff4fa3", g: 0, vy: -1, fade: .022, grow: 1 }); sfx.play("kiss"); }
    else { boom(x, y, 6, 4); word(pick(["boop", "hehe", "ow", "again!", "rude", "mwah", "bestie??", "slay"]), x, y - 14); note(pick(SCALE), .12); }
  }
  lastClick = t;
});
addEventListener("contextmenu", e => { e.preventDefault(); if (!touchy) toast("Right-click? You already have my heart.", 1); });
let typed = "";
addEventListener("keydown", e => {
  if (e.key.length !== 1 || e.key === " " || e.ctrlKey || e.metaKey || e.altKey) return; touched = true; sfx.wake();
  word(e.key.toUpperCase(), rnd(W * .15, W * .85), H * .8, 90); sfx.play("key", SCALE[e.key.charCodeAt(0) % 8]); idle();
  typed = (typed + e.key.toLowerCase()).slice(-20);
  if (typed.endsWith(U.toLowerCase())) { rain(150); toast(`You typed ${U}. Unprompted. Interesting.`, 1); }
  else if (typed.endsWith(S.toLowerCase())) { rain(80); toast("Yes, that's you. Icon behaviour.", 1); }
});
document.addEventListener("copy", () => toast("Screenshotting for the group chat, are we?", 1));
document.addEventListener("visibilitychange", () => { document.title = document.hidden ? "Wow. Left me on read." : `For ${S}`; if (!document.hidden) toast("Oh, look who came back.", 1); });
addEventListener("scroll", () => { idle(); tipText = ""; if (Math.abs(sv) > 90) toast("Slow down, you'll miss the good parts."); }, { passive: true });
let rz, lw = innerWidth;
addEventListener("resize", () => { fit(); fitWords(); clearTimeout(rz); rz = setTimeout(() => { if (innerWidth === lw) return; lw = innerWidth; runner.x = undefined; runner.style.left = "50%"; paintFoil(); cards.w = 0; place(); aim(); toast("Stop squishing me."); }, 250); });

let hereWas = null; // a soft whoosh between scenes, and a quiet loop for the places that have one
function moveSound(t) {
  let here = null; for (const [id] of LEVELS) { const e = $("#" + id); if (e.classList.contains("locked")) break; const r = e.getBoundingClientRect(); if (r.top < H * .5 && r.bottom > H * .5) { here = id; break; } }
  if (here && here !== hereWas) { if (hereWas) sfx.play("slide"); hereWas = here; }
  const s = here === "drive" && parked ? CONFIG.story[moment].scene : null;
  sfx.place(["dinner", "bunk", "garba"].includes(s) ? s  : here === "sky" ? "sky" : here === "ask" && $("#yes") ? "heart" : null, t);
}

function loop(t) {
  moveHero(t); moveLetters(); moveStrips(); moveBonk(t); moveSky(t); moveCards(); moveDrive(t); moveNext(); moveSound(t); moveCrew(); drawBits();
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
