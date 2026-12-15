"use strict";
/* =====================================================================
   8. KINETIC RUSH: hype / sports energy
   ===================================================================== */
function shakeAmt(S, list, amp = 26, decay = 9) { let a = 0; for (const t0 of list) { const d = S.t - t0; if (d >= 0 && d < 0.6) a += amp * Math.exp(-d * decay); } return a; }
ST["kinetic-rush"] = {
  name: "Kinetic Rush", fam: "hype", accent: "#FF4D1A",
  desc: "Maximum energy: crunchy high-contrast grade, whip-pans with motion blur on every cut, impact frames and speed lines on each beat, giant stacked outline type that slams in with camera shake, skewed caps captions.",
  use: "Sports, fitness, launches, hype trailers, announcements and anything that should hit hard and fast.",
  recipe: {
    grade: "Crunch: +25% contrast, +30% saturation, cool top / warm bottom split, heavy vignette.",
    camera: "108% base with camera shake on every beat and cut, zoom bumps on impacts.",
    cuts: "Whip-pans: the old shot flies out left and the new one flies in, motion-blurred over 0.2 s.",
    captions: "Montserrat Black Italic caps, two words at a time, skewed, sliding in; key words in orange-red.",
    type: "Anton word stacks: the beat word filled in the middle with outline echoes above and below, slamming from 160% scale.",
    motion: "2-frame impact flash with inverted picture, radial speed lines, screen shake, orange slash bars.",
    sound: "Impact on every beat, fast whoosh on every whip, bass drop on 'No editor', a riser into the payoff, 140 bpm trap drums.",
  },
  fonts: ["Anton", "Montserrat Black Italic"],
  cap: { max: 2, maxChars: 14, upper: true },
  filter(S) { const f = S.beats.some((b) => S.t >= b.t0 && S.t < b.t0 + 0.067); return f ? "invert(1) contrast(1.6) saturate(0)" : "contrast(1.25) saturate(1.3)"; },
  hits(S) { if (!this._h) { this._h = []; for (const b of S.beats) { if (b.type === "list") itemTimes(S, b).forEach((it) => this._h.push(it.t0)); else if (b.type === "handoff") this._h.push(wordT(S, b, "raw"), wordT(S, b, b.b)); else this._h.push(b.t0); } } return this._h; },
  camera(S) {
    const a = shakeAmt(S, [...this.hits(S), ...S.cuts], 30, 10);
    const bump = this.hits(S).reduce((m, t0) => { const d = S.t - t0; return d >= 0 && d < 0.4 ? m + 0.08 * Math.exp(-d * 10) : m; }, 0);
    return { s: 1.08 + bump, x: S.vnoise(S.t * 40, 1) * a, y: S.vnoise(S.t * 40, 2) * a, r: S.vnoise(S.t * 30, 3) * a * 0.0012 };
  },
  plate(c, S) {
    const cn = S.cutNear(S.t, this.trans.dur);
    if (!cn) return S.drawPlate(c, S.st, S.cam, S.filt);
    const k = (cn.k + 1) / 2, a = S.srcT(cn.i - 1, S.t), b = S.srcT(cn.i, S.t);
    const out = k < 0.5, src = out ? a : b, e = out ? S.E.in3(k * 2) : 1 - S.E.out3((k - 0.5) * 2), dx = (out ? -1 : 1) * e * S.W * 0.9;
    const n = 7, spread = 90 * Math.sin(k * Math.PI);
    // wrap the plate so the whip never shows an empty edge
    for (let i = 0; i < n; i++) { const ox = S.cam.x + dx + (i / (n - 1) - 0.5) * spread, al = i === 0 ? 1 : 0.32;
      for (const w of [-1, 0, 1]) S.drawPlate(c, src, { ...S.cam, x: ox + w * S.W * S.cam.s }, S.filt, al); }
  },
  post(c, S) {
    S.wash(c, "soft-light", [[0, "rgba(60,120,255,.7)"], [0.55, "rgba(0,0,0,0)"], [1, "rgba(255,120,40,.6)"]], 0.8);
    S.vignette(c, 0.62, 0.26, 0.8);
    S.grain(c, S.t, 0.05);
    // speed lines after each hit
    for (const t0 of this.hits(S)) {
      const d = S.t - t0; if (d < 0 || d > 0.35) continue;
      const a = 1 - d / 0.35; c.save(); c.globalAlpha = 0.85 * a; c.fillStyle = "#fff";
      for (let i = 0; i < 46; i++) { const ang = S.hash(i * 7.3 + t0) * Math.PI * 2, r0 = S.H * (0.32 + S.hash(i * 1.7) * 0.2), r1 = S.H * 1.2, w = 0.004 + S.hash(i) * 0.008;
        c.beginPath(); c.moveTo(S.W / 2 + Math.cos(ang) * r0, S.H * 0.45 + Math.sin(ang) * r0); c.lineTo(S.W / 2 + Math.cos(ang + w) * r1, S.H * 0.45 + Math.sin(ang + w) * r1); c.lineTo(S.W / 2 + Math.cos(ang - w) * r1, S.H * 0.45 + Math.sin(ang - w) * r1); c.closePath(); c.fill(); }
      c.restore();
    }
  },
  front(c, S) {
    const t = S.t, slam = (s, t0, t1, col = "#fff") => {
      const k = S.prog(t, t0, t0 + 0.16), out = 1 - S.prog(t, t1 - 0.1, t1); if (k <= 0 || out <= 0) return;
      const f = (z) => `${z}px "Anton"`, size = Math.min(260, S.fit(c, s, f, S.W * 0.86)), sc = S.lerp(1.6, 1, S.E.out3(k)) * (1 + 0.03 * (t - t0));
      const sh = shakeAmt(S, [t0], 14, 12);
      c.save(); c.globalAlpha = out; c.translate(S.W / 2 + S.vnoise(t * 50, 5) * sh, S.H * 0.215 + S.vnoise(t * 50, 6) * sh); c.scale(sc, sc); c.transform(1, 0, -0.14, 1, 0, 0);
      c.fillStyle = "#FF4D1A"; c.fillRect(-S.W * 0.55, size * 0.08, S.W * 1.1 * S.E.out3(S.prog(t, t0 + 0.05, t0 + 0.25)), 22);
      [-1, 1].forEach((d) => S.txt(c, s, d * 10, d * size * 0.86, { font: f(size), fill: null, stroke: "rgba(255,255,255,.75)", sw: 3, base: "alphabetic", alpha: 0.9 * S.prog(t, t0 + 0.06, t0 + 0.2) }));
      S.txt(c, s, 0, 0, { font: f(size), fill: col, shadow: ["rgba(0,0,0,.5)", 30, 0, 10] });
      c.restore();
    };
    for (const b of S.beats) {
      if (b.type === "list") { const its = itemTimes(S, b); its.forEach((it, j) => slam(it.text.toUpperCase(), it.t0, j + 1 < its.length ? its[j + 1].t0 : b.end)); }
      else if (b.type === "handoff") { const ta = wordT(S, b, "raw"), tb = wordT(S, b, b.b); slam(b.a.toUpperCase(), ta, tb); slam(b.b.toUpperCase(), tb, b.end, "#FF4D1A"); }
      else if (b.type === "payoff") slam(b.title.toUpperCase() + ".", b.t0, b.end + 1, "#FF4D1A");
      else slam((b.type === "hook" ? b.title : b.word).toUpperCase(), b.t0, b.end);
    }
  },
  caption(c, S, ch, ws) {
    const fn = (w) => `italic 900 ${w.emph ? 92 : 84}px "Montserrat"`;
    const L = S.layout(c, ws, fn, 920, 100, 0, 18);
    c.save(); c.translate(S.W / 2, S.H * 0.73); c.transform(1, 0, -0.12, 1, 0, 0);
    for (const it of L) { const w = it.w; if (w.a <= 0) continue; const k = S.E.out3(w.a);
      S.txt(c, w.disp, it.x - (1 - k) * 120, it.y, { font: fn(w), fill: w.emph ? "#FF4D1A" : "#fff", alpha: k, stroke: "#000", sw: 10, base: "middle", shadow: ["rgba(0,0,0,.5)", 16, 0, 6], shadowBoth: true }); }
    c.restore();
  },
  trans: { dur: 0.22, draw(c, S, cn) { if (Math.abs(cn.k) < 0.25) S.fill(c, "screen", "#fff", 0.3); } },
  cues(S) { const out = [...this.hits(S).map((t) => cue(t, "impact", -8)), ...cutCues(S, "whoosh-fast", -8, -0.1)]; const l = S.beat("list"); if (l) out.push(cue(l.t0, "bass-drop", -8)); const p = S.beat("payoff"); if (p) out.push(cue(p.t0 - 1.0, "riser", -14)); return out; },
  music: { kind: "trap", bpm: 140, gain: -21 },
};

