// Calendar: a glass month card rises in, its days flip down into place, the past days are struck off one by one,
// and the big date gets a hand-drawn ember circle.
FX.def("calendar", {
  name: "Calendar", cat: "data",
  desc: "A glass month calendar rises in, its days flip down into place, the days count off one by one and the key date is circled in a hand-drawn ember ring.",
  use: "Launch dates, deadlines, 'mark your calendar', countdowns and 'day 17 of…' series.",
  needs: [],
  params: { month: "December", year: 2026, firstWeekday: 1, days: 31, target: 18, tag: "LAUNCH" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-tick", 0.08, -24, -0.3], ["pv-tick2", 0.18, -24, 0.3], ["pv-typing", 0.38, -24], ["pv-shimmer", 0.74, -18], ["pv-pop", 0.88, -18, 0.2]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:150px;top:1084px;width:780px;padding:34px 40px 30px;background:rgba(14,14,16,.76);border-radius:30px;";
    const head = el("div", "", card);
    head.style.cssText = "display:flex;justify-content:space-between;align-items:flex-end;";
    head.innerHTML = `<div style="font:400 76px/1 var(--serif);letter-spacing:-.02em;color:var(--ivory)">${P.month} <i style="color:var(--muted)">${P.year}</i></div>
      <div class="cnt" style="font:500 22px var(--mono);letter-spacing:.18em;color:var(--muted);padding-bottom:8px">DAY 00</div>`;
    const hr = el("div", "", card); hr.style.cssText = "height:1px;background:var(--hair);margin:22px 0 14px;";
    const wk = el("div", "", card); wk.style.cssText = "display:grid;grid-template-columns:repeat(7,100px);";
    wk.innerHTML = ["M", "T", "W", "T", "F", "S", "S"].map(d => `<div style="text-align:center;font:500 20px var(--mono);letter-spacing:.16em;color:var(--faint)">${d}</div>`).join("");
    const grid = el("div", "", card); grid.style.cssText = "position:relative;display:grid;grid-template-columns:repeat(7,100px);grid-auto-rows:60px;margin-top:8px;perspective:700px;";
    const cells = [];
    for (let i = 0; i < P.firstWeekday; i++) el("div", "", grid);
    for (let d = 1; d <= P.days; d++) {
      const c = el("div", "", grid);
      c.style.cssText = "position:relative;display:flex;align-items:center;justify-content:center;transform-origin:50% 0;backface-visibility:hidden;";
      c.innerHTML = `<span class="n" style="font:600 30px var(--sans);letter-spacing:-.01em;color:var(--ivory);font-variant-numeric:tabular-nums">${d}</span>
        <span class="x" style="position:absolute;left:31px;top:43px;width:44px;height:2px;background:var(--muted);transform:rotate(-34deg) scaleX(0);transform-origin:0 50%"></span>`;
      const idx = P.firstWeekday + d - 1;
      cells.push({ c, n: c.querySelector(".n"), x: c.querySelector(".x"), col: idx % 7, row: Math.floor(idx / 7), d });
    }
    // hand-drawn ring around the target date (a little more than one turn, slightly off-axis)
    const tc = cells[P.target - 1];
    const cx = tc.col * 100 + 50, cy = tc.row * 60 + 30;
    const pts = []; const r = rng(31);
    for (let i = 0; i <= 64; i++) { const a = -2.2 + (i / 64) * (Math.PI * 2 + 0.75);
      const rx = 52 + 4 * Math.sin(a * 2 + 0.6) + i * 0.08, ry = 38 + 3 * Math.cos(a * 3) - i * 0.03;
      pts.push(`${(cx + Math.cos(a) * rx + (r() - 0.5) * 0.8).toFixed(1)} ${(cy + Math.sin(a) * ry * 1.0 - Math.cos(a) * 4).toFixed(1)}`); }
    const svg = el("div", "abs", grid); svg.style.cssText = "left:0;top:0;width:700px;height:300px;pointer-events:none;";
    svg.innerHTML = `<svg width="700" height="300" style="overflow:visible"><path class="ring" d="M${pts.join(" L")}" fill="none" stroke="#FF5A1F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    head.style.position = "relative";
    const tag = el("div", "abs", head);
    tag.style.cssText = `right:0;bottom:4px;font:600 19px var(--mono);letter-spacing:.18em;color:var(--ink);background:var(--ember);padding:7px 11px 6px;border-radius:6px;white-space:nowrap;transform-origin:100% 50%;box-shadow:0 8px 24px rgba(255,90,31,.3)`;
    tag.textContent = `${P.target} ${String(P.month).slice(0, 3).toUpperCase()} · ${P.tag}`;
    const ring = svg.querySelector(".ring");
    return { card, cells, cnt: head.querySelector(".cnt"), ring, rlen: 0, tag, target: P.target };
  },
  frame(k, L, s) {
    const sp = spring(k.lt, 0.72, 15), ex = k.out(0.2, iCubic);
    fx(s.card, clamp(k.lt / 0.1) * (1 - ex), (1 - clamp(sp * 1.4)) * 10 + ex * 8,
      `translateY(${((1 - sp) * 140 + ex * 80).toFixed(1)}px) scale(${(0.96 + 0.04 * sp - 0.03 * ex).toFixed(4)})`);
    // day tiles flip down in a diagonal wave
    const strikeN = Math.floor(clamp((k.lt - 0.4) / 0.34) * (s.target - 1) + 1e-6);
    for (const c of s.cells) {
      const fp = spring(k.lt - 0.08 - (c.row + c.col) * 0.022, 0.6, 20);
      c.c.style.transform = `rotateX(${((1 - fp) * -95).toFixed(2)}deg)`;
      c.c.style.opacity = clamp(fp * 2.2).toFixed(3);
      const past = c.d <= strikeN;
      // each struck day: slash draws, number dims
      const st = past ? clamp((k.lt - 0.4 - (c.d - 1) * (0.34 / (s.target - 1))) / 0.06) : 0;
      c.x.style.transform = `rotate(-34deg) scaleX(${oCubic(st).toFixed(3)})`;
      c.n.style.color = past ? "var(--faint)" : (c.d === s.target ? "var(--ivory)" : "var(--ivory)");
      if (c.d === s.target) {
        const pop = Math.sin(clamp((k.lt - 0.74) / 0.16) * Math.PI);
        c.n.style.display = "inline-block"; c.n.style.transform = `scale(${(1 + 0.18 * pop).toFixed(3)})`;
      }
    }
    txt(s.cnt, k.lt < 0.4 ? "DAY 00" : `DAY ${String(Math.min(s.target - 1, strikeN)).padStart(2, "0")} / ${s.target}`);
    if (!s.rlen) s.rlen = s.ring.getTotalLength();
    const rp = ioCubic(clamp((k.lt - 0.74) / 0.22));
    s.ring.setAttribute("stroke-dasharray", `${s.rlen.toFixed(1)} ${s.rlen.toFixed(1)}`);
    s.ring.setAttribute("stroke-dashoffset", ((1 - rp) * s.rlen).toFixed(1));
    s.ring.style.opacity = rp > 0 ? 1 : 0;
    const tp = spring(k.lt - 0.9, 0.55, 20);  // the ring lands, the header counter becomes the date tag
    s.tag.style.opacity = clamp((k.lt - 0.9) / 0.05).toFixed(3);
    s.tag.style.transform = `translateY(${((1 - tp) * 14).toFixed(1)}px) scale(${(0.7 + 0.3 * tp).toFixed(3)})`;
    s.cnt.style.opacity = (1 - clamp((k.lt - 0.88) / 0.05)).toFixed(3);
  },
});
