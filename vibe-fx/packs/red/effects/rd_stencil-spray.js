// Stencil Spray: an ivory stencil card slaps onto the wall beside him, two aerosol passes mist it with ink, then the card
// peels away to leave a crisp bridged stencil word with soft overspray on the crimson paper.
const FX_STENCIL_DEF = ({
  name: "Stencil Spray", cat: "text",
  desc: "An ivory stencil card slaps onto the wall beside him, two aerosol passes mist it in ink, and the card peels away to leave a crisp bridged stencil word with soft overspray.",
  use: "Street-luxury titles, drop names and brand words: a hand-made, tactile way to put one word on the set.",
  needs: ["cut"],
  params: { word: "ROUGE" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -14], ["pv-thump", 0.1, -18], ["whoosh-long", 0.18, -24], ["pv-swipe", 0.46, -22, -0.3], ["paper", 0.74, -16], ["pv-shimmer", 0.86, -24]],
  setup(L) {
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1430px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ember);margin-bottom:16px"></div>Aerosol on paper<br><span style="color:var(--muted)">Stencil · one coat</span>`;
    return { lab, built: null };
  },
});
function FX_STENCIL_BUILD() {
    const word = "ROUGE";
    const OX = 0, OY = 420, LW = 420, LH = 1160;   // local region (world px)
    const mk = () => { const c = document.createElement("canvas"); c.width = LW; c.height = LH; return c; };
    // 1. horizontal word with stencil bridges
    const hw = document.createElement("canvas"); hw.width = 1400; hw.height = 400;
    const h = hw.getContext("2d");
    const S = 238;
    h.font = `400 ${S}px Condensed`; h.textBaseline = "alphabetic"; h.fillStyle = "#000";
    const track = 14;
    let x = 20; const widths = [...word].map(ch => h.measureText(ch).width);
    const total = widths.reduce((a, b) => a + b, 0) + track * (word.length - 1);
    const base = 300;
    [...word].forEach((ch, i) => { h.fillText(ch, x, base); x += widths[i] + track; });
    // bridges: one vertical gap through each letter, slightly off-centre like a cut stencil
    h.globalCompositeOperation = "destination-out";
    x = 20; [...word].forEach((ch, i) => { const off = ch === "E" ? 0.36 : ch === "R" ? 0.56 : 0.5; h.fillRect(x + widths[i] * off - 5, 0, 10, 400); x += widths[i] + track; });
    h.globalCompositeOperation = "source-over";
    const m0 = h.measureText(word);
    const capTop = base - (m0.actualBoundingBoxAscent || S * 0.8), capH = base - capTop;
    // 2. the rotated mask in local space: reads bottom-to-top, centred on the left wall
    const CX = 162, CY = 1000 - OY;
    const M = mk(), m = M.getContext("2d");
    m.save(); m.translate(CX, CY); m.rotate(-Math.PI / 2);
    m.drawImage(hw, 20, capTop, total, capH, -total / 2, -capH / 2, total, capH);
    m.restore();
    // 3. overspray halo: blurred mask + speckle in a band around the letters
    const Hc = mk(), hc = Hc.getContext("2d");
    hc.filter = "blur(7px)"; hc.globalAlpha = 0.34; hc.drawImage(M, 0, 0); hc.filter = "none"; hc.globalAlpha = 1;
    const r = rng(4242);
    hc.fillStyle = "rgba(11,7,8,.55)";
    for (let i = 0; i < 1400; i++) {
      const px = CX + (r() - 0.5) * (capH + 70), py = CY + (r() - 0.5) * (total + 90), pr = 0.5 + r() * 1.4;
      hc.beginPath(); hc.arc(px, py, pr, 0, Math.PI * 2); hc.fill();
    }
    // 4. the stencil card (ivory, holes cut), with a printed registration mark
    const cw = capH + 92, ch = total + 120;
    const K = mk(), kc = K.getContext("2d");
    kc.fillStyle = "#ECE5D7"; kc.fillRect(CX - cw / 2, CY - ch / 2, cw, ch);
    const gr = kc.createLinearGradient(CX - cw / 2, 0, CX + cw / 2, 0);
    gr.addColorStop(0, "rgba(255,255,255,.18)"); gr.addColorStop(1, "rgba(120,90,70,.12)");
    kc.fillStyle = gr; kc.fillRect(CX - cw / 2, CY - ch / 2, cw, ch);
    kc.strokeStyle = "rgba(11,7,8,.35)"; kc.lineWidth = 1;
    kc.strokeRect(CX - cw / 2 + 10.5, CY - ch / 2 + 10.5, cw - 21, ch - 21);
    kc.save(); kc.translate(CX + cw / 2 - 26, CY + ch / 2 - 26); kc.rotate(-Math.PI / 2);
    kc.font = "500 14px Mono"; kc.fillStyle = "rgba(11,7,8,.55)"; kc.fillText("STENCIL Nº06", 0, 0); kc.restore();
    kc.globalCompositeOperation = "destination-out"; kc.drawImage(M, 0, 0); kc.globalCompositeOperation = "source-over";
    const C = mk(), P = mk(), Kt = mk();
    return { OX, OY, M, Hc, K, C, P, Kt, CX, CY, cw, ch, total, capH };
}
FX.def("rd_stencil-spray", Object.assign(FX_STENCIL_DEF, {
  frame(k, L, st) {
    L.cut(true);
    // canvases are built on the first frame, once the stencil face (Anton) is loaded
    if (!st.built) st.built = FX_STENCIL_BUILD();
    const s = Object.assign({}, st.built, { lab: st.lab });
    const lt = k.lt, c = L.cb;
    const { C, P, Kt, CX, CY, cw, ch, total } = s;
    const cc = C.getContext("2d"), pc = P.getContext("2d"), kt = Kt.getContext("2d");
    // spray progress: two passes along the word (down, then up), cone radius 118
    const q = clamp((lt - 0.16) / 0.56);
    const path = (u) => { // u 0..1 over both passes
      const y0 = CY - total / 2 - 40, y1 = CY + total / 2 + 40;
      if (u < 0.5) { const v = ioSine(u * 2); return [CX - 34 + Math.sin(v * 9) * 10, lerp(y0, y1, v)]; }
      const v = ioSine((u - 0.5) * 2); return [CX + 38 + Math.sin(v * 8) * 10, lerp(y1, y0, v)];
    };
    cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, C.width, C.height);
    const steps = q > 0 ? Math.floor(q * 140) : -1;
    for (let i = 0; i <= steps; i++) {
      const [px, py] = path(i / 140);
      const g = cc.createRadialGradient(px, py, 0, px, py, 118);
      g.addColorStop(0, "rgba(0,0,0,.34)"); g.addColorStop(0.55, "rgba(0,0,0,.16)"); g.addColorStop(1, "rgba(0,0,0,0)");
      cc.fillStyle = g; cc.fillRect(px - 118, py - 118, 236, 236);
    }
    // build density: each coat adds a + a(1 - a)
    cc.globalCompositeOperation = "source-over"; cc.drawImage(C, 0, 0); cc.drawImage(C, 0, 0);
    // paint on the wall = (letters + halo) where the spray has reached
    pc.clearRect(0, 0, P.width, P.height);
    pc.globalCompositeOperation = "source-over";
    pc.drawImage(s.Hc, 0, 0);
    pc.globalAlpha = 0.94; pc.drawImage(s.M, 0, 0); pc.globalAlpha = 1;
    pc.globalCompositeOperation = "source-in"; pc.fillStyle = "#0B0708"; pc.fillRect(0, 0, P.width, P.height);
    pc.globalCompositeOperation = "destination-in";
    pc.drawImage(C, 0, 0);
    pc.globalCompositeOperation = "source-over";
    const ex = k.out(0.2, iCubic);
    c.save();
    c.globalAlpha = 1 - ex;
    c.filter = ex > 0.01 ? `blur(${(ex * 5).toFixed(2)}px)` : "none";
    c.drawImage(P, s.OX, s.OY);
    c.filter = "none";
    c.restore();
    // the card: slaps on, gets misted, peels off up and away
    const inP = oExpo(clamp(lt / 0.16));
    const peel = clamp((lt - 0.74) / 0.22);
    if (peel < 1 && lt >= 0) {
      kt.globalCompositeOperation = "source-over";
      kt.clearRect(0, 0, Kt.width, Kt.height);
      kt.drawImage(s.K, 0, 0);
      kt.globalCompositeOperation = "source-atop";
      kt.globalAlpha = 0.5; kt.drawImage(C, 0, 0); kt.globalAlpha = 1;
      kt.globalCompositeOperation = "source-over";
      const pe = iCubic(peel);
      const lift = Math.sin(Math.PI * Math.min(1, peel * 1.4)) * 0.5 + pe;
      const tx = (1 - inP) * -380 - pe * 420, ty = -pe * 520;
      const rot = (1 - inP) * -7 + pe * -18;
      const sc = 1 + 0.03 * (1 - inP) + 0.06 * lift;
      const px = s.OX + CX - cw / 2, py = s.OY + CY + ch / 2;   // pivot: bottom-left corner
      c.save();
      c.globalAlpha = Math.min(1, inP * 2) * (1 - clamp((peel - 0.6) / 0.4));
      c.translate(px + tx, py + ty); c.rotate(rot * Math.PI / 180); c.scale(sc, sc); c.translate(-px, -py);
      c.shadowColor = "rgba(20,0,4,.55)"; c.shadowBlur = 10 + 40 * lift + 30 * (1 - inP); c.shadowOffsetX = 4 + 18 * lift; c.shadowOffsetY = 8 + 30 * lift;
      c.drawImage(Kt, s.OX, s.OY);
      c.restore();
    }
    // nozzle mist puff riding the spray path
    if (q > 0 && q < 1) {
      const [px, py] = path(q);
      const g = c.createRadialGradient(px + s.OX, py + s.OY, 0, px + s.OX, py + s.OY, 150);
      const pa = Math.sin(Math.PI * q) * 0.9 + 0.1;
      g.addColorStop(0, `rgba(11,7,8,${(0.22 * pa).toFixed(3)})`); g.addColorStop(1, "rgba(11,7,8,0)");
      c.fillStyle = g; c.fillRect(px + s.OX - 150, py + s.OY - 150, 300, 300);
      const rr = rng(k.F * 17 + 3);
      c.fillStyle = "rgba(11,7,8,.5)";
      for (let i = 0; i < 70; i++) { const an = rr() * Math.PI * 2, d = Math.sqrt(rr()) * 140; c.beginPath(); c.arc(px + s.OX + Math.cos(an) * d, py + s.OY + Math.sin(an) * d, 0.6 + rr() * 1.3, 0, Math.PI * 2); c.fill(); }
    }
    const la = k.env(0.3, 0.2, oExpo);
    fx(s.lab, la * clamp((lt - 0.7) / 0.2), 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
  },
}));
