// Frosted Glass: a beaded frosted pane slides across the whole frame, then a finger-wiped clear streak reveals his face
// (and a second, shorter one his chest), with wet edges, beads and drip trails, before the pane slides away.
// The clear streaks are a real-footage layer (L.frameEl) masked by a per-frame SVG, so they always show the sharp image.
FX.def("pu_frosted-glass", {
  name: "Frosted Glass", cat: "person",
  desc: "A pane of beaded frosted glass glides across the frame and fogs everything to soft violet light, then a finger-wiped streak clears a sharp band across his face, with wet edges, water beads and drip trails, before the pane slides away.",
  use: "Mystery reveals, 'look closer' moments, weather and mood beats, or as an elegant reveal of the speaker.",
  needs: ["head"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.0, -16, 0.5], ["pv-whoosh", 0.02, -18, 0.4], ["pv-pad", 0.2, -24], ["pv-swipe", 0.42, -16, -0.3], ["pv-shimmer", 0.62, -22, 0.3], ["pv-swipe", 0.84, -19, 0.2], ["pv-reverse", 1.42, -18, -0.4]],
  setup(L) {
    // static frost texture: fine condensation beads (pre-rendered once)
    const tx = document.createElement("canvas"); tx.width = 540; tx.height = 960;
    const g = tx.getContext("2d"), r = rng(9091);
    for (let i = 0; i < 2400; i++) { const x = r() * 540, y = r() * 960, rr = 0.4 + Math.pow(r(), 3) * 3.0;
      g.fillStyle = `rgba(245,241,250,${(0.05 + r() * 0.18).toFixed(3)})`; g.beginPath(); g.arc(x, y, rr, 0, 7); g.fill();
      if (rr > 1.6) { g.fillStyle = "rgba(255,255,255,.55)"; g.beginPath(); g.arc(x - rr * 0.35, y - rr * 0.35, rr * 0.3, 0, 7); g.fill(); } }
    const url = tx.toDataURL("image/png"); L.need(url);
    const pane = el("div", "abs", L.IF);
    pane.style.cssText = `left:0;top:0;width:1080px;height:1920px;backdrop-filter:blur(24px) saturate(1.12) brightness(1.04);-webkit-backdrop-filter:blur(24px) saturate(1.12) brightness(1.04);
      background:url("${url}") 0 0/540px 960px, linear-gradient(165deg,rgba(236,228,255,.2),rgba(185,168,242,.1) 45%,rgba(245,241,250,.16));`;
    const NS = "http://www.w3.org/2000/svg";
    const mkSvg = () => { const v = document.createElementNS(NS, "svg"); v.setAttribute("width", "1080"); v.setAttribute("height", "1920");
      v.setAttribute("viewBox", "0 0 1080 1920"); v.style.cssText = "position:absolute;left:0;top:0;overflow:visible"; pane.appendChild(v); return v; };
    // wet ridge under the clear layer: condensation pushed aside by the finger (a brighter halo around each streak)
    const lip = mkSvg();
    lip.innerHTML = `<defs><filter id="puFgLip" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720"><feGaussianBlur stdDeviation="14"/></filter></defs>
      <g filter="url(#puFgLip)"><path class="l1" fill="none" stroke="rgba(248,245,255,.13)" stroke-linecap="round"/><path class="l2" fill="none" stroke="rgba(248,245,255,.12)" stroke-linecap="round"/></g>`;
    // the clear glass: the real footage, locked to the world, slightly brighter, masked to the wiped streaks
    const clear = el("div", "abs", pane);
    clear.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;filter:brightness(1.12) contrast(1.02) saturate(1.05);";
    // water on top: beads along the lower lip, drip heads, a soft specular line on the upper edge
    const top = mkSvg();
    top.innerHTML = `<defs>
        <radialGradient id="puFgBead" cx="36%" cy="30%" r="72%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".28" stop-color="#F5F1FA" stop-opacity=".22"/><stop offset=".78" stop-color="#B9A8F2" stop-opacity=".08"/><stop offset="1" stop-color="#F5F1FA" stop-opacity=".55"/></radialGradient>
        <filter id="puFgSpec" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720"><feGaussianBlur stdDeviation="2.2"/></filter></defs>
      <g class="spec" filter="url(#puFgSpec)"><path class="s1" fill="none" stroke="rgba(255,255,255,.32)" stroke-width="3" stroke-linecap="round"/><path class="s2" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="3" stroke-linecap="round"/></g>
      <g class="drips"></g><g class="beads"></g>`;
    const edge = el("div", "abs", pane);
    edge.style.cssText = "left:-2px;top:0;width:4px;height:1920px;background:linear-gradient(180deg,rgba(255,181,71,0),rgba(255,181,71,.9) 30%,rgba(255,236,200,1) 50%,rgba(255,181,71,.9) 70%,rgba(255,181,71,0));box-shadow:0 0 22px 3px rgba(255,181,71,.4);";
    const bev = el("div", "abs", pane);
    bev.style.cssText = "left:2px;top:0;width:28px;height:1920px;background:linear-gradient(90deg,rgba(255,255,255,.24),rgba(255,255,255,0));";
    const bevR = el("div", "abs", pane);
    bevR.style.cssText = "right:0;top:0;width:30px;height:1920px;background:linear-gradient(270deg,rgba(255,255,255,.26),rgba(255,255,255,0));box-shadow:inset -2px 0 0 rgba(245,241,250,.7);";
    const q = (v, c) => v.querySelector(c);
    return { pane, clear, url, l1: q(lip, ".l1"), l2: q(lip, ".l2"), s1: q(top, ".s1"), s2: q(top, ".s2"), drips: q(top, ".drips"), beads: q(top, ".beads") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (lt >= k.d) { vis(s.pane, false); return; }
    vis(s.pane, true);
    L.need(s.url);
    // the streaks are drawn ON the glass: fix them to one reference pose (not the live track) so they never swim
    const [hx, ht, , chin] = L.track(clamp(Math.floor((k.t0 + 0.55) * 24), 0, 357)).head;
    // pane travel: in from the right with a soft spring, out to the left
    const pin = spring(lt, 0.82, 12), pout = iCubic(clamp((lt - (k.d - 0.3)) / 0.3));
    const px = (1 - pin) * 1120 - pout * 1140;
    s.pane.style.transform = `translateX(${px.toFixed(1)}px)`;
    // geometry (pane coords): cubic Bezier streaks, sampled so we can cut partial strokes, beads and drips
    const fy = (ht + chin) / 2 + 4, cy = chin + 190;
    const C = [
      { P: [[hx - 262, fy + 46], [hx - 130, fy - 26], [hx + 90, fy + 20], [hx + 258, fy - 34]], W: 168, a: 0.42, dur: 0.3, seed: 31,
        drips: [[0.15, 110], [0.34, 150], [0.82, 95]] },
      { P: [[hx - 205, cy + 34], [hx - 90, cy - 14], [hx + 70, cy + 22], [hx + 196, cy - 20]], W: 124, a: 0.84, dur: 0.24, seed: 57,
        drips: [[0.28, 70], [0.7, 110]] }];
    const bez = (P, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * P[0][i] + 3 * u * u * t * P[1][i] + 3 * u * t * t * P[2][i] + t * t * t * P[3][i]); };
    const part = (P, w) => { // the sub-curve 0..w as a path string (de Casteljau split)
      const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const [p0, p1, p2, p3] = P, a = lp(p0, p1, w), b = lp(p1, p2, w), c = lp(a, b, w), d = lp(b, lp(p2, p3, w), w), e = lp(c, d, w);
      const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
      return `M ${f(p0)} C ${f(a)}, ${f(c)}, ${f(e)}`; };
    let maskBody = "", drips = "", beads = "";
    const lips = [s.l1, s.l2], specs = [s.s1, s.s2];
    C.forEach((c, i) => {
      const w = ioCubic(clamp((lt - c.a) / c.dur));
      const on = w > 0.002;
      vis(lips[i], on, "inline"); vis(specs[i], on, "inline");
      if (!on) return;
      const d = part(c.P, w);
      // soft-edged clear band: a slightly narrower opaque core inside a feathered outer stroke
      maskBody += `<path d="${d}" stroke="#fff" stroke-opacity=".55" stroke-width="${c.W}" filter="url(#f)"/><path d="${d}" stroke="#fff" stroke-width="${c.W - 34}" filter="url(#f2)"/>`;
      lips[i].setAttribute("d", d); lips[i].setAttribute("stroke-width", c.W + 44);
      // specular line just inside the upper edge (offset up)
      specs[i].setAttribute("d", d); specs[i].setAttribute("transform", `translate(0 ${(-c.W / 2 + 12).toFixed(1)})`);
      specs[i].setAttribute("opacity", (0.9 * w).toFixed(3));
      // drips: thin clear trails that crawl down from the lower lip after the finger passes
      c.drips.forEach(([t, len], j) => {
        const pass = c.a + c.dur * t + 0.06, a = clamp((lt - pass) / 0.7);
        if (a <= 0 || w < t) return;
        const pt = bez(c.P, t), x = pt[0] + (j % 2 ? 6 : -4), y0 = pt[1] + c.W / 2 - 22;
        const L1 = len * (0.75 * oCubic(a) + 0.25 * a), y1 = y0 + L1, dw = 9 - j * 1.2;
        const sway = Math.sin(j * 2.1 + 1) * 6 * a;
        const dp = `M ${x.toFixed(1)} ${y0.toFixed(1)} Q ${(x + sway).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)} ${(x + sway * 0.6).toFixed(1)} ${y1.toFixed(1)}`;
        maskBody += `<path d="${dp}" stroke="#fff" stroke-width="${dw.toFixed(1)}" filter="url(#f3)"/>`;
        drips += `<path d="${dp}" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="1.2" stroke-linecap="round" transform="translate(${(-dw / 2 + 1.5).toFixed(1)} 0)"/>`;
        const br = (dw * 0.62 + 1.5) * (0.6 + 0.4 * oBack(clamp(a * 2.5), 2));
        drips += `<circle cx="${(x + sway * 0.6).toFixed(1)}" cy="${(y1 + 1).toFixed(1)}" r="${br.toFixed(2)}" fill="url(#puFgBead)" stroke="rgba(245,241,250,.35)" stroke-width="0.8"/>`;
      });
      // beads gathering along the lower lip, popping in just after the wipe passes
      const r = rng(c.seed);
      for (let b = 0; b < 11; b++) {
        const t = (b + 0.5 + (r() - 0.5) * 0.7) / 11, pt = bez(c.P, clamp(t, 0.02, 0.98));
        const rr = 2.2 + Math.pow(r(), 1.6) * 5.2, dy = c.W / 2 + 2 + r() * 14, dx = (r() - 0.5) * 18;
        const ap = oBack(clamp((w - t) / 0.16), 2.2); if (ap <= 0) continue;
        const sc = Math.max(0, ap), op = clamp(ap);
        beads += `<circle cx="${(pt[0] + dx).toFixed(1)}" cy="${(pt[1] + dy).toFixed(1)}" r="${(rr * sc).toFixed(2)}" fill="url(#puFgBead)" stroke="rgba(245,241,250,.3)" stroke-width="0.7" opacity="${op.toFixed(3)}"/>`;
        if (r() < 0.55) { const ry = pt[1] - c.W / 2 - 4 - r() * 10; // a few smaller beads on the upper lip too
          beads += `<circle cx="${(pt[0] + dx * 0.6).toFixed(1)}" cy="${ry.toFixed(1)}" r="${(rr * 0.6 * sc).toFixed(2)}" fill="url(#puFgBead)" stroke="rgba(245,241,250,.25)" stroke-width="0.6" opacity="${(op * 0.85).toFixed(3)}"/>`; }
      }
    });
    if (s.drips.dataset.h !== drips) { s.drips.innerHTML = drips; s.drips.dataset.h = drips; }
    if (s.beads.dataset.h !== beads) { s.beads.innerHTML = beads; s.beads.dataset.h = beads; }
    // clear layer: the footage counter-translated so it stays locked to the world while the pane (and its mask) move
    const showClear = maskBody !== "";
    vis(s.clear, showClear);
    if (showClear) {
      L.frameEl(s.clear);
      s.clear.style.transform = `translateX(${(-px).toFixed(1)}px)`;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>` +
        `<filter id="f" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720"><feGaussianBlur stdDeviation="12"/></filter>` +
        `<filter id="f2" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720"><feGaussianBlur stdDeviation="6"/></filter>` +
        `<filter id="f3" filterUnits="userSpaceOnUse" x="-400" y="-400" width="1880" height="2720"><feGaussianBlur stdDeviation="2.2"/></filter></defs>` +
        `<g transform="translate(${px.toFixed(1)} 0)" fill="none" stroke-linecap="round">${maskBody}</g></svg>`;
      const mu = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
      if (s.clear.dataset.m !== mu) {
        s.clear.style.maskImage = mu; s.clear.style.webkitMaskImage = mu;
        s.clear.style.maskSize = "100% 100%"; s.clear.style.webkitMaskSize = "100% 100%";
        s.clear.style.maskRepeat = "no-repeat"; s.clear.style.webkitMaskRepeat = "no-repeat";
        s.clear.dataset.m = mu; }
      L.need(`data:image/svg+xml,${encodeURIComponent(svg)}`);
    }
  },
});
