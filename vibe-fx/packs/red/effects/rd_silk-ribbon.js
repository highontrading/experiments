// Silk Ribbon: a black satin ribbon unspools from the floor and spirals up around him, passing behind his body and in
// front of it, twisting so its ivory sheen rolls along the fold; then it slips free and whips away over his shoulder.
FX.def("rd_silk-ribbon", {
  name: "Silk Ribbon", cat: "decor",
  desc: "A black satin ribbon unspools from the floor and spirals up around him, weaving behind his back and across his chest with a sheen that rolls along every twist, then slips free and whips away.",
  use: "Fashion, gifting and launch moments: wrap the subject like a present or a couture piece without hiding him.",
  needs: ["cut", "head"],
  params: {},
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18, -0.3], ["pv-shimmer", 0.1, -20, 0.2], ["pv-swipe", 0.34, -20, -0.2], ["pv-glow", 0.5, -22], ["pv-whip", 0.92, -17, 0.4]],
  setup(L) {
    const off = [0, 1].map(() => { const c = document.createElement("canvas"); c.width = 1080; c.height = 1920; return c; });
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:1452px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;";
    cap.innerHTML = `<div style="width:56px;height:1px;background:var(--champagne);margin-bottom:18px"></div>Duchesse satin<br><span style="color:var(--muted)">Bias cut · 38 mm</span>`;
    return { off, ox: off.map(c => c.getContext("2d")), cap };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, cx = lerp(540, k.head[0], 0.5);
    // ribbon travels up a helix: u in 0..1 along its length; head = leading end, tail follows
    const headU = oCubic(clamp(lt / 0.62));
    const tailU = 0.98 * iCubic(clamp((lt - 0.7) / 0.46));
    const fly = clamp((lt - 0.78) / 0.4);            // at the end the leading tip lifts off up and away
    const spin = lt * 2.2;                             // the whole helix keeps turning
    const Y0 = 1480, Y1 = 700, turns = 2.0;
    const pt = (u) => {
      const th = u * turns * Math.PI * 2 + spin - 1.2;
      const R = 330 - 70 * u + 18 * Math.sin(u * 9 + lt * 4);
      let x = cx + Math.cos(th) * R, y = lerp(Y0, Y1, u) + Math.sin(th) * 64, z = Math.sin(th);
      // lift-off: the part beyond the old head sweeps up and out towards top-right
      const over = Math.max(0, u - 0.82) / 0.18;
      if (fly > 0 && over > 0) { const f = ioCubic(fly) * over * over; x += f * 900; y -= f * 160; }
      return [x, y, z, th];
    };
    const N = 720, segs = [];
    const u0 = Math.max(0, tailU), u1 = Math.min(1, headU);
    if (u1 - u0 > 0.004) {
      let prev = null;
      for (let i = 0; i <= N; i++) {
        const u = lerp(u0, u1, i / N), p = pt(u);
        if (prev) {
          // a band wrapped round him: its width runs along his body axis (vertical); a slow twist folds it once or twice
          const tw = u * 5.2 + lt * 3, f = Math.cos(tw);
          const tp = Math.min(1, (u - u0) / 0.05, (u1 - u) / 0.05);
          const hw = 44 * (0.5 + 0.5 * Math.abs(f)) * (1 + 0.12 * p[2]) * clamp(tp + 0.15);
          const wx = hw * 0.2 * f, wy = hw;
          // satin: diffuse + a tight specular from a key light front-left; the inner face (behind him) is darker
          const inner = p[2] < 0 ? -1 : 1, nx0 = Math.cos(p[3]) * inner, nz0 = Math.sin(p[3]) * inner;
          const d = Math.max(0, nx0 * -0.5 + nz0 * 0.866);
          const spec = (0.4 * d + 0.72 * Math.pow(d, 9)) * (inner < 0 ? 0.55 : 1) * (0.75 + 0.25 * Math.abs(f));
          const face = d;
          segs.push({ a: prev, b: p, wx, wy, pwx: prev.wx ?? wx, pwy: prev.wy ?? wy, z: (p[2] + prev[2]) / 2, spec, face });
          p.wx = wx; p.wy = wy;
        }
        prev = p;
      }
    }
    const fade = 1 - clamp((lt - 1.12) / 0.1);
    s.ox.forEach(c => c.clearRect(0, 0, 1080, 1920));
    segs.forEach(g => {
      const c = s.ox[g.z >= 0 ? 1 : 0];
      // colour: ink-oxblood base, warm ivory sheen; back faces stay deeper
      const m = clamp(g.spec * 0.95 + 0.05 * g.face);
      const A = [14, 5, 7], B = [74, 16, 26], C = [246, 236, 218];
      const q = m < 0.55 ? mix(A, B, m / 0.55) : mix(B, C, Math.pow((m - 0.55) / 0.45, 1.6));
      const col = `rgb(${q.map(v => Math.round(v)).join(",")})`;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(g.a[0] + g.pwx, g.a[1] + g.pwy); c.lineTo(g.b[0] + g.wx, g.b[1] + g.wy);
      c.lineTo(g.b[0] - g.wx, g.b[1] - g.wy); c.lineTo(g.a[0] - g.pwx, g.a[1] - g.pwy); c.closePath();
      c.fill(); c.strokeStyle = col; c.lineWidth = 0.8; c.stroke();
    });
    // composite: behind-the-body half on L.cb (under the cut-out), front half on L.cf, both with a soft warm shadow
    [[L.cb, s.off[0]], [L.cf, s.off[1]]].forEach(([c, o]) => {
      c.save(); c.globalAlpha = fade;
      c.shadowColor = "rgba(20,0,4,.55)"; c.shadowBlur = 26; c.shadowOffsetY = 18; c.shadowOffsetX = 6;
      c.drawImage(o, 0, 0); c.restore();
    });
    const ca = Math.min(oExpo(clamp((lt - 0.2) / 0.3)), 1 - k.out(0.18, iCubic));
    vis(s.cap, ca > 0.01);
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
  },
});
