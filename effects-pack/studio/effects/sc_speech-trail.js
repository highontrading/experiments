// Speech Trail: words leave his mouth one by one and glide along a soft curved path into the empty backdrop,
// settling as a curved sentence (a copper pulse at the lips marks each word), then drift on and fade.
FX.def("sc_speech-trail", {
  name: "Speech Trail", cat: "text",
  desc: "Words leave his lips one at a time, growing as they glide along a soft dotted curve into the empty backdrop and settle into a curved serif sentence ending at a copper point, then drift on and dissolve.",
  use: "Quotes, key lines and mantras: when what he says should visibly travel out into the frame.",
  needs: ["head"],
  params: { words: ["Say", "what", "you", "mean."], em: 3 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, -0.2], ["pv-pop3", 0.04, -21, -0.2], ["pv-pop3", 0.16, -21, -0.3], ["pv-pop3", 0.28, -21, -0.4], ["pv-pop2", 0.4, -19, -0.5], ["pv-shimmer", 0.6, -24, -0.4], ["pv-swipe", 0.98, -22, -0.5]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const path = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    path.setAttribute("width", "1080"); path.setAttribute("height", "1920"); path.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    path.innerHTML = `<path class="p" fill="none" stroke="rgba(18,24,32,.32)" stroke-width="2" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    wrap.appendChild(path);
    const words = P.words.map((w, i) => {
      const s = el("div", "serif abs", wrap);
      s.style.cssText = `left:0;top:0;font-size:78px;line-height:1;white-space:nowrap;color:${i === P.em ? "var(--walnut)" : "var(--ink)"};transform-origin:0 0;letter-spacing:-.01em;` +
        "text-shadow:0 1px 0 rgba(255,255,255,.35)";
      s.innerHTML = i === P.em ? `<i>${w}</i>` : w;
      return s;
    });
    const dot = el("div", "abs", wrap);
    dot.style.cssText = "left:0;top:0;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--copper)";
    const ring = el("div", "abs", wrap);
    ring.style.cssText = "left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:2px solid var(--copper)";
    return { wrap, pth: path.querySelector(".p"), words, dot, ring };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, d = k.d;
    const [cx, top, hw, chin] = k.head;
    // mouth: a little left of centre (he looks screen-left), ~20 % above the chin
    const mx = cx - hw * 0.42, my = chin - (chin - top) * 0.2;
    const P0 = [mx - 22, my + 10], P1 = [mx - 140, my + 132], P2 = [210, my + 128], P3 = [84, my - 64];
    const bz = (u) => { const a = 1 - u; return [a * a * a * P0[0] + 3 * a * a * u * P1[0] + 3 * a * u * u * P2[0] + u * u * u * P3[0],
      a * a * a * P0[1] + 3 * a * a * u * P1[1] + 3 * a * u * u * P2[1] + u * u * u * P3[1]]; };
    // arc-length table
    const N = 80, pts = [], cum = [0];
    for (let i = 0; i <= N; i++) pts.push(bz(i / N));
    for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const LEN = cum[N];
    const at = (sl) => { sl = clamp(sl, 0, LEN); let i = 1; while (i < N && cum[i] < sl) i++;
      const f = (sl - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); const a = pts[i - 1], b = pts[i];
      return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    s.pth.setAttribute("d", `M${P0[0]},${P0[1]} C${P1[0]},${P1[1]} ${P2[0]},${P2[1]} ${P3[0]},${P3[1]}`);
    const draw = oCubic(clamp(lt / 0.5)), fade = iCubic(clamp((lt - (d - 0.2)) / 0.18));
    s.pth.style.strokeDasharray = `2 9`;
    s.pth.style.opacity = (0.9 * draw * (1 - fade)).toFixed(3);
    // final slots: word centres along the arc, first word farthest out; read left -> right toward his mouth
    const ws = s.words.map(w => w.offsetWidth || 120), gap = 26;
    const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    const sc = Math.min(1, (LEN - 60) / total);
    let acc = LEN - 20;
    const slot = ws.map(w => { const c = acc - w * sc / 2; acc -= (w + gap) * sc; return c; });
    s.words.forEach((w, i) => {
      const t0 = 0.03 + i * 0.12, p = clamp((lt - t0) / 0.44);
      const e = oQuint(p);
      const sl = lerp(10, slot[i], e) + fade * 50;
      const [x, y, ang0] = at(sl);
      const ang = ang0 + Math.PI;
      const grow = lerp(0.3, 1, oCubic(p)) * sc;
      const op = clamp(p * 4) * (1 - fade);
      w.style.transformOrigin = "0 0";
      w.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(ang * 180 / Math.PI).toFixed(2)}deg) scale(${grow.toFixed(4)}) translate(${(-ws[i] / 2).toFixed(1)}px,-66px)`;
      fx(w, op, (1 - e) * 4 + fade * 6);
      w.style.display = p > 0 ? "block" : "none";
    });
    // copper terminus dot at the far end of the path
    const [ex, ey] = at(LEN);
    const dp = spring(lt - 0.12, 0.5, 18);
    s.dot.style.transform = `translate(${ex.toFixed(1)}px,${ey.toFixed(1)}px) scale(${(dp * (1 - fade)).toFixed(3)})`;
    s.dot.style.opacity = "1";
    s.ring.style.transform = `translate(${ex.toFixed(1)}px,${ey.toFixed(1)}px) scale(${(0.3 + 0.9 * oCubic(clamp((lt - 0.12) / 0.5))).toFixed(3)})`;
    s.ring.style.opacity = ((1 - clamp((lt - 0.12) / 0.5)) * clamp((lt - 0.12) / 0.05) * 0.7).toFixed(3);
  },
});
