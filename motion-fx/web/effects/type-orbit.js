// Type Orbit: a sentence set on a real 3D ring turns around the speaker, passing in front of the body and behind it.
FX.def("type-orbit", {
  name: "Type Orbit", cat: "text", desc: "A line of heavy type set on a 3D ring turns around the speaker: letters foreshorten at the sides, pass in front of the body and disappear behind it, while a thin second ring counter-rotates.",
  use: "A phrase that should surround the person ('build once, sell forever'): the signature in-scene shot.", needs: ["cut"],
  params: { text: "BUILD ONCE · SELL FOREVER · ", theme: "dark", accent: "E4FF3A", size: 118, r: 470, tilt: 0.2, y: null, speed: -0.62, band: false }, pre: 0.02, post: 0.06, dur: 3.8,
  sfx: [["mfxu-glow", 0, -19, 0], ["mfxu-glass", 0.12, -21, -0.4], ["mfxu-chime-2", 0.6, -21, 0.3], ["mfxu-tick", 1.6, -26, 0.5], ["mfxu-tick", 2.4, -26, -0.5], ["mfxu-tap", 3.3, -23, 0]],
  setup(L) { const p = this.params, mk = (h) => { const r = full(h); r.style.perspective = "none"; return r; };
    const back = mk(L.IB), front = mk(L.IF), sb = MK.svg(back), sf = MK.svg(front);
    const A = HX(p.accent), bd = p.band ? [SV("path", { fill: darken(A, .38) }, sb), SV("path", { fill: A }, sf)] : null, tc = p.band ? onCol(p.accent) : INK(p); if (bd) bd[1].style.filter = "drop-shadow(0 22px 34px rgba(0,0,0,.28))"; const unit = p.text, rep = Math.max(1, Math.round(2 * Math.PI * p.r / (p.size * 0.6) / unit.length)), chars = [...unit.repeat(rep)].map(c => { const css = `${FNT.grot};letter-spacing:0;font-size:${p.size}px;line-height:1;white-space:pre;color:${!p.band && (c === "·" || c === "*") ? HX(p.accent) : tc}`;
      return { c, b: box(back, css, c), f: box(front, css + (p.band ? "" : ";text-shadow:0 10px 30px rgba(0,0,0,.18)"), c) }; });
    const ell = [sb, sf].map(s => SV("path", { fill: "none", stroke: HX(p.accent), "stroke-width": 4 }, s));
    return { chars, ell, bd }; },
  frame(k, L, s) { const p = this.params, t = k.lt; L.cut(true);
    if (!s.w) { s.w = s.chars.map(q => q.f.offsetWidth); s.sum = s.w.reduce((a, b) => a + b, 0); }
    const a = oQuint(seg(t, 0, 1.0)), b = outro(k, .5), R = p.r * (0.55 + 0.45 * a + 0.35 * b), cx = 540, cy = p.y ?? k.head[3] + 250, C = 2 * Math.PI * p.r;
    const kf = C / s.sum, rot = p.speed * t + 1.9 - 1.2 * (1 - a); let x = 0;
    s.chars.forEach((q, i) => { const mid = (x + s.w[i] / 2) * kf / p.r; x += s.w[i];
      const th = Math.PI / 2 - mid + -rot, z = Math.sin(th), X = cx + Math.cos(th) * R, Y = cy + z * R * p.tilt + Math.sin(t * 1.3) * 6;
      const e = z >= 0 ? q.f : q.b, o = z >= 0 ? q.b : q.f; o.style.display = "none"; e.style.display = "block";
      const sc = 0.86 + 0.2 * z, ap = (s.bd ? clamp((a * 1.15 * Math.PI / 2 - Math.abs(Math.atan2(Math.cos(th), Math.abs(z)))) * 9) : clamp(a * 2.4 - i / s.chars.length * 1.2)) * (1 - b);
      e.style.transform = `translate(${(X - s.w[i] / 2).toFixed(2)}px, ${(Y - p.size / 2).toFixed(2)}px) skewY(${(-Math.cos(th) * p.tilt * 34 * Math.sign(z || 1)).toFixed(2)}deg) scale(${(z * sc * kf).toFixed(4)}, ${(sc * Math.min(1.25, Math.max(.8, kf))).toFixed(4)})`;
      e.style.opacity = (ap * (z >= 0 ? 1 : 0.42 + 0.2 * (1 + z))).toFixed(3); });
    if (s.bd) [Math.PI, 0].forEach((o0, i) => { const up = [], dn = [], g = clamp(a * 1.15), n = 48; for (let j = 0; j <= n; j++) { const th = o0 + Math.PI * (.5 + (j / n - .5) * g), z = Math.sin(th), X = cx + Math.cos(th) * R, Y = cy + z * R * p.tilt + Math.sin(t * 1.3) * 6, h = p.size * .66 * (.86 + .2 * z); up.push(`${X.toFixed(1)} ${(Y - h).toFixed(1)}`); dn.unshift(`${X.toFixed(1)} ${(Y + h).toFixed(1)}`); }
      s.bd[i].setAttribute("d", `M${up.concat(dn).join("L")}Z`); s.bd[i].setAttribute("opacity", (clamp(a * 3) * (1 - b)).toFixed(3)); });
    const R2 = R * 1.06, yy = cy + p.size * .78, sw = clamp(a * 1.1) * (1 - b);
    const arc = (dir) => `M ${540 - R2} ${yy} A ${R2} ${R2 * p.tilt} 0 0 ${dir} ${540 + R2} ${yy}`;
    s.ell.forEach((e, i) => { const len = Math.PI * R2 * .8; AT(e, { d: arc(i ? 0 : 1), "stroke-dasharray": `${(len * sw).toFixed(1)} 4000`, "stroke-opacity": s.bd ? 0 : (i ? .95 : .4) * (1 - b) }); }); } });
