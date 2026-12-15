"use strict";
/* =====================================================================
   3. GOLDEN HOUR DIARY: warm travel-vlog journal
   ===================================================================== */
ST["golden-diary"] = {
  name: "Golden Hour Diary", fam: "travel", accent: "#FFB46B",
  desc: "A warm travel-journal edit: golden grade with halation and grain, the place name written on in script with a dotted route and coordinates, handwritten notes and strike-throughs, light leaks on every cut and a disposable-camera date stamp.",
  use: "Travel vlogs, day-in-my-life, cafes, walks and slow storytelling where the mood matters more than speed.",
  recipe: {
    grade: "Golden hour: warm soft-light wash, 12% sepia, lifted highlights with halation bloom, fine grain, warm vignette.",
    camera: "One slow continuous push-in over the whole reel with a gentle handheld float.",
    cuts: "Every jump cut hides under an orange-pink light leak that sweeps across the frame.",
    captions: "Sentence case in Instrument Serif Italic, cream, each word fading up as it is spoken.",
    type: "Satisfy script place name drawn on left to right, Space Mono coordinates, Caveat handwritten notes.",
    motion: "Dotted route line with a pin, scribbled strike-throughs over 'editor' and 'timeline', hand-drawn arrows, orange LED date stamp.",
    sound: "Soft swish on every leak, paper rustle on each note, a sparkle on the title, an 84 bpm lo-fi bed.",
  },
  fonts: ["Satisfy", "Instrument Serif Italic", "Caveat", "Space Mono", "VT323"],
  cap: { max: 5, maxChars: 28, punct: false },
  filter: "contrast(1.12) saturate(1.22) sepia(0.16) brightness(1.0)",
  camera(S) { return { s: 1.02 + 0.07 * (S.t / S.dur), x: S.fbm(S.t * 0.35, 2) * 10, y: S.fbm(S.t * 0.3, 5) * 8, r: S.fbm(S.t * 0.25, 9) * 0.003 }; },
  post(c, S) {
    S.wash(c, "soft-light", [[0, "rgba(255,160,70,.9)"], [0.6, "rgba(255,130,60,.5)"], [1, "rgba(60,40,90,.45)"]], 1);
    S.wash(c, "multiply", [[0, "rgba(255,236,210,1)"], [1, "rgba(235,205,180,1)"]], 0.35);
    S.bloom(c, 0.16, 6, "brightness(1) contrast(2.2)");
    S.vignette(c, 0.42, 0.3, 0.9, "60,30,10");
    S.grain(c, S.t, 0.075);
  },
  caption(c, S, ch, ws) {
    const fn = () => 'italic 74px "Instrument Serif"';
    const L = S.layout(c, ws, fn, 880, 84, 0, 4);
    c.save(); c.translate(S.W / 2, S.H * 0.81);
    for (const it of L) { const w = it.w, k = S.E.out3(w.a); if (k <= 0) continue; S.txt(c, w.disp, it.x, it.y + (1 - k) * 14, { font: fn(), fill: "#FFF4E2", alpha: k, shadow: ["rgba(60,25,0,.55)", 16, 0, 3], base: "middle" }); }
    c.restore();
  },
  front(c, S) {
    const t = S.t;
    const hk = S.beat("hook");
    if (hk) {
      const out = 1 - S.prog(t, hk.end - 0.25, hk.end), k = S.prog(t, hk.t0, hk.t0 + 1.1);
      if (out > 0 && k > 0) {
        c.save(); c.globalAlpha = out; c.translate(S.W / 2, S.H * 0.15); c.rotate(-0.06);
        const f = '150px "Satisfy"', w = S.measure(c, hk.title, f);
        S.txt(c, (hk.kicker || "").toUpperCase(), -w / 2 + 10, -118, { font: '700 30px "Space Mono"', align: "left", fill: "#FFF4E2", ls: 8, alpha: S.prog(t, hk.t0, hk.t0 + 0.3), shadow: ["rgba(60,25,0,.5)", 10] });
        c.save(); c.beginPath(); c.rect(-w / 2 - 20, -170, (w + 60) * S.E.io2(k), 260); c.clip();
        S.txt(c, hk.title, 0, 0, { font: f, fill: "#FFF4E2", shadow: ["rgba(90,40,0,.5)", 20, 0, 4] }); c.restore();
        // dotted route to a pin
        const kp = S.prog(t, hk.t0 + 0.7, hk.t0 + 1.4);
        c.setLineDash([2, 18]); c.lineCap = "round"; c.strokeStyle = "#FFF4E2"; c.lineWidth = 7;
        S.drawOn(c, [[-w / 2 + 30, 50], [-120, 95], [80, 70], [w / 2 - 70, 110]], kp); c.setLineDash([]);
        if (kp >= 1) pinIcon(c, w / 2 - 70, 70, 70 * S.E.backS(S.prog(t, hk.t0 + 1.4, hk.t0 + 1.65)), "#FF7A45", "#FFF4E2");
        S.txt(c, hk.meta || "", 0, 175, { font: '700 28px "Space Mono"', fill: "#FFF4E2", ls: 4, alpha: S.prog(t, hk.t0 + 1.2, hk.t0 + 1.5), shadow: ["rgba(60,25,0,.5)", 10] });
        c.restore();
      }
    }
    const dv = S.beat("device");
    if (dv) {
      const out = 1 - S.prog(t, dv.end - 0.2, dv.end), k = S.prog(t, dv.t0, dv.t0 + 0.5);
      if (out > 0 && k > 0) {
        c.save(); c.globalAlpha = out; c.translate(S.W * 0.29, S.H * 0.2); c.rotate(-0.08);
        c.save(); c.beginPath(); c.rect(-260, -80, 560 * S.E.out2(k), 160); c.clip();
        S.txt(c, dv.title.toLowerCase() + "!", 0, 0, { font: '600 86px "Caveat"', fill: "#FFF4E2", shadow: ["rgba(60,25,0,.55)", 14] }); c.restore();
        c.strokeStyle = "#FFF4E2"; c.lineWidth = 6; c.lineCap = "round";
        S.drawOn(c, S.wobble([[150, 40], [230, 120], [250, 230]], Math.floor(t * 8) / 8, 1.5), S.prog(t, dv.t0 + 0.3, dv.t0 + 0.7));
        const ka = S.prog(t, dv.t0 + 0.65, dv.t0 + 0.8); if (ka > 0) { c.beginPath(); c.moveTo(225, 200); c.lineTo(250, 235); c.lineTo(268, 196); c.stroke(); }
        c.restore();
      }
    }
    const li = S.beat("list");
    if (li) {
      const out = 1 - S.prog(t, li.end - 0.2, li.end);
      if (out > 0) itemTimes(S, li).forEach((it, j) => {
        const k = S.prog(t, it.t0, it.t0 + 0.35); if (k <= 0) return;
        const word = it.text.split(" ").slice(1).join(" ").toLowerCase(), f = '600 120px "Caveat"';
        c.save(); c.globalAlpha = out * k; c.translate(S.W * (j ? 0.62 : 0.36), S.H * (0.14 + j * 0.085)); c.rotate(j ? 0.05 : -0.05);
        S.txt(c, word, 0, 0, { font: f, fill: "#FFF4E2", shadow: ["rgba(60,25,0,.55)", 14] });
        const w = S.measure(c, word, f);
        c.strokeStyle = "#FF6A3D"; c.lineWidth = 11; c.lineCap = "round";
        const z = [], n = 7; for (let i = 0; i <= n; i++) z.push([-w / 2 - 10 + (w + 20) * (i / n), -28 + (i % 2 ? -10 : 10) + S.vnoise(i, j) * 6]);
        S.drawOn(c, z, S.prog(t, it.t0 + 0.3, it.t0 + 0.55));
        c.restore();
      });
    }
    const ho = S.beat("handoff");
    if (ho) {
      const out = 1 - S.prog(t, ho.end - 0.2, ho.end), ta = wordT(S, ho, "raw"), tb = wordT(S, ho, ho.b);
      if (out > 0) {
        c.save(); c.globalAlpha = out; c.translate(S.W / 2, S.H * 0.17); c.rotate(-0.03);
        S.txt(c, ho.a.toLowerCase(), -230, 0, { font: '600 104px "Caveat"', fill: "#FFF4E2", alpha: S.prog(t, ta, ta + 0.3), shadow: ["rgba(60,25,0,.55)", 14] });
        c.strokeStyle = "#FFF4E2"; c.lineWidth = 7; c.lineCap = "round";
        const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push([-60 + u * 150, -30 - Math.sin(u * Math.PI) * 50]); }
        const ka = S.prog(t, ta + 0.25, tb); S.drawOn(c, pts, ka);
        if (ka >= 1) { c.beginPath(); c.moveTo(62, -54); c.lineTo(92, -30); c.lineTo(58, -14); c.stroke(); }
        S.txt(c, ho.b, 250, 10, { font: 'italic 120px "Instrument Serif"', fill: "#FFF4E2", alpha: S.prog(t, tb, tb + 0.3), shadow: ["rgba(60,25,0,.7)", 18] });
        c.restore();
      }
    }
    const pa = S.beat("payoff");
    if (pa) {
      const k = S.prog(t, pa.t0, pa.t0 + 0.6);
      if (k > 0) {
        c.save(); c.translate(S.W / 2, S.H * 0.15);
        S.txt(c, pa.title.toLowerCase() + ".", 0, 0, { font: 'italic 96px "Instrument Serif"', fill: "#FFF4E2", alpha: S.E.out2(k), shadow: ["rgba(60,25,0,.55)", 16] });
        c.strokeStyle = "#FF7A45"; c.lineWidth = 7; c.lineCap = "round";
        const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([-380 + u * 760, 34 + Math.sin(u * Math.PI * 2.2) * 9]); }
        S.drawOn(c, pts, S.prog(t, pa.t0 + 0.35, pa.t0 + 0.95)); c.restore();
      }
    }
    // disposable-camera date stamp
    S.txt(c, "'26  12  15", S.W - 70, S.H - 150, { font: '64px "VT323"', align: "right", fill: "#FF9A3C", shadow: ["rgba(255,120,30,.9)", 16], ls: 2, alpha: 0.92 });
  },
  trans: {
    dur: 0.55,
    draw(c, S, cn) {
      const k = (cn.k + 1) / 2, a = Math.sin(k * Math.PI);
      const x = S.lerp(-0.4, 1.4, S.E.io2(k)) * S.W;
      c.save(); c.globalCompositeOperation = "screen";
      [[x, S.H * 0.35, S.H * 0.55, "255,140,60"], [x - S.W * 0.3, S.H * 0.7, S.H * 0.45, "255,80,110"], [x + S.W * 0.2, S.H * 0.1, S.H * 0.35, "255,210,140"]].forEach(([gx, gy, r, col]) => {
        const g = c.createRadialGradient(gx, gy, 0, gx, gy, r); g.addColorStop(0, `rgba(${col},${0.95 * a})`); g.addColorStop(0.5, `rgba(${col},${0.35 * a})`); g.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = g; c.fillRect(0, 0, S.W, S.H);
      });
      c.restore();
    },
  },
  cues(S) {
    const out = [...cutCues(S, "swish", -14, -0.2)];
    const h = S.beat("hook"); if (h) out.push(cue(h.t0 + 0.2, "sparkle", -12));
    ["device", "handoff", "payoff"].forEach((k) => { const b = S.beat(k); if (b) out.push(cue(b.t0, "paper", -12)); });
    const l = S.beat("list"); if (l) itemTimes(S, l).forEach((it) => out.push(cue(it.t0 + 0.3, "swish", -16)));
    return out;
  },
  music: { kind: "lofi", bpm: 84, gain: -23 },
};

