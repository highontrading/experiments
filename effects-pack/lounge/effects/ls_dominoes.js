// Dominoes: a run of ivory dominoes stands along the front edge of the walnut sideboard (in front of the books, behind
// his head, past the record player); they topple in a chain and the last, a big tile beside the table lamp, spins
// round to reveal a word. Real CSS 3D: each domino tips about its bottom edge; the chain leans as it piles up.
FX.def("ls_dominoes", {
  name: "Dominoes", cat: "decor",
  desc: "A run of ivory dominoes lined along the walnut sideboard behind him topples in one chain reaction, passing behind his head, until the last big tile beside the lamp spins round to reveal a word.",
  use: "Chain-reaction moments: one thing leading to the next, cause and effect, momentum, or a 'and then...' payoff word.",
  needs: ["cut"],
  params: { word: "Next" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop3", 0.0, -22, -0.6], ["tick-tock", 0.12, -20, -0.3], ["pv-tick", 0.2, -22, -0.5], ["pv-tick2", 0.32, -22, -0.1], ["pv-tick", 0.44, -22, 0.3],
    ["pv-thump", 0.6, -16, 0.6], ["pv-whip", 0.62, -20, 0.6], ["pv-chime", 0.74, -19, 0.6], ["pv-swipe", 0.98, -22, 0.4]],
  setup(L) {
    const P = this.params, BASE = 928, H = 60, Wd = 38, TH = 11;
    const box = el("div", "abs", L.IB);
    box.style.cssText = `left:0;top:0;width:1080px;height:1920px;perspective:1500px;perspective-origin:540px 640px;
      filter:drop-shadow(5px 3px 3px rgba(20,10,3,.55)) drop-shadow(1px 1px 1px rgba(20,10,3,.5));`;
    const xs = []; for (let x = 66; x <= 748; x += 31) xs.push(x);
    const pipSets = [[1, 3], [2, 5], [4, 1], [6, 2], [3, 3], [5, 4]];
    const pip = (n) => { const P9 = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }[n];
      return P9.map(i => `<i style="position:absolute;left:${6 + (i % 3) * 10}px;top:${4 + Math.floor(i / 3) * 8.5}px;width:5px;height:5px;border-radius:50%;background:#2B2219;box-shadow:inset 0 1px 1px rgba(0,0,0,.5)"></i>`).join(""); };
    const D = xs.map((x, i) => {
      const dm = el("div", "abs", box);
      dm.style.cssText = `left:${x}px;top:${BASE - H}px;width:${Wd}px;height:${H}px;transform-style:preserve-3d;transform-origin:50% 100%;`;
      const [a, b] = pipSets[i % pipSets.length];
      dm.innerHTML = `<div class="fc" style="position:absolute;inset:0;border-radius:4px;background:linear-gradient(170deg,#FBF4E6,#E6D8BF 70%,#D7C5A6);overflow:hidden;
          box-shadow:inset 0 0 0 1px rgba(120,90,50,.25)">
          <div style="position:absolute;left:0;top:0;width:100%;height:50%">${pip(a)}</div>
          <div style="position:absolute;left:4px;right:4px;top:29.5px;height:1px;background:rgba(43,34,25,.5)"></div>
          <div style="position:absolute;left:0;top:31px;width:100%;height:50%">${pip(b)}</div>
          <div class="sh" style="position:absolute;inset:0;background:#2B1C10;opacity:0"></div></div>
        <div style="position:absolute;left:0;top:0;width:${TH}px;height:${H}px;transform-origin:0 50%;transform:rotateY(90deg);border-radius:3px;
          background:linear-gradient(180deg,#D9C9AC,#BBA683)"></div>`;
      return { dm, sh: dm.querySelector(".sh"), x };
    });
    // the end tile: stands square to camera beside the table lamp, spins to show the word
    const big = el("div", "abs", box);
    big.style.cssText = `left:790px;top:${BASE - 172}px;width:118px;height:172px;transform-style:preserve-3d;transform-origin:50% 100%;`;
    const face = (back) => `position:absolute;inset:0;border-radius:10px;backface-visibility:hidden;-webkit-backface-visibility:hidden;
      background:linear-gradient(165deg,#FFF8EC,#EADDC5 65%,#D9C7A8);box-shadow:inset 0 0 0 1.5px rgba(120,90,50,.3),inset 0 -6px 12px rgba(120,80,40,.18);${back ? "transform:rotateY(180deg);" : ""}`;
    const bp = (cx, cy) => `<i style="position:absolute;left:${cx - 7}px;top:${cy - 7}px;width:14px;height:14px;border-radius:50%;background:#2B2219;box-shadow:inset 0 2px 2px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.6)"></i>`;
    const six = (y0) => [0, 1, 2].map(r => bp(36, y0 + r * 22) + bp(82, y0 + r * 22)).join("");
    big.innerHTML = `<div style="${face(false)}">${six(20)}<div style="position:absolute;left:12px;right:12px;top:85px;height:2px;background:rgba(43,34,25,.45)"></div>${six(106)}</div>
      <div style="${face(true)};display:flex;flex-direction:column;align-items:center;justify-content:center">
        <div style="font:500 12px var(--mono);letter-spacing:.3em;color:rgba(43,34,25,.55);margin-bottom:8px">Nº 28</div>
        <div style="font:italic 400 50px/1 var(--serif);color:#2B2219;letter-spacing:-.01em">${P.word}</div>
        <div style="width:10px;height:10px;border-radius:50%;background:var(--amber);margin-top:14px;box-shadow:0 0 12px rgba(255,154,60,.6)"></div></div>`;
    return { box, D, big, H };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, n = s.D.length;
    L.cut(true);
    const ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    s.box.style.opacity = (1 - ex).toFixed(3);
    // chain: domino i starts tipping at T_i; each one's lean is capped by the one in front of it
    const T0 = 0.14, DT = 0.019, FALL = 0.15, LEAN = 34;
    const free = (i) => 90 * iQuad(clamp((lt - (T0 + i * DT)) / FALL));
    const ang = new Array(n);
    let cap = LEAN;                                   // the last small one rests against the big tile
    for (let i = n - 1; i >= 0; i--) { ang[i] = Math.min(free(i), cap, 84); cap = Math.min(84, ang[i] * 0.5 + LEAN); }
    s.D.forEach((o, i) => {
      // entrance: they set down left to right
      const a = oCubic(clamp((lt - i * 0.004) / 0.12));
      const y = (1 - a) * -26 + ex * 10;
      o.dm.style.opacity = a.toFixed(3);
      o.dm.style.transform = `translateY(${y.toFixed(1)}px) rotateY(58deg) rotateX(${(-ang[i]).toFixed(2)}deg)`;
      o.sh.style.opacity = (ang[i] / 90 * 0.35).toFixed(3);
    });
    // the end tile: struck, it rocks back then spins a half turn on its corner
    const hit = T0 + n * DT + FALL * 0.75, ht = lt - hit;
    const ba = oCubic(clamp((lt - 0.04) / 0.14));
    const rock = ht > 0 ? Math.sin(clamp(ht / 0.12) * Math.PI) * 7 : 0;
    const spin = ht > 0.06 ? 180 * spring(ht - 0.06, 0.55, 15) : 0;
    s.big.style.opacity = ba.toFixed(3);
    s.big.style.transform = `translateY(${((1 - ba) * -30 + ex * 10).toFixed(1)}px) rotateZ(${rock.toFixed(2)}deg) rotateY(${spin.toFixed(2)}deg)`;
  },
});
