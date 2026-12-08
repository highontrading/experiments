// Focus Peaking: a camera focus-assist overlay; the shot starts slightly soft, the focus scale racks to 1.2 m, the image
// snaps sharp and copper peaking shimmer crawls along his in-focus edges and the chair.
FX.def("sc_focus-peaking", {
  name: "Focus Peaking", cat: "camera",
  desc: "A manual-focus monitor overlay: the shot starts soft, the focus scale racks to 1.2 m, the image snaps sharp and copper peaking shimmer crawls along every in-focus edge of him and the walnut chair, with an MF readout.",
  use: "Filmmaking, gear or 'getting it sharp' content, and moments about focus, clarity or attention to detail.",
  needs: ["cut"],
  params: { dist: "1.2 m", lens: "50 mm · F1.8" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -17, 0], ["pv-tick", 0.08, -25, -0.3], ["pv-tick2", 0.14, -25, -0.25], ["pv-tick", 0.2, -25, -0.2], ["pv-shimmer", 0.26, -18, 0.1], ["pv-tick2", 0.96, -22, 0.1]],
  setup(L) {
    const P = this.params;
    const GW = 540, GH = 960;
    const sm = document.createElement("canvas"); sm.width = GW; sm.height = GH; const smx = sm.getContext("2d", { willReadFrequently: true });
    const sc = document.createElement("canvas"); sc.width = GW; sc.height = GH; const scx = sc.getContext("2d", { willReadFrequently: true });
    const ed = document.createElement("canvas"); ed.width = GW; ed.height = GH; const edx = ed.getContext("2d");
    const pill = "position:absolute;display:flex;align-items:center;gap:12px;padding:12px 20px;border-radius:999px;background:rgba(22,30,38,.84);border:1px solid rgba(245,247,246,.14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 14px 30px rgba(38,56,70,.28);font:500 21px var(--mono);letter-spacing:.14em;color:var(--ivory);white-space:nowrap";
    const ov = el("div", "abs", L.OV); ov.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const marks = [["∞", 0], ["5", .16], ["3", .3], ["2", .46], ["1.5", .6], ["1.2", .72], ["1", .84], ["0.8", 1]];
    ov.innerHTML = `<div class="p1" style="${pill};left:96px;top:398px"><b style="font-weight:700;letter-spacing:.1em">MF</b><span style="color:rgba(245,247,246,.5)">·</span>PEAKING <span style="width:10px;height:10px;border-radius:50%;background:var(--copper)"></span></div>
      <div class="p2" style="${pill};right:96px;top:398px;color:rgba(245,247,246,.82)">${P.lens}</div>
      <div class="sc" style="position:absolute;left:96px;top:486px;width:440px;height:76px;border-radius:18px;background:rgba(22,30,38,.8);box-shadow:0 14px 30px rgba(38,56,70,.26)">
        ${marks.map(([t, f]) => `<div style="position:absolute;left:${24 + f * 392}px;top:12px;width:0"><div style="position:absolute;left:-1px;top:0;width:2px;height:${t === "1.2" ? 16 : 10}px;background:rgba(245,247,246,.7)"></div><div style="position:absolute;left:-30px;width:60px;top:22px;text-align:center;font:500 17px var(--mono);color:rgba(245,247,246,${t === "1.2" ? .95 : .6})">${t}</div></div>`).join("")}
        <div class="nd" style="position:absolute;left:24px;top:4px;width:0;height:30px"><div style="position:absolute;left:-1.5px;top:0;width:3px;height:30px;border-radius:2px;background:#F5F7F6;box-shadow:0 0 0 3px rgba(22,30,38,.8)"></div></div>
        <div style="position:absolute;right:16px;top:-30px;font:500 18px var(--mono);letter-spacing:.14em;color:var(--ink)">M</div></div>
      <div class="ds" style="${pill};left:96px;top:582px;padding:10px 18px"><span class="dv" style="font:600 26px var(--sans);letter-spacing:0"></span><span style="color:rgba(245,247,246,.6)">FOCUS</span></div>`;
    const q = (c) => ov.querySelector(c);
    return { GW, GH, sm, smx, sc, scx, ed, edx, ov, p1: q(".p1"), p2: q(".p2"), scl: q(".sc"), nd: q(".nd"), ds: q(".ds"), dv: q(".dv"), imgs: new Map() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, F = k.F;
    const env = k.env(0.12, 0.16);
    // focus rack: soft -> sharp at 1.2 m
    const rack = ioCubic(clamp((lt - 0.04) / 0.28));
    const blur = (1 - rack) * 7 * clamp(lt / 0.06);
    if (blur > 0.05) { L.video({ blur }); L.cam({ s: 1 + 0.035 * blur / 7, ox: 540, oy: 960 }); }
    const f = lerp(0.12, 0.72, rack) + Math.sin(Math.PI * rack) * 0.06;
    s.nd.style.left = (24 + f * 392).toFixed(1) + "px";
    const dist = lerp(6, 1.2, rack);
    txt(s.dv, rack >= 0.995 ? "1.2 m" : dist.toFixed(1) + " m");
    const ui = clamp(lt / 0.08) * (1 - clamp((lt - (d - 0.14)) / 0.14));
    s.ov.style.opacity = ui.toFixed(3);
    const pa = (t0) => oCubic(clamp((lt - t0) / 0.2));
    [s.p1, s.p2, s.scl, s.ds].forEach((e, i) => { const a = pa(i * 0.04); e.style.transform = `translateY(${((1 - a) * 14).toFixed(1)}px)`; e.style.opacity = a.toFixed(3); });
    // peaking: Sobel edges of the live frame inside his cut-out, shimmering copper
    const pk = clamp((lt - 0.22) / 0.12) * (1 - clamp((lt - (d - 0.2)) / 0.16));
    if (pk <= 0) return;
    const url = L.srcUrl(k.ft), curl = L.cutUrl(k.ft); L.need(url); L.need(curl);
    const get = (u) => { let m = s.imgs.get(u); if (!m) { m = new Image(); m.src = u; s.imgs.set(u, m); if (s.imgs.size > 8) s.imgs.delete(s.imgs.keys().next().value); } return m; };
    const im = get(url), cm = get(curl);
    s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      const GW = s.GW, GH = s.GH;
      s.smx.drawImage(im, 0, 0, GW, GH); const dd = s.smx.getImageData(0, 0, GW, GH).data;
      s.scx.clearRect(0, 0, GW, GH); s.scx.drawImage(cm, 0, 0, GW, GH); const ca = s.scx.getImageData(0, 0, GW, GH).data;
      const Y = new Float32Array(GW * GH);
      for (let i = 0, j = 0; i < dd.length; i += 4, j++) Y[j] = dd[i] * .3 + dd[i + 1] * .59 + dd[i + 2] * .11;
      const o = s.edx.createImageData(GW, GH), od = o.data, r = rng(F * 31 + 7);
      for (let y = 1; y < GH - 1; y++) for (let x = 1; x < GW - 1; x++) {
        const j = y * GW + x, al = ca[j * 4 + 3]; if (al < 60) continue;
        const gx = -Y[j - GW - 1] - 2 * Y[j - 1] - Y[j + GW - 1] + Y[j - GW + 1] + 2 * Y[j + 1] + Y[j + GW + 1];
        const gy = -Y[j - GW - 1] - 2 * Y[j - GW] - Y[j - GW + 1] + Y[j + GW - 1] + 2 * Y[j + GW] + Y[j + GW + 1];
        const m = Math.sqrt(gx * gx + gy * gy); if (m < 130) continue;
        const sh = 0.45 + 0.55 * (((x * 73856093) ^ (y * 19349663) ^ (F * 83492791)) >>> 0) % 1000 / 1000;
        const a = clamp((m - 130) / 130) * sh * (al / 255);
        const i = j * 4; od[i] = 214; od[i + 1] = 134; od[i + 2] = 78; od[i + 3] = a * 255;
      }
      s.edx.putImageData(o, 0, 0);
      const c = L.cf; c.save(); c.globalAlpha = pk; c.imageSmoothingEnabled = true;
      c.shadowColor = "rgba(184,112,63,.6)"; c.shadowBlur = 6;
      c.drawImage(s.ed, 0, 0, W, H); c.restore();
    };
    const ok = (m) => m.complete && m.naturalWidth;
    if (ok(im) && ok(cm)) draw(); else Promise.all([im.decode(), cm.decode()]).then(draw).catch(() => {});
  },
});
