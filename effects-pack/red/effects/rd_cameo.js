// Cameo: the frame irises into an oval brooch on oxblood velvet. Inside a beaded gold bezel, he becomes a carved ivory
// relief on lacquer, lit by a raking light that travels across the carving.
FX.def("rd_cameo", {
  name: "Cameo", cat: "frame",
  desc: "The shot irises into a gold-bezelled oval brooch on oxblood velvet, and he becomes a carved ivory relief on lacquer, lit by a raking light that glides across the carving.",
  use: "Portrait beats, heritage or 'timeless' moments and profile shots: turns any pose into an heirloom.",
  needs: ["cut", "head"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-glass", 0.16, -17], ["pv-shimmer", 0.4, -21], ["pv-reverse", 0.96, -20]],
  setup(L) {
    const defs = el("div", "abs", L.OV); defs.style.cssText = "left:0;top:0;width:0;height:0;overflow:hidden;";
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="rdCameo" x="-6%" y="-6%" width="112%" height="112%" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 1 0" result="lum"/>
        <feComponentTransfer in="lum" result="ivory">
          <feFuncR type="linear" slope="0.42" intercept="0.60"/>
          <feFuncG type="linear" slope="0.44" intercept="0.54"/>
          <feFuncB type="linear" slope="0.46" intercept="0.46"/>
        </feComponentTransfer>
        <feGaussianBlur in="SourceAlpha" stdDeviation="7" result="ab"/>
        <feGaussianBlur in="lum" stdDeviation="1.6" result="lb"/>
        <feComposite in="lb" in2="ab" operator="arithmetic" k1="0" k2="0.35" k3="1" k4="0" result="bump0"/>
        <feColorMatrix in="bump0" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1 0 0 0 0" result="bump"/>
        <feDiffuseLighting in="ab" surfaceScale="9" diffuseConstant="1.05" lighting-color="#FFF8EE" result="lit">
          <feDistantLight id="rdCameoLight" azimuth="225" elevation="48"/>
        </feDiffuseLighting>
        <feBlend in="ivory" in2="lit" mode="multiply" result="shaded"/>
        <feComposite in="shaded" in2="SourceAlpha" operator="in" result="carved"/>
        <feDropShadow in="carved" dx="0" dy="7" stdDeviation="7" flood-color="#14000A" flood-opacity=".65"/>
      </filter></defs></svg>`;
    const lac = el("div", "abs", L.IB);
    lac.style.cssText = "left:-400px;top:-400px;width:1880px;height:2720px;background:radial-gradient(40% 32% at 50% 40%, #8E1B27 0%, #6E101B 55%, #4A0A13 100%);";
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:0;width:1080px;top:1372px;text-align:center;font:500 22px/1.8 var(--mono);letter-spacing:.3em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `Carved shell<br><span style="color:var(--muted)">Nº 07 · Rouge Noir</span>`;
    return { lac, cv, lab, light: defs.querySelector("#rdCameoLight") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const a = k.inn(0.34, oExpo), ex = k.out(0.26, ioCubic);
    const v = a * (1 - ex);
    const [hx, ht, hw, hc] = k.head;
    // camera: push into a bust, then return
    const cs = 1 + 0.36 * v;
    L.cam({ s: cs, ox: hx, oy: (ht + hc) / 2, y: 210 * v, x: (540 - hx) * v });
    // relief: lacquer ground + carved ivory figure
    const iv = ioSine(clamp((v - 0.45) / 0.45));
    L.cut(true, { filter: "url(#rdCameo)", opacity: iv });
    fx(s.lac, iv, 0);
    s.light.setAttribute("azimuth", (200 + 120 * ioSine(clamp((lt - 0.15) / 0.9))).toFixed(1));
    // velvet surround with an oval opening + gold bezel
    const c = s.cv.getContext("2d");
    c.clearRect(0, 0, 1080, 1920);
    const CX = 540, CY = 866, RX = 326, RY = 420;
    const open = 1 + 1.6 * (1 - v);                 // iris: huge -> brooch size -> huge
    const rx = RX * open, ry = RY * open;
    c.save();
    c.globalAlpha = clamp(v * 1.6);
    const vg = c.createRadialGradient(CX, CY, 200, CX, CY, 1300);
    vg.addColorStop(0, "#3C0A13"); vg.addColorStop(0.5, "#24050B"); vg.addColorStop(1, "#0E0204");
    c.fillStyle = vg;
    c.beginPath(); c.rect(0, 0, 1080, 1920); c.ellipse(CX, CY, rx, ry, 0, 0, Math.PI * 2); c.fill("evenodd");
    // recess shadow just inside the opening
    c.save(); c.beginPath(); c.ellipse(CX, CY, rx, ry, 0, 0, Math.PI * 2); c.clip();
    c.shadowColor = "rgba(14,0,4,.85)"; c.shadowBlur = 40; c.lineWidth = 30; c.strokeStyle = "rgba(14,0,4,.8)";
    c.beginPath(); c.ellipse(CX, CY, rx + 15, ry + 15, 0, 0, Math.PI * 2); c.stroke(); c.restore();
    c.restore();
    const ba = clamp((v - 0.35) / 0.65);
    if (ba > 0) {
      c.save();
      c.globalAlpha = ba;
      const bs = 1 + 0.05 * (1 - oCubic(ba));
      c.translate(CX, CY); c.scale(bs, bs); c.translate(-CX, -CY);
      // cast shadow of the bezel on velvet
      c.shadowColor = "rgba(8,0,2,.7)"; c.shadowBlur = 30; c.shadowOffsetY = 14;
      const glint = ioSine(clamp((lt - 0.3) / 0.7));
      const gx = lerp(CX - RX - 200, CX + RX + 200, glint);
      const gg = c.createLinearGradient(gx - 380, CY - 300, gx + 380, CY + 300);
      gg.addColorStop(0, "#7A5A2E"); gg.addColorStop(0.35, "#B8925A"); gg.addColorStop(0.5, "#F3E2B8"); gg.addColorStop(0.65, "#B8925A"); gg.addColorStop(1, "#6E5028");
      c.strokeStyle = gg; c.lineWidth = 24;
      c.beginPath(); c.ellipse(CX, CY, RX + 12, RY + 12, 0, 0, Math.PI * 2); c.stroke();
      c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
      // engraved edges
      c.lineWidth = 1.5; c.strokeStyle = "rgba(40,22,6,.85)";
      c.beginPath(); c.ellipse(CX, CY, RX, RY, 0, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.ellipse(CX, CY, RX + 24, RY + 24, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "rgba(255,240,205,.55)";
      c.beginPath(); c.ellipse(CX, CY, RX + 6, RY + 6, 0, Math.PI, Math.PI * 1.9); c.stroke();
      // beaded outer ring
      const N = 120;
      for (let i = 0; i < N; i++) {
        const an = i / N * Math.PI * 2, x = CX + Math.cos(an) * (RX + 36), y = CY + Math.sin(an) * (RY + 36);
        const hl = 0.5 + 0.5 * Math.cos(an + Math.PI * 0.75 - glint * 2.5);
        const bg2 = c.createRadialGradient(x - 1.5, y - 1.5, 0.5, x, y, 6);
        bg2.addColorStop(0, `rgba(250,236,200,${(0.6 + 0.4 * hl).toFixed(3)})`); bg2.addColorStop(0.6, "#A8844E"); bg2.addColorStop(1, "#5E4422");
        c.fillStyle = bg2; c.beginPath(); c.arc(x, y, 5.5, 0, Math.PI * 2); c.fill();
      }
      // pendant bail
      c.lineWidth = 9; c.strokeStyle = gg;
      c.beginPath(); c.ellipse(CX, CY - RY - 52, 16, 19, 0, 0, Math.PI * 2); c.stroke();
      c.restore();
    }
    const la = clamp((lt - 0.3) / 0.25) * (1 - k.out(0.3, oCubic));
    fx(s.lab, oCubic(la), 0, `translateY(${((1 - oCubic(la)) * 16).toFixed(1)}px)`);
    s.cv.style.display = v > 0.001 ? "block" : "none";
  },
});
