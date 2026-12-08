// Cipher Decode: a row of mono glyph slots scrambles, then each slot locks left to right into an Instrument Serif letter.
FX.def("pu_cipher-decode", {
  name: "Cipher Decode", cat: "text",
  desc: "A word arrives as flickering mono cipher glyphs that lock in one by one, left to right, into a tall pearl serif word over a hairline key-progress rule.",
  use: "Reveals, secrets, 'the code to…' and keyword moments: any word that should feel cracked open.",
  needs: [],
  params: { word: "SECRET", key: "7F·3A·C1" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-typing", 0.02, -22, 0], ["pv-tick", 0.30, -22, -0.4], ["pv-tick2", 0.39, -22, -0.2], ["pv-tick", 0.48, -22, 0], ["pv-tick2", 0.57, -21, 0.15],
        ["pv-tick", 0.66, -21, 0.3], ["pv-chime", 0.76, -17, 0.4], ["pv-whoosh", 1.0, -21]],
  setup(L) {
    const word = this.params.word, n = word.length, slot = 140;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:${540 - n * slot / 2}px;top:1170px;width:${n * slot}px;height:360px;`;
    const meta = el("div", "abs", wrap);
    meta.style.cssText = "left:6px;top:0;width:100%;display:flex;justify-content:space-between;font:500 22px var(--mono);letter-spacing:.2em;color:var(--bone);white-space:nowrap;";
    meta.innerHTML = `<span class="st" style="display:flex;align-items:center;gap:12px"><i class="dt" style="width:9px;height:9px;border-radius:50%;background:var(--lilac);display:inline-block"></i><b class="sw" style="font-weight:500">DECRYPTING</b></span><span class="ky" style="color:var(--lilac);padding-right:12px">KEY ${this.params.key}</span>`;
    const slots = [...word].map((ch, i) => {
      const d = el("div", "abs", wrap);
      d.style.cssText = `left:${i * slot}px;top:44px;width:${slot}px;height:250px;`;
      const g = el("div", "abs", d);   // scrambling mono glyph
      g.style.cssText = `left:0;top:48px;width:${slot}px;text-align:center;font:500 150px/1 var(--mono);color:var(--lilac);`;
      const r = el("div", "abs", d);   // locked serif letter
      r.style.cssText = `left:0;top:0;width:${slot}px;text-align:center;font:400 236px/1 var(--serif);color:var(--ivory);text-shadow:0 18px 48px rgba(8,4,28,.55);`;
      r.textContent = ch;
      return { d, g, r, ch };
    });
    const rule = el("div", "abs", wrap);
    rule.style.cssText = "left:0;top:318px;width:100%;height:2px;background:rgba(245,241,250,.16);border-radius:2px;overflow:visible;";
    const fill = el("div", "abs", rule);
    fill.style.cssText = "left:0;top:0;height:2px;width:100%;background:linear-gradient(90deg,var(--lilac),var(--ivory));transform-origin:0 50%;";
    const tick = el("div", "abs", rule);
    tick.style.cssText = "top:-5px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--saffron);box-shadow:0 0 18px rgba(255,181,71,.75);";
    const pct = el("div", "abs", wrap);
    pct.style.cssText = "left:6px;top:336px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);";
    return { wrap, meta, sw: meta.querySelector(".sw"), dt: meta.querySelector(".dt"), slots, fill, tick, pct, n, slot };
  },
  frame(k, L, s) {
    const lt = k.lt, F = k.F;
    const GL = "0123456789ABCDEF<>/\\=+#KXZQ";
    const out = k.out(0.2, iCubic);
    const lockT = (i) => 0.30 + i * 0.09;              // letter i locks here
    const done = lt >= lockT(s.n - 1);
    // meta row
    const ma = k.env(0.18, 0.16);
    fx(s.meta, ma, 0, `translateY(${((1 - k.inn(0.3, oExpo)) * 14).toFixed(1)}px)`);
    txt(s.sw, done ? "DECODED" : "DECRYPTING");
    s.dt.style.background = done ? "var(--ivory)" : "var(--lilac)";
    s.slots.forEach((o, i) => {
      const ent = spring(lt - 0.02 - i * 0.03, 0.72, 17);
      const lk = lt - lockT(i);
      const locked = lk >= 0;
      const lp = clamp(lk / 0.16);
      const exitI = clamp((k.t - (k.t1 - 0.2) - i * 0.012) / 0.18);
      const ex = iCubic(exitI);
      // scramble glyph: changes every frame, deterministic
      const hs = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
      let hc = 0; const r = () => hs(F * 7.31 + i * 113.7 + (hc++) * 31.17);
      txt(o.g, GL[Math.floor(r() * GL.length)]);
      const gOp = locked ? 1 - clamp(lk / 0.06) : clamp(ent * 1.4) * (0.55 + 0.45 * r());
      fx(o.g, gOp, locked ? 6 * clamp(lk / 0.06) : 0, `translateY(${((1 - ent) * 60).toFixed(1)}px)`);
      o.g.style.color = r() > 0.86 ? "var(--ivory)" : "var(--lilac)";
      // serif letter: lands from slightly large + blurred to crisp
      const sc = locked ? 1 + 0.14 * (1 - oExpo(lp)) : 1;
      const bl = locked ? 10 * (1 - oCubic(lp)) : 0;
      fx(o.r, locked ? clamp(lk / 0.07) * (1 - ex) : 0, bl + ex * 8,
        `translateY(${(ex * -46).toFixed(1)}px) scale(${sc.toFixed(3)})`);
      o.r.style.fontStyle = i === s.n - 1 ? "italic" : "normal";
      o.d.style.opacity = (1 - ex).toFixed(3);
    });
    // progress rule
    const prog = clamp((lt - 0.12) / (lockT(s.n - 1) - 0.12));
    const ra = k.env(0.2, 0.16);
    s.fill.style.transform = `scaleX(${(ioCubic(prog) * k.inn(0.25, oCubic)).toFixed(4)})`;
    s.fill.parentNode.style.opacity = ra.toFixed(3);
    s.fill.parentNode.style.transform = `scaleX(${k.inn(0.3, oExpo).toFixed(4)})`;
    s.fill.parentNode.style.transformOrigin = "0 50%";
    s.tick.style.left = (ioCubic(prog) * 100).toFixed(2) + "%";
    s.tick.style.transform = `scale(${(1 + 0.6 * Math.sin(clamp((lt - lockT(s.n - 1)) / 0.2) * Math.PI)).toFixed(3)})`;
    txt(s.pct, done ? `${s.n} / ${s.n} · CLEAR` : `${String(Math.round(prog * 100)).padStart(3, "0")}% · ${Math.max(0, s.slots.filter((o, i) => lt >= lockT(i)).length)} / ${s.n}`);
    fx(s.pct, ra * 0.9, 0);
  },
});
