// Paper Plane: a dart folded from a page of sheet music sails in from the window, banks in a wide loop across the
// studio with a soft shadow chasing it over the room, and glides down to land in his lap, skids and rocks to rest.
FX.def("cs_paper-plane", {
  name: "Paper Plane", cat: "decor",
  desc: "A paper dart folded from a page of sheet music sails in from the sunlit window, banks through a wide loop across the studio with its soft shadow chasing it over the room, then glides down to land in his lap, skids and rocks to rest.",
  use: "Sending an idea, a message landing, 'this one's for you', delivery or playful hand-off moments.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["swoosh-up", 0.0, -20, 0.7], ["pv-whoosh", 0.2, -18, -0.4], ["pv-swipe", 0.48, -20, 0.1], ["paper", 0.7, -15, 0.1], ["pv-tick", 0.78, -24, 0.1]],
  setup(L) {
    // sheet-music texture
    const T = document.createElement("canvas"); T.width = 256; T.height = 256; const g = T.getContext("2d"), r = rng(71);
    const bg = g.createLinearGradient(0, 0, 256, 256); bg.addColorStop(0, "#F5ECDC"); bg.addColorStop(1, "#E9DCC5"); g.fillStyle = bg; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,90,50,${(r() * 0.06).toFixed(3)})`; g.fillRect(r() * 256, r() * 256, 1.5, 1); }
    g.strokeStyle = "rgba(42,30,21,.6)"; g.lineWidth = 1.2; g.fillStyle = "rgba(42,30,21,.75)";
    for (let s = 0; s < 5; s++) { const y0 = 20 + s * 48;
      for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(8, y0 + l * 6); g.lineTo(248, y0 + l * 6); g.stroke(); }
      let x = 24; while (x < 240) { const ny = y0 + 24 - Math.floor(r() * 7) * 3; g.beginPath(); g.ellipse(x, ny, 4, 3, -0.4, 0, 6.283); g.fill();
        g.beginPath(); g.moveTo(x + 3.6, ny); g.lineTo(x + 3.6, ny - 16); g.stroke(); x += 14 + r() * 16; } }
    g.strokeStyle = "rgba(228,87,46,.8)"; g.lineWidth = 2.4; g.beginPath(); g.ellipse(150, 120, 28, 12, -0.2, 0.3, 6.5); g.stroke();   // vermilion pencil ring
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    return { T, cv, c: cv.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, c = s.c;
    c.clearRect(0, 0, 1080, 1920);
    // flight path (cubic bezier through the room), then a skid on his lap
    const FL = 0.72;
    const P = [[1160, 600, 0.6], [320, 300, 0.8], [-220, 1120, 1.05], [590, 1172, 1.1]];
    const bez = (u, i) => { const a = 1 - u; return a * a * a * P[0][i] + 3 * a * a * u * P[1][i] + 3 * a * u * u * P[2][i] + u * u * u * P[3][i]; };
    const landed0 = (tt) => tt > FL + 0.04;
    const at = (tt) => {
      if (tt <= FL) { const u = ioSine(clamp(tt / FL)) * 0.85 + clamp(tt / FL) * 0.15; return [bez(u, 0), bez(u, 1), bez(u, 2), u]; }
      const q = oCubic(clamp((tt - FL) / 0.22)); return [P[3][0] + 46 * q, P[3][1] + 10 * q, P[3][2], 1];
    };
    const [x, y, sc, u] = at(lt);
    const [x2, y2] = at(lt + 0.02);
    const heading = lt > FL ? lerp(Math.atan2(P[3][1] - P[2][1], P[3][0] - P[2][0]), -0.32, oCubic(clamp((lt - FL) / 0.16))) : Math.atan2(y2 - y, x2 - x);
    const landed = lt > FL;
    const rock = landed ? Math.exp(-(lt - FL) * 7) * Math.sin((lt - FL) * 26) : 0;
    const bank = landed ? rock * 0.12 : Math.sin(u * Math.PI * 1.6) * 0.75;   // roll through the loop
    const pitch = landed ? 0.1 + rock * 0.06 : -0.15 + 0.25 * u;
    const out = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    const alpha = clamp(lt / 0.05) * (1 - out);
    if (alpha <= 0) return;
    // geometry (local: +x forward, +y right wing, +z up)
    const V = { N: [64, 0, 0], T: [-46, 0, 0], WL: [-50, -40, 20], WR: [-50, 40, 20], K: [-46, 0, -24] };
    const faces = [["N", "T", "WL", [128, 10], [128, 246], [10, 246]], ["N", "T", "WR", [128, 10], [128, 246], [246, 246]], ["N", "T", "K", [128, 10], [128, 246], [90, 246]]];
    const yaw = heading, cr = Math.cos(bank), sr = Math.sin(bank), cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const S = 2.3 * sc * (1 + 0.04 * Math.sin(lt * 9) * (landed ? 0 : 1));
    const proj = (p) => {
      let [a, b, z] = p;
      // roll about x
      let b1 = b * cr - z * sr, z1 = b * sr + z * cr;
      // pitch about y
      let a2 = a * cp + z1 * sp, z2 = -a * sp + z1 * cp;
      // screen: forward x maps to heading; right wing (b) maps perpendicular; z up maps to screen up (with oblique view)
      const sx = a2 * cy - b1 * sy * 0.55, syy = a2 * sy + b1 * cy * 0.55 - z2 * 0.85;
      return [x + sx * S, y + syy * S, z2 + b1 * 0.3];
    };
    const Pj = {}; for (const kk in V) Pj[kk] = proj(V[kk]);
    // shadow on the room below the plane (soft, offset down-left: light from the window)
    const hgt = landed ? 8 : 260 * (1 - u) + 30;
    c.save(); c.globalAlpha = alpha * (landed ? 0.55 : 0.32 * (0.5 + 0.5 * u));
    const shx = x - hgt * 0.35, shy = y + hgt;
    const sgd = c.createRadialGradient(shx, shy, 4, shx, shy, 70 * S); sgd.addColorStop(0, "rgba(24,12,4,.75)"); sgd.addColorStop(1, "rgba(24,12,4,0)");
    c.translate(shx, shy); c.rotate(heading); c.scale(1.6, 0.5); c.translate(-shx, -shy); c.fillStyle = sgd; c.fillRect(shx - 120 * S, shy - 120 * S, 240 * S, 240 * S); c.restore();
    // motion trail: a whisper of air behind the tail
    if (!landed) { c.save(); c.globalAlpha = alpha * 0.25 * Math.sin(Math.PI * u); c.strokeStyle = "rgba(255,240,220,.7)"; c.lineWidth = 2; c.lineCap = "round";
      c.beginPath(); for (let i = 0; i <= 12; i++) { const [tx, ty] = at(Math.max(0, lt - i * 0.012)); i ? c.lineTo(tx, ty) : c.moveTo(tx, ty); } c.stroke(); c.restore(); }
    // draw faces back to front with affine texture mapping + shading (light from the window, upper right)
    const Ld = [0.6, -0.5, 0.62];
    const order = faces.map(f => [f, (Pj[f[0]][2] + Pj[f[1]][2] + Pj[f[2]][2]) / 3]).sort((a, b) => a[1] - b[1]);
    c.save(); c.globalAlpha = alpha;
    const blur = landed ? 0 : 1.2 * Math.sin(Math.PI * u);
    if (blur > 0.2) c.filter = `blur(${blur.toFixed(2)}px)`;
    for (const [f] of order) {
      const p0 = Pj[f[0]], p1 = Pj[f[1]], p2 = Pj[f[2]], t0 = f[3], t1 = f[4], t2 = f[5];
      // affine from texture to screen
      const du1 = t1[0] - t0[0], dv1 = t1[1] - t0[1], du2 = t2[0] - t0[0], dv2 = t2[1] - t0[1];
      const det = du1 * dv2 - du2 * dv1 || 1e-6;
      const dx1 = p1[0] - p0[0], dy1 = p1[1] - p0[1], dx2 = p2[0] - p0[0], dy2 = p2[1] - p0[1];
      const a = (dx1 * dv2 - dx2 * dv1) / det, b = (dy1 * dv2 - dy2 * dv1) / det, cc = (dx2 * du1 - dx1 * du2) / det, dd = (dy2 * du1 - dy1 * du2) / det;
      const e = p0[0] - a * t0[0] - cc * t0[1], ff = p0[1] - b * t0[0] - dd * t0[1];
      c.save(); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.closePath(); c.clip();
      c.setTransform(a, b, cc, dd, e, ff); c.drawImage(s.T, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
      // shading from 2D normal proxy: screen-space winding + light direction
      const nz = (dx1 * dy2 - dy1 * dx2); const facing = nz > 0 ? 1 : -1;
      const cx0 = (p0[0] + p1[0] + p2[0]) / 3 - x, cy0 = (p0[1] + p1[1] + p2[1]) / 3 - y;
      const lam = clamp(0.55 + 0.45 * ((cx0 * Ld[0] + cy0 * Ld[1]) / (Math.hypot(cx0, cy0) + 1e-3)) * facing * 0.8);
      const kk2 = f[2] === "K" ? 0.28 : f[2] === "WL" ? 0.12 : 0; c.fillStyle = lam > 0.55 && !kk2 ? `rgba(255,244,226,${((lam - 0.55) * 0.7).toFixed(3)})` : `rgba(60,35,15,${(Math.max(0, 0.55 - lam) * 0.9 + kk2).toFixed(3)})`;
      c.fill();
      c.restore();
      // crisp fold edges
      c.strokeStyle = "rgba(90,60,30,.35)"; c.lineWidth = 1; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.closePath(); c.stroke();
    }
    c.filter = "none";
    // window glint on the leading edge while it is near the window
    const gl = clamp(1 - u * 2.2);
    if (gl > 0) { c.strokeStyle = `rgba(255,240,215,${(0.8 * gl).toFixed(3)})`; c.lineWidth = 2; c.beginPath(); c.moveTo(Pj.N[0], Pj.N[1]); c.lineTo(Pj.WR[0], Pj.WR[1]); c.stroke(); }
    c.restore();
  },
});
