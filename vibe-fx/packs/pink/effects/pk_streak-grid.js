// Streak Grid: a contribution / streak calendar fills week by week beside him, the streak counter climbs to 48 days.
FX.def("pk_streak-grid", {
  name: "Streak Grid", cat: "data",
  desc: "A cream calendar card rises over his legs and a contribution grid fills week by week in blush-to-claret shades while a serif counter climbs to '48 day streak', ending on today's ember square with a soft pulse.",
  use: "Consistency, habits, 'day 48' posts and progress recaps: whenever showing up every day is the point.",
  needs: [],
  params: { days: 48, label: "day streak", month: "DEC 2026" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-typing", 0.14, -24], ["pv-tick", 0.3, -24, -0.2], ["pv-tick2", 0.48, -24, 0.2], ["pv-chime", 0.76, -17, 0.3], ["pv-reverse", 1.02, -23]],
  setup(L) {
    const P = this.params;
    const COLS = 21, ROWS = 7, CS = 27, GAP = 7, TODAY_ROW = 3;
    const card = el("div", "abs card", L.OV);
    card.style.cssText += `;left:108px;top:1092px;width:864px;height:496px;border-radius:30px;padding:34px 44px 0 44px;`;
    card.innerHTML = `
      <div style="display:flex;align-items:flex-end;justify-content:space-between">
        <div style="display:flex;align-items:baseline;gap:16px">
          <div class="num" style="font:400 104px/0.8 var(--serif);color:var(--ink);letter-spacing:-.02em;min-width:110px">0</div>
          <div style="font:italic 400 54px/1 var(--serif);color:var(--wine)">${P.label}</div>
        </div>
        <div style="text-align:right;font:500 20px/1.6 var(--mono);letter-spacing:.18em;color:var(--muted)">${P.month}<br><span style="color:var(--ink)">BEST · ${P.days} D</span></div>
      </div>
      <div style="height:1px;background:var(--hair);margin:20px 0 0"></div>`;
    const grid = el("div", "abs", card);
    const gx = 44 + 64, gy = 206;
    grid.style.cssText = `left:${gx}px;top:${gy}px;width:${COLS * (CS + GAP)}px;height:${ROWS * (CS + GAP)}px;`;
    const dl = el("div", "abs", card);
    dl.style.cssText = `left:44px;top:${gy}px;font:500 20px var(--mono);color:var(--faint);letter-spacing:.1em;`;
    ["M", "", "W", "", "F", "", ""].forEach((d, i) => { const s = el("div", "abs", dl, d); s.style.cssText = `left:0;top:${i * (CS + GAP) + 2}px;`; });
    const total = (COLS - 1) * ROWS + TODAY_ROW + 1;    // cells up to today
    const r = rng(48);
    const cells = [];
    const COL = ["rgba(42,11,20,.06)", "#F4CCD2", "#E39AA7", "#C9707F", "#8E2440"];
    for (let c = 0; c < COLS; c++) for (let rr = 0; rr < ROWS; rr++) {
      const i = c * ROWS + rr, fut = i >= total, fromEnd = total - 1 - i;
      let lv = 0;
      if (!fut) { if (fromEnd < P.days) lv = 1 + Math.min(3, Math.floor(r() * 2.2 + (1 - fromEnd / P.days) * 2.2)); else lv = r() < 0.45 ? 0 : 1 + Math.floor(r() * 2.2); }
      const d = el("div", "abs", grid);
      d.style.cssText = `left:${c * (CS + GAP)}px;top:${rr * (CS + GAP)}px;width:${CS}px;height:${CS}px;border-radius:7px;`;
      if (fut) d.style.cssText += "border:1.5px dashed rgba(42,11,20,.16);";
      else d.style.background = COL[0];
      cells.push({ d, c, rr, lv, fut, today: i === total - 1 });
    }
    const today = cells.find(x => x.today);
    today.d.style.background = "#FF5A1F";
    today.d.style.boxShadow = "0 4px 12px rgba(255,90,31,.45)";
    const ring = el("div", "abs", grid);
    ring.style.cssText = `left:${today.c * (CS + GAP) - 6}px;top:${today.rr * (CS + GAP) - 6}px;width:${CS + 12}px;height:${CS + 12}px;border-radius:11px;border:2px solid #FF5A1F;`;
    // month labels
    const mt = el("div", "abs", card);
    mt.style.cssText = `left:${gx}px;top:${gy - 30}px;width:${COLS * (CS + GAP)}px;font:500 20px var(--mono);letter-spacing:.14em;color:var(--muted);`;
    [["AUG", 2], ["SEP", 7], ["OCT", 11], ["NOV", 15], ["DEC", 19]].forEach(([m, c]) => { const s = el("div", "abs", mt, m); s.style.left = `${c * (CS + GAP)}px`; });
    const ml = el("div", "abs", card);
    ml.style.cssText = `left:${gx}px;top:${gy + ROWS * (CS + GAP) + 6}px;width:${COLS * (CS + GAP) - GAP}px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted);`;
    const lg = el("div", "abs", ml);
    lg.style.cssText = "right:0;top:0;display:flex;align-items:center;gap:6px;";
    lg.innerHTML = `<span style="margin-right:6px">LESS</span>` + COL.map(c => `<i style="width:18px;height:18px;border-radius:5px;background:${c}"></i>`).join("") + `<span style="margin-left:6px">MORE</span>`;
    return { card, num: card.querySelector(".num"), cells, ring, total, COL };
  },
  frame(k, L, s) {
    const lt = k.lt, P = this.params;
    const ci = k.inn(0.32, oExpo), ex = k.out(0.18, iCubic);
    fx(s.card, Math.min(1, ci * 1.6) * (1 - ex), (1 - ci) * 8 + ex * 6,
      `translateY(${((1 - ci) * 90 + ex * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * ci - 0.03 * ex).toFixed(4)})`);
    // fill: column by column (a week at a time), each square pops on a little spring
    const F0 = 0.14, FD = 0.58, n = s.total;
    let filled = 0;
    s.cells.forEach(x => {
      if (x.fut) return;
      const i = x.c * 7 + x.rr, t0 = F0 + (i / n) * FD;
      const sp = spring(lt - t0, 0.6, 22);
      const on = lt >= t0;
      if (!x.today) x.d.style.background = on ? s.COL[x.lv] : s.COL[0];
      x.d.style.transform = on ? `scale(${lerp(0.4, 1, sp).toFixed(3)})` : "scale(1)";
      if (x.today) { x.d.style.opacity = on ? "1" : "0"; }
      if (on && i > n - 1 - P.days) filled++;
    });
    // counter follows the streak cells as they land
    txt(s.num, String(filled));
    // today's ember ring pulses once it lands
    const rt = lt - (F0 + FD);
    const rp = clamp(rt / 0.5);
    s.ring.style.opacity = (rt > 0 ? (1 - rp) * 0.9 : 0).toFixed(3);
    s.ring.style.transform = `scale(${(1 + oCubic(rp) * 0.7).toFixed(3)})`;
    s.num.style.color = rt > 0 && rt < 0.25 ? "var(--wine)" : "var(--ink)";
  },
});
