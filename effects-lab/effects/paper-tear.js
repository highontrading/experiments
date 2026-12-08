// Paper Tear: the shot rips across like a printed photo: the tear runs from left to right, white paper core and
// fibres show along the ragged edges, and the halves pull apart to reveal an ivory paper card underneath.
FX.def("paper-tear", {
  name: "Paper Tear", cat: "camera",
  desc: "The frame rips like a printed photograph: a ragged tear runs across it, showing the white paper core and loose fibres along the edges, and the two halves pull apart to reveal an ivory paper card with a printed line underneath.",
  use: "Endings, reveals and chapter breaks: tearing away to a title, a CTA or the next scene.",
  needs: [],
  params: { kicker: "VIBE FX — VOL. 03", line: "Made in code.", foot: "12 EFFECTS · ZERO STOCK" },
  pre: 0.0, post: 0.0,
  sfx: [["paper", 0.06, -13, -0.4], ["pv-whoosh", 0.36, -19], ["paper", 0.4, -12, 0.3], ["pv-thump", 0.5, -15], ["pv-chime", 0.86, -17], ["pv-pad", 0.8, -26]],
  setup(L) {
    const PR = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const lw = String(PR.line).split(" ");   // the last word of the line is set in italic
    const line = lw.length > 1 ? `${esc(lw.slice(0, -1).join(" "))} <i>${esc(lw[lw.length - 1])}</i>` : `<i>${esc(PR.line)}</i>`;
    // ---- the ivory card underneath
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const cv = el("canvas", "", card); cv.width = 1080; cv.height = 1920;
    { const g = cv.getContext("2d"), r = rng(314);
      let gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, "#E9E2D5"); gr.addColorStop(0.5, "#F2EDE3"); gr.addColorStop(1, "#E4DCCD");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920);
      for (let i = 0; i < 2200; i++) { const x = r() * 1080, y = r() * 1920, l = 3 + r() * 14, a = r() * Math.PI;
        g.strokeStyle = `rgba(${r() < 0.6 ? "110,92,70" : "255,255,255"},${0.04 + r() * 0.08})`; g.lineWidth = 0.6 + r() * 0.8;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (r() - 0.5) * 4, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      const im = g.getImageData(0, 0, 1080, 1920), d = im.data; for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 8; d[i] += n; d[i + 1] += n; d[i + 2] += n; } g.putImageData(im, 0, 0);
      gr = g.createRadialGradient(540, 960, 400, 540, 960, 1250); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(70,52,34,.28)");
      g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); }
    const txtb = el("div", "abs", card);
    txtb.style.cssText = "left:0;width:1080px;top:1096px;text-align:center;color:var(--ink);";
    txtb.innerHTML = `<div class="k" style="font:500 22px var(--mono);letter-spacing:.32em;color:rgba(10,10,11,.6)">${esc(PR.kicker)}</div>
      <div class="h" style="font:400 168px/1 var(--serif);letter-spacing:-.025em;margin-top:26px">${line}</div>
      <div class="u" style="width:220px;height:4px;border-radius:2px;background:var(--ember);margin:34px auto 0;transform-origin:0 50%"></div>
      <div class="f" style="font:500 22px var(--mono);letter-spacing:.32em;color:rgba(10,10,11,.6);margin-top:32px">${esc(PR.foot)}</div>`;
    // ---- the tear line (jagged, multi-octave)
    const R = rng(2718), N = 118, P = [];
    const coarse = [...Array(12)].map(() => (R() - 0.5) * 70), mid = [...Array(40)].map(() => (R() - 0.5) * 22);
    const vn = (arr, u) => { const f = u * (arr.length - 1), i = Math.floor(f), t = f - i, a = arr[i], b = arr[Math.min(arr.length - 1, i + 1)]; return a + (b - a) * (t * t * (3 - 2 * t)); };
    for (let i = 0; i <= N; i++) { const u = i / N, x = -40 + u * 1160;
      P.push([x, 930 + u * 120 + vn(coarse, u) + vn(mid, u) + (R() - 0.5) * 7]); }
    const b1 = P.map(() => 6 + R() * 12), b2 = P.map(() => R() * 4);
    const poly = (pts) => "polygon(" + pts.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",") + ")";
    const topPts = (off) => [[-80, -500], [1160, -500], ...P.slice().reverse().map(([x, y], j) => [x, y - off[N - j]])];
    const botPts = (off) => [...P.map(([x, y], j) => [x, y + off[j]]), [1160, 2500], [-80, 2500]];
    const zero = P.map(() => 0);
    const NS = "http://www.w3.org/2000/svg";
    const fibres = (dir, seed) => { const r = rng(seed); let d = "";
      P.forEach(([x, y], j) => { if (j % 2) return; const n = 1 + Math.floor(r() * 2); for (let q = 0; q < n; q++) {
        const xx = x + (r() - 0.5) * 10, l = 4 + r() * 13, a = (r() - 0.5) * 1.1;
        d += `M${xx.toFixed(1)} ${(y - dir * 2).toFixed(1)} q${(Math.sin(a) * l * 0.6).toFixed(1)} ${(dir * l * 0.5).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)} ${(dir * l).toFixed(1)} `; } });
      const s = document.createElementNS(NS, "svg"); s.setAttribute("width", 1080); s.setAttribute("height", 1920);
      s.style.cssText = "position:absolute;left:0;top:0;overflow:visible;";
      s.innerHTML = `<path d="${d}" fill="none" stroke="#F7F3EA" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`; return s; };
    const piece = (isTop) => { const w = el("div", "abs", L.OV);
      w.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
      const paper = el("div", "abs", w); paper.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,#FBF8F1,#EEE8DC);";
      paper.style.clipPath = poly(isTop ? topPts(zero) : botPts(zero));
      const img = el("div", "person", w);
      const fib = fibres(isTop ? 1 : -1, isTop ? 91 : 92); w.appendChild(fib);
      // the white core only shows where the tear has already run (front moves left -> right)
      const clipAt = (front) => { const off = (isTop ? b1 : b2).map((b, j) => b * clamp((front - P[j][0]) / 90) - 1.5);   // -1.5: overlap hides the paper edge before the tear
        return poly(isTop ? topPts(off) : botPts(off)); };
      return { w, img, fib, clipAt }; };
    const bot = piece(false), top = piece(true);
    return { card, txtb, k: txtb.querySelector(".k"), h: txtb.querySelector(".h"), u: txtb.querySelector(".u"), f: txtb.querySelector(".f"), top, bot, fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (!s.fit) {   // longer text shrinks to fit one line (measured once fonts are loaded); defaults are untouched
      s.fit = 1;
      const fit = (e, maxW, px) => { e.style.whiteSpace = "nowrap"; e.style.display = "inline-block"; const w = e.offsetWidth;
        e.style.whiteSpace = e.style.display = ""; if (w > maxW) e.style.fontSize = `${(px * maxW / w).toFixed(1)}px`; };
      fit(s.k, 920, 22); fit(s.h, 900, 168); fit(s.f, 920, 22);
    }
    L.frameEl(s.top.img); L.frameEl(s.bot.img);
    // phase 1 (0.06 - 0.42): the rip runs left -> right: the top half hinges up around the far-right end of the tear
    const p1 = ioCubic(clamp((lt - 0.06) / 0.36));
    // phase 2 (0.4 ->): halves tear free and pull apart on springs, then keep drifting
    const s2 = spring(lt - 0.4, 0.62, 9), drift = Math.max(0, lt - 0.8) * 26;
    // tear front runs across during phase 1
    const front = lerp(-60, 1200, p1);
    if (s.top.img.dataset.fr !== front.toFixed(0)) { s.top.img.style.clipPath = s.top.clipAt(front); s.bot.img.style.clipPath = s.bot.clipAt(front); s.top.img.dataset.fr = front.toFixed(0); }
    s.top.fib.style.clipPath = s.bot.fib.style.clipPath = `inset(-50px ${Math.max(0, 1080 - front).toFixed(1)}px -50px -50px)`;
    // the top half (with his face) barely lifts; the bottom half drops away like a torn-off page
    // (phase 1 keeps the halves registered: only the white core runs across; they part in phase 2)
    const topRot = -0.8 * s2, botRot = 3.0 * s2;
    const topY = -46 * s2 - drift * 0.25, botY = 640 * s2 + drift * 2;
    // compensate the hinge so the top-right corner never reveals the card
    const topX = -1040 * Math.sin(topRot * Math.PI / 180), botX = 12 * s2;
    const shake = lt > 0.04 && lt < 0.5 ? Math.sin(lt * 140) * 2.2 * (1 - clamp((lt - 0.04) / 0.46)) : 0;
    const SC = lt < 0.06 ? 1 : 1.006 + 0.024 * clamp(s2 * 3);
    s.top.w.style.transformOrigin = "1100px 1040px"; s.bot.w.style.transformOrigin = "1100px 1060px";
    s.top.w.style.transform = `translate(${topX.toFixed(2)}px,${(topY + shake).toFixed(2)}px) rotate(${topRot.toFixed(3)}deg) scale(${SC.toFixed(4)})`;
    s.bot.w.style.transform = `translate(${botX.toFixed(2)}px,${(botY - shake * 0.5).toFixed(2)}px) rotate(${botRot.toFixed(3)}deg) scale(${SC.toFixed(4)})`;
    const sh = clamp(s2 * 3);
    s.top.w.style.filter = sh > 0.01 ? `drop-shadow(0 ${(10 + 18 * s2).toFixed(1)}px ${(16 + 20 * s2).toFixed(1)}px rgba(0,0,0,${(0.55 * sh).toFixed(3)}))` : "none";
    s.bot.w.style.filter = sh > 0.01 ? `drop-shadow(0 ${(-8 - 14 * s2).toFixed(1)}px ${(16 + 20 * s2).toFixed(1)}px rgba(0,0,0,${(0.5 * sh).toFixed(3)}))` : "none";
    // before the halves part they stay registered (start exactly on the footage)
    if (lt < 0.4) { const tf = lt < 0.06 ? "none" : `translateY(${shake.toFixed(2)}px) scale(1.006)`; s.top.w.style.transform = tf; s.bot.w.style.transform = tf; }
    // card text: printed line rises in once there's room
    const tp = (t0) => oExpo(clamp((lt - t0) / 0.5));
    fx(s.k, clamp((lt - 0.5) / 0.2), 0, `translateY(${((1 - tp(0.5)) * 24).toFixed(1)}px)`);
    fx(s.h, clamp((lt - 0.56) / 0.2), (1 - tp(0.56)) * 8, `translateY(${((1 - tp(0.56)) * 40).toFixed(1)}px)`);
    s.u.style.transform = `scaleX(${ioCubic(clamp((lt - 0.86) / 0.3)).toFixed(4)})`;
    fx(s.f, clamp((lt - 0.7) / 0.2), 0, `translateY(${((1 - tp(0.7)) * 24).toFixed(1)}px)`);
    s.txtb.style.transform = `scale(${(1.04 - 0.04 * oCubic(clamp((lt - 0.45) / 1.2))).toFixed(4)})`;
  },
});
