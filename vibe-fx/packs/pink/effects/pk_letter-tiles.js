// Letter Tiles: a claret lacquered rack slides up, maple letter tiles with point values drop into it one by one,
// spelling a word, and a "double word" score chip lands with an ember multiplier.
FX.def("pk_letter-tiles", {
  name: "Letter Tiles", cat: "text",
  desc: "A claret lacquered tile rack glides up in front of his legs and pale maple letter tiles drop into it one after another with a wooden clack, each carrying its point value, spelling a word; a score chip with an ember x2 pops at the end.",
  use: "Playful one-word reveals: themes, names, the word of the day, 'how many points is this fit' captions.",
  needs: [],
  params: { word: "STYLE", score: 16 },
  pre: 0.04, post: 0.12,
  sfx: [["pv-swipe", 0.0, -20], ["tap", 0.2, -14, -0.5], ["tap", 0.27, -15, -0.25], ["tap", 0.34, -14, 0], ["tap", 0.41, -15, 0.25], ["tap", 0.48, -14, 0.5], ["coin", 0.72, -22, 0.4], ["pv-whoosh", 1.02, -22]],
  setup(L) {
    const P = this.params;
    const VAL = { A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10 };
    const word = P.word.toUpperCase(), n = word.length;
    const TW = 138, GAP = 14, total = n * TW + (n - 1) * GAP, X0 = 540 - total / 2, TY = 1236;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // floor shadow of the rack
    const fsh = el("div", "abs", root);
    fsh.style.cssText = "left:150px;top:1440px;width:780px;height:40px;border-radius:50%;background:rgba(110,26,49,.35);filter:blur(18px);";
    const tiles = [...word].map((c, i) => {
      const t = el("div", "abs", root);
      t.style.cssText = `left:${X0 + i * (TW + GAP)}px;top:${TY}px;width:${TW}px;height:${TW + 12}px;transform-origin:50% 100%;`;
      t.innerHTML = `<div style="position:absolute;left:4px;right:4px;top:18px;bottom:-6px;border-radius:14px;background:rgba(110,26,49,.38);filter:blur(10px)" class="sh"></div>
        <div style="position:absolute;left:0;right:0;top:12px;height:${TW}px;border-radius:16px;background:#C9A57E"></div>
        <div style="position:absolute;left:0;right:0;top:0;height:${TW}px;border-radius:16px;overflow:hidden;
          background:linear-gradient(160deg,#FBEBD6 0%,#F1D9BC 55%,#E7C9A6 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.75), inset 0 -3px 6px rgba(150,100,60,.18), inset 2px 0 0 rgba(255,255,255,.35)">
          <div style="position:absolute;inset:0;opacity:.35;background:repeating-linear-gradient(${96 + i * 7}deg,rgba(170,120,80,0) 0 9px,rgba(170,120,80,.22) 10px 11px,rgba(170,120,80,0) 12px 23px)"></div>
          <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 104px/1 DMSerif;color:#2A0B14;padding-bottom:6px;text-shadow:0 1px 0 rgba(255,255,255,.55)">${c}</div>
          <div style="position:absolute;right:14px;bottom:22px;font:700 24px/1 var(--sans);color:#6E1A31">${VAL[c] || 1}</div>
        </div>`;
      return { t, sh: t.querySelector(".sh") };
    });
    // rack (in front of the tile feet)
    const rack = el("div", "abs", root);
    rack.style.cssText = "left:150px;top:1368px;width:780px;height:86px;";
    rack.innerHTML = `<div style="position:absolute;inset:0;border-radius:14px 14px 20px 20px;background:linear-gradient(180deg,#A3304F 0%,#8E2440 22%,#6E1A31 70%,#55122A 100%);
        box-shadow:0 24px 40px rgba(110,26,49,.35), inset 0 2px 0 rgba(255,255,255,.3), inset 0 -6px 10px rgba(42,11,20,.3);overflow:hidden">
        <div style="position:absolute;inset:0;opacity:.5;background:repeating-linear-gradient(178deg,rgba(255,255,255,0) 0 6px,rgba(255,255,255,.06) 7px 8px,rgba(42,11,20,.06) 9px 10px,rgba(255,255,255,0) 11px 17px)"></div>
        <div style="position:absolute;left:0;right:0;top:0;height:16px;background:linear-gradient(180deg,rgba(255,255,255,.28),rgba(255,255,255,0))"></div>
        <div style="position:absolute;left:30px;top:30px;font:700 20px var(--mono);letter-spacing:.3em;color:rgba(226,193,138,.85)">VIBE FX</div>
        <div style="position:absolute;right:30px;top:30px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(255,247,240,.6)">RACK Nº 09</div>
      </div>`;
    // score chip
    const chip = el("div", "abs", root);
    chip.style.cssText = "left:604px;top:1160px;height:70px;padding:0 12px 0 28px;border-radius:999px;display:flex;align-items:center;gap:16px;background:linear-gradient(180deg,#7A1F38,#5A132A);box-shadow:var(--shadow-sm);color:var(--cream);transform-origin:20% 100%;";
    chip.innerHTML = `<span style="font:500 20px var(--mono);letter-spacing:.22em;color:rgba(255,247,240,.7)">DOUBLE WORD</span>
      <span style="font:800 34px var(--sans);letter-spacing:-.01em">${P.score}</span>
      <span style="width:50px;height:50px;border-radius:50%;background:var(--ember);display:flex;align-items:center;justify-content:center;font:800 22px var(--sans);color:#fff">×2</span>`;
    return { root, rack, fsh, tiles, chip };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const rp = spring(lt, 0.8, 14);
    const ry = (1 - rp) * 360;
    s.root.style.transform = `translateY(${(ex * 680).toFixed(1)}px)`; s.root.style.opacity = (1 - clamp((ex - 0.55) / 0.45)).toFixed(3);
    s.root.style.filter = ex > 0.01 ? `blur(${(ex * 5).toFixed(2)}px)` : "none";
    s.rack.style.transform = `translateY(${ry.toFixed(1)}px)`;
    s.rack.style.opacity = clamp(lt / 0.06).toFixed(3);
    s.fsh.style.opacity = rp.toFixed(3);
    s.tiles.forEach((o, i) => {
      const t0 = 0.12 + i * 0.07, a = lt - t0;
      const fall = clamp(a / 0.1);                                 // free fall into the slot
      let y = a < 0.1 ? -760 * (1 - iQuad(fall)) : -16 * Math.sin(clamp((a - 0.1) / 0.16) * Math.PI) * Math.exp(-(a - 0.1) * 8);
      const rot = a < 0.1 ? (1 - fall) * (i % 2 ? 14 : -12) : Math.sin(clamp((a - 0.1) / 0.18) * Math.PI) * (i % 2 ? -2 : 2);
      const sq = a > 0.1 && a < 0.18 ? 1 - 0.06 * Math.sin(clamp((a - 0.1) / 0.08) * Math.PI) : 1;
      const eo = ex * (0.6 + 0.4 * ((i * 7) % 5) / 4);
      y += -eo * 140 + (1 - rp) * 360;
      o.t.style.transform = `translateY(${y.toFixed(1)}px) rotate(${(rot + eo * (i % 2 ? 10 : -10)).toFixed(2)}deg) scale(${(2 - sq).toFixed(3)},${sq.toFixed(3)})`;
      o.t.style.opacity = (a < 0 ? 0 : clamp(a / 0.03)).toFixed(3);
      o.t.style.filter = a < 0.1 ? `blur(${((1 - fall) * 3).toFixed(2)}px)` : "none";
      o.sh.style.opacity = (a < 0.1 ? fall * 0.6 : 1).toFixed(3);
    });
    const cp = oBack(clamp((lt - 0.7) / 0.22), 2.2);
    fx(s.chip, clamp(cp * 3) * (1 - clamp(ex * 2)), 0, `translateY(${((1 - cp) * 30).toFixed(1)}px) scale(${Math.max(0, cp).toFixed(3)}) rotate(${((1 - cp) * -8 - 3).toFixed(2)}deg)`);
  },
});
