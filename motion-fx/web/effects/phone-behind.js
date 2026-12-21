// Phone Behind: a giant glowing phone screen rises up behind the speaker, so they sit in front of it like a product
// shot; a status line types across the top of the screen above their head, glass UI chips pop out at its edges and
// a streak of light sweeps over the top corner before the phone drops away.
FX.def("phone-behind", {
  name: "Phone Behind", cat: "ui",
  desc: "A giant glowing phone, notch and all, rises up behind the speaker on a spring so they sit in front of its screen; a status line types across the top above their head, glass chips pop out at the edges, a light streak sweeps the corner and the screen breathes with light before dropping away.",
  use: "Growth, apps, results, 'you are growing': puts the speaker inside the product. Best on dark or coloured sets.",
  needs: ["cut"],
  params: { small: "You are", big: "Growing", accent: "2F6BFF", behind: true },
  pre: 0.04, post: 0.1, dur: 3.2,
  sfx: [["mfx-whoosh", 0.0, -14, 0], ["mfx-sub-kick", 0.34, -16, 0], ["mfx-glass", 0.36, -14, 0], ["mfx-key", 0.55, -20, 0],
        ["mfx-key-2", 0.66, -20, 0], ["mfx-swish", 0.78, -18, 0.1], ["mfx-pop", 0.95, -16, -0.4], ["mfx-ping-3", 1.0, -19, -0.4],
        ["mfx-pop", 1.12, -16, 0.4], ["mfx-ping-5", 1.16, -18, 0.4], ["mfx-shimmer", 1.25, -22, 0], ["mfx-whoosh", 2.85, -18, 0]],
  setup(L) {
    const A = "#" + this.params.accent, p = this.params;
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const glowB = el("div", "abs", root);
    glowB.style.cssText = `width:1200px;height:1500px;left:-60px;border-radius:50%;background:radial-gradient(closest-side, ${rgba(A, .45)}, transparent);mix-blend-mode:screen`;
    const ph = el("div", "abs", root);
    ph.style.cssText = `width:640px;height:1950px;border-radius:110px;overflow:hidden;
      background:linear-gradient(180deg, ${lighten(A, .25)} 0%, ${A} 25%, ${darken(A, .4)} 62%, ${rgba(darken(A, .7), .2)} 88%, ${rgba(darken(A, .7), 0)} 100%);
      box-shadow:0 0 0 3px ${rgba(lighten(A, .55), .75)}, 0 0 90px ${rgba(A, .55)}, inset 0 3px 0 rgba(255,255,255,.55), inset 0 0 60px ${rgba(lighten(A, .5), .35)}`;
    const notch = el("div", "abs", ph); notch.style.cssText = "left:255px;top:34px;width:130px;height:40px;border-radius:24px;background:#0A0D16;box-shadow:inset 0 0 0 2px rgba(255,255,255,.08)";
    const sheen = el("div", "abs", ph); sheen.style.cssText = "left:-200px;top:0;width:260px;height:1950px;background:linear-gradient(90deg, transparent, rgba(255,255,255,.22), transparent);transform:skewX(-14deg)";
    const ic = MK.svg(ph, 640, 200); ic.innerHTML = `<path class="ic" d="M 300 132 C 300 108, 340 108, 336 128 C 332 146, 306 142, 312 124 C 318 106, 350 112, 344 136" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
    const t1 = el("div", "abs", ph); t1.style.cssText = "left:0;top:160px;width:640px;text-align:center;white-space:pre;font-family:var(--sans);font-weight:500;font-size:58px;letter-spacing:-.03em;color:#fff";
    const t2 = el("div", "abs", ph); t2.style.cssText = `left:0;top:212px;width:640px;text-align:center;white-space:pre;font-family:var(--sans);font-weight:800;font-size:112px;letter-spacing:-.05em;color:#fff;text-shadow:0 0 30px ${rgba(lighten(A, .5), .8)}`;
    const c1 = splitChars(t1, p.small), c2 = splitChars(t2, p.big);
    const chipL = el("div", "abs mg-glass", root);
    chipL.style.cssText += `;width:150px;height:62px;border-radius:32px;border:3px solid ${rgba(lighten(A, .6), .85)};background:${rgba(darken(A, .6), .55)};display:flex;align-items:center;justify-content:center`;
    chipL.innerHTML = `<svg width="60" height="40" viewBox="0 0 60 40"><path d="M 18 28 L 42 10 M 26 10 L 42 10 L 42 26" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const chipR = el("div", "abs mg-glass", root);
    chipR.style.cssText += `;width:118px;height:118px;border-radius:32px;border:3px solid ${rgba(lighten(A, .6), .9)};background:${rgba(darken(A, .65), .7)};display:flex;align-items:center;justify-content:center`;
    chipR.innerHTML = `<svg width="64" height="64" viewBox="-32 -32 64 64"><circle r="24" fill="#fff"/><path d="M -10 1 L -3 8 L 11 -7" fill="none" stroke="${A}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const sv = MK.svg(root);
    const arc = document.createElementNS("http://www.w3.org/2000/svg", "path"); arc.setAttribute("fill", "none"); arc.setAttribute("stroke", "#fff");
    arc.setAttribute("stroke-width", "16"); arc.setAttribute("stroke-linecap", "round"); arc.style.filter = "drop-shadow(0 0 14px rgba(255,255,255,.8))"; sv.appendChild(arc);
    return { root, glowB, ph, sheen, ic: ic.querySelector(".ic"), c1, c2, chipL, chipR, arc, A };
  },
  frame(k, L, s) {
    MK.behind(L, this);
    const t = k.lt, [cx, top] = k.head, out = iCubic(seg(k.t, k.t1 - 0.4, k.t1));
    const pTop = top - 400, x0 = cx - 320;
    // the phone rises from below the frame on a heavy spring, then breathes
    const rise = spring(t, 0.7, 7.5);
    const y = pTop + (1 - rise) * 1500 + out * 1700;
    s.ph.style.left = `${x0.toFixed(1)}px`; s.ph.style.top = `${y.toFixed(1)}px`;
    mblur(s.ph, 0, Math.min(40, Math.abs(spring(t + 1 / 30, 0.7, 7.5) - rise) * 1500 * 0.4) + out * 30);
    s.glowB.style.top = `${(y - 200).toFixed(1)}px`;
    s.glowB.style.opacity = ((0.55 + 0.12 * Math.sin(t * 2.4)) * clamp(rise) * (1 - out)).toFixed(3);
    s.sheen.style.transform = `translateX(${(-260 + 1150 * ioCubic(seg(t, 0.9, 1.9))).toFixed(1)}px) skewX(-14deg)`;
    // status line types in
    const ic = seg(t, 0.4, 0.7); s.ic.setAttribute("stroke-dasharray", `${(220 * ic).toFixed(1)} 400`);
    s.c1.forEach((c, i) => { const a = seg(t, 0.5 + i * 0.03, 0.58 + i * 0.03); c.style.opacity = a.toFixed(3); c.style.transform = `translateY(${((1 - oCubic(a)) * 14).toFixed(1)}px)`; });
    s.c2.forEach((c, i) => { const a = oBack(seg(t, 0.66 + i * 0.035, 0.84 + i * 0.035), 1.8); c.style.opacity = clamp(a * 2).toFixed(3);
      c.style.transform = `translateY(${((1 - a) * 40).toFixed(1)}px)`; c.style.display = "inline-block"; });
    // glass chips pop at the edges
    const pl = spring(t - 0.95, 0.45, 15), pr = spring(t - 1.12, 0.45, 15);
    s.chipL.style.left = `${(x0 - 40).toFixed(1)}px`; s.chipL.style.top = `${(y + 520).toFixed(1)}px`;
    s.chipL.style.transform = `scale(${Math.max(0, pl).toFixed(4)})`; s.chipL.style.opacity = (1 - out).toFixed(3);
    s.chipR.style.left = `${(x0 + 560).toFixed(1)}px`; s.chipR.style.top = `${(y + 70).toFixed(1)}px`;
    s.chipR.style.transform = `scale(${Math.max(0, pr).toFixed(4)}) rotate(${((1 - clamp(pr)) * 20).toFixed(2)}deg)`; s.chipR.style.opacity = (1 - out).toFixed(3);
    // a streak of light sweeps over the top-left corner of the phone
    const sw = seg(t, 1.3, 1.9);
    const a0 = -2.6 + 1.6 * ioCubic(sw), a1 = a0 + 0.45 * bell(sw);
    const R = 360, ox = x0 + 260, oy = y + 330;
    const P = (a) => `${(ox + Math.cos(a) * R).toFixed(1)} ${(oy + Math.sin(a) * R).toFixed(1)}`;
    s.arc.setAttribute("d", sw > 0 && sw < 1 ? `M ${P(a0)} A ${R} ${R} 0 0 1 ${P(a1)}` : "");
  },
});
