// Callouts: editorial annotations on the speaker. Ringed anchor dots land on points of the body (head, shoulder,
// knee), hairline leader lines draw out and elbow to the side, and small label cards set with a mono kicker and a
// clean caption, one after another.
FX.def("callouts", {
  name: "Callouts", cat: "decor",
  desc: "Ringed anchor dots land on points of the speaker's body, hairline leader lines draw out from them and elbow to the side of the frame, and small label cards set with a mono kicker and a clean caption, one after another, like a fashion-editorial spread.",
  use: "Introducing a person or a setup ('Founder, 24 / Day 214 / Zero employees'): facts pinned to the frame, classy and precise.",
  needs: [],
  params: { items: [{ at: "head", kick: "FOUNDER", text: "24, solo" }, { at: "shoulderL", kick: "DAY 214", text: "of building in public" }, { at: "knee", kick: "TEAM", text: "Zero employees" }],
            theme: "light" },
  pre: 0.02, post: 0.1, dur: 3.0,
  sfx: [["mfxu-click", 0.05, -18, 0.3], ["mfxu-key", 0.32, -22, 0.3], ["mfxu-click", 0.45, -18, -0.3], ["mfxu-key", 0.72, -22, -0.3],
        ["mfxu-click", 0.85, -18, 0.3], ["mfxu-key", 1.12, -22, 0.3], ["mfxu-chime-3", 1.2, -22, 0], ["mfxu-tick", 2.7, -24, 0]],
  setup(L) {
    const p = this.params, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7", NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const svg = MK.svg(root);
    const items = p.items.map(it => {
      const line = document.createElementNS(NS, "polyline"); line.setAttribute("fill", "none"); line.setAttribute("stroke", ink);
      line.setAttribute("stroke-width", "5"); line.setAttribute("stroke-opacity", ".8"); svg.appendChild(line);
      const ring = document.createElementNS(NS, "circle"); ring.setAttribute("fill", p.theme === "light" ? "#FFFFFF" : "#0D0E11"); ring.setAttribute("stroke", ink); ring.setAttribute("stroke-width", "5"); svg.appendChild(ring);
      const dot = document.createElementNS(NS, "circle"); dot.setAttribute("fill", ink); svg.appendChild(dot);
      const card = el("div", "abs", root);
      card.innerHTML = `<div class="k" style="white-space:pre;font-family:var(--mono);font-weight:500;font-size:38px;letter-spacing:.08em;color:${ink};opacity:.6">${it.kick}</div><div class="x" style="white-space:pre;margin-top:4px;font-family:var(--sans);font-weight:650;font-size:66px;letter-spacing:-.02em;color:${ink}">${it.text}</div>`;
      return { it, line, ring, dot, card };
    });
    return { root, items };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const t = k.lt, [cx, top, hw, chin] = k.head, [bx0, by0, bx1, by1] = k.body, out = seg(k.t, k.t1 - 0.4, k.t1);
    const P = { head: [cx + hw * 0.85, top + hw * 0.7, 1], shoulderL: [bx0 + (cx - bx0) * 0.35, chin + 70, -1], shoulderR: [bx1 - (bx1 - cx) * 0.35, chin + 70, 1],
                knee: [cx + (bx1 - cx) * 0.55, by0 + (by1 - by0) * 0.66, 1], hand: [cx - (cx - bx0) * 0.3, by0 + (by1 - by0) * 0.45, -1], chest: [cx, chin + 160, 1] };
    s.items.forEach((q, i) => {
      const [ax, ay, side] = P[q.it.at] || P.chest, t0 = 0.05 + i * 0.4;
      const ex = iCubic(seg(k.t, k.t1 - 0.4 + i * 0.05, k.t1 - 0.08 + i * 0.03));
      const d = spring(t - t0, 0.5, 18), ln = oExpo(seg(t, t0 + 0.08, t0 + 0.42)) * (1 - ex);
      // route to a clear lane outside the body: above the head for upper anchors, below the body for lower ones
      const upper = ay < (by0 + by1) / 2, laneY = upper ? Math.max(200, top - 110) : Math.min(1690, by1 + 130);
      const ex1 = ax + side * Math.min(90, Math.abs(laneY - ay) * 0.35), ey1 = laneY, ex2 = side > 0 ? 1010 : 70;
      const segs = [[ax, ay], [ex1, ey1], [ex2, ey1]], L1 = Math.hypot(ex1 - ax, ey1 - ay), L2 = Math.abs(ex2 - ex1), tot = L1 + L2;
      let rem = tot * ln; const pts = [segs[0]];
      if (rem > 0) { const u = Math.min(1, rem / L1); pts.push([lerp(ax, ex1, u), lerp(ay, ey1, u)]); rem -= L1; }
      if (rem > 0) { const u = Math.min(1, rem / L2); pts.push([lerp(ex1, ex2, u), ey1]); }
      q.line.setAttribute("points", pts.map(p_ => p_.map(v => v.toFixed(1)).join(",")).join(" "));
      q.line.style.opacity = (ln > 0.01 ? 1 : 0);
      const r = Math.max(0, d) * (1 - ex);
      q.ring.setAttribute("cx", ax); q.ring.setAttribute("cy", ay); q.ring.setAttribute("r", (22 * r).toFixed(2));
      q.dot.setAttribute("cx", ax); q.dot.setAttribute("cy", ay); q.dot.setAttribute("r", (9 * r).toFixed(2));
      // label card sets at the end of the line
      const ca = oQuint(seg(t, t0 + 0.32, t0 + 0.75)) * (1 - ex);
      const w = q.card.offsetWidth;
      q.card.style.left = `${(side > 0 ? ex2 - w : ex2).toFixed(1)}px`; q.card.style.top = `${(upper ? ey1 - 154 : ey1 + 10).toFixed(1)}px`;
      q.card.style.textAlign = side > 0 ? "right" : "left";
      q.card.style.opacity = ca.toFixed(3); q.card.style.filter = `blur(${((1 - ca) * 8).toFixed(2)}px)`;
      q.card.style.transform = `translateY(${((1 - ca) * 14).toFixed(1)}px)`;
    });
  },
});
