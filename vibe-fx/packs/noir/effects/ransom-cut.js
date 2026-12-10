// Ransom Cut: a headline assembled from torn, cut-paper letters (varied stocks and typefaces) that slap down
// one by one with real paper shadows, boil like stop-motion, then get ripped away.
FX.def("ransom-cut", {
  name: "Ransom Cut", cat: "text",
  desc: "A headline assembles from torn cut-paper letters in mixed stocks and typefaces, each slapped down with a paper shadow, boiling like stop-motion before it is ripped away.",
  use: "Punchy, rebellious or 'breaking the rules' statements: zine energy that still looks art-directed.",
  needs: [],
  params: { line1: "CUT", line2: "THE NOISE" },   // line1: big letters (best 2-5), line2: smaller letters; long lines scale down to fit
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.02, -17, -0.3], ["pv-pop", 0.08, -20, 0.2], ["paper", 0.16, -19, -0.1], ["pv-pop2", 0.24, -21, 0.3],
        ["pv-pop3", 0.32, -21, -0.2], ["pv-thump", 0.44, -17], ["pv-swipe", 0.92, -17, 0.2]],
  setup(L) {
    // paper fibre texture, generated once (deterministic)
    const c = document.createElement("canvas"); c.width = c.height = 160;
    const g = c.getContext("2d"), im = g.createImageData(160, 160), r = rng(4242);
    for (let i = 0; i < im.data.length; i += 4) { const v = 120 + r() * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 34 + r() * 30; }
    g.putImageData(im, 0, 0);
    g.globalAlpha = 0.18; g.strokeStyle = "#000";
    for (let i = 0; i < 40; i++) { g.beginPath(); const x = r() * 160, y = r() * 160; g.moveTo(x, y); g.lineTo(x + (r() - .5) * 30, y + (r() - .5) * 8); g.stroke(); }
    const tex = c.toDataURL("image/png");
    // stocks: [paper, ink, font]
    const ST = {
      ivory: ["#F2EDE3", "#0A0A0B"], bone: ["#D9D2C5", "#0A0A0B"], news: ["#C9C3B7", "#1A1A1C"], ink: ["#121214", "#F2EDE3"],
      ember: ["#FF5A1F", "#0A0A0B"], kraft: ["#B49A78", "#141416"], coal: ["#26262A", "#F2EDE3"],
    };
    const F = {
      serif: "400 VAR var(--serif)", serifI: "italic 400 VAR var(--serif)", cond: "400 VAR Condensed", mono: "700 VAR var(--mono)",
      dm: "400 VAR DMSerif", fr: "italic 400 VAR Fraunces", sans: "800 VAR 'Inter Display'",
    };
    // letters: [char, stock, font, size, rot]
    // per-letter looks are cycled over the line's characters (the defaults reproduce the original "CUT" / "THE NOISE")
    const S1 = [["ink", "serifI", 250, -6], ["ivory", "cond", 230, 4], ["ember", "dm", 250, -3]];
    const S2 = [["bone", "mono", 96, 5], ["kraft", "serif", 106, -4], ["coal", "fr", 102, 3], ["ivory", "cond", 110, -5], ["ink", "serifI", 112, 4],
                ["news", "sans", 96, -2], ["ivory", "dm", 108, 6], ["bone", "cond", 100, -4]];
    const letters = (str, sty) => { let j = 0; return [...String(str)].map(ch => ch === " " ? [" "] : [ch, ...sty[j++ % sty.length]]); };
    const L1 = letters(this.params.line1, S1), L2 = letters(this.params.line2, S2);
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const rows = [];
    const mkLine = (letters, top, gap) => {
      const row = el("div", "abs", wrap); rows.push(row);
      row.style.cssText = `left:0;width:1080px;top:${top}px;display:flex;justify-content:center;align-items:center;gap:${gap}px;`;
      return letters.map(([ch, st, f, size, rot], i) => {
        if (ch === " ") { el("div", "", row).style.width = "26px"; return null; }
        const [paper, ink] = ST[st];
        const chip = el("div", "", row);
        const rr = rng(ch.charCodeAt(0) * 31 + i * 7 + top);
        // torn polygon
        const pts = []; const n = 7;
        for (let j = 0; j <= n; j++) pts.push([j / n * 100, rr() * 5]);
        for (let j = 1; j <= n; j++) pts.push([100 - rr() * 4, j / n * 100]);
        for (let j = n - 1; j >= 0; j--) pts.push([j / n * 100, 100 - rr() * 5]);
        for (let j = n - 1; j >= 1; j--) pts.push([rr() * 4, j / n * 100]);
        const pad = Math.round(size * (0.14 + rr() * 0.1));
        chip.style.cssText = `position:relative;flex:none;display:flex;align-items:center;justify-content:center;` +
          `padding:${Math.round(pad * 0.55)}px ${pad}px ${Math.round(pad * 0.45)}px;background:${paper};color:${ink};` +
          `font:${F[f].replace("VAR", size + "px")};line-height:.9;margin-top:${Math.round((rr() - .5) * 26)}px;`;
        const lt = el("span", "", chip); lt.style.cssText = "position:relative;z-index:1"; lt.textContent = ch;
        chip.insertAdjacentHTML("beforeend", `<i style="position:absolute;inset:0;background:url(${tex});mix-blend-mode:multiply;opacity:.9"></i>` +
          `<i style="position:absolute;inset:0;background:linear-gradient(${Math.round(rr() * 180)}deg,rgba(255,255,255,.10),transparent 45%,rgba(0,0,0,.10))"></i>`);
        chip.style.clipPath = `polygon(${pts.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`;
        // the shadow lives on a parent so clip-path does not cut it
        const holder = el("div", "", row);
        holder.style.cssText = "flex:none;filter:drop-shadow(0 10px 14px rgba(0,0,0,.5)) drop-shadow(0 2px 2px rgba(0,0,0,.35));";
        holder.appendChild(chip);
        return { holder, chip, rot, rr: rr() };
      }).filter(Boolean);
    };
    const a = mkLine(L1, 1120, 10), b = mkLine(L2, 1390, 4);
    // a strip of translucent tape across the ember chip
    const tc = a[Math.min(2, a.length - 1)] || b[0];
    if (tc) { const tape = el("div", "abs", tc.holder);
    tape.style.cssText = "left:18%;top:-26px;width:110px;height:46px;background:rgba(242,237,227,.42);transform:rotate(14deg);box-shadow:0 1px 3px rgba(0,0,0,.15);z-index:2;";
    tc.holder.style.position = "relative"; }
    const all = a.concat(b);
    return { tex, all, rows, fit: 0, stg: all.length > 11 ? 0.45 / (all.length - 1) : 0.045 };   // long headlines land faster
  },
  frame(k, L, s) {
    L.need(s.tex);
    const lt = k.lt, d = k.d;
    if (!s.fit && s.rows[0].offsetWidth) {   // lines wider than the frame scale down to fit (measured once fonts are loaded); defaults untouched
      s.fit = 1;
      s.rows.forEach(r => { const cs = [...r.children], w = cs.reduce((a, c) => a + c.offsetWidth, 0) + parseFloat(r.style.gap) * (cs.length - 1);
        if (w > 940) { r.style.transformOrigin = "50% 50%"; r.style.transform = `scale(${(940 / w).toFixed(4)})`; } });
    }
    const boil = Math.floor(lt * 12);           // stop-motion boil at 12 fps
    s.all.forEach((c, i) => {
      const t0 = 0.03 + i * s.stg;
      const sp = spring(lt - t0, 0.5, 20);       // slap down: big -> settles with overshoot
      const on = lt >= t0;
      const br = rng(boil * 97 + i * 13);
      const bj = (br() - 0.5) * 1.6, bx = (br() - 0.5) * 2.2;
      // exit: ripped away upward / sideways, staggered from the last letter
      const eo = clamp((lt - (d - 0.26) - (s.all.length - 1 - i) * 0.008) / 0.16);
      const ex = iCubic(eo);
      const dir = i % 2 ? 1 : -1;
      const sc = lerp(1.9, 1, sp) * (1 - 0.15 * ex);
      const rot = c.rot + (1 - sp) * dir * 14 + bj * (lt > t0 + 0.2 ? 1 : 0) + ex * dir * 40;
      const tx = bx * (lt > t0 + 0.2 ? 1 : 0) + ex * dir * 240, ty = -ex * 520;
      c.holder.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      c.holder.style.opacity = on ? (clamp((lt - t0) / 0.03) * (1 - clamp(eo * 1.3))).toFixed(3) : "0";
      // shadow tightens as the paper lands
      const lift = 1 - clamp(sp);
      c.holder.style.filter = `drop-shadow(0 ${(10 + 40 * Math.abs(lift)).toFixed(1)}px ${(14 + 30 * Math.abs(lift)).toFixed(1)}px rgba(0,0,0,.5)) drop-shadow(0 2px 2px rgba(0,0,0,.35))` + (ex > 0.05 ? ` blur(${(ex * 6).toFixed(2)}px)` : "");
    });
    // slight dim of the room so paper reads
    L.video({ filter: `brightness(${(1 - 0.12 * k.env(0.2, 0.2)).toFixed(3)})` });
  },
});
