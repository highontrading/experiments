// Postage Stamp: the shot shrinks into a perforated postage stamp on a cream airmail envelope; a postmark thumps on.
FX.def("pk_postage-stamp", {
  name: "Postage Stamp", cat: "frame",
  desc: "The live shot shrinks into a perforated postage stamp with a printed value and caption, lying on a cream airmail envelope, then a wine-ink postmark with wavy cancellation lines thumps across its corner before the stamp opens back out to full frame.",
  use: "Travel, 'greetings from', drops and announcements: whenever a moment should feel sent, collected or official.",
  needs: [],
  params: { value: "1,20", caption: "Blush Atelier", city: "PARIS · VIBE FX · 08 DEC 2026 ·" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["paper", 0.16, -15], ["pv-thump", 0.5, -11], ["paper", 0.52, -20, 0.4], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const P = this.params;
    // envelope: cream paper with fibre, airmail chevron edging in claret/rose (pre-rendered once)
    const env = document.createElement("canvas"); env.width = 1080; env.height = 1920;
    const g = env.getContext("2d");
    const eg = g.createLinearGradient(0, 0, 1080, 1920); eg.addColorStop(0, "#FFF8F1"); eg.addColorStop(1, "#F6E7DD");
    g.fillStyle = eg; g.fillRect(0, 0, 1080, 1920);
    const r = rng(77);
    for (let i = 0; i < 2600; i++) {   // paper fibres
      const x = r() * 1080, y = r() * 1920, a = r() * Math.PI, l = 6 + r() * 22;
      g.strokeStyle = `rgba(${150 + r() * 40 | 0},${90 + r() * 30 | 0},${80 + r() * 20 | 0},${(0.03 + r() * 0.06).toFixed(3)})`;
      g.lineWidth = 0.6 + r() * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
    }
    const stripe = 26;   // airmail edging: slanted claret / rose / cream bars
    g.save(); g.beginPath(); g.rect(0, 0, 1080, 1920); g.rect(stripe, stripe, 1080 - 2 * stripe, 1920 - 2 * stripe); g.clip("evenodd");
    for (let i = -80; i < 120; i++) { g.fillStyle = i % 2 ? "#8E2440" : "#E6A3AC";
      g.beginPath(); const x = i * 44; g.moveTo(x, 0); g.lineTo(x + 22, 0); g.lineTo(x + 22 + 1920 * 0.55, 1920); g.lineTo(x + 1920 * 0.55, 1920); g.fill(); }
    g.restore();
    g.strokeStyle = "rgba(142,36,64,.25)"; g.lineWidth = 1; g.strokeRect(stripe + 10.5, stripe + 10.5, 1080 - 2 * stripe - 21, 1920 - 2 * stripe - 21);
    // stamp paper grain tile
    const tile = document.createElement("canvas"); tile.width = tile.height = 128;
    const tg = tile.getContext("2d"); tg.fillStyle = "#FFFCF8"; tg.fillRect(0, 0, 128, 128);
    const r2 = rng(5); for (let i = 0; i < 900; i++) { tg.fillStyle = `rgba(150,100,90,${(r2() * 0.07).toFixed(3)})`; tg.fillRect(r2() * 128, r2() * 128, 1.2, 1.2); }
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const sc = document.createElement("canvas"); sc.width = 1080; sc.height = 1920;
    // printed type on the stamp (DOM, moves with the stamp)
    const lay = el("div", "abs", L.OV);
    lay.style.cssText = "left:0;top:0;width:0;height:0;";
    const val = el("div", "abs", lay);
    val.style.cssText = "white-space:nowrap;font:italic 400 92px/1 var(--serif);color:#FF5A1F;letter-spacing:-.01em;";
    val.innerHTML = `${P.value}<span style="font:500 24px var(--mono);letter-spacing:.14em;margin-left:8px;color:var(--wine);font-style:normal;vertical-align:48px">EUR</span>`;
    const cap = el("div", "abs", lay);
    cap.style.cssText = "white-space:nowrap;text-align:center;width:640px;";
    cap.innerHTML = `<div style="font:italic 400 56px/1 var(--serif);color:var(--wine)">${P.caption}</div>
      <div style="font:500 20px var(--mono);letter-spacing:.3em;color:var(--muted);margin-top:10px">VIBE FX · Nº 04 · 2026</div>`;
    // handwriting on the envelope
    const addr = el("div", "abs", L.OV);
    addr.style.cssText = "left:612px;top:1560px;font:400 50px/1.12 Hand;color:#3A1220;transform:rotate(-3deg);transform-origin:0 0;white-space:nowrap;";
    addr.innerHTML = "Mr. V. Effects<br>04 rue du Blush<br><span style='letter-spacing:.02em'>75003 Paris</span>";
    const avion = el("div", "abs", L.OV);
    avion.style.cssText = "left:80px;top:1580px;padding:14px 22px;border:2px solid #8E2440;border-radius:6px;font:700 22px var(--mono);letter-spacing:.24em;color:#8E2440;white-space:nowrap;transform:rotate(-4deg);";
    avion.innerHTML = "PAR AVION<div style='font:500 18px var(--mono);letter-spacing:.2em;margin-top:4px;color:rgba(142,36,64,.7)'>PRIORITAIRE</div>";
    // the postmark: double ring, circular city text, date, wavy cancellation lines; ink texture via turbulence
    let waves = ""; for (let i = 0; i < 5; i++) { let d = `M150,${-64 + i * 32}`; for (let x = 150; x <= 560; x += 10) d += ` L${x},${(-64 + i * 32 + Math.sin(x / 26) * 9).toFixed(1)}`; waves += `<path d="${d}"/>`; }
    const pm = $(`<svg width="760" height="320" viewBox="-160 -160 760 320" style="position:absolute;mix-blend-mode:multiply;overflow:visible">
      <defs><filter id="ps-ink" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="m"/>
        <feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
        <path id="ps-arc" d="M-96,0 A96,96 0 1,1 96,0 A96,96 0 1,1 -96,0"/></defs>
      <g filter="url(#ps-ink)" fill="none" stroke="#6E1A31" stroke-width="5">
        <circle r="124"/><circle r="76" stroke-width="3"/>
        <text font-family="Mono" font-weight="700" font-size="21" letter-spacing="3.2" fill="#6E1A31" stroke="none"><textPath href="#ps-arc">${P.city}</textPath></text>
        <text y="-6" text-anchor="middle" font-family="Mono" font-weight="700" font-size="30" fill="#6E1A31" stroke="none">08·XII</text>
        <text y="30" text-anchor="middle" font-family="Mono" font-weight="500" font-size="24" letter-spacing="4" fill="#6E1A31" stroke="none">2026</text>
        <g stroke-width="5" stroke-linecap="round">${waves}</g>
      </g></svg>`);
    L.OV.appendChild(pm);
    return { cv, ctx: cv.getContext("2d"), sc, sx: sc.getContext("2d"), env, pat: null, tile, lay, val, cap, addr, avion, pm };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // stamp amount: in over 0.3 s, out over the last 0.22 s
    const p = Math.min(spring(lt, 0.78, 12), 1 - k.out(0.22, ioCubic) * 1.0);
    const pc = clamp(p, 0, 1.06);
    // postmark thump shakes the stamp a little
    const th = lt - 0.5, shake = th > 0 ? Math.exp(-th * 14) * Math.sin(th * 60) : 0;
    const S = lerp(1, 0.64, pc) * (1 - 0.012 * Math.max(0, shake));
    const rot = lerp(0, -2.6, pc) * Math.PI / 180 + shake * 0.004;
    // window in world coords (full frame + margin -> portrait crop around him)
    const wx0 = lerp(-60, 72, pc), wx1 = lerp(1140, 1008, pc), wy0 = lerp(-60, 262, pc), wy1 = lerp(1980, 1660, pc);
    const wcx = (wx0 + wx1) / 2, wcy = (wy0 + wy1) / 2;
    const tcx = 540, tcy = lerp(960, 960, pc);
    // camera so the window centre lands at (tcx, tcy)
    const ox = 540, oy = 960, c = Math.cos(rot), sn = Math.sin(rot);
    const vx = S * (wcx - ox), vy = S * (wcy - oy);
    const camx = tcx - (ox + c * vx - sn * vy), camy = tcy - (oy + sn * vx + c * vy);
    L.cam({ s: S, ox, oy, x: camx, y: camy, r: rot * 180 / Math.PI });
    const hw = S * (wx1 - wx0) / 2, hh = S * (wy1 - wy0) / 2;
    const M = 30 * clamp(pc * 1.2), MB = 134 * clamp(pc * 1.2);   // paper margins (bottom caption band)
    const on = pc > 0.003;
    vis(s.cv, on); vis(s.lay, on); vis(s.addr, on); vis(s.avion, on); vis(s.pm, on);
    if (!on) return;
    // ---- stamp paper on the offscreen canvas, with perforation bites
    const sx = s.sx; sx.setTransform(1, 0, 0, 1, 0, 0); sx.clearRect(0, 0, 1080, 1920);
    sx.translate(tcx, tcy); sx.rotate(rot);
    const px0 = -hw - M, px1 = hw + M, py0 = -hh - M, py1 = hh + MB;
    if (!s.pat) s.pat = sx.createPattern(s.tile, "repeat");
    sx.fillStyle = s.pat; sx.fillRect(px0, py0, px1 - px0, py1 - py0);
    sx.globalCompositeOperation = "destination-out";
    const R = 9.5, gap = 27;
    const bite = (x, y) => { sx.beginPath(); sx.arc(x, y, R, 0, Math.PI * 2); sx.fill(); };
    const nx = Math.max(2, Math.round((px1 - px0) / gap)), ny = Math.max(2, Math.round((py1 - py0) / gap));
    for (let i = 0; i <= nx; i++) { const x = px0 + (px1 - px0) * i / nx; bite(x, py0); bite(x, py1); }
    for (let i = 0; i <= ny; i++) { const y = py0 + (py1 - py0) * i / ny; bite(px0, y); bite(px1, y); }
    sx.globalCompositeOperation = "source-over";
    // fine printed frame line around the picture
    sx.strokeStyle = "rgba(110,26,49,.55)"; sx.lineWidth = 2; sx.strokeRect(-hw - 9, -hh - 9, hw * 2 + 18, hh * 2 + 18);
    // ---- main canvas: envelope, stamp shadow, stamp, then punch the picture window
    const ctx = s.ctx; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, 1080, 1920);
    ctx.globalAlpha = 1; ctx.drawImage(s.env, 0, 0);
    ctx.save(); ctx.shadowColor = "rgba(110,26,49,.30)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18 + Math.max(0, shake) * 10;
    ctx.drawImage(s.sc, 0, 0); ctx.restore();
    ctx.globalCompositeOperation = "destination-out";
    ctx.fillStyle = "#000"; ctx.translate(tcx, tcy); ctx.rotate(rot); ctx.fillRect(-hw, -hh, hw * 2, hh * 2);
    ctx.globalCompositeOperation = "source-over";
    // printed inner vignette on the picture (ink-tinted, like a gravure print edge)
    const ig = ctx.createLinearGradient(0, -hh, 0, hh); ig.addColorStop(0, "rgba(110,26,49,.10)"); ig.addColorStop(0.2, "rgba(110,26,49,0)");
    ig.addColorStop(0.85, "rgba(110,26,49,0)"); ig.addColorStop(1, "rgba(110,26,49,.12)");
    ctx.fillStyle = ig; ctx.fillRect(-hw, -hh, hw * 2, hh * 2);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // ---- printed type rides on the stamp
    const tr = `translate(${tcx}px,${tcy}px) rotate(${rot}rad)`;
    s.lay.style.transform = tr;
    const fo = 1 - oCubic(clamp((lt - (k.d - 0.26)) / 0.1));   // everything printed leaves before the stamp opens
    const ta = clamp((lt - 0.18) / 0.2) * fo;
    s.val.style.transform = `translate(${(-hw + 26).toFixed(1)}px,${(-hh + 22).toFixed(1)}px)`;
    s.val.style.opacity = ta.toFixed(3);
    s.cap.style.transform = `translate(-320px,${(hh + 22).toFixed(1)}px)`;
    s.cap.style.opacity = ta.toFixed(3);
    const ea = clamp((lt - 0.24) / 0.25) * fo;
    fx(s.addr, ea, (1 - ea) * 4); fx(s.avion, ea, (1 - ea) * 4);
    // ---- postmark: lands with a hard press over the stamp's top-right corner
    const pp = clamp(th / 0.06), pe = fo;
    const pmx = tcx + c * (hw - 70) - sn * (-hh + 120), pmy = tcy + sn * (hw - 70) + c * (-hh + 120);
    s.pm.style.left = `${(pmx - 160).toFixed(1)}px`; s.pm.style.top = `${(pmy - 160).toFixed(1)}px`;
    s.pm.style.transformOrigin = "160px 160px";
    s.pm.style.transform = `rotate(${(-14 + (1 - pp) * -6).toFixed(2)}deg) scale(${lerp(1.22, 1, oExpo(pp)).toFixed(3)})`;
    s.pm.style.opacity = (th < 0 ? 0 : 0.95 * oCubic(pp) * pe).toFixed(3);
  },
});
