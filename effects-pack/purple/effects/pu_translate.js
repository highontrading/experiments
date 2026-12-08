// Translate: one caption rolls in place through six languages and scripts, a language rail tracking it, then lands back in English.
FX.def("pu_translate", {
  name: "Translate", cat: "text",
  desc: "A big serif caption rolls in place through Spanish, Japanese, Hindi, Korean and Arabic, each script blurring up and out as the next rises in, while a language rail tracks it with a saffron marker, then it lands back in English.",
  use: "Global-audience beats, 'in any language', multilingual creators, travel, or captions that should feel universal.",
  needs: [],
  params: { en: "Stay original." },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-tick", 0.24, -21, -0.3], ["pv-tick2", 0.37, -21, -0.1], ["pv-tick", 0.5, -21, 0.1], ["pv-tick2", 0.63, -21, 0.3],
    ["pv-tick", 0.76, -21, 0.1], ["pv-chime", 0.9, -18, 0], ["pv-reverse", 1.12, -21, 0]],
  setup(L) {
    const LANGS = [
      ["EN", "Stay <i>original.</i>", "400 128px/1.1 var(--serif)", "ENGLISH"],
      ["ES", "Sé <i>original.</i>", "400 128px/1.1 var(--serif)", "ESPAÑOL"],
      ["JA", "オリジナルであれ。", "400 96px/1.25 'IPAPGothic','IPAGothic',sans-serif", "日本語"],
      ["HI", "मौलिक बने रहो।", "400 112px/1.3 'FreeSerif',serif", "हिन्दी"],
      ["KO", "독창적으로 살아.", "400 96px/1.25 'WenQuanYi Zen Hei',sans-serif", "한국어"],
      ["AR", "كن أصيلاً.", "400 120px/1.3 'FreeSerif',serif", "العربية"],
      ["EN", "Stay <i>original.</i>", "400 128px/1.1 var(--serif)", "ENGLISH"],
    ];
    // a soft ink pool behind the caption for legibility over the violet and his legs
    const pool = el("div", "abs", L.OV);
    pool.style.cssText = "left:40px;top:1150px;width:1000px;height:440px;border-radius:50%;background:radial-gradient(closest-side, rgba(13,10,28,.5), rgba(13,10,28,.22) 55%, transparent);";
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:60px;top:1236px;width:960px;height:190px;overflow:hidden;";
    const caps = LANGS.map(([c, h, f]) => { const d = el("div", "abs", box);
      d.style.cssText = `left:0;top:0;width:960px;height:190px;display:flex;align-items:center;justify-content:center;white-space:nowrap;font:${f};color:var(--ivory);letter-spacing:-.01em;text-shadow:0 10px 40px rgba(8,4,28,.55)`;
      d.innerHTML = `<span>${h}</span>`; if (c === "AR") d.dir = "rtl"; return d; });
    // header pill
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = "left:50%;top:1150px;transform:translateX(-50%);display:flex;align-items:center;gap:16px;padding:14px 26px;border-radius:999px;" +
      "background:rgba(22,16,52,.55);border:1px solid var(--hair);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:var(--shadow-sm);" +
      "font:500 21px var(--mono);letter-spacing:.2em;color:rgba(245,241,250,.7);white-space:nowrap;";
    pill.innerHTML = `<svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="11" fill="none" stroke="#F5F1FA" stroke-width="1.6"/>
      <ellipse cx="13" cy="13" rx="5" ry="11" fill="none" stroke="#F5F1FA" stroke-width="1.4"/><path d="M2 13h22M4 7.5h18M4 18.5h18" stroke="#F5F1FA" stroke-width="1.2"/></svg>
      AUTO-TRANSLATE <span style="color:var(--hair)">|</span> <span class="nm" style="font-family:'Mono','IPAPGothic','WenQuanYi Zen Hei','FreeSerif',monospace;color:var(--ivory);min-width:150px;text-align:left;letter-spacing:.12em"></span>`;
    // language rail
    const rail = el("div", "abs", L.OV);
    rail.style.cssText = "left:240px;top:1448px;width:600px;height:60px;";
    const codes = ["EN", "ES", "JA", "HI", "KO", "AR"].map((c, i) => { const d = el("div", "abs", rail);
      d.style.cssText = `left:${i * 100}px;top:0;width:100px;text-align:center;font:500 22px var(--mono);letter-spacing:.2em;color:rgba(245,241,250,.4)`; d.textContent = c; return d; });
    const line = el("div", "abs", rail); line.style.cssText = "left:10px;top:44px;width:580px;height:1px;background:var(--hair)";
    const mk = el("div", "abs", rail); mk.style.cssText = "left:0;top:41px;width:44px;height:6px;margin-left:28px;border-radius:3px;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.6)";
    return { LANGS, pool, box, caps, pill, nm: pill.querySelector(".nm"), rail, codes, mk };
  },
  frame(k, L, s) {
    const SW = [0.24, 0.37, 0.5, 0.63, 0.76, 0.9];
    let cur = 0; SW.forEach((t, i) => { if (k.lt >= t) cur = i + 1; });
    const ex = k.out(0.18, iCubic);
    const ent = oExpo(clamp(k.lt / 0.3));
    s.caps.forEach((d, i) => {
      // i appears at SW[i-1], leaves at SW[i]
      const tin = i === 0 ? 0.02 : SW[i - 1], tout = i < SW.length ? SW[i] : 99;
      const pin = i === 0 ? ent : oExpo(clamp((k.lt - tin - 0.035) / 0.15));
      const pout = oCubic(clamp((k.lt - tout) / 0.06));
      const on = k.lt >= tin + (i === 0 ? 0 : 0.035) - 0.001 && pout < 1;
      vis(d, on, "flex"); if (!on) return;
      const y = (1 - pin) * 90 - pout * 70 + ex * -40;
      const sc = 0.94 + 0.06 * pin;
      d.style.transform = `translateY(${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
      d.style.opacity = (Math.min(clamp(pin * 1.3), 1 - pout) * (1 - ex)).toFixed(3);
      const bl = (1 - pin) * 16 + pout * 18 + ex * 10;
      d.style.filter = bl > 0.1 ? `blur(${bl.toFixed(1)}px)` : "none";
    });
    const pa = Math.min(ent, 1 - ex);
    fx(s.pool, pa, 0);
    fx(s.pill, pa, (1 - pa) * 6, `translateX(-50%) translateY(${((1 - pa) * -20).toFixed(1)}px)`);
    const lang = s.LANGS[cur];
    txt(s.nm, `${lang[0]} · ${lang[3]}`);
    fx(s.rail, pa, 0, `translateY(${((1 - pa) * 20).toFixed(1)}px)`);
    const idx = cur === 6 ? 0 : cur;
    // marker glides with a spring between codes (and back home to EN at the end)
    let mx = 0;
    const pos = [0, 1, 2, 3, 4, 5, 0];
    for (let i = 0; i < SW.length; i++) mx += (pos[i + 1] - pos[i]) * spring(k.lt - SW[i], 0.7, 22);
    s.mk.style.transform = `translateX(${(mx * 100).toFixed(1)}px)`;
    s.codes.forEach((c, i) => { c.style.color = i === idx ? "var(--ivory)" : "rgba(245,241,250,.4)"; });
  },
});
