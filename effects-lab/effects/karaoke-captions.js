// Karaoke Captions: clean bottom-third captions; an ember highlight glides word to word in time, each word
// lifting as it is sung, past words settling to ivory, the emphasised word set in serif italic.
FX.def("karaoke-captions", {
  name: "Karaoke Captions", cat: "text",
  desc: "Clean bottom-third captions where an ember highlight glides from word to word in time, each word lifting as it is spoken and settling to ivory, with one serif-italic emphasis word.",
  use: "Any spoken line you want to land word by word: hooks, quotes and punchlines.",
  needs: [],
  params: { text: "Every word lands | exactly on the *beat.*" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19], ["pv-tick", 0.16, -25], ["pv-tick", 0.28, -26], ["pv-tick", 0.4, -25], ["pv-tick", 0.52, -26], ["pv-tick2", 0.64, -25], ["pv-tick", 0.76, -26], ["pv-pop", 0.86, -18]],
  setup(L) {
    const lines = [["Every", "word", "lands"], ["exactly", "on", "the", "*beat.*"]];
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:60px;top:1318px;width:900px;text-align:center;";
    const pill = el("div", "abs", box);
    pill.style.cssText = "left:0;top:0;height:104px;border-radius:20px;background:var(--ember);box-shadow:0 14px 36px rgba(255,90,31,.32);";
    const words = [];
    lines.forEach((ws, li) => {
      const ln = el("div", "", box);
      ln.style.cssText = `position:relative;white-space:nowrap;line-height:110px;height:114px;`;
      ws.forEach((w, wi) => {
        const it = w.startsWith("*");
        const sp = el("span", "", ln);
        sp.style.cssText = `display:inline-block;position:relative;margin:0 1px;padding:0 11px;transform-origin:50% 70%;` +
          (it ? "font:italic 400 108px var(--serif);letter-spacing:-.01em;" : "font:800 82px 'Inter Display';letter-spacing:-.02em;");
        sp.textContent = it ? w.replace(/\*/g, "") : w;
        words.push({ sp, li });
      });
    });
    return { box, pill, words };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const N = s.words.length, T0 = 0.14, STEP = 0.12;
    const u = (lt - T0) / STEP;                         // continuous word index
    const ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    // block entrance: words rise in staggered with focus pull
    s.words.forEach(({ sp, li }, j) => {
      const e = oExpo(clamp((lt - li * 0.05 - j * 0.015) / 0.28));
      const cur = u >= 0 && u < N + 0.2 && j === (u - Math.floor(u) > 0.22 && Math.floor(u) + 1 < N ? Math.floor(u) + 1 : Math.floor(u));
      const act = cur ? 1 : 0;   // the word under the highlight
      const past = u > j + 0.22;
      const lift = Math.sin(clamp((u - j) / 0.9) * Math.PI) * (u > j ? 1 : 0);
      sp.style.transform = `translateY(${((1 - e) * 46 - lift * 6 + ex * 24).toFixed(1)}px) scale(${(1 + 0.06 * lift).toFixed(3)})`;
      sp.style.opacity = (e * (1 - ex)).toFixed(3);
      sp.style.filter = (1 - e) * 10 + ex * 8 > 0.05 ? `blur(${((1 - e) * 10 + ex * 8).toFixed(2)}px)` : "none";
      sp.style.color = act > 0.5 ? "#fff" : past ? "var(--ivory)" : "rgba(242,237,227,.34)";
      sp.style.textShadow = past || act > 0.5 ? "0 6px 24px rgba(0,0,0,.45)" : "none";
    });
    // the ember highlight glides between words (snappy at each word onset)
    const i0 = clamp(Math.floor(u), 0, N - 1), i1 = clamp(i0 + 1, 0, N - 1);
    const f = oQuint(clamp((u - Math.floor(u)) / 0.45));
    const g = (w) => ({ x: w.sp.offsetLeft, y: w.sp.parentNode.offsetTop + w.sp.offsetTop, w: w.sp.offsetWidth });
    const A = g(s.words[i0]), B = u >= N - 1 ? A : g(s.words[i1]);
    const go = u < 0 ? 0 : 1;
    const ph = u >= 0 && u < N - 1 ? f : 0;
    const x = lerp(A.x, B.x, ph), y = lerp(A.y, B.y, ph), w = lerp(A.w, B.w, ph);
    // stretch a little while travelling, like a liquid highlight
    const stretch = Math.sin(ph * Math.PI) * 26;
    s.pill.style.left = (x - stretch * 0.3).toFixed(1) + "px"; s.pill.style.top = (y + 5).toFixed(1) + "px";
    s.pill.style.width = (w + stretch).toFixed(1) + "px";
    const pin = oBack(clamp((lt - T0 + 0.04) / 0.16), 2.2);
    const pout = u > N - 0.2 ? clamp((u - N + 0.2) / 0.5) : 0;   // highlight hands off after the last word
    s.pill.style.opacity = (go * clamp(pin) * (1 - pout) * (1 - ex)).toFixed(3);
    s.pill.style.transform = `scale(${(0.7 + 0.3 * pin).toFixed(3)})`;
    s.box.style.transform = `translateY(${(ex * 10).toFixed(1)}px)`;
  },
});
