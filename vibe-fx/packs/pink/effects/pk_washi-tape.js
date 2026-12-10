// Washi Tape: three torn strips of patterned paper tape unroll and press onto the frame at angles, each carrying a word, then peel away.
FX.def("pk_washi-tape", {
  name: "Washi Tape", cat: "text",
  desc: "Three torn strips of patterned washi tape (claret polka, blush gingham, champagne pinstripe) unroll diagonally across the sides of the frame and press flat with a satin sheen, each carrying a word, then peel off one by one.",
  use: "Scrapbook-style captions, outfit notes, lists of three words or any soft, handmade label moment.",
  needs: [],
  params: { words: ["soft power", "QUIET LUXURY", "VOL. 03 — EST. 2026"] },
  pre: 0.02, post: 0.12,
  sfx: [["paper", 0.02, -15, -0.5], ["pv-swipe", 0.04, -22, -0.5], ["paper", 0.16, -15, 0.5], ["pv-swipe", 0.18, -22, 0.5], ["paper", 0.3, -16, -0.4], ["pv-tick2", 0.42, -24], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const P = this.params;
    const torn = (seed, w, h) => {   // irregular torn ends
      const r = rng(seed), n = 9, L0 = [], R0 = [];
      for (let i = 0; i <= n; i++) { const y = (i / n) * h; L0.push(`${(4 + r() * 12).toFixed(1)}px ${y.toFixed(1)}px`); R0.push(`${(w - 4 - r() * 12).toFixed(1)}px ${(h - y).toFixed(1)}px`); }
      return `polygon(${L0.join(",")},${R0.join(",")})`;
    };
    const fib = (id, op) => `<svg width="100%" height="100%" style="position:absolute;inset:0;mix-blend-mode:multiply;opacity:${op}"><filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency="1.6 .12" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .3  0 0 0 0 .32  0 0 0 .45 0"/></filter><rect width="100%" height="100%" filter="url(#${id})"/></svg>`;
    const specs = [
      { x: -40, y: 668, w: 520, h: 118, r: -8, seed: 11, from: "l",
        bg: "radial-gradient(circle, rgba(255,247,240,.55) 2.6px, transparent 3.2px) 0 0/26px 26px, linear-gradient(180deg,#7E2140,#651730)",
        html: `<span style="font:italic 400 84px/1 var(--serif);color:#FFF7F0;letter-spacing:-.01em">${P.words[0]}<span style="color:#FF5A1F">.</span></span>`, pad: "0 0 0 92px" },
      { x: 596, y: 958, w: 540, h: 98, r: 6, seed: 23, from: "r",
        bg: "repeating-linear-gradient(90deg, rgba(142,36,64,.16) 0 14px, transparent 14px 28px), repeating-linear-gradient(0deg, rgba(142,36,64,.16) 0 14px, transparent 14px 28px), linear-gradient(180deg,#F6C9CF,#EDB3BC)",
        html: `<span style="font:800 40px/1 var(--sans);letter-spacing:.06em;color:#2A0B14">${P.words[1]}</span>`, pad: "0 0 0 48px" },
      { x: 30, y: 1262, w: 470, h: 76, r: -3, seed: 37, from: "l",
        bg: "repeating-linear-gradient(90deg, rgba(184,137,74,.55) 0 2px, transparent 2px 12px), linear-gradient(180deg,#FBF0E2,#F1DFC9)",
        html: `<span style="font:700 26px/1 var(--mono);letter-spacing:.2em;color:#6E1A31">${P.words[2]}</span>`, pad: "0 0 0 58px" },
    ];
    const strips = specs.map((sp, i) => {
      const wrap = el("div", "abs", L.OV);
      wrap.style.cssText = `left:${sp.x}px;top:${sp.y}px;width:${sp.w}px;height:${sp.h}px;transform-origin:${sp.from === "l" ? "0" : "100%"} 50%;`;
      const sh = el("div", "abs", wrap);   // soft claret shadow under the tape
      sh.style.cssText = `inset:6px 10px;background:rgba(110,26,49,.5);filter:blur(10px);clip-path:none;`;
      const tape = el("div", "abs", wrap);
      tape.style.cssText = `inset:0;background:${sp.bg};clip-path:${torn(sp.seed, sp.w, sp.h)};display:flex;align-items:center;padding:${sp.pad};white-space:nowrap;overflow:hidden;opacity:.96;`;
      tape.innerHTML = `${fib("pkWtF" + i, 0.5)}<div style="position:relative">${sp.html}</div>
        <div class="sheen" style="position:absolute;top:0;bottom:0;left:0;width:180px;background:linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,.45), rgba(255,255,255,0));mix-blend-mode:screen"></div>
        <div style="position:absolute;left:0;right:0;top:0;height:3px;background:rgba(255,255,255,.35)"></div>`;
      return { wrap, sh, tape, sheen: tape.querySelector(".sheen"), sp };
    });
    return { strips };
  },
  frame(k, L, s) {
    const lt = k.lt;
    s.strips.forEach((st, i) => {
      const t0 = 0.02 + i * 0.14, sp = st.sp;
      const un = oQuart(clamp((lt - t0) / 0.24));                 // unroll
      const press = spring(lt - t0 - 0.1, 0.62, 18);               // press flat
      const lift = 1 - clamp(press);
      // peel-off exit, staggered
      const pe = iCubic(clamp((lt - (k.d - 0.3 + i * 0.04)) / 0.18));
      const dir = sp.from === "l" ? 1 : -1;
      const ins = sp.from === "l" ? `inset(0 ${((1 - un) * 100).toFixed(2)}% 0 0)` : `inset(0 0 0 ${((1 - un) * 100).toFixed(2)}%)`;
      st.wrap.style.clipPath = ins;
      const rot = sp.r + lift * 3 * dir - pe * 14 * dir;
      const sc = 1 + lift * 0.06 + pe * 0.04;
      const ty = -lift * 10 - pe * 120, tx = pe * -60 * dir;
      fx(st.wrap, clamp((lt - t0) / 0.04) * (1 - clamp((pe - 0.4) / 0.6)), pe * 4, `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`);
      st.sh.style.transform = `translate(${(4 + lift * 10 + pe * 20).toFixed(1)}px,${(8 + lift * 18 + pe * 40).toFixed(1)}px)`;
      st.sh.style.opacity = (0.55 - 0.2 * lift - 0.3 * pe).toFixed(3);
      // satin sheen passes once the tape is pressed
      const shp = ioCubic(clamp((lt - t0 - 0.2) / 0.5));
      st.sheen.style.transform = `translateX(${(-200 + shp * (sp.w + 260)).toFixed(1)}px) skewX(-20deg)`;
      st.sheen.style.opacity = (Math.sin(shp * Math.PI) * 0.9).toFixed(3);
    });
  },
});
