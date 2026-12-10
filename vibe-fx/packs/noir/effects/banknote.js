// Banknote: an engraved ivory banknote slides in over the blurred shot. Guilloche rosettes and borders are drawn
// once in code, the oval portrait is the live footage rendered as an engraving, the serial number rolls, a foil sheen passes.
FX.def("banknote", {
  name: "Banknote", cat: "data",
  desc: "An engraved ivory banknote glides in over the softened shot, with hand-drawn guilloche rosettes, a rolling ember serial number and an oval engraved portrait of the live footage, then a foil glint sweeps across.",
  use: "Money, value, pricing or 'worth it' moments: when you want a figure or a person to feel minted.",
  needs: ["head"],
  // words: *…* is set in italic; serial: digits roll before locking
  params: { value: "100", words: "ONE *Hundred* VIBES", serial: "VX 0247 1993", bank: "RESERVE OF VIBE", signature: "J. Vibe" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -15], ["paper", 0.08, -18], ["pv-tick2", 0.36, -22], ["pv-shimmer", 0.5, -19], ["pv-whoosh", 0.98, -18]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const NW = 600, NH = 1170;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:240px;top:392px;width:${NW}px;height:${NH}px;perspective:1600px;`;
    const note = el("div", "abs", wrap);
    note.style.cssText = `left:0;top:0;width:${NW}px;height:${NH}px;border-radius:10px;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.6),0 10px 26px rgba(0,0,0,.4);transform-origin:50% 50%;`;
    // engraving canvas (static, drawn once)
    const cv = el("canvas", "", note); cv.width = NW * 2; cv.height = NH * 2;
    cv.style.cssText = `position:absolute;left:0;top:0;width:${NW}px;height:${NH}px;`;
    const g = cv.getContext("2d"); g.scale(2, 2);
    const paper = g.createLinearGradient(0, 0, NW, NH); paper.addColorStop(0, "#EFE8DA"); paper.addColorStop(1, "#E2D9C6");
    g.fillStyle = paper; g.fillRect(0, 0, NW, NH);
    const ink = (a) => `rgba(28,26,24,${a})`;
    // background wave field
    g.lineWidth = 0.6;
    for (let i = 0; i < 124; i++) { g.strokeStyle = ink(0.09); g.beginPath();
      for (let x = 0; x <= NW; x += 6) { const y = 10 + i * 9.4 + Math.sin(x / 38 + i * 0.35) * 5 + Math.sin(x / 91 - i * 0.2) * 4; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    // rosette
    const ros = (cx, cy, R, n, k2, cnt, a) => { for (let j = 0; j < cnt; j++) { g.strokeStyle = ink(a); g.beginPath();
      for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.01) { const r = R * (0.62 + 0.38 * Math.cos(n * t + j * 0.21)) + 6 * Math.sin(k2 * t);
        const x = cx + r * Math.cos(t + j * 0.06), y = cy + r * Math.sin(t + j * 0.06); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.stroke(); } };
    g.fillStyle = "rgba(226,217,198,.9)"; g.beginPath(); g.arc(300, 905, 128, 0, 7); g.fill();
    ros(300, 905, 118, 12, 36, 26, 0.32); ros(300, 905, 58, 8, 24, 14, 0.4);
    // oval portrait frame rings
    const ox = 300, oy = 420;
    for (let i = 0; i < 22; i++) { g.strokeStyle = ink(0.28); g.beginPath();
      for (let t = 0; t <= Math.PI * 2 + 0.01; t += 0.008) { const w = 3.5 * Math.sin(t * 40 + i * 0.5);
        const x = ox + (200 + i * 2.2 + w) * Math.cos(t), y = oy + (256 + i * 2.2 + w) * Math.sin(t); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    // borders + guilloche band
    g.strokeStyle = ink(0.75); g.lineWidth = 1.4; g.strokeRect(16, 16, NW - 32, NH - 32);
    g.lineWidth = 0.6; g.strokeRect(34, 34, NW - 68, NH - 68);
    for (let j = 0; j < 4; j++) { g.strokeStyle = ink(0.4); g.beginPath();
      const per = 2 * (NW - 50 + NH - 50); for (let s = 0; s <= per; s += 2) {
        let x, y; const a = NW - 50, b = NH - 50; if (s < a) { x = 25 + s; y = 25; } else if (s < a + b) { x = 25 + a; y = 25 + s - a; } else if (s < 2 * a + b) { x = 25 + a - (s - a - b); y = 25 + b; } else { x = 25; y = 25 + b - (s - 2 * a - b); }
        const o = 4.5 * Math.sin(s / 7 + j * Math.PI / 2); const nx = (s < a || (s >= a + b && s < 2 * a + b)) ? 0 : o, ny = nx ? 0 : o;
        s ? g.lineTo(x + nx, y + ny) : g.moveTo(x + nx, y + ny); } g.stroke(); }
    // portrait
    const por = el("div", "abs", note);
    por.style.cssText = `left:${ox - 196}px;top:${oy - 252}px;width:392px;height:504px;border-radius:50%;overflow:hidden;background:#d8cfbc;`;
    const pf = el("div", "abs", por); pf.style.cssText = "inset:0;filter:grayscale(1) brightness(1.5) contrast(1.4) sepia(.3);mix-blend-mode:multiply;";
    const lines = el("div", "abs", por);
    lines.style.cssText = "inset:0;background:repeating-linear-gradient(0deg, rgba(30,26,22,.30) 0 1px, transparent 1px 3px);mix-blend-mode:multiply;";
    const pring = el("div", "abs", por); pring.style.cssText = "inset:0;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(28,26,24,.7), inset 0 0 30px rgba(60,48,30,.35);";
    // type
    const T = (css, html) => { const d = el("div", "abs", note, html); d.style.cssText = "white-space:nowrap;color:#1C1A18;" + css; return d; };
    const bank = T("left:0;width:600px;text-align:center;top:52px;font:700 20px var(--mono);letter-spacing:.42em;text-indent:.42em", esc(P.bank));
    T("left:0;width:600px;text-align:center;top:82px;font:500 14px var(--mono);letter-spacing:.3em;text-indent:.3em;color:rgba(28,26,24,.6)", "LEGAL TENDER FOR ALL CONTENT");
    const val1 = T("left:52px;top:112px;font:400 84px/1 var(--serif);letter-spacing:-.02em", esc(P.value));
    const wparts = String(P.words).split("*");   // odd parts are italic
    const words = T("left:0;width:600px;text-align:center;top:712px;font:400 48px/1 var(--serif);letter-spacing:.12em;text-indent:.12em",
      wparts.map((t, i) => i % 2 ? `<i style='letter-spacing:.02em'>${esc(t)}</i>` : esc(t)).join(""));
    T("left:0;width:600px;text-align:center;top:770px;font:500 15px var(--mono);letter-spacing:.34em;text-indent:.34em;color:rgba(28,26,24,.6)", "SERIES MMXXVI · ENGRAVED IN CODE");
    const sig = T("left:62px;top:1040px;font:400 46px Hand;color:rgba(28,26,24,.82)", esc(P.signature));
    T("left:62px;top:1098px;width:170px;height:1px;background:rgba(28,26,24,.5)", "");
    T("left:62px;top:1106px;font:500 13px var(--mono);letter-spacing:.24em;color:rgba(28,26,24,.6)", "CHIEF CASHIER");
    const val2 = T("right:52px;bottom:48px;font:400 120px/1 var(--serif);letter-spacing:-.03em", esc(P.value));
    const serA = T("right:56px;top:126px;font:700 24px var(--mono);letter-spacing:.14em;color:#FF5A1F", "");
    const serB = T("left:0;width:600px;text-align:center;top:1012px;font:700 18px var(--mono);letter-spacing:.2em;color:rgba(28,26,24,.7)", "");
    // foil glint
    const foil = el("div", "abs", note);
    foil.style.cssText = "left:-300px;top:-100px;width:300px;height:1700px;background:linear-gradient(90deg, transparent, rgba(255,255,255,.0) 20%, rgba(255,250,235,.55) 50%, rgba(255,255,255,0) 80%, transparent);mix-blend-mode:soft-light;transform:rotate(18deg);";
    const foil2 = el("div", "abs", note);
    foil2.style.cssText = "left:-300px;top:-100px;width:110px;height:1700px;background:linear-gradient(90deg, transparent, rgba(255,255,255,.5), transparent);mix-blend-mode:overlay;transform:rotate(18deg);";
    // longer texts shrink to fit (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (font, t, ls) => { cx2.font = font; return cx2.measureText(t).width + [...t].length * ls; };
    const wtw = (t, ls) => t.split("*").reduce((a, p, i) => a + (i % 2 ? tw("italic 400 48px Serif", p, 0.96) : tw("400 48px Serif", p, ls)), 0);
    const fit = (e, base, w, wDef, maxW) => { const lim = Math.max(maxW, wDef); e.style.fontSize = w <= lim ? base + "px" : (base * lim / w).toFixed(2) + "px"; };
    const serial = String(P.serial);
    const fitAll = () => {
      const v = String(P.value);
      fit(val1, 84, tw("400 84px Serif", v, -1.68), tw("400 84px Serif", "100", -1.68), 250);
      fit(val2, 120, tw("400 120px Serif", v, -3.6), tw("400 120px Serif", "100", -3.6), 0);   // no wider than "100": the lower serial sits to its left
      fit(words, 48, wtw(String(P.words), 5.76), wtw("ONE *Hundred* VIBES", 5.76), 500);
      fit(bank, 20, tw("700 20px Mono", String(P.bank), 8.4), tw("700 20px Mono", "RESERVE OF VIBE", 8.4), 500);
      fit(sig, 46, tw("400 46px Hand", String(P.signature), 0), tw("400 46px Hand", "J. Vibe", 0), 210);
      fit(serA, 24, tw("700 24px Mono", serial, 3.36), tw("700 24px Mono", "VX 0247 1993", 3.36), 250);
      fit(serB, 18, tw("700 18px Mono", serial, 3.6), tw("700 18px Mono", "VX 0247 1993", 3.6), 460);
    };
    return { wrap, note, pf, serA, serB, foil, foil2, fitAll, serial };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt;
    const env = k.env(0.25, 0.2);
    L.video({ blur: 16 * env, filter: `brightness(${(1 - 0.45 * env).toFixed(3)})` });
    // note enters on a spring from the right, tilted in 3D, and leaves to the left
    const sp = spring(lt - 0.01, 0.7, 12);
    const ex = k.out(0.22, iCubic);
    const x = (1 - sp) * 900 - ex * 1000, rz = (1 - sp) * 10 - 1.5 + ex * -8, ry = (1 - sp) * -40 + ex * 30;
    const fl = Math.sin(lt * 3.2) * 1.2;   // gentle float
    s.note.style.transform = `translateX(${x.toFixed(1)}px) translateY(${(fl * 4).toFixed(1)}px) rotateY(${(ry + fl).toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${(1 + 0.045 * ioSine(clamp((lt - 0.2) / 0.85))).toFixed(4)})`;
    s.note.style.filter = ex > 0.01 ? `blur(${(ex * 10).toFixed(2)}px)` : "none";
    s.note.style.opacity = clamp(sp * 3).toFixed(3);
    // live portrait (head-framed)
    L.frameEl(s.pf);
    const [hx, ht, hw, chin] = k.head, sc = 4.6, cx = hx, cy = (ht + chin) / 2 + 70;
    s.pf.style.backgroundSize = `${(1080 * sc / 4.36).toFixed(1)}px ${(1920 * sc / 4.36).toFixed(1)}px`;
    const bw = 1080 * sc / 4.36, bh = 1920 * sc / 4.36;
    s.pf.style.backgroundPosition = `${(196 - cx / 1080 * bw).toFixed(1)}px ${(252 - cy / 1920 * bh).toFixed(1)}px`;
    // serial rolls then locks
    const roll = clamp((lt - 0.2) / 0.45), r = rng(Math.floor(lt * 30) + 7);
    const target = s.serial;
    const ser = [...target].map((c, i) => (/\d/.test(c) && roll < 1 && i / target.length >= roll * 0.9) ? String(Math.floor(r() * 10)) : c).join("");
    txt(s.serA, ser); txt(s.serB, ser);
    // foil glint passes
    const gp = ioCubic(clamp((lt - 0.48) / 0.42));
    s.foil.style.transform = s.foil2.style.transform = `translateX(${(gp * 1300).toFixed(1)}px) rotate(18deg)`;
  },
});
