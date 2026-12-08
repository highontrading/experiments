// Heart Monitor: an ivory ECG trace sweeps across his legs with phosphor persistence; a serif BPM readout beats with it.
FX.def("rd_heart-monitor", {
  name: "Heart Monitor", cat: "data",
  desc: "An ivory ECG trace sweeps across the frame with phosphor afterglow and a champagne write-head, while a big serif BPM readout and heart glyph beat in time with every spike.",
  use: "Nerves, excitement, 'my heart rate right now' and fitness beats: any moment that should feel alive and measured.",
  needs: [],
  params: { bpm: 72, y: 1372 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-tick", 0.0, -20], ["heartbeat", 0.2, -14], ["pv-tick2", 0.24, -24], ["pv-tick2", 0.6, -24], ["pv-tick2", 0.94, -24], ["pv-reverse", 1.04, -23]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:72px;top:396px;white-space:nowrap;color:var(--ivory)";
    card.innerHTML = `<div style="display:flex;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted)">
        <svg class="ht" width="30" height="27" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="#E6CF9F"/></svg>HR · BPM</div>
      <div style="display:flex;align-items:flex-end;gap:10px;margin-top:4px"><div class="num" style="font:400 190px/1 var(--serif);letter-spacing:-.03em;font-variant-numeric:tabular-nums">72</div></div>
      <div style="width:150px;height:1px;background:var(--hair);margin:14px 0 14px"></div>
      <div style="font:500 20px/1.8 var(--mono);letter-spacing:.22em;color:var(--muted)">SINUS RHYTHM<br>SPO₂ <span style="color:var(--ivory)">98%</span> · LEAD II</div>`;
    return { cv, g: cv.getContext("2d"), card, num: card.querySelector(".num"), ht: card.querySelector(".ht") };
  },
  frame(k, L, s) {
    const P = this.params, g = s.g, Y = P.y;
    g.clearRect(0, 0, 1080, 1920);
    const x0 = 60, x1 = 1020, beatW = 330;
    const ea = k.env(0.16, 0.18), ex = k.out(0.18, iCubic);
    // the write-head sweeps across (eased only at the very start)
    const sweep = clamp((k.lt - 0.02) / 1.0);
    const hx = x0 + (sweep * 0.94 + 0.06 * oCubic(sweep)) * (x1 - x0);
    // ECG shape at horizontal position x (one complex every beatW px)
    const ecg = (x) => {
      const u = ((x - x0 + 230) % beatW) / beatW;        // 0..1 inside the beat
      const bump = (c, w, a) => a * Math.exp(-((u - c) * (u - c)) / (2 * w * w));
      return bump(0.18, 0.025, 14) - bump(0.36, 0.008, 16) + bump(0.4, 0.011, 160) - bump(0.44, 0.01, 46) + bump(0.62, 0.04, 26);
    };
    // grid band
    g.save();
    g.globalAlpha = 0.55 * ea * (1 - ex);
    const grd = g.createLinearGradient(x0, 0, x1, 0);
    grd.addColorStop(0, "rgba(242,237,227,0)"); grd.addColorStop(0.12, "rgba(242,237,227,.10)");
    grd.addColorStop(0.88, "rgba(242,237,227,.10)"); grd.addColorStop(1, "rgba(242,237,227,0)");
    g.strokeStyle = grd; g.lineWidth = 1;
    for (let y = Y - 160; y <= Y + 120; y += 40) { g.beginPath(); g.moveTo(x0, y + 0.5); g.lineTo(x1, y + 0.5); g.stroke(); }
    for (let x = x0; x <= x1; x += 40) { g.beginPath(); g.moveTo(x + 0.5, Y - 160); g.lineTo(x + 0.5, Y + 120); g.stroke(); }
    g.restore();
    // the trace with phosphor persistence: older segments dimmer
    g.save();
    g.lineCap = "round"; g.lineJoin = "round";
    const step = 3, decay = 900;
    for (let pass = 0; pass < 2; pass++) {
      g.lineWidth = pass === 0 ? 14 : 5;
      for (let x = x0; x < hx; x += step) {
        const age = (hx - x) / decay;
        const a = Math.max(0, 1 - age) ** 1.4 * (1 - ex);
        if (a < 0.01) continue;
        g.strokeStyle = pass === 0 ? `rgba(242,226,214,${(0.10 * a).toFixed(3)})` : `rgba(246,241,232,${(0.95 * a).toFixed(3)})`;
        g.beginPath(); g.moveTo(x, Y - ecg(x)); g.lineTo(Math.min(x + step, hx), Y - ecg(Math.min(x + step, hx))); g.stroke();
      }
    }
    // write head: champagne dot with a soft halo
    const hy = Y - ecg(hx), ha = clamp(k.lt / 0.08) * (1 - ex);
    const rg = g.createRadialGradient(hx, hy, 0, hx, hy, 46);
    rg.addColorStop(0, `rgba(230,207,159,${(0.55 * ha).toFixed(3)})`); rg.addColorStop(1, "rgba(230,207,159,0)");
    g.fillStyle = rg; g.beginPath(); g.arc(hx, hy, 46, 0, Math.PI * 2); g.fill();
    g.fillStyle = `rgba(230,207,159,${ha.toFixed(3)})`; g.beginPath(); g.arc(hx, hy, 7, 0, Math.PI * 2); g.fill();
    g.restore();
    // beats: when the head passes an R peak
    const rPeaks = []; for (let x = x0; x <= x1; x += 1) { const u = ((x - x0 + 230) % beatW) / beatW; if (Math.abs(u - 0.4) < 0.0016) rPeaks.push(x); }
    let since = 9, count = 0;
    rPeaks.forEach(px => { if (hx >= px) { count++; since = Math.min(since, (hx - px) / ((x1 - x0) / 1.0)); } });
    const kick = count ? Math.exp(-since * 9) : 0;
    // readout
    const ca = k.env(0.28, 0.18, oExpo);
    fx(s.card, ca, (1 - ca) * 6, `translateY(${((1 - ca) * 24).toFixed(1)}px)`);
    txt(s.num, String(P.bpm + Math.max(0, count - 1) * 2));
    s.num.style.transform = `scale(${(1 + 0.05 * kick).toFixed(4)})`; s.num.style.transformOrigin = "0 80%";
    s.ht.style.transform = `scale(${(1 + 0.35 * kick).toFixed(3)})`;
    L.cam({ s: 1 + 0.008 * kick * (1 - ex), oy: 960, ox: 540 });
  },
});
