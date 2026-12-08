// Morse Code: dots and dashes tap across the backdrop in true Morse rhythm while a copper signal lamp blinks with
// them, then each letter group collapses and decodes into a big serif word.
FX.def("sc_morse", {
  name: "Morse Code", cat: "text",
  desc: "Graphite dots and dashes tap across the backdrop in real Morse rhythm with a blinking copper signal lamp, then each letter group collapses and decodes, one by one, into a big serif word with its transcription beneath.",
  use: "Hidden messages, 'reading between the lines', teasers and reveals, or any single word that should feel like a signal.",
  needs: [],
  params: { word: "CALM" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-tick", 0.08, -23, -0.4], ["pv-tick2", 0.15, -24, -0.4], ["pv-tick", 0.22, -23, -0.3], ["pv-tick2", 0.3, -24, -0.3], ["pv-tick", 0.38, -23, -0.2], ["pv-tick2", 0.46, -24, -0.2],
    ["pv-pop3", 0.58, -21, -0.3], ["pv-pop3", 0.64, -21, -0.3], ["pv-pop3", 0.7, -21, -0.3], ["pv-chime", 0.76, -19, -0.3], ["pv-swipe", 1.0, -22, -0.3]],
  setup(L) {
    const P = this.params;
    const CODE = { A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--", N: "-.", O: "---",
      P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--.." };
    const letters = [...P.word.toUpperCase()].filter(c => CODE[c]);
    const w = el("div", "abs", L.OV); w.style.cssText = "left:72px;top:386px;width:520px;";
    w.innerHTML = `<div style="display:flex;align-items:center;gap:14px;font:500 21px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.74)">
        <span class="lamp" style="width:14px;height:14px;border-radius:50%;background:var(--copper)"></span><span>SIGNAL · ${letters.length} LETTERS</span></div>
      <div class="row" style="position:relative;height:40px;margin-top:30px"></div>
      <div class="wd serif" style="position:relative;height:210px;margin-top:-34px;font-size:200px;line-height:210px;letter-spacing:-.02em;color:var(--ink);white-space:nowrap"></div>
      <div class="tr" style="font:500 22px var(--mono);letter-spacing:.24em;color:rgba(18,24,32,.7);margin-top:4px">${letters.map(c => CODE[c].replace(/-/g, "–").replace(/\./g, "·")).join("  ")}</div>`;
    const row = w.querySelector(".row"), wd = w.querySelector(".wd");
    // layout + Morse timing (unit = 1 dot): dot 1, dash 3, intra gap 1, letter gap 3
    const DOT = 15, DASH = 44, GAP = 10, LG = 34;
    let x = 0, u = 0; const els = [], groups = [];
    letters.forEach((c, li) => {
      const g = { x0: x, items: [] };
      [...CODE[c]].forEach((m, mi) => {
        const wpx = m === "." ? DOT : DASH;
        const e = el("div", "abs", row);
        e.style.cssText = `left:${x}px;top:${(40 - DOT) / 2}px;width:${wpx}px;height:${DOT}px;border-radius:999px;background:linear-gradient(180deg,#3C4B57,#121820);box-shadow:0 4px 10px rgba(38,56,70,.25)`;
        els.push({ e, u0: u, len: m === "." ? 1 : 3, li }); g.items.push(els[els.length - 1]);
        x += wpx + GAP; u += (m === "." ? 1 : 3) + 1;
      });
      g.x1 = x - GAP; groups.push(g); x += LG - GAP; u += 2;
    });
    const spans = letters.map((c, i) => { const s = el("span", "", wd); s.textContent = i === 0 ? c : c.toLowerCase(); s.style.display = "inline-block"; return s; });
    return { w, lamp: w.querySelector(".lamp"), els, groups, spans, U: u, tr: w.querySelector(".tr") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = clamp((lt - (d - 0.2)) / 0.18);
    fx(s.w, clamp(lt / 0.08) * (1 - iCubic(ex)), ex * 6, `translateY(${(-iCubic(ex) * 24).toFixed(1)}px)`);
    // tapping: 0.08 .. 0.54 s across all units
    const T0 = 0.08, TU = 0.46 / s.U;
    let lampOn = false;
    s.els.forEach(m => {
      const ta = T0 + m.u0 * TU, te = ta + m.len * TU;
      if (lt >= ta && lt < te) lampOn = true;
      const p = spring(lt - ta, 0.5, 30);
      // collapse when its letter decodes
      const dc = clamp((lt - (0.56 + m.li * 0.06)) / 0.12);
      const sc = clamp(p, 0, 1.25) * (1 - oCubic(dc));
      m.e.style.transformOrigin = "0 50%";
      m.e.style.transform = `scaleX(${clamp(sc, 0, 1.25).toFixed(3)}) scaleY(${(0.6 + 0.4 * clamp(p, 0, 1.2)).toFixed(3)}) translateY(${(-oCubic(dc) * 20).toFixed(1)}px)`;
      m.e.style.opacity = (clamp(p * 3) * (1 - dc)).toFixed(3);
    });
    s.lamp.style.opacity = lt < 0.56 ? (lampOn ? "1" : "0.28") : "1";
    s.lamp.style.boxShadow = lampOn && lt < 0.56 ? "0 0 0 5px rgba(184,112,63,.22)" : "none";
    // decode: letters rise out of their groups
    s.spans.forEach((sp, i) => {
      const a = clamp((lt - (0.58 + i * 0.06)) / 0.22);
      const e = oQuint(a);
      sp.style.opacity = clamp(a * 2.5).toFixed(3);
      sp.style.transform = `translateY(${((1 - e) * 40).toFixed(1)}px)`;
      sp.style.filter = a < 1 ? `blur(${((1 - e) * 8).toFixed(2)}px)` : "none";
    });
    const ta = clamp((lt - 0.8) / 0.2);
    fx(s.tr, ta, 0, `translateY(${((1 - oCubic(ta)) * 8).toFixed(1)}px)`);
  },
});