/* =====================================================================
   4. FEATURE DOC: cinematic documentary
   ===================================================================== */
ST["feature-doc"] = {
  name: "Feature Doc", fam: "cinematic", accent: "#9FD3D6",
  desc: "A streaming-documentary treatment: scope bars slide in, a teal-and-amber grade separates you from the city, slow handheld drift, dissolves instead of jump cuts, chapter markers in the top bar, a lower-third location card and quiet cinema subtitles.",
  use: "Founder stories, travel films, brand documentaries and any voiceover that should feel considered and expensive.",
  recipe: {
    grade: "Teal and amber: desaturated, +14% contrast, teal soft-light over the scene with the AI cut-out warming skin back up; grain and a deep vignette.",
    camera: "Slow handheld drift (position, roll and breathing scale) at 106%.",
    cuts: "Every jump cut becomes a 0.35 s cross-dissolve; the reel fades to black under the end title.",
    captions: "Cinema subtitles: Inter Medium 42 px, full sentence, quiet shadow, just above the lower bar.",
    type: "Instrument Serif title card, tracked Inter caps chapter markers (01 to 05) in the top bar, a lower third with a growing rule.",
    motion: "Animated scope bars, chapter cross-fades, lower-third rule draw-on, end card.",
    sound: "Low impact under the title, long whoosh under each dissolve, a riser into the end card, a dark drone bed.",
  },
  fonts: ["Instrument Serif", "Inter Medium", "Inter SemiBold"],
  needsCut: true,
  cap: { max: 8, maxChars: 40, punct: true, hold: 0.4 },
  filter: "contrast(1.14) saturate(0.8) brightness(0.97)",
  camera(S) { return { s: 1.06 + S.fbm(S.t * 0.2, 3) * 0.006, x: S.fbm(S.t * 0.55, 1) * 12, y: S.fbm(S.t * 0.45, 4) * 9, r: S.fbm(S.t * 0.35, 8) * 0.005 }; },
  plate(c, S) {
    const cn = S.cutNear(S.t, this.trans.dur);
    if (cn) twoPlates(c, S, cn, (a, b, k) => { S.drawPlate(c, a, S.cam, S.filt); S.drawPlate(c, b, S.cam, S.filt, S.E.io2(k)); });
    else S.drawPlate(c, S.st, S.cam, S.filt);
  },
  post(c, S) {
    S.fill(c, "soft-light", "#0b5f70", 0.55);
    S.wash(c, "multiply", [[0, "rgba(160,200,210,1)"], [1, "rgba(255,255,255,1)"]], 0.25);
    // warm the subject back up through the cut-out
    const cn = S.cutNear(S.t, this.trans.dur);
    c.save(); c.globalAlpha = cn ? 0.5 * Math.abs(cn.k) : 0.5;
    c.drawImage(S.person(S.st, S.cam, "contrast(1.1) saturate(1.05) sepia(0.28) brightness(1.02)"), 0, 0); c.restore();
    S.vignette(c, 0.55, 0.3, 0.85);
    S.grain(c, S.t, 0.07);
  },
  caption(c, S, ch, ws) {
    const k = Math.min(S.prog(S.t, ch.t0, ch.t0 + 0.12), 1 - S.prog(S.t, ch.t1 - 0.1, ch.t1));
    S.txt(c, ws.map((w) => w.disp).join(" "), S.W / 2, S.H - this.bar(S) - 70, { font: '500 42px "Inter"', fill: "#F4F1EA", alpha: k, shadow: ["rgba(0,0,0,.8)", 10, 0, 2] });
  },
  bar(S) { return 240 * S.E.io3(S.prog(S.t, 0, 0.7)); },
  overlay(c, S) {
    const t = S.t, b = this.bar(S);
    c.fillStyle = "#050505"; c.fillRect(0, 0, S.W, b); c.fillRect(0, S.H - b, S.W, b);
    // chapter markers in the top bar
    const marks = S.beats.map((x, i) => ({ t0: x.t0, t1: x.end, s: `${String(i + 1).padStart(2, "0")}  —  ${(x.title || (x.items || []).join(", ") || x.a + " to " + x.b).toUpperCase()}` }));
    for (const m of marks) { const a = S.env(t, m.t0, m.t1, 0.3, 0.25); if (a > 0) S.txt(c, m.s, S.W / 2, b - 92, { font: '600 26px "Inter"', fill: "#CFC9BD", ls: 9, alpha: a * S.prog(t, 0.4, 0.8) }); }
    // title card
    const tc = S.env(t, 0.0, 1.9, 0.35, 0.5);
    if (tc > 0) { S.txt(c, S.plan.title, S.W / 2, S.H * 0.25, { font: '112px "Instrument Serif"', fill: "#F4F1EA", alpha: tc, shadow: ["rgba(0,0,0,.5)", 30] }); S.txt(c, "A FILM SHOT ON A PHONE", S.W / 2, S.H * 0.25 + 70, { font: '600 24px "Inter"', fill: "#F4F1EA", ls: 12, alpha: tc * 0.8 }); }
    // lower third on the hook
    const hk = S.beat("hook");
    if (hk) {
      const a = S.env(t, hk.t0 + 1.4, hk.end + 0.6, 0.4, 0.35);
      if (a > 0) {
        const x = 90, y = S.H * 0.6, lw = 300 * S.E.out3(S.prog(t, hk.t0 + 1.4, hk.t0 + 2));
        c.save(); c.globalAlpha = a; c.fillStyle = "#9FD3D6"; c.fillRect(x, y, lw, 3);
        S.txt(c, hk.title.toUpperCase(), x, y - 26, { font: '600 40px "Inter"', align: "left", fill: "#F4F1EA", ls: 10, shadow: ["rgba(0,0,0,.6)", 12] });
        S.txt(c, hk.meta || "", x, y + 50, { font: '500 26px "Inter"', align: "left", fill: "#F4F1EA", alpha: 0.75, ls: 3, shadow: ["rgba(0,0,0,.6)", 12] }); c.restore();
      }
    }
    // the two 'no' lines, big serif in the sky
    const li = S.beat("list");
    if (li) itemTimes(S, li).forEach((it, j) => { const a = S.env(t, it.t0, li.end, 0.35, 0.3); if (a > 0) S.txt(c, it.text + ".", 90, S.H * 0.2 + j * 120, { font: 'italic 104px "Instrument Serif"', align: "left", fill: "#F4F1EA", alpha: a, shadow: ["rgba(0,0,0,.45)", 24] }); });
    // end card
    const pa = S.beat("payoff");
    if (pa) {
      const f = S.prog(t, S.dur - 0.25, S.dur + 0.35); if (f > 0) S.fill(c, "source-over", "#000", S.E.io2(f));
      const a = S.env(t, pa.t0 + 0.2, S.dur + 1, 0.5, 0.01);
      if (a > 0) S.txt(c, pa.title + ".", S.W / 2, S.H * 0.25, { font: 'italic 92px "Instrument Serif"', fill: "#F4F1EA", alpha: a, shadow: ["rgba(0,0,0,.5)", 30] });
    }
  },
  trans: { dur: 0.36 },
  cues(S) { return [cue(0.05, "impact", -10), ...cutCues(S, "whoosh-long", -18, -0.25), cue(S.dur - 1.4, "riser", -16)]; },
  music: { kind: "drone", bpm: 70, gain: -28 },
};

