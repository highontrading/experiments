// Typo FX engine (from VIBE FX Captions): footage + cut-out + one typography style per segment.
// Two footage modes: the library's stock clips (cfg.bg) or a creator's own video (cfg.footage = job URL,
// frames f/NNNN.jpg at cfg.srcFps, mattes a/NNNN.png, meta.json head/body boxes).
// VFX.load(config) then VFX.frame(t) -> JPEG data URL. Every frame is a pure function of t.
(function () {
  const W = 1080, H = 1920, CLIP_FPS = 24, CLIP_FRAMES = 358, CLIP_LEN = CLIP_FRAMES / CLIP_FPS;
  const PAL = {
    "violet":       { ink: "#ffffff", dark: "#1a1240", accent: "#c7b6ff", light: false },
    "living-room":  { ink: "#fff4e3", dark: "#1c140c", accent: "#ffb45a", light: false },
    "chair-studio": { ink: "#1b2227", dark: "#1b2227", accent: "#8a5a3c", light: true },
    "blush-pink":   { ink: "#4a1026", dark: "#4a1026", accent: "#c2185b", light: true },
    "rouge-red":    { ink: "#f8ece0", dark: "#16070a", accent: "#ffcf9e", light: false },
    "kinetic":      { ink: "#ffffff", dark: "#111111", accent: "#ff2d48", light: false },
  };
  const STYLES = {};
  const VFX = { STYLES, PAL, W, H };
  VFX.style = def => { STYLES[def.id] = def; };

  let cfg = null, meta = null, canvas = null, ctx = null;
  const imgCache = new Map();
  const IMG = {}; VFX.IMG = IMG;
  function loadImg(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error("img " + src)); im.src = src; });
    imgCache.set(src, p);
    if (imgCache.size > 24) { const k = imgCache.keys().next().value; if (!k.includes("/assets/")) imgCache.delete(k); }
    return p;
  }
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("script " + src)); document.head.appendChild(s); });
  }

  VFX.load = async function (config) {
    cfg = config;
    canvas = document.getElementById("c"); ctx = canvas.getContext("2d");
    for (const f of cfg.styleFiles || []) await loadScript(f);
    // images a style declares in assets: ["assets/tex/...png"] (paths from the project root)
    const urls = new Set(); Object.values(STYLES).forEach(st => (st.assets || []).forEach(a => urls.add(a)));
    await Promise.all([...urls].map(a => loadImg("../" + a).then(im => { IMG[a] = im; }).catch(() => console.error("asset " + a))));
    const faces = []; document.fonts.forEach(f => faces.push(f.load().catch(() => null)));
    await Promise.all(faces); await document.fonts.ready;
    try { meta = await (await fetch(cfg.footage ? `${cfg.footage}/meta.json` : `../footage/${cfg.bg}/meta.json`)).json(); } catch (e) { meta = null; }
    const missing = cfg.segments.filter(s => !STYLES[s.style]).map(s => s.style);
    return { styles: Object.keys(STYLES).length, missing, meta: !!meta };
  };

  // ------------------------------------------------------------ footage ----
  function clipFrame(seg, t) {
    if (cfg.footage) {                                                    // creator video: timeline time = video time
      const n = (meta && meta.n) || cfg.frames || 1;
      return Math.max(1, Math.min(n, Math.round(t * (cfg.srcFps || 30)) + 1));
    }
    const src = seg.src || {};
    let ct = (src.off || 0) + (t - seg.t0) * (src.speed || 1);
    const L = CLIP_LEN - 1 / CLIP_FPS, m = ((ct % (2 * L)) + 2 * L) % (2 * L);
    ct = m > L ? 2 * L - m : m;                                          // ping-pong past the clip end
    return Math.max(1, Math.min(CLIP_FRAMES, Math.round(ct * CLIP_FPS) + 1));
  }
  function xform(seg, t) {
    const src = seg.src || {}, lt = t - seg.t0;
    const user = !!cfg.footage, still = seg.plain || seg.cta;
    const punch = still || (user && !src.punch) ? 0 : 0.035 * (1 - U.outCubic(lt / 0.4));
    const drift = still || (user && !src.zoom) ? 0 : 0.010 * lt;
    const z = (src.zoom || 1) * (1 + punch + drift);
    const fx = (src.fx != null ? src.fx : 0.5) * W, fy = (src.fy != null ? src.fy : 0.4) * H;
    return { z, fx, fy, map: (x, y) => [fx + (x - fx) * z, fy + (y - fy) * z] };
  }
  function pad(n) { return String(n).padStart(4, "0"); }

  // -------------------------------------------------------------- frame ----
  VFX.frame = async function (t, type = "image/jpeg", q = 0.92) {
    await VFX.draw(t);
    return canvas.toDataURL(type, q);
  };

  VFX.draw = async function (t) {
    const segs = cfg.segments;
    let seg = segs.find(s => t >= s.t0 && t < s.t1);
    if (!seg && cfg.cta && t >= cfg.cta.t0) seg = Object.assign({ cta: true }, cfg.cta);
    if (!seg) seg = cfg.footage ? { plain: true, t0: t, t1: t + 1, words: [] } : segs[segs.length - 1];
    const fi = clipFrame(seg, t);
    const base = cfg.footage || `../footage/${cfg.bg}`;
    const [img, mat] = await Promise.all([loadImg(`${base}/f/${pad(fi)}.jpg`), loadImg(`${base}/a/${pad(fi)}.png`).catch(() => null)]);
    const X = xform(seg, t);

    // footage layer
    const F = U.layer("footage");
    F.c.setTransform(X.z, 0, 0, X.z, X.fx - X.fx * X.z, X.fy - X.fy * X.z);
    F.c.drawImage(img, 0, 0, W, H);
    // matte layer (alpha) at display coords
    let M = null, P = null;
    const getMatte = () => {
      if (M || !mat) return M;
      M = U.layer("matte");
      M.c.setTransform(X.z, 0, 0, X.z, X.fx - X.fx * X.z, X.fy - X.fy * X.z);
      M.c.drawImage(mat, 0, 0, W, H);
      return M;
    };
    const getPerson = () => {
      if (P) return P;
      P = U.layer("person");
      P.c.drawImage(F.cv, 0, 0);
      const m = getMatte();
      if (m) { P.c.globalCompositeOperation = "destination-in"; P.c.drawImage(m.cv, 0, 0); P.c.globalCompositeOperation = "source-over"; }
      return P;
    };

    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none";
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(F.cv, 0, 0);

    const fm = meta && meta.frames && meta.frames[fi - 1];
    const box = (b) => { if (!b) return null; const [x0, y0] = X.map(b[0], b[1]), [x1, y1] = X.map(b[2], b[3]); return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
    const body = box(fm && fm.body) || box([W * 0.3, H * 0.15, W * 0.7, H]);
    const head = box(fm && fm.head) || box([W * 0.43, H * 0.12, W * 0.57, H * 0.2]);

    const lt = t - seg.t0, dur = seg.t1 - seg.t0;
    const words = (seg.words || []).map((w, i) => ({ i, w: w.w, emph: !!w.emph, t0: w.t0 - seg.t0, t1: w.t1 - seg.t0 }));
    const st0 = STYLES[seg.style];
    const sbg = (st0 && st0.bg) || cfg.bg || "violet";
    const pal = Object.assign({}, PAL[sbg] || PAL.violet, cfg.brandPal && seg.brand !== false ? cfg.brandPal : {});
    const S = {
      t, lt, dur, p: U.clamp(lt / dur), inP: U.clamp(lt / 0.35), outP: U.inv(dur - 0.28, dur, lt),
      words, text: words.map(w => w.w).join(" "), W, H, bg: sbg, pal,
      seed: (seg.seed || 0) + 1, head, body,
      brand: !!(cfg.brandPal && seg.brand !== false),   // true when the creator's brand colours are in pal
      opt: seg.opt || {},                                // per-line style options from the plan ("opt": {...})
      amp: (tt = t) => voiceAmp(tt), fps: cfg.fps || 30, index: segs.indexOf(seg),
      footage: F.cv, zoom: X.z,
      img: (a) => IMG[a] || null,          // a declared asset image (or null)
      map: (x, y) => X.map(x, y),          // source-frame coords (1080x1920 of the raw clip) -> screen coords
      get matte() { const m = getMatte(); return m && m.cv; },
      person(c, alpha = 1) { const p = getPerson(); c.save(); c.globalAlpha = alpha; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(p.cv, 0, 0); c.restore(); },
      get personCanvas() { return getPerson().cv; },
    };

    if (seg.plain) { /* footage only */ }
    else if (seg.cta) { drawCTA(ctx, S); }
    else {
      const st = STYLES[seg.style];
      ctx.save();
      if (st) { try { st.render(ctx, S); } catch (e) { console.error(seg.style, e); errBox(ctx, seg.style + ": " + e.message); } }
      else errBox(ctx, "missing style " + seg.style);
      ctx.restore();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.filter = "none"; ctx.shadowBlur = 0;
      if (cfg.label !== false && st && st.label !== false) drawLabel(ctx, S, st);
    }
    if (cfg.watermark) drawWatermark(ctx, S, seg.cta);
    if (cfg.preview) drawPreviewMark(ctx);
  };

  // voice loudness 0..1 at reel time t: from the VO envelope when the reel has one, else from word timings
  function voiceAmp(t) {
    if (cfg.env && cfg.env.length) { const fps = cfg.envFps || 30, i = t * fps, a = Math.floor(i), f = i - a; const e = cfg.env; return U.lerp(e[Math.min(e.length - 1, Math.max(0, a))] || 0, e[Math.min(e.length - 1, a + 1)] || 0, f); }
    let v = 0; for (const s of cfg.segments) for (const w of s.words || []) { if (t >= w.t0 && t <= w.t1) { const x = (t - w.t0) / Math.max(0.05, w.t1 - w.t0); v = Math.max(v, Math.sin(Math.PI * x) * (0.65 + 0.35 * U.hash(w.t0 * 13))); } }
    return v;
  }
  function errBox(c, msg) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#ff0044"; c.fillRect(40, 860, 1000, 120); c.fillStyle = "#fff"; c.font = '600 30px "Inter"'; c.fillText(msg.slice(0, 60), 60, 930); c.restore(); }

  // ------------------------------------------------- label (style name) ----
  function drawLabel(c, S, st) {
    const a = U.outCubic(U.inv(0.05, 0.45, S.lt)) * (1 - U.inv(S.dur - 0.25, S.dur, S.lt));
    if (a <= 0) return;
    const light = S.pal.light, ink = light ? "rgba(20,16,18,0.86)" : "rgba(255,255,255,0.94)";
    const sub = light ? "rgba(20,16,18,0.55)" : "rgba(255,255,255,0.62)";
    c.save(); c.globalAlpha = a; c.translate(0, (1 - a) * -14);
    if (!light) { c.shadowColor = "rgba(0,0,0,0.45)"; c.shadowBlur = 18; }
    c.textBaseline = "alphabetic"; c.fillStyle = sub; c.font = '600 19px "Inter"';
    U.spaced(c, "CAPTION STYLE", 64, 236, 4.5);
    c.fillStyle = ink; c.font = 'italic 400 50px "Instrument Serif"';
    c.fillText(st.name, 62, 290);
    c.restore();
  }

  // ---------------------------------------------------------- watermark ----
  function drawWatermark(c, S, isCta) {
    if (isCta) return;               // the CTA card shows the handle large instead
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.font = '600 24px "Inter"'; c.textAlign = "center"; c.textBaseline = "alphabetic";
    if (S.pal.light) { c.fillStyle = "rgba(20,16,18,0.42)"; }
    else { c.fillStyle = "rgba(255,255,255,0.55)"; c.shadowColor = "rgba(0,0,0,0.5)"; c.shadowBlur = 8; }
    U.spaced(c, cfg.watermark === true ? "@ideabro.studio" : String(cfg.watermark), W / 2, 1548, 1.5, "center");
    c.restore();
  }
  // free-tier / storyboard mark
  function drawPreviewMark(c) {
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.font = '700 26px "Inter"'; c.textAlign = "right";
    c.fillStyle = "rgba(255,255,255,0.7)"; c.shadowColor = "rgba(0,0,0,0.6)"; c.shadowBlur = 6;
    c.fillText(String(cfg.preview === true ? "PREVIEW" : cfg.preview), W - 60, 160); c.restore();
  }

  // ---------------------------------------------------------------- CTA ----
  function drawCTA(c, S) {
    const lt = S.lt, pal = S.pal, light = pal.light;
    // soften the footage behind the card
    c.save(); c.filter = `blur(${Math.round(14 * U.outCubic(lt / 0.5))}px)`; c.drawImage(S.footage, 0, 0); c.restore();
    c.fillStyle = light ? `rgba(255,255,255,${0.32 * U.outCubic(lt / 0.5)})` : `rgba(0,0,0,${0.45 * U.outCubic(lt / 0.5)})`;
    c.fillRect(0, 0, W, H);
    const ink = light ? pal.dark : "#ffffff", acc = pal.accent;
    const kw = S.words.find(w => /typograph/i.test(w.w));
    const kwT = kw ? kw.t0 : 0.45;
    c.textAlign = "center"; c.textBaseline = "alphabetic";

    // "Comment"
    const a1 = U.outCubic(U.inv(0.05, 0.4, lt));
    c.globalAlpha = a1; c.fillStyle = ink; c.font = 'italic 400 96px "Instrument Serif"';
    c.fillText("Comment", W / 2, 700 - (1 - a1) * 30);
    // TYPOGRAPHY, letters drop in on the spoken word
    const word = "TYPOGRAPHY";
    const fsz = U.fit(c, word, 820, 132, z => `900 ${z}px "Archivo"`);
    c.font = `900 ${fsz}px "Archivo"`; c.letterSpacing = "2px";
    const breathe = 1 + 0.012 * Math.sin(lt * 2.2);
    c.save(); c.translate(W / 2, 860); c.scale(breathe, breathe); c.translate(-W / 2, -860);
    const total = c.measureText(word).width; let x = W / 2 - total / 2;
    c.textAlign = "left";
    for (let i = 0; i < word.length; i++) {
      const ch = word[i], cw = c.measureText(ch).width + 2;
      const p = U.spring(lt - kwT + 0.12 - i * 0.035, 16, 0.42);
      c.globalAlpha = U.clamp(p * 3);
      c.save(); c.translate(x + cw / 2, 880); c.scale(1, U.clamp(p, 0, 1.3)); c.rotate((1 - U.clamp(p)) * 0.25);
      c.fillStyle = acc; c.fillText(ch, -cw / 2 + 4, 6);
      c.fillStyle = ink; c.fillText(ch, -cw / 2, 0); c.restore();
      x += cw;
    }
    c.restore();
    c.letterSpacing = "0px"; c.textAlign = "center";
    // sub line
    const a2 = U.outCubic(U.inv(kwT + 0.35, kwT + 0.8, lt));
    c.globalAlpha = a2; c.fillStyle = ink; c.font = '500 44px "Inter"';
    c.fillText("and I'll send you the detailed guide", W / 2, 990 + (1 - a2) * 20);
    c.fillText("to set it up in your system", W / 2, 1050 + (1 - a2) * 20);

    // comment box typing TYPOGRAPHY
    const a3 = U.outBack(U.inv(kwT + 0.6, kwT + 1.05, lt));
    if (a3 > 0) {
      c.save(); c.globalAlpha = U.clamp(a3); c.translate(W / 2, 1230); c.scale(0.9 + 0.1 * a3, 0.9 + 0.1 * a3);
      U.rr(c, -400, -58, 800, 116, 58);
      c.fillStyle = light ? "rgba(255,255,255,0.92)" : "rgba(20,18,28,0.82)"; c.fill();
      c.strokeStyle = light ? "rgba(0,0,0,0.12)" : "rgba(255,255,255,0.22)"; c.lineWidth = 2; c.stroke();
      // avatar
      c.beginPath(); c.arc(-338, 0, 34, 0, Math.PI * 2); c.fillStyle = acc; c.fill();
      c.fillStyle = light ? "#fff" : pal.dark; c.font = '800 30px "Inter"'; c.fillText("i", -338, 11);
      const typed = word.slice(0, Math.max(0, Math.floor((lt - kwT - 1.0) * 14)));
      c.textAlign = "left"; c.font = '700 40px "Inter"'; c.fillStyle = light ? "#1a1a1a" : "#ffffff";
      c.fillText(typed || "", -284, 14);
      const tw = c.measureText(typed).width;
      if (Math.floor(lt * 2.5) % 2 === 0 && typed.length < word.length) c.fillRect(-280 + tw, -22, 4, 46);
      if (!typed) { c.fillStyle = light ? "rgba(0,0,0,0.35)" : "rgba(255,255,255,0.4)"; c.font = '500 36px "Inter"'; c.fillText("Add a comment…", -284, 12); }
      // send button
      const done = typed.length === word.length;
      c.beginPath(); c.arc(338, 0, 38, 0, Math.PI * 2); c.fillStyle = done ? acc : (light ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.12)"); c.fill();
      c.strokeStyle = done ? (light ? "#fff" : pal.dark) : (light ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.6)"); c.lineWidth = 5; c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(322, 2); c.lineTo(352, 0); c.lineTo(322, -2); c.moveTo(338, -16); c.lineTo(354, 0); c.lineTo(338, 16); c.stroke();
      c.restore();
    }
    // sent: ring pulse + floating hearts from the send button
    const sentT = kwT + 1.0 + word.length / 14;
    if (lt > sentT) {
      const q = lt - sentT;
      c.save(); c.translate(W / 2 + 338 * 1.0, 1230);
      const r = 38 + 70 * U.outCubic(q / 0.6); c.globalAlpha = U.clamp(1 - q / 0.6);
      c.strokeStyle = acc; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 6; i++) {
        const hq = q - i * 0.12; if (hq <= 0 || hq > 1.6) continue;
        const hx = Math.sin(i * 2.1 + hq * 3) * 26 - 10 * i, hy = -hq * 260 - 40, s2 = 0.5 + 0.5 * U.outBack(U.clamp(hq * 3));
        c.globalAlpha = U.clamp(1.4 - hq); c.save(); c.translate(hx, hy); c.scale(s2, s2);
        c.fillStyle = i % 2 ? acc : (light ? "#e0245e" : "#ff4d7a");
        c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-26, -8, -12, -30, 0, -14); c.bezierCurveTo(12, -30, 26, -8, 0, 10); c.fill(); c.restore();
      }
      c.restore();
    }
    // handle
    const a4 = U.outCubic(U.inv(kwT + 0.9, kwT + 1.4, lt));
    c.globalAlpha = a4; c.fillStyle = ink; c.font = '600 34px "Inter"'; c.textAlign = "center";
    U.spaced(c, "@ideabro.studio", W / 2, 1420, 2, "center");
    c.globalAlpha = 1;
  }

  window.VFX = VFX;
})();
