// Chess Move: the corner of a walnut-and-maple chessboard slides in over his knees in perspective; a bone rook lifts,
// glides across the rank and sets down, the target square and its line of attack light amber, and "Check" lands.
FX.def("ls_chess-move", {
  name: "Chess Move", cat: "decor",
  desc: "The corner of a walnut-and-maple chessboard slides in over his knees in perspective; a bone rook lifts, glides along the rank and sets down, its line of attack lights amber and an italic 'Check' lands.",
  use: "Strategy, 'my next move', outsmarting the competition, decisive choices and power plays.",
  needs: [],
  params: { notation: "Rc1+", word: "Check" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.4], ["pv-tick", 0.32, -22, -0.4], ["pv-whoosh", 0.38, -24, -0.1], ["pv-thump", 0.63, -15, 0.1], ["pv-glow", 0.68, -20, 0.3], ["pv-chime", 0.74, -19, 0.3], ["pv-reverse", 0.96, -22, -0.3]],
  setup(L) {
    const P = this.params;
    const SQ = 118, N = 4, BW = SQ * N;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "inset:0;perspective:1500px;perspective-origin:420px 760px;";
    const board = el("div", "abs", stage);
    board.style.cssText = `left:96px;top:1010px;width:${BW + 36}px;height:${BW + 36}px;transform-origin:50% 100%;transform-style:preserve-3d;`;
    const frameB = el("div", "abs", board);
    frameB.style.cssText = `inset:0;border-radius:6px;background:linear-gradient(135deg,#6A4426,#3A2312);box-shadow:0 0 0 2px rgba(227,196,142,.6),0 50px 60px rgba(10,4,0,.55);
      -webkit-mask-image:linear-gradient(0deg,#000 72%,rgba(0,0,0,0) 100%);mask-image:linear-gradient(0deg,#000 72%,rgba(0,0,0,0) 100%);`;
    const grid = el("div", "abs", frameB);
    grid.style.cssText = `left:30px;top:6px;width:${BW}px;height:${BW}px;`;
    const sqs = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const dark = (r + c) % 2 === 0;
      const q = el("div", "abs", grid);
      q.style.cssText = `left:${c * SQ}px;top:${r * SQ}px;width:${SQ}px;height:${SQ}px;
        background:repeating-linear-gradient(${dark ? 8 : 98}deg,rgba(255,230,190,.05) 0 3px,rgba(0,0,0,0) 3px 9px,rgba(40,20,6,.06) 9px 11px,rgba(0,0,0,0) 11px 19px),${dark ? "linear-gradient(135deg,#5C3A20,#3E2512)" : "linear-gradient(135deg,#EADCC2,#D8C29C)"};`;
      const hl = el("div", "abs", q); hl.style.cssText = "inset:0;opacity:0;";
      sqs.push({ q, hl, r, c });
    }
    const coords = "abcd".split("").map((ch, c) => `<div style="position:absolute;left:${30 + c * SQ}px;width:${SQ}px;top:${BW + 8}px;text-align:center;font:700 20px var(--mono);color:rgba(246,238,223,.7)">${ch}</div>`).join("") +
      [4, 3, 2, 1].map((n, r) => `<div style="position:absolute;left:6px;top:${6 + r * SQ + SQ / 2 - 12}px;font:700 20px var(--mono);color:rgba(246,238,223,.7)">${n}</div>`).join("");
    frameB.insertAdjacentHTML("beforeend", coords);
    // attack ray along the first rank
    const ray = el("div", "abs", grid);
    ray.style.cssText = `left:0;top:${3 * SQ + SQ / 2 - 3}px;height:6px;width:0;border-radius:3px;background:linear-gradient(90deg,rgba(255,154,60,.95),rgba(255,154,60,0));box-shadow:0 0 16px rgba(255,154,60,.7);`;
    // piece standing on the board plane
    const pl = el("div", "abs", board);
    pl.style.cssText = `left:30px;top:6px;width:${BW}px;height:${BW}px;transform-style:preserve-3d;`;
    const shadow = el("div", "abs", pl);
    shadow.style.cssText = `left:0;top:0;width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,10,3,.65),rgba(20,10,3,0));`;
    const piece = el("div", "abs", pl);
    piece.style.cssText = `left:0;top:0;width:90px;height:150px;margin:-150px 0 0 -45px;transform-origin:50% 100%;`;
    piece.innerHTML = `<svg width="90" height="150" viewBox="0 0 90 150" style="overflow:visible">
      <defs><linearGradient id="lsChBone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFF8EA"/><stop offset=".35" stop-color="#F0E2C8"/><stop offset=".8" stop-color="#BFA67E"/><stop offset="1" stop-color="#8E7650"/></linearGradient></defs>
      <path d="M14 146 Q12 136 20 132 L22 124 Q22 120 27 118 L31 70 Q24 68 24 62 L24 34 L18 34 L18 12 L30 12 L30 22 L39 22 L39 12 L51 12 L51 22 L60 22 L60 12 L72 12 L72 34 L66 34 L66 62 Q66 68 59 70 L63 118 Q68 120 68 124 L70 132 Q78 136 76 146 Z"
        fill="url(#lsChBone)" stroke="rgba(80,56,28,.55)" stroke-width="1.2"/>
      <path d="M24 34 L66 34 M27 118 L63 118 M20 132 L70 132" stroke="rgba(80,56,28,.4)" stroke-width="1.4" fill="none"/>
      <path d="M33 74 L31 116" stroke="rgba(255,255,255,.7)" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`;
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = `left:560px;top:1250px;display:flex;align-items:baseline;gap:16px;padding:16px 28px 18px;border-radius:999px;white-space:nowrap;
      background:rgba(28,20,14,.6);border:1px solid rgba(255,154,60,.55);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 20px 50px rgba(20,10,3,.5),0 0 30px rgba(255,154,60,.18);`;
    pill.innerHTML = `<span style="font:400 64px/1 var(--serif);font-style:italic;color:var(--amber)">${P.word}</span><span style="font:700 22px var(--mono);letter-spacing:.12em;color:var(--ivory)">${P.notation}</span>`;
    return { stage, board, sqs, ray, shadow, piece, pill, SQ };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, SQ = s.SQ;
    const ein = oExpo(clamp(lt / 0.34)), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    s.board.style.transform = `translateX(${((1 - ein) * -560 - ex * 560).toFixed(1)}px) rotateX(58deg)`;
    s.stage.style.opacity = (Math.min(1, ein * 1.5) * (1 - ex)).toFixed(3);
    // rook: a1 -> d1 (row 3), lift, glide, set down
    const lift = Math.min(oCubic(clamp((lt - 0.3) / 0.08)), 1 - iCubic(clamp((lt - 0.56) / 0.07)));
    const g = ioCubic(clamp((lt - 0.36) / 0.24));
    const col = lerp(0, 2, g);
    const px = col * SQ + SQ / 2, py = 3 * SQ + SQ / 2;
    const tap = lt > 0.63 && lt < 0.72 ? Math.sin(Math.PI * (lt - 0.63) / 0.09) : 0;
    s.piece.style.left = px.toFixed(1) + "px"; s.piece.style.top = py.toFixed(1) + "px";
    s.piece.style.transform = `translateZ(${(lift * 46).toFixed(1)}px) rotateX(-58deg) scale(1.25) rotate(${(Math.sin(g * Math.PI) * 4).toFixed(2)}deg) scaleY(${(1 - 0.04 * tap).toFixed(3)})`;
    s.shadow.style.left = (px + 10 + lift * 12).toFixed(1) + "px"; s.shadow.style.top = (py - 6 + lift * 10).toFixed(1) + "px";
    s.shadow.style.transform = `scale(${(1 + lift * 0.4).toFixed(3)})`;
    s.shadow.style.opacity = (0.9 - lift * 0.45).toFixed(3);
    // highlights: origin sage while moving, target amber on check
    const chk = oCubic(clamp((lt - 0.64) / 0.16));
    s.sqs.forEach(q => {
      if (q.r === 3 && q.c === 0) { q.hl.style.background = "rgba(180,194,156,.55)"; q.hl.style.opacity = (clamp((lt - 0.3) / 0.1)).toFixed(3); }
      else if (q.r === 3 && q.c === 2) { q.hl.style.background = "radial-gradient(closest-side,rgba(255,180,100,.9),rgba(255,154,60,.55))"; q.hl.style.opacity = (Math.max(0.3 * clamp((lt - 0.36) / 0.1), chk)).toFixed(3); }
      else q.hl.style.opacity = 0;
    });
    s.ray.style.left = (2.5 * SQ + 30).toFixed(1) + "px";
    s.ray.style.width = (chk * (1.5 * SQ - 30)).toFixed(1) + "px";
    const pa = spring(lt - 0.7, 0.5, 18);
    fx(s.pill, clamp((lt - 0.7) / 0.06) * (1 - ex), 0, `translateY(${((1 - pa) * 30 + ex * 20).toFixed(1)}px) scale(${(0.8 + 0.2 * pa).toFixed(3)})`);
  },
});