/* =====================================================================
   5. TAPE DECK: camcorder VHS
   ===================================================================== */
ST["tape-deck"] = {
  name: "Tape Deck", fam: "retro", accent: "#4D6BFF",
  desc: "Your clip as a found camcorder tape: soft low-res picture, colour bleed, scanlines, a rolling tracking band, PLAY and REC on-screen text, a running counter and date, tracking-error glitches on every cut and chunky VT323 captions that type on.",
  use: "Nostalgia, behind-the-scenes, throwbacks, music and anything that should feel personal and unpolished on purpose.",
  recipe: {
    grade: "Camcorder: +35% saturation, warm hue shift, soft 40%-res picture scaled back up, 5 px chroma split, heavy grain, vignette.",
    camera: "Locked off, with a 2-frame vertical roll on every tracking glitch.",
    cuts: "Each jump cut is a tracking error: torn horizontal slices, a noise band and a chroma spike.",
    captions: "VT323 caps, white with a blue drop shadow, letters typing on in time with each word.",
    type: "On-screen camcorder text: PLAY ▶, SP, REC ●, a running counter and the date; menu items with a ▶ cursor for the two 'no' lines.",
    motion: "Scanlines, rolling tracking band, blinking REC, menu cursor, fast-forward chevrons for the hand-off.",
    sound: "Glitch hit on every cut, a click on each on-screen text change, record stop at the end, a wobbly tape lo-fi bed.",
  },
  fonts: ["VT323"],
  cap: { max: 3, maxChars: 16, upper: true },
  filter: "contrast(1.1) saturate(1.35) brightness(1.05) hue-rotate(-6deg)",
  init() {
    this.lo = document.createElement("canvas"); this.lo.width = 432; this.lo.height = 768;
    this.scan = document.createElement("canvas"); this.scan.width = 1080; this.scan.height = 1920;
    const x = this.scan.getContext("2d"); for (let y = 0; y < 1920; y += 4) { x.fillStyle = "rgba(0,0,0,0.22)"; x.fillRect(0, y, 1080, 2); }
  },
  plate(c, S) {
    const lc = this.lo.getContext("2d"), cn = S.cutNear(S.t, this.trans.dur);
    lc.save(); lc.setTransform(0.4, 0, 0, 0.4, 0, 0); lc.fillStyle = "#000"; lc.fillRect(0, 0, S.W, S.H);
    const roll = cn && Math.abs(cn.k) < 0.35 ? (S.hash(Math.floor(S.t * 30)) - 0.5) * 160 : 0;
    S.drawPlate(lc, S.st, { s: 1.02, y: roll }, S.filt); lc.restore();
    c.save(); c.imageSmoothingQuality = "low"; c.drawImage(this.lo, 0, 0, S.W, S.H); c.restore();
  },
  post(c, S) {
    S.rgbSplit(c, 5, 0);
    const by = ((S.t * 420) % (S.H + 300)) - 150;
    S.Tc.drawImage(S.canvas, 0, 0);
    for (let i = 0; i < 6; i++) { const y = by + i * 9, dx = (S.hash(Math.floor(S.t * 30) + i) - 0.5) * 36; c.drawImage(S.T, 0, y, S.W, 9, dx, y, S.W, 9); }
    c.save(); c.globalAlpha = 0.18; c.fillStyle = "#fff"; c.fillRect(0, by, S.W, 3); c.restore();
    c.drawImage(this.scan, 0, 0);
    S.grain(c, S.t, 0.16);
    S.vignette(c, 0.55, 0.28, 0.82);
  },
  caption(c, S, ch, ws) {
    const fn = () => '128px "VT323"';
    const L = S.layout(c, ws, fn, 900, 112, 0, 6);
    c.save(); c.translate(S.W / 2, S.H * 0.73);
    for (const it of L) {
      const w = it.w, n = Math.ceil(w.disp.length * S.clamp((S.t - w.t0 + 0.06) / Math.max(0.12, w.t1 - w.t0))); if (n <= 0) continue;
      const s = w.disp.slice(0, n), full = S.measure(c, w.disp, fn());
      S.txt(c, s, it.x - full / 2, it.y, { font: fn(), align: "left", fill: "#2a3cff", base: "middle" });
      S.txt(c, s, it.x - full / 2 - 5, it.y - 5, { font: fn(), align: "left", fill: "#fff", base: "middle" });
    }
    c.restore();
  },
  overlay(c, S) {
    const t = S.t, o = (s, x, y, al = "left", size = 76, col = "#fff") => { S.txt(c, s, x + 4, y + 4, { font: `${size}px "VT323"`, align: al, fill: "rgba(0,0,0,.55)" }); S.txt(c, s, x, y, { font: `${size}px "VT323"`, align: al, fill: col }); };
    if (t < 1.6) o("PLAY ▶", 70, 150); else o("SP", 70, 150);
    const dv = S.beat("device");
    if (dv && t >= dv.t0 && t < dv.end) { if (Math.floor(t * 2.5) % 2 === 0) { c.fillStyle = "#ff2a2a"; c.beginPath(); c.arc(S.W - 250, 125, 18, 0, 7); c.fill(); } o("REC", S.W - 70, 150, "right"); }
    const sec = Math.floor(t + 12);
    o(`0:00:${String(sec).padStart(2, "0")}`, 70, S.H - 120, "left", 68);
    o("DEC.15 2026", S.W - 70, S.H - 120, "right", 68);
    const box = (s, y, k, size = 120) => { if (k <= 0) return; const f = `${size}px "VT323"`, w = S.measure(c, s, f) + 50; c.fillStyle = "rgba(0,0,0,.72)"; c.fillRect(S.W / 2 - w / 2, y - size * 0.62, w, size * 1.0); S.txt(c, s, S.W / 2, y + size * 0.2, { font: f, fill: "#fff" }); };
    const hk = S.beat("hook"); if (hk && t < hk.end) box(hk.title.toUpperCase(), S.H * 0.17, Math.floor(t * 30) % 7 === 0 && t < hk.t0 + 0.6 ? 0 : S.prog(t, hk.t0, hk.t0 + 0.05));
    const li = S.beat("list");
    if (li && t >= li.t0 && t < li.end) {
      const its = itemTimes(S, li), sel = its.filter((x) => t >= x.t0).length - 1;
      its.forEach((it, j) => { if (t < it.t0 - 0.05 && j > 0) return; o((sel === j ? "▶ " : "  ") + it.text.toUpperCase(), 170, S.H * 0.15 + j * 100, "left", 96, sel === j ? "#fff" : "#9aa4ff"); });
    }
    const ho = S.beat("handoff");
    if (ho && t >= ho.t0 && t < ho.end) { const tb = wordT(S, ho, ho.b); o(ho.a.toUpperCase() + (t > tb - 0.3 ? "  ▶▶  " + ho.b.toUpperCase() : (Math.floor(t * 4) % 2 ? "  ▶▶" : "")), S.W / 2, S.H * 0.17, "center", 104); }
    const pa = S.beat("payoff"); if (pa && t >= pa.t0) box(pa.title.toUpperCase(), S.H * 0.17, 1, 78);
    if (t > S.dur + 0.1) { S.fill(c, "source-over", "#1a2bd6", 1); o("■ STOP", S.W / 2, S.H / 2, "center", 140); }
  },
  trans: {
    dur: 0.3,
    draw(c, S, cn) {
      const a = 1 - Math.abs(cn.k);
      S.slices(c, S.t, 22, 140 * a, 3, 6, 70);
      S.rgbSplit(c, 18 * a, 2 * a);
      c.save(); c.globalAlpha = 0.7 * a; const y = S.H * (0.3 + S.hash(Math.floor(S.t * 30)) * 0.5);
      c.drawImage(GRAIN_C(), 0, y, S.W, 120); c.restore();
    },
  },
  cues(S) { const out = [...cutCues(S, "glitch", -12, -0.04)]; S.beats.forEach((b) => out.push(cue(b.t0, "click", -10))); out.push(cue(S.dur + 0.1, "record-stop", -10)); return out; },
  music: { kind: "tape", bpm: 82, gain: -23 },
};
function GRAIN_C() { if (!window.__nz) { const c = document.createElement("canvas"); c.width = 540; c.height = 60; const x = c.getContext("2d"), d = x.createImageData(540, 60); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); window.__nz = c; } return window.__nz; }

