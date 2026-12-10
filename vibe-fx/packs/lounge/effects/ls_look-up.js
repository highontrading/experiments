// Look Up: Visual Look Up on the room's own mushroom lamp: a light sweeps around the lamp's outline, a sparkle badge
// pops on the shade, it's tapped, and an info sheet ("Mushroom Lamp, c. 1972") slides up with a thumbnail and details.
FX.def("ls_look-up", {
  name: "Look Up", cat: "ui",
  desc: "A glowing outline traces the orange mushroom lamp behind him and a sparkle badge pops on its shade; a fingertip taps it and a smoked-glass info sheet slides up identifying the 1970s mushroom lamp, with a live thumbnail, details and colourways.",
  use: "Identifying or explaining an object, product callouts, 'what is that?' moments, sourcing or shoppable details.",
  needs: [],
  params: { kicker: "Look Up · Lighting", title: "Mushroom", em: "Lamp", sub: "c. 1972 · Space Age design",
    rows: [["Shade", "Opal acrylic, tangerine"], ["Base", "Tulip stem, moulded"], ["Light", "Warm, 2700 K"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -20, -0.5], ["pv-pop", 0.14, -19, -0.5], ["pv-click", 0.36, -15, -0.5], ["pv-swipe", 0.42, -17, 0], ["pv-tick", 0.56, -23, 0], ["pv-tick2", 0.64, -23, 0], ["pv-whoosh", 0.99, -20, 0]],
  setup(L) {
    const P = this.params;
    const badge = el("div", "abs", L.IF);
    badge.style.cssText = "left:0;top:0;width:66px;height:66px;margin:-33px 0 0 -33px;border-radius:50%;background:rgba(246,238,223,.92);box-shadow:0 10px 26px rgba(20,10,3,.45),0 0 0 6px rgba(246,238,223,.18);";
    badge.innerHTML = `<svg width="66" height="66" viewBox="0 0 66 66"><path d="M33 17c1.6 8.4 7.6 14.4 16 16-8.4 1.6-14.4 7.6-16 16-1.6-8.4-7.6-14.4-16-16 8.4-1.6 14.4-7.6 16-16z" fill="#FF9A3C"/>
      <path d="M47 15c.6 3 2.6 5 5.6 5.6-3 .6-5 2.6-5.6 5.6-.6-3-2.6-5-5.6-5.6 3-.6 5-2.6 5.6-5.6z" fill="#E07A22"/></svg>`;
    const tap = el("div", "abs", L.IF);
    tap.style.cssText = "left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid rgba(255,248,236,.75);background:radial-gradient(circle,rgba(255,248,236,.35),rgba(255,248,236,0) 70%);";
    const card = el("div", "abs glass", L.OV);
    card.style.cssText = "left:84px;top:1064px;width:856px;height:452px;overflow:hidden;background:linear-gradient(165deg,rgba(43,34,25,.78),rgba(22,16,11,.86));";
    const lampSvg = (col, shade = 0.9) => `<svg width="64" height="56" viewBox="0 0 64 56"><path d="M6 26C6 12 18 4 32 4s26 8 26 22z" fill="${col}"/><path d="M27 26h10l-2 20h-6z" fill="${col}" opacity="${shade}"/><path d="M20 50h24v4H20z" fill="${col}" opacity="${shade}"/></svg>`;
    card.innerHTML = `
      <div style="position:absolute;left:38px;top:30px;right:38px;display:flex;align-items:center;justify-content:space-between">
        <div class="kk" style="display:flex;align-items:center;gap:12px;font:500 19px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:rgba(246,238,223,.66)">
          <svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 2c.9 4.6 4.4 8.1 9 9-4.6.9-8.1 4.4-9 9-.9-4.6-4.4-8.1-9-9 4.6-.9 8.1-4.4 9-9z" fill="#FF9A3C"/></svg>${P.kicker}</div>
        <div style="width:44px;height:6px;border-radius:3px;background:rgba(246,238,223,.25)"></div></div>
      <div class="th" style="position:absolute;left:38px;top:86px;width:200px;height:200px;border-radius:22px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(246,238,223,.16),0 12px 30px rgba(10,5,2,.4)">
        <div class="thi" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;background-size:100% 100%"></div></div>
      <div class="tt" style="position:absolute;left:270px;top:90px;right:38px">
        <div style="font:400 66px/1 var(--serif);color:#F6EEDF;letter-spacing:-.015em">${P.title} <i>${P.em}</i></div>
        <div style="font:500 19px var(--mono);letter-spacing:.16em;color:rgba(246,238,223,.6);margin-top:14px;text-transform:uppercase">${P.sub}</div></div>
      <div class="rows" style="position:absolute;left:270px;top:196px;right:38px">${P.rows.map(([a, b]) => `<div class="rw" style="display:flex;justify-content:space-between;padding:11px 0;border-top:1px solid rgba(246,238,223,.12)">
        <span style="font:500 18px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(246,238,223,.5)">${a}</span>
        <span style="font:400 26px/1 var(--serif);color:#F6EEDF">${b}</span></div>`).join("")}</div>
      <div class="cw" style="position:absolute;left:38px;top:356px;right:38px;display:flex;align-items:center;gap:22px;padding-top:16px;border-top:1px solid rgba(246,238,223,.12)">
        <span style="font:500 18px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(246,238,223,.5);margin-right:auto">Colourways</span>
        ${[["#FF9A3C", "Tangerine"], ["#EFE4CF", "Opal"], ["#B4C29C", "Sage"]].map(([c, n]) => `<div class="sw" style="display:flex;align-items:center;gap:10px">${lampSvg(c)}<span style="font:500 17px var(--mono);letter-spacing:.14em;color:rgba(246,238,223,.72);text-transform:uppercase">${n}</span></div>`).join("")}</div>`;
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const q = (c) => card.querySelector(c);
    return { badge, tap, card, thi: q(".thi"), tt: q(".tt"), kk: q(".kk"), rws: [...card.querySelectorAll(".rw")], cw: q(".cw"), sws: [...card.querySelectorAll(".sw")], th: q(".th"), cv };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const c = s.cv.getContext("2d"); c.clearRect(0, 0, 1080, 1920);
    const ex = clamp((lt - (d - 0.19)) / 0.19), exE = iCubic(ex);
    // lamp outline: dome + stem + base, traced by a travelling light, then held as a soft subject glow
    const lamp = new Path2D("M88 782 C 88 748, 128 724, 180 723 C 232 724, 272 748, 272 782 Z M 166 784 C 170 812, 168 836, 158 854 L 202 854 C 192 836, 190 812, 194 784 Z M 144 852 L 216 852 L 220 862 L 140 862 Z");
    const oa = oCubic(clamp(lt / 0.12)) * (1 - clamp((lt - 0.5) / 0.3)) * (1 - exE);
    if (oa > 0.01) {
      c.save(); c.lineJoin = "round";
      c.shadowColor = "rgba(255,240,215,.9)"; c.shadowBlur = 18;
      c.strokeStyle = `rgba(255,246,230,${(0.55 * oa).toFixed(3)})`; c.lineWidth = 2.5; c.stroke(lamp);
      c.shadowBlur = 0;
      // travelling highlight
      const sp = clamp(lt / 0.42), ang = sp * Math.PI * 2 - Math.PI / 2;
      const gx = 180 + Math.cos(ang) * 120, gy = 790 + Math.sin(ang) * 80;
      const g = c.createRadialGradient(gx, gy, 0, gx, gy, 90);
      g.addColorStop(0, `rgba(255,255,255,${(0.95 * oa).toFixed(3)})`); g.addColorStop(1, "rgba(255,255,255,0)");
      c.strokeStyle = g; c.lineWidth = 4.5; c.stroke(lamp);
      c.restore();
    }
    // badge on the shade
    const bt = lt - 0.12, bsp = bt <= 0 ? 0 : spring(bt, 0.5, 18);
    const press = clamp((lt - 0.34) / 0.04) * (1 - clamp((lt - 0.4) / 0.08));
    const bsc = bsp * (1 - 0.14 * press) * (1 - exE);
    s.badge.style.transform = `translate(262px,722px) scale(${Math.max(0, bsc).toFixed(4)})`;
    s.badge.style.opacity = (clamp(bt / 0.04) * (1 - exE)).toFixed(3);
    vis(s.badge, bt > 0);
    // fingertip tap ripple
    const tp = clamp((lt - 0.32) / 0.3);
    s.tap.style.transform = `translate(262px,722px) scale(${(0.5 + 0.9 * oCubic(tp)).toFixed(3)})`;
    s.tap.style.opacity = (tp > 0 && tp < 1 ? (tp < 0.15 ? tp / 0.15 : 1 - (tp - 0.15) / 0.85) * 0.9 : 0).toFixed(3);
    // info sheet slides up
    const cin = lt < 0.4 ? 0 : spring(lt - 0.4, 0.78, 13);
    s.card.style.transform = `translateY(${((1 - cin) * 520 + exE * 560).toFixed(1)}px)`;
    s.card.style.opacity = (clamp((lt - 0.4) / 0.06) * (1 - ex)).toFixed(3);
    vis(s.card, lt > 0.38);
    L.frameEl(s.thi, k.ft);
    const S = 0.92; s.thi.style.transform = `translate(${(100 - 180 * S).toFixed(1)}px,${(100 - 790 * S).toFixed(1)}px) scale(${S})`;
    const st = (t0) => oCubic(clamp((lt - t0) / 0.18));
    const a1 = st(0.48); s.tt.style.opacity = a1.toFixed(3); s.tt.style.transform = `translateY(${((1 - a1) * 14).toFixed(1)}px)`;
    s.kk.style.opacity = st(0.44).toFixed(3);
    s.rws.forEach((r, i) => { const a = st(0.54 + i * 0.05); r.style.opacity = a.toFixed(3); r.style.transform = `translateY(${((1 - a) * 10).toFixed(1)}px)`; });
    s.cw.style.opacity = st(0.66).toFixed(3);
    s.sws.forEach((w, i) => { const a = clamp((lt - 0.7 - i * 0.04) / 0.14); w.style.transform = `scale(${(0.7 + 0.3 * oBack(a, 2.2)).toFixed(3)})`; w.style.opacity = a.toFixed(3); });
    const tha = st(0.46); s.th.style.opacity = tha.toFixed(3); s.th.style.transform = `scale(${(0.9 + 0.1 * tha).toFixed(3)})`;
  },
});