/* =====================================================================
   9. PAPER CUT: stop-motion scrapbook
   ===================================================================== */
function torn(c, x, y, w, h, seed, jag = 10, keep = false) {
  const p = []; const n = Math.max(6, Math.floor(w / 26)), m = Math.max(3, Math.floor(h / 26));
  for (let i = 0; i <= n; i++) p.push([x + (w * i) / n, y + (S_hash(seed + i) - 0.5) * jag]);
  for (let i = 1; i <= m; i++) p.push([x + w + (S_hash(seed + 40 + i) - 0.5) * jag, y + (h * i) / m]);
  for (let i = n - 1; i >= 0; i--) p.push([x + (w * i) / n, y + h + (S_hash(seed + 80 + i) - 0.5) * jag]);
  for (let i = m - 1; i >= 1; i--) p.push([x + (S_hash(seed + 120 + i) - 0.5) * jag, y + (h * i) / m]);
  if (!keep) c.beginPath(); p.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath();
}
function tape(c, x, y, w, rot, seed) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = "rgba(245,226,160,.82)"; torn(c, -w / 2, -18, w, 36, seed, 6); c.fill(); c.restore(); }
function paperLabel(c, S, s, x, y, o = {}) {
  const f = o.font || '64px "Permanent Marker"', w = S.measure(c, s, f) + 60, h = o.h || 104, seed = o.seed || 1;
  c.save(); c.translate(x, y); c.rotate(o.rot || 0); const k = o.k == null ? 1 : o.k; c.scale(k, k);
  c.shadowColor = "rgba(40,20,0,.35)"; c.shadowBlur = 14; c.shadowOffsetY = 6; c.fillStyle = o.bg || "#FBF7EE"; torn(c, -w / 2, -h / 2, w, h, seed); c.fill(); c.shadowColor = "transparent";
  S.txt(c, s, 0, h * 0.2, { font: f, fill: o.fg || "#1c1a17" });
  if (o.tape) { tape(c, -w / 2 + 20, -h / 2 + 4, 110, -0.5, seed + 5); tape(c, w / 2 - 20, -h / 2 + 4, 110, 0.45, seed + 9); }
  c.restore(); return w;
}
ST["paper-cut"] = {
  name: "Paper Cut", fam: "playful", accent: "#F5D36B",
  desc: "A hand-made scrapbook edit: the picture steps at 12 fps like stop-motion, you get a white sticker outline from the AI cut-out, every label is torn paper with masking tape, notes are scribbled in marker and the jump cuts are hidden by a paper wipe.",
  use: "Creators, lifestyle, crafts, education, kids and food content: warm, human and a little messy on purpose.",
  recipe: {
    grade: "Faded print: -12% saturation, 15% sepia, warm paper multiply, paper-fibre texture.",
    camera: "Stop-motion: picture and graphics step at 12 fps; every element 'boils' with a tiny wobble.",
    cuts: "A torn cream paper sheet wipes up over each jump cut.",
    captions: "Permanent Marker on torn white paper strips, a new strip (and tilt) for every phrase.",
    type: "Permanent Marker labels, Caveat scribbles, yellow sticky notes for the two 'no' items.",
    motion: "White sticker outline around you (AI cut-out), masking tape, hand-drawn arrows and a scribbled circle around your head, torn white frame.",
    sound: "Paper rip on every wipe, a snap on each label, pops on stickies, a plucky 96 bpm bed.",
  },
  fonts: ["Permanent Marker", "Caveat"],
  needsCut: true,
  step: 12,
  cap: { max: 3, maxChars: 16, punct: false, lead: 0.02 },
  filter: "contrast(1.03) saturate(0.88) sepia(0.15) brightness(1.04)",
  camera(S) { return { s: 1.04, x: (S.hash(Math.floor(S.t * 12)) - 0.5) * 4, y: (S.hash(Math.floor(S.t * 12) + 3) - 0.5) * 4 }; },
  behind(c, S) {
    // sticker outline: grown white silhouette with a soft drop shadow
    const sil = S.silhouette(S.st, S.cam, "#fff", 14);
    c.save(); c.shadowColor = "rgba(30,15,0,.4)"; c.shadowBlur = 24; c.shadowOffsetX = 8; c.shadowOffsetY = 12; c.drawImage(sil, 0, 0); c.restore();
  },
  post(c, S) {
    S.fill(c, "multiply", "#f4e6cf", 0.32);
    S.grain(c, S.t, 0.1, "multiply");
    S.vignette(c, 0.25, 0.3, 0.9, "80,50,20");
  },
  front(c, S) {
    const t = S.t, seed = Math.floor(t * 12);
    const hk = S.beat("hook");
    if (hk && t < hk.end) { const k = S.E.backS(S.prog(t, hk.t0, hk.t0 + 0.25)); paperLabel(c, S, hk.title, S.W / 2, S.H * 0.15, { rot: -0.05 + (S.hash(seed) - 0.5) * 0.01, k, tape: true, seed: 11, font: '86px "Permanent Marker"', h: 140 }); }
    const dv = S.beat("device");
    if (dv && t >= dv.t0 && t < dv.end) {
      const k = S.prog(t, dv.t0, dv.t0 + 0.3);
      S.txt(c, dv.title.toLowerCase() + "!", S.W * 0.3, S.H * 0.15, { font: '600 96px "Caveat"', fill: "#fff", alpha: k, stroke: "#1c1a17", sw: 10, shadowBoth: false });
      c.save(); c.strokeStyle = "#fff"; c.lineWidth = 8; c.lineCap = "round"; S.drawOn(c, S.wobble([[S.W * 0.5, S.H * 0.17], [S.W * 0.6, S.H * 0.2], [S.W * 0.64, S.H * 0.26]], seed / 12, 2.5, 4), S.prog(t, dv.t0 + 0.2, dv.t0 + 0.5)); c.restore();
    }
    const li = S.beat("list");
    if (li && t >= li.t0 - 0.05 && t < li.end) itemTimes(S, li).forEach((it, j) => {
      const k = S.E.backS(S.prog(t, it.t0, it.t0 + 0.25)); if (k <= 0) return;
      c.save(); c.translate(S.W * (j ? 0.7 : 0.3), S.H * (0.15 + j * 0.02)); c.rotate((j ? 0.07 : -0.06) + (S.hash(seed + j) - 0.5) * 0.012); c.scale(k, k);
      c.shadowColor = "rgba(40,20,0,.35)"; c.shadowBlur = 16; c.shadowOffsetY = 8; c.fillStyle = j ? "#FFB8C9" : "#F8E16C"; c.fillRect(-190, -150, 380, 300); c.shadowColor = "transparent";
      S.txt(c, it.text.split(" ")[0].toLowerCase(), 0, -50, { font: '600 80px "Caveat"', fill: "#1c1a17" });
      S.txt(c, it.text.split(" ").slice(1).join(" ").toLowerCase(), 0, 50, { font: '64px "Permanent Marker"', fill: "#1c1a17" });
      c.strokeStyle = "#d8262c"; c.lineWidth = 9; c.lineCap = "round"; S.drawOn(c, [[-150, 110], [150, 96]], S.prog(t, it.t0 + 0.25, it.t0 + 0.45));
      tape(c, 0, -150, 130, 0.04, 30 + j); c.restore();
    });
    const ho = S.beat("handoff");
    if (ho && t >= ho.t0 && t < ho.end) {
      const ta = wordT(S, ho, "raw"), tb = wordT(S, ho, ho.b);
      if (t >= ta) paperLabel(c, S, ho.a.toLowerCase(), S.W * 0.28, S.H * 0.14, { rot: -0.06, k: S.E.backS(S.prog(t, ta, ta + 0.2)), seed: 51 });
      c.save(); c.strokeStyle = "#fff"; c.lineWidth = 9; c.lineCap = "round"; const ka = S.prog(t, ta + 0.2, tb);
      S.drawOn(c, S.wobble([[S.W * 0.45, S.H * 0.13], [S.W * 0.52, S.H * 0.11], [S.W * 0.58, S.H * 0.13]], seed / 12, 2, 7), ka);
      if (ka >= 1) { c.beginPath(); c.moveTo(S.W * 0.555, S.H * 0.115); c.lineTo(S.W * 0.585, S.H * 0.132); c.lineTo(S.W * 0.55, S.H * 0.142); c.stroke(); } c.restore();
      if (t >= tb) paperLabel(c, S, ho.b, S.W * 0.75, S.H * 0.14, { rot: 0.07, k: S.E.backS(S.prog(t, tb, tb + 0.2)), seed: 61, bg: "#F8E16C", tape: true });
    }
    const pa = S.beat("payoff");
    if (pa && t >= pa.t0) {
      const [cx, top] = S.toScreen(S.head.cx, S.head.top), [, face] = S.toScreen(S.head.cx, S.head.face);
      c.save(); c.strokeStyle = "#d8262c"; c.lineWidth = 10; c.lineCap = "round";
      S.drawOn(c, S.wobble(S.scribbleEllipse(cx, face, 190, 230, 1.12, 5), seed / 12, 2, 9), S.prog(t, pa.t0, pa.t0 + 0.5)); c.restore();
      paperLabel(c, S, pa.title.toLowerCase() + "!", S.W / 2, S.H * 0.15, { rot: -0.03, k: S.E.backS(S.prog(t, pa.t0 + 0.3, pa.t0 + 0.55)), seed: 71, font: '58px "Permanent Marker"', tape: true });
    }
  },
  caption(c, S, ch, ws) {
    const s = ws.filter((w) => w.a > 0).map((w) => w.disp.toLowerCase()).join(" "); if (!s) return;
    paperLabel(c, S, s, S.W / 2, S.H * 0.8, { rot: (S.hash(ch.i * 3.1) - 0.5) * 0.09, seed: ch.i * 17 + 3, font: '62px "Permanent Marker"', h: 100 });
  },
  overlay(c, S) {
    // torn white frame
    const seed = Math.floor(S.t * 12) % 3;
    c.save(); c.fillStyle = "#FBF7EE"; c.beginPath(); c.rect(0, 0, S.W, S.H); torn(c, 34, 34, S.W - 68, S.H - 68, 200 + seed, 16, true); c.fill("evenodd"); c.restore();
  },
  trans: {
    dur: 0.34,
    draw(c, S, cn) {
      const k = (cn.k + 1) / 2, y = S.lerp(S.H * 1.05, -S.H * 1.1, S.E.io2(k));
      c.save(); c.shadowColor = "rgba(40,20,0,.4)"; c.shadowBlur = 30; c.fillStyle = "#EFE4CF"; torn(c, -40, y, S.W + 80, S.H * 1.05, 300 + cn.i * 7, 60); c.fill(); c.restore();
    },
  },
  cues(S) { const out = [...cutCues(S, "paper", -8, -0.12)]; S.beats.forEach((b) => out.push(cue(b.t0, "snap", -12))); const l = S.beat("list"); if (l) itemTimes(S, l).forEach((it) => out.push(cue(it.t0, "pop", -10))); return out; },
  music: { kind: "pluck", bpm: 96, gain: -23 },
};