/* =====================================================================
   6. SIGNAL LOSS: glitch-tech HUD
   ===================================================================== */
const GLY = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&@<>/\\=+";
function scramble(s, k, seed) { return [...s].map((ch, i) => (ch === " " || i / s.length < k ? ch : GLY[Math.floor(S_hash(seed + i * 3.1) * GLY.length)])).join(""); }
function S_hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
ST["signal-loss"] = {
  name: "Signal Loss", fam: "tech", accent: "#2CFFD5",
  desc: "A machine-vision edit: cold desaturated grade, a face-tracking box that follows your head, corner markers and live readouts, text that decodes out of random glyphs, a terminal that types the command, and datamosh-style glitches on every cut.",
  use: "AI, tech, coding, gaming and product reels, or any story about tools and automation.",
  recipe: {
    grade: "Cold signal: 40% desaturated, +15% contrast, cyan-green soft-light, permanent 2 px chroma offset, light scanlines.",
    camera: "Steady, with a sharp digital zoom-punch (108%) on each glitch.",
    cuts: "Every cut is a 0.25 s signal drop: block displacement, chroma tearing, coloured data blocks and a one-frame invert.",
    captions: "Lower-case Space Mono that decodes from random glyphs; the spoken word sits in a solid cyan block.",
    type: "Space Mono readouts (LOC, INPUT, EDITOR: NULL), a terminal window with a typing command and a progress bar.",
    motion: "Head-tracked brackets with a live confidence readout, crosshair, frame corner markers, a scanning line, terminal cursor.",
    sound: "Glitch on every cut, a beep on each readout, typing under the terminal, a laser on the hook, a dark 128 bpm synth pulse.",
  },
  fonts: ["Space Mono"],
  cap: { max: 4, maxChars: 22 },
  filter: "contrast(1.15) saturate(0.6) brightness(0.96)",
  camera(S) { const cn = S.cutNear(S.t, 0.25); return { s: cn ? 1.08 : 1.0 }; },
  post(c, S) {
    S.fill(c, "soft-light", "#1fffc8", 0.32);
    S.rgbSplit(c, 2, 0);
    c.save(); c.globalAlpha = 0.07; c.fillStyle = "#000"; for (let y = 0; y < S.H; y += 6) c.fillRect(0, y, S.W, 2); c.restore();
    const sy = ((S.t * 0.35) % 1) * S.H; const g = c.createLinearGradient(0, sy - 80, 0, sy); g.addColorStop(0, "rgba(44,255,213,0)"); g.addColorStop(1, "rgba(44,255,213,.18)"); c.fillStyle = g; c.fillRect(0, sy - 80, S.W, 80);
    S.vignette(c, 0.5, 0.3, 0.85);
  },
  mono(c, S, s, x, y, o = {}) { S.txt(c, s, x, y, Object.assign({ font: `700 ${o.size || 34}px "Space Mono"`, align: "left", fill: "#2CFFD5", shadow: ["rgba(44,255,213,.6)", 12] }, o)); },
  front(c, S) {
    const t = S.t, h = S.head, C = "#2CFFD5";
    // head tracking box
    const [cx, top] = S.toScreen(h.cx, h.top), bw = 300 * S.cam.s, bh = 340 * S.cam.s, x0 = cx - bw / 2, y0 = top - 40;
    const j = (S.hash(Math.floor(t * 15)) - 0.5) * 6;
    c.save(); c.strokeStyle = C; c.lineWidth = 5; c.shadowColor = C; c.shadowBlur = 12;
    const L = 46; [[x0, y0, 1, 1], [x0 + bw, y0, -1, 1], [x0, y0 + bh, 1, -1], [x0 + bw, y0 + bh, -1, -1]].forEach(([x, y, sx, sy]) => { c.beginPath(); c.moveTo(x + j, y + sy * L); c.lineTo(x + j, y); c.lineTo(x + j + sx * L, y); c.stroke(); });
    c.lineWidth = 2; const [fx, fy] = S.toScreen(h.cx, h.face); c.beginPath(); c.moveTo(fx - 20, fy); c.lineTo(fx + 20, fy); c.moveTo(fx, fy - 20); c.lineTo(fx, fy + 20); c.stroke(); c.restore();
    this.mono(c, S, `SUBJECT_01  ${(96 + S.hash(Math.floor(t * 6)) * 3.9).toFixed(1)}%`, x0, y0 - 18, { size: 24 });
    this.mono(c, S, `X ${(h.cx * 1080).toFixed(0)}  Y ${(h.face * 1920).toFixed(0)}`, x0, y0 + bh + 34, { size: 22, alpha: 0.8 });
    // screen corners + readouts
    c.save(); c.strokeStyle = "rgba(44,255,213,.8)"; c.lineWidth = 3; const m = 50, l = 70;
    [[m, m, 1, 1], [S.W - m, m, -1, 1], [m, S.H - m, 1, -1], [S.W - m, S.H - m, -1, -1]].forEach(([x, y, sx, sy]) => { c.beginPath(); c.moveTo(x, y + sy * l); c.lineTo(x, y); c.lineTo(x + sx * l, y); c.stroke(); }); c.restore();
    this.mono(c, S, "CAM_01 // 1080x1920 // 30FPS", 80, 110, { size: 22, alpha: 0.85 });
    this.mono(c, S, `T+${t.toFixed(2)}`, S.W - 80, 110, { size: 22, align: "right", alpha: 0.85 });
    if (Math.floor(t * 2) % 2 === 0) { c.fillStyle = "#ff2d55"; c.beginPath(); c.arc(S.W - 250, 102, 9, 0, 7); c.fill(); }
    const dec = (s, y, t0, o = {}) => { const k = S.prog(t, t0, t0 + 0.45); if (k > 0) this.mono(c, S, scramble(s, k, Math.floor(t * 20)), 80, y, o); };
    const hk = S.beat("hook"); if (hk && t < hk.end) { dec("LOC: " + hk.title.toUpperCase().replace(/ /g, "_"), S.H * 0.13, hk.t0, { size: 56 }); dec(hk.meta, S.H * 0.13 + 56, hk.t0 + 0.3, { size: 28 }); }
    const dv = S.beat("device"); if (dv && t >= dv.t0 - 0.05 && t < dv.end) { dec("INPUT: PHONE_CAM", S.H * 0.13, dv.t0, { size: 56 }); dec("RAW // UNEDITED // 1 TAKE", S.H * 0.13 + 56, dv.t0 + 0.25, { size: 28 }); }
    const li = S.beat("list"); if (li && t >= li.t0 - 0.05 && t < li.end) itemTimes(S, li).forEach((it, k2) => { const nm = it.text.split(" ").slice(1).join("_").toUpperCase(); dec(`${nm}: NULL`, S.H * 0.13 + k2 * 72, it.t0, { size: 56, fill: "#ff2d55", shadow: ["rgba(255,45,85,.6)", 12] }); });
    const ho = S.beat("handoff"), pa = S.beat("payoff");
    if (ho && t >= ho.t0) {
      const a = S.prog(t, ho.t0, ho.t0 + 0.2), x = 70, y = S.H * 0.09, w = S.W - 140, hh = 300;
      c.save(); c.globalAlpha = a; c.fillStyle = "rgba(4,16,14,.82)"; c.fillRect(x, y, w, hh); c.strokeStyle = "rgba(44,255,213,.7)"; c.lineWidth = 2; c.strokeRect(x, y, w, hh);
      c.fillStyle = "rgba(44,255,213,.16)"; c.fillRect(x, y, w, 44); this.mono(c, S, "terminal — claude", x + 24, y + 31, { size: 22, fill: "#9FFFEA", shadow: null });
      const cmd = "> claude edit raw_clip.mp4", n = Math.floor(cmd.length * S.prog(t, ho.t0 + 0.1, wordT(S, ho, ho.b) + 0.25));
      this.mono(c, S, cmd.slice(0, n) + (Math.floor(t * 4) % 2 ? "_" : ""), x + 24, y + 104, { size: 36, shadow: null });
      const pk = S.prog(t, wordT(S, ho, ho.b) + 0.3, pa ? pa.t0 + 0.4 : ho.end);
      if (pk > 0) { this.mono(c, S, `editing ${"█".repeat(Math.floor(pk * 18))}${"░".repeat(18 - Math.floor(pk * 18))} ${Math.floor(pk * 100)}%`, x + 24, y + 166, { size: 30, shadow: null, fill: "#9FFFEA" }); }
      if (pa && t >= pa.t0) { const s2 = "> " + pa.title.toLowerCase(), n2 = Math.floor(s2.length * S.prog(t, pa.t0, pa.t0 + 0.8)); this.mono(c, S, s2.slice(0, n2) + (Math.floor(t * 4) % 2 ? "_" : ""), x + 24, y + 236, { size: 36, shadow: null, fill: "#fff" }); }
      c.restore();
    }
  },
  caption(c, S, ch, ws) {
    const fn = () => '700 58px "Space Mono"';
    const L = S.layout(c, ws, fn, 900, 84, 0, 0);
    c.save(); c.translate(S.W / 2, S.H * 0.79);
    for (const it of L) {
      const w = it.w; if (w.a <= 0) continue;
      const s = scramble(w.disp.toLowerCase(), S.prog(S.t, w.t0 - 0.05, w.t0 + 0.18), Math.floor(S.t * 24) + w.i * 9);
      if (w.on) { c.fillStyle = "#2CFFD5"; c.fillRect(it.x - it.width / 2 - 10, it.y - 40, it.width + 20, 72); S.txt(c, s, it.x, it.y, { font: fn(), fill: "#021", base: "middle" }); }
      else S.txt(c, s, it.x, it.y, { font: fn(), fill: "#E9FFFA", base: "middle", shadow: ["rgba(0,0,0,.8)", 10] });
    }
    c.restore();
  },
  trans: {
    dur: 0.26,
    draw(c, S, cn) {
      const a = 1 - Math.abs(cn.k);
      S.slices(c, S.t, 26, 180 * a, 7, 10, 120);
      S.rgbSplit(c, 26 * a, 0);
      const f = Math.floor(S.t * 30);
      for (let i = 0; i < 10 * a; i++) { c.fillStyle = ["#2CFFD5", "#ff2d55", "#ffffff", "#1a1aff"][i % 4]; c.globalAlpha = 0.65; c.fillRect(S.hash(f + i * 3) * S.W, S.hash(f * 7 + i) * S.H, 40 + S.hash(i + f) * 260, 10 + S.hash(i * 5 + f) * 60); }
      c.globalAlpha = 1;
      if (Math.abs(cn.k) < 0.15) { c.save(); c.globalCompositeOperation = "difference"; c.fillStyle = "#fff"; c.fillRect(0, 0, S.W, S.H); c.restore(); }
    },
  },
  cues(S) {
    const out = [...cutCues(S, "glitch", -10, -0.03)];
    const hk = S.beat("hook"); if (hk) out.push(cue(hk.t0, "laser", -12));
    ["device"].forEach((k) => { const b = S.beat(k); if (b) out.push(cue(b.t0, "beep", -14)); });
    const li = S.beat("list"); if (li) itemTimes(S, li).forEach((it) => out.push(cue(it.t0, "error", -14)));
    const ho = S.beat("handoff"); if (ho) { out.push(cue(ho.t0 + 0.1, "typing", -12)); out.push(cue(wordT(S, ho, ho.b) + 0.2, "enter-key", -10)); }
    const pa = S.beat("payoff"); if (pa) out.push(cue(pa.t0 + 0.8, "success", -14));
    return out;
  },
  music: { kind: "synth", bpm: 128, gain: -23 },
};

