// Go Live: a glass "Go Live" button is pressed and morphs into a saffron LIVE badge; viewers tick up, hearts float and comments roll in.
FX.def("pu_go-live", {
  name: "Go Live", cat: "ui",
  desc: "A glass 'Go Live' button is pressed and morphs up into a saffron LIVE badge, a viewer count races into the thousands, soft pearl and lilac hearts float up the right edge and live comments slide in.",
  use: "Announcing a livestream, launches and drops, 'we're live' energy, or any moment that should feel real-time and social.",
  needs: [],
  params: { viewers: 12480, comments: "mila.v: the chain detail, orin: this grade is unreal" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18], ["pv-click", 0.15, -13], ["pv-whip", 0.22, -18], ["pv-chime", 0.38, -16], ["heart-pop", 0.5, -22, 0.6],
        ["pv-pop3", 0.58, -22, -0.4], ["heart-pop", 0.7, -23, 0.6], ["pv-pop2", 0.78, -22, -0.4]],
  setup(L) {
    const btn = el("div", "abs", L.OV);
    btn.style.cssText = "overflow:hidden;border:1px solid rgba(245,241,250,.22);box-shadow:0 26px 60px rgba(8,4,28,.5), inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);";
    const bA = el("div", "abs", btn);    // button face
    bA.style.cssText = "inset:0;display:flex;align-items:center;justify-content:center;gap:18px;font:700 42px var(--sans);color:var(--ivory);letter-spacing:-.01em;white-space:nowrap;";
    bA.innerHTML = `<svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#F5F1FA" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="3.2" fill="#FFB547" stroke="none"/><path d="M7.5 7.5a6.4 6.4 0 0 0 0 9M16.5 7.5a6.4 6.4 0 0 1 0 9"/><path d="M4.6 4.6a10.5 10.5 0 0 0 0 14.8M19.4 4.6a10.5 10.5 0 0 1 0 14.8" opacity=".55"/></svg>Go Live`;
    const bB = el("div", "abs", btn);    // LIVE badge face
    bB.style.cssText = "inset:0;display:flex;align-items:center;justify-content:center;gap:12px;font:800 28px var(--sans);letter-spacing:.12em;color:#160F33;white-space:nowrap;";
    bB.innerHTML = `<span class="pd" style="width:12px;height:12px;border-radius:50%;background:#160F33"></span>LIVE`;
    const ripple = el("div", "abs", L.OV);
    ripple.style.cssText = "left:540px;top:1400px;width:400px;height:400px;margin:-200px 0 0 -200px;border-radius:50%;border:2px solid rgba(245,241,250,.7);";
    const view = el("div", "abs", L.OV);
    view.style.cssText = "left:226px;top:367px;height:56px;padding:0 22px 0 18px;border-radius:999px;display:flex;align-items:center;gap:12px;background:rgba(22,16,52,.55);border:1px solid var(--hair);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 12px 30px rgba(8,4,28,.4);font:600 28px var(--sans);color:var(--ivory);white-space:nowrap;";
    view.innerHTML = `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#DCD3F0" stroke-width="1.8"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span class="n" style="font-variant-numeric:tabular-nums">0</span>`;
    // hearts: custom path, pearl/lilac/violet gradients
    const HP = "M12 21.2s-8.6-5.3-10.5-10.6C.4 7 2.6 3 6.5 3c2.3 0 3.9 1.3 5.5 3.4C13.6 4.3 15.2 3 17.5 3c3.9 0 6.1 4 5 7.6C20.6 15.9 12 21.2 12 21.2z";
    const fills = [["#FFFFFF", "#DCD3F0"], ["#D9CEFF", "#9C8BE8"], ["#B9A8F2", "#6E5BD6"]];
    const r = rng(8125);
    const hearts = [];
    for (let i = 0; i < 16; i++) {
      const fi = Math.floor(r() * 3), sz = 46 + r() * 34;
      const h = el("div", "abs", L.OV);
      h.innerHTML = `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" style="overflow:visible;filter:drop-shadow(0 8px 14px rgba(8,4,28,.45))"><defs><linearGradient id="puGLh${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${fills[fi][0]}"/><stop offset="1" stop-color="${fills[fi][1]}"/></linearGradient></defs><path d="${HP}" fill="url(#puGLh${i})"/><path d="M6.2 6.2c-1.4.3-2.3 1.6-2.2 3" stroke="rgba(255,255,255,.75)" stroke-width="1.3" fill="none" stroke-linecap="round"/></svg>`;
      hearts.push({ h, sz, t: 0.34 + i * 0.045 + r() * 0.03, x: 830 + r() * 80, sway: 16 + r() * 26, w: 5 + r() * 4, ph: r() * 6, rise: 520 + r() * 260, rot: (r() - 0.5) * 24 });
    }
    const comments = [["M", "mila.v", "the chain detail though", "#B9A8F2"], ["O", "orin.studio", "this grade is unreal", "#F5F1FA"], ["K", "kaito", "fit of the year", "#9C8BE8"]].map(([a, u, t, c]) => {
      const d = el("div", "abs", L.OV);
      d.style.cssText = "left:72px;display:flex;align-items:center;gap:16px;padding:12px 24px 12px 12px;border-radius:999px;background:rgba(22,16,52,.5);border:1px solid var(--hair);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 12px 30px rgba(8,4,28,.35);white-space:nowrap;";
      d.innerHTML = `<div style="width:52px;height:52px;border-radius:50%;background:linear-gradient(135deg, ${c}, #3A2D93);display:flex;align-items:center;justify-content:center;font:700 24px var(--sans);color:#160F33">${a}</div>
        <div><div style="font:600 22px var(--sans);color:var(--muted)">${u}</div><div style="font:600 28px var(--sans);color:var(--ivory);margin-top:1px">${t}</div></div>`;
      return d;
    });
    return { btn, bA, bB, pd: bB.querySelector(".pd"), ripple, view, n: view.querySelector(".n"), hearts, comments };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    const ex = k.out(0.18, iCubic);
    // button pops in, gets pressed, then morphs into the badge
    const pin = spring(lt, 0.62, 18);
    const press = 1 - 0.07 * Math.sin(clamp((lt - 0.12) / 0.1) * Math.PI);
    const m = ioQuint(clamp((lt - 0.22) / 0.24));
    const A = { x: 540 - 190, y: 1345, w: 380, h: 112, r: 56 }, B = { x: 72, y: 366, w: 140, h: 58, r: 29 };
    const g = (p) => lerp(A[p], B[p], m);
    const sc = clamp(pin, 0, 1.1) * press;
    Object.assign(s.btn.style, { left: g("x").toFixed(1) + "px", top: (g("y") - ex * 20).toFixed(1) + "px", width: g("w").toFixed(1) + "px",
      height: g("h").toFixed(1) + "px", borderRadius: g("r").toFixed(1) + "px", transform: `scale(${sc.toFixed(4)})` });
    s.btn.style.background = m < 0.5 ? `rgba(30,22,66,${(0.62).toFixed(2)})` : "#FFB547";
    s.btn.style.background = `linear-gradient(180deg, rgba(${Math.round(lerp(44, 255, m))},${Math.round(lerp(34, 196, m))},${Math.round(lerp(92, 98, m))},${lerp(0.66, 1, m).toFixed(3)}), rgba(${Math.round(lerp(22, 255, m))},${Math.round(lerp(16, 170, m))},${Math.round(lerp(52, 50, m))},${lerp(0.7, 1, m).toFixed(3)}))`;
    s.btn.style.opacity = (clamp(pin * 3) * (1 - ex)).toFixed(3);
    s.bA.style.opacity = (1 - clamp(m * 2.2)).toFixed(3);
    s.bB.style.opacity = clamp((m - 0.55) / 0.35).toFixed(3);
    s.pd.style.opacity = (0.45 + 0.55 * (0.5 + 0.5 * Math.cos(lt * 12))).toFixed(3);
    // press ripple
    const rp = clamp((lt - 0.14) / 0.4);
    vis(s.ripple, rp > 0 && rp < 1);
    s.ripple.style.transform = `scale(${(0.6 + oExpo(rp) * 0.9).toFixed(3)}) scaleY(.4)`;
    s.ripple.style.opacity = ((1 - rp) * 0.8).toFixed(3);
    // viewer count
    const va = oExpo(clamp((lt - 0.4) / 0.22));
    fx(s.view, va * (1 - ex), (1 - va) * 6, `translateX(${((1 - va) * -24).toFixed(1)}px)`);
    const n = Math.round(12480 * oCubic(clamp((lt - 0.4) / 0.62)));
    txt(s.n, n >= 10000 ? `${(n / 1000).toFixed(1)}K` : fmt(n));
    // hearts
    s.hearts.forEach(H => {
      const p = (lt - H.t) / 0.62;
      if (p < 0 || p > 1) { vis(H.h, false); return; }
      vis(H.h, true);
      const pop = oBack(clamp(p / 0.18), 2.2);
      const y = 1480 - oCubic(p) * H.rise, x = H.x + Math.sin(p * H.w + H.ph) * H.sway - H.sz / 2;
      H.h.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(H.rot * p).toFixed(2)}deg) scale(${(pop * (1 - 0.25 * p)).toFixed(3)})`;
      H.h.style.opacity = (Math.min(1, (1 - p) * 2.5) * (1 - ex)).toFixed(3);
    });
    // live comments roll in from the bottom-left (newest at the bottom)
    s.comments.forEach((d, i) => {
      const t0 = 0.5 + i * 0.16;
      const a = spring(lt - t0, 0.78, 16);
      const later = s.comments.slice(i + 1).reduce((acc, _, j) => acc + clamp(spring(lt - (0.5 + (i + 1 + j) * 0.16), 0.8, 16)), 0);
      const y = 1468 - later * 104 + (1 - clamp(a)) * 50;
      d.style.top = y.toFixed(1) + "px";
      fx(d, clamp(a * 1.4) * (1 - ex) * (1 - 0.25 * later), (1 - clamp(a)) * 6);
      vis(d, lt > t0, "flex");
    });
    void D;
  },
});
