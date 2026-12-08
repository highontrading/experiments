// Split Flap: a departure-board panel rises in; each tile rattles through characters (real top/bottom flaps) and lands on the word.
(() => {
  const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  const FD = 0.05;                                   // seconds per flip
  // per tile: the characters it rattles through, and when it starts. Words longer than 6 tiles start closer together
  // and their later tiles flip fewer times, so the last tile still lands at ~0.83 s.
  const plan = (word) => { const N = word.length, st = N > 6 ? 0.25 / (N - 1) : 0.05;
    const seqs = word.map((c, i) => { const r = rng(300 + i * 71), n = 4 + (N > 6 ? Math.round(i * 5 / (N - 1)) : i), s = [" "];
      for (let j = 0; j < n; j++) s.push(CH[Math.floor(r() * CH.length)]);
      s.push(c); return s; });
    return { seqs, START: (i) => 0.08 + i * st };
  };
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const ticks = []; for (let t = 0.1; t < 0.86; t += 0.05) ticks.push([Math.round(t * 100) % 2 ? "pv-tick" : "pv-tick2", +t.toFixed(2), -25 + (t > 0.6 ? -2 : 0), -0.4 + t]);

  FX.def("split-flap", {
    name: "Split Flap", cat: "text",
    desc: "A graphite departure-board panel rises in and each tile rattles through letters on real hinged flaps, left to right, before clacking down on the word ICONIC with a little bounce and an ember 'now boarding' status.",
    use: "Reveals of a key word, destination or launch: anything that should feel announced, mechanical and inevitable.",
    needs: [],
    params: { word: "ICONIC", status: "Now boarding", flight: "VF 07 · Gate 12", destination: "Paris CDG" },   // word: up to ~12 letters (tiles shrink past 7)
    pre: 0.02, post: 0.1,
    sfx: [["pv-swipe", 0.0, -18], ...ticks, ["pv-click", 0.86, -15], ["pv-chime", 0.9, -21]],
    setup(L) {
      const P = this.params;
      const WORD = [...String(P.word).toUpperCase()];
      const { seqs, START } = plan(WORD);
      const board = el("div", "abs", L.OV);
      const n = WORD.length, Z = Math.min(1, 940 / (n * 124 + (n - 1) * 12));   // tile scale: 1 up to 7 tiles
      const TW = 124 * Z, TH = 178 * Z, GAP = 12 * Z;
      const tilesW = n * TW + (n - 1) * GAP, BW = tilesW + 68;
      board.style.cssText = `left:${(1080 - BW) / 2}px;top:1150px;width:${BW}px;padding:30px 34px 28px;border-radius:30px;background:linear-gradient(180deg,#19191C,#0F0F11);border:1px solid var(--hair);box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.06);`;
      board.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px">
          <span class="label" style="font-size:20px;color:var(--bone)">Departures</span><span class="label" style="font-size:20px">${esc(P.flight)}</span></div>
        <div class="row" style="display:flex;gap:${GAP}px"></div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:22px">
          <span class="label" style="font-size:20px">${esc(P.destination)}</span>
          <span class="st label" style="font-size:20px;display:flex;align-items:center;gap:12px;color:var(--ember)"><span class="dot" style="width:9px;height:9px"></span>${esc(P.status)}</span></div>`;
      const row = board.querySelector(".row");
      const half = (top) => `position:absolute;left:0;width:${TW}px;height:${TH / 2}px;overflow:hidden;${top ? "top:0;border-radius:12px 12px 0 0;background:linear-gradient(180deg,#26262A,#1D1D20)" : `top:${TH / 2}px;border-radius:0 0 12px 12px;background:linear-gradient(180deg,#1A1A1D,#141416)`};backface-visibility:hidden;`;
      const glyph = (top) => `<div class="g" style="position:absolute;left:0;width:${TW}px;height:${TH}px;top:${top ? 0 : -TH / 2}px;display:flex;align-items:center;justify-content:center;font:700 ${128 * Z}px/1 var(--sans);color:var(--ivory);letter-spacing:0"></div>`;
      const tiles = [...WORD].map(() => {
        const t = el("div", "", row);
        t.style.cssText = `position:relative;width:${TW}px;height:${TH}px;perspective:520px;border-radius:${12 * Z}px;box-shadow:0 10px 24px rgba(0,0,0,.45)`;
        t.innerHTML = `<div class="ht" style="${half(true)}">${glyph(true)}</div><div class="hb" style="${half(false)}">${glyph(false)}</div>
          <div class="ft" style="${half(true)}transform-origin:50% 100%">${glyph(true)}<div class="sh" style="position:absolute;inset:0;background:#000"></div></div>
          <div class="fb" style="${half(false)}transform-origin:50% 0">${glyph(false)}<div class="sh" style="position:absolute;inset:0;background:#000"></div></div>
          <div style="position:absolute;left:0;right:0;top:${TH / 2 - 1}px;height:2px;background:#0A0A0B"></div>
          <div style="position:absolute;left:-3px;top:${TH / 2 - 7}px;width:5px;height:14px;border-radius:2px;background:#2E2E33"></div><div style="position:absolute;right:-3px;top:${TH / 2 - 7}px;width:5px;height:14px;border-radius:2px;background:#2E2E33"></div>`;
        const q = (c) => t.querySelector(c);
        return { ht: q(".ht .g"), hb: q(".hb .g"), ft: q(".ft"), fb: q(".fb"), ftg: q(".ft .g"), fbg: q(".fb .g"), fts: q(".ft .sh"), fbs: q(".fb .sh") };
      });
      // the board is as wide as its tiles, or as its label rows need (short words with long labels).
      // Measured on the first frame: the mono web font is not loaded yet during setup
      const fit = () => {
        const g = document.createElement("canvas").getContext("2d"); g.font = '500 20px "Mono"';
        const lw = (t) => g.measureText(String(t).toUpperCase()).width + 3.2 * String(t).length;
        const need = Math.max(lw("Departures") + lw(P.flight), lw(P.destination) + lw(P.status) + 21) + 40;
        if (need > tilesW) { const bw = Math.min(940, need) + 68;
          board.style.width = bw + "px"; board.style.left = (1080 - bw) / 2 + "px"; row.style.justifyContent = "center"; }
      };
      return { fit, board, tiles, st: board.querySelector(".st"), seqs, START, n };
    },
    frame(k, L, s) {
      if (s.fit) { s.fit(); s.fit = null; }
      const lt = k.lt;
      const ex = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.18));
      const sp = spring(lt, 0.7, 15);
      fx(s.board, Math.min(clamp(lt / 0.1), 1 - ex), (1 - clamp(lt / 0.14)) * 8 + ex * 8,
        `translateY(${((1 - sp) * 150 + ex * 50).toFixed(1)}px) scale(${(0.94 + 0.06 * sp).toFixed(4)})`);
      s.tiles.forEach((T, i) => {
        const seq = s.seqs[i], n = seq.length - 1;
        const tr = lt - s.START(i);
        let kk = Math.floor(tr / FD), u = tr / FD - kk;
        if (tr < 0) { kk = 0; u = 0; }
        let cur, nxt, topA = 0, botA = 90, bounce = 0;
        if (kk >= n) {                                // settled on the target letter, with a little flap bounce
          cur = nxt = seq[n];
          const bt = tr - n * FD; bounce = Math.exp(-bt * 16) * Math.sin(bt * 40) * 14 * (bt > 0 ? 1 : 0);
          topA = -90; botA = Math.max(-2, -bounce);
        } else if (tr < 0) { cur = nxt = seq[0]; topA = 0; botA = 90; }
        else {
          cur = seq[kk]; nxt = seq[kk + 1];
          if (u < 0.5) { topA = -180 * u; botA = 90; } else { topA = -90; botA = 90 - 180 * (u - 0.5); }
        }
        txt(T.ht, nxt); txt(T.hb, cur); txt(T.ftg, cur); txt(T.fbg, nxt);
        if (kk >= n) txt(T.hb, nxt);
        T.ft.style.transform = `rotateX(${topA.toFixed(2)}deg)`; T.ft.style.visibility = topA > -89.9 ? "visible" : "hidden";
        T.fb.style.transform = `rotateX(${botA.toFixed(2)}deg)`; T.fb.style.visibility = botA < 89.9 ? "visible" : "hidden";
        T.fts.style.opacity = (Math.abs(topA) / 90 * 0.55).toFixed(3);
        T.fbs.style.opacity = (Math.max(0, botA) / 90 * 0.5).toFixed(3);
      });
      // status lights up once the word has landed
      const done = clamp((lt - (s.START(s.n - 1) + (s.seqs[s.n - 1].length - 1) * FD)) / 0.12);
      s.st.style.opacity = (0.25 + 0.75 * done * (0.75 + 0.25 * Math.cos(lt * 14))).toFixed(3);
    },
  });
})();
