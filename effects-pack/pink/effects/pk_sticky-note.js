// Sticky Note: a pale-pink sticky note slaps onto the wall beside him, writes itself in handwriting, then peels off with a real corner curl.
FX.def("pk_sticky-note", {
  name: "Sticky Note", cat: "text",
  desc: "A pale-blush sticky note slaps onto the wall beside him with a squash and a claret shadow, a handwritten 'note to self' writes itself with an ember underline, then the corner curls up and the note peels away.",
  use: "Reminders, tips and asides: a quick handwritten thought that should feel personal and offhand.",
  needs: ["cut"],
  params: { line1: "note to self:", line2: "stay", line3: "iconic." },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -22], ["paper", 0.1, -12, 0.5], ["pv-thump", 0.11, -18, 0.5], ["pv-typing", 0.26, -26, 0.5], ["pv-tick", 0.66, -20, 0.5], ["paper", 0.92, -16, 0.5], ["pv-swipe", 1.04, -22, 0.6]],
  setup(L) {
    const W = 290, H = 296;
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = `left:772px;top:470px;width:${W}px;height:${H}px;transform-origin:50% 8%;`;
    const sh = el("div", "abs", wrap);
    sh.style.cssText = "left:10px;right:6px;top:16px;bottom:-6px;background:rgba(110,26,49,.42);border-radius:2px 2px 18px 4px;";
    const note = el("div", "abs", wrap);
    note.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;background:linear-gradient(176deg,#FDE9EC 0%,#FBDDE2 62%,#F6CDD4 100%);
      box-shadow:inset 0 0 0 1px rgba(201,112,127,.12);overflow:hidden;`;
    note.innerHTML = `<div style="position:absolute;left:0;right:0;top:0;height:50px;background:linear-gradient(180deg,rgba(214,128,146,.22),rgba(214,128,146,.06))"></div>
      <svg width="${W}" height="${H}" style="position:absolute;inset:0;opacity:.35;mix-blend-mode:multiply"><filter id="sn-f"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .75 0 0 0 0 .45 0 0 0 0 .5 0 0 0 .25 0"/></filter><rect width="100%" height="100%" filter="url(#sn-f)"/></svg>
      <div class="l1" style="position:absolute;left:30px;top:58px;font:400 42px/1 Hand;color:rgba(110,26,49,.66);white-space:nowrap">note to self:</div>
      <div class="l2" style="position:absolute;left:32px;top:106px;font:400 82px/1 Hand;color:#4A1020;white-space:nowrap">stay</div>
      <div class="l3" style="position:absolute;left:48px;top:178px;font:400 92px/1 Hand;color:#6E1A31;white-space:nowrap">iconic.</div>
      <svg class="ul" width="${W}" height="${H}" style="position:absolute;inset:0;overflow:visible"><path d="M48 270 C 96 258, 172 260, 250 252 C 220 262, 168 270, 132 274" fill="none" stroke="#FF5A1F" stroke-width="5" stroke-linecap="round" stroke-dasharray="320" stroke-dashoffset="320"/></svg>
      <svg class="fsh" width="${W}" height="${H}" style="position:absolute;inset:0"><defs><linearGradient id="sn-fs" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6E1A31" stop-opacity="0"/><stop offset="1" stop-color="#6E1A31" stop-opacity=".28"/></linearGradient></defs><polygon fill="url(#sn-fs)"/></svg>`;
    const flap = el("div", "abs", wrap);
    flap.style.cssText = `left:0;top:0;width:${W}px;height:${H}px;overflow:visible;`;
    flap.innerHTML = `<svg width="${W}" height="${H}" style="position:absolute;inset:0;overflow:visible">
      <defs><linearGradient id="sn-bk" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#F9DDE2"/><stop offset=".6" stop-color="#EDBEC7"/><stop offset="1" stop-color="#E3AAB5"/></linearGradient>
      <filter id="sn-bl"><feGaussianBlur stdDeviation="6"/></filter></defs>
      <polygon class="fs" fill="rgba(110,26,49,.35)" filter="url(#sn-bl)"/><polygon class="fb" fill="url(#sn-bk)"/></svg>`;
    const q = (c, e = note) => e.querySelector(c);
    return { W, H, wrap, sh, note, l1: q(".l1"), l2: q(".l2"), l3: q(".l3"), ul: q(".ul path"), fsh: q(".fsh polygon"), fshG: q("#sn-fs"),
      fb: flap.querySelector(".fb"), fs: flap.querySelector(".fs"), bk: flap.querySelector("#sn-bk") };
  },
  frame(k, L, s) {
    const lt = k.lt, W = s.W, H = s.H;
    L.cut(true);
    // slap: falls in from the lens, lands with a squash
    const a = lt, land = 0.11;
    const fall = clamp(a / land), inAir = 1 - iCubic(fall);
    const sq = a > land ? Math.exp(-16 * (a - land)) * Math.sin((a - land) * 34) * 0.05 : 0;
    // peel: the corner curls, then the note is pulled off its adhesive edge and flies away
    const pe = clamp((lt - 0.82) / 0.2), off = clamp((lt - 0.98) / (k.d + 0.08 - 0.98)), of = iCubic(off);
    const sc = 1 + 0.45 * inAir;
    const rot = 4 + 10 * inAir + of * 18;
    s.wrap.style.transform = `perspective(1100px) translate(${(of * 220).toFixed(1)}px,${(of * -260).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) rotateX(${(oCubic(off) * -58).toFixed(2)}deg) scale(${(sc * (1 + sq)).toFixed(4)}, ${(sc * (1 - sq)).toFixed(4)})`;
    s.wrap.style.opacity = (Math.min(clamp(a / 0.05), 1 - clamp((off - 0.45) / 0.55))).toFixed(3);
    s.wrap.style.filter = inAir * 6 + of * 4 > 0.05 ? `blur(${(inAir * 6 + of * 4).toFixed(2)}px)` : "none";
    // shadow: wide and soft in the air, tight on the wall; grows as it peels
    const lift = Math.max(inAir, pe * 0.35 + off);
    s.sh.style.transform = `translate(${(4 + 26 * lift).toFixed(1)}px,${(4 + 40 * lift).toFixed(1)}px)`;
    s.sh.style.filter = `blur(${(10 + 26 * lift).toFixed(1)}px)`;
    s.sh.style.opacity = (0.8 - 0.35 * lift).toFixed(3);
    // handwriting writes on, line by line
    const wr = (e, t0, d) => { const p = ioSine(clamp((lt - t0) / d)); e.style.clipPath = `inset(-20px ${((1 - p) * 100).toFixed(2)}% -20px -10px)`; };
    wr(s.l1, 0.18, 0.16); wr(s.l2, 0.32, 0.14); wr(s.l3, 0.44, 0.2);
    s.ul.setAttribute("stroke-dashoffset", (320 * (1 - oCubic(clamp((lt - 0.64) / 0.16)))).toFixed(1));
    // corner curl: fold line at distance d from the bottom-right corner
    const d = 26 + 110 * ioCubic(pe) + 40 * oCubic(off);
    s.note.style.clipPath = `polygon(0 0, ${W}px 0, ${W}px ${H - d}px, ${W - d}px ${H}px, 0 ${H}px)`;
    s.sh.style.clipPath = `polygon(-40px -40px, ${W + 40}px -40px, ${W + 40}px ${H - d}px, ${W - d}px ${H + 40}px, -40px ${H + 40}px)`;
    const tip = [W - d, H - d];
    s.fb.setAttribute("points", `${W - d},${H} ${W},${H - d} ${tip[0]},${tip[1]}`);
    s.fs.setAttribute("points", `${W - d + 6},${H + 8} ${W + 8},${H - d + 6} ${tip[0] + 14},${tip[1] + 18}`);
    const mx = W - d / 2, my = H - d / 2;
    s.bk.setAttribute("x1", mx); s.bk.setAttribute("y1", my); s.bk.setAttribute("x2", tip[0]); s.bk.setAttribute("y2", tip[1]);
    // shade on the face of the note just inside the fold
    const sw = 26 + d * 0.18;
    s.fsh.setAttribute("points", `${W - d - sw},${H} ${W},${H - d - sw} ${W},${H - d} ${W - d},${H}`);
    s.fshG.setAttribute("x1", W - (d + sw) / 2 - sw / 2); s.fshG.setAttribute("y1", H - (d + sw) / 2 - sw / 2);
    s.fshG.setAttribute("x2", mx - 0.01); s.fshG.setAttribute("y2", my - 0.01);
  },
});