/* =====================================================================
   7. COVER STORY: editorial magazine
   ===================================================================== */
ST["cover-story"] = {
  name: "Cover Story", fam: "editorial", accent: "#E07A4F",
  desc: "The reel becomes a living magazine cover: a giant serif masthead behind your head, issue line and barcode, cover lines that build down the side as you speak, soft matte grade, italic serif captions and page-slide transitions.",
  use: "Fashion, beauty, personal brand, interviews and 'my story' reels that should feel premium and editorial.",
  recipe: {
    grade: "Matte editorial: lifted blacks, -6% contrast, -8% saturation, a hint of warmth, fine grain.",
    camera: "Calm: a 4% breathing push per segment.",
    cuts: "Every cut is a page slide: the next shot slides in from the right over the last, with a soft page shadow.",
    captions: "Fraunces Italic sentence case, key words in rust; reads like a pull quote.",
    type: "Instrument Serif masthead behind the head (AI cut-out) that tracks in, Inter caps issue line, Fraunces cover lines with small caps kickers, a barcode.",
    motion: "Cream inset border, cover lines stacking in, masthead letter-spacing animation, page-slide shadow.",
    sound: "Camera shutter on the masthead, paper slide on every page turn, a soft 76 bpm piano bed.",
  },
  fonts: ["Instrument Serif", "Fraunces Italic", "Inter SemiBold"],
  needsCut: true,
  cap: { max: 5, maxChars: 26, punct: false },
  filter: "contrast(0.94) saturate(0.92) brightness(1.04) sepia(0.08)",
  camera(S) { return { s: 1.03 + 0.04 * S.E.io2(S.prog(S.sinceCut(S.t), 0, 2.5)) }; },
  plate(c, S) {
    const cn = S.cutNear(S.t, this.trans.dur);
    if (!cn) return S.drawPlate(c, S.st, S.cam, S.filt);
    const k = S.E.io3((cn.k + 1) / 2), a = S.srcT(cn.i - 1, S.t), b = S.srcT(cn.i, S.t);
    S.drawPlate(c, a, { ...S.cam, x: -k * S.W * 0.25 }, S.filt);
    S.fill(c, "source-over", "#000", 0.25 * k);
    c.save(); c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 50; c.fillStyle = "#000"; c.fillRect((1 - k) * S.W, 0, S.W, S.H); c.restore();
    c.save(); c.beginPath(); c.rect((1 - k) * S.W, 0, S.W, S.H); c.clip(); S.drawPlate(c, b, { ...S.cam, x: (1 - k) * S.W }, S.filt); c.restore();
  },
  behind(c, S) {
    if (S.cutNear(S.t, this.trans.dur)) return false;
    const t = S.t, word = (S.plan.masthead || S.beat("hook").title.split(" ").slice(-1)[0]).toUpperCase();
    const ls = S.lerp(60, 6, S.E.out3(S.prog(t, 0, 1.2)));
    const f = (s) => `${s}px "Instrument Serif"`, size = Math.min(420, S.fit(c, word, f, S.W * 0.9, ls / 300));
    const y = S.toScreen(0.5, S.head.top + 0.07)[1];
    S.txt(c, word, S.W / 2 + ls / 2, y, { font: f(size), fill: "#FFFFFF", ls, alpha: S.prog(t, 0, 0.5), shadow: ["rgba(40,30,20,.28)", 30, 0, 6] });
  },
  post(c, S) {
    S.fill(c, "screen", "rgb(46,36,30)", 0.55);
    S.wash(c, "multiply", [[0.62, "rgba(255,255,255,1)"], [1, "rgba(70,50,40,1)"]], 0.6);
    S.grain(c, S.t, 0.05);
  },
  caption(c, S, ch, ws) {
    const fn = (w) => `italic 500 60px "Fraunces"`;
    const L = S.layout(c, ws, fn, 860, 74, 0, 2);
    c.save(); c.translate(S.W / 2, S.H * 0.835);
    for (const it of L) { const w = it.w; S.txt(c, w.disp, it.x, it.y, { font: fn(w), fill: w.emph ? "#FFB08A" : "#FBF6EE", alpha: S.lerp(0.55, 1, w.a), shadow: ["rgba(30,15,5,.85)", 18, 0, 3], base: "middle" }); }
    c.restore();
  },
  overlay(c, S) {
    const t = S.t, B = 30;
    c.fillStyle = "#F3EDE2"; c.fillRect(0, 0, S.W, B); c.fillRect(0, S.H - B, S.W, B); c.fillRect(0, 0, B, S.H); c.fillRect(S.W - B, 0, B, S.H);
    S.txt(c, "ISSUE N°01  ·  DECEMBER 2026  ·  THE RAW ISSUE", S.W / 2, 96, { font: '700 24px "Inter"', fill: "#2B231D", ls: 6 });
    // cover lines, stacking in the left column
    const lines = [];
    const dv = S.beat("device"); if (dv) lines.push({ t0: dv.t0, k: "THE TOOL", s: dv.title + "." });
    const li = S.beat("list"); if (li) lines.push({ t0: li.t0, k: "THE RULES", s: li.items.join(". ") + "." });
    const ho = S.beat("handoff"); if (ho) lines.push({ t0: wordT(S, ho, ho.b), k: "THE EDIT", s: `${ho.a}, handed to ${ho.b}.` });
    let y = S.H * 0.47;
    for (const L of lines) {
      const a = S.E.out3(S.prog(t, L.t0, L.t0 + 0.4)); if (a <= 0) continue;
      c.save(); c.globalAlpha = a; c.translate((1 - a) * -30, 0);
      S.txt(c, L.k, 70, y, { font: '700 22px "Inter"', align: "left", fill: "#F2A27E", ls: 5, shadow: ["rgba(0,0,0,.4)", 8] });
      const words = L.s.split(" "); let line = "", yy = y + 50;
      for (const w of words) { const test = line ? line + " " + w : w; if (S.measure(c, test, 'italic 500 44px "Fraunces"') > 330 && line) { S.txt(c, line, 70, yy, { font: 'italic 500 44px "Fraunces"', align: "left", fill: "#FBF6EE", shadow: ["rgba(0,0,0,.45)", 10] }); line = w; yy += 50; } else line = test; }
      S.txt(c, line, 70, yy, { font: 'italic 500 44px "Fraunces"', align: "left", fill: "#FBF6EE", shadow: ["rgba(0,0,0,.45)", 10] });
      c.restore(); y = yy + 70;
    }
    const pa = S.beat("payoff");
    if (pa) { const a = S.prog(t, pa.t0, pa.t0 + 0.5); if (a > 0) { const X = S.W - 300, Y = S.H * 0.35; c.save(); c.globalAlpha = a; c.fillStyle = "#E07A4F"; c.fillRect(X, Y, 230, 230); S.txt(c, "THE", X + 115, Y + 66, { font: '700 22px "Inter"', fill: "#FBF6EE", ls: 8 }); S.txt(c, "big", X + 115, Y + 150, { font: 'italic 500 92px "Fraunces"', fill: "#FBF6EE" }); S.txt(c, "IDEA", X + 115, Y + 196, { font: '700 22px "Inter"', fill: "#FBF6EE", ls: 8 }); c.restore(); } }
    // barcode
    c.save(); c.fillStyle = "#F6F0E6"; c.fillRect(S.W - 210, S.H - 250, 150, 110); c.fillStyle = "#111"; let x = S.W - 200;
    for (let i = 0; i < 34; i++) { const w = 1 + Math.floor(S.hash(i * 3.7) * 4); c.fillRect(x, S.H - 240, w, 72); x += w + 2; if (x > S.W - 70) break; }
    S.txt(c, "0 26121 50001 3", S.W - 135, S.H - 150, { font: '500 15px "Inter"', fill: "#111" }); c.restore();
  },
  trans: { dur: 0.36 },
  cues(S) { return [cue(0.15, "shutter", -10), ...cutCues(S, "paper", -10, -0.15), ...S.beats.filter((b) => b.type !== "hook").map((b) => cue(b.t0, "tap", -16))]; },
  music: { kind: "piano", bpm: 76, gain: -22 },
};
