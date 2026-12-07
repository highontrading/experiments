// Punch Zoom: two hard punch-ins on the face (1.35x, then 1.8x) with impact shake, radial zoom blur and crop marks.
FX.def("punch-zoom", {
  name: "Punch Zoom", cat: "camera",
  desc: "The camera slams into the face in two hard beats, with radial zoom blur, impact micro-shake and crop marks that lock tight around the face, then whips back out.",
  use: "Emphasis hits: the punchline, a reveal or any word that should land like a cut on the beat.",
  needs: ["head"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-whip", 0.02, -20, -0.1], ["pv-thump", 0.08, -12], ["pv-thump", 0.52, -11, 0.1], ["pv-click", 0.52, -20], ["pv-reverse", 1.0, -21]],
  setup(L) {
    // radial zoom-blur ghosts: copies of the frame, slightly larger, in front of the footage (move with camera)
    const ghosts = [0, 1, 2, 3].map(() => { const g = el("div", "person", L.IF); return g; });
    // crop marks: 4 corner brackets + centre cross, screen space
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:0;height:0;";
    const corners = [0, 1, 2, 3].map(i => { const c = el("div", "abs", box);
      const b = "3px solid currentColor";
      c.style.cssText = `width:56px;height:56px;color:var(--ivory);${i < 2 ? "border-top:" + b : "border-bottom:" + b};${i % 3 === 0 ? "border-left:" + b : "border-right:" + b};filter:drop-shadow(0 2px 6px rgba(0,0,0,.4))`;
      return c; });
    const cross = el("div", "abs", box);
    cross.innerHTML = `<svg width="40" height="40" viewBox="0 0 40 40" style="position:absolute;left:-20px;top:-20px"><g stroke="#F2EDE3" stroke-width="2" opacity=".8"><path d="M20 2V13M20 27V38M2 20H13M27 20H38"/></g></svg>`;
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "font:500 22px var(--mono);letter-spacing:.16em;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:12px;padding:10px 18px;border-radius:999px;background:rgba(10,10,11,.55);border:1px solid var(--hair);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);";
    tag.innerHTML = `<span class="dot" style="width:9px;height:9px"></span><span class="z">1.00×</span><span style="color:var(--faint)">/</span><span class="m" style="color:var(--muted)">FACE</span>`;
    const edge = el("div", "abs", L.OV);
    edge.style.cssText = "left:28px;top:28px;right:28px;bottom:28px;border:2px solid transparent;border-radius:10px;";
    return { ghosts, box, corners, cross, tag, z: tag.querySelector(".z"), m: tag.querySelector(".m"), edge };
  },
  frame(k, L, s) {
    const lt = k.lt, [hx, ht, hw, chin] = k.head;
    const eyeY = ht + (chin - ht) * 0.55;
    // zoom curve: punch 1 at 0.04 s, punch 2 at 0.48 s, whip back out over the last 0.22 s
    const Z = (t) => { const a = oExpo(clamp((t - 0.04) / 0.11)), b = oExpo(clamp((t - 0.48) / 0.1)), c = ioCubic(clamp((t - (k.d - 0.22)) / 0.22));
      return { a, b, c, z: (0.35 * a + 0.45 * b) * (1 - c) }; };
    const { a: p1, b: p2, c: back, z: dzz } = Z(lt);
    const zoom = 1 + dzz;
    const vel = Math.abs(Z(lt + 0.017).z - Z(lt - 0.017).z) / 0.034;   // zoom units / s
    // impact shake: decaying, deterministic
    const shk = (t0) => { const u = lt - t0; if (u < 0) return [0, 0, 0]; const a = Math.exp(-u * 15) * clamp(u / 0.02);
      return [Math.sin(u * 92) * 13 * a, Math.cos(u * 71 + 1) * 9 * a, Math.sin(u * 63 + 2) * 0.45 * a]; };
    const s1 = shk(0.1), s2 = shk(0.55);
    const sx = (s1[0] + s2[0] * 1.2) * (1 - back), sy = (s1[1] + s2[1] * 1.2) * (1 - back), sr = (s1[2] + s2[2]) * (1 - back);
    const m = dzz / 0.8;   // face pulled toward frame centre as we punch in
    const tx = sx + (540 - hx) * m, ty = sy + (780 - eyeY) * m;
    L.cam({ s: zoom, ox: hx, oy: eyeY, x: tx, y: ty, r: sr, blur: Math.min(2.5, vel * 0.5) });
    // radial zoom blur: ghosts scaled around the eyes, only while the zoom is moving
    const zb = clamp(vel / 6);
    s.ghosts.forEach((g, i) => {
      const on = zb > 0.02; vis(g, on); if (!on) return;
      L.frameEl(g);
      const sc = 1 + (i + 1) * 0.022 * zb;
      g.style.transformOrigin = `${hx}px ${eyeY}px`;
      fx(g, zb * [0.5, 0.36, 0.24, 0.14][i], 1 + i * 0.8, `scale(${sc.toFixed(4)})`);
    });
    // exposure kick on each impact
    const kk = (t0) => lt > t0 - 0.02 ? Math.exp(-Math.max(0, lt - t0) * 13) : 0;
    const kick = kk(0.12) + kk(0.56);
    L.video({ filter: `brightness(${(1 + 0.1 * kick).toFixed(3)}) contrast(${(1 + 0.06 * kick).toFixed(3)})` });
    L.grade({ vignette: 1 + 0.5 * dzz });

    // crop marks: hug the projected face, snap a touch wide on each impact
    const proj = (x, y) => [hx + tx + (x - hx) * zoom, eyeY + ty + (y - eyeY) * zoom];
    const [fcx, fcy] = proj(hx, (ht + chin) / 2 + 8);
    const ea = k.env(0.1, 0.16, oExpo, iCubic);
    const ap = k.inn(0.18, oExpo);
    const bump = 26 * (kk(0.12) + kk(0.56));
    const hwS = (hw * 2.15) * zoom + bump + (1 - ap) * 140 + back * 30;
    const hhS = (chin - ht) * 0.82 * zoom + bump + (1 - ap) * 140 + back * 30;
    const x0 = fcx - hwS, x1 = fcx + hwS, y0 = fcy - hhS, y1 = fcy + hhS;
    const C = 56;
    [[x0, y0], [x1 - C, y0], [x1 - C, y1 - C], [x0, y1 - C]].forEach(([x, y], i) => {
      s.corners[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      s.corners[i].style.color = p2 > 0.4 ? "#FF5A1F" : "#F2EDE3";
    });
    s.cross.style.transform = `translate(${fcx.toFixed(1)}px,${fcy.toFixed(1)}px)`;
    s.cross.style.opacity = (0.7 * (1 - p2)).toFixed(3);
    fx(s.box, ea, back * 4);
    txt(s.z, (1 + 0.35 * p1 + 0.45 * p2).toFixed(2) + "×");
    txt(s.m, p2 > 0.4 ? "EYES" : "FACE");
    const tw = 300;
    s.tag.style.transform = `translate(${(fcx - 120).toFixed(1)}px,${(y1 + 26).toFixed(1)}px)`;
    fx(s.tag, ea, back * 4);
    s.edge.style.borderColor = `rgba(242,237,227,${(0.45 * clamp(kick) * (1 - back)).toFixed(3)})`;
  },
});
