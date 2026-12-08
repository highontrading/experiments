// Storyboard Deck: four storyboard cards (pencil-rendered frames of the shot, panel numbers, hand annotations)
// are dealt from a deck onto the frame, annotations draw themselves on, then the deck is swept away.
FX.def("storyboard-deck", {
  name: "Storyboard Deck", cat: "decor",
  desc: "Ivory storyboard cards, each a pencil-rendered frame of the shot with panel numbers and handwritten direction, are dealt across the screen like a deck while arrows and notes draw themselves on.",
  use: "Planning, process and 'how I shot this' content, or any recap that walks through beats.",
  needs: [],
  params: { notes: ["slow tilt", "hand to lens", "touch glasses", "look off →"], shots: ["WIDE · 24MM", "MED · 35MM", "CU · 85MM", "MED · 50MM"] },   // 4 cards: one note + one shot label each
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.02, -16, -0.3], ["paper", 0.11, -17, 0.3], ["paper", 0.2, -17, -0.2], ["paper", 0.29, -17, 0.2], ["pv-tick", 0.48, -22], ["pv-swipe", 0.98, -17]],
  setup(L) {
    const dim = el("div", "abs", L.OV); dim.style.cssText = "inset:0;background:radial-gradient(80% 60% at 50% 55%, rgba(10,10,11,.55), rgba(10,10,11,.88));";
    const PR = this.params;
    const P = [
      { f: 28, x: 292, y: 706, r: -4.5, n: "01", note: "slow tilt", sh: "WIDE · 24MM", arrow: "M118 66 Q 180 14 246 60", ar2: "M226 50 L247 61 L234 80" },
      { f: 140, x: 782, y: 744, r: 3.2, n: "02", note: "hand to lens", sh: "MED · 35MM", arrow: "M170 175 Q 120 190 84 238", ar2: "M82 214 L83 240 L106 232" },
      { f: 214, x: 300, y: 1242, r: 2.4, n: "03", note: "touch glasses", sh: "CU · 85MM", circle: true },
      { f: 300, x: 776, y: 1280, r: -3.4, n: "04", note: "look off →", sh: "MED · 50MM", arrow: "M196 112 Q 250 100 318 112", ar2: "M300 98 L319 112 L300 126" },
    ];
    P.forEach((p, i) => { p.note = String(PR.notes[i] ?? ""); p.sh = String(PR.shots[i] ?? ""); });
    const CW = 392, CH = 500, IW = 352, IH = 380;
    const cards = P.map((p, i) => {
      const c = el("div", "abs", L.OV);
      c.style.cssText = `left:${-CW / 2}px;top:${-CH / 2}px;width:${CW}px;height:${CH}px;background:linear-gradient(170deg,#F3EEE4,#E4DCCB);border-radius:8px;box-shadow:0 30px 70px rgba(0,0,0,.6),0 8px 20px rgba(0,0,0,.35);`;
      const im = el("div", "abs", c); im.style.cssText = `left:20px;top:20px;width:${IW}px;height:${IH}px;overflow:hidden;background:#EAE4D8;border:2px solid #1C1A18;`;
      // set sketch: floor line + thirds guides, drawn like pencil
      im.insertAdjacentHTML("beforeend", `<svg width="${IW}" height="${IH}" style="position:absolute;left:0;top:0">
        <path d="M0 ${IH * 0.86} L${IW} ${IH * 0.84}" stroke="rgba(28,26,24,.55)" stroke-width="2" fill="none"/>
        <path d="M${IW / 3} 0 V${IH} M${IW * 2 / 3} 0 V${IH} M0 ${IH / 3} H${IW} M0 ${IH * 2 / 3} H${IW}" stroke="rgba(28,26,24,.12)" stroke-width="1.5" stroke-dasharray="6 8" fill="none"/>
        <path d="M0 ${IH * 0.86} L${IW * 0.3} ${IH} M${IW} ${IH * 0.84} L${IW * 0.72} ${IH}" stroke="rgba(28,26,24,.3)" stroke-width="1.5" fill="none"/></svg>`);
      const ph = el("div", "person", im); ph.style.cssText = "position:absolute;filter:grayscale(1) contrast(1.35) brightness(1.08) drop-shadow(0 0 1.2px rgba(28,26,24,.9));mix-blend-mode:multiply;opacity:.92;";
      const hat = el("div", "abs", im);
      hat.style.cssText = "inset:0;background:repeating-linear-gradient(-45deg, rgba(28,26,24,.07) 0 1px, transparent 1px 5px);mix-blend-mode:multiply;";
      const svg = `<svg class="ann" width="${IW}" height="${IH}" viewBox="0 0 ${IW} ${IH}" style="position:absolute;left:0;top:0;overflow:visible">` +
        (p.arrow ? `<path d="${p.arrow}" fill="none" stroke="#1C1A18" stroke-width="3.2" stroke-linecap="round" /><path d="${p.ar2}" fill="none" stroke="#1C1A18" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />` : "") +
        (p.circle ? `<ellipse cx="176" cy="126" rx="88" ry="38" fill="none" stroke="#FF5A1F" stroke-width="4" stroke-linecap="round" transform="rotate(-6 178 118)"/>` : "") + `</svg>`;
      im.insertAdjacentHTML("beforeend", svg);
      const num = el("div", "abs", c); num.style.cssText = "left:22px;top:410px;font:400 64px/1 var(--serif);color:#1C1A18;letter-spacing:-.02em;";
      num.textContent = p.n;
      const shot = el("div", "abs", c); shot.style.cssText = "right:22px;top:418px;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(28,26,24,.6);";
      shot.textContent = p.sh;
      const note = el("div", "abs", c); note.style.cssText = "right:14px;padding:0 8px 4px 4px;top:444px;font:400 38px/1 Hand;color:#1C1A18;white-space:nowrap;clip-path:inset(0 100% 0 0);";
      note.textContent = p.note;
      const paths = [...im.querySelectorAll("svg.ann path, svg.ann ellipse")];
      return { c, ph, paths, note, shot, p };
    });
    // long notes / shot labels shrink to stay clear of the panel number (measured on the first frame, once the
    // web fonts are loaded; the default copy is untouched)
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d");
      const mw = (t, f) => { g.font = f; return g.measureText(t).width; };
      cards.forEach(C => {
        const wn = mw(C.p.note, '400 38px "Hand"'); if (wn > 250) { const fs = 38 * 250 / wn;
          C.note.style.fontSize = fs.toFixed(1) + "px"; C.note.style.top = (444 + (38 - fs) * 0.7).toFixed(1) + "px"; }
        const ws = mw(C.p.sh, '500 20px "Mono"') + 2.8 * C.p.sh.length; if (ws > 250) C.shot.style.fontSize = (20 * 250 / ws).toFixed(1) + "px";
      });
    };
    // deal order: back cards first so later cards land on top
    return { fit, dim, cards };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt;
    const ea = k.env(0.18, 0.2);
    s.dim.style.opacity = ea.toFixed(3);
    s.cards.forEach((C, i) => {
      const p = C.p, t0 = 0.02 + i * 0.09;
      const sp = spring(lt - t0, 0.68, 13);
      // exit: swept off to the left in a cascade
      const ex = iCubic(clamp((lt - (k.d - 0.24) - (3 - i) * 0.03) / 0.18));
      const sx = 540, sy = 2250;           // the deck sits below the frame
      const x = lerp(sx, p.x, sp) - ex * 1100, y = lerp(sy, p.y, sp) - ex * 120;
      const r = lerp(24 - i * 6, p.r, sp) - ex * 14;
      vis(C.c, lt >= t0 - 0.001 && ex < 1);
      C.c.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${(0.92 + 0.08 * Math.min(sp, 1.04)).toFixed(4)})`;
      C.c.style.filter = sp < 0.5 ? `blur(${((0.5 - sp) * 8).toFixed(2)}px)` : "none";
      L.person(C.ph, p.f);
      C.ph.style.left = "-84px"; C.ph.style.top = "-118px"; C.ph.style.width = "520px"; C.ph.style.height = "924px";
      // annotations draw on after the card lands
      const dp = ioCubic(clamp((lt - t0 - 0.28) / 0.26));
      C.paths.forEach((pa, j) => { const len = pa.getTotalLength ? pa.getTotalLength() + 2 : 600;
        pa.setAttribute("stroke-dasharray", `${len} ${len}`); pa.setAttribute("stroke-dashoffset", ((1 - clamp(dp * 1.4 - j * 0.4)) * len).toFixed(2)); });
      C.note.style.clipPath = `inset(0 ${(100 - 100 * ioCubic(clamp((lt - t0 - 0.34) / 0.25))).toFixed(1)}% 0 0)`;
    });
  },
});
