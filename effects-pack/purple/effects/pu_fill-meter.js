// Fill Meter: his silhouette fills from the feet up with glowing saffron liquid to a percentage, the surface
// sloshing and settling, beside a pearl gauge; then it drains away.
FX.def("pu_fill-meter", {
  name: "Fill Meter", cat: "data",
  desc: "His silhouette fills from the sneakers up with glowing saffron liquid that sloshes and settles at 78%, bubbles rising inside him, while a pearl gauge and a big serif percentage track the level, then it drains away.",
  use: "Levels, progress and 'how much' beats: confidence, energy, battery, a goal reached or a percentage reveal.",
  needs: ["cut"],
  params: { value: 78, label: "Confidence" },
  pre: 0.02, post: 0.12,
  sfx: [["bubble", 0.04, -20], ["pv-riser", 0.06, -19], ["bubble-pop", 0.42, -23, -0.3], ["pv-glow", 0.72, -17], ["pv-tick2", 0.78, -21], ["pv-reverse", 1.08, -18]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;";
    const ctx = cv.getContext("2d");
    // warm the cache for the window's footage frames
    const cache = {};
    const f0 = Math.floor((L.item.t0 - 0.1) * 24), f1 = Math.ceil((L.item.t1 + 0.2) * 24);
    for (let f = Math.max(0, f0); f <= Math.min(357, f1); f++) { const im = new Image(); im.src = L.cutUrl(f); cache[f] = im; }
    // gauge + readout
    const g = el("div", "abs", L.OV);
    g.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    let ticks = "";
    for (let i = 0; i <= 10; i++) ticks += `<div style="position:absolute;left:${i % 5 ? 4 : 0}px;top:${(1 - i / 10) * 1519}px;width:${i % 5 ? 14 : 22}px;height:2px;margin-top:-1px;background:${i % 5 ? "rgba(185,168,242,.6)" : "rgba(245,241,250,.85)"}"></div>`;
    g.innerHTML = `<div class="gz" style="position:absolute;left:72px;top:347px;width:24px;height:1519px">
        <div style="position:absolute;left:30px;top:0;width:2px;height:1519px;background:rgba(245,241,250,.2);border-radius:1px"></div>
        <div class="gf" style="position:absolute;left:30px;bottom:0;width:2px;height:1519px;background:var(--ivory);transform-origin:50% 100%"></div>
        ${ticks}
        <div class="mk" style="position:absolute;left:24px;top:0;width:14px;height:14px;margin:-7px 0 0 0;border-radius:50%;background:var(--ivory);box-shadow:0 0 0 5px rgba(245,241,250,.16)"></div>
      </div>
      <div class="rd" style="position:absolute;left:120px;top:0;white-space:nowrap">
        <div class="label" style="color:var(--bone);font-size:20px">Confidence</div>
        <div class="pc serif" style="font-size:108px;line-height:1;color:var(--ivory);letter-spacing:-.02em;margin-top:4px;font-variant-numeric:tabular-nums">0<span style="font-style:italic;font-size:.62em;margin-left:4px">%</span></div>
      </div>`;
    return { cv, ctx, cache, g, gz: g.querySelector(".gz"), gf: g.querySelector(".gf"), mk: g.querySelector(".mk"), rd: g.querySelector(".rd"), pc: g.querySelector(".pc") };
  },
  frame(k, L, s) {
    const lt = k.lt, f = k.ft;
    const VAL = 0.78;
    const ex = k.out(0.34, ioCubic);
    // level: fills on a soft spring, drains on exit
    const fill = spring(lt - 0.06, 0.8, 6.2);
    const frac = VAL * Math.min(1.04, fill) * (1 - ex);
    const Y0 = 1866, Y1 = 347, Ly = Y0 - frac * (Y0 - Y1);
    const amp = (6 + 16 * Math.exp(-lt * 2.4)) * (frac > 0.01 ? 1 : 0) + ex * 10;
    const wave = (x) => Ly + amp * Math.sin(x * 0.019 + lt * 9.5) + amp * 0.45 * Math.sin(x * 0.047 - lt * 6.3 + 1.3);
    // draw his silhouette below the waterline (own canvas, drawn once the cut frame is decoded)
    const url = L.cutUrl(f); L.need(url);
    let im = s.cache[f]; if (!im) { im = new Image(); im.src = url; s.cache[f] = im; }
    const ctx = s.ctx;
    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.clearRect(0, 0, 1080, 1920);
      if (frac <= 0.002) return;
      ctx.save();
      ctx.beginPath(); ctx.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 12) ctx.lineTo(x, wave(x)); ctx.lineTo(1080, 1920); ctx.closePath(); ctx.clip();
      ctx.drawImage(im, 0, 0, 1080, 1920);
      ctx.globalCompositeOperation = "source-atop";
      const gr = ctx.createLinearGradient(0, Ly - 30, 0, 1900);
      gr.addColorStop(0, "rgba(255,214,140,.86)"); gr.addColorStop(0.16, "rgba(255,181,71,.8)"); gr.addColorStop(1, "rgba(220,118,50,.86)");
      ctx.fillStyle = gr; ctx.fillRect(0, Ly - 60, 1080, 1980 - Ly);
      // bubbles rising inside him
      const r = rng(91);
      for (let i = 0; i < 46; i++) { const bx = 300 + r() * 520, sp = 120 + r() * 260, ph = r(), rad = 2 + r() * 5.5;
        const by = 1880 - ((lt * sp + ph * 1600) % 1600);
        if (by < wave(bx) + 10) continue;
        ctx.globalAlpha = 0.35 + 0.4 * r(); ctx.strokeStyle = "rgba(255,244,222,1)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(bx, by, rad, 0, Math.PI * 2); ctx.stroke(); }
      ctx.globalAlpha = 1;
      // caustic light lines drifting through the liquid
      ctx.strokeStyle = "rgba(255,246,226,.16)"; ctx.lineWidth = 2.2;
      for (let j = 0; j < 7; j++) { const by = Ly + 70 + j * 170; if (by > 1880) break;
        ctx.beginPath(); for (let x = 280; x <= 840; x += 10) { const y = by + 14 * Math.sin(x * 0.028 + lt * 4 + j * 1.7) + 8 * Math.sin(x * 0.061 - lt * 3 + j); x > 280 ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
      // vertical sheen, like light on a glass of liquid
      const hx0 = k.head[0];
      const sh2 = ctx.createLinearGradient(hx0 - 260, 0, hx0 + 280, 0);
      sh2.addColorStop(0, "rgba(255,248,232,0)"); sh2.addColorStop(0.16, "rgba(255,248,232,.26)"); sh2.addColorStop(0.3, "rgba(255,248,232,0)");
      sh2.addColorStop(0.8, "rgba(120,60,20,0)"); sh2.addColorStop(1, "rgba(120,60,20,.22)");
      ctx.fillStyle = sh2; ctx.fillRect(0, Ly - 40, 1080, 1960 - Ly);
      // keep some of his texture under the liquid
      ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = 0.6; ctx.drawImage(im, 0, 0, 1080, 1920); ctx.globalAlpha = 1;
      // bright meniscus along the surface
      ctx.globalCompositeOperation = "source-atop";
      ctx.beginPath(); for (let x = 0; x <= 1080; x += 8) { const y = wave(x); x ? ctx.lineTo(x, y + 3) : ctx.moveTo(x, y + 3); }
      ctx.strokeStyle = "rgba(255,248,232,.95)"; ctx.lineWidth = 6; ctx.stroke();
      const sh = ctx.createLinearGradient(0, Ly, 0, Ly + 90); sh.addColorStop(0, "rgba(255,240,210,.35)"); sh.addColorStop(1, "rgba(255,240,210,0)");
      ctx.fillStyle = sh; ctx.fillRect(0, Ly - 30, 1080, 130);
      ctx.restore();
      ctx.globalCompositeOperation = "source-over";
    };
    if (im.complete && im.naturalWidth) draw(); else { ctx.clearRect(0, 0, 1080, 1920); im.decode().then(draw).catch(() => {}); }
    // warm glow from the liquid onto the backdrop just behind him
    const cb = L.cb, gl = frac * (1 - ex);
    if (gl > 0.01) { const gg = cb.createRadialGradient(560, Ly + 200, 40, 560, Ly + 200, 520);
      gg.addColorStop(0, `rgba(255,181,71,${(0.16 * gl).toFixed(3)})`); gg.addColorStop(1, "rgba(255,181,71,0)");
      cb.fillStyle = gg; cb.fillRect(0, 0, 1080, 1920); }
    // gauge (track spans the body: y 520..1520 maps 0..100%)
    const ga = Math.min(k.inn(0.24, oExpo), 1 - k.out(0.18));
    fx(s.gz, ga, 0, `translateX(${((1 - k.inn(0.34, oExpo)) * -30).toFixed(1)}px)`);
    const gp = frac;
    s.gf.style.transform = `scaleY(${clamp(gp).toFixed(4)})`;
    const my = (1 - gp) * 1519;
    s.mk.style.top = my.toFixed(1) + "px";
    const pct = Math.round(Math.min(100, frac * 100));
    s.pc.innerHTML = `${Math.min(pct, 78)}<span style="font-style:italic;font-size:.62em;margin-left:4px">%</span>`;
    fx(s.rd, ga, 0, `translateY(${(347 + my - 150).toFixed(1)}px)`);
  },
});
