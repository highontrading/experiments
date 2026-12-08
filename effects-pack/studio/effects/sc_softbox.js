// Softbox Flash: two studio softboxes on light stands glide in from the sides of the set (standing on the floor,
// behind him, angled toward him), fire a strobe that spikes the exposure with spill from both sides, then glide out.
FX.def("sc_softbox", {
  name: "Softbox Flash", cat: "decor",
  desc: "Two studio softboxes on light stands glide into the set from both sides, angled in toward him with foreshortened fabric bodies and glowing diffusers, then fire a crisp strobe that spikes the exposure with soft spill from both sides before they glide back out.",
  use: "Photoshoot, behind-the-scenes, 'lights, camera' or glow-up moments; a punchy accent for a reveal or a key line.",
  needs: ["cut"],
  params: { readout: "1/250 · f/8 · ISO 100" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, 0], ["pv-thump", 0.26, -20, 0], ["pv-riser", 0.22, -26, 0], ["camera-flash", 0.46, -13, 0], ["pv-glow", 0.5, -21, 0], ["pv-swipe", 0.94, -20, 0]],
  setup(L) {
    const P = this.params;
    const tag = el("div", "pill abs", L.OV);
    tag.style.cssText += "left:72px;top:392px;padding:12px 22px;gap:12px;";
    tag.innerHTML = `<span class="dot"></span><span style="font:500 21px var(--mono);letter-spacing:.16em;color:var(--ink)">STROBE · ${P.readout}</span>`;
    const spill = el("div", "abs", L.OV);
    spill.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;" +
      "background:radial-gradient(55% 34% at 22% 38%,rgba(255,255,255,.95),rgba(240,246,250,.3) 55%,rgba(255,255,255,0) 85%),radial-gradient(50% 32% at 82% 38%,rgba(255,255,255,.85),rgba(240,246,250,.25) 55%,rgba(255,255,255,0) 85%)";
    return { tag, spill };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const gin = oQuint(clamp(lt / 0.32)), gout = iCubic(clamp((lt - (d - 0.22)) / 0.2));
    const slide = (1 - gin) + gout;
    const FL = 0.46, fq = lt - FL;
    const flash = fq < 0 ? 0 : (fq < 0.066 ? 1 : Math.exp(-(fq - 0.066) * 9));   // 2-frame spike, then decay
    const model = 0.55 + 0.25 * clamp(lt / 0.3);
    const c = L.cb;
    // f = +1 box on the left aiming right, -1 box on the right aiming left
    const box = (x0, y0, f, off) => {
      const X = x0 + off;
      c.save();
      // ---- stand
      const px = X - 40 * f, footY = 1478;
      [[px - 70, footY + 6], [px + 68, footY + 4], [px + 6 * f, footY - 24]].forEach(([x, y]) => {
        const g = c.createRadialGradient(x, y, 1, x, y, 30); g.addColorStop(0, "rgba(38,56,70,.36)"); g.addColorStop(1, "rgba(38,56,70,0)");
        c.fillStyle = g; c.beginPath(); c.ellipse(x, y, 30, 8, 0, 0, 7); c.fill(); });
      const pg = c.createRadialGradient(px + 40 * f, footY - 2, 4, px + 40 * f, footY - 2, 150); pg.addColorStop(0, "rgba(38,56,70,.14)"); pg.addColorStop(1, "rgba(38,56,70,0)");
      c.fillStyle = pg; c.beginPath(); c.ellipse(px + 40 * f, footY - 2, 150, 20, 0, 0, 7); c.fill();
      c.lineCap = "round";
      const leg = c.createLinearGradient(0, 1300, 0, footY); leg.addColorStop(0, "#27323C"); leg.addColorStop(1, "#151B22");
      c.strokeStyle = leg; c.lineWidth = 5;
      [[px - 70, footY], [px + 68, footY - 2], [px + 6 * f, footY - 28]].forEach(([x, y]) => { c.beginPath(); c.moveTo(px, 1300); c.lineTo(x, y); c.stroke(); });
      const pole = c.createLinearGradient(px - 5, 0, px + 5, 0); pole.addColorStop(0, "#5A6A76"); pole.addColorStop(.45, "#27323C"); pole.addColorStop(1, "#121820");
      c.fillStyle = pole; c.fillRect(px - 5, y0 + 30, 10, 1300 - y0 - 30);
      c.fillStyle = "#151B22"; c.beginPath(); c.roundRect(px - 8, 1040, 16, 20, 3); c.fill(); c.beginPath(); c.roundRect(px - 9, 1294, 18, 14, 3); c.fill();
      // yoke + speed ring
      const RX = X - 118 * f;
      c.strokeStyle = "#1B232C"; c.lineWidth = 7; c.beginPath(); c.moveTo(px, y0 + 60); c.lineTo(RX + 6 * f, y0 + 4); c.stroke();
      // ---- softbox geometry (diffuser angled ~35 deg toward him: its near edge is taller than its far edge)
      const W = 128, H0 = 170, H1 = 128;
      const nx = X, fx2 = X + W * f;
      const n0 = [nx, y0 - H0], n1 = [nx, y0 + H0], f0 = [fx2, y0 - H1 + 6], f1 = [fx2, y0 + H1 + 6];
      const r0 = [RX, y0 - 34], r1 = [RX, y0 + 34];
      // underside panel (box sits above camera height, so we see beneath it)
      const ug = c.createLinearGradient(0, y0, 0, y0 + H0); ug.addColorStop(0, "#151B22"); ug.addColorStop(1, "#27323C");
      c.fillStyle = ug; c.beginPath(); c.moveTo(...n1); c.lineTo(...f1); c.lineTo(r1[0] + 30 * f, r1[1] + 4); c.lineTo(...r1); c.closePath(); c.fill();
      // side panel (faces the camera, lit from screen-left with a soft sheen)
      const sg = c.createLinearGradient(RX, 0, nx, 0);
      sg.addColorStop(0, "#1B232C"); sg.addColorStop(.6, f > 0 ? "#3E4C58" : "#2A3540"); sg.addColorStop(1, f > 0 ? "#32404B" : "#222C35");
      c.fillStyle = sg; c.beginPath(); c.moveTo(...n0); c.lineTo(...r0); c.lineTo(...r1); c.lineTo(...n1); c.closePath(); c.fill();
      // top panel sliver
      c.fillStyle = "#2E3B46"; c.beginPath(); c.moveTo(...n0); c.lineTo(...f0); c.lineTo(r0[0] + 30 * f, r0[1] - 4); c.lineTo(...r0); c.closePath(); c.fill();
      // seams to the ring
      c.strokeStyle = "rgba(255,255,255,.08)"; c.lineWidth = 1.2;
      [[nx, y0 - H0 * .5], [nx, y0], [nx, y0 + H0 * .5]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y); c.lineTo(RX, y0 + (y - y0) * 0.2); c.stroke(); });
      // sheen streak along the side panel
      const sh = c.createLinearGradient(0, y0 - H0, 0, y0 + H0); sh.addColorStop(0, "rgba(255,255,255,0)"); sh.addColorStop(.3, "rgba(255,255,255,.10)"); sh.addColorStop(.55, "rgba(255,255,255,0)");
      c.fillStyle = sh; c.beginPath(); c.moveTo(...n0); c.lineTo(...r0); c.lineTo(...r1); c.lineTo(...n1); c.closePath(); c.fill();
      c.fillStyle = "#121820"; c.beginPath(); c.roundRect(RX - 9 * f - 7, y0 - 26, 14, 52, 4); c.fill();
      // ---- diffuser: soft white fabric with a centre hot-spot and edge falloff
      const quad = () => { c.beginPath(); c.moveTo(...n0); c.lineTo(...f0); c.lineTo(...f1); c.lineTo(...n1); c.closePath(); };
      if (flash > 0.02) { c.save(); c.shadowColor = `rgba(255,255,255,${(0.9 * flash).toFixed(3)})`; c.shadowBlur = 140 * flash; quad(); c.fillStyle = "#FFFFFF"; c.fill(); c.restore(); }
      const lum = clamp(model + flash * 0.5, 0, 1);
      quad(); c.fillStyle = `rgb(${Math.round(196 + 59 * lum)},${Math.round(206 + 49 * lum)},${Math.round(212 + 43 * lum)})`; c.fill();
      c.save(); quad(); c.clip();
      const cx = (nx + fx2) / 2, hs = c.createRadialGradient(cx, y0 - 10, 8, cx, y0, 190);
      hs.addColorStop(0, `rgba(255,255,255,${(0.75 + 0.25 * flash).toFixed(3)})`); hs.addColorStop(.55, "rgba(255,255,255,.15)"); hs.addColorStop(1, `rgba(120,140,152,${(0.5 * (1 - flash)).toFixed(3)})`);
      c.fillStyle = hs; c.fillRect(Math.min(nx, fx2), y0 - H0, W, H0 * 2);
      c.restore();
      // recessed rim: thin graphite edge with an inner light line (no heavy outline)
      quad(); c.strokeStyle = "#1B232C"; c.lineWidth = 4; c.stroke();
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1;
      c.beginPath(); c.moveTo(nx + 4 * f, y0 - H0 + 6); c.lineTo(fx2 - 4 * f, y0 - H1 + 11); c.stroke();
      c.restore();
    };
    box(250, 700, 1, -560 * slide);
    box(818, 690, -1, 520 * slide);
    // the strobe: exposure spike on him and the set + directional spill from both boxes
    if (flash > 0.002) L.video({ filter: `brightness(${(1 + 0.55 * flash).toFixed(3)}) contrast(${(1 - 0.12 * flash).toFixed(3)}) saturate(${(1 - 0.2 * flash).toFixed(3)})` });
    s.spill.style.opacity = (0.6 * flash).toFixed(3);
    const ta = k.env(0.26, 0.18, oExpo);
    fx(s.tag, ta, (1 - ta) * 5, `translateY(${((1 - ta) * 14).toFixed(1)}px)`);
  },
});
