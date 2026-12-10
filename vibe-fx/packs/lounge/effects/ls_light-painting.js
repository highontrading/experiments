// Light Painting: the room drops into a long exposure; a ribbon of lamp-amber light trails from his gesturing hand,
// curling into a short glowing loop in the air, then the shutter closes and the light fades like a light-painting photo.
FX.def("ls_light-painting", {
  name: "Light Painting", cat: "person",
  desc: "The room drops into a long exposure and a ribbon of lamp-amber light streams from his gesturing hand, curling into a glowing looped flourish in the air with sparks of dust, then the shutter closes and it fades like a light-painting photo.",
  use: "Big ideas, 'picture this', creative energy, magic moments, or to underline any expressive hand gesture.",
  needs: ["head"],
  params: { loops: 1.6 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -16, 0.2], ["pv-riser", 0.06, -24, 0.3], ["pv-shimmer", 0.2, -20, 0.3], ["pv-glow", 0.42, -20, 0.1], ["shutter", 0.84, -16, 0], ["pv-reverse", 0.9, -24, 0]],
  setup(L) {
    // gesturing-hand centroid per footage frame (24 fps index 50..99), measured from the masks
    const HAND = [[864,1189],[863,1190],[862,1192],[861,1194],[858,1198],[855,1201],[850,1203],[844,1203],[835,1200],[825,1195],[817,1188],[814,1179],[818,1173],[829,1171],[844,1176],[862,1183],[876,1189],[885,1192],[887,1193],[887,1192],[885,1191],[882,1191],[880,1190],[877,1191],[872,1192],[863,1190],[853,1184],[844,1177],[839,1170],[840,1168],[848,1171],[862,1179],[879,1185],[895,1189],[907,1191],[913,1194],[915,1195],[914,1194],[911,1193],[908,1191],[906,1190],[905,1189],[905,1189],[905,1190],[906,1190],[906,1190],[906,1191],[905,1191],[905,1191],[904,1191]];
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = "left:120px;top:1404px;height:84px;border-radius:999px;display:flex;align-items:center;gap:22px;padding:0 30px 0 26px;" +
      "background:rgba(26,19,13,.6);border:1px solid rgba(246,238,223,.16);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);" +
      "box-shadow:0 20px 50px rgba(20,10,3,.5),inset 0 1px 0 rgba(255,240,215,.08);font:500 20px var(--mono);letter-spacing:.18em;color:rgba(246,238,223,.62);";
    pill.innerHTML = `<span class="rec" style="width:12px;height:12px;border-radius:50%;background:#F6EEDF;box-shadow:0 0 12px rgba(246,238,223,.8)"></span>
      <b style="color:#F6EEDF;font-weight:700">BULB</b><span style="width:1px;height:30px;background:rgba(246,238,223,.18)"></span><span>ƒ/8</span>
      <span style="width:1px;height:30px;background:rgba(246,238,223,.18)"></span><span>ISO 100</span>
      <span style="width:1px;height:30px;background:rgba(246,238,223,.18)"></span><span class="tm" style="font:400 40px var(--serif);letter-spacing:0;color:#F6EEDF;min-width:70px">0.0″</span>`;
    const r = rng(909), dust = [];
    for (let i = 0; i < 70; i++) dust.push({ u: r(), ox: (r() - 0.5) * 40, oy: (r() - 0.5) * 40, s: 0.8 + r() * 2.2, ph: r() * 6.28, v: 20 + r() * 50 });
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    return { off, og: off.getContext("2d"), HAND, pill, tm: pill.querySelector(".tm"), rec: pill.querySelector(".rec"), dust };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, HD = s.HAND;
    const hand = (f) => { f = clamp(f, 50, 99); const i = Math.floor(f), u = f - i, a = HD[i - 50], b = HD[Math.min(49, i - 49)]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; };
    const ftAt = (t) => (k.t0 + t) * 24;
    // exposure: room dims while the shutter is open
    const open = oCubic(clamp(lt / 0.12)), close = ioCubic(clamp((lt - (d - 0.22)) / 0.2));
    const ex = open * (1 - close);
    L.video({ filter: `brightness(${(1 - 0.34 * ex).toFixed(3)}) contrast(${(1 + 0.06 * ex).toFixed(3)}) saturate(${(1 - 0.1 * ex).toFixed(3)})` });
    // pill
    const pin = spring(lt, 0.75, 16), pout = iCubic(clamp((lt - (d - 0.16)) / 0.14));
    fx(s.pill, clamp(lt / 0.08) * (1 - pout), 0, `translateY(${((1 - pin) * 40 + pout * 30).toFixed(1)}px)`);
    txt(s.tm, `${Math.min(lt, 0.86).toFixed(1)}″`);
    s.rec.style.opacity = (0.5 + 0.5 * Math.cos(lt * 18)).toFixed(3);
    // ribbon: hand path + a looping flourish (coil drifting up-left), head locked to the live hand
    const T0 = 0.06, T1 = 0.74;                       // painting window; after T1 the trail freezes
    const now = clamp(lt, T0, T1), W1 = (now - T0) / (T1 - T0);
    if (lt < T0 + 0.01) return;
    const loops = this.params.loops, w = Math.PI * 2 * loops;
    const off = (sv) => [300 * sv + 84 * Math.sin(w * sv), 100 * sv - 84 * Math.cos(w * sv) + 84];
    const headOff = off(W1);
    const fz = lt > T1 ? hand(ftAt(T1)) : null;
    const N = 140, pts = [];
    for (let i = 0; i <= N; i++) {
      const sv = W1 * i / N, tt = T0 + sv * (T1 - T0);
      const h = hand(ftAt(tt)), o = off(sv), hn = fz || hand(ftAt(now));
      // the light point sits just inside the fingers (screen-left/down of the palm centroid)
      pts.push([h[0] * 0.35 + hn[0] * 0.65 + o[0] - headOff[0] - 18, h[1] * 0.35 + hn[1] * 0.65 + o[1] - headOff[1] + 6]);
    }
    const fade = 1 - ioCubic(clamp((lt - (d - 0.26)) / 0.24));
    const flare = 1 + 0.6 * Math.sin(Math.PI * clamp((lt - T1) / 0.16));
    const c = L.cf;
    c.save();
    c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
    const o = s.og;
    const pass = (lw, col, blur, aMul) => {
      const g = blur ? o : c;
      if (blur) { o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, W, H); o.lineCap = "round"; o.lineJoin = "round"; }
      for (let i = 1; i < pts.length; i++) {
        const age = 1 - i / pts.length;                 // 0 at head, 1 at tail
        const a = (0.25 + 0.75 * Math.pow(1 - age, 0.6)) * aMul * fade;
        g.strokeStyle = col.replace("A", a.toFixed(3));
        g.lineWidth = lw * (0.45 + 0.55 * (1 - age));
        g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
      }
      if (blur) { c.filter = `blur(${blur}px)`; c.drawImage(s.off, 0, 0); c.filter = "none"; }
    };
    pass(44, "rgba(255,130,40,A)", 18, 0.38 * flare);
    pass(15, "rgba(255,150,60,A)", 4, 0.75 * flare);
    pass(4.5, "rgba(255,238,210,A)", 0, 0.95);
    c.filter = "none";
    // head glow at the hand while painting
    if (lt <= T1 + 0.05) {
      const hp = pts[pts.length - 1], g = c.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], 70);
      g.addColorStop(0, `rgba(255,236,205,${(0.9 * fade).toFixed(3)})`); g.addColorStop(0.25, `rgba(255,154,60,${(0.45 * fade).toFixed(3)})`); g.addColorStop(1, "rgba(255,154,60,0)");
      c.fillStyle = g; c.beginPath(); c.arc(hp[0], hp[1], 70, 0, 7); c.fill();
    }
    // dust sparks drifting off the ribbon
    s.dust.forEach(p => {
      const idx = Math.floor(p.u * (pts.length - 1)), q = pts[idx]; if (!q) return;
      const age = clamp(lt - (T0 + p.u * W1 * (T1 - T0)));
      if (age <= 0) return;
      const a = Math.sin(Math.PI * clamp(age / 0.6)) * 0.8 * fade;
      c.fillStyle = `rgba(255,${200 + Math.round(40 * Math.sin(p.ph))},150,${a.toFixed(3)})`;
      c.beginPath(); c.arc(q[0] + p.ox + Math.sin(p.ph + lt * 5) * 6, q[1] + p.oy - age * p.v, p.s, 0, 7); c.fill();
    });
    c.restore();
  },
});
