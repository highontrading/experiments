// Marching Ants: a lasso cursor traces a selection around him and the chair, marching ants crawl along the outline, then the
// selection lifts off the backdrop with a soft drop shadow and settles back.
FX.def("sc_marching-ants", {
  name: "Marching Ants", cat: "ui",
  desc: "A lasso cursor sweeps around him and the walnut chair, leaving a crawling marching-ants selection; a small Layer from Selection chip appears and the selection lifts off the backdrop with a soft drop shadow before settling back.",
  use: "Editing, AI cut-out and 'pick this out' moments, design tutorials, or any beat where the subject is singled out from the scene.",
  needs: ["cut", "plate"],
  params: { chip: "Layer from selection" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -20, -0.2], ["pv-typing", 0.06, -24, 0], ["pv-click", 0.48, -17, 0.1], ["pv-pop2", 0.56, -18, 0.1], ["pv-glass", 0.62, -21, 0], ["pv-thump", 0.96, -21, 0]],
  setup(L) {
    const X0 = 60, Y0 = 440, X1 = 940, Y1 = 1700, BW = X1 - X0, BH = Y1 - Y0;
    const m = document.createElement("canvas"); m.width = BW; m.height = BH; const mx = m.getContext("2d", { willReadFrequently: true });
    const ed = document.createElement("canvas"); ed.width = BW; ed.height = BH; const edx = ed.getContext("2d");
    const st = document.createElement("canvas"); st.width = 16; st.height = 16; const sx = st.getContext("2d");
    sx.fillStyle = "#F7F9FA"; sx.fillRect(0, 0, 16, 16); sx.strokeStyle = "#121820"; sx.lineWidth = 5.6;
    for (let o = -16; o <= 32; o += 16) { sx.beginPath(); sx.moveTo(o, 0); sx.lineTo(o + 16, 16); sx.stroke(); }
    const tmp = document.createElement("canvas"); tmp.width = BW; tmp.height = BH; const tx = tmp.getContext("2d");
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:48px;height:48px;filter:drop-shadow(0 6px 10px rgba(38,56,70,.35))";
    cur.innerHTML = `<svg width="48" height="48" viewBox="0 0 48 48"><ellipse cx="26" cy="16" rx="15" ry="9" fill="none" stroke="#fff" stroke-width="6"/><ellipse cx="26" cy="16" rx="15" ry="9" fill="none" stroke="#121820" stroke-width="2.6"/>
      <path d="M14 22 C10 28, 14 32, 10 40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M14 22 C10 28, 14 32, 10 40" fill="none" stroke="#121820" stroke-width="2.6" stroke-linecap="round"/><circle cx="10" cy="41" r="3.2" fill="#B8703F" stroke="#fff" stroke-width="1.5"/></svg>`;
    const chip = el("div", "abs", L.OV);
    chip.style.cssText = "left:96px;top:398px;display:flex;align-items:center;gap:14px;padding:13px 22px 13px 16px;border-radius:999px;background:rgba(248,250,251,.86);border:1px solid rgba(255,255,255,.9);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 14px 32px rgba(38,56,70,.22);font:600 24px var(--sans);color:var(--ink);white-space:nowrap";
    chip.innerHTML = `<svg width="26" height="26" viewBox="0 0 26 26"><rect x="3" y="3" width="20" height="20" rx="4" fill="none" stroke="#121820" stroke-width="2" stroke-dasharray="4 3"/><rect x="8" y="8" width="10" height="10" rx="2" fill="#27323C"/></svg>${this.params.chip}<span style="font:500 20px var(--mono);letter-spacing:.12em;color:var(--slate)">⌘J</span>`;
    return { X0, Y0, X1, Y1, BW, BH, m, mx, ed, edx, st, tmp, tx, cur, chip, imgs: new Map() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, F = k.F;
    const CX = 500, CY = 1060;
    // lasso sweep (angle from the top, clockwise), then lift
    const sweep = ioCubic(clamp((lt - 0.04) / 0.44)) * Math.PI * 2;
    const lift = spring(lt - 0.56, 0.62, 13) * (1 - ioCubic(clamp((lt - (d - 0.26)) / 0.24)));
    const out = clamp((lt - (d - 0.14)) / 0.12);
    const LX = -12 * lift, LY = -34 * lift, LS = 1 + 0.025 * lift;
    if (lift > 0.002) {
      L.plate(true); L.video({ hide: true });
      L.cut(true, { transform: `translate(${LX.toFixed(2)}px,${LY.toFixed(2)}px) scale(${LS.toFixed(4)})`, filter: `drop-shadow(${(16 * lift).toFixed(1)}px ${(30 * lift).toFixed(1)}px ${(26 * lift).toFixed(1)}px rgba(38,56,70,${(0.42 * lift).toFixed(3)}))` });
      // contact shadows on the floor stay behind, soft
    }
    fx(s.chip, oCubic(clamp((lt - 0.5) / 0.16)) * (1 - out), 0, `translateY(${((1 - oQuint(clamp((lt - 0.5) / 0.24))) * 16).toFixed(1)}px)`);
    const ca = clamp((lt - 0.02) / 0.06) * (1 - clamp((lt - 0.5) / 0.1));
    fx(s.cur, 0);
    const url = L.cutUrl(k.ft); L.need(url);
    let im = s.imgs.get(url);
    if (!im) { im = new Image(); im.src = url; s.imgs.set(url, im); if (s.imgs.size > 6) s.imgs.delete(s.imgs.keys().next().value); }
    s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      const { BW, BH, X0, Y0 } = s;
      // dilated, smoothed mask -> 2 px outline
      const m = s.mx; m.clearRect(0, 0, BW, BH); m.filter = "blur(7px)"; m.drawImage(im, -X0, -Y0, W, H); m.filter = "none";
      const a = m.getImageData(0, 0, BW, BH).data;
      const o = s.edx.createImageData(BW, BH), od = o.data;
      const IN = (i) => a[i * 4 + 3] > 26;
      let bx = 0, by = 0, bestA = -1;
      for (let y = 1; y < BH - 1; y++) for (let x = 1; x < BW - 1; x++) {
        const i = y * BW + x; if (!IN(i)) continue;
        if (IN(i - 1) && IN(i + 1) && IN(i - BW) && IN(i + BW)) continue;
        const wx = x + X0, wy = y + Y0;
        let ang = Math.atan2(wx - CX, -(wy - CY)); if (ang < 0) ang += Math.PI * 2;
        if (ang > sweep) continue;
        if (ang > bestA && sweep < Math.PI * 2 - 0.01) { bestA = ang; bx = wx; by = wy; }
        od[i * 4 + 3] = 255;
      }
      s.edx.putImageData(o, 0, 0);
      // thicken to 2 px and fill with a moving stripe = marching ants
      const t = s.tx; t.globalCompositeOperation = "source-over"; t.clearRect(0, 0, BW, BH);
      t.drawImage(s.ed, 0, 0); t.drawImage(s.ed, 1, 0); t.drawImage(s.ed, 0, 1); t.drawImage(s.ed, 1, 1); t.drawImage(s.ed, -1, 0); t.drawImage(s.ed, 0, -1);
      t.globalCompositeOperation = "source-in";
      const pat = t.createPattern(s.st, "repeat"); const off = (lt * 64) % 16;
      t.save(); t.translate(off, 0); t.fillStyle = pat; t.fillRect(-16, 0, BW + 32, BH); t.restore();
      t.globalCompositeOperation = "source-over";
      const c = L.cf; c.save();
      c.globalAlpha = clamp(lt / 0.05) * (1 - out);
      c.translate(540 + LX, 960 + LY); c.scale(LS, LS); c.translate(-540, -960);
      c.drawImage(s.tmp, X0, Y0); c.restore();
      if (bestA >= 0) fx(s.cur, ca, 0, `translate(${(bx - 10).toFixed(1)}px,${(by - 41).toFixed(1)}px)`); else fx(s.cur, 0);
    };
    if (im.complete && im.naturalWidth) draw(); else im.decode().then(draw).catch(() => {});
  },
});
