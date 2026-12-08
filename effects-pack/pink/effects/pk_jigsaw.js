// Jigsaw: the live shot is cut into interlocking puzzle pieces that lift off a claret felt board on soft claret shadows,
// drift, and snap back one by one; the last piece (over his hands) swings in from the side and clicks home.
FX.def("pk_jigsaw", {
  name: "Jigsaw", cat: "frame",
  desc: "Hairline cuts trace interlocking puzzle pieces across the live shot; the pieces lift off a claret felt board on soft shadows, drift apart, then snap back one by one until the final piece swings in and clicks home with an ember flash.",
  use: "Openers, 'it all comes together' and 'the missing piece' moments: any beat about assembling a look, a plan or a team.",
  needs: [],
  params: { cols: 4, rows: 7, last: "3,1" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-shimmer", 0.0, -23], ["pv-whoosh", 0.07, -17], ["paper", 0.1, -22], ["pv-tick", 0.6, -24, -0.35], ["pv-tick2", 0.68, -24, 0.3],
    ["pv-tick", 0.76, -23, -0.15], ["pv-tick2", 0.84, -23, 0.2], ["pv-whip", 0.86, -21, 0.5], ["snap", 0.99, -14, -0.1], ["pv-thump", 1.0, -18]],
  setup(L) {
    const C = 4, R = 7, PW = W / C, PH = H / R;
    const rnd = rng(5150);
    // knob directions for every internal edge (+1 = bulge toward +x / +y)
    const vH = [], vV = [];   // vH[r][c]: horizontal edge under row r ; vV[r][c]: vertical edge right of col c
    for (let r = 0; r < R - 1; r++) { vH.push([]); for (let c = 0; c < C; c++) vH[r].push(rnd() < .5 ? 1 : -1); }
    for (let r = 0; r < R; r++) { vV.push([]); for (let c = 0; c < C - 1; c++) vV[r].push(rnd() < .5 ? 1 : -1); }
    // one symmetric knob along an edge P0->P1, k = signed bulge along the edge's left normal (-dy, dx)
    const K = [[.34, 0], [.40, 0, .43, .05, .39, .10], [.33, .18, .40, .28, .50, .28], [.60, .28, .67, .18, .61, .10], [.57, .05, .60, 0, .66, 0], [1, 0]];
    const edge = (x0, y0, x1, y1, k) => {
      const dx = x1 - x0, dy = y1 - y0, nx = -dy, ny = dx;
      const P = (u, v) => `${(x0 + dx * u + nx * v * k).toFixed(1)} ${(y0 + dy * u + ny * v * k).toFixed(1)}`;
      if (!k) return ` L ${P(1, 0)}`;
      let s = ` L ${P(K[0][0], 0)}`;
      for (let i = 1; i <= 4; i++) { const q = K[i]; s += ` C ${P(q[0], q[1])} ${P(q[2], q[3])} ${P(q[4], q[5])}`; }
      return s + ` L ${P(1, 0)}`;
    };
    const wrap = el("div", "abs", L.OV); wrap.style.cssText = "inset:0;isolation:isolate;";
    // the felt board revealed under the lifted pieces
    const board = el("div", "abs", wrap);
    board.style.cssText = "inset:0;background:radial-gradient(120% 80% at 50% 40%, #7A1F38 0%, #5A132A 55%, #43101F 100%);";
    board.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0;opacity:.5;mix-blend-mode:overlay">
      <filter id="jg-felt"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="11"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .9  0 0 0 .55 0"/></filter>
      <rect width="100%" height="100%" filter="url(#jg-felt)"/></svg>`;
    const slots = el("div", "abs", board); slots.style.cssText = "inset:0;";
    const pieces = [];
    let slotSvg = "";
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const x0 = c * PW, y0 = r * PH, x1 = x0 + PW, y1 = y0 + PH;
      // top edge L->R: normal (0, +1)*len, so k = +v for a bulge toward +y
      const kT = r > 0 ? vH[r - 1][c] * 1 : 0;
      const kR = c < C - 1 ? -vV[r][c] : 0;          // right edge top->bottom: normal (-1,0)
      const kB = r < R - 1 ? -vH[r][c] : 0;          // bottom edge R->L: normal (0,-1)
      const kL = c > 0 ? vV[r][c - 1] : 0;           // left edge bottom->top: normal (+1,0)
      const d = `M ${x0} ${y0}` + edge(x0, y0, x1, y0, kT) + edge(x1, y0, x1, y1, kR) + edge(x1, y1, x0, y1, kB) + edge(x0, y1, x0, y0, kL) + " Z";
      slotSvg += `<path d="${d}"/>`;
      const sh = el("div", "abs", wrap); sh.style.cssText = "inset:0;transform-origin:0 0;";
      const pc = el("div", "abs", sh);
      pc.style.cssText = `inset:0;clip-path:path('${d}');background-size:100% 100%;`;
      const seam = el("div", "abs", pc); seam.style.cssText = "inset:0;";
      seam.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0"><path d="${d}" fill="none" stroke="rgba(110,26,49,.38)" stroke-width="7"/>
        <path d="${d}" fill="none" stroke="rgba(255,247,240,.78)" stroke-width="2.6"/></svg>`;
      const ring = el("div", "abs", pc); ring.style.cssText = "inset:0;opacity:0;";
      ring.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0"><path d="${d}" fill="none" stroke="#FF5A1F" stroke-width="9"/></svg>`;
      const cx = x0 + PW / 2, cy = y0 + PH / 2;
      pieces.push({ r, c, cx, cy, sh, pc, seam, ring, rr: rnd(), ra: rnd(), rb: rnd(), rc: rnd() });
    }
    slots.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0"><g fill="rgba(42,11,20,.18)" stroke="rgba(255,247,240,.22)" stroke-width="2">${slotSvg}</g></svg>`;
    // order of reassembly: by a shuffled key, the hero piece last
    const hero = pieces.find(p => p.r === 3 && p.c === 1);
    const rest = pieces.filter(p => p !== hero).sort((a, b) => a.rc - b.rc);
    rest.forEach((p, i) => { p.ord = i; }); hero.ord = rest.length;
    // piece counter label in the side column
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1452px;display:flex;align-items:center;gap:14px;padding:14px 22px;border-radius:999px;background:rgba(255,247,240,.86);box-shadow:var(--shadow-sm);font:500 21px var(--mono);letter-spacing:.18em;color:var(--ink);white-space:nowrap;";
    tag.innerHTML = `<span class="jd" style="width:10px;height:10px;border-radius:50%;background:var(--rose-deep)"></span><span class="jn">PIECE 00 / 28</span>`;
    return { wrap, board, pieces, hero, tag, jd: tag.querySelector(".jd"), jn: tag.querySelector(".jn"), N: pieces.length };
  },
  frame(k, L, s) {
    const lt = k.lt, N = s.N;
    const out = k.out(0.16, iCubic);
    let liftMax = 0, placed = 0;
    s.pieces.forEach(p => {
      L.frameEl(p.pc);
      const hero = p === s.hero;
      // lift: a wave from the bottom centre upward
      const dist = Math.hypot(p.cx - 540, p.cy - 1500) / 1600;
      const la = spring(lt - 0.05 - dist * 0.16, 0.72, 13);
      // return: staggered, hero last and from far away
      const tb = hero ? 0.8 : 0.5 + p.ord / (N - 1) * 0.3;
      const rb = spring(lt - tb, hero ? 0.62 : 0.78, hero ? 15 : 17);
      const lift = clamp(la) * (1 - clamp(rb));
      const lift2 = la * (1 - rb);                       // with overshoot, for motion
      liftMax = Math.max(liftMax, lift);
      if (rb > 0.96) placed++;
      const ox = (p.cx - 540), oy = (p.cy - 1000);
      let tx = (ox * 0.07 + (p.ra - .5) * 46) * lift2, ty = (oy * 0.05 + (p.rb - .5) * 40 - 26) * lift2;
      let rot = (p.rr - .5) * 14 * lift2, sc = 1 + 0.045 * lift2;
      // hold drift
      const dr = Math.sin(lt * 5.2 + p.rr * 6.28) * 6 * lift;
      ty += dr; rot += Math.sin(lt * 3.7 + p.ra * 6.28) * 1.2 * lift;
      if (hero) {   // hero leaves the board and swings in from the right column
        const away = clamp(la) * (1 - clamp(rb));
        tx = 640 * oExpo(clamp((lt - 0.12) / 0.4)) * (1 - rb) + (p.ra - .5) * 20 * away;
        ty = -120 * Math.sin(Math.PI * clamp(1 - rb)) * clamp((lt - 0.12) / 0.3) + 10 * Math.sin(lt * 4) * away;
        rot = 24 * (1 - rb) * clamp((lt - 0.12) / 0.3); sc = 1 + 0.1 * clamp(1 - rb) * clamp(lt / 0.3);
      }
      const z = clamp(Math.max(lift, hero ? clamp(1 - rb) * clamp(lt / 0.3) : 0));
      p.sh.style.transform = `translate(${p.cx.toFixed(1)}px,${p.cy.toFixed(1)}px) translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)}) translate(${(-p.cx).toFixed(1)}px,${(-p.cy).toFixed(1)}px)`;
      p.sh.style.filter = z > 0.01 ? `drop-shadow(0 ${(6 + 26 * z).toFixed(1)}px ${(8 + 26 * z).toFixed(1)}px rgba(60,10,24,${(0.28 + 0.2 * z).toFixed(3)}))` : "none";
      p.sh.style.zIndex = hero ? 50 : String(1 + Math.round(z * 20));
      // seams: cut in at the start, fade once the puzzle is whole
      const seamA = oCubic(clamp(lt / 0.12)) * (1 - ioCubic(clamp((lt - 1.03) / 0.14)));
      p.seam.style.opacity = seamA.toFixed(3);
      p.seam.style.clipPath = `inset(0 ${(100 - 100 * oCubic(clamp((lt - (p.cy / 1920) * 0.05) / 0.1))).toFixed(2)}% 0 0)`;
      if (hero) { const fl = clamp((lt - 0.99) / 0.03) * (1 - clamp((lt - 1.02) / 0.2)); p.ring.style.opacity = (ioSine(fl) * 0.95).toFixed(3); }
    });
    s.board.style.opacity = clamp(liftMax * 3).toFixed(3);
    s.wrap.style.opacity = (1 - out).toFixed(3);
    // click: micro camera bump on the hero landing
    const bump = clamp((lt - 0.99) / 0.18);
    const b = Math.sin(bump * Math.PI) * (1 - bump);
    s.wrap.style.transform = b > 0.001 ? `scale(${(1 + 0.012 * b).toFixed(4)})` : "none";
    s.wrap.style.transformOrigin = "405px 960px";
    // counter tag
    const ta = k.env(0.22, 0.16, oExpo);
    fx(s.tag, ta, (1 - ta) * 6, `translateY(${((1 - ta) * 26).toFixed(1)}px)`);
    const done = lt > 0.99;
    txt(s.jn, `PIECE ${String(done ? 28 : Math.min(27, Math.max(0, placed))).padStart(2, "0")} / 28`);
    s.jd.style.background = done ? "var(--ember)" : "var(--rose-deep)";
    s.jd.style.boxShadow = done ? "0 0 10px rgba(255,90,31,.6)" : "none";
  },
});
