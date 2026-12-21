// Notify Stack: iOS-grade glass notifications arrive one after another above the speaker; each new one slides down
// into the top slot with a soft settle while the earlier ones recede behind it, scaled back and dimmed, like a real
// lock screen.
FX.def("notify-stack", {
  name: "Notify Stack", cat: "ui",
  desc: "Frosted-glass notifications arrive one after another above the speaker: each new one settles into the top slot with a soft spring and a gentle chime while the earlier ones recede behind it, scaled back and dimmed like a real lock-screen stack.",
  use: "Results arriving: payments, orders, bookings, replies ('Payment received $240'). The proof-of-traction beat.",
  needs: [],
  params: { items: [{ app: "Payments", time: "now", title: "Payment received", body: "$240.00 from Maya L.", icon: "card", color: "6E7BFF" },
                    { app: "Payments", time: "now", title: "Payment received", body: "$1,180.00 from Northfield Co.", icon: "card", color: "6E7BFF" },
                    { app: "Store", time: "now", title: "New order #2041", body: "3 items · $86.00", icon: "bag", color: "1FB87A" }],
            theme: "light", gap: 0.62 },
  pre: 0.02, post: 0.1, dur: 3.0,
  sfx: [["mfxu-notify", 0.05, -17, 0], ["mfxu-haptic", 0.08, -16, 0], ["mfxu-tap", 0.67, -18, 0], ["mfxu-chime-3", 0.7, -20, 0],
        ["mfxu-tap", 1.29, -18, 0], ["mfxu-chime-5", 1.32, -20, 0], ["mfxu-tick", 2.7, -24, 0]],
  setup(L) {
    const p = this.params, light = p.theme === "light";
    const ICON = { card: `<rect x="-20" y="-14" width="40" height="28" rx="6" fill="none" stroke="#fff" stroke-width="4"/><rect x="-20" y="-6" width="40" height="6" fill="#fff"/>`,
                   bag: `<path d="M -16 -6 L 16 -6 L 13 18 L -13 18 Z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/><path d="M -8 -6 C -8 -18, 8 -18, 8 -6" fill="none" stroke="#fff" stroke-width="4"/>`,
                   cal: `<rect x="-18" y="-15" width="36" height="32" rx="6" fill="none" stroke="#fff" stroke-width="4"/><path d="M -18 -5 L 18 -5" stroke="#fff" stroke-width="4"/>`,
                   spark: `<path d="M 0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z" fill="#fff"/>`,
                   mail: `<rect x="-19" y="-13" width="38" height="26" rx="5" fill="none" stroke="#fff" stroke-width="4"/><path d="M -17 -10 L 0 3 L 17 -10" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>` };
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const cards = p.items.map(it => {
      const c = el("div", "abs " + (light ? "mc-glass-l" : "mc-glass-d"), root);
      c.style.cssText += ";width:860px;height:150px;border-radius:40px;display:flex;align-items:center;gap:26px;padding:0 34px;transform-origin:50% 0";
      c.innerHTML = `<div style="flex:none;width:84px;height:84px;border-radius:22px;background:linear-gradient(160deg, ${lighten("#" + it.color, .25)}, #${it.color});display:flex;align-items:center;justify-content:center;box-shadow:0 6px 16px ${rgba("#" + it.color, .35)}"><svg width="48" height="48" viewBox="-24 -24 48 48">${ICON[it.icon] || ICON.spark}</svg></div>
        <div style="flex:1;min-width:0;font-family:var(--sans)"><div style="display:flex;justify-content:space-between;font-size:26px;font-weight:500;opacity:.55;letter-spacing:.01em"><span>${it.app.toUpperCase()}</span><span>${it.time}</span></div>
        <div style="margin-top:4px;font-size:38px;font-weight:650;letter-spacing:-.02em;white-space:nowrap">${it.title}</div><div style="font-size:34px;font-weight:450;opacity:.72;letter-spacing:-.01em;white-space:nowrap">${it.body}</div></div>`;
      return c;
    });
    return { root, cards };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; if (p.theme === "light") MK.light();
    const y0 = Math.max(70, k.head[1] - 420), out = seg(k.t, k.t1 - 0.42, k.t1), n = s.cards.length;
    const arr = (i) => 0.05 + i * p.gap;
    let shown = 0; for (let i = 0; i < n; i++) if (t >= arr(i)) shown = i + 1;
    s.cards.forEach((c, i) => {
      const a = spring(t - arr(i), 0.62, 13);
      if (t < arr(i) - 0.02) { c.style.display = "none"; return; }
      c.style.display = "flex";
      // depth = how many newer cards sit in front of it (smoothly, as each newer one arrives)
      let depth = 0; for (let j = i + 1; j < n; j++) depth += clamp(spring(t - arr(j), 0.7, 12), 0, 1);
      const sc = 1 - 0.055 * depth, y = y0 + depth * 30 - (1 - a) * 70;
      const ex = iCubic(seg(k.t, k.t1 - 0.42 + (n - 1 - i) * 0.04, k.t1 - 0.06));
      c.style.left = "110px"; c.style.top = `${(y - ex * 40).toFixed(1)}px`;
      c.style.transform = `scale(${(sc * (0.96 + 0.04 * clamp(a))).toFixed(4)})`;
      c.style.opacity = (clamp(a * 1.5) * (1 - 0.32 * Math.min(depth, 2)) * (1 - ex) * (depth > 2.2 ? 0 : 1)).toFixed(3);
      c.style.filter = `blur(${((1 - clamp(a)) * 10 + depth * 0.8 + ex * 10).toFixed(2)}px)`;
      c.style.zIndex = String(10 + i);
    });
  },
});
