// Like Burst: a glass like button is tapped and a stream of vector hearts floats up with buoyancy, sway and depth.
FX.def("like-burst", {
  name: "Like Burst", cat: "ui",
  desc: "A dark-glass like button is tapped, fills ember with a shock ring, and releases a buoyant stream of clean vector hearts (ember, ivory and outline) that sway, tilt and drift up at different depths while the counter ticks.",
  use: "Engagement asks, reactions, or any 'the crowd loves this' moment.",
  needs: [],
  params: { count: 12480 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.06, -15, 0.4], ["heart-pop", 0.08, -14, 0.4], ["pv-pop", 0.18, -20, 0.3], ["pv-pop2", 0.26, -21, 0.5], ["pv-pop3", 0.34, -21, 0.3], ["pv-pop", 0.44, -22, 0.5], ["pv-shimmer", 0.2, -24, 0.4]],
  setup(L) {
    const HP = "M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z";
    const r = rng(9091), N = 22, hearts = [];
    const layer = el("div", "abs", L.OV); layer.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    for (let i = 0; i < N; i++) {
      const kind = i % 7 === 3 ? 2 : (r() < 0.55 ? 0 : 1);      // 0 ember, 1 ivory, 2 outline
      const depth = r();                                          // 0 near .. 1 far
      const size = lerp(80, 36, depth) * (0.85 + r() * 0.3);
      const d = el("div", "abs", layer);
      d.style.cssText = `left:${(-size / 2).toFixed(1)}px;top:${(-size / 2).toFixed(1)}px;width:${size.toFixed(1)}px;height:${size.toFixed(1)}px;`;
      const fill = kind === 0 ? "#FF5A1F" : kind === 1 ? "#F2EDE3" : "none";
      const stroke = kind === 2 ? `stroke="#F2EDE3" stroke-width="1.6"` : "";
      d.innerHTML = `<svg width="100%" height="100%" viewBox="0 0 24 22" style="overflow:visible;filter:drop-shadow(0 ${(6 - depth * 4).toFixed(1)}px ${(14 - depth * 8).toFixed(1)}px rgba(0,0,0,.45))"><path d="${HP}" fill="${fill}" ${stroke}/>
        ${kind !== 2 ? `<path d="M6.2 6.2c-1.6.3-2.6 1.7-2.5 3.4" fill="none" stroke="#fff" stroke-opacity="${kind === 0 ? .45 : .7}" stroke-width="1.3" stroke-linecap="round"/>` : ""}</svg>`;
      hearts.push({ d, depth, size, spawn: 0.1 + Math.pow(i / N, 1.15) * 0.52 + r() * 0.03, life: 0.62 + r() * 0.24,
        x0: 820 + (r() - 0.5) * 30, vx: 70 - r() * 230, vy: 760 + r() * 360 - depth * 200, acc: 120 + r() * 260,
        amp: 18 + r() * 30, w: 7 + r() * 6, ph: r() * 6.28, rot: (r() - 0.5) * 30 });
    }
    // depth order: far first
    hearts.slice().sort((a, b) => b.depth - a.depth).forEach(h => layer.appendChild(h.d));
    const btn = el("div", "abs", L.OV);
    btn.style.cssText = "left:756px;top:1376px;width:128px;height:128px;border-radius:50%;background:rgba(242,237,227,.07);border:1px solid rgba(242,237,227,.24);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:var(--shadow);display:flex;align-items:center;justify-content:center";
    btn.innerHTML = `<svg width="60" height="55" viewBox="0 0 24 22" style="overflow:visible"><path class="bh" d="${HP}" fill="none" stroke="#F2EDE3" stroke-width="1.7"/></svg>`;
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:820px;top:1440px;width:128px;height:128px;margin:-64px 0 0 -64px;border-radius:50%;border:2px solid var(--ember)";
    const cnt = el("div", "abs", L.OV);
    cnt.style.cssText = "left:700px;width:240px;top:1520px;text-align:center;font:500 24px var(--mono);letter-spacing:.14em;color:var(--ivory)";
    return { hearts, layer, btn, bh: btn.querySelector(".bh"), ring, cnt, P: this.params };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ea = k.env(0.22, 0.18, oExpo, iCubic);
    // button: rises in, gets tapped at 0.06
    const bi = k.inn(0.26, oExpo);
    const tap = clamp((lt - 0.06) / 0.16);
    const squash = 1 - 0.14 * Math.sin(clamp((lt - 0.04) / 0.08) * Math.PI) + 0.1 * Math.sin(clamp((lt - 0.12) / 0.14) * Math.PI);
    fx(s.btn, ea, (1 - bi) * 8, `translateY(${((1 - bi) * 60 + k.out(0.18) * 30).toFixed(1)}px) scale(${(squash * (0.8 + 0.2 * bi)).toFixed(4)})`);
    const filled = lt > 0.09;
    s.bh.setAttribute("fill", filled ? "#FF5A1F" : "none");
    s.bh.setAttribute("stroke", filled ? "#FF5A1F" : "#F2EDE3");
    s.bh.parentNode.style.transform = `scale(${(1 + 0.3 * Math.sin(clamp((lt - 0.09) / 0.16) * Math.PI)).toFixed(4)})`;
    vis(s.ring, tap > 0 && tap < 1);
    s.ring.style.transform = `scale(${(0.9 + oExpo(tap) * 1.1).toFixed(4)})`;
    s.ring.style.opacity = ((1 - tap) * 0.9).toFixed(3);
    s.ring.style.borderWidth = (2 + (1 - tap) * 3).toFixed(2) + "px";
    // hearts
    let n = 0;
    const exitF = 1 - k.out(0.2, iCubic);
    for (const h of s.hearts) {
      const tau = lt - h.spawn;
      if (!vis(h.d, tau > 0 && tau < h.life)) continue;
      n++;
      const pop = spring(tau, 0.5, 22);
      const x = h.x0 + h.vx * tau + h.amp * Math.sin(h.w * tau + h.ph) * clamp(tau * 4);
      const y = 1420 - h.vy * tau - 0.5 * h.acc * tau * tau;
      const vxs = h.vx + h.amp * h.w * Math.cos(h.w * tau + h.ph);
      const rot = h.rot + vxs * 0.03;
      const fade = clamp((h.life - tau) / (h.life * 0.35));
      const op = clamp(tau * 14) * fade * exitF * (1 - h.depth * 0.35);
      h.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${Math.max(0, pop * (1 - 0.15 * (1 - fade))).toFixed(4)})`;
      h.d.style.opacity = op.toFixed(3);
      h.d.style.filter = h.depth > 0.72 ? `blur(${((h.depth - 0.72) * 9).toFixed(2)}px)` : "none";
    }
    // counter ticks with every heart released
    const released = s.hearts.filter(h => lt > h.spawn).length;
    const v = s.P.count + (filled ? 1 : 0) + released * 3;
    s.cnt.innerHTML = `${fmt(v)}`;
    fx(s.cnt, ea * 0.95, 0, `translateY(${((1 - bi) * 40).toFixed(1)}px)`);
  },
});
