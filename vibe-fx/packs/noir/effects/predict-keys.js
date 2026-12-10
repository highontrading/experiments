// Predict Keys: a dark glass keyboard rises, keycaps press as a phrase types itself, predictions slide in and one is tapped.
FX.def("predict-keys", {
  name: "Predict Keys", cat: "ui",
  desc: "A sculpted dark-glass keyboard rises over the floor; keycaps depress as a line types itself, autocomplete predictions slide in above and the ember one is tapped to finish the sentence.",
  use: "Hooks about writing, prompting or AI tools, or any line you want to feel 'typed' and completed for the viewer.",
  needs: [],
  // typed = what gets typed after prefix (the last word is the partial that pick completes); alts = the 2 side predictions
  params: { prefix: "Make it", typed: " look exp", pick: "expensive", alts: ["export", "expert"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-typing", 0.18, -19], ["pv-pop2", 0.42, -21, 0.2], ["pv-click", 0.66, -14], ["pv-chime", 0.72, -17]],
  setup(L) {
    const Q = this.params, alts = Array.isArray(Q.alts) ? Q.alts : [];
    const P = { prefix: String(Q.prefix), typed: String(Q.typed), pick: String(Q.pick), alts: [String(alts[0] ?? ""), String(alts[1] ?? "")] };
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:70px;top:930px;width:880px;height:640px;border-radius:44px;background:rgba(18,18,20,.74);padding:28px 22px 0;";
    // input line
    const inp = el("div", "abs", card);
    inp.style.cssText = "left:40px;right:40px;top:30px;height:96px;display:flex;align-items:center;white-space:nowrap;font:400 66px var(--serif);color:var(--ivory);letter-spacing:-.01em;";
    const tx = el("span", "", inp), done = el("i", "", inp), caret = el("span", "", inp);
    done.style.cssText = "font-style:italic;color:var(--ivory);position:relative;";
    caret.style.cssText = "display:inline-block;width:4px;height:62px;margin-left:6px;background:var(--ivory);border-radius:2px;";
    const ul = el("div", "abs", inp);
    ul.style.cssText = "left:0;top:84px;height:3px;width:0;background:var(--ivory);border-radius:2px;transform-origin:0 50%;";
    const lab = el("div", "abs label", card); lab.style.cssText += ";left:40px;top:2px;font-size:20px;";
    lab.innerHTML = "<span style='color:var(--ember)'>●</span>&nbsp; PREDICTIVE · ON";
    const hr = el("div", "abs", card); hr.style.cssText = "left:30px;right:30px;top:140px;height:1px;background:var(--hair);";
    // prediction bar
    const bar = el("div", "abs", card); bar.style.cssText = "left:22px;right:22px;top:154px;height:84px;display:flex;gap:12px;";
    const chips = [P.alts[0], P.pick, P.alts[1]].map((w, i) => {
      const c = el("div", "", bar);
      c.style.cssText = `flex:1;display:flex;align-items:center;justify-content:center;border-radius:20px;font:${i === 1 ? 700 : 500} 34px var(--sans);color:${i === 1 ? "var(--ivory)" : "var(--muted)"};` +
        (i === 1 ? "background:rgba(242,237,227,.08);border:1px solid var(--hair);" : "");
      el("span", "", c).textContent = w; c.style.whiteSpace = "nowrap"; return c; });
    // keys
    const rows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"], keys = {};
    const kb = el("div", "abs", card); kb.style.cssText = "left:22px;right:22px;top:256px;";
    const kw = 74, kh = 82, g = 10;
    const cap = (x, y, w, label, small) => {
      const k = el("div", "abs", kb);
      k.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${kh}px;border-radius:16px;display:flex;align-items:center;justify-content:center;` +
        `background:linear-gradient(180deg,#2B2B2F,#1D1D20);box-shadow:0 3px 0 rgba(0,0,0,.55), 0 8px 18px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.09);` +
        `font:${small ? "500 22px var(--mono)" : "600 34px var(--sans)"};letter-spacing:${small ? ".14em" : "0"};color:${small ? "var(--muted)" : "var(--bone)"};`;
      k.textContent = label; return k; };
    rows.forEach((r, ri) => {
      const n = r.length, rw = n * kw + (n - 1) * g, x0 = (836 - rw) / 2 + (ri === 2 ? 0 : 0);
      [...r].forEach((c, i) => { keys[c] = cap(x0 + i * (kw + g), ri * (kh + 12), kw, c); });
    });
    cap(0, 2 * (kh + 12), 118, "⇧", false); cap(718, 2 * (kh + 12), 118, "⌫", false);
    cap(0, 3 * (kh + 12), 150, "123", true);
    keys[" "] = cap(162, 3 * (kh + 12), 512, "SPACE", true);
    cap(686, 3 * (kh + 12), 150, "RETURN", true);
    const touch = el("div", "abs", card);
    touch.style.cssText = "width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:2px solid var(--ivory);left:440px;top:196px;";
    return { ul, P, card, tx, done, caret, chips, bar, keys, touch, lab, inp, fit: 0 };
  },
  frame(k, L, s) {
    const P = s.P, lt = k.lt;
    if (!s.fit && s.inp.offsetWidth) {   // a long line / long predictions shrink to fit (measured once fonts are loaded); defaults untouched
      s.fit = 1;
      const f = P.prefix + P.typed, a = f.lastIndexOf(" ");
      s.tx.textContent = f.slice(0, a + 1).replace(/ /g, "\u00a0"); s.done.textContent = P.pick;
      const w = s.tx.offsetWidth + s.done.offsetWidth + 10;
      if (w > 800) { const sc = 800 / w; s.inp.style.fontSize = `${(66 * sc).toFixed(1)}px`; s.caret.style.height = `${(62 * sc).toFixed(1)}px`; }
      s.chips.forEach((c, i) => { const cw = c.firstChild.offsetWidth; if (cw > 248) c.style.fontSize = `${(34 * 248 / cw).toFixed(1)}px`; });
    }
    const rise = spring(lt - 0.01, 0.72, 13), ex = k.out(0.2, iCubic);
    fx(s.card, clamp(rise * 2.2) * (1 - ex), ex * 10,
      `translateY(${((1 - rise) * 520 + ex * 260).toFixed(1)}px) scale(${(0.96 + 0.04 * clamp(rise) - 0.04 * ex).toFixed(4)})`);
    // typing: one char every 42 ms from 0.2 s
    const n = P.typed.length, T0 = 0.2, dt = n > 9 ? 0.336 / (n - 1) : 0.042;   // longer lines type faster, done before the tap
    const typedN = clamp(Math.floor((lt - T0) / dt) + 1, 0, n);
    const tap = 0.66, commit = lt >= tap + 0.05;
    const full = P.prefix + P.typed.slice(0, typedN);
    const sp0 = full.lastIndexOf(" "), cur = full.slice(sp0 + 1);
    const pred = commit || (cur.length > 0 && P.pick.startsWith(cur.toLowerCase()) && typedN > P.typed.lastIndexOf(" "));
    txt(s.tx, (pred ? full.slice(0, sp0 + 1) : full).replace(/ /g, "\u00a0"));
    txt(s.done, commit ? P.pick : (pred ? cur : ""));
    const cp = clamp((lt - tap - 0.05) / 0.25);
    s.done.style.color = commit ? `rgb(${Math.round(lerp(255, 242, oCubic(cp)))},${Math.round(lerp(90, 237, oCubic(cp)))},${Math.round(lerp(31, 227, oCubic(cp)))})` : "var(--ivory)";
    s.caret.style.opacity = (Math.floor(lt / 0.27) % 2 && typedN >= n && !commit) || (commit && Math.floor(lt / 0.27) % 2) ? "0" : "1";
    // underline sweeps under the committed word
    const up = ioCubic(clamp((lt - tap - 0.1) / 0.22));
    if (commit) { s.ul.style.left = s.done.offsetLeft + "px"; s.ul.style.width = s.done.offsetWidth + "px"; }
    s.ul.style.transform = `scaleX(${up.toFixed(4)})`; s.ul.style.opacity = commit ? "1" : "0";
    // keys depress
    for (const c in s.keys) {
      let idx = -1;
      for (let i = 0; i < n; i++) { const ch = P.typed[i].toUpperCase(); if (ch === c && lt >= T0 + i * dt) idx = i; }
      const a = idx < 0 ? 0 : 1 - clamp((lt - (T0 + idx * dt)) / 0.12);
      const kd = s.keys[c];
      kd.style.transform = `translateY(${(a * 3).toFixed(2)}px) scale(${(1 - 0.04 * a).toFixed(3)})`;
      kd.style.background = a > 0 ? `linear-gradient(180deg, rgba(242,237,227,${(0.18 + 0.7 * a).toFixed(3)}), rgba(217,210,197,${(0.1 + 0.7 * a).toFixed(3)}))` : "linear-gradient(180deg,#2B2B2F,#1D1D20)";
      kd.style.color = a > 0.4 ? "var(--ink)" : (c === " " ? "var(--muted)" : "var(--bone)");
    }
    // predictions slide in once "ex" is typed
    const pIn = T0 + (n - 2) * dt;
    s.chips.forEach((c, i) => {
      const sp = spring(lt - pIn - Math.abs(i - 1) * 0.04, 0.65, 16);
      fx(c, clamp(sp * 1.5), (1 - clamp(sp)) * 4, `translateY(${((1 - sp) * 26).toFixed(1)}px)`);
    });
    const tp = clamp((lt - tap) / 0.1);
    const mid = s.chips[1];
    mid.style.background = lt >= tap ? "var(--ember)" : "rgba(242,237,227,.08)";
    mid.style.borderColor = lt >= tap ? "var(--ember)" : "var(--hair)";
    mid.style.boxShadow = lt >= tap ? `0 10px 30px rgba(255,90,31,${(0.35 * (1 - clamp((lt - tap) / 0.4))).toFixed(3)})` : "none";
    mid.style.color = lt >= tap ? "#fff" : "var(--ivory)";
    mid.style.transform = `scale(${(1 - 0.07 * Math.sin(tp * Math.PI)).toFixed(3)})`;
    // touch ring
    const rp = clamp((lt - tap + 0.02) / 0.3);
    vis(s.touch, rp > 0 && rp < 1);
    s.touch.style.transform = `scale(${(0.35 + oExpo(rp) * 0.9).toFixed(3)})`; s.touch.style.opacity = ((1 - rp) * 0.9).toFixed(3);
  },
});
