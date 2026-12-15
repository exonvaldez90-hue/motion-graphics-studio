/* Valdez Video brand v1 – pohybový jazyk a geometrie panelů pro HyperFrames.
   Vše deterministické: žádné Date.now ani Math.random (seedovaný generátor níže). */
(function () {
  const V = (window.Valdez = window.Valdez || {});

  /* --- seedovaný náhodný generátor (mulberry32) --- */
  V.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* --- zaoblený mnohoúhelník: body [[x,y],...] v px, poloměr r --- */
  V.roundedPath = function (pts, r) {
    const n = pts.length; let d = "";
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      const v1 = [p0[0] - p1[0], p0[1] - p1[1]], v2 = [p2[0] - p1[0], p2[1] - p1[1]];
      const l1 = Math.hypot(v1[0], v1[1]), l2 = Math.hypot(v2[0], v2[1]);
      const rr = Math.min(r, l1 / 2, l2 / 2);
      const a = [p1[0] + (v1[0] / l1) * rr, p1[1] + (v1[1] / l1) * rr];
      const b = [p1[0] + (v2[0] / l2) * rr, p1[1] + (v2[1] / l2) * rr];
      d += (i === 0 ? "M" : "L") + a[0].toFixed(1) + " " + a[1].toFixed(1) +
           " Q" + p1[0] + " " + p1[1] + " " + b[0].toFixed(1) + " " + b[1].toFixed(1);
    }
    return d + "Z";
  };

  /* --- panel: el = .panel, pts v souřadnicích kompozice --- */
  V.shapePanel = function (el, pts, r, opts) {
    opts = opts || {};
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0;
    const local = pts.map(p => [p[0] - x0, p[1] - y0]);
    const d = V.roundedPath(local, r);
    Object.assign(el.style, { left: x0 + "px", top: y0 + "px", width: w + "px", height: h + "px" });
    for (const c of el.querySelectorAll(":scope>.fill,:scope>.body")) c.style.clipPath = "path('" + d + "')";
    let svg = el.querySelector(":scope>svg.edge");
    if (!svg) { svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svg.setAttribute("class", "edge"); el.appendChild(svg); }
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    const sw = opts.stroke || 0;
    svg.innerHTML = sw ? '<path d="' + d + '" fill="none" stroke="' + (opts.strokeColor || "rgba(255,255,255,.16)") + '" stroke-width="' + sw + '"' + (opts.strokeGradient ? ' stroke="url(#g' + el.id + ')"' : "") + "/>" : "";
    if (opts.strokeGradient) {
      svg.innerHTML = '<defs><linearGradient id="g' + el.id + '" x1="0" y1="0" x2="1" y2="1">' +
        opts.strokeGradient.map((c, i, a) => '<stop offset="' + i / (a.length - 1) + '" stop-color="' + c + '"/>').join("") +
        '</linearGradient></defs><path d="' + d + '" fill="none" stroke="url(#g' + el.id + ')" stroke-width="' + sw + '"/>';
    }
    return { x: x0, y: y0, w: w, h: h, d: d };
  };

  /* --- kámen: stín pod hranou, oranžový žár a kovová hrana (vrací hlavní cestu pro „rozžhavení“) --- */
  V.stoneEdge = function (el, box) {
    const svg = el.querySelector("svg.edge"), NS = "http://www.w3.org/2000/svg";
    const mk = (cls, stroke, w) => { const p = document.createElementNS(NS, "path"); p.setAttribute("d", box.d); p.setAttribute("class", cls); p.setAttribute("fill", "none"); p.setAttribute("stroke", stroke); p.setAttribute("stroke-width", w); return p; };
    const main = svg.querySelector("path:not(.glow):not(.shade)");
    svg.insertBefore(mk("glow", "rgba(254,90,5,.42)", 9), main);
    svg.insertBefore(mk("shade", "rgba(0,0,0,.6)", 28), svg.querySelector("path.glow"));
    return main;
  };
  /* rozžhavení hrany: tah se vykreslí dokola */
  V.heatEdge = function (tl, path, at, dur) {
    const len = path.getTotalLength ? path.getTotalLength() : 4000;
    const glow = path.parentNode.querySelector("path.glow");
    [path, glow].forEach(p => { if (p) { p.style.strokeDasharray = len; tl.fromTo(p, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: dur || 1.1, ease: "power2.inOut" }, at); } });
  };
  /* kouř: pomalu stoupá, rozšiřuje se a mizí */
  V.smoke = function (tl, el, from, to, dy, dx) {
    tl.fromTo(el, { y: 0, x: 0, scale: 1 }, { y: -(dy || 160), x: dx || 0, scale: 1.18, duration: to - from, ease: "sine.inOut", immediateRender: false }, from);
    tl.fromTo(el, { opacity: 0 }, { opacity: 0.55, duration: 1.4, ease: "sine.out", immediateRender: false }, from);
    tl.to(el, { opacity: 0, duration: 1.2, ease: "sine.in" }, to - 1.2);
  };

  /* --- šikmá hrana: y na přímce mezi dvěma body --- */
  V.slantY = (xL, yL, xR, yR, x) => yL + ((yR - yL) * (x - xL)) / (xR - xL);

  /* ===== POHYB: DARK ===== */
  /* nástup panelů: zespodu, mírné zvětšení, rozostření pryč */
  V.panelsIn = function (tl, targets, at, o) {
    o = o || {};
    tl.fromTo(targets,
      { opacity: 0, y: o.y ?? 60, scale: o.scale ?? 0.94, filter: "blur(12px)" },
      { opacity: 1, y: 0, scale: 1, filter: "blur(0px)", duration: o.duration ?? 0.7, ease: "expo.out", stagger: o.stagger ?? 0.08 }, at);
  };
  V.panelsOut = function (tl, targets, at) {
    tl.to(targets, { opacity: 0, scale: 1.04, filter: "blur(16px)", duration: 0.45, ease: "power3.in", stagger: 0.04 }, at);
  };
  /* světelný přejezd přes sklo: element .sweep uvnitř .fill */
  V.sweep = function (tl, el, at, dur) {
    tl.fromTo(el, { xPercent: -160 }, { xPercent: 160, duration: dur ?? 1.1, ease: "power2.inOut" }, at);
  };
  /* psaní textu po znacích (prompt) */
  V.typeText = function (tl, el, text, at, cps) {
    const st = { n: 0 }; const caret = '<span class="caret"></span>';
    el.innerHTML = caret;
    tl.to(st, {
      n: text.length, duration: text.length / (cps || 55), ease: "none",
      onUpdate: () => { el.innerHTML = text.slice(0, Math.round(st.n)).replace(/&/g, "&amp;").replace(/</g, "&lt;") + caret; }
    }, at);
    return at + text.length / (cps || 55);
  };
  /* blikání kurzoru a REC tečky */
  V.blink = function (tl, el, from, to, period) {
    for (let t = from; t < to; t += period) tl.set(el, { opacity: 0 }, t + period / 2).set(el, { opacity: 1 }, t + period);
  };
  /* přepnutí toggle OFF -> ON */
  V.toggleOn = function (tl, knob, travelPx, at) {
    tl.fromTo(knob, { x: -travelPx, filter: "saturate(0) brightness(.6)" }, { x: 0, filter: "saturate(1) brightness(1)", duration: 0.55, ease: "back.out(1.8)" }, at);
  };
  /* titulky: slova vyskočí jedno po druhém */
  V.wordsPop = function (tl, els, at, gap) {
    els.forEach((e, i) => tl.fromTo(e, { opacity: 0, scale: 0.6, y: 20 }, { opacity: 1, scale: 1, y: 0, duration: 0.28, ease: "back.out(2.2)" }, at + i * (gap ?? 0.22)));
    return at + els.length * (gap ?? 0.22);
  };
  /* přechod: oranžový šikmý wipe pod úhlem brandu (6°) */
  V.slantWipe = function (tl, el, at, dir) {
    const s = dir === "out" ? { xPercent: 0 } : { xPercent: -130 };
    const e = dir === "out" ? { xPercent: 130 } : { xPercent: 0 };
    tl.fromTo(el, s, Object.assign(e, { duration: 0.55, ease: "power4.inOut" }), at);
  };

  /* ===== POHYB: VINTAGE ===== */
  /* animace „na dvojky“: krokové vyhlazení + chvění papíru (boil) */
  V.boil = function (tl, els, from, to, seed, amp) {
    const r = V.rng(seed || 7), step = 1 / 12;
    for (let t = from; t < to; t += step)
      els.forEach(e => tl.set(e, { x: (r() - 0.5) * (amp ?? 3), y: (r() - 0.5) * (amp ?? 3), rotation: (r() - 0.5) * 0.6 }, t));
  };
  /* mikropohyb na konci: velmi pomalé zvětšení nebo posun (místo chvění) */
  V.drift = function (tl, el, from, to, props, origin) {
    const a = {}, b = Object.assign({ duration: to - from, ease: "sine.inOut", immediateRender: false }, props);
    Object.keys(props).forEach(k => a[k] = k === "scale" ? 1 : 0);
    if (origin) a.transformOrigin = b.transformOrigin = origin;
    tl.fromTo(el, a, b, from);
  };
  /* razítko: slovo dopadne se zvětšením a krokovým easingem */
  V.stamp = function (tl, el, at, rot) {
    tl.fromTo(el, { opacity: 0, scale: 1.6, rotation: (rot ?? 0) * 3 }, { opacity: 1, scale: 1, rotation: rot ?? 0, duration: 0.25, ease: "steps(3)" }, at);
  };
  /* výstřižek: vyjede z okraje s přetažením */
  V.cutIn = function (tl, el, at, from) {
    const f = from === "left" ? { xPercent: -120 } : from === "top" ? { yPercent: -120 } : { yPercent: 120 };
    tl.fromTo(el, Object.assign({ rotation: -6 }, f), { xPercent: 0, yPercent: 0, rotation: 0, duration: 0.5, ease: "back.out(1.4)" }, at);
  };
  /* roztržený papír: polygon s nepravidelnou hranou (deterministický) */
  V.tornClip = function (seed, teeth) {
    const r = V.rng(seed || 3), n = teeth || 18, top = [], bot = [];
    for (let i = 0; i <= n; i++) { const x = (i / n) * 100; top.push(x.toFixed(1) + "% " + (r() * 9).toFixed(1) + "%"); bot.unshift(x.toFixed(1) + "% " + (100 - r() * 9).toFixed(1) + "%"); }
    return "polygon(" + top.concat(bot).join(",") + ")";
  };
  /* výměna slova (kinetická typografie) */
  V.swapWord = function (tl, el, words, at, hold) {
    words.forEach((w, i) => {
      tl.call(() => { el.textContent = w; }, null, at + i * (hold ?? 0.5));
      tl.fromTo(el, { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.18, ease: "steps(2)" }, at + i * (hold ?? 0.5));
    });
  };
  /* vzhled „kámen“: žhnoucí praskliny v pozadí a stoupající jiskry (assety z Google Flow, režim Screen) */
  V.stoneFx = function (tl, root, from, to) {
    if (!root.classList.contains("stone")) return;
    const mk = (src, z) => { const i = document.createElement("img"); i.src = src; i.alt = ""; i.setAttribute("data-layout-ignore", ""); Object.assign(i.style, { position: "absolute", left: "-4%", top: "-4%", width: "108%", height: "108%", objectFit: "cover", mixBlendMode: "screen", opacity: 0, pointerEvents: "none", zIndex: z }); return i; };
    const cr = mk("brand-assets/flow/dark/stone-cracks.png", 0), em = mk("brand-assets/flow/dark/embers.png", 6);
    if (root.querySelector("video.bgv.embers")) em.style.display = "none"; /* jiskry hraje video z knihovny */
    root.insertBefore(cr, root.firstChild); root.appendChild(em);
    tl.fromTo(cr, { opacity: 0 }, { opacity: 0.32, duration: 1.2, ease: "power2.out" }, from);
    tl.to(cr, { opacity: 0.18, duration: to - from - 1.2, ease: "sine.inOut" }, from + 1.2);
    tl.fromTo(cr, { scale: 1 }, { scale: 1.04, duration: to - from, ease: "none", immediateRender: false }, from);
    tl.fromTo(em, { opacity: 0, y: 40 }, { opacity: 0.9, y: -40, duration: to - from, ease: "none" }, from);
    tl.to([cr, em], { opacity: 0, duration: 0.3 }, to);
  };
  /* roztavená kapka visící z hrany (jen „kámen“) */
  V.drip = function (tl, el, at) {
    tl.fromTo(el, { scaleY: 0, opacity: 0 }, { scaleY: 1, opacity: 1, duration: 1.2, ease: "power2.out", transformOrigin: "50% 0%" }, at);
    tl.to(el, { scaleY: 1.08, duration: 3, ease: "sine.inOut", transformOrigin: "50% 0%" }, at + 1.2);
  };
  /* pozadí z knihovny motion graphics: <video class="clip bgv" data-op="0.4">; pomalé prolnutí + mikro zvětšení, zmizí před stěrkou */
  V.bgVideo = function (tl, root, from, to) {
    root.querySelectorAll("video.bgv").forEach((vd) => {
      const op = parseFloat(vd.dataset.op || "0.4");
      tl.fromTo(vd, { opacity: 0 }, { opacity: op, duration: 1.4, ease: "power2.out" }, from);
      tl.fromTo(vd, { scale: 1 }, { scale: 1.05, duration: to - from, ease: "none", immediateRender: false }, from);
      tl.to(vd, { opacity: 0, duration: 0.35 }, to);
    });
  };
})();
