// Anagram: five porcelain letter tiles spell EARTH; the H lifts and arcs over the row while the others slide along,
// and they land as HEART.
FX.def("pk_anagram", {
  name: "Anagram", cat: "text",
  desc: "Five cream porcelain letter tiles drop in spelling EARTH; the H lifts off and arcs over the row while the others slide along beneath it, and they click down as HEART.",
  use: "Wordplay, reveals and 'look closer' beats: when the same ingredients make a different meaning.",
  needs: [],
  params: { from: "EARTH", to: "HEART" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -20, -0.5], ["pv-pop2", 0.06, -21, -0.2], ["pv-pop3", 0.1, -21, 0.1], ["pv-pop", 0.14, -21, 0.4], ["pv-pop2", 0.18, -21, 0.7],
    ["pv-whoosh", 0.34, -22, 0.4], ["pv-click", 0.72, -16, -0.6], ["pv-tick2", 0.76, -20, 0.3], ["pv-shimmer", 0.82, -24]],
  setup(L) {
    const P = this.params, from = [...P.from], to = [...P.to];
    // destination slot of each source tile (first unused match)
    const used = new Array(to.length).fill(false);
    const dst = from.map(c => { const j = to.findIndex((d, k) => d === c && !used[k]); used[j] = true; return j; });
    const TW = 142, TH = 160, GAP = 18, X0 = 540 - (from.length * TW + (from.length - 1) * GAP) / 2, Y = 1184;
    const pts = { E: 1, A: 1, R: 1, T: 1, H: 4, S: 1, L: 1, I: 1, N: 1, O: 1 };
    const tiles = from.map((c, i) => {
      const t = el("div", "abs", L.OV);
      t.style.cssText = `left:${X0}px;top:${Y}px;width:${TW}px;height:${TH}px;border-radius:20px;` +
        `background:linear-gradient(170deg,#FFFDF9 0%,#FBEEE6 55%,#F1DCD2 100%);`;
      t.innerHTML = `<div style="position:absolute;left:0;right:0;top:4px;text-align:center;font:400 128px/150px var(--serif);color:var(--wine);` +
        `text-shadow:0 1px 0 rgba(255,255,255,.9), 0 -1px 0 rgba(110,26,49,.25)">${c}</div>` +
        `<div style="position:absolute;right:16px;bottom:12px;font:500 20px var(--mono);color:var(--muted)">${pts[c] || 1}</div>` +
        `<div style="position:absolute;inset:0;border-radius:20px;box-shadow:inset 0 2px 0 rgba(255,255,255,.95), inset 0 -7px 0 rgba(201,112,127,.28), inset 0 0 0 1px rgba(110,26,49,.08)"></div>`;
      return t;
    });
    const gloss = tiles.map(t => { const g = el("div", "abs", t);
      g.style.cssText = "left:-80px;top:-20px;width:70px;height:220px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.75),rgba(255,255,255,0));";
      return g; });
    tiles.forEach(t => { t.style.overflow = "hidden"; });
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = `left:${X0}px;top:${Y - 62}px;display:flex;align-items:center;gap:14px;white-space:nowrap;`;
    lab.innerHTML = `<span class="label" style="color:var(--cream);font-weight:700;letter-spacing:.24em;text-shadow:0 2px 10px rgba(110,26,49,.45)">SAME FIVE LETTERS</span>` +
      `<span class="label" style="color:var(--cream);opacity:.9;text-shadow:0 2px 10px rgba(110,26,49,.45)">· NEW WORD</span>`;
    const under = el("div", "abs", L.OV);
    under.style.cssText = `left:${X0}px;top:${Y + TH + 22}px;width:${from.length * TW + (from.length - 1) * GAP}px;height:4px;border-radius:2px;background:var(--ember);transform-origin:0 50%;box-shadow:0 4px 14px rgba(255,90,31,.35);`;
    return { tiles, gloss, dst, lab, under, TW, GAP, X0, n: from.length };
  },
  frame(k, L, s) {
    const lt = k.lt, slot = s.TW + s.GAP;
    const ex = k.out(0.22, iCubic);
    s.tiles.forEach((t, i) => {
      // entry: drop in on a spring, staggered left to right
      const a = spring(lt - 0.04 * i, 0.62, 16);
      const j = s.dst[i], jump = Math.abs(j - i) > 1;
      let x = i * slot, y = (1 - a) * -90, r = 0, sc = 1, lift = 0;
      if (jump) {   // the travelling tile: lift, arc over the row, set down
        const p = ioCubic(clamp((lt - 0.34) / 0.38));
        x = lerp(i * slot, j * slot, p);
        lift = Math.sin(Math.PI * p);
        y += -lift * 210;
        r = -9 * Math.sin(Math.PI * p) * Math.sign(j - i) * -1;
        sc = 1 + 0.1 * lift;
      } else if (j !== i) {   // the others slide one slot along, just skimming the table
        const p = ioCubic(clamp((lt - 0.4) / 0.3));
        x = lerp(i * slot, j * slot, p);
        lift = 0.18 * Math.sin(Math.PI * p);
        y += -lift * 40;
      }
      // landing squash for every mover
      const land = j !== i ? clamp((lt - 0.72) / 0.16) : 0;
      const sq = land > 0 && land < 1 ? Math.sin(Math.PI * land) * 0.05 : 0;
      // exit: tiles tip forward and fall away, staggered
      const e = clamp(ex * 1.6 - (s.n - 1 - j) * 0.12);
      y += iCubic(e) * 160;
      const op = clamp(a * 3) * (1 - e);
      t.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(r + e * 8).toFixed(2)}deg) scale(${(sc * (1 + sq)).toFixed(4)},${(sc * (1 - sq)).toFixed(4)})`;
      t.style.opacity = op.toFixed(3);
      t.style.zIndex = jump ? 2 : 1;
      const sh = 0.24 + 0.1 * lift;
      t.style.boxShadow = `0 ${(10 + 40 * lift).toFixed(0)}px ${(22 + 50 * lift).toFixed(0)}px rgba(110,26,49,${sh.toFixed(3)}), 0 3px 6px rgba(110,26,49,.18)`;
      // light sweep once the word lands
      const gp = ioCubic(clamp((lt - 0.8 - j * 0.035) / 0.3));
      s.gloss[i].style.transform = `translateX(${(gp * 320).toFixed(1)}px) rotate(16deg)`;
      s.gloss[i].style.opacity = (gp > 0 && gp < 1 ? 1 : 0).toString();
    });
    const la = k.env(0.3, 0.18);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
    const u = oExpo(clamp((lt - 0.76) / 0.34));
    s.under.style.transform = `scaleX(${u.toFixed(4)})`;
    s.under.style.opacity = (1 - ex).toFixed(3);
  },
});
