// Flip Book: the shot shrinks onto the top page of a little printed flip book; a thumb riffles the pages so he animates through his own frames, then the last page fills the screen again.
(() => {
  const ID = "rd_flip-book";
  const BX = 130, BY = 250, M = 18, IW = 784, IH = 1384, PB = 56, PW = IW + 2 * M, PH = IH + M + PB;
  const S0 = 1920 / IH;            // scale at which the page image fills the screen
  const N = 14, T0F = 0.3, STEP = 0.058, DUR = 0.22;
  const frameOf = (i) => 140 + (i - 1) * 6;   // pages 1..N-1 print a run of his head turn

  FX.def(ID, {
    name: "Flip Book", cat: "frame",
    desc: "The shot shrinks onto the top page of a small printed flip book on a lacquer desk, a thumb riffles the pages and he animates through his own frames page by page, then the final page grows back into the live shot.",
    use: "Recaps, 'how it started' moments, motion studies and playful transitions between two parts of a video.",
    needs: [],
    params: { pages: N },
    pre: 0.0, post: 0.0,
    sfx: [["pv-whoosh", 0.0, -18], ["paper", 0.3, -17], ["pv-tick2", 0.36, -23], ["pv-tick2", 0.48, -23], ["paper", 0.62, -19], ["pv-tick2", 0.74, -23],
      ["pv-tick2", 0.86, -23], ["paper", 0.96, -20], ["pv-tick2", 1.1, -24], ["pv-whip", 1.26, -19]],
    setup(L) {
      const desk = el("div", "abs", L.OV);
      desk.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(80% 60% at 50% 48%,#4A0A14 0%,#2A060B 55%,#14030" + "6 100%);";
      const book = el("div", "abs", L.OV);
      book.style.cssText = `left:${BX}px;top:${BY}px;width:${PW}px;height:${PH}px;transform-origin:0 0;perspective:2200px;`;
      // shadow + the thickness of the stacked pages (edges peeking out right and bottom)
      const sh = el("div", "abs", book);
      sh.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;background:rgba(10,0,2,.7);filter:blur(34px);transform:translate(26px,40px);`;
      for (let j = 7; j >= 1; j--) { const e = el("div", "abs", book);
        e.style.cssText = `left:${j * 2.2}px;top:${j * 3}px;width:${PW}px;height:${PH}px;border-radius:2px 6px 6px 2px;background:${j % 2 ? "#D9D2C5" : "#EAE4D8"};box-shadow:0 0 0 .5px rgba(11,7,8,.25);`; }
      const mkPage = (num, z) => {
        const p = el("div", "abs", book);
        p.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;transform-origin:0 50%;transform-style:preserve-3d;z-index:${z};`;
        const front = el("div", "abs", p);
        front.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;border-radius:2px 6px 6px 2px;background:linear-gradient(90deg,#E4DDD0 0,#F4EFE6 3%,#F2EDE3 100%);backface-visibility:hidden;overflow:hidden;`;
        const img = el("div", "abs", front);
        img.style.cssText = `left:${M}px;top:${M}px;width:${IW}px;height:${IH}px;background-size:100% 100%;`;
        const no = el("div", "abs", front);
        no.style.cssText = `right:${M + 4}px;bottom:16px;font:500 20px/1 var(--mono);letter-spacing:.2em;color:rgba(11,7,8,.62);`;
        no.textContent = String(num).padStart(3, "0");
        const mark = el("div", "abs", front);
        mark.style.cssText = `left:${M + 2}px;bottom:16px;font:italic 400 26px/1 var(--serif);color:rgba(11,7,8,.7);`;
        mark.innerHTML = num === 1 ? `Flip <i>book</i>` : "";
        const shade = el("div", "abs", front);
        shade.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;background:linear-gradient(90deg,rgba(20,0,4,.0),rgba(20,0,4,.55));opacity:0;`;
        const back = el("div", "abs", p);
        back.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;border-radius:6px 2px 2px 6px;background:linear-gradient(270deg,#D8D0C2,#EDE7DC);backface-visibility:hidden;transform:rotateY(180deg);`;
        return { p, front, img, shade, back };
      };
      // base page (last, live frame) + N pages on top (page 0 = live frame at the start)
      const base = mkPage(N + 1, 1);
      const pages = []; for (let i = 0; i < N; i++) pages.push(mkPage(i + 1, 100 - i));
      // binding strip at the spine
      const spine = el("div", "abs", book);
      spine.style.cssText = `left:-6px;top:-4px;width:16px;height:${PH + 26}px;border-radius:4px;background:linear-gradient(90deg,#1A0407,#3A0A12 60%,#120205);z-index:200;box-shadow:2px 0 6px rgba(10,0,2,.5);`;
      return { desk, book, base, pages, spine };
    },
    frame(k, L, s) {
      L.hud("min");
      // zoom: full screen -> book at rest -> full screen again
      const zin = oExpo(clamp(k.lt / 0.3)), zout = ioCubic(clamp((k.lt - (k.d - 0.3)) / 0.29));
      const S = lerp(S0, 1, zin * (1 - zout));
      const cx = M + IW / 2, cy = M + IH / 2;
      const tx = 540 - BX - S * cx, ty = 960 - BY - S * cy;
      s.book.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${S.toFixed(5)})`;
      const da = clamp((1 - S / S0) / (1 - 1 / S0) * 1.4);
      fx(s.desk, da);
      // live frame on the first page and on the last (base) page, so the move in and out is seamless
      L.frameEl(s.pages[0].img);
      L.frameEl(s.base.img);
      for (let i = 1; i < N; i++) L.frameEl(s.pages[i].img, frameOf(i));
      // riffle: each page flips about the spine; a page is gone once it is past edge-on
      s.pages.forEach((P, i) => {
        const u = clamp((k.lt - T0F - i * STEP) / DUR), e = ioCubic(u);
        // the page lifts off the stack and whips away just past edge-on (no page-backs piling up beside the spine)
        const ang = -104 * e;
        P.p.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
        P.p.style.display = u >= 1 ? "none" : "block";
        P.p.style.opacity = (1 - clamp((e - 0.78) / 0.22)).toFixed(3);
        P.shade.style.opacity = (Math.sin(Math.min(1, e * 1.15) * Math.PI / 2) * 0.85).toFixed(3);
      });
      // page edges/spine hidden at full-screen scale (they are offscreen anyway)
      // nothing persists: at t1 the base page is the live frame at full screen
    },
  });
})();
