// Palm Orb: a small amber orb gathers above his open, gesturing hand (screen-right), hovers in the cup of his palm,
// lighting his fingers and the olive shirt warm, then pops into fine sparks. The orb rides a per-frame hand track
// measured from the footage (frames 52..90 of the 24 fps source).
FX.def("ls_palm-orb", {
  name: "Palm Orb", cat: "person",
  desc: "A small glowing amber orb gathers out of motes above his open gesturing palm, hovers there lighting his fingers and shirt warm like a tiny lamp, then pops into a burst of fine sparks.",
  use: "Hold up 'the idea', a secret, a spark of inspiration or a key point he is presenting with his hand.",
  needs: ["head"],
  params: {},
  pre: 0.0, post: 0.12,
  sfx: [["pv-shimmer", 0.0, -20, 0.5], ["pv-glow", 0.1, -18, 0.5], ["pv-pad", 0.3, -25, 0.4], ["pv-pop3", 0.8, -15, 0.5], ["sparkle", 0.82, -21, 0.5]],
  setup(L) {
    // hand track: footage frame -> orb centre (world px), read off the source frames (cup between thumb and fingers)
    const K = [[50, 852, 1132], [54, 845, 1134], [57, 834, 1134], [60, 814, 1126], [63, 800, 1146], [66, 846, 1180], [69, 866, 1188],
      [72, 857, 1189], [75, 832, 1182], [78, 808, 1156], [81, 831, 1170], [84, 878, 1200], [87, 894, 1206], [92, 900, 1206]];
    const mk = (blend) => { const c = el("canvas", "", L.IF); c.width = 1080; c.height = 1920; c.style.mixBlendMode = blend; return c; };
    const wash = mk("soft-light"), glow = mk("screen");
    const r = rng(4242), S = [];
    for (let i = 0; i < 64; i++) { const a = r() * Math.PI * 2, v = 300 + r() * 900;
      S.push({ a, v, up: 60 + r() * 140, life: 0.2 + r() * 0.32, w: 1.4 + r() * 2, hot: r() < 0.35 }); }
    const M = []; for (let i = 0; i < 14; i++) M.push({ a: r() * 6.28, d: 60 + r() * 90, s: 0.6 + r(), sz: 1 + r() * 1.6 });
    return { K, wash, glow, gw: wash.getContext("2d"), gg: glow.getContext("2d"), S, M };
  },
  pos(K, f) {
    if (f <= K[0][0]) return [K[0][1], K[0][2]];
    for (let i = 0; i < K.length - 1; i++) { const a = K[i], b = K[i + 1];
      if (f <= b[0]) { const u = ioSine((f - a[0]) / (b[0] - a[0])); return [lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; } }
    const z = K[K.length - 1]; return [z[1], z[2]];
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, gw = s.gw, gg = s.gg;
    gw.clearRect(0, 0, 1080, 1920); gg.clearRect(0, 0, 1080, 1920);
    // follow the displayed footage frame (sub-frame smoothing keeps it locked without stepping)
    const fpos = k.t * 24 - 0.5;
    let [x, y] = this.pos(s.K, fpos);
    const POP = 0.8, pt = lt - POP;
    const form = oCubic(clamp((lt - 0.02) / 0.3));
    y += Math.sin(lt * 8.5) * 5 * form - 12 * form; x -= 12 * form;   // hovers a touch above the cup, breathing
    // orb intensity: gathers, breathes, flares at the pop, then the light dies with the sparks
    const flare = pt > 0 ? Math.exp(-pt * 9) * 1.4 : 0;
    const I = pt > 0 ? flare : form * (0.92 + 0.08 * Math.sin(lt * 21));
    const R = 20 * (0.4 + 0.6 * form) * (pt > 0 ? 1 + pt * 6 : 1);
    // warm wash on fingers, cuff and shirt
    const wa = pt > 0 ? Math.exp(-pt * 6) * 0.8 : form * 0.72;
    if (wa > 0.003) {
      let gr = gw.createRadialGradient(x, y, 0, x, y, 280);
      gr.addColorStop(0, `rgba(255,170,80,${(0.95 * wa).toFixed(3)})`); gr.addColorStop(0.35, `rgba(255,150,60,${(0.5 * wa).toFixed(3)})`); gr.addColorStop(1, "rgba(255,140,50,0)");
      gw.fillStyle = gr; gw.fillRect(x - 290, y - 290, 580, 580);
      gr = gg.createRadialGradient(x, y, 0, x, y, 200);
      gr.addColorStop(0, `rgba(255,160,70,${(0.42 * wa).toFixed(3)})`); gr.addColorStop(0.4, `rgba(255,130,45,${(0.16 * wa).toFixed(3)})`); gr.addColorStop(1, "rgba(255,120,40,0)");
      gg.fillStyle = gr; gg.fillRect(x - 210, y - 210, 420, 420);
    }
    // motes spiral in to form it
    s.M.forEach((m, i) => {
      const q = clamp((lt - i * 0.008) / 0.32); if (q >= 1 || q <= 0) return;
      const e = oCubic(q), ang = m.a + e * 3.2 * m.s, dd = m.d * (1 - e);
      const mx = x + Math.cos(ang) * dd, my = y + Math.sin(ang) * dd * 0.8;
      gg.fillStyle = `rgba(255,214,150,${(Math.sin(Math.PI * q) * 0.9).toFixed(3)})`;
      gg.beginPath(); gg.arc(mx, my, m.sz, 0, 7); gg.fill(); });
    // the orb: halo, amber body, white-hot core, a tiny specular
    if (I > 0.003 && pt < 0.12) {
      let gr = gg.createRadialGradient(x, y, 0, x, y, R * 4.2);
      gr.addColorStop(0, `rgba(255,190,110,${(0.7 * I).toFixed(3)})`); gr.addColorStop(0.3, `rgba(255,154,60,${(0.35 * I).toFixed(3)})`); gr.addColorStop(1, "rgba(255,154,60,0)");
      gg.fillStyle = gr; gg.beginPath(); gg.arc(x, y, R * 4.2, 0, 7); gg.fill();
      gr = gg.createRadialGradient(x - R * 0.2, y - R * 0.25, 0, x, y, R);
      gr.addColorStop(0, `rgba(255,250,236,${Math.min(1, I).toFixed(3)})`); gr.addColorStop(0.45, `rgba(255,206,130,${Math.min(1, I).toFixed(3)})`);
      gr.addColorStop(0.85, `rgba(255,154,60,${(0.85 * Math.min(1, I)).toFixed(3)})`); gr.addColorStop(1, "rgba(255,154,60,0)");
      gg.fillStyle = gr; gg.beginPath(); gg.arc(x, y, R, 0, 7); gg.fill();
    }
    // pop: fine sparks with drag and a little gravity, drawn as short streaks
    if (pt > 0) {
      gg.lineCap = "round";
      s.S.forEach((p) => {
        const q = pt / p.life; if (q >= 1) return;
        const drag = (1 - Math.exp(-pt * 7)) / 7;
        const sx = x + Math.cos(p.a) * p.v * drag, sy = y + Math.sin(p.a) * p.v * drag * 0.85 - p.up * drag + 260 * pt * pt;
        const vx = Math.cos(p.a) * p.v * Math.exp(-pt * 7), vy = Math.sin(p.a) * p.v * 0.85 * Math.exp(-pt * 7) + 520 * pt;
        const tl = 0.05, al = (1 - q) * (p.hot ? 1 : 0.75);
        gg.strokeStyle = p.hot ? `rgba(255,244,220,${al.toFixed(3)})` : `rgba(255,170,80,${al.toFixed(3)})`;
        gg.lineWidth = p.w * (1 - q * 0.5);
        gg.beginPath(); gg.moveTo(sx, sy); gg.lineTo(sx - vx * tl, sy - vy * tl); gg.stroke(); });
    }
  },
});
