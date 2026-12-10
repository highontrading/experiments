// Grease Pencil: a director's markup scribbled live over the shot: an ember ring around the head, an arrow
// from a handwritten "this", and a double-underlined note on the floor. Waxy, slightly rough strokes.
FX.def("grease-pencil", {
  name: "Grease Pencil", cat: "decor",
  desc: "A director's grease-pencil markup scribbles itself over the shot: a loose ember ring around the head, a curling arrow from a handwritten 'this', and a double-underlined note, all with waxy, rough-edged strokes that track the speaker.",
  use: "Breakdowns, 'look at this' callouts and behind-the-scenes beats: whenever the edit should feel annotated by hand.",
  needs: ["head"],
  params: { word: "this", note: "fit check" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.04, -19, 0], ["pv-swipe", 0.27, -21, 0.4], ["pv-tick2", 0.47, -21, 0.4], ["pv-swipe", 0.56, -21, -0.4], ["pv-tick", 0.74, -22, -0.4], ["pv-reverse", 0.98, -22]],
  setup(L) {
    const root = el("div", "abs", L.IF); root.style.cssText = "inset:0;";
    const ink = "#F2EDE3", em = "#FF5A1F";
    root.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0;overflow:visible">
      <defs>
        <filter id="gp-wax" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="d"/>
          <feComponentTransfer in="n" result="g"><feFuncA type="linear" slope="1.6" intercept="-.15"/></feComponentTransfer>
          <feComposite in="d" in2="g" operator="in" result="t"/>
          <feMerge><feMergeNode in="d"/><feMergeNode in="t"/></feMerge>
        </filter>
        <filter id="gp-sh" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#000" flood-opacity=".45"/></filter>
      </defs>
      <g class="trk" filter="url(#gp-sh)"><g filter="url(#gp-wax)" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path class="s0" transform="translate(0 20) translate(538 470) scale(.92) translate(-538 -470)" pathLength="1" stroke="${em}" stroke-width="9" d="M 600 318 C 700 330, 712 470, 664 560 C 620 640, 462 650, 400 576 C 340 500, 360 352, 470 316 C 560 288, 640 300, 676 352"/>
        <path class="s1" transform="translate(0 20) translate(538 470) scale(.92) translate(-538 -470)" pathLength="1" stroke="${em}" stroke-width="4" opacity=".55" d="M 606 324 C 702 340, 716 476, 668 556 C 626 632, 468 642, 408 572 C 350 498, 368 358, 474 322"/>
        <path class="s2" pathLength="1" stroke="${ink}" stroke-width="7" d="M 884 690 C 884 610, 820 550, 712 520"/>
        <path class="s3" pathLength="1" stroke="${ink}" stroke-width="7" d="M 748 500 L 708 518 L 736 552"/>
        <path class="s4" pathLength="1" stroke="${ink}" stroke-width="7" d="M 84 1500 C 200 1492, 330 1486, 430 1494"/>
        <path class="s5" pathLength="1" stroke="${ink}" stroke-width="5" d="M 104 1526 C 210 1518, 320 1516, 404 1522"/>
        <path class="s6" pathLength="1" stroke="${ink}" stroke-width="6" d="M 448 1436 L 470 1462 L 512 1404"/>
      </g></g></svg>`;
    const word = el("div", "abs", root);
    word.style.cssText = "left:822px;top:700px;font:400 108px Hand;color:#F2EDE3;line-height:1;white-space:nowrap;filter:url(#gp-wax) drop-shadow(0 6px 10px rgba(0,0,0,.45));transform-origin:0 50%;";
    const wordT = String(this.params.word), noteT = String(this.params.note);
    word.textContent = wordT;
    const note = el("div", "abs", root);
    note.style.cssText = "left:84px;top:1388px;font:400 96px Hand;color:#F2EDE3;line-height:1;white-space:nowrap;filter:url(#gp-wax) drop-shadow(0 6px 10px rgba(0,0,0,.45));";
    note.textContent = noteT;
    const P = [...Array(7)].map((_, i) => root.querySelector(".s" + i));
    P.forEach(p => p.setAttribute("stroke-dasharray", "1 1"));
    // longer texts (layout untouched for texts no wider than the defaults; measured in frame() as fonts load after setup()):
    // the word may move left a little, then shrinks; the note's double underline and check stretch with it, shrinking past 780 px
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (font, t) => { cx2.font = font; return cx2.measureText(t).width; };
    const fitAll = () => {
      const ww = tw("400 108px Hand", wordT), wwD = Math.max(178, tw("400 108px Hand", "this"));   // keeps clear of the right edge as it tracks the head
      if (ww > wwD) { const sh = Math.min(50, ww - wwD), f = Math.min(1, (wwD + 50) / ww);
        word.style.left = (822 - sh).toFixed(1) + "px"; word.style.fontSize = (108 * f).toFixed(2) + "px"; }
      const nw = tw("400 96px Hand", noteT), nwD = tw("400 96px Hand", "fit check");
      if (nw > nwD) { const f = Math.min(1, Math.max(780, nwD) / nw), w = nw * f;
        note.style.fontSize = (96 * f).toFixed(2) + "px";
        const kx = w / nwD;
        P[4].setAttribute("transform", `translate(84 0) scale(${kx.toFixed(4)} 1) translate(-84 0)`);
        P[5].setAttribute("transform", `translate(84 0) scale(${kx.toFixed(4)} 1) translate(-84 0)`);
        P[6].setAttribute("transform", `translate(${(w - nwD).toFixed(1)} 0)`); }
    };
    return { root, trk: root.querySelector(".trk"), word, note, P, fitAll };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt, [hx, ht] = k.head;
    // the markup tracks the head (drawn for the frame-0 position)
    const dx = hx - 538, dy = ht - 356;
    s.trk.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`);
    // each stroke: [start, duration]; hand-drawn pace: fast in the middle, eased at the ends
    const plan = [[0.03, 0.26], [0.2, 0.16], [0.28, 0.17], [0.44, 0.07], [0.6, 0.14], [0.7, 0.11], [0.76, 0.08]];
    const er = clamp((k.t - (k.t1 - 0.17)) / 0.17);             // exit: everything un-draws together
    const erE = ioCubic(er);
    s.P.forEach((p, i) => {
      const [a, d] = plan[i];
      const v = ioSine(clamp((lt - a) / d)) * (1 - erE);
      p.setAttribute("stroke-dashoffset", (1 - v).toFixed(4));
      p.style.visibility = v > 0.001 ? "visible" : "hidden";
    });
    // handwritten words: left-to-right wipe like a pen moving
    const w = ioSine(clamp((lt - 0.4) / 0.2)) * (1 - erE);
    s.word.style.clipPath = `inset(-20% ${(100 - w * 100).toFixed(2)}% -30% -5%)`;
    s.word.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) rotate(-4deg)`;
    vis(s.word, w > 0.001);
    const n = ioSine(clamp((lt - 0.48) / 0.18)) * (1 - erE);
    s.note.style.clipPath = `inset(-20% ${(100 - n * 100).toFixed(2)}% -30% -5%)`;
    s.note.style.transform = "rotate(-2deg)";
    vis(s.note, n > 0.001);
    s.root.style.opacity = (1 - clamp((er - 0.5) / 0.5)).toFixed(3);
  },
});
