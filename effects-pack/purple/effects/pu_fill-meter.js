// Fill Meter: his silhouette fills from the feet up with a translucent lilac-to-pearl liquid (like tinted glass / liquid light,
// his clothes still visible through it) to a percentage, the surface sloshing and settling under a fine bright meniscus,
// beside a pearl gauge; then it drains away.
FX.def("pu_fill-meter", {
  name: "Fill Meter", cat: "data",
  desc: "His silhouette fills from the sneakers up with translucent lilac liquid light, his clothes still visible through it like tinted glass, sloshing to 78% under a fine bright meniscus with caustic glints and rising bubbles, while a pearl gauge and a big serif percentage track the level, then it drains away.",
  use: "Levels, progress and 'how much' beats: confidence, energy, battery, a goal reached or a percentage reveal.",
  needs: ["cut"],
  params: { value: 78, label: "Confidence" },
  pre: 0.02, post: 0.12,
  sfx: [["bubble", 0.04, -20], ["pv-riser", 0.06, -19], ["bubble-pop", 0.42, -23, -0.3], ["pv-glow", 0.72, -17], ["pv-tick2", 0.78, -21], ["pv-reverse", 1.08, -18]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;";
    const ctx = cv.getContext("2d");
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    const octx = off.getContext("2d");
    const edge = document.createElement("canvas"); edge.width = 1080; edge.height = 1920;
    const ectx = edge.getContext("2d");
    // preload + decode every cut-out frame of the window up front, so frame() can draw synchronously
    const cache = {};
    const f0 = Math.floor((L.item.t0 - 0.1) * 24), f1 = Math.ceil((L.item.t1 + 0.2) * 24);
    for (let f = Math.max(0, f0); f <= Math.min(357, f1); f++) {
      const u = L.cutUrl(f); L.need(u);
      const im = new Image(); im.src = u; im.decode().catch(() => {}); cache[f] = im; }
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
        <div class="pc serif" style="font-size:108px;line-height:1;color:var(--ivory);letter-spacing:-.02em;margin-top:4px;font-variant-numeric:tabular-nums">0<span style="font-style:italic;font-size:.62em;margin-left:4px;color:var(--saffron)">%</span></div>
      </div>`;
    return { cv, ctx, off, octx, edge, ectx, cache, g, gz: g.querySelector(".gz"), gf: g.querySelector(".gf"), mk: g.querySelector(".mk"), rd: g.querySelector(".rd"), pc: g.querySelector(".pc") };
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
    // his silhouette below the waterline, rendered as tinted glass on an offscreen canvas then clipped to the surface
    const url = L.cutUrl(f); L.need(url);
    let im = s.cache[f]; if (!im) { im = new Image(); im.src = url; im.decode().catch(() => {}); s.cache[f] = im; }
    const ok = (m) => m && m.complete && m.naturalWidth > 0;
    const ctx = s.ctx, o = s.octx;
    const draw = (img) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.clearRect(0, 0, 1080, 1920);
      if (frac <= 0.002 || !img) return;
      const top = Math.max(0, Math.floor(Ly - amp * 1.6 - 40));
      o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, 1080, 1920);
      o.drawImage(img, 0, 0, 1080, 1920);
      // 1) shift his colours into the lilac family (keeps all luminance detail: folds, chain, seams)
      o.globalCompositeOperation = "color"; o.fillStyle = "rgba(185,168,242,.78)"; o.fillRect(0, top, 1080, 1920 - top);
      // tint the highlights so the ivory tee reads as lilac glass instead of blowing out to white
      o.globalCompositeOperation = "multiply"; o.fillStyle = "rgba(196,180,246,.62)"; o.fillRect(0, top, 1080, 1920 - top);
      // 2) liquid light: screen a pearl-to-violet body so dark cloth turns to deep violet glass, light cloth to pearl-lilac
      o.globalCompositeOperation = "screen";
      const gb = o.createLinearGradient(0, Ly, 0, 1880);
      gb.addColorStop(0, "rgba(245,241,250,.30)"); gb.addColorStop(0.1, "rgba(210,198,244,.18)");
      gb.addColorStop(0.55, "rgba(140,118,232,.24)"); gb.addColorStop(1, "rgba(110,91,214,.30)");
      o.fillStyle = gb; o.fillRect(0, top, 1080, 1920 - top);
      // a gentle multiply at depth so the bottom stays rich, not milky
      o.globalCompositeOperation = "multiply";
      const gd = o.createLinearGradient(0, Ly + 200, 0, 1880);
      gd.addColorStop(0, "rgba(255,255,255,0)"); gd.addColorStop(1, "rgba(120,100,200,.38)");
      o.fillStyle = gd; o.fillRect(0, top, 1080, 1920 - top);
      // 3) glass sheen: a soft vertical highlight on his left, a falloff on his right
      o.globalCompositeOperation = "screen";
      const hx0 = k.head[0];
      const sh2 = o.createLinearGradient(hx0 - 270, 0, hx0 + 290, 0);
      sh2.addColorStop(0, "rgba(245,241,250,0)"); sh2.addColorStop(0.13, "rgba(245,241,250,.30)"); sh2.addColorStop(0.2, "rgba(245,241,250,.05)");
      sh2.addColorStop(0.27, "rgba(245,241,250,.16)"); sh2.addColorStop(0.34, "rgba(245,241,250,0)"); sh2.addColorStop(1, "rgba(245,241,250,0)");
      o.fillStyle = sh2; o.fillRect(0, top, 1080, 1920 - top);
      // 4) caustics: fine drifting light filaments + soft glints
      o.lineCap = "round";
      for (let j = 0; j < 9; j++) { const by = Ly + 60 + j * 150; if (by > 1880) break;
        o.strokeStyle = `rgba(245,241,250,${(0.16 - j * 0.01).toFixed(3)})`; o.lineWidth = 1.6;
        o.beginPath(); for (let x = 280; x <= 840; x += 8) { const y = by + 16 * Math.sin(x * 0.026 + lt * 3.4 + j * 1.7) + 7 * Math.sin(x * 0.067 - lt * 2.6 + j); x > 280 ? o.lineTo(x, y) : o.moveTo(x, y); } o.stroke(); }
      const rg = rng(37);
      for (let i = 0; i < 22; i++) { const gx = 310 + rg() * 500, gy = Ly + 50 + rg() * 1400, ph = rg() * 6.28, sz = 5 + rg() * 9;
        if (gy > 1860) continue;
        const tw = Math.pow(Math.max(0, Math.sin(lt * 5.2 + ph)), 3);
        if (tw < 0.04) continue;
        const gg = o.createRadialGradient(gx, gy, 0, gx, gy, sz);
        gg.addColorStop(0, `rgba(255,253,250,${(0.7 * tw).toFixed(3)})`); gg.addColorStop(0.35, `rgba(245,241,250,${(0.22 * tw).toFixed(3)})`); gg.addColorStop(1, "rgba(245,241,250,0)");
        o.fillStyle = gg; o.fillRect(gx - sz, gy - sz, sz * 2, sz * 2);
        const st = o.createLinearGradient(gx - sz * 3.2, 0, gx + sz * 3.2, 0);
        st.addColorStop(0, "rgba(255,253,250,0)"); st.addColorStop(0.5, `rgba(255,253,250,${(0.55 * tw).toFixed(3)})`); st.addColorStop(1, "rgba(255,253,250,0)");
        o.fillStyle = st; o.fillRect(gx - sz * 3.2, gy - 0.6, sz * 6.4, 1.2); }
      // 5) bubbles: thin pearl rings with a catch-light
      o.globalCompositeOperation = "source-over";
      const r = rng(91);
      for (let i = 0; i < 40; i++) { const bx = 300 + r() * 520, sp = 120 + r() * 260, ph = r(), rad = 2 + r() * 5, al = 0.3 + 0.4 * r();
        const by = 1880 - ((lt * sp + ph * 1600) % 1600);
        if (by < wave(bx) + 12) continue;
        const x = bx + 3 * Math.sin(lt * 7 + i);
        o.globalAlpha = al; o.strokeStyle = "rgba(250,247,255,1)"; o.lineWidth = 1.3;
        o.beginPath(); o.arc(x, by, rad, 0, Math.PI * 2); o.stroke();
        o.fillStyle = "rgba(255,255,255,.9)"; o.beginPath(); o.arc(x - rad * 0.35, by - rad * 0.35, Math.max(0.8, rad * 0.22), 0, Math.PI * 2); o.fill(); }
      o.globalAlpha = 1;
      // glass rim: a soft pearl fresnel along his inner contour
      const e = s.ectx; e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = "source-over"; e.filter = "none"; e.clearRect(0, 0, 1080, 1920);
      e.drawImage(img, 0, 0, 1080, 1920); e.globalCompositeOperation = "destination-out";
      e.drawImage(img, 7, 0, 1080, 1920); e.drawImage(img, -7, 0, 1080, 1920);
      e.globalCompositeOperation = "source-in"; e.fillStyle = "rgba(245,241,250,1)"; e.fillRect(0, 0, 1080, 1920);
      e.globalCompositeOperation = "source-over";
      o.globalCompositeOperation = "screen"; o.globalAlpha = 0.6; o.filter = "blur(3px)"; o.drawImage(s.edge, 0, 0); o.filter = "none"; o.globalAlpha = 1;
      // 6) meniscus: soft pearl glow under the surface, a crisp pearl line, a hairline of saffron just beneath
      const mg = o.createLinearGradient(0, Ly - amp, 0, Ly + 200);
      mg.addColorStop(0, "rgba(245,241,250,.5)"); mg.addColorStop(0.3, "rgba(240,235,250,.2)"); mg.addColorStop(1, "rgba(245,241,250,0)");
      o.globalCompositeOperation = "screen"; o.fillStyle = mg; o.fillRect(0, top, 1080, 260 + amp * 2);
      o.globalCompositeOperation = "source-over";
      const path = (dy) => { o.beginPath(); for (let x = 0; x <= 1080; x += 6) { const y = wave(x) + dy; x ? o.lineTo(x, y) : o.moveTo(x, y); } };
      path(5); o.strokeStyle = "rgba(255,181,71,.85)"; o.lineWidth = 1.6; o.stroke();
      path(1.6); o.strokeStyle = "rgba(255,253,250,.98)"; o.lineWidth = 3.2; o.stroke();
      // 7) back to his exact silhouette
      o.globalCompositeOperation = "destination-in"; o.drawImage(img, 0, 0, 1080, 1920);
      o.globalCompositeOperation = "source-over";
      // clip at the waveline and place
      ctx.save();
      ctx.beginPath(); ctx.moveTo(0, 1920); for (let x = 0; x <= 1080; x += 6) ctx.lineTo(x, wave(x)); ctx.lineTo(1080, 1920); ctx.closePath(); ctx.clip();
      ctx.drawImage(s.off, 0, 0);
      ctx.restore();
    };
    if (ok(im)) draw(im);
    else {
      // never leave a blank frame: draw from the nearest decoded neighbour now, then redraw with the exact frame once decoded
      let alt = null; for (let d = 1; d < 6 && !alt; d++) { if (ok(s.cache[f - d])) alt = s.cache[f - d]; else if (ok(s.cache[f + d])) alt = s.cache[f + d]; }
      draw(alt); im.decode().then(() => draw(im)).catch(() => {});
    }
    // soft lilac light from the liquid onto the backdrop just behind him
    const cb = L.cb, gl = frac * (1 - ex);
    if (gl > 0.01) { const gg = cb.createRadialGradient(560, Ly + 160, 40, 560, Ly + 160, 560);
      gg.addColorStop(0, `rgba(205,192,250,${(0.13 * gl).toFixed(3)})`); gg.addColorStop(1, "rgba(185,168,242,0)");
      cb.fillStyle = gg; cb.fillRect(0, 0, 1080, 1920); }
    // gauge (track spans the body: y 520..1520 maps 0..100%)
    const ga = Math.min(k.inn(0.24, oExpo), 1 - k.out(0.18));
    fx(s.gz, ga, 0, `translateX(${((1 - k.inn(0.34, oExpo)) * -30).toFixed(1)}px)`);
    const gp = frac;
    s.gf.style.transform = `scaleY(${clamp(gp).toFixed(4)})`;
    const my = (1 - gp) * 1519;
    s.mk.style.top = my.toFixed(1) + "px";
    const pct = Math.round(Math.min(100, frac * 100));
    s.pc.innerHTML = `${Math.min(pct, 78)}<span style="font-style:italic;font-size:.62em;margin-left:4px;color:var(--saffron)">%</span>`;
    fx(s.rd, ga, 0, `translateY(${(347 + my - 150).toFixed(1)}px)`);
  },
});
