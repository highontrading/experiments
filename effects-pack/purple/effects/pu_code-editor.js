// Code Editor: a glass code editor types a few lines that style him; each line applies live (saffron rim light, halo).
FX.def("pu_code-editor", {
  name: "Code Editor", cat: "ui",
  desc: "A glass code editor slides up and types a few lines of 'style code'; as each line lands it applies live: a saffron rim light wraps his silhouette and a soft halo blooms behind him.",
  use: "Tech, AI and creator-tool content, or any 'I can program my look / my content' beat.",
  needs: ["cut"],
  params: { file: "subject.vibe", color: "#FFB547" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-typing", 0.16, -19], ["pv-glow", 0.5, -16, 0.1], ["pv-shimmer", 0.68, -19], ["pv-chime", 0.82, -20], ["pv-whoosh", 0.98, -20]],
  setup(L) {
    // halo behind him
    const halo = el("div", "abs", L.IB);
    halo.style.cssText = "left:140px;top:250px;width:800px;height:1100px;border-radius:50%;" +
      "background:radial-gradient(closest-side,rgba(245,241,250,.42),rgba(185,168,242,.22) 45%,rgba(185,168,242,0) 100%);";
    // editor window
    const win = el("div", "abs", L.OV);
    win.style.cssText = "left:84px;top:1156px;width:872px;border-radius:30px;overflow:hidden;" +
      "background:linear-gradient(180deg,rgba(29,22,64,.82),rgba(18,13,40,.86));border:1px solid rgba(245,241,250,.16);" +
      "backdrop-filter:blur(26px) saturate(1.2);-webkit-backdrop-filter:blur(26px) saturate(1.2);" +
      "box-shadow:0 40px 90px rgba(8,4,28,.6),0 10px 26px rgba(8,4,28,.4),inset 0 1px 0 rgba(255,255,255,.08);";
    const C = { k: "#B9A8F2", id: "#F5F1FA", p: "#DCD3F0", pu: "rgba(245,241,250,.45)", n: "#B9A8F2", fn: "#F5F1FA", s: "#FFB547" };
    // token lines: [text, colourKey]
    const LINES = [
      [["const ", "k"], ["me", "id"], [" = ", "pu"], ["scene", "id"], [".", "pu"], ["subject", "fn"], ["();", "pu"]],
      [["me", "id"], [".", "pu"], ["rimLight", "p"], [" = ", "pu"], ['"#FFB547"', "s"], [";", "pu"]],
      [["me", "id"], [".", "pu"], ["halo", "p"], [" = ", "pu"], ["0.8", "n"], [";", "pu"]],
      [["render", "fn"], ["(", "pu"], ["me", "id"], [");", "pu"]],
    ];
    win.innerHTML = `
      <div style="height:66px;display:flex;align-items:center;padding:0 26px;gap:12px;border-bottom:1px solid rgba(245,241,250,.10);background:rgba(245,241,250,.03)">
        <span style="width:13px;height:13px;border-radius:50%;background:rgba(245,241,250,.28)"></span>
        <span style="width:13px;height:13px;border-radius:50%;background:rgba(245,241,250,.18)"></span>
        <span style="width:13px;height:13px;border-radius:50%;background:rgba(245,241,250,.12)"></span>
        <span style="margin-left:22px;font:500 21px var(--mono);letter-spacing:.06em;color:var(--ivory)">subject.vibe</span>
        <span style="font:500 19px var(--mono);letter-spacing:.14em;color:var(--muted);margin-left:auto">TS · UTF-8</span>
      </div>
      <div class="code" style="padding:22px 30px 18px 26px;font:500 31px/52px var(--mono);white-space:pre;letter-spacing:0"></div>
      <div style="height:58px;display:flex;align-items:center;padding:0 28px;gap:14px;border-top:1px solid rgba(245,241,250,.10);font:500 19px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--muted)">
        <span class="sd" style="width:9px;height:9px;border-radius:50%;background:var(--lilac)"></span><span class="st">Typing…</span>
        <span style="margin-left:auto" class="ln">Ln 1, Col 1</span></div>`;
    const code = win.querySelector(".code");
    const rows = LINES.map((toks, i) => {
      const r = el("div", "", code);
      r.style.cssText = "position:relative;display:flex;";
      const num = el("span", "", r, String(i + 1));
      num.style.cssText = "width:54px;color:rgba(245,241,250,.26);";
      const body = el("span", "", r);
      const spans = toks.map(([t, c]) => { const sp = el("span", "", body); sp.style.color = C[c]; sp.dataset.full = t; return sp; });
      const hl = el("div", "abs", r);
      hl.style.cssText = "left:-26px;right:-30px;top:0;height:52px;background:rgba(185,168,242,.08);border-left:3px solid rgba(185,168,242,.7);";
      return { r, spans, len: toks.reduce((a, [t]) => a + t.length, 0), hl, body };
    });
    // saffron swatch after the colour string
    const sw = el("span", "", rows[1].body);
    sw.style.cssText = "display:inline-block;width:24px;height:24px;border-radius:6px;background:#FFB547;margin-left:16px;vertical-align:-3px;box-shadow:0 0 18px rgba(255,181,71,.55);";
    const caret = el("span", "", null);
    caret.style.cssText = "display:inline-block;width:3px;height:36px;background:var(--ivory);vertical-align:-7px;margin-left:2px;";
    return { halo, win, rows, sw, caret, st: win.querySelector(".st"), sd: win.querySelector(".sd"), ln: win.querySelector(".ln") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = k.out(0.18, iCubic);
    // window entrance: spring up
    const sp = spring(lt, 0.78, 15);
    fx(s.win, clamp(lt / 0.12) * (1 - ex), (1 - clamp(lt / 0.16)) * 8 + ex * 6,
      `translateY(${((1 - sp) * 120 + ex * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * Math.min(sp, 1.02) - ex * 0.03).toFixed(4)})`);
    // typing schedule (seconds after t0) per line
    const T0 = [0.16, 0.36, 0.56, 0.7], CPS = [150, 120, 110, 110];
    let curRow = 0, curCol = 0, allDone = true;
    s.rows.forEach((r, i) => {
      const n = Math.floor(clamp((lt - T0[i]) * CPS[i], 0, r.len));
      if (lt >= T0[i]) { curRow = i; curCol = n; }
      if (n < r.len) allDone = false;
      let left = n;
      for (const spn of r.spans) { const f = spn.dataset.full; const m = Math.max(0, Math.min(f.length, left)); left -= m; txt(spn, f.slice(0, m)); }
      r.hl.style.opacity = (lt >= T0[i] && (i === 3 ? true : lt < T0[i + 1]) ? 1 : 0).toFixed(2);
    });
    // caret lives at the end of the current row
    const row = s.rows[curRow];
    if (s.caret.parentNode !== row.body) row.body.appendChild(s.caret);
    s.caret.style.opacity = (Math.floor(lt * 4) % 2 === 0 || curCol < row.len ? 1 : 0.15).toFixed(2);
    // swatch pops when line 2 completes
    const t2 = T0[1] + s.rows[1].len / CPS[1];
    const swp = spring(lt - t2, 0.5, 20);
    s.sw.style.transform = `scale(${clamp(swp, 0, 1.3).toFixed(3)})`;
    s.sw.style.opacity = (lt > t2 ? 1 : 0).toFixed(2);
    // status bar
    const tEnd = T0[3] + s.rows[3].len / CPS[3];
    const done = lt > tEnd + 0.03;
    txt(s.st, done ? "Applied · 14 ms" : "Typing…");
    s.st.style.color = done ? "var(--ivory)" : "var(--muted)";
    s.sd.style.background = done ? "var(--ivory)" : "var(--lilac)";
    s.sd.style.boxShadow = done ? "0 0 12px rgba(245,241,250,.8)" : "none";
    txt(s.ln, `Ln ${curRow + 1}, Col ${curCol + 1}`);
    // ---- live application on him
    const rim = clamp((lt - t2) / 0.16) * (1 - ex);
    const t3 = T0[2] + s.rows[2].len / CPS[2];
    const hal = oCubic(clamp((lt - t3) / 0.25)) * (1 - ex);
    if (rim > 0.002 || hal > 0.002) {
      L.cut(true, { filter: `drop-shadow(-5px -2px 2px rgba(255,181,71,${(0.95 * rim).toFixed(3)})) drop-shadow(-12px 0 22px rgba(255,181,71,${(0.4 * rim).toFixed(3)})) brightness(${(1 + 0.05 * hal).toFixed(3)})` });
    }
    const hb = 1 + 0.03 * Math.sin(lt * 9);
    fx(s.halo, hal * 0.95, 0, `scale(${((0.85 + 0.15 * hal) * hb).toFixed(4)})`);
  },
});
