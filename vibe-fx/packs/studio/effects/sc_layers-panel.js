// Layers Panel: a design-app layers panel lists the scene; the cursor hides the Sky seamless layer, the Slate layer below
// shows through behind him, then the cursor turns it back on.
FX.def("sc_layers-panel", {
  name: "Layers Panel", cat: "ui",
  desc: "A frosted design-app layers panel slides in listing Man, Chair and two seamless layers; a cursor clicks the eye on the Sky layer, the backdrop behind him drops to deep slate, then it clicks again and the studio comes back.",
  use: "Behind-the-scenes, design, editing or 'it's all layers' moments: show that the shot is built and can be changed.",
  needs: ["cut", "plate"],
  params: { top: "Seamless · Sky", under: "Seamless · Slate" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.4], ["pv-tick", 0.08, -24, -0.4], ["pv-click", 0.48, -14, -0.3], ["pv-thump", 0.5, -18, 0], ["pv-click", 0.84, -15, -0.3], ["pv-whip", 1.0, -21, -0.2]],
  setup(L) {
    const P = this.params;
    const bg = el("div", "abs", L.IB); bg.style.cssText = "left:0;top:0;width:1080px;height:1920px;isolation:isolate";
    bg.innerHTML = `<img src="${L.plateUrl}" style="position:absolute;left:0;top:0;width:1080px;height:1920px;filter:contrast(1.08)"><div style="position:absolute;inset:0;background:linear-gradient(170deg,#CDD7DE 0%,#BCC8D0 15%,#8495A4 30%,#7A8C9C 45%,#6E8091 100%);mix-blend-mode:multiply"></div><div style="position:absolute;left:360px;top:1548px;width:560px;height:80px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,30,40,.42),rgba(20,30,40,0));filter:blur(6px)"></div><div style="position:absolute;left:170px;top:1572px;width:260px;height:56px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,30,40,.5),rgba(20,30,40,0));filter:blur(5px)"></div>`;
    const eye = `<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path class="lid" d="M3 15c3.4-5.6 7.4-8.4 12-8.4s8.6 2.8 12 8.4c-3.4 5.6-7.4 8.4-12 8.4S6.4 20.6 3 15z"/><circle class="pup" cx="15" cy="15" r="3.6"/><path class="sl" d="M5 25L25 5" opacity="0"/></svg>`;
    const icons = {
      man: `<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2"><circle cx="15" cy="9.5" r="4.5"/><path d="M6 26c.8-5.6 4.4-8.6 9-8.6s8.2 3 9 8.6" stroke-linecap="round"/></svg>`,
      chair: `<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 4v13M8 17h14M9 17l-1.5 10M21 17l1.5 10M17 17l.6 6"/></svg>`,
      frame: `<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 4v22M20 4v22M4 10h22M4 20h22"/></svg>`,
    };
    const sw = (c) => `<span style="width:30px;height:30px;border-radius:8px;background:${c};box-shadow:inset 0 0 0 1px rgba(18,24,32,.18)"></span>`;
    const rows = [
      { ic: icons.frame, nm: "Studio Chair", lv: 0, b: true },
      { ic: icons.man, nm: "Man", lv: 1 },
      { ic: icons.chair, nm: "Chair", lv: 1 },
      { ic: sw("linear-gradient(160deg,#D3DEE3,#AFC0C6)"), nm: P.top, lv: 1, key: true },
      { ic: sw("linear-gradient(160deg,#7A8C9C,#55687A)"), nm: P.under, lv: 1 },
    ];
    const pn = el("div", "abs", L.OV);
    pn.style.cssText = "left:72px;top:392px;width:478px;padding:22px 18px 18px;border-radius:30px;background:rgba(248,250,251,.8);border:1px solid rgba(255,255,255,.9);backdrop-filter:blur(26px) saturate(1.15);-webkit-backdrop-filter:blur(26px) saturate(1.15);box-shadow:0 34px 80px rgba(38,56,70,.28),0 8px 22px rgba(38,56,70,.16),inset 0 1px 0 #fff;transform-origin:0 0";
    pn.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;padding:0 12px 16px">
        <div style="display:flex;gap:26px;align-items:baseline"><span style="font:700 28px var(--sans);color:var(--ink)">Layers</span><span style="font:600 24px var(--sans);color:rgba(18,24,32,.42)">Assets</span></div>
        <span style="font:500 20px var(--mono);letter-spacing:.14em;color:var(--slate)">5 LAYERS</span></div>
      <div style="height:1px;background:rgba(18,24,32,.1);margin:0 6px 10px"></div>` +
      rows.map((r, i) => `<div class="rw" style="position:relative;display:flex;align-items:center;gap:16px;height:66px;padding:0 14px 0 ${18 + r.lv * 30}px;border-radius:16px;color:var(--ink)">
        <div class="hl" style="position:absolute;inset:0;border-radius:16px;background:rgba(111,132,146,.16);opacity:0"></div>
        ${r.key ? `<div class="sel" style="position:absolute;inset:0;border-radius:16px;box-shadow:inset 0 0 0 2px var(--copper);opacity:0"></div>` : ""}
        <span style="position:relative;display:flex;color:var(--slate)">${r.ic}</span>
        <span class="nm" style="position:relative;flex:1;font:${r.b ? 700 : 500} 26px var(--sans);letter-spacing:-.005em;white-space:nowrap">${r.nm}</span>
        <span class="ey" style="position:relative;display:flex;color:var(--slate)">${eye}</span></div>`).join("");
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:44px;height:52px;filter:drop-shadow(0 8px 12px rgba(38,56,70,.35));transform-origin:6px 4px";
    cur.innerHTML = `<svg width="44" height="52" viewBox="0 0 44 52"><path d="M6 4 L6 40 L15 31.5 L21.5 46 L28 43 L21.6 29 L34 29 Z" fill="#121820" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
    const rp = el("div", "abs", L.OV);
    rp.style.cssText = "left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:2px solid rgba(18,24,32,.5);opacity:0";
    const R = [...pn.querySelectorAll(".rw")];
    return { bg, pn, R, cur, rp, rows };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const C1 = 0.48, C2 = 0.84;                                       // the two clicks
    const hidden = lt >= C1 && lt < C2;
    // backdrop swap (fast crossfade, like a layer toggle that renders a beat later)
    const sw = clamp((lt - C1) / 0.09) * (1 - clamp((lt - C2) / 0.09));
    const swE = ioCubic(sw);
    if (swE > 0.001) { L.need(L.plateUrl); L.cut(true); s.bg.style.opacity = swE.toFixed(3); vis(s.bg, true); if (swE > 0.5) L.wm(true); }
    else vis(s.bg, false);
    // panel in / out
    const pin = spring(lt, 0.78, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.pn, clamp(lt / 0.1) * (1 - pout), (1 - clamp(lt / 0.14)) * 6 + pout * 6,
      `translate(${(-40 * (1 - pin) - 30 * pout).toFixed(1)}px,${(24 * (1 - pin)).toFixed(1)}px) scale(${(0.96 + 0.04 * pin).toFixed(4)})`);
    s.R.forEach((r, i) => {
      const a = oCubic(clamp((lt - 0.05 - i * 0.03) / 0.2));
      r.style.opacity = a.toFixed(3); r.style.transform = `translateY(${((1 - a) * 14).toFixed(1)}px)`;
    });
    // key row: hover highlight + copper selection while the cursor is on it
    const key = s.R[3], hov = clamp((lt - 0.4) / 0.08) * (1 - clamp((lt - 0.95) / 0.1));
    key.querySelector(".hl").style.opacity = hov.toFixed(3);
    key.querySelector(".sel").style.opacity = (clamp((lt - C1) / 0.06) * (1 - clamp((lt - 0.95) / 0.1))).toFixed(3);
    key.querySelector(".nm").style.opacity = hidden ? "0.42" : "1";
    key.querySelector(".sl").setAttribute("opacity", hidden ? "1" : "0");
    key.querySelector(".pup").setAttribute("opacity", hidden ? "0" : "1");
    key.querySelector(".lid").setAttribute("d", hidden ? "M5 17c3.2 3.4 6.6 5 10 5s6.8-1.6 10-5" : "M3 15c3.4-5.6 7.4-8.4 12-8.4s8.6 2.8 12 8.4c-3.4 5.6-7.4 8.4-12 8.4S6.4 20.6 3 15z");
    // cursor path: enters from lower right, glides to the eye, clicks twice, leaves
    const ey = key.querySelector(".ey");
    const EX = 72 + key.offsetLeft + ey.offsetLeft + 15, EY = 392 + key.offsetTop + ey.offsetTop + 15;   // eye of the Sky row
    const g1 = ioCubic(clamp((lt - 0.16) / 0.3)), g2 = ioCubic(clamp((lt - 0.95) / 0.24));
    const cx = lerp(lerp(700, EX, g1), 760, g2), cy = lerp(lerp(1060, EY, g1), 1000, g2);
    const press = (t0) => { const q = (lt - t0 + 0.05) / 0.12; return q > 0 && q < 1 ? Math.sin(Math.PI * q) : 0; };
    const pz = 1 - 0.14 * (press(C1) + press(C2));
    const ca = clamp((lt - 0.14) / 0.1) * (1 - clamp((lt - 1.02) / 0.12));
    fx(s.cur, ca, 0, `translate(${(cx - 6).toFixed(1)}px,${(cy - 4).toFixed(1)}px) scale(${pz.toFixed(3)})`);
    const rip = (t0) => clamp((lt - t0) / 0.32);
    const rr = rip(C2) > 0 ? rip(C2) : rip(C1);
    fx(s.rp, rr > 0 && rr < 1 ? 0.7 * (1 - rr) : 0, 0, `translate(${EX.toFixed(1)}px,${EY.toFixed(1)}px) scale(${(0.4 + 0.9 * oCubic(rr)).toFixed(3)})`);
  },
});
