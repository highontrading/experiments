// Hanging Mobile: a balanced kinetic mobile of walnut and slate discs on fine wire lowers from the top on its string,
// bounces gently and turns in 3D above his head, casting faint soft shadows onto the seamless; then it lifts away.
FX.def("sc_calder-mobile", {
  name: "Hanging Mobile", cat: "decor",
  desc: "A balanced kinetic mobile of walnut and slate discs on fine black wire drops in on its string above his head, bounces gently and slowly turns in 3D, its discs foreshortening as they rotate and casting faint shadows on the backdrop.",
  use: "Calm, design-led or 'balance' moments: interiors, architecture, art-direction and slow-living reels that need a sculptural accent.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, 0.2], ["pv-glass", 0.18, -19, 0.2], ["pv-chime", 0.3, -21, 0.3], ["pv-shimmer", 0.6, -24, 0.2], ["pv-reverse", 0.96, -21, 0.2]],
  setup(L) { return {}; },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // drop on its string with a soft bounce, then lift out
    const dp = clamp(lt / 0.3), dn = oCubic(dp), up = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const bounce = lt > 0.3 ? Math.sin((lt - 0.3) * 17) * 16 * Math.exp(-(lt - 0.3) * 6) : 0;
    const PX = 572, PY = lerp(120, 372, dn) + bounce - up * 150;
    const vis0 = clamp(lt / 0.12) * (1 - up);
    if (vis0 <= 0) return;
    const t1 = 0.9 + lt * 1.7, t2 = -0.6 - lt * 2.6;              // rotation of main arm / sub-arm around the vertical
    const sway = Math.sin(lt * 5.2) * 0.012 * (1 - dn * 0.5);       // tiny pendulum lean (radians)
    const FOC = 1800;
    const items = [];   // {x, y, z, r, kind, phi}
    const lines = [];   // [x0, y0, x1, y1, z]
    // main arm: ends at X = -300 and +240 (world units), pivot at PX, PY
    const proj = (cx, cy, X, th, z0 = 0) => { const x = X * Math.cos(th), z = z0 + X * Math.sin(th); const f = FOC / (FOC + z); return [cx + x * f, cy, z, f]; };
    const aL = proj(PX, PY, -340, t1), aR = proj(PX, PY, 280, t1);
    const lean = (x, y) => [x + (y - PY) * sway, y];
    lines.push([aL[0], PY + 6, aR[0], PY - 4, 0, true]);
    // disc A (walnut, big) on the left end
    const A = { x: aL[0], y: PY + 6 + 20 + 52, z: aL[2], r: 52 * aL[3], kind: "walnut", phi: t1 };
    lines.push([aL[0], PY + 6, A.x, A.y - A.r, aL[2]]);
    items.push(A);
    // sub-pivot hangs from the right end
    const SY = PY - 4 + 34;
    lines.push([aR[0], PY - 4, aR[0], SY, aR[2]]);
    const bL = proj(aR[0], SY, -130, t2, aR[2]), bR = proj(aR[0], SY, 150, t2, aR[2]);
    lines.push([bL[0], SY + 4, bR[0], SY - 3, aR[2], true]);
    const B = { x: bL[0], y: SY + 4 + 18 + 38, z: bL[2], r: 38 * bL[3], kind: "slate", phi: t2 };
    const C = { x: bR[0], y: SY - 3 + 26 + 24, z: bR[2], r: 24 * bR[3], kind: "copper", phi: t2 + 0.5 };
    lines.push([bL[0], SY + 4, B.x, B.y - B.r, bL[2]]);
    lines.push([bR[0], SY - 3, C.x, C.y - C.r, bR[2]]);
    items.push(B, C);
    // a small graphite counterweight at the main arm's centre-left
    const dM = proj(PX, PY, -170, t1);
    const D = { x: dM[0], y: PY + 3 + 40 + 26, z: dM[2], r: 26 * dM[3], kind: "graphite", phi: t1 + 0.3 };
    lines.push([dM[0], PY + 3, D.x, D.y - D.r, dM[2]]);
    items.push(D);

    const drawAll = (c, shadow) => {
      c.save();
      c.lineCap = "round";
      // suspension string: fades out toward the top so it never fights the HUD
      if (!shadow) {
        const g = c.createLinearGradient(0, 330, 0, PY);
        g.addColorStop(0, "rgba(18,24,32,0)"); g.addColorStop(1, "rgba(18,24,32,.7)");
        c.strokeStyle = g; c.lineWidth = 1.4; c.beginPath(); c.moveTo(PX, Math.min(PY, 300)); c.lineTo(PX, PY); c.stroke();
      }
      c.strokeStyle = shadow ? "rgba(38,56,70,1)" : "rgba(18,24,32,.82)";
      lines.forEach(([x0, y0, x1, y1, z, arm]) => {
        const [lx0, ly0] = lean(x0, y0), [lx1, ly1] = lean(x1, y1);
        c.lineWidth = arm ? 2.2 : 1.2; c.beginPath(); c.moveTo(lx0, ly0);
        if (arm) c.quadraticCurveTo((lx0 + lx1) / 2, (ly0 + ly1) / 2 + 9, lx1, ly1); else c.lineTo(lx1, ly1);
        c.stroke();
      });
      // pivot beads
      if (!shadow) { c.fillStyle = "#1B232C"; [[PX, PY], [aR[0], SY]].forEach(([x, y]) => { const [lx, ly] = lean(x, y); c.beginPath(); c.arc(lx, ly, 3.4, 0, 7); c.fill(); }); }
      [...items].sort((a, b) => b.z - a.z).forEach(it => {
        const [x, y] = lean(it.x, it.y);
        const cs = Math.cos(it.phi), rx = it.r * Math.max(0.07, Math.abs(cs)), ry = it.r;
        c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        if (shadow) { c.fillStyle = "rgba(38,56,70,1)"; c.fill(); return; }
        const lit = 0.5 + 0.5 * cs;   // facing the key light (screen-left) when cos > 0
        const pal = { walnut: ["#86522F", "#6A3E23", "#432614"], slate: ["#5A6C79", "#3C4B57", "#27323C"],
          copper: ["#D08A58", "#B8703F", "#8A5129"], graphite: ["#3A4652", "#27323C", "#151B22"] }[it.kind];
        const g = c.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
        g.addColorStop(0, pal[0]); g.addColorStop(.55, pal[1]); g.addColorStop(1, pal[2]);
        c.fillStyle = g; c.fill();
        // wood grain on walnut
        if (it.kind === "walnut" && rx > 6) { c.save(); c.clip(); c.strokeStyle = "rgba(40,20,8,.28)"; c.lineWidth = 1;
          for (let j = -4; j <= 4; j++) { c.beginPath(); c.ellipse(x + j * rx * 0.22, y, rx * 0.12, ry * 1.1, 0, 0, Math.PI * 2); c.stroke(); } c.restore(); }
        // sheen + rim
        c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.clip();
        const sh = c.createRadialGradient(x - rx * 0.4, y - ry * 0.5, 1, x - rx * 0.4, y - ry * 0.5, ry * 1.2);
        sh.addColorStop(0, `rgba(255,255,255,${(0.08 + 0.22 * lit).toFixed(3)})`); sh.addColorStop(1, "rgba(255,255,255,0)");
        c.fillStyle = sh; c.fillRect(x - rx, y - ry, rx * 2, ry * 2); c.restore();
        c.lineWidth = 1; c.strokeStyle = "rgba(255,255,255,.22)"; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI * 0.9, Math.PI * 1.6); c.stroke();
      });
      c.restore();
    };
    // soft shadow on the seamless (light from screen-left, falls right and down)
    const b = L.cb; b.save(); b.beginPath(); b.rect(0, 352, 1080, 1568); b.clip(); b.globalAlpha = 0.1 * vis0; b.filter = "blur(3.5px)"; b.translate(64, 140); drawAll(b, true); b.restore(); b.filter = "none";
    // the mobile hangs from just under the HUD: clip there so it never crosses the reel title
    const c = L.cf; c.save(); c.beginPath(); c.rect(0, 352, 1080, 1568); c.clip(); c.globalAlpha = vis0; drawAll(c, false); c.restore();
  },
});
