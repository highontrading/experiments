// Card Orbit: glass app cards orbit the speaker on a tilted 3D ellipse; on the far side they pass behind the person
// (under the cut-out), on the near side they sweep in front, scaling and focusing with depth; a title sets above.
FX.def("card-orbit", {
  name: "Card Orbit", cat: "ui",
  desc: "Frosted app cards orbit the speaker on a tilted 3D ellipse, passing behind their body on the far side and sweeping in front on the near side, scaling and pulling focus with depth, while a serif title sets above their head; the orbit widens and the cards spin away to leave.",
  use: "A whole stack or toolkit ('your stack, automated'): tools, apps, channels, services around one person.",
  needs: ["cut"],
  params: { kicker: "YOUR STACK", title: "automated.", cards: ["CRM", "Invoices", "Email", "Calendar", "Analytics", "Support"], theme: "dark", accent: "8FB4FF" },
  pre: 0.02, post: 0.1, dur: 3.6,
  sfx: [["mfxu-glow", 0.0, -21, 0], ["mfxu-tap", 0.15, -20, -0.4], ["mfxu-tap", 0.27, -20, 0.4], ["mfxu-tap", 0.39, -20, -0.2], ["mfxu-tap", 0.51, -20, 0.2],
        ["mfxu-tap", 0.63, -20, -0.4], ["mfxu-tap", 0.75, -20, 0.4], ["mfxu-chime-2", 0.6, -21, 0], ["mfxu-key", 0.9, -23, 0], ["mfxu-chime-4", 1.1, -21, 0], ["mfxu-tick", 3.3, -22, 0]],
  setup(L) {
    const p = this.params, light = p.theme === "light", ink = light ? "#0D0E11" : "#F4F5F7", A = "#" + p.accent;
    const back = el("div", "abs", L.IB), front = el("div", "abs", L.IF);
    [back, front].forEach(r => r.style.cssText = "left:0;top:0;width:1080px;height:1920px");
    const GL = ["M -12 -12 H 12 V 12 H -12 Z", "M -12 -8 H 12 M -12 0 H 12 M -12 8 H 4", "M -13 -9 H 13 V 9 H -13 Z M -13 -9 L 0 2 L 13 -9", "M -12 -10 H 12 V 12 H -12 Z M -12 -3 H 12",
                "M -12 10 V 0 M -4 10 V -6 M 4 10 V -2 M 12 10 V -11", "M -12 0 A 12 12 0 1 1 0 12 L -12 12 Z"];
    const mk = (parent, label, i) => { const c = el("div", "abs " + (light ? "mc-glass-l" : "mc-glass-d"), parent);
      c.style.cssText += ";width:300px;height:116px;border-radius:32px;display:flex;align-items:center;gap:20px;padding:0 26px;transform-origin:50% 50%";
      c.innerHTML = `<div style="flex:none;width:64px;height:64px;border-radius:18px;background:${rgba(A, .2)};border:1.5px solid ${rgba(A, .5)};display:flex;align-items:center;justify-content:center">
        <svg width="34" height="34" viewBox="-17 -17 34 34"><path d="${GL[i % GL.length]}" fill="none" stroke="${A}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <span style="white-space:nowrap;font-family:var(--sans);font-weight:600;font-size:38px;letter-spacing:-.02em;color:${ink}">${label}</span>`; return c; };
    const cards = p.cards.map((lab, i) => ({ b: mk(back, lab, i), f: mk(front, lab, i) }));
    const head = el("div", "abs", front); head.style.cssText = `left:0;width:1080px;text-align:center;color:${ink}`;
    head.innerHTML = `<div class="k" style="font-family:var(--mono);font-weight:500;font-size:26px;letter-spacing:.3em;opacity:.7">${p.kicker}</div><div class="t" style="white-space:pre;font-family:var(--serif);font-style:italic;font-size:130px;line-height:1">${p.title}</div>`;
    return { back, front, cards, head, k: head.querySelector(".k"), tt: head.querySelector(".t") };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; L.cut(true); if (p.theme === "light") MK.light();
    const [cx, top, hw, chin] = k.head, cy = chin + 90, n = s.cards.length;
    const out = seg(k.t, k.t1 - 0.5, k.t1), eo = iCubic(out), grow = oQuint(seg(t, 0, 0.8));
    const RX = 430 * (0.3 + 0.7 * grow) * (1 + 0.5 * eo), RY = 120 * (0.3 + 0.7 * grow) * (1 + 0.5 * eo), tilt = -0.12;
    s.cards.forEach((c, i) => {
      const th = (i / n) * Math.PI * 2 + t * 0.8 + 0.4 + eo * 2.5, depth = Math.sin(th);
      const x0 = Math.cos(th) * RX, y0 = depth * RY;
      const x = cx + x0 * Math.cos(tilt) - y0 * Math.sin(tilt), y = cy + x0 * Math.sin(tilt) + y0 * Math.cos(tilt);
      const sc = 0.72 + 0.28 * (depth + 1) / 2, fade = clamp((t - 0.12 * i) / 0.25) * (1 - eo);
      const front = depth > 0, el_ = front ? c.f : c.b, other = front ? c.b : c.f;
      other.style.display = "none"; el_.style.display = "flex";
      el_.style.left = `${(x - 150).toFixed(1)}px`; el_.style.top = `${(y - 58).toFixed(1)}px`;
      el_.style.transform = `scale(${sc.toFixed(4)})`;
      el_.style.opacity = (fade * (0.55 + 0.45 * (depth + 1) / 2)).toFixed(3);
      el_.style.filter = `blur(${((1 - (depth + 1) / 2) * 4 + eo * 8).toFixed(2)}px)`;
    });
    // title above the head
    s.head.style.top = `${(top - 330).toFixed(1)}px`;
    const ka = oCubic(seg(t, 0.4, 0.8)), ta = oQuint(seg(t, 0.55, 1.2));
    s.k.style.opacity = (0.7 * ka * (1 - eo)).toFixed(3);
    s.tt.style.opacity = (ta * (1 - eo)).toFixed(3); s.tt.style.filter = `blur(${((1 - ta) * 12 + eo * 10).toFixed(1)}px)`;
    s.tt.style.transform = `translateY(${((1 - ta) * 30).toFixed(1)}px)`; s.tt.style.letterSpacing = `${(0.04 - 0.06 * ta).toFixed(3)}em`;
  },
});
