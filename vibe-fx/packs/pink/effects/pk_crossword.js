// Crossword: a newsprint crossword card rises, the clue lands, an ember cursor fills BLUSH across letter by letter, the row flips to claret: solved.
FX.def("pk_crossword", {
  name: "Crossword", cat: "text",
  desc: "A cream newsprint crossword springs up over his legs, a wine clue tab slides in, an ember cursor hops across the row filling B-L-U-S-H letter by letter, and the solved row flips cell by cell into claret with cream letters.",
  use: "Puzzles, reveals and 'guess the word' hooks: when the answer should land one letter at a time.",
  needs: [],
  params: { word: "BLUSH", clue: "a warm, shy pink", num: "7 ACROSS" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["paper", 0.04, -20], ["pv-tick", 0.3, -20, -0.4], ["pv-tick2", 0.39, -20, -0.2], ["pv-tick", 0.48, -20, 0], ["pv-tick2", 0.57, -20, 0.2], ["pv-tick", 0.66, -20, 0.4], ["pv-chime", 0.78, -18], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const MAP = [".#.#..#", ".O.M.C.", "#BLUSH#", ".I.S.I.", "#.#E#C."];
    const NUM = { "0,0": 1, "0,2": 2, "0,4": 3, "0,5": 4, "1,6": 5, "2,1": 7, "3,0": 8, "3,2": 9, "3,4": 10, "4,1": 11, "4,6": 12 };
    const C = 92, COLS = 7, ROWS = 5, PAD = 22;
    const GW = C * COLS, GH = C * ROWS;
    const card = el("div", "abs", L.OV);
    const X = Math.round(540 - (GW + PAD * 2) / 2), Y = 1020;
    card.style.cssText = `left:${X}px;top:${Y}px;width:${GW + PAD * 2}px;height:${GH + PAD * 2 + 52}px;border-radius:10px;transform-origin:50% 100%;
      background:linear-gradient(176deg,#FFFBF6 0%,#FBF1E9 70%,#F4E6DD 100%);box-shadow:var(--shadow);`;
    card.innerHTML = `<svg width="100%" height="100%" style="position:absolute;inset:0;opacity:.5;mix-blend-mode:multiply;border-radius:10px">
      <filter id="cw-f"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" seed="11"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .3  0 0 0 0 .3  0 0 0 .14 0"/></filter>
      <rect width="100%" height="100%" filter="url(#cw-f)"/></svg>
      <div style="position:absolute;left:${PAD}px;right:${PAD}px;bottom:16px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">
        <span>THE BLUSH TIMES</span><span>PUZZLE Nº 07</span></div>`;
    const grid = el("div", "abs", card);
    grid.style.cssText = `left:${PAD}px;top:${PAD}px;width:${GW}px;height:${GH}px;outline:3px solid var(--ink);`;
    const cells = [], row = [];
    MAP.forEach((r, ri) => [...r].forEach((ch, ci) => {
      const c = el("div", "abs", grid);
      c.style.cssText = `left:${ci * C}px;top:${ri * C}px;width:${C}px;height:${C}px;border:1px solid rgba(42,11,20,.55);`;
      if (ch === "#") c.style.background = "linear-gradient(160deg,#7A1F38,#55122A)";
      const n = NUM[`${ri},${ci}`];
      if (n) el("div", "abs", c, String(n)).style.cssText = "left:6px;top:3px;font:500 20px var(--mono);color:var(--ink);opacity:.8";
      if (ch !== "#" && ch !== "." && ri !== 2)
        el("div", "abs", c, ch).style.cssText = `left:0;right:0;top:14px;text-align:center;font:500 54px/${C - 14}px var(--sans);color:rgba(42,11,20,.5)`;
      cells.push({ c, ri, ci });
      if (ri === 2 && ch !== "#" && ci <= 5) {
        const hi = el("div", "abs", c); hi.style.cssText = "inset:0;background:#F8DADD;transform-origin:0 50%;";
        const fl = el("div", "abs", c); fl.style.cssText = "inset:0;background:linear-gradient(160deg,#9A2A48,#7A1F38);transform-origin:50% 50%;";
        const lt = el("div", "abs", c, ch); lt.style.cssText = `left:0;right:0;top:12px;text-align:center;font:600 58px/${C - 12}px var(--sans);color:var(--wine);`;
        row.push({ c, hi, fl, lt, x: ci * C, nm: n ? c.firstChild : null });
      }
    }));
    // clue numbers must sit above the highlight
    cells.forEach(o => { const nEl = o.c.firstChild; if (nEl && /^\d+$/.test(nEl.textContent || "")) nEl.style.zIndex = 3; });
    const cur = el("div", "abs", grid);
    cur.style.cssText = `left:0;top:${2 * C}px;width:${C}px;height:${C}px;border:5px solid var(--ember);border-radius:3px;box-shadow:0 0 0 2px rgba(255,90,31,.18);z-index:4;`;
    const clue = el("div", "abs", L.OV);
    clue.style.cssText = `left:${X}px;top:${Y - 96}px;height:76px;display:flex;align-items:center;gap:18px;padding:0 30px 0 24px;border-radius:999px;white-space:nowrap;`;
    clue.className = "abs card-wine";
    clue.innerHTML = `<span style="font:700 21px var(--mono);letter-spacing:.2em;color:#E2C18A">${P.num}</span>
      <span style="width:1px;height:30px;background:rgba(255,247,240,.3)"></span>
      <span style="font:italic 400 40px var(--serif);color:var(--cream)">${P.clue} <span style="font-style:normal;opacity:.7">(${P.word.length})</span></span>
`;
    const ok = el("div", "abs", L.OV);
    ok.style.cssText = `right:${X}px;top:${Y - 82}px;height:50px;display:flex;align-items:center;gap:10px;padding:0 20px 0 16px;border-radius:999px;border:1.5px solid rgba(110,26,49,.5);background:rgba(255,247,240,.5);font:700 20px var(--mono);letter-spacing:.2em;color:var(--wine);white-space:nowrap;`;
    ok.innerHTML = `<svg width="22" height="22" viewBox="0 0 22 22"><path class="tk" d="M4 11.5l4.5 4.5L18 6.5" fill="none" stroke="#6E1A31" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="24" stroke-dashoffset="24"/></svg>SOLVED`;
    return { card, cells, row, cur, clue, ok, tk: ok.querySelector(".tk"), C };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const a = spring(lt, 0.74, 15);
    fx(s.card, clamp(lt / 0.08) * (1 - clamp(ex * 2.2)), (1 - clamp(a * 1.5)) * 8 + ex * 6,
      `translateY(${((1 - a) * 220 + ex * 260).toFixed(1)}px) scale(${(0.94 + 0.06 * a).toFixed(4)}) rotate(${((1 - a) * -3 + ex * 2).toFixed(2)}deg)`);
    s.cells.forEach(o => { const p = clamp((lt - 0.03 - (o.ri + o.ci) * 0.018) / 0.1); o.c.style.opacity = oCubic(p).toFixed(3); });
    // clue tab
    const ca = spring(lt - 0.08, 0.8, 16);
    fx(s.clue, clamp((lt - 0.08) / 0.08) * (1 - clamp(ex * 1.5)), 0, `translateX(${((1 - ca) * -160).toFixed(1)}px) translateY(${(ex * 200).toFixed(1)}px)`);
    // active row highlight + letters
    const T0 = 0.3, ST = 0.09;
    s.row.forEach((r, i) => {
      const h = oCubic(clamp((lt - 0.18 - i * 0.02) / 0.14));
      r.hi.style.transform = `scaleX(${h.toFixed(3)})`;
      const lp = lt - (T0 + i * ST);
      const ls = spring(lp, 0.55, 22);
      r.lt.style.opacity = lp < 0 ? "0" : clamp(lp / 0.04).toFixed(3);
      r.lt.style.transform = `translateY(${((1 - ls) * -18).toFixed(1)}px) scale(${(1 + (1 - ls) * 0.5).toFixed(3)})`;
      // solved flip, cell by cell
      const fp = clamp((lt - 0.78 - i * 0.035) / 0.12);
      const sy = fp < 0.5 ? 1 - ioSine(fp * 2) : ioSine((fp - 0.5) * 2);
      const on = fp >= 0.5;
      r.fl.style.display = on ? "block" : "none";
      r.c.style.transform = fp > 0 && fp < 1 ? `scaleY(${Math.max(0.02, sy).toFixed(3)})` : "none";
      r.lt.style.color = on ? "var(--cream)" : "var(--wine)";
      r.lt.style.zIndex = 2;
      if (r.nm) r.nm.style.color = on ? "var(--cream)" : "var(--ink)";
    });
    // ember cursor hops across
    const step = clamp((lt - T0) / ST, 0, 4.0);
    const si = Math.floor(step), sf = step - si;
    const hop = si + ioCubic(clamp(sf / 0.45));
    const cx = s.row[0].x + hop * s.C;
    const cv = clamp((lt - 0.22) / 0.06) * (1 - clamp((lt - 0.74) / 0.08));
    s.cur.style.transform = `translateX(${cx.toFixed(1)}px) scale(${(1 + 0.08 * Math.sin(clamp(sf / 0.45) * Math.PI)).toFixed(3)})`;
    s.cur.style.opacity = cv.toFixed(3);
    // solved tick
    const sp = clamp((lt - 0.86) / 0.14);
    fx(s.ok, oCubic(sp) * (1 - clamp(ex * 1.5)), 0, `translateX(${((1 - oCubic(sp)) * 30).toFixed(1)}px) translateY(${(ex * 200).toFixed(1)}px)`);
    s.tk.setAttribute("stroke-dashoffset", (24 * (1 - oCubic(clamp((lt - 0.88) / 0.16)))).toFixed(2));
  },
});
