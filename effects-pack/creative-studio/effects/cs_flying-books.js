// Flying Books: real books tip out of the wire shelf, fall open and take off flapping their covers like wings; more
// swoop in from the window and the little flock flutters across the wall and out of frame. Each book is a small lit
// 3D hardback (cloth boards with turned edges, rounded gilt-banded spine, a fanned page block), shaded by its angle to
// the window, casting a soft wall shadow that drifts away as it leaves the wall. Empty slots stay dark.
FX.def("cs_flying-books", {
  name: "Flying Books", cat: "decor",
  desc: "Books tip out of the real shelf, fall open and take off flapping their covers like wings; more swoop in from the sunlit window and the little flock flutters across the wall and out of frame, pages riffling and soft shadows sliding over the plaster.",
  use: "Ideas taking flight, learning, reading lists, 'let it go' or any whimsical, imaginative beat.",
  needs: [],
  pre: 0.0, post: 0.1,
  sfx: [["paper", 0.0, -18, 0.5], ["pv-whoosh", 0.14, -20, 0.4], ["swish", 0.3, -22, 0.1], ["paper", 0.42, -21, -0.2], ["pv-swipe", 0.55, -22, -0.5], ["paper", 0.7, -23, -0.6]],
  setup(L) {
    const gap = el("canvas", "", L.IB); gap.width = 1080; gap.height = 1920;
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    // books: real spines on the shelf (o, H, sw, lean) + flight path; extras swoop in from the window
    const B = [
      { o: [691, 538], H: 130, sw: 18, W: 92, lean: 0, col: "#B98B45", t: 0.02, c1: [640, 380], c2: [400, 480], e: [-200, 440], sc: 1.15, per: 0.21 },
      { o: [792, 557], H: 92, sw: 22, W: 70, lean: 9, col: "#E4572E", t: 0.12, c1: [830, 400], c2: [520, 560], e: [-200, 540], sc: 1.25, per: 0.19 },
      { o: [882, 534], H: 132, sw: 22, W: 92, lean: 7, col: "#DCCDB0", t: 0.2, c1: [960, 300], c2: [760, 250], e: [520, -220], sc: 1.1, per: 0.23 },
      { o: [1260, 760], H: 120, sw: 20, W: 86, lean: 0, col: "#5B3B24", t: 0.06, c1: [940, 640], c2: [560, 500], e: [-260, 540], sc: 1.75, per: 0.24, extra: true, blur: 2.2 },
      { o: [1180, 430], H: 110, sw: 16, W: 80, lean: 0, col: "#8C6A48", t: 0.3, c1: [960, 520], c2: [600, 420], e: [-200, 400], sc: 0.72, per: 0.18, extra: true, haze: 0.1 },
      { o: [1200, 600], H: 104, sw: 16, W: 76, lean: 0, col: "#A08C66", t: 0.2, c1: [1000, 380], c2: [700, 640], e: [-200, 480], sc: 0.9, per: 0.2, extra: true },
    ];
    const r = rng(77);
    const mk = (w, h) => { const t = document.createElement("canvas"); t.width = Math.round(w); t.height = Math.round(h); return t; };
    const S = 3; // texture supersample
    B.forEach((b, bi) => {
      const TW = b.W * S, TH = b.H * S;
      // cloth cover (outer): weave, mottling, darker turned edges with a worn highlight, hinge groove; gilt on the front
      const mkCover = (front) => {
        const t = mk(TW, TH), x = t.getContext("2d");
        x.fillStyle = b.col; x.fillRect(0, 0, TW, TH);
        for (let i = 0; i < 260; i++) {
          const px = r() * TW, py = r() * TH, rr = 6 + r() * 26;
          x.fillStyle = r() < 0.5 ? "rgba(0,0,0,.05)" : "rgba(255,245,225,.05)"; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill();
        }
        for (let yy = 0; yy < TH; yy += 2) { x.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,240,215"},${(0.03 + r() * 0.06).toFixed(3)})`; x.fillRect(0, yy, TW, 1); }
        for (let xx = 0; xx < TW; xx += 2) { x.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,240,215"},${(0.03 + r() * 0.05).toFixed(3)})`; x.fillRect(xx, 0, 1, TH); }
        const e = 2.2 * S;
        x.fillStyle = "rgba(20,10,4,.38)"; x.fillRect(0, 0, TW, e); x.fillRect(0, TH - e, TW, e); x.fillRect(TW - e, 0, e, TH);
        x.fillStyle = "rgba(255,238,210,.22)"; x.fillRect(0, e, TW - e, 1.2 * S); x.fillRect(TW - e - 1.2 * S, e, 1.2 * S, TH - 2 * e);
        x.fillStyle = "rgba(240,225,200,.35)"; [[TW, 0], [TW, TH]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 3.2 * S, 0, 7); x.fill(); });
        x.fillStyle = "rgba(10,5,2,.4)"; x.fillRect(5.5 * S, 0, 1.4 * S, TH); x.fillStyle = "rgba(255,240,215,.18)"; x.fillRect(7 * S, 0, 0.8 * S, TH);
        if (front) {
          const gold = b.col === "#E4572E" ? "rgba(246,226,186,.9)" : b.col === "#DCCDB0" ? "rgba(150,108,52,.9)" : "rgba(227,192,138,.92)";
          x.strokeStyle = gold; x.lineWidth = 0.7 * S;
          x.strokeRect(14 * S, 9 * S, TW - 22 * S, TH - 18 * S); x.lineWidth = 0.4 * S; x.strokeRect(16 * S, 11 * S, TW - 26 * S, TH - 22 * S);
          x.fillStyle = gold; const cx = (14 * S + TW - 8 * S) / 2;
          const tw1 = (TW - 40 * S) * 0.8; x.fillRect(cx - tw1 / 2, TH * 0.24, tw1, 1.6 * S);
          const tw2 = tw1 * 0.6; x.fillRect(cx - tw2 / 2, TH * 0.24 + 4 * S, tw2, 1.1 * S);
          x.save(); x.translate(cx, TH * 0.62); x.rotate(Math.PI / 4); x.fillRect(-2.4 * S, -2.4 * S, 4.8 * S, 4.8 * S); x.restore();
        }
        return t;
      };
      const mkInner = () => {
        const t = mk(TW, TH), x = t.getContext("2d");
        x.fillStyle = b.col; x.fillRect(0, 0, TW, TH);
        x.fillStyle = "#E9DCC3"; x.fillRect(4 * S, 3 * S, TW - 7 * S, TH - 6 * S);
        for (let i = 0; i < 140; i++) { x.fillStyle = `rgba(140,106,72,${(0.05 + r() * 0.08).toFixed(3)})`; x.beginPath(); x.arc(r() * TW, r() * TH, 1 + r() * 4 * S, 0, 7); x.fill(); }
        const g = x.createLinearGradient(0, 0, 14 * S, 0); g.addColorStop(0, "rgba(60,40,20,.35)"); g.addColorStop(1, "rgba(60,40,20,0)");
        x.fillStyle = g; x.fillRect(0, 0, 14 * S, TH);
        return t;
      };
      const mkPage = () => {
        const t = mk(TW, TH), x = t.getContext("2d");
        const g = x.createLinearGradient(0, 0, TW, 0); g.addColorStop(0, "#C9B48F"); g.addColorStop(0.18, "#EFE5D1"); g.addColorStop(0.9, "#F6EEDF"); g.addColorStop(1, "#DCCBAA");
        x.fillStyle = g; x.fillRect(0, 0, TW, TH);
        x.fillStyle = "rgba(60,44,28,.16)"; for (let l = 0; l < 9; l++) x.fillRect(16 * S, TH * (0.18 + l * 0.075), TW - 26 * S, 0.6 * S);
        return t;
      };
      const mkSpine = () => {
        const sw = b.sw * S, t = mk(sw, TH), x = t.getContext("2d");
        x.fillStyle = b.col; x.fillRect(0, 0, sw, TH);
        for (let yy = 0; yy < TH; yy += 2) { x.fillStyle = `rgba(0,0,0,${(r() * 0.06).toFixed(3)})`; x.fillRect(0, yy, sw, 1); }
        const g = x.createLinearGradient(0, 0, sw, 0);
        g.addColorStop(0, "rgba(10,5,2,.5)"); g.addColorStop(0.3, "rgba(10,5,2,.12)"); g.addColorStop(0.66, "rgba(255,240,215,.26)"); g.addColorStop(0.85, "rgba(255,240,215,.08)"); g.addColorStop(1, "rgba(10,5,2,.4)");
        x.fillStyle = g; x.fillRect(0, 0, sw, TH);
        const gold = b.col === "#DCCDB0" ? "rgba(150,108,52,.95)" : "rgba(227,192,138,.95)";
        [0.12, 0.17, 0.83, 0.88].forEach(f => { x.fillStyle = "rgba(10,5,2,.35)"; x.fillRect(0, TH * f + 1.2 * S, sw, 0.8 * S); x.fillStyle = gold; x.fillRect(0, TH * f, sw, 0.9 * S); });
        x.fillStyle = "rgba(20,12,6,.55)"; x.fillRect(sw * 0.18, TH * 0.3, sw * 0.64, TH * 0.16);
        x.strokeStyle = gold; x.lineWidth = 0.6 * S; x.strokeRect(sw * 0.18, TH * 0.3, sw * 0.64, TH * 0.16);
        x.fillStyle = gold; for (let l = 0; l < 3; l++) x.fillRect(sw * 0.35, TH * (0.33 + l * 0.04), sw * 0.3, 0.8 * S);
        return t;
      };
      b.tx = { front: mkCover(true), back: mkCover(false), inner: mkInner(), page: mkPage(), spine: mkSpine() };
      b.ph = r(); b.seed = bi * 1.7;
    });
    return { gap, g: gap.getContext("2d"), cv, ctx: cv.getContext("2d"), B };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.cv, live); vis(s.gap, live); if (!live) return;
    const c = s.ctx, g = s.g;
    c.setTransform(1, 0, 0, 1, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 1080, 1920); g.clearRect(0, 0, 1080, 1920);
    const D2R = Math.PI / 180;
    const Lg = (() => { const v = [0.78, -0.42, 0.46], n = Math.hypot(...v); return v.map(a => a / n); })(); // window light
    const gapFade = 1 - clamp((lt - (d - 0.12)) / 0.12);
    const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; };
    // flap cycle: quick downstroke (opening wide), slower recovery; half-opening angle in degrees
    const flapA = (ph) => { ph = ((ph % 1) + 1) % 1; return ph < 0.38 ? lerp(16, 88, ioSine(ph / 0.38)) : lerp(88, 16, ioSine((ph - 0.38) / 0.62)); };

    function bookQuads(b, P) {
      const { x, y, sc, yaw, pitch, roll, al } = P;
      const H = b.H, W = b.W, sw = b.sw;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
      const R = ([px, py, pz]) => {
        const x1 = px * cy + pz * sy, z1 = -px * sy + pz * cy, y1 = py;
        const y2 = y1 * cp - z1 * sp, z2 = y1 * sp + z1 * cp;
        return [x1 * cr - y2 * sr, x1 * sr + y2 * cr, z2];
      };
      const prj = (p) => { const q = R(p); return [x + q[0] * sc, y + q[1] * sc, q[2]]; };
      const quads = [];
      const quad = (o, u, v, kind, nModel, bias) => {
        const O = prj(o), U = prj([o[0] + u[0], o[1] + u[1], o[2] + u[2]]), V = prj([o[0] + v[0], o[1] + v[1], o[2] + v[2]]);
        quads.push({ O, U: [U[0] - O[0], U[1] - O[1]], V: [V[0] - O[0], V[1] - O[1]], z: O[2] + (U[2] - O[2]) / 2 + (V[2] - O[2]) / 2 + bias, kind, n: R(nModel) });
      };
      [-1, 1].forEach(sd => {
        const dir = [sd * Math.sin(al), 0, -Math.cos(al)];
        quad([sd * sw / 2, -H / 2, 0], dir.map(a => a * W), [0, H, 0], sd > 0 ? "front" : "back", [sd * Math.cos(al), 0, Math.sin(al)], 0);
      });
      const NP = 7;
      for (let i = 0; i < NP; i++) {
        const f = (i + 0.5) / NP, be = lerp(-al, al, f) * 0.9 + Math.sin(lt * 21 + i * 1.9 + b.seed) * 0.05 * Math.min(1, al * 2);
        const dir = [Math.sin(be), 0, -Math.cos(be)], hx = lerp(-sw / 2 + 1.5, sw / 2 - 1.5, f);
        quad([hx, -H / 2 + 2.5, 0], dir.map(a => a * W * 0.95), [0, H - 5, 0], "page", [Math.cos(be), 0, Math.sin(be)], 0);
      }
      quad([-sw / 2, -H / 2, sw * 0.18], [sw, 0, 0], [0, H, 0], "spine", [0, 0, 1], 0.5);
      return quads;
    }
    function drawBook(b, P, alpha, ctx, flat) {
      const qs = bookQuads(b, P).sort((a, q) => a.z - q.z);
      qs.forEach(q => {
        let n = q.n; const facing = n[2] >= 0;
        if (!facing) n = n.map(a => -a);
        const tex = q.kind === "spine" ? b.tx.spine : q.kind === "page" ? b.tx.page : facing ? (q.kind === "front" ? b.tx.front : b.tx.back) : b.tx.inner;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.setTransform(q.U[0] / tex.width, q.U[1] / tex.width, q.V[0] / tex.height, q.V[1] / tex.height, q.O[0], q.O[1]);
        if (flat) { ctx.fillStyle = flat; ctx.fillRect(0, 0, tex.width, tex.height); ctx.restore(); return; }
        ctx.drawImage(tex, 0, 0);
        const l = n[0] * Lg[0] + n[1] * Lg[1] + n[2] * Lg[2];
        const dk = clamp(0.5 - 0.75 * l, 0, 0.62) * (q.kind === "page" ? 0.6 : 1), hi = clamp((l - 0.45) * 0.55, 0, 0.26);
        if (dk > 0.01) { ctx.fillStyle = `rgba(18,10,4,${dk.toFixed(3)})`; ctx.fillRect(0, 0, tex.width, tex.height); }
        if (hi > 0.01) { ctx.fillStyle = `rgba(255,238,206,${hi.toFixed(3)})`; ctx.fillRect(0, 0, tex.width, tex.height); }
        if (q.kind === "page") { ctx.strokeStyle = "rgba(96,70,44,.45)"; ctx.lineWidth = 1.2 * tex.width / Math.max(8, Math.hypot(...q.U)); ctx.strokeRect(0, 0, tex.width, tex.height); }
        ctx.restore();
      });
    }

    const order = s.B.map((b, i) => i).sort((a, q) => s.B[a].sc - s.B[q].sc); // far books first, near last
    order.forEach(i => {
      const b = s.B[i];
      const a = lt - b.t;
      if (!b.extra && a > 0.0 && gapFade > 0) { // empty slot on the shelf
        g.save(); g.translate(b.o[0], b.o[1]); g.rotate(b.lean * D2R);
        g.globalAlpha = gapFade * clamp(a / 0.05);
        const gg = g.createLinearGradient(-b.sw / 2, 0, b.sw / 2, 0); gg.addColorStop(0, "rgba(14,9,5,.97)"); gg.addColorStop(0.7, "rgba(36,25,16,.94)"); gg.addColorStop(1, "rgba(60,44,30,.9)");
        g.fillStyle = gg; g.fillRect(-b.sw / 2 - 1, -b.H / 2 - 1, b.sw + 2, b.H + 3);
        g.restore();
      }
      if (a < 0) return;
      const tip = b.extra ? 1 : ioCubic(clamp(a / 0.17));
      const openP = b.extra ? 1 : ioCubic(clamp((a - 0.13) / 0.16));
      const fu = b.extra ? clamp(a / 0.86) : clamp((a - 0.15) / 0.8);
      const fe = b.extra ? fu : fu * fu * (1.6 - 0.6 * fu);
      let [x, y] = bez(b.o, b.c1, b.c2, b.e, fe);
      const [x2, y2] = bez(b.o, b.c1, b.c2, b.e, clamp(fe + 0.03));
      const ph = a / b.per + b.ph, phPrev = (a - 1 / 60) / b.per + b.ph;
      const alF = flapA(ph) * D2R;
      const bob = Math.sin(2 * Math.PI * (ph - 0.1)) * 7 * openP;
      if (!b.extra) { y += -16 * tip * (1 - fu); x += -6 * tip * (1 - fu); }
      y -= bob;
      const al = lerp(0, alF, openP);
      const sc = b.extra ? b.sc : lerp(1, b.sc, ioCubic(clamp(a / 0.34)));
      const headTurn = clamp((y2 - y) / 50, -0.6, 0.6);
      const roll = lerp(b.lean * D2R, 0, tip) + openP * (headTurn * 0.45 + Math.sin(a * 5 + b.seed) * 0.1);
      const pitch = -(28 * tip + 14 * openP) * D2R + Math.sin(a * 4 + b.seed) * 0.06 * openP;
      const yaw = openP * (Math.sin(a * 3 + b.seed) * 0.35 + (x2 < x ? -0.25 : 0.25));
      const P = { x, y, sc, yaw, pitch, roll, al };
      if (x < -320 || y < -320 || x > 1400) return;
      // wall shadow (down-left, away from the window), separating and softening as the book leaves the wall
      const off = b.extra ? 1 : clamp(a / 0.4), sh = (14 + 60 * off) * (b.sc / 1.2);
      g.save(); g.filter = `blur(${(3 + 10 * off).toFixed(1)}px)`;
      drawBook(b, { ...P, x: x - sh, y: y + sh * 1.15, sc: sc * 0.96 }, (0.44 - 0.16 * off) * gapFade, g, "#1A0F06");
      g.restore();
      const dA = flapA(ph) - flapA(phPrev);
      c.save();
      const filt = [];
      if (b.blur) filt.push(`blur(${b.blur}px)`);
      if (b.haze) filt.push(`contrast(${1 - b.haze}) brightness(${1 + b.haze * 0.4}) saturate(${1 - b.haze})`);
      c.filter = filt.length ? filt.join(" ") : "none";
      if (dA > 2 && openP > 0.5) [2, 1].forEach(m => drawBook(b, { ...P, al: lerp(0, flapA(ph - m * 0.07) * D2R, openP) }, 0.16 * m, c));
      drawBook(b, P, 1, c);
      c.restore();
    });
  },
});