/* =====================================================================
   10. CLEAN STUDIO: minimal premium
   ===================================================================== */
ST["clean-studio"] = {
  name: "Clean Studio", fam: "minimal", accent: "#FFFFFF",
  desc: "Quiet, expensive and modern: a bright neutral grade, smooth zoom cuts, frosted-glass cards that spring in (a location chip, settings-style toggles that switch off, a three-step pipeline) and sentence-case captions with a white pill that glides from word to word.",
  use: "Product, SaaS, AI tools, finance, coaching and any brand that wants to look calm, clear and premium.",
  recipe: {
    grade: "Bright neutral: +6% exposure, a hint of contrast, natural colour, no grain.",
    camera: "A smooth eased 4% push across each segment; every cut starts 6% in and settles (zoom cut) with a 3-frame soft blur.",
    cuts: "Zoom cuts: scale + blur settle hides every jump.",
    captions: "Inter SemiBold sentence case; a white pill slides under the word being spoken.",
    type: "Inter throughout: chip labels, card rows, pipeline nodes.",
    motion: "Frosted-glass cards with real background blur, spring entrances, toggles switching off, a pipeline with a travelling dot and checkmark.",
    sound: "Soft click on every card, toggle sound on each row, a light swish on the zoom cuts, a success chime, a minimal 96 bpm bed.",
  },
  fonts: ["Inter SemiBold", "Inter Bold"],
  cap: { max: 4, maxChars: 24 },
  filter(S) { const d = S.sinceCut(S.t); return d < 0.1 && S.seg > 0 ? `blur(${(1 - d / 0.1) * 5}px) brightness(1.06) contrast(1.03)` : "brightness(1.06) contrast(1.03) saturate(1.04)"; },
  camera(S) { const sg = S.segs[S.seg], d = S.sinceCut(S.t); return { s: 1.0 + 0.04 * S.E.io2(S.prog(d, 0, sg.out1 - sg.out0)) + (S.seg > 0 ? 0.06 * (1 - S.E.out3(S.prog(d, 0, 0.35))) : 0) }; },
  post(c, S) { S.wash(c, "soft-light", [[0, "rgba(255,255,255,.35)"], [1, "rgba(255,255,255,0)"]], 0.7); },
  card(c, S, x, y, w, h, k, fn) {
    if (k <= 0) return; const sc = S.lerp(0.86, 1, S.E.backS(Math.min(1, k)));
    c.save(); c.globalAlpha = Math.min(1, k * 1.5); c.translate(x + w / 2, y + h / 2); c.scale(sc, sc); c.translate(-x - w / 2, -y - h / 2);
    c.save(); c.shadowColor = "rgba(0,0,0,.18)"; c.shadowBlur = 40; c.shadowOffsetY = 14; S.rr(c, x, y, w, h, 40); c.fillStyle = "rgba(255,255,255,.01)"; c.fill(); c.restore();
    S.glass(c, x, y, w, h, 40, "rgba(18,20,26,.42)", 6, "rgba(255,255,255,.28)");
    fn(); c.restore();
  },
  front(c, S) { c.save(); c.translate(S.W / 2, S.H * 0.09); c.scale(1.16, 1.16); c.translate(-S.W / 2, -S.H * 0.09); this.front0(c, S); c.restore(); },
  front0(c, S) {
    const t = S.t, F = (w, s) => `${w} ${s}px "Inter"`, ink = "#fff", sh = ["rgba(0,0,0,.25)", 10];
    const hk = S.beat("hook");
    if (hk) {
      const k = S.prog(t, hk.t0, hk.t0 + 0.35) - S.prog(t, hk.end - 0.25, hk.end) ;
      const w = 560, x = (S.W - w) / 2, y = S.H * 0.1;
      this.card(c, S, x, y, w, 150, k, () => { pinIcon(c, x + 70, y + 82, 62, "#fff", "rgba(80,80,80,.4)"); S.txt(c, hk.title, x + 125, y + 72, { font: F(700, 50), align: "left", fill: ink, shadow: sh }); S.txt(c, hk.meta, x + 125, y + 116, { font: F(500, 26), align: "left", fill: "rgba(255,255,255,.85)", shadow: sh }); });
    }
    const dv = S.beat("device");
    if (dv) {
      const k = S.prog(t, dv.t0, dv.t0 + 0.35) - S.prog(t, dv.end - 0.2, dv.end), w = 520, x = (S.W - w) / 2, y = S.H * 0.1;
      this.card(c, S, x, y, w, 130, k, () => { c.save(); c.strokeStyle = "#fff"; c.lineWidth = 5; S.rr(c, x + 44, y + 34, 46, 64, 10); c.stroke(); c.beginPath(); c.arc(x + 67, y + 85, 4, 0, 7); c.fillStyle = "#fff"; c.fill(); c.restore(); S.txt(c, dv.title, x + 120, y + 82, { font: F(700, 46), align: "left", fill: ink, shadow: sh }); });
    }
    const li = S.beat("list");
    if (li) {
      const its = itemTimes(S, li), k = S.prog(t, li.t0, li.t0 + 0.35) - S.prog(t, li.end - 0.2, li.end), w = 640, x = (S.W - w) / 2, y = S.H * 0.09, rh = 120;
      this.card(c, S, x, y, w, 40 + rh * its.length, k, () => its.forEach((it, j) => {
        const yy = y + 20 + j * rh, a = S.prog(t, it.t0 - 0.1, it.t0 + 0.15), off = S.E.io3(S.prog(t, it.t0 + 0.05, it.t0 + 0.35));
        if (j) { c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(x + 40, yy, w - 80, 2); }
        S.txt(c, it.text.split(" ").slice(1).join(" ").replace(/^./, (m) => m.toUpperCase()), x + 50, yy + 74, { font: F(700, 48), align: "left", fill: ink, alpha: S.lerp(0.4, 1, a), shadow: sh });
        const tx = x + w - 170, ty = yy + 36; S.rr(c, tx, ty, 116, 64, 32); c.fillStyle = `rgba(${Math.round(S.lerp(52, 120, off))},${Math.round(S.lerp(199, 120, off))},${Math.round(S.lerp(89, 128, off))},.95)`; c.fill();
        c.beginPath(); c.arc(tx + S.lerp(84, 32, off), ty + 32, 26, 0, 7); c.fillStyle = "#fff"; c.fill();
      }));
    }
    const ho = S.beat("handoff"), pa = S.beat("payoff");
    if (ho) {
      const end = pa ? pa.t0 : ho.end, k = S.prog(t, ho.t0, ho.t0 + 0.35) - S.prog(t, end - 0.15, end), w = 860, x = (S.W - w) / 2, y = S.H * 0.09, h = 220;
      const nodes = [ho.a, ho.b, "Edited"], tb = wordT(S, ho, ho.b), tp = [wordT(S, ho, "raw"), tb, tb + 0.5];
      this.card(c, S, x, y, w, h, k, () => {
        const xs = [x + 140, x + w / 2, x + w - 140], cy = y + 80;
        const lk = S.prog(t, tp[0], tp[2]); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(xs[0], cy - 2, xs[2] - xs[0], 4); c.fillStyle = "#fff"; c.fillRect(xs[0], cy - 2, (xs[2] - xs[0]) * lk, 4);
        nodes.forEach((n, j) => { const a = S.prog(t, tp[j], tp[j] + 0.2); c.beginPath(); c.arc(xs[j], cy, 34, 0, 7); c.fillStyle = a > 0 ? "#fff" : "rgba(255,255,255,.3)"; c.fill();
          if (j === 2 && a > 0) checkIcon(c, xs[j], cy, 34, "#34c759", S.E.backS(a)); else if (a > 0) { c.fillStyle = "#222"; c.beginPath(); c.arc(xs[j], cy, 10, 0, 7); c.fill(); }
          S.txt(c, n, xs[j], cy + 96, { font: F(600, 38), fill: ink, alpha: S.lerp(0.45, 1, a), shadow: sh }); });
        if (lk > 0 && lk < 1) { c.beginPath(); c.arc(S.lerp(xs[0], xs[2], lk), cy, 12, 0, 7); c.fillStyle = "#fff"; c.shadowColor = "#fff"; c.shadowBlur = 20; c.fill(); }
      });
    }
    if (pa) { const k = S.prog(t, pa.t0, pa.t0 + 0.4), w = 820, x = (S.W - w) / 2, y = S.H * 0.1; this.card(c, S, x, y, w, 140, k, () => S.txt(c, pa.title + ".", S.W / 2, y + 88, { font: F(700, 52), fill: ink, shadow: sh })); }
  },
  caption(c, S, ch, ws) {
    const fn = () => '600 54px "Inter"';
    const L = S.layout(c, ws, fn, 900, 76, 0, 6);
    c.save(); c.translate(S.W / 2, S.H * 0.82);
    // the pill glides between spoken words
    const idx = L.findIndex((it) => it.w.on), cur = idx >= 0 ? idx : L.findIndex((it) => it.w.done && !L.some((o) => o.w.on)) ;
    if (idx >= 0) {
      const it = L[idx], prev = idx > 0 ? L[idx - 1] : it, k = S.E.out3(S.prog(S.t, it.w.t0 - 0.04, it.w.t0 + 0.08));
      const x = S.lerp(prev.x, it.x, k), w = S.lerp(prev.width, it.width, k), y = S.lerp(prev.y, it.y, k);
      c.save(); c.shadowColor = "rgba(0,0,0,.2)"; c.shadowBlur = 16; S.rr(c, x - w / 2 - 18, y - 40, w + 36, 76, 38); c.fillStyle = "#fff"; c.fill(); c.restore();
    }
    for (const it of L) { const on = it.w.on; S.txt(c, it.w.disp, it.x, it.y, { font: fn(), fill: on ? "#111" : "#fff", base: "middle", shadow: on ? null : ["rgba(0,0,0,.45)", 12, 0, 2] }); }
    c.restore();
  },
  cues(S) { const out = [...cutCues(S, "swish", -18, -0.05)]; S.beats.forEach((b) => out.push(cue(b.t0, "click", -10))); const l = S.beat("list"); if (l) itemTimes(S, l).forEach((it) => out.push(cue(it.t0 + 0.1, "toggle", -10))); const ho = S.beat("handoff"); if (ho) out.push(cue(wordT(S, ho, ho.b) + 0.5, "success", -12)); return out; },
  music: { kind: "minimal", bpm: 96, gain: -25 },
};

