// Invoice Rise: a glowing phone-shaped card rises from the bottom of the frame like a notification you can't miss;
// its amount counts up fast and settles, a badge pops beside it and a tilted caption swings in above.
FX.def("invoice-rise", {
  name: "Invoice Rise", cat: "ui",
  desc: "A glowing phone-shaped card, notch and all, rises out of the bottom of the frame on a spring with a warm bloom behind it; its big amount counts up at speed and settles with a lock, a little badge tile pops out at its corner and a tilted two-line caption swings in above.",
  use: "Money in: invoices, payouts, revenue, a client paying ('Developer invoice $6,959'). Also works for any big number arriving on a phone.",
  needs: [],
  params: { title: "Developer Invoice", from: 4200, to: 6959, prefix: "$", caption: "The kind of", word: "internal system", accent: "FFD21F" },
  pre: 0.04, post: 0.12, dur: 3.8,
  sfx: [["mfx-whoosh", 0.0, -16, 0], ["mfx-glass", 0.32, -14, 0], ["mfx-roll", 0.4, -14, -0.1], ["mfx-roll", 0.95, -17, 0.1],
        ["mfx-lock", 1.55, -11, 0], ["mfx-ping-5", 1.58, -17, 0], ["mfx-pop", 0.7, -15, -0.3], ["mfx-swish", 0.9, -18, 0.35], ["mfx-whoosh", 3.4, -20, 0]],
  setup(L) {
    const A = "#" + this.params.accent, p = this.params;
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const halo = el("div", "abs", root);
    halo.style.cssText = `left:40px;width:1000px;height:900px;border-radius:50%;background:radial-gradient(closest-side, ${rgba(A, .45)}, transparent);mix-blend-mode:screen`;
    const card = el("div", "abs", root);
    card.style.cssText = `width:600px;height:840px;border-radius:96px;overflow:hidden;background:linear-gradient(180deg, ${lighten(A, .72)}, ${lighten(A, .25)} 45%, ${A});
      box-shadow:0 0 0 3px ${rgba(lighten(A, .8), .9)}, 0 0 60px ${rgba(A, .7)}, 0 0 160px ${rgba(A, .4)}, inset 0 3px 0 #fff;text-align:center`;
    card.innerHTML = `<div style="margin:40px auto 0;width:190px;height:52px;border-radius:30px;background:#141414"></div>
      <div style="margin-top:56px;font-family:var(--sans);font-weight:600;font-size:40px;letter-spacing:-.02em;color:#2A2410">${p.title}</div>
      <div class="amt" style="margin-top:6px;font-family:var(--grot);font-weight:700;font-size:128px;letter-spacing:-.05em;color:#17130A;font-variant-numeric:tabular-nums"></div>
      <div style="margin:22px auto 0;width:400px;height:10px;border-radius:6px;background:rgba(40,30,0,.18)"></div>
      <div style="margin:16px auto 0;width:300px;height:10px;border-radius:6px;background:rgba(40,30,0,.12)"></div>
      <div style="margin:64px auto 0;width:500px;height:2px;background:rgba(40,30,0,.14)"></div>
      <div style="margin:30px auto 0;width:500px;display:flex;justify-content:space-between;align-items:center;font-family:var(--sans);font-size:32px;color:#2A2410">
        <span style="font-weight:500;opacity:.7">Status</span>
        <span class="paid" style="display:inline-flex;align-items:center;gap:10px;padding:10px 22px;border-radius:30px;background:#17130A;color:${lighten(A, .35)};font-weight:700;font-size:30px">Paid <b style="font-weight:900">✓</b></span></div>
      <div style="position:absolute;left:200px;bottom:26px;width:200px;height:10px;border-radius:6px;background:rgba(20,16,4,.55)"></div>`;
    const badge = el("div", "abs", root);
    badge.style.cssText = `width:118px;height:118px;border-radius:34px;background:linear-gradient(160deg, ${lighten(A, .4)}, ${A});box-shadow:0 16px 40px rgba(0,0,0,.45), inset 0 2px 0 rgba(255,255,255,.7);display:flex;align-items:center;justify-content:center`;
    badge.innerHTML = `<svg width="64" height="64" viewBox="-32 -32 64 64"><circle r="22" fill="#17130A"/><path d="M -9 1 L -2 8 L 11 -7" fill="none" stroke="${lighten(A, .3)}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const cap = el("div", "abs", root);
    cap.style.cssText = "white-space:pre;font-family:var(--sans);color:#F4F5F7;line-height:1;transform-origin:0 100%";
    cap.innerHTML = `<div style="font-weight:600;font-style:italic;font-size:46px;letter-spacing:-.02em">${p.caption}</div><div style="font-weight:900;font-style:italic;font-size:66px;letter-spacing:-.04em;color:${A}">${p.word}</div>`;
    return { root, halo, card, amt: card.querySelector(".amt"), paid: card.querySelector(".paid"), badge, cap, A };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt, out = k.out(0.34, iCubic);
    const restTop = (k.head[1] + k.head[3]) / 2 - 330;     // the whole phone sits in frame, optically centred
    const rise = spring(t, 0.62, 10);
    s.card.style.left = `${540 - 300}px`;
    s.card.style.top = `${(restTop + (1 - rise) * 1500 + out * 1400).toFixed(1)}px`;
    s.card.style.transform = `rotate(${((1 - clamp(rise)) * 6).toFixed(2)}deg)`;
    s.halo.style.top = `${restTop - 300}px`;
    s.halo.style.opacity = (oCubic(seg(t, 0.15, 0.6)) * (1 - out)).toFixed(3);
    // amount: fast count, eased into the lock at 1.55 s
    const u = seg(t, 0.4, 1.55), v = lerp(p.from, p.to, 1 - Math.pow(1 - u, 3));
    txt(s.amt, p.prefix + Math.round(v).toLocaleString("en-US"));
    const lock = Math.exp(-Math.max(0, t - 1.55) * 9) * (t > 1.55 ? 1 : 0);
    s.amt.style.transform = `scale(${(1 + 0.08 * lock).toFixed(4)})`;
    mblur(s.amt, 0, u < 1 ? 3 * (1 - u) : 0);
    const pd = spring(t - 1.58, 0.42, 16);
    s.paid.style.transform = `scale(${Math.max(0, pd).toFixed(4)})`;
    // badge pops at the card's corner
    const b = spring(t - 0.7, 0.42, 16);
    s.badge.style.left = `${540 - 300 - 56}px`; s.badge.style.top = `${(restTop + 210 + (1 - rise) * 1500 + out * 1400).toFixed(1)}px`;
    s.badge.style.transform = `rotate(-10deg) scale(${Math.max(0, b).toFixed(4)})`;
    // tilted caption swings in above the card
    const c = spring(t - 0.9, 0.55, 12);
    s.cap.style.left = "470px"; s.cap.style.top = `${restTop - 250}px`;
    s.cap.style.transform = `rotate(${(-9 - (1 - clamp(c)) * 20).toFixed(2)}deg) translateX(${((1 - c) * 120).toFixed(1)}px)`;
    s.cap.style.opacity = (clamp((t - 0.9) / 0.08) * (1 - out)).toFixed(3);
  },
});
