// Origami Cranes: faceted paper cranes glide past him at three depths, flapping, some behind him and some soft and close to the lens.
const PU_OC_PAPER = {
  pearl: ["#F7F4FB", "#E3DBF3", "#C2B4EE", "#9585D2"],
  lilac: ["#D9CEF8", "#B9A8F2", "#9A86E4", "#7461C4"],
  saffron: ["#FFD592", "#FFB547", "#E8972E", "#B9731C"],
};
function puCrane(g, x, y, sc, rot, flap, pal, alpha, blur) {
  const P = PU_OC_PAPER[pal];
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.globalAlpha = alpha;
  g.filter = blur > 0.2 ? `blur(${(blur / Math.max(sc, 0.2)).toFixed(2)}px)` : "none";
  const tri = (a, b, c, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(c[0], c[1]); g.closePath(); g.fill(); };
  const fw = Math.cos(flap), nw = Math.cos(flap + 0.25);
  // far wing (behind the body), foreshortened
  const ft = [30 + 16 * fw, -128 * fw + 6];
  tri([-30, -8], [44, -8], ft, P[2]);
  tri([-30, -8], [8, -10], ft, P[3]);
  // tail and neck spikes
  tri([26, -4], [40, 10], [116, -92], P[1]);
  tri([26, -4], [116, -92], [52, -6], P[2]);
  tri([-30, -4], [-20, 12], [-104, -86], P[1]);
  tri([-30, -4], [-104, -86], [-46, -8], P[0]);
  tri([-104, -86], [-128, -72], [-108, -74], P[2]);   // head fold
  // body (two facets around the centre crease)
  tri([-54, 0], [0, -20], [0, 32], P[0]);
  tri([0, -20], [58, 0], [0, 32], P[2]);
  // near wing with its fold crease
  const tip = [22 + 18 * nw, -138 * nw - 4];
  tri([-38, -6], [6, -4], tip, nw > 0 ? P[0] : P[1]);
  tri([6, -4], [48, -6], tip, nw > 0 ? P[1] : P[3]);
  // crease hairlines
  g.strokeStyle = "rgba(13,10,28,.16)"; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(0, -20); g.lineTo(0, 32); g.moveTo(6, -4); g.lineTo(tip[0], tip[1]); g.stroke();
  g.restore(); g.filter = "none"; g.globalAlpha = 1;
}
FX.def("pu_origami-cranes", {
  name: "Origami Cranes", cat: "decor",
  desc: "Faceted paper cranes in pearl, lilac and one saffron glide past him at three depths: tiny ones drift out of the haze behind him, one crosses behind his shoulders and big soft-focus ones sweep across the lens.",
  use: "Calm, poetic or 'let it go' beats, Japanese-minimal styling and anything about lightness, wishes or craft.",
  needs: ["cut"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-pad", 0.0, -22], ["pv-whoosh", 0.08, -20, 0.6], ["paper", 0.2, -22, 0.3], ["pv-shimmer", 0.38, -22], ["pv-whoosh", 0.44, -19, 0.5], ["paper", 0.6, -23, -0.3]],
  setup() { return {}; },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, D = k.d;
    // [layer, palette, scale, x0, x1, y, t start, duration, bob amp, flap Hz, phase, blur, fade (far ones emerge from haze)]
    const C = [
      ["b", "lilac", 0.42, 880, 600, 640, 0.0, D, 14, 3.2, 0.3, 0.8, true],
      ["b", "pearl", 0.5, 360, 70, 1000, 0.0, D, 18, 2.9, 1.7, 0.6, true],
      ["b", "pearl", 0.38, 1000, 760, 1210, 0.0, D, 10, 3.5, 2.6, 1.0, true],
      ["b", "pearl", 0.8, 1180, -200, 560, 0.0, 1.12, 26, 2.6, 0.9, 0, false],
      ["b", "saffron", 0.95, 1240, -240, 900, 0.12, 1.06, 30, 2.4, 2.2, 0, false],
      ["f", "pearl", 1.55, 1420, -420, 1400, 0.04, 0.8, 30, 2.1, 0.4, 5, false],
      ["f", "lilac", 1.15, 1360, -360, 760, 0.3, 0.84, 24, 2.3, 1.4, 3, false],
    ];
    for (const [lay, pal, sc, x0, x1, y0, ts, du, bob, hz, ph, blur, fade] of C) {
      const u = (lt - ts) / du;
      if (u <= 0 || u >= 1) continue;
      const g = lay === "b" ? L.cb : L.cf;
      const e = fade ? ioSine(u) : u;                 // fly-throughs are constant speed; haze cranes ease
      const x = lerp(x0, x1, e);
      const y = y0 + Math.sin(u * Math.PI * 1.6 + ph) * bob - u * 40 * sc;
      const flap = (lt * hz) * Math.PI * 2 + ph;
      const rot = -0.06 + Math.cos(u * Math.PI * 1.6 + ph) * 0.08;
      const a = fade ? Math.min(clamp(u / 0.25), clamp((1 - u) / 0.22)) * 0.9 : 1;
      // soft shadow cast on the paper backdrop by the cranes behind him
      if (lay === "b") {
        g.save(); g.globalAlpha = 0.28 * a; g.filter = `blur(${(16 * sc).toFixed(1)}px)`; g.fillStyle = "rgb(8,4,28)";
        g.beginPath(); g.ellipse(x + 60 * sc, y + 120 * sc, 70 * sc, 26 * sc, -0.1, 0, Math.PI * 2); g.fill(); g.restore();
        g.filter = "none"; g.globalAlpha = 1;
      }
      puCrane(g, x, y, sc, rot, flap, pal, a, blur);
    }
  },
});
