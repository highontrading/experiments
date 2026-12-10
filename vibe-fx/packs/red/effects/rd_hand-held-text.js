// Hand-Held Text: an ivory serif word swings into his hanging hand, his fingers close over it, it rides up with the hand, then he lets it drop.
// The hand position comes from a small baked track of his frame-left hand (footage frames 26-63), measured from the cut-out.
FX.def("rd_hand-held-text", {
  name: "Hand-Held Text", cat: "text",
  desc: "An ivory serif word swings in and lands in his hand: his fingers pass over it, it rides up with the gesture with real pendulum weight, then he lets it fall.",
  use: "Ownership and offer beats ('yours', 'mine', a product name): the word feels like an object he is actually holding.",
  needs: ["cut"],
  params: { word: "yours", label: "Held · Nº 05" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -16, -0.5], ["pv-pop2", 0.2, -15, -0.4], ["pv-tick2", 0.46, -22, -0.4], ["pv-whoosh", 0.98, -20, -0.3], ["pv-thump", 1.14, -19, -0.3]],
  // [footage frame, hand x, hand y] for his frame-left hand
  HT: [[26,364,1256],[28,365,1257],[30,366,1256],[32,367,1255],[34,368,1256],[36,370,1255],[37,371,1253],[38,371,1252],[39,371,1251],[40,371,1249],
    [41,370,1243],[42,369,1237],[43,368,1231],[44,365,1225],[45,362,1218],[46,359,1208],[47,357,1198],[48,355,1186],[49,351,1175],[50,346,1160],
    [51,343,1147],[52,341,1135],[53,342,1129],[54,345,1125],[55,349,1126],[56,353,1126],[57,358,1127],[58,361,1125],[59,363,1120],[60,368,1107],
    [61,370,1103],[62,371,1101],[63,371,1099]],
  setup(L) {
    const P = this.params;
    const g = el("div", "abs", L.IB);   // grip-point group (behind the person so his fingers overlap the word)
    g.style.cssText = "left:0;top:0;width:0;height:0;";
    const sh = el("div", "abs", g, P.word);
    const w = el("div", "abs", g, P.word);
    const css = "right:10px;top:-118px;font:italic 400 168px/1 var(--serif);letter-spacing:-.02em;white-space:nowrap;";
    sh.style.cssText = css + "color:rgba(20,0,4,.85);";
    w.style.cssText = css + "background:linear-gradient(180deg,#FBF8F1 0%,#F2EDE3 55%,#D8CDB9 100%);-webkit-background-clip:text;background-clip:text;color:transparent;";
    const lab = el("div", "abs", g);
    lab.style.cssText = "right:60px;top:78px;font:500 20px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:14px;";
    lab.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:var(--champagne)"></span>${P.label}`;
    const rule = el("div", "abs", g);
    rule.style.cssText = "right:60px;top:60px;width:240px;height:1px;background:var(--champagne);transform-origin:100% 50%;";
    return { g, sh, w, lab, rule };
  },
  hand(f) {   // interpolated hand position for a (fractional) footage frame
    const T = this.HT; if (f <= T[0][0]) return [T[0][1], T[0][2]];
    for (let i = 1; i < T.length; i++) if (f <= T[i][0]) { const [a, ax, ay] = T[i - 1], [b, bx, by] = T[i], u = (f - a) / (b - a);
      return [lerp(ax, bx, u), lerp(ay, by, u)]; }
    const l = T[T.length - 1]; return [l[1], l[2]];
  },
  frame(k, L, s) {
    L.cut(true);
    const f = k.ft;                                       // the footage frame on screen keeps the word glued to the hand
    const [hx, hy] = this.hand(f);
    // pendulum: the word's weight lags the hand's vertical acceleration
    const y0 = this.hand(f - 2)[1], y2 = this.hand(f + 2)[1];
    const acc = (y2 - 2 * hy + y0) / 4;
    const entry = spring(k.lt, 0.5, 13), ea = clamp(k.lt / 0.12);
    const swingIn = (1 - entry) * 16;                    // arrives tilted, settles with overshoot
    // exit: he lets go, it falls with gravity and turns about the grip
    const xs = clamp((k.t - (k.t1 - 0.24)) / 0.34);
    const fall = xs * xs, drop = fall * 520, rot = fall * -24;
    const ang = swingIn + acc * 2.2 + rot;
    const fly = (1 - oExpo(clamp(k.lt / 0.32))) * -340;   // flies in from the wall on the left
    const gx = hx + 6 + fly, gy = hy + 40 + drop + (1 - oExpo(clamp(k.lt / 0.32))) * -40;
    s.g.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px) rotate(${ang.toFixed(2)}deg)`;
    const op = ea * (1 - clamp(xs * 1.6 - 0.35));
    const bl = (1 - clamp(k.lt / 0.16)) * 10 + fall * 6;
    fx(s.w, op, bl);
    fx(s.sh, op * 0.55, 10 + bl, "translate(-14px,18px)");
    const la = clamp((k.lt - 0.3) / 0.3), lo = 1 - clamp(xs * 3);
    fx(s.lab, oCubic(la) * lo, 0, `translateY(${((1 - oExpo(la)) * 12).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${oExpo(clamp((k.lt - 0.26) / 0.4)).toFixed(4)})`;
    s.rule.style.opacity = (lo * ea).toFixed(3);
  },
});
