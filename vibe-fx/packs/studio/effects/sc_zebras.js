// Zebra Stripes: a camera-monitor overlay; the zebra threshold dials down from 100 to 95 IRE and crawling diagonal zebras
// spread over the brightest parts of the image (his white tee), with exposure readouts.
FX.def("sc_zebras", {
  name: "Zebra Stripes", cat: "camera",
  desc: "The shot becomes a camera monitor: frame brackets snap in, the zebra threshold dials down to 95 IRE and crawling diagonal zebra stripes spread over the brightest areas, his white tee, with a callout and exposure readouts.",
  use: "Filmmaking, gear, exposure or 'shot on' content: show that something is bright, hot or overexposed, the way a camera operator sees it.",
  needs: [],
  params: { ire: 95, specs: "F2.8 · 1/50 · ISO 400" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -16, 0], ["pv-tick", 0.1, -24, -0.3], ["pv-tick2", 0.18, -24, -0.3], ["pv-tick", 0.26, -24, -0.3], ["pv-shimmer", 0.2, -21, 0.1], ["pv-tick2", 0.94, -22, 0.2]],
  setup(L) {
    const P = this.params;
    const sm = document.createElement("canvas"); sm.width = 540; sm.height = 960;
    const sc = document.createElement("canvas"); sc.width = 540; sc.height = 960; const scx = sc.getContext("2d", { willReadFrequently: true });
    const smx = sm.getContext("2d", { willReadFrequently: true });
    const mk = document.createElement("canvas"); mk.width = 540; mk.height = 960; const mkx = mk.getContext("2d");
    const big = document.createElement("canvas"); big.width = W; big.height = H; const bx = big.getContext("2d");
    // stripe tile (45 deg)
    const tl = document.createElement("canvas"); tl.width = tl.height = 18; const tx = tl.getContext("2d");
    tx.fillStyle = "rgba(245,247,246,.9)"; tx.fillRect(0, 0, 18, 18);
    tx.strokeStyle = "rgba(18,24,32,.86)"; tx.lineWidth = 5.5;
    for (let o = -18; o <= 36; o += 18) { tx.beginPath(); tx.moveTo(o, 0); tx.lineTo(o - 18, 18); tx.stroke(); }
    const ov = el("div", "abs", L.OV); ov.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const pill = "position:absolute;display:flex;align-items:center;gap:12px;padding:12px 20px;border-radius:999px;background:rgba(22,30,38,.82);border:1px solid rgba(245,247,246,.14);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 14px 30px rgba(38,56,70,.28);font:500 21px var(--mono);letter-spacing:.14em;color:var(--ivory);white-space:nowrap";
    ov.innerHTML = [0, 1, 2, 3].map(i => `<i class="c" style="position:absolute;width:56px;height:56px;border-color:rgba(18,24,32,.78);border-style:solid;border-width:${i < 2 ? "3px" : "0"} ${i % 2 ? "3px" : "0"} ${i >= 2 ? "3px" : "0"} ${i % 2 ? "0" : "3px"}"></i>`).join("") +
      `<div class="ct" style="position:absolute;left:540px;top:960px;width:40px;height:40px;margin:-20px 0 0 -20px"><i style="position:absolute;left:19px;top:0;width:2px;height:40px;background:rgba(18,24,32,.55)"></i><i style="position:absolute;top:19px;left:0;height:2px;width:40px;background:rgba(18,24,32,.55)"></i></div>
       <div class="p1" style="${pill};left:96px;top:398px"><span style="width:10px;height:10px;border-radius:50%;background:var(--copper)"></span>ZEBRA <b class="ir" style="font-weight:700">100</b> IRE</div>
       <div class="p2" style="${pill};right:96px;top:398px;color:rgba(245,247,246,.82)">${P.specs}</div>
       <div class="co" style="position:absolute;left:96px;top:742px">
         <div style="${pill};position:relative;padding:14px 22px"><span style="font:600 34px var(--sans);letter-spacing:-.01em" class="cv">100</span><span style="color:rgba(245,247,246,.7)">IRE · CLIP</span></div></div>
       <svg class="ld" width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><path d="M372 776 L470 776 L560 830" fill="none" stroke="#121820" stroke-width="2.5" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/><circle cx="560" cy="830" r="6" fill="#F5F7F6" stroke="#121820" stroke-width="2.5"/></svg>`;
    const q = (c) => ov.querySelector(c);
    return { P, sc, scx, sm, smx, mk, mkx, big, bx, tl, ov, cs: [...ov.querySelectorAll(".c")], ct: q(".ct"), p1: q(".p1"), p2: q(".p2"), ir: q(".ir"), co: q(".co"), cv: q(".cv"), ld: q(".ld path"), ldc: q(".ld circle"), imgs: new Map() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, F = k.F;
    const env = k.env(0.14, 0.16);
    // threshold dials 100 -> 95 IRE
    const dial = oCubic(clamp((lt - 0.08) / 0.34));
    const ire = Math.round(lerp(100, s.P.ire, dial));
    txt(s.ir, String(ire)); txt(s.cv, String(ire));
    // brackets snap in from slightly outside
    const bs = spring(lt, 0.7, 18), out = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    const X0 = 84, X1 = 1000, Y0 = 372, Y1 = 1560, g = (1 - bs) * 40 + out * 30;
    s.cs.forEach((c, i) => {
      c.style.left = ((i % 2 ? X1 - 56 + g : X0 - g)).toFixed(1) + "px"; c.style.top = ((i >= 2 ? Y1 - 56 + g : Y0 - g)).toFixed(1) + "px";
    });
    s.ov.style.opacity = (clamp(lt / 0.06) * (1 - out)).toFixed(3);
    const pa = (t0) => oCubic(clamp((lt - t0) / 0.2));
    fx(s.p1, pa(0.06), 0, `translateY(${((1 - pa(0.06)) * 16).toFixed(1)}px)`);
    fx(s.p2, pa(0.1), 0, `translateY(${((1 - pa(0.1)) * 16).toFixed(1)}px)`);
    fx(s.co, pa(0.3), 0, `translateX(${((1 - pa(0.3)) * -20).toFixed(1)}px)`);
    s.ld.setAttribute("stroke-dashoffset", (1 - oCubic(clamp((lt - 0.36) / 0.22))).toFixed(3));
    s.ldc.setAttribute("opacity", clamp((lt - 0.52) / 0.06).toFixed(2));
    // zebras over pixels above the threshold (sampled live from the footage)
    const url = L.srcUrl(k.ft); L.need(url);
    const curl = L.cutUrl(k.ft); L.need(curl);
    const get = (u) => { let m = s.imgs.get(u); if (!m) { m = new Image(); m.src = u; s.imgs.set(u, m); if (s.imgs.size > 8) s.imgs.delete(s.imgs.keys().next().value); } return m; };
    const im = get(url), cm = get(curl);
    s.tok = F;
    const thr = lerp(250, 221, dial);                                   // luma threshold (0..255)
    const za = env * clamp((lt - 0.1) / 0.08);
    const draw = () => {
      if (s.tok !== F || za <= 0) return;
      const m = s.smx; m.filter = "blur(3px)"; m.drawImage(im, 0, 0, 540, 960); m.filter = "none";
      const src = m.getImageData(0, 0, 540, 960), dd = src.data;
      s.scx.clearRect(0, 0, 540, 960); s.scx.drawImage(cm, 0, 0, 540, 960); const ca = s.scx.getImageData(0, 0, 540, 960).data;
      const o = s.mkx.createImageData(540, 960), od = o.data;
      for (let i = 0; i < dd.length; i += 4) {
        const y = dd[i] * 0.299 + dd[i + 1] * 0.587 + dd[i + 2] * 0.114;
        const a = clamp((y - thr) / 3);
        od[i] = od[i + 1] = od[i + 2] = 255; od[i + 3] = a * ca[i + 3];
      }
      s.mkx.putImageData(o, 0, 0);
      const b = s.bx; b.globalCompositeOperation = "source-over"; b.clearRect(0, 0, W, H);
      b.imageSmoothingEnabled = true; b.drawImage(s.mk, 0, 0, W, H);
      b.globalCompositeOperation = "source-in";
      const pat = b.createPattern(s.tl, "repeat"), off = (lt * 54) % 18;
      b.save(); b.translate(off, 0); b.fillStyle = pat; b.fillRect(-18, 0, W + 36, H); b.restore();
      b.globalCompositeOperation = "source-over";
      const c = L.cf; c.save(); c.globalAlpha = za * 0.9; c.drawImage(s.big, 0, 0); c.restore();
    };
    const ok = (m) => m.complete && m.naturalWidth;
    if (ok(im) && ok(cm)) draw(); else Promise.all([im.decode(), cm.decode()]).then(draw).catch(() => {});
  },
});
