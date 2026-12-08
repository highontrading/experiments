// Sun Patch: a time-lapse of the window light. The room dims a touch and a four-pane sun patch from the window
// sweeps across the concrete and the rug, then climbs up his legs and over him while he stays live; a small brass
// sundial readout races through the hours, then the light snaps back to now.
FX.def("cs_sun-patch", {
  name: "Sun Patch", cat: "camera",
  desc: "A time-lapse of the window light: the studio dims a touch and a four-pane patch of warm sun, mullion shadows and all, sweeps across the concrete and the rug, then climbs up his legs and over him while he stays live, as a small readout races through the hours.",
  use: "Passage of time, 'all day', patience, routines or golden-hour moods: a natural, in-room way to say time is flying.",
  needs: [],
  params: { from: 9, to: 18 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -22, 0.5], ["pv-glow", 0.06, -19, 0.4], ["tick-tock", 0.12, -26, 0.4], ["pv-shimmer", 0.5, -22, -0.2], ["pv-reverse", 0.98, -21, 0.3]],
  setup(L) {
    const mk = (blend, op) => { const w = el("div", "abs", L.IF); w.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:${blend};opacity:${op};`; return w; };
    const dim = el("div", "abs", L.IF); dim.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(120% 80% at 95% 40%,rgba(30,18,8,0),rgba(30,18,8,.55));mix-blend-mode:multiply;";
    // the patch: 2x2 panes with mullions, soft penumbra
    const pane = (par, col) => { const p = el("div", "abs", par);
      p.style.cssText = `left:0;top:0;width:400px;height:400px;transform-origin:0 0;filter:blur(9px);
        background:
          linear-gradient(90deg, transparent 0 47%, rgba(0,0,0,1) 47% 53%, transparent 53% 100%),
          linear-gradient(0deg, transparent 0 46%, rgba(0,0,0,1) 46% 54%, transparent 54% 100%);
        -webkit-mask: none;`;
      p.innerHTML = `<div style="position:absolute;inset:0;background:${col};
        -webkit-mask-image:linear-gradient(90deg,#000 0 46%,transparent 46% 54%,#000 54% 100%),linear-gradient(0deg,#000 0 45%,transparent 45% 55%,#000 55% 100%);
        -webkit-mask-composite:source-in;mask-composite:intersect;"></div>`;
      p.style.background = "none"; return p; };
    const A = mk("soft-light", 1), B = mk("screen", 1);
    const pa = pane(A, "rgba(255,196,120,1)"), pb = pane(B, "radial-gradient(closest-side,rgba(255,206,140,.75),rgba(255,180,110,.5))");
    // dust in the beam
    const dust = el("canvas", "", L.IF); dust.width = 1080; dust.height = 1920; dust.style.cssText = "position:absolute;left:0;top:0;";
    // time readout (brass sundial pill)
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = `left:0;top:0;display:flex;align-items:center;gap:16px;padding:14px 24px 14px 16px;border-radius:999px;white-space:nowrap;
      background:rgba(30,20,12,.55);border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 12px 30px rgba(24,12,4,.45);`;
    pill.innerHTML = `<svg width="44" height="44" viewBox="0 0 44 44"><defs><linearGradient id="csSunBr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF0D2"/><stop offset=".45" stop-color="#E3C08A"/><stop offset="1" stop-color="#A97B42"/></linearGradient></defs>
        <circle cx="22" cy="22" r="20" fill="url(#csSunBr)"/><circle cx="22" cy="22" r="15" fill="none" stroke="rgba(60,40,15,.35)" stroke-width="1"/>
        <g class="gn"><path d="M22 22 L22 6" stroke="#2A1A0E" stroke-width="2.6" stroke-linecap="round"/></g><circle cx="22" cy="22" r="2.6" fill="#E4572E"/></svg>
      <span class="tm" style="font:500 26px var(--mono);letter-spacing:.12em;color:var(--cream)">09:00</span><span class="ap" style="font:500 20px var(--mono);letter-spacing:.18em;color:var(--tan)">TIME-LAPSE</span>`;
    return { dim, A, B, pa, pb, dust, dg: dust.getContext("2d"), pill, tm: pill.querySelector(".tm"), gn: pill.querySelector(".gn") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const env = Math.min(oCubic(clamp(lt / 0.2)), 1 - ioCubic(clamp((lt - (d - 0.2)) / 0.2)));
    // sweep progress (the sun moving): 0 floor right -> 1 up over him
    const sw = ioSine(clamp((lt - 0.06) / (d - 0.28)));
    // path of the patch centre and its shape (it lengthens and tilts as the sun drops)
    const pts = [[930, 1560], [560, 1500], [380, 1340], [520, 1060]];
    const seg = sw * 3, i0 = Math.min(2, Math.floor(seg)), f = seg - i0;
    const sm = (a, b) => lerp(a, b, ioSine(f));
    const cx = sm(pts[i0][0], pts[i0 + 1][0]), cy = sm(pts[i0][1], pts[i0 + 1][1]);
    const wv = lerp(300, 340, sw), hv = lerp(170, 300, sw), skew = lerp(-0.9, -0.35, sw), rot = lerp(-8, -22, sw);
    const tf = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) skewX(${(skew * 45).toFixed(2)}deg) translate(${(-wv / 2).toFixed(1)}px,${(-hv / 2).toFixed(1)}px) scale(${(wv / 400).toFixed(4)},${(hv / 400).toFixed(4)})`;
    const flick = 0.92 + 0.08 * Math.sin(lt * 37) * Math.sin(lt * 13);      // time-lapse cloud flicker
    [s.pa, s.pb].forEach(p => p.style.transform = tf);
    s.A.style.opacity = (env * flick).toFixed(3); s.B.style.opacity = (env * 0.75 * flick).toFixed(3);
    s.dim.style.opacity = (env * 0.75).toFixed(3);
    // warm cast on the whole room as the day goes golden
    L.video({ filter: `sepia(${(0.12 * env * sw).toFixed(3)}) saturate(${(1 + 0.12 * env).toFixed(3)})` });
    // dust drifting in the beam
    const g = s.dg; g.clearRect(0, 0, 1080, 1920);
    const r = rng(404);
    for (let i = 0; i < 40; i++) { const ox = (r() - 0.5) * 300, oy = (r() - 0.5) * 220, ph = r() * 6.28;
      const x = cx + ox + Math.sin(lt * 1.3 + ph) * 18, y = cy + oy - lt * 30 + Math.cos(lt * 1.1 + ph) * 12;
      const a = env * (0.2 + 0.4 * r()) * clamp(1 - Math.hypot(ox / 170, oy / 120));
      if (a <= 0.01) continue;
      g.fillStyle = `rgba(255,236,200,${a.toFixed(3)})`; g.beginPath(); g.arc(x, y, 1 + r() * 1.8, 0, 6.283); g.fill(); }
    // readout: hours race
    const h = lerp(P.from, P.to, sw), hh = Math.floor(h), mm = Math.floor((h - hh) * 60);
    txt(s.tm, `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`);
    s.gn.setAttribute("transform", `rotate(${((h - 12) * 15).toFixed(1)} 22 22)`);
    const pin = oQuint(clamp((lt - 0.06) / 0.24)), pout = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.pill, pin * (1 - pout), 0, `translate(${(600 + (1 - pin) * 30).toFixed(1)}px,404px)`);
  },
});