/* =====================================================================
   11. NEON NOIR: day-for-night city glow
   ===================================================================== */
function neon(c, S, s, x, y, f, col, k = 1, core = "#fff") {
  if (k <= 0) return;
  c.save(); c.globalAlpha = k; c.font = f; c.textAlign = "center"; c.lineJoin = "round";
  c.shadowColor = col; c.shadowBlur = 60; c.strokeStyle = col; c.lineWidth = 10; c.strokeText(s, x, y);
  c.shadowBlur = 24; c.lineWidth = 6; c.strokeText(s, x, y);
  c.shadowBlur = 8; c.strokeStyle = core; c.lineWidth = 2.5; c.strokeText(s, x, y); c.restore();
}
ST["neon-noir"] = {
  name: "Neon Noir", fam: "night", accent: "#FF2E9A",
  desc: "Turns daylight into a neon night: a day-for-night grade drops the sky into deep blue, the AI cut-out lifts you out with a cyan and magenta rim light, glowing neon signs flicker on behind your head, light streaks sweep each cut and the captions glow.",
  use: "Nightlife, music, fashion, gaming, events and city reels, or to make any daytime clip look like a night shoot.",
  recipe: {
    grade: "Day-for-night: 38% darker, +25% contrast, blue-violet multiply over the scene, magenta glow from below, bloom; you are re-lit through the cut-out.",
    camera: "Slow 3% float and push, steady.",
    cuts: "Anamorphic light streaks (cyan and magenta) sweep across every jump cut.",
    captions: "Montserrat Black caps with a cyan glow; key words glow magenta.",
    type: "Neon tube signs behind the head: Satisfy script for the place, Monoton for the beat words, with flicker-on.",
    motion: "Cyan / magenta rim light from the cut-out, neon flicker, bloom, streak flares.",
    sound: "Electric buzz as each sign flickers on, long whoosh on each streak, a 100 bpm synthwave bed.",
  },
  fonts: ["Satisfy", "Monoton", "Montserrat Black"],
  needsCut: true,
  cap: { max: 3, maxChars: 18, upper: true },
  filter: "brightness(0.62) contrast(1.25) saturate(1.2) hue-rotate(-10deg)",
  camera(S) { return { s: 1.03 + 0.02 * S.t / S.dur, x: S.fbm(S.t * 0.3, 2) * 6 }; },
  signs(S) {
    const out = [];
    for (const b of S.beats) {
      if (b.type === "hook") out.push({ s: b.title, f: (z) => `${z}px "Satisfy"`, col: "#FF2E9A", t0: b.t0, t1: b.end, max: 190 });
      else if (b.type === "list") itemTimes(S, b).forEach((it, j, arr) => out.push({ s: it.text.toUpperCase(), f: (z) => `${z}px "Monoton"`, col: "#2EE6FF", t0: it.t0, t1: j + 1 < arr.length ? arr[j + 1].t0 : b.end, max: 120 }));
      else if (b.type === "payoff") out.push({ s: b.title.toLowerCase(), f: (z) => `${z}px "Satisfy"`, col: "#FF2E9A", t0: b.t0, t1: b.end + 1, max: 160 });
      else out.push({ s: (b.word || b.title).toUpperCase(), f: (z) => `${z}px "Monoton"`, col: b.type === "handoff" ? "#FF2E9A" : "#2EE6FF", t0: b.t0, t1: b.end, max: 150 });
    }
    return out;
  },
  post0(c, S) {
    S.wash(c, "multiply", [[0, "rgba(40,30,120,1)"], [0.5, "rgba(70,50,150,1)"], [1, "rgba(120,70,160,1)"]], 0.62);
    S.wash(c, "screen", [[0.55, "rgba(255,40,150,0)"], [1, "rgba(255,40,150,.35)"]], 1);
  },
  behind(c, S) {
    this.post0(c, S);
    const t = S.t, sg = this.signs(S).find((x) => t >= x.t0 && t < x.t1);
    if (sg) {
      const size = Math.min(sg.max, S.fit(c, sg.s, sg.f, S.W * 0.86)), y = S.toScreen(0.5, S.head.top + 0.012)[1];
      const d = t - sg.t0, flick = d < 0.45 ? (S.hash(Math.floor(t * 30) * 1.3) > 0.45 ? 1 : 0.15) : 1;
      neon(c, S, sg.s, S.W / 2, y, sg.f(size), sg.col, flick * (1 - S.prog(t, sg.t1 - 0.1, sg.t1)));
    }
    // rim light from the matte
    const rim = (col, dx) => { const sil = S.silhouette(S.st, { ...S.cam, x: (S.cam.x || 0) + dx }, col, 0); c.save(); c.globalCompositeOperation = "screen"; c.filter = "blur(6px)"; c.drawImage(sil, 0, 0); c.restore(); };
    rim("#2EE6FF", -10); rim("#FF2E9A", 10);
    c.drawImage(S.person(S.st, S.cam, "brightness(0.82) contrast(1.15) saturate(1.1)"), 0, 0);
    return false;
  },
  post(c, S) { S.bloom(c, 0.5, 8, "brightness(1.2) contrast(2.2)"); S.vignette(c, 0.6, 0.28, 0.85, "10,0,30"); S.grain(c, S.t, 0.05); },
  caption(c, S, ch, ws) {
    const fn = () => '900 80px "Montserrat"';
    const L = S.layout(c, ws, fn, 900, 96, 0, 18);
    c.save(); c.translate(S.W / 2, S.H * 0.765);
    for (const it of L) { const w = it.w; if (w.a <= 0) continue; const col = w.emph ? "#FF2E9A" : "#2EE6FF";
      S.txt(c, w.disp, it.x, it.y, { font: fn(), fill: "#fff", alpha: S.E.out2(w.a), base: "middle", shadow: [col, w.on ? 34 : 18] }); }
    c.restore();
  },
  trans: {
    dur: 0.4,
    draw(c, S, cn) {
      const k = (cn.k + 1) / 2, a = Math.sin(k * Math.PI), x = S.lerp(-S.W, S.W * 2, S.E.io2(k));
      c.save(); c.globalCompositeOperation = "screen";
      [[S.H * 0.3, "46,230,255", 1], [S.H * 0.55, "255,46,154", -0.7], [S.H * 0.72, "190,120,255", 0.5]].forEach(([y, col, d]) => {
        const xx = S.W / 2 + (x - S.W / 2) * d, g = c.createRadialGradient(xx, y, 0, xx, y, S.W * 0.9); g.addColorStop(0, `rgba(${col},${0.9 * a})`); g.addColorStop(1, `rgba(${col},0)`);
        c.save(); c.translate(xx, y); c.scale(1, 0.05); c.translate(-xx, -y); c.fillStyle = g; c.fillRect(-S.W, y - S.W, S.W * 3, S.W * 2); c.restore();
      });
      S.fill(c, "screen", "rgb(120,60,200)", 0.25 * a);
      c.restore();
    },
  },
  cues(S) { return [...this.signs(S).map((x) => cue(x.t0, "buzz", -16)), ...cutCues(S, "whoosh-long", -16, -0.25)]; },
  music: { kind: "synthwave", bpm: 100, gain: -22 },
};

