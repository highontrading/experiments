// Marquee: two crossed ribbons of running type, one behind the speaker and one across the legs in front.
FX.def("marquee-behind", {
  name: "Crossed Marquee", cat: "text", desc: "Two tilted ribbons of running type unroll across the frame in opposite directions, one passing behind the speaker's shoulders and one in front of the legs, with a soft shadow where they float off the wall.",
  use: "Drops, launches, repeated mantras: energy without a cut.", needs: ["cut"],
  params: { a: "NEW DROP", b: "OUT NOW", accent: "E4FF3A", second: "0D0E11", y: null, y2: 1330, tilt: -8, icon: "spark" }, pre: 0.02, post: 0.06, dur: 3.6,
  sfx: [["mfxu-select", 0, -17, -0.4], ["mfxu-tap", 0.22, -18, -0.2], ["mfxu-select", 0.3, -17, 0.4], ["mfxu-tap", 0.52, -18, 0.2], ["mfxu-chime-1", 0.7, -22, 0], ["mfxu-tick", 3.2, -23, 0]],
  setup(L) { const p = this.params, mk = (host, text, col, h, size) => { const o = box(host, `left:-160px;width:1400px;height:${h}px;background:${HX(col)};overflow:hidden;box-shadow:0 34px 70px rgba(0,0,0,.28)`), c = onCol(col);
      const u = `<span style="display:inline-flex;align-items:center;gap:44px;padding-right:44px"><span>${text}</span>${icon(p.icon, size * .62, c, 2, c)}</span>`, i = box(o, `left:0;top:0;height:${h}px;display:flex;align-items:center;white-space:pre;font-size:${size}px;line-height:1;color:${c};${FNT.grot}`, u.repeat(10)); return { o, i }; };
    return { A: mk(full(L.IB), p.a, p.accent, 210, 150), B: mk(full(L.IF), p.b, p.second, 170, 116) }; },
  frame(k, L, s) { const p = this.params, t = k.lt; L.cut(true); const y1 = p.y ?? k.head[3] + 10;
    [[s.A, y1, p.tilt, 1, 0], [s.B, p.y2, -p.tilt * .72, -1, .24]].forEach(([q, y, r, d, del]) => { if (!q.w) q.w = q.i.firstChild.offsetWidth; const a = oQuint(seg(t, del, del + .7)), b = iCubic(seg(k.t, k.t1 - .5 + del * .5, k.t1 - .05 + del * .2));
      const off = ((t * 170 * d) % q.w + q.w) % q.w; q.i.style.transform = `translateX(${(-off).toFixed(2)}px)`; q.o.style.top = `${y}px`; q.o.style.transform = `rotate(${r}deg)`;
      const l = d > 0 ? b * 100 : (1 - a) * 100, rr = d > 0 ? (1 - a) * 100 : b * 100; q.o.style.clipPath = `inset(-80px ${rr.toFixed(2)}% -80px ${l.toFixed(2)}%)`; }); } });
