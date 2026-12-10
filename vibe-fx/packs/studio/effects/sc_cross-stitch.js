// Cross Stitch: the frame turns to oatmeal Aida linen, he and the chair are stitched in as thread X's along a diagonal
// needle front, then the stitches unpick in reverse and the video returns.
FX.def("sc_cross-stitch", {
  name: "Cross Stitch", cat: "person",
  desc: "The frame turns into oatmeal Aida linen and he and the walnut chair are re-stitched as hand-made cross-stitch X's in fourteen thread colours as a stitch counter climbs, then every stitch unpicks and the video returns.",
  use: "Handmade, craft, 'made with care' or slow-living moments: when the person should feel crafted rather than filmed.",
  needs: ["cut"],
  params: { count: "AIDA 14 CT" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.3], ["pv-typing", 0.08, -22, 0.0], ["pv-tick", 0.3, -24, 0.2], ["pv-tick2", 0.46, -24, 0.3], ["pv-reverse", 0.86, -19, 0.1]],
  setup(L) {
    const P = this.params;
    const CS = 12, GW = W / CS, GH = H / CS;                       // 90 x 160 stitch grid
    // ---- linen (Aida) texture, built once
    const lin = document.createElement("canvas"); lin.width = W; lin.height = H;
    const g = lin.getContext("2d"), r = rng(7311);
    g.fillStyle = "#E7E4DD"; g.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 3) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "120,112,98"},${(0.04 + r() * 0.06).toFixed(3)})`; g.fillRect(0, y, W, 1.5); }
    for (let x = 0; x < W; x += 3) { g.fillStyle = `rgba(${r() < .5 ? "255,255,255" : "120,112,98"},${(0.03 + r() * 0.05).toFixed(3)})`; g.fillRect(x, 0, 1.5, H); }
    // Aida holes at the cell corners
    g.fillStyle = "rgba(96,92,84,.22)";
    for (let y = 0; y <= GH; y++) for (let x = 0; x <= GW; x++) g.fillRect(x * CS - 1, y * CS - 1, 2, 2);
    // soft light from screen-left + cool falloff
    const lg = g.createLinearGradient(0, 0, W, H * 0.6); lg.addColorStop(0, "rgba(255,255,255,.22)"); lg.addColorStop(1, "rgba(60,75,87,.12)");
    g.fillStyle = lg; g.fillRect(0, 0, W, H);
    // thread palette (DMC-like, tuned to the set)
    const PAL = ["#F2EEE4", "#DCD7CC", "#BEB9AF", "#98948C", "#6E6B66", "#3A3A3E", "#1C1D21",
      "#E2B596", "#C48A6A", "#9A5E42", "#6E4126", "#4A2C1C", "#8A6248", "#B8B4AA"].map(h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16)));
    const sm = document.createElement("canvas"); sm.width = GW; sm.height = GH;
    const smx = sm.getContext("2d", { willReadFrequently: true });
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:396px;display:flex;align-items:center;gap:14px;padding:14px 24px 14px 20px;border-radius:999px;background:rgba(250,249,246,.86);border:1px solid rgba(255,255,255,.9);box-shadow:0 14px 34px rgba(38,56,70,.2);font:500 22px var(--mono);letter-spacing:.18em;color:var(--ink);white-space:nowrap";
    tag.innerHTML = `<span class="dot"></span><span>${P.count}</span><span style="color:var(--muted)">·</span><span class="ct" style="color:var(--slate)">0</span><span style="color:var(--slate)">STITCHES</span>`;
    return { CS, GW, GH, lin, PAL, sm, smx, tag, ct: tag.querySelector(".ct"), cells: null, img: null };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, c = L.cf;
    const SRC = 10;                                                // stitch pattern is sampled from one footage frame
    const url = L.cutUrl(SRC); L.need(url);
    if (!s.img) { s.img = new Image(); s.img.src = url; }
    // linen wipes in fast on a diagonal; stitches then fill row by row behind a needle (top to bottom),
    // and on exit they unpick in reverse (bottom to top) before the linen dissolves back to video
    const uLin = lerp(-0.02, 1.15, oQuart(clamp(lt / 0.2)));
    const sF = lerp(-0.04, 1.06, ioSine(clamp((lt - 0.06) / 0.56)));
    const uF = lerp(1.06, -0.06, ioCubic(clamp((lt - (d - 0.36)) / 0.26)));
    const linA = 1 - ioCubic(clamp((lt - (d - 0.14)) / 0.16));
    const F = k.F; s.tok = F;
    const lurl = L.cutUrl(k.ft); L.need(lurl);
    s.lives = s.lives || new Map(); let live = s.lives.get(lurl);
    if (!live) { live = new Image(); live.src = lurl; s.lives.set(lurl, live); if (s.lives.size > 6) s.lives.delete(s.lives.keys().next().value); }
    const half = (c, u) => {                    // clip to the region before the diagonal line at u
      const A = [u / 0.55 * W, 0], B = [0, u / 0.45 * H], dx = A[0] - B[0], dy = A[1] - B[1];
      const n = [0.55 / W, 0.45 / H], nl = Math.hypot(n[0], n[1]), N = [-n[0] / nl * 9000, -n[1] / nl * 9000];
      const P1 = [A[0] + dx * 20, A[1] + dy * 20], P2 = [B[0] - dx * 20, B[1] - dy * 20];
      c.beginPath(); c.moveTo(P1[0], P1[1]); c.lineTo(P2[0], P2[1]); c.lineTo(P2[0] + N[0], P2[1] + N[1]); c.lineTo(P1[0] + N[0], P1[1] + N[1]); c.closePath(); c.clip();
    };
    const draw = () => {
      if (s.tok !== F) return;
      if (!s.cells) {
        const m = s.smx; m.clearRect(0, 0, s.GW, s.GH); m.drawImage(s.img, 0, 0, s.GW, s.GH);
        const dd = m.getImageData(0, 0, s.GW, s.GH).data, cells = [];
        for (let y = 0; y < s.GH; y++) for (let x = 0; x < s.GW; x++) {
          const i = (y * s.GW + x) * 4; if (dd[i + 3] < 120) continue;
          const a = dd[i + 3] / 255, R = dd[i] / a, G = dd[i + 1] / a, B = dd[i + 2] / a;
          let best = 0, bd = 1e9;
          s.PAL.forEach((p, j) => { const e = (p[0] - R) ** 2 * .3 + (p[1] - G) ** 2 * .59 + (p[2] - B) ** 2 * .11; if (e < bd) { bd = e; best = j; } });
          cells.push([x, y, best, 0]);
        }
        let y0 = 1e9, y1 = 0; cells.forEach(c => { y0 = Math.min(y0, c[1]); y1 = Math.max(y1, c[1]); });
        cells.forEach(c => { c[3] = (c[1] - y0 + (c[0] / s.GW) * 6) / (y1 - y0 + 6); });
        s.cells = cells; s.y0 = y0; s.span = y1 - y0 + 6;
      }
      c.save();
      if (linA > 0.001) { c.save(); c.globalAlpha = linA; if (uLin < 1.1) half(c, uLin); c.drawImage(s.lin, 0, 0); c.restore(); }
      // the live video of him stays below the stitching front (and returns below the unpicking front)
      const fy = (s.y0 + Math.min(sF, uF) * s.span) * s.CS - s.CS;
      if (fy < H && live.complete && live.naturalWidth) { c.save(); c.globalAlpha = linA; c.beginPath(); c.rect(0, fy, W, H - fy); c.clip(); c.drawImage(live, 0, 0, W, H); c.restore(); }
      // stitches
      const CS = s.CS, hw = CS * 0.42, cols = s.PAL;
      const shade = (p, m) => `rgb(${Math.round(p[0] * m)},${Math.round(p[1] * m)},${Math.round(p[2] * m)})`;
      const byCol = cols.map(() => [[], []]);
      let shown = 0, lead = [0, 0, -1];
      for (const [x, y, ci, dg] of s.cells) {
        const sIn = clamp((sF - dg) / 0.05);                          // 0..1: first leg 0..0.5, second 0.5..1
        const sOut = clamp((dg - uF) / 0.05);
        const v = Math.min(sIn, 1 - sOut);
        if (v <= 0) continue;
        if (v >= 1) shown++;
        if (sIn < 1 && dg > lead[2]) lead = [x, y, dg];
        byCol[ci][0].push(x, y, Math.min(1, v * 2));
        if (v > 0.5) byCol[ci][1].push(x, y, Math.min(1, (v - 0.5) * 2));
      }
      c.lineCap = "round";
      for (let pass = 0; pass < 2; pass++) for (let ci = 0; ci < cols.length; ci++) {
        const arr = byCol[ci][pass]; if (!arr.length) continue;
        const p = cols[ci];
        // under-shadow, thread body, highlight
        for (const [lw, col, ox, oy] of [[3.6, shade(p, 0.62), 0.6, 0.9], [3.0, shade(p, 1), 0, 0], [1.0, shade(p.map(v => Math.min(255, v + 40)), 1), -0.5, -0.6]]) {
          c.strokeStyle = col; c.lineWidth = lw; c.beginPath();
          for (let i = 0; i < arr.length; i += 3) {
            const cx = arr[i] * CS + CS / 2 + ox, cy = arr[i + 1] * CS + CS / 2 + oy, q = arr[i + 2];
            if (pass === 0) { c.moveTo(cx - hw, cy + hw); c.lineTo(cx - hw + 2 * hw * q, cy + hw - 2 * hw * q); }
            else { c.moveTo(cx - hw, cy - hw); c.lineTo(cx - hw + 2 * hw * q, cy - hw + 2 * hw * q); }
          }
          c.stroke();
        }
      }
      // the needle and its thread lead the stitching front
      if (lead[2] >= 0 && sF < 1.05) {
        const nx = lead[0] * CS + CS * 0.9, ny = lead[1] * CS - CS * 0.2;
        c.strokeStyle = "rgba(27,35,44,.75)"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(nx + 30, ny - 64);
        c.bezierCurveTo(nx + 120, ny - 160, nx + 220, ny - 120, nx + 330, ny - 260); c.stroke();
        c.save(); c.translate(nx, ny); c.rotate(-0.78);
        c.shadowColor = "rgba(38,56,70,.35)"; c.shadowBlur = 6; c.shadowOffsetX = 3; c.shadowOffsetY = 4;
        const ng = c.createLinearGradient(0, -3, 0, 3); ng.addColorStop(0, "#F2F5F6"); ng.addColorStop(0.5, "#9AA9B3"); ng.addColorStop(1, "#4D5B66");
        c.fillStyle = ng; c.beginPath(); c.moveTo(0, 0); c.lineTo(84, -2.6); c.quadraticCurveTo(92, 0, 84, 2.6); c.closePath(); c.fill();
        c.shadowColor = "transparent"; c.fillStyle = "#E3E9EC"; c.beginPath(); c.ellipse(80, 0, 5, 1.1, 0, 0, Math.PI * 2); c.fill();
        c.restore();
      }
      c.restore();
      txt(s.ct, fmt(shown));
    };
    const ok = (m) => m.complete && m.naturalWidth;
    if (ok(s.img) && ok(live)) draw(); else Promise.all([s.img.decode(), live.decode()]).then(draw).catch(() => {});
    // slow push-in while the stitches hold
    const push = Math.sin(Math.PI * clamp(lt / d));
    L.cam({ s: 1 + 0.03 * push, ox: 540, oy: 1000 });
    // needle tag
    const ta = clamp((lt - 0.08) / 0.2) * (1 - clamp((lt - (d - 0.24)) / 0.16));
    fx(s.tag, oCubic(ta), 0, `translateY(${((1 - oQuint(clamp((lt - 0.12) / 0.3))) * 18).toFixed(1)}px)`);
  },
});
