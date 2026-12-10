// Stat Bars: a game-style character card locks onto him and three segmented stat bars (STYLE, AURA, DRIP) fill
// with counting numbers; DRIP overflows to an ember MAX.
FX.def("stat-bars", {
  name: "Stat Bars", cat: "data",
  desc: "Selection brackets lock onto their head and a glass character card slides up; segmented STYLE, AURA and DRIP bars fill in a stagger with counting values, and DRIP overflows to an ember MAX.",
  use: "Rating or flexing moments: outfit checks, product specs, 'stats' of a person, place or thing.",
  needs: ["head"],
  // stats: 1-5 [label, value 0..100] rows; a value of 100 overflows to an ember MAX. level: the LEVEL counter's final value
  params: { stats: [["STYLE", 92], ["AURA", 88], ["DRIP", 100]], name: "The Muse", level: 99 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-click", 0.08, -19], ["pv-tick", 0.24, -21, -0.2], ["pv-tick2", 0.34, -21, 0], ["pv-tick", 0.44, -21, 0.2], ["pv-riser", 0.36, -25], ["pv-glow", 0.72, -16], ["pv-reverse", 1.0, -21]],
  setup(L) {
    const P = this.params, NSEG = 20;
    const stats = P.stats.slice(0, 5).map(([nm, v]) => [String(nm), clamp(+v || 0, 0, 100)]);
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    // name: last word in italic (as in the HUD)
    const nw = String(P.name).trim().split(/\s+/), nLast = nw.pop(), nHead = nw.join(" ");
    // head brackets
    const br = el("div", "abs", L.OV);
    br.style.cssText = "left:0;top:0;width:0;height:0;";
    const cs = [0, 1, 2, 3].map(i => { const c = el("div", "abs", br); const b = "3px solid var(--ivory)";
      c.style.cssText = `width:34px;height:34px;${i < 2 ? "border-top:" + b : "border-bottom:" + b};${i % 3 === 0 ? "border-left:" + b : "border-right:" + b};`; return c; });
    const tag = el("div", "abs", br);
    tag.style.cssText = "font:700 20px var(--mono);letter-spacing:.16em;color:var(--ink);background:var(--ivory);padding:5px 10px;border-radius:5px;white-space:nowrap;";
    tag.textContent = "P1 · SELECTED";
    const lead = el("div", "abs", L.OV);
    lead.style.cssText = "left:0;top:0;width:2px;background:linear-gradient(180deg,rgba(242,237,227,.6),rgba(242,237,227,.15));transform-origin:0 0;";
    // card
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += `;left:90px;top:1150px;width:870px;height:${384 + (stats.length - 3) * 56}px;border-radius:30px;background:rgba(14,14,16,.7);padding:34px 40px;`;
    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div><div style="font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);display:flex;align-items:center;gap:12px"><span class="dot" style="width:9px;height:9px"></span>CHARACTER · 01</div>
        <div class="nm" style="font:400 76px/1.05 var(--serif);color:var(--ivory);margin-top:6px;white-space:nowrap">${nHead ? esc(nHead) + " " : ""}<i>${esc(nLast)}</i></div></div>
        <div style="text-align:right"><div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">LEVEL</div>
        <div class="lv" style="font:400 88px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em">1</div></div></div>
      <div class="rows" style="margin-top:26px;display:flex;flex-direction:column;gap:26px"></div>`;
    const rowsEl = card.querySelector(".rows");
    const rows = stats.map(([nm, v], r) => { const row = el("div", "", rowsEl);
      row.style.cssText = "display:flex;align-items:center;gap:22px;height:30px;";
      row.innerHTML = `<div class="lb" style="width:120px;font:500 24px var(--mono);letter-spacing:.2em;color:var(--bone);white-space:nowrap">${esc(nm)}</div>
        <div class="seg" style="flex:1;display:flex;gap:6px;height:22px"></div>
        <div class="num" style="width:90px;text-align:right;font:700 28px var(--mono);letter-spacing:.04em;color:var(--ivory)">0</div>`;
      const sg = row.querySelector(".seg");
      const segs = [...Array(NSEG)].map(() => { const d = el("div", "", sg); d.style.cssText = "flex:1;border-radius:3px;background:rgba(242,237,227,.1);"; return d; });
      return { row, segs, num: row.querySelector(".num"), v, drip: v >= 100 }; });
    // fit, measured on the first frame (the web fonts are not loaded yet during setup); default copy is untouched:
    // the name shrinks only if wider than the space left of LEVEL, the label column widens (up to 260 px) before its type shrinks
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d");
      const mw = (t, f) => { g.font = f; return g.measureText(t).width; };
      const nameW = (nHead ? mw(nHead + " ", '400 76px "Serif"') : 0) + mw(nLast, 'italic 400 76px "Serif"');
      if (nameW > 600) card.querySelector(".nm").style.fontSize = (76 * 600 / nameW).toFixed(1) + "px";
      const labW = Math.max(...stats.map(([nm]) => mw(nm, '500 24px "Mono"') + 4.8 * nm.length));
      if (labW > 120) card.querySelectorAll(".lb").forEach(d => { d.style.width = Math.min(260, labW).toFixed(1) + "px";
        if (labW > 260) d.style.fontSize = (24 * 260 / labW).toFixed(1) + "px"; });
    };
    return { fit, br, cs, tag, lead, card, rows, lv: card.querySelector(".lv"), NSEG, level: Math.max(1, Math.round(+P.level || 1)) };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt, [hx, ht, hw, chin] = k.head;
    const out = k.out(0.2, iCubic);
    // brackets snap onto the head
    const bp = oExpo(clamp((lt - 0.04) / 0.2));
    const pad = (1 - bp) * 70;
    const x0 = hx - hw * 1.55 - pad, x1 = hx + hw * 1.55 + pad, y0 = ht - 8 - pad, y1 = chin + 22 + pad;
    [[x0, y0], [x1 - 34, y0], [x1 - 34, y1 - 34], [x0, y1 - 34]].forEach(([x, y], i) => s.cs[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);
    s.tag.style.transform = `translate(${(x1 + 16).toFixed(1)}px,${(y0 + 4).toFixed(1)}px)`;
    s.tag.style.opacity = clamp((lt - 0.14) / 0.08).toFixed(3);
    fx(s.br, Math.min(clamp((lt - 0.04) / 0.08), 1 - out), out * 4, `scale(${(1 + 0.04 * out).toFixed(4)})`);
    // leader from bracket to card
    const lp = ioCubic(clamp((lt - 0.16) / 0.22));
    const lx = x1 - 2, ly = y1, ly2 = 1150;
    s.lead.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px)`;
    s.lead.style.height = Math.max(0, (ly2 - ly) * lp).toFixed(1) + "px";
    s.lead.style.opacity = (0.9 * (1 - out)).toFixed(3);
    // card
    const ci = spring(lt - 0.06, 0.74, 14);
    fx(s.card, Math.min(clamp(ci * 2.5), 1 - out), out * 8, `translateY(${((1 - ci) * 200 + out * 120).toFixed(1)}px)`);
    // bars
    let tot = 0;
    s.rows.forEach((r, i) => {
      const t0 = 0.22 + i * (s.rows.length > 3 ? 0.24 / (s.rows.length - 1) : 0.12);
      const f = r.drip ? ioCubic(clamp((lt - t0) / 0.44)) : oCubic(clamp((lt - t0) / 0.36));
      const val = r.v * f;
      tot += val;
      const lit = val / 100 * s.NSEG;
      const max = r.drip && f >= 1;
      const flash = max ? Math.exp(-(lt - (t0 + 0.44)) * 8) : 0;
      r.segs.forEach((d, j) => { const a = clamp(lit - j);
        d.style.background = a > 0 ? (r.drip ? `rgba(255,90,31,${(0.25 + 0.75 * a).toFixed(3)})` : `rgba(242,237,227,${(0.12 + 0.83 * a).toFixed(3)})`) : "rgba(242,237,227,.1)";
        d.style.boxShadow = r.drip && a > 0 ? `0 0 ${(8 + 22 * flash).toFixed(1)}px rgba(255,90,31,${(0.35 + 0.5 * flash).toFixed(3)})` : "none";
        d.style.transform = a > 0 && a < 1 ? `scaleY(${(1 + 0.3 * (1 - a)).toFixed(3)})` : "none"; });
      txt(r.num, max ? "MAX" : String(Math.round(val)));
      r.num.style.color = max ? "var(--ember)" : "var(--ivory)";
      r.num.style.transform = `scale(${(1 + 0.25 * flash).toFixed(3)})`;
    });
    txt(s.lv, String(Math.max(1, Math.round(s.level * ioCubic(clamp((lt - 0.16) / 0.6))))));
  },
});
