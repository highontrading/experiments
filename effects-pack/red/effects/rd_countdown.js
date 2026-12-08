// Countdown: a film-leader 3-2-1 lands over his chest. Ink disc, ivory hairline rings and cross, a champagne sweep hand
// wiping a lacquer sector each second, Instrument Serif numerals, then the disc irises shut.
FX.def("rd_countdown", {
  name: "Countdown", cat: "data",
  desc: "A film-leader countdown lands over the shot: hairline rings and crosshair, a champagne sweep hand wiping each second, serif numerals ticking 3, 2, 1, then the disc irises shut.",
  use: "Openers, drops and 'here we go' beats: anything that needs a cinematic three-second build in one.",
  needs: [],
  params: { from: 3 },
  pre: 0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-tick2", 0.1, -14], ["pv-tick2", 0.4, -14], ["pv-tick2", 0.7, -13], ["pv-thump", 1.0, -13], ["pv-reverse", 1.02, -22]],
  setup(L) {
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1410px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:16px"></div>Leader · Reel 06<br><span style="color:var(--muted)" class="tc">00:00:00:00</span>`;
    return { lab, tc: lab.querySelector(".tc") };
  },
  frame(k, L, s) {
    const c = L.cf, CX = 540, CY = 1010;
    const lt = k.lt;
    const a = k.inn(0.22, oExpo);
    const ex = clamp((lt - 1.0) / 0.22);            // iris shut
    const exE = iCubic(ex), exO = oExpo(ex);
    const seg = 0.3, start = 0.1;
    const idx = clamp(Math.floor((lt - start) / seg), 0, 2);
    const sp = clamp((lt - start - idx * seg) / seg); // sweep progress in this second
    const num = 3 - idx;
    // film flicker + gate weave (deterministic)
    const r = rng(k.F * 31 + 7);
    const fl = (r() - 0.5) * 0.06 * a * (1 - exO);
    const wx = (r() - 0.5) * 1.6 * (1 - exO), wy = (r() - 0.5) * 1.6 * (1 - exO);
    L.video({ filter: `brightness(${(1 - 0.2 * a * (1 - exE) + fl).toFixed(3)}) contrast(${(1 + 0.06 * a * (1 - exE)).toFixed(3)})` });
    c.save();
    c.translate(wx, wy);
    // full-frame hairline cross
    const ext = oQuint(clamp(lt / 0.3)) * (1 - exO);
    c.strokeStyle = `rgba(242,237,227,${(0.32 * (1 - exE)).toFixed(3)})`; c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(CX - 600 * ext, CY); c.lineTo(CX + 600 * ext, CY);
    c.moveTo(CX, CY - 1000 * ext); c.lineTo(CX, CY + 1000 * ext);
    c.stroke();
    // disc
    const sc = (0.82 + 0.18 * a) * (1 - exE);
    const R = 250 * sc;
    if (R > 1) {
      c.globalAlpha = Math.min(1, a * 1.4);
      c.fillStyle = "rgba(11,7,8,.86)";
      c.shadowColor = "rgba(20,0,4,.6)"; c.shadowBlur = 60; c.shadowOffsetY = 24;
      c.beginPath(); c.arc(CX, CY, R, 0, Math.PI * 2); c.fill();
      c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
      // lacquer sector already swept this second
      const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * ioSine(sp) * (lt >= start ? 1 : 0);
      c.fillStyle = "rgba(110,16,27,.92)";
      c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, R, a0, a1); c.closePath(); c.fill();
      // inner rings
      c.strokeStyle = "rgba(242,237,227,.85)"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(CX, CY, R, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = "rgba(242,237,227,.35)";
      c.beginPath(); c.arc(CX, CY, R * 0.78, 0, Math.PI * 2); c.stroke();
      // outer rings draw on
      const dr = oQuint(clamp(lt / 0.35));
      c.strokeStyle = "rgba(242,237,227,.75)"; c.lineWidth = 1.5;
      c.beginPath(); c.arc(CX, CY, (R + 52) + exO * 120, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * dr); c.stroke();
      c.strokeStyle = "rgba(242,237,227,.3)";
      c.beginPath(); c.arc(CX, CY, (R + 70) + exO * 160, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * dr); c.stroke();
      // ticks around the outer ring (every 6 deg, long every 30)
      for (let i = 0; i < 60; i++) {
        if (i / 60 > dr) break;
        const an = -Math.PI / 2 + i / 60 * Math.PI * 2, lg = i % 5 === 0;
        const r0 = R + 52 + exO * 120, r1 = r0 - (lg ? 16 : 8);
        c.strokeStyle = lg ? "rgba(242,237,227,.8)" : "rgba(242,237,227,.4)"; c.lineWidth = lg ? 2 : 1.2;
        c.beginPath(); c.moveTo(CX + Math.cos(an) * r0, CY + Math.sin(an) * r0); c.lineTo(CX + Math.cos(an) * r1, CY + Math.sin(an) * r1); c.stroke();
      }
      // cross inside the disc, brighter
      c.strokeStyle = "rgba(242,237,227,.55)"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(CX - R, CY); c.lineTo(CX + R, CY); c.moveTo(CX, CY - R); c.lineTo(CX, CY + R); c.stroke();
      // numeral
      const np = clamp((lt - start - idx * seg) / 0.14);
      const nIn = lt >= start ? oExpo(np) : 0;
      const nScale = (1.14 - 0.14 * nIn) * sc;
      c.save();
      c.translate(CX, CY + 8 * sc);
      c.scale(nScale, nScale);
      c.globalAlpha = Math.min(1, a * 1.4) * (lt >= start ? 0.3 + 0.7 * nIn : 0) * (1 - exE);
      c.fillStyle = "#F2EDE3"; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "italic 400 330px Serif";
      c.shadowColor = "rgba(20,0,4,.5)"; c.shadowBlur = 24;
      c.fillText(String(num), 0, 6);
      c.restore();
      c.globalAlpha = Math.min(1, a * 1.4);
      // sweep hand: champagne, the one accent
      if (lt >= start && ex < 1) {
        c.strokeStyle = "#E6CF9F"; c.lineWidth = 3; c.lineCap = "round";
        c.shadowColor = "rgba(230,207,159,.55)"; c.shadowBlur = 14;
        c.beginPath(); c.moveTo(CX, CY); c.lineTo(CX + Math.cos(a1) * (R + 60), CY + Math.sin(a1) * (R + 60)); c.stroke();
        c.shadowBlur = 0; c.shadowColor = "transparent";
        c.fillStyle = "#E6CF9F";
        c.beginPath(); c.arc(CX, CY, 7, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;
    }
    // two faint film scratches
    const sa = 0.14 * a * (1 - exE) * (r() > 0.35 ? 1 : 0.3);
    c.strokeStyle = `rgba(242,237,227,${sa.toFixed(3)})`; c.lineWidth = 1;
    const sx1 = 180 + r() * 40, sx2 = 870 + r() * 30;
    c.beginPath(); c.moveTo(sx1, 360); c.lineTo(sx1 + 4, 1560); c.moveTo(sx2, 520); c.lineTo(sx2 - 3, 1480); c.stroke();
    c.restore();
    // timecode label
    const la = k.env(0.3, 0.2, oExpo);
    txt(s.tc, `00:00:0${num}:${String(Math.floor(sp * 24)).padStart(2, "0")}`);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 20).toFixed(1)}px)`);
    L.cam({ s: 1 + 0.02 * ioSine(k.p) });
  },
});