/* =====================================================================
   12. COMIC PANEL: pop-art comic book
   ===================================================================== */
ST["comic-panel"] = {
  name: "Comic Panel", fam: "playful", accent: "#FFD400",
  desc: "Your clip printed as a comic book: punchy pop-art colour with halftone dots, a thick ink panel border, narration boxes, a speech bubble that points at your mouth, star-burst sound words and diagonal split-panel transitions.",
  use: "Comedy, storytelling, reactions, kids, gaming and any 'and then this happened' reel.",
  recipe: {
    grade: "Pop print: +35% contrast, +50% saturation, halftone dot screen in the shadows, ink-black vignette edge.",
    camera: "Panel framing at 104%, a snap zoom of 10% on every burst.",
    cuts: "Diagonal split-panel: the frame breaks along a white gutter and the next panel takes over.",
    captions: "Speech bubble in Bangers with a tail that tracks your mouth (head tracking).",
    type: "Bangers lettering throughout: yellow narration boxes, red/yellow star-burst sound words.",
    motion: "Halftone screen, ink border, bursts that spin in, a tracked bubble tail, panel gutters.",
    sound: "Boing on bursts, pop on each new bubble, impact on the narration box, paper swish on panel breaks, a bouncy 110 bpm bed.",
  },
  fonts: ["Bangers"],
  cap: { max: 4, maxChars: 22, upper: true },
  filter: "contrast(1.35) saturate(1.5) brightness(1.05)",
  init() {
    const c = document.createElement("canvas"); c.width = 24; c.height = 24; const x = c.getContext("2d");
    x.fillStyle = "#000"; x.beginPath(); x.arc(6, 6, 4.2, 0, 7); x.arc(18, 18, 4.2, 0, 7); x.fill(); this.dots = c;
  },
  bursts(S) {
    const out = [];
    for (const b of S.beats) {
      if (b.type === "device") out.push({ s: "CLICK!", t0: b.t0, t1: b.end, x: 0.73, y: 0.6, col: "#FFD400" });
      if (b.type === "list") itemTimes(S, b).forEach((it, j, arr) => out.push({ s: it.text.toUpperCase() + "!", t0: it.t0, t1: j + 1 < arr.length ? arr[j + 1].t0 + 0.6 : b.end, x: j ? 0.66 : 0.34, y: j ? 0.64 : 0.56, col: j ? "#FFD400" : "#FF3B3B" }));
      if (b.type === "handoff") out.push({ s: "WHOOSH!", t0: wordT(S, b, b.b), t1: b.end, x: 0.7, y: 0.6, col: "#3BB2FF" });
    }
    return out;
  },
  camera(S) { const bump = this.bursts(S).reduce((m, b) => { const d = S.t - b.t0; return d >= 0 && d < 0.3 ? Math.max(m, 0.1 * (1 - S.E.out3(d / 0.3))) : m; }, 0); return { s: 1.04 + bump }; },
  plate(c, S) {
    const cn = S.cutNear(S.t, this.trans.dur);
    if (!cn) return S.drawPlate(c, S.st, S.cam, S.filt);
    const k = S.E.io3((cn.k + 1) / 2), a = S.srcT(cn.i - 1, S.t), b = S.srcT(cn.i, S.t);
    const gx = S.lerp(S.W * 1.6, -S.W * 0.6, k), sk = S.W * 0.5;
    S.drawPlate(c, a, S.cam, S.filt);
    c.save(); c.beginPath(); c.moveTo(gx, 0); c.lineTo(S.W * 2, 0); c.lineTo(S.W * 2, S.H); c.lineTo(gx - sk, S.H); c.closePath(); c.clip(); S.drawPlate(c, b, { s: S.cam.s * 1.06 }, S.filt); c.restore();
    c.save(); c.strokeStyle = "#111"; c.lineWidth = 40; c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx - sk, S.H); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 22; c.stroke(); c.restore();
  },
  post(c, S) {
    c.save(); c.globalCompositeOperation = "multiply"; c.globalAlpha = 0.22; c.fillStyle = c.createPattern(this.dots, "repeat"); c.fillRect(0, 0, S.W, S.H); c.restore();
    S.wash(c, "multiply", [[0, "rgba(255,240,200,1)"], [1, "rgba(255,230,210,1)"]], 0.25);
  },
  front(c, S) {
    const t = S.t, box = (s, x, y, k) => { if (k <= 0) return; const f = '58px "Bangers"', w = S.measure(c, s, f, 2) + 50; c.save(); c.translate(x, y); c.rotate(-0.02); c.globalAlpha = Math.min(1, k * 2);
      c.fillStyle = "#FFE45C"; c.strokeStyle = "#111"; c.lineWidth = 7; c.fillRect(0, 0, w, 92); c.strokeRect(0, 0, w, 92); S.txt(c, s, 25, 66, { font: f, align: "left", fill: "#111", ls: 2 }); c.restore(); };
    const hk = S.beat("hook"); if (hk && t < hk.end) box(`MEANWHILE, IN ${hk.title.toUpperCase()}...`, 70, 80, S.prog(t, hk.t0, hk.t0 + 0.2));
    const pa = S.beat("payoff"); if (pa && t >= pa.t0) box("AND THAT'S THE WHOLE EDIT.", 70, 80, S.prog(t, pa.t0 + 0.4, pa.t0 + 0.6));
    for (const b of this.bursts(S)) {
      const k = S.prog(t, b.t0, b.t0 + 0.18), out = 1 - S.prog(t, b.t1 - 0.1, b.t1); if (k <= 0 || out <= 0) continue;
      const x = b.x * S.W, y = b.y * S.H, sc = S.E.backS(k), rot = (1 - S.E.out3(k)) * -0.8 + (b.x > 0.5 ? 0.08 : -0.08);
      c.save(); c.globalAlpha = out; c.translate(x, y); c.rotate(rot); c.scale(sc, sc);
      S.star(c, 0, 0, 150, 245, 14, 0.1); c.fillStyle = b.col; c.fill(); c.lineWidth = 8; c.strokeStyle = "#111"; c.stroke();
      S.star(c, 0, 0, 110, 180, 14, 0.32); c.fillStyle = "#fff"; c.fill();
      const f = (z) => `${z}px "Bangers"`, size = Math.min(96, S.fit(c, b.s, f, 300, 0.02));
      S.txt(c, b.s, 0, size * 0.36, { font: f(size), fill: b.col === "#FFD400" ? "#FF3B3B" : b.col, stroke: "#111", sw: 9, ls: 2, shadowBoth: false });
      c.restore();
    }
  },
  caption(c, S, ch, ws) {
    const fn = () => '62px "Bangers"';
    const L = S.layout(c, ws, fn, 560, 70, 2, 6);
    const lines = Math.max(...L.map((o) => o.line)) + 1, w = Math.max(...L.map((o) => Math.abs(o.x) + o.width / 2)) * 2 + 110, h = lines * 70 + 70;
    const bx = S.W * 0.66, by = S.H * 0.22, k = S.E.backS(S.prog(S.t, ch.t0, ch.t0 + 0.14));
    const [mx, my] = S.toScreen(S.head.cx + 0.02, S.head.face + 0.035);
    c.save(); c.translate(bx, by); c.scale(k, k);
    c.lineWidth = 8; c.strokeStyle = "#111"; c.fillStyle = "#fff";
    c.beginPath(); c.moveTo(-50, h / 2 - 20); c.lineTo((mx - bx) * 0.75 / k, (my - by) * 0.75 / k); c.lineTo(20, h / 2 - 10); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-42, h / 2 - 26); c.lineTo(14, h / 2 - 18); c.lineWidth = 14; c.strokeStyle = "#fff"; c.stroke();
    for (const it of L) { const wd = it.w; if (wd.a <= 0) continue; S.txt(c, wd.disp, it.x, it.y, { font: fn(), fill: wd.emph ? "#E8262C" : "#111", base: "middle", ls: 2 }); }
    c.restore();
  },
  overlay(c, S) { c.save(); c.strokeStyle = "#111"; c.lineWidth = 28; c.strokeRect(14, 14, S.W - 28, S.H - 28); c.strokeStyle = "#fff"; c.lineWidth = 10; c.strokeRect(5, 5, S.W - 10, S.H - 10); c.restore(); },
  trans: { dur: 0.42 },
  cues(S) { const out = [...this.bursts(S).map((b) => cue(b.t0, "boing", -12)), ...chunkCues(S, "pop", -15), ...cutCues(S, "swipe", -12, -0.15)]; const h = S.beat("hook"); if (h) out.push(cue(h.t0, "impact", -12)); return out; },
  music: { kind: "bouncy", bpm: 110, gain: -23 },
};
