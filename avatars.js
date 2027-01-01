/* The little Utsav and Sneha: their real faces, cut from their own photos, on drawn bodies.
   avatar("u" or "s", { look, crop, pose, extra }) returns an <svg>. */
const avatar = (() => {
  const K = "#14102b", HAIR = "#231a2b", SHINE = "#584a68", GOLD = "#ffc928";
  const SKIN = { u: "#c98f6c", s: "#dca383" }, SHADE = { u: "#a86f50", s: "#bd8263" };
  const heart = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 10C-19-2-8-14 0-4.500 8-14 19-2 0 10Z" fill="${c}" stroke="${K}" stroke-width="${3.4 / s}" stroke-linejoin="round"/>`;
  const flower = (x, y, c = "#fff", r = 4) => [0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - r}" rx="${r * .55}" ry="${r * .9}" fill="none" stroke="${c}" stroke-width="1.800" transform="rotate(${a} ${x} ${y})"/>`).join("");
  // an arm is one bent line: skin underneath, sleeve covering the first part of it
  const arm = (cls, d, end, sleeve, skin, cover, extra = "") => `<g class="${cls}" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="${K}" stroke-width="29"/><circle cx="${end[0]}" cy="${end[1]}" r="13.500" fill="${skin}" stroke="${K}" stroke-width="5"/><path d="${d}" stroke="${skin}" stroke-width="19"/><path d="${d}" pathLength="100" stroke="${sleeve}" stroke-width="19.500" stroke-dasharray="${cover} 200" stroke-linecap="butt"/><path d="${d}" pathLength="100" stroke="${sleeve}" stroke-width="19.500" stroke-dasharray=".1 200"/>${extra}</g>`;
  const LOOK = {
    u: { match: { top: "#1f6fe0", leg: "#1b3f8f", shoe: "#ffffff", cover: 42 }, date: { top: "#ffb01f", leg: "#6f93bd", shoe: "#3b3654", cover: 40 }, office: { top: "#9fd0ff", leg: "#27305e", shoe: "#5a3524", cover: 84 }, road: { top: "#ffffff", leg: "#7a6d45", shoe: "#a5603c", cover: 62 }, shaadi: { top: "#c3a3cf", leg: "#ffffff", shoe: "#5a3524", cover: 86 } },
    s: { match: { top: "#1f6fe0", leg: "#6f93bd", shoe: "#ffffff", cover: 42 }, date: { top: "#fff6e3", leg: "#6f93bd", shoe: "#a98672", cover: 66 }, office: { top: "#2c5a68", leg: "#27305e", shoe: "#ff4fa3", cover: 88 }, road: { top: "#c4162f", leg: "#c4162f", shoe: "#a98672", cover: 30 }, shaadi: { top: "#e3b3d3", leg: "#e3b3d3", shoe: "#ffc928", cover: 46 } }
  };
  const lanyard = `<path d="M100 192L120 240 140 192" fill="none" stroke="${K}" stroke-width="9" stroke-linejoin="round"/><path d="M100 192L120 240 140 192" fill="none" stroke="#ff4fa3" stroke-width="5" stroke-linejoin="round"/><rect x="104" y="238" width="32" height="38" rx="5" fill="#fff" stroke="${K}" stroke-width="4"/><path d="M110 265H130" stroke="${K}" stroke-width="3"/>${heart(120, 251, .62, "#ff4fa3")}`;

  function legs(w, L, pose) {
    if (pose === "kneel") return `<g stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M34 358Q22 358 22 342 22 332 34 334L46 358Z" fill="${L.shoe}"/><path d="M78 280L70 330H40Q34 346 42 358H98Q112 352 112 334V280Z" fill="${L.leg}"/><path d="M108 276H176Q200 280 200 302V344H172V314H120Z" fill="${L.leg}"/><path d="M168 360V342H200Q222 344 224 360Z" fill="${L.shoe}"/></g>`;
    const wide = w === "u" ? [84, 34] : [88, 30], x2 = 240 - wide[0] - wide[1];
    const bare = w === "s" && L.leg === "#c4162f", hem = bare ? 336 : 350;
    return [wide[0], x2].map((x, i) => `<g class="leg l${i}">${bare ? `<rect x="${x + 5}" y="320" width="${wide[1] - 10}" height="36" fill="${SKIN.s}" stroke="${K}" stroke-width="5"/>` : ""}<path d="M${x} 280H${x + wide[1]}V${hem}H${x}Z" fill="${L.leg}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M${x - (i ? 1 : 8)} 366Q${x - (i ? 1 : 8)} 348 ${x + wide[1] / 2} 348T${x + wide[1] + (i ? 8 : 1)} 366Z" fill="${L.shoe}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/></g>`).join("");
  }
  const jersey = (n, c) => `<path d="M92 190Q70 196 65 220L${c ? 72 : 62} 296Q120 308 ${c ? 168 : 178} 296L175 220Q170 196 148 190 120 212 92 190Z" fill="#1f6fe0" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M94 192Q120 216 146 192" fill="none" stroke="#ff8a1f" stroke-width="5"/><path d="M${c ? 77 : 69} 280Q120 292 ${c ? 163 : 171} 280" fill="none" stroke="#ff8a1f" stroke-width="7"/><text x="120" y="266" text-anchor="middle" style="font:400 50px Modak,sans-serif;fill:#fff;stroke:${K};stroke-width:5px;paint-order:stroke">${n}</text>`;
  const O = `stroke="${K}" stroke-width="5" stroke-linejoin="round"`;
  function body(w, look, L) {
    if (look === "match") return jersey(w === "u" ? "18" : "1", w === "s");
    if (w === "u") {
      if (look === "shaadi") return `<path d="M94 192H146L158 326H82Z" fill="#5b2350" ${O}/><path d="M120 226V320" stroke="#7d3b70" stroke-width="3"/>${[236, 256, 276].map(y => `<circle cx="120" cy="${y}" r="2.600" fill="${GOLD}"/>`).join("")}<path d="M98 189Q74 194 66 214L56 334H92L100 250Z" fill="${L.top}" ${O}/><path d="M142 189Q166 194 174 214L184 334H148L140 250Z" fill="${L.top}" ${O}/>${[[80, 224], [76, 250], [84, 272], [73, 292], [84, 312], [160, 224], [164, 250], [156, 272], [167, 292], [156, 312]].map(p => flower(p[0], p[1], "#8d63a0", 4.2)).join("")}<path d="M104 196Q106 224 120 230 134 224 136 196" fill="none" stroke="${K}" stroke-width="6.500"/><path d="M104 196Q106 224 120 230 134 224 136 196" fill="none" stroke="${GOLD}" stroke-width="3.500"/><circle cx="120" cy="233" r="6" fill="${GOLD}" stroke="${K}" stroke-width="3"/>`;
      if (look === "date") return `<path d="M92 190Q70 196 65 220L62 296Q120 308 178 296L175 220Q170 196 148 190 120 212 92 190Z" fill="${L.top}" ${O}/><path d="M94 192Q120 216 146 192" fill="none" stroke="#d98a00" stroke-width="4"/><path d="M92 240q14-14 24 0t24 0 12-2" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
      return `<path d="M92 190Q70 196 65 220L62 296Q120 308 178 296L175 220Q170 196 148 190L120 200Z" fill="${L.top}" ${O}/><path d="M120 202V300" stroke="${K}" stroke-width="3" opacity=".45"/>${[222, 246, 270].map(y => `<circle cx="126" cy="${y}" r="2.400" fill="${K}"/>`).join("")}<path d="M98 186L120 204 142 186 150 196 132 214 120 204 108 214 90 196Z" fill="${L.top}" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>${look === "office" ? lanyard : `<path d="M140 232H160V250H140Z" fill="none" stroke="${K}" stroke-width="2.500" opacity=".5"/>`}`;
    }
    if (look === "shaadi") return `<path d="M156 196Q196 214 226 330L200 340 150 250Z" fill="#f3cfe6" ${O} opacity=".96"/><path d="M219 311L196 322" stroke="#ff4fa3" stroke-width="5"/><path d="M86 252Q42 300 26 356 72 372 120 372T214 356Q198 300 154 252Z" fill="${L.leg}" ${O}/><path d="M60 298Q120 312 180 298M44 326Q120 344 196 326" fill="none" stroke="#fff" stroke-width="3.500" stroke-dasharray="1 7" stroke-linecap="round"/>${[[76, 316], [105, 322], [135, 322], [164, 316], [58, 346], [90, 354], [120, 356], [150, 354], [182, 346]].map(p => flower(p[0], p[1], "#a4568c", 5)).join("")}${[[92, 278], [120, 282], [148, 278], [106, 292], [134, 292]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.600" fill="#fff"/>`).join("")}<path d="M94 191Q78 196 76 214L84 256H156L164 214Q162 196 146 191L120 214Z" fill="${L.top}" ${O}/><path d="M146 191L164 206 118 258H88Z" fill="#f3cfe6" ${O}/><path d="M150 201L103 254" stroke="#a4568c" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>`;
    const hem = look === "road" ? 330 : 322;
    return `<path d="M94 190Q76 195 74 216L82 252 66 ${hem}Q120 ${hem + 12} 174 ${hem}L158 252 166 216Q164 195 146 190L120 206Z" fill="${L.top}" ${O}/>${look === "road" ? [[96, 236], [146, 244], [104, 276], [138, 290], [88, 310], [152, 316], [118, 318]].map(p => flower(p[0], p[1], "#fff", 6)).join("") + `<path d="M120 206V232" stroke="${K}" stroke-width="3"/><circle cx="125" cy="214" r="2.500" fill="#fff"/><circle cx="125" cy="224" r="2.500" fill="#fff"/>` : look === "date" ? [[92, 232], [146, 240], [110, 262], [142, 284], [92, 292], [116, 312], [154, 310]].map((p, i) => flower(p[0], p[1], i % 2 ? "#2b3c8c" : "#d8335f", 7) + `<path d="M${p[0] + 9} ${p[1] + 9}q7 0 8-7" fill="none" stroke="#6f8f2a" stroke-width="4" stroke-linecap="round"/>`).join("") : `<path d="M72 ${hem - 12}Q120 ${hem} 168 ${hem - 12}" fill="none" stroke="#ff4fa3" stroke-width="5"/>${lanyard}`}`;
  }
  // [picture, width, height, scale, left, top]
  const HEAD = {
    u: { office: ["utsav-office",168,252,0.83,51.9,12.5], date: ["utsav-date",363,562,0.365,53.6,2.8], match: ["utsav-date",363,562,0.365,53.6,2.8], road: ["utsav-road", 162, 182, 1.2, 33, 0], shaadi: ["utsav-dance", 162, 182, 1.3, 30, 6] },
    s: { office: ["sneha-office",550,664,0.355,20.6,13.8], date: ["sneha-date",407,650,0.385,34.9,15.4], match: ["sneha-date",407,650,0.385,34.9,15.4], road: ["sneha-road", 162, 182, 1.22, 22, 0], shaadi: ["sneha-dance", 182, 205, 1.42, 6, 0] }
  };
  const SNACK = { // his shake and her fries, in their free hands
    u: `<path d="M52 236L40 206" stroke="${K}" stroke-width="10" stroke-linecap="round"/><path d="M52 236L40 206" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M30 238H66L61 284H35Z" fill="#fff" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M33 262L63 250" stroke="#ffb01f" stroke-width="6"/>`,
    s: `<path d="M170 256V236M179 256V228M188 256V232M197 256V238" stroke="${K}" stroke-width="11"/><path d="M170 256V238M179 256V230M188 256V234M197 256V240" stroke="#ffd23c" stroke-width="6"/><path d="M162 252Q183 262 205 252L200 288H167Z" fill="#e0263c" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`
  };
  const KIT = { // his bat, her trophy
    u: `<g transform="rotate(-10 48 274)"><path d="M48 292V236" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="M48 292V238" stroke="#e0263c" stroke-width="8" stroke-linecap="round"/><path d="M34 238V150Q34 138 48 138T62 150V238Q48 248 34 238Z" fill="#f0c98a" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M48 150V232" stroke="#b98a4a" stroke-width="3"/></g>`,
    s: `<path d="M166 222Q150 222 156 238 162 250 174 248M202 222Q218 222 212 238 206 250 194 248" fill="none" stroke="${K}" stroke-width="6"/><path d="M164 212H204Q206 250 184 258 162 250 164 212Z" fill="${GOLD}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M184 258V274M168 282V274H200V282Z" fill="${GOLD}" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>${heart(184, 232, .8, "#ff2f7e")}`
  };
  const EXTRA = {
    intern: `<g transform="rotate(-5 120 296)"><rect x="76" y="282" width="88" height="30" rx="7" fill="#ffe74a" stroke="${K}" stroke-width="5"/><text x="120" y="303" text-anchor="middle" style="font:900 19px Gabarito,sans-serif;fill:${K}">INTERN</text></g>`,
    dandiya: [48, 192].map((x, i) => `<g transform="rotate(${i ? 24 : -24} ${x} 272)"><path d="M${x} 306V196" stroke="${K}" stroke-width="13" stroke-linecap="round"/><path d="M${x} 306V196" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/><path d="M${x} 306V196" stroke="#ff2f7e" stroke-width="7" stroke-dasharray="9 13"/></g>`).join(""),
    samosa: `<path d="M172 164L206 214H140Z" fill="#e9a13b" ${O}/><path d="M156 202L172 180 190 204" fill="none" stroke="#a9651a" stroke-width="4" stroke-linecap="round"/>`,
    file: `<path d="M134 166H160L166 174H206V222H134Z" fill="#ffe74a" ${O}/>${heart(170, 198, .9, "#ff4fa3")}`,
    mug: `<path d="M192 184Q214 184 210 200 208 212 190 210" fill="none" ${O}/><path d="M144 174H194L190 222H148Z" fill="#fff" ${O}/>${heart(169, 197, .9, "#ff4fa3")}<path class="steam" d="M160 164q-6-8 0-15M176 164q-6-8 0-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`
  };

  function draw(w, look, pose, extra) {
    const u = w === "u", L = LOOK[w][look], sk = SKIN[w], rich = look === "shaadi";
    // Utsav stands on the left, Sneha on the right, so their inner arms can meet
    const inner = u ? 1 : -1, sx = d => 120 + d * (u ? 44 : 37), wrist = !u && rich ? [0, 1, 2] : [];
    const down = (d, cls) => { const x = sx(d), ex = 120 + d * (u ? 72 : 64); return arm(cls, `M${x} 212Q${120 + d * 74} 236 ${ex} 270`, [ex, 274], L.top, sk, L.cover, wrist.map(i => `<path d="M${ex - 11} ${252 - i * 7}h22" stroke="${["#ff4fa3", GOLD, "#ff8fd2"][i]}" stroke-width="5" stroke-linecap="butt"/>`).join("") + (!u && rich ? `<circle cx="${ex}" cy="274" r="4" fill="none" stroke="#a5402d" stroke-width="2.500"/>` : "") + (u && look === "road" ? `<path d="M${ex - 10} 258h20" stroke="${K}" stroke-width="3"/>` : "")); };
    const reach = d => { const x = sx(d), ex = 120 + d * 106; return arm("in", `M${x} 212Q${120 + d * 70} 262 ${ex} 262`, [ex, 262], L.top, sk, Math.min(L.cover, 80), wrist.map(i => `<path d="M${ex - d * (19 + i * 7)} 251v22" stroke="${["#ff4fa3", GOLD, "#ff8fd2"][i]}" stroke-width="5" stroke-linecap="butt"/>`).join("")); };
    let arms = "", over = "";
    if (pose === "kneel") { arms = arm("out", `M76 214Q74 262 126 254`, [130, 254], L.top, sk, 80); over = arm("in", `M164 212Q184 250 196 236`, [198, 234], L.top, sk, 72, `<g class="box"><path d="M178 226H222V206H178Z" fill="#c4162f" stroke="${K}" stroke-width="5"/><path d="M180 206Q182 176 200 176T220 206Z" fill="#ff4fa3" stroke="${K}" stroke-width="5"/><g transform="translate(187 175) scale(.26)"><ellipse cx="50" cy="90" rx="34" ry="32" stroke="${K}" stroke-width="26"/><ellipse cx="50" cy="90" rx="34" ry="32" stroke="${GOLD}" stroke-width="13"/><path d="M24 4H76L94 26 50 66 6 26Z" fill="#c9f3ff" stroke="${K}" stroke-width="9"/></g></g>`); }
    else if (pose === "call") { // phone to the outer ear
      const m = d => u ? d : 240 - d, hx1 = m(46);
      arms = down(inner, "in"); over = arm("out", `M${m(76)} 214Q${m(14)} 246 ${m(40)} 172`, [m(42), 166], L.top, sk, 62, `<g transform="rotate(${u ? 14 : -14} ${hx1} 146)"><rect x="${hx1 - 11}" y="118" width="22" height="50" rx="6" fill="#2b3cff" stroke="${K}" stroke-width="5"/><path d="M${hx1 - 4} 126h8" stroke="#fff" stroke-width="3"/></g>`);
    }
    else { arms = down(-inner, "out"); over = pose === "hold" ? reach(inner) : down(inner, "in"); }
    const [pic, w0, h0, z, hx, hy] = HEAD[w][pose === "kneel" ? "date" : look]; // on one knee he looks straight at her
    const spring = `<path class="spring" d="M106 200l28-7-28-7 28-7-28-7 28-7-28-7" fill="none" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
    const sweat = `<path class="sweat" d="M200 62Q214 82 200 86 186 82 200 62Z" fill="#93e1ff" stroke="${K}" stroke-width="4"/>`;
    const head = `${spring}<g class="head"><g class="pu"><image href="img/${pic}.webp" x="${hx}" y="${hy}" width="${w0 * z}" height="${h0 * z}"/></g>${sweat}</g>`;
    const fx = `<g class="hearts">${heart(30, 66, 1.2, "#ff2f7e")}${heart(212, 50, 1.5, "#ff2f7e")}${heart(192, 10, 1, "#ff8fd2")}</g><path class="wow" d="M36 30L18 12M70 4L62-14M204 30L222 12" fill="none" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`;
    const under = u || look === "road"; // the collar sits over the neck, except where her own necklace shows
    return `${arms}${legs(w, L, pose)}${under ? head : ""}${body(w, look, L)}${under ? "" : head}${over}${pose === "hold" && look === "date" ? SNACK[w] : pose === "hold" && look === "match" ? KIT[w] : ""}${fx}${EXTRA[extra] || ""}`;
  }
  const CROP = { full: "4 4 232 372", bust: "24 4 192 212" };
  return (w, { look = "office", crop = "full", pose = "stand", extra } = {}) => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("viewBox", CROP[crop]); s.setAttribute("class", `av av-${w}`); s.setAttribute("aria-hidden", "true"); s.style.setProperty("--b", -Math.random() * 4 + "s");
    s.dress = (k, p = pose, x = extra) => { s.innerHTML = draw(w, k, p, x); s.look = k; s.pu = [...s.querySelectorAll(".pu")]; }; s.dress(look);
    s.mood = (m, ms) => { s.classList.remove("love", "shock", "nerv"); if (m) s.classList.add(m); clearTimeout(s.mt); if (ms) s.mt = setTimeout(() => s.mood(), ms); };
    return s;
  };
})();
