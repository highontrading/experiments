// Title Behind: a small lead-in line sets (part of it swept with a highlighter), then a huge pixel-grotesk word
// rises letter by letter out of a mask just above the speaker's head, tucked behind them so the head sits in
// front of the letters; optional corner brackets snap around it and an accent dot lands at the end.
FX.def("title-behind", {
  name: "Title Behind", cat: "text",
  desc: "A small lead-in line types on, part of it swept by a tilted highlighter, then a huge pixel-grotesk word rises letter by letter out of a mask right above the speaker, tucked behind their head; corner brackets snap around it and an accent dot lands on the last letter.",
  use: "The key word of a sentence, set in the scene: 'You built a PRODUCT', 'more operational COSTS', 'why it MATTERS'.",
  needs: ["cut"],
  params: { lead: "let's show the world", hi: "", word: "matters", dot: true, brackets: false, accent: "E4FF3A",
            theme: "light", behind: true, size: 300, font: "pixel", lift: 46, decode: false, sticker: "" },
  pre: 0.02, post: 0.1, dur: 2.6,
  sfx: [["mfx-swipe", 0.0, -20, 0], ["mfx-key", 0.04, -22, -0.1], ["mfx-key-2", 0.14, -22, 0], ["mfx-swish", 0.3, -18, 0],
        ["mfx-thock", 0.42, -15, -0.1], ["mfx-thock", 0.5, -16, 0], ["mfx-thock", 0.58, -16, 0.1], ["mfx-pop", 0.78, -17, 0.2],
        ["mfx-glass", 0.8, -21, 0.2], ["mfx-whoosh", 2.25, -22, 0]],
  setup(L) {
    const p = this.params, A = "#" + p.accent, ink = p.theme === "light" ? "#0D0E11" : "#F4F5F7";
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const lead = el("div", "abs", root);
    lead.style.cssText = `left:0;width:1080px;text-align:center;white-space:pre;font-family:var(--sans);font-weight:600;font-size:74px;letter-spacing:-.025em;color:${ink}`;
    const hiAt = p.hi ? p.lead.indexOf(p.hi) : -1;
    lead.innerHTML = hiAt >= 0 ? `${p.lead.slice(0, hiAt)}<span class="hw" style="position:relative;display:inline-block"><span class="hb" style="position:absolute;left:-10px;right:-10px;top:8%;bottom:-2%;background:${A};transform-origin:0 50%;transform:rotate(-3deg)"></span><span style="position:relative">${p.hi}</span></span>${p.lead.slice(hiAt + p.hi.length)}` : p.lead;
    const box = el("div", "abs", root); box.style.cssText = "left:0;width:1080px;text-align:center;overflow:hidden";
    const row = el("div", "", box);
    const fam = p.font === "pixel" ? "var(--pixel)" : "var(--sans)", wt = p.font === "pixel" ? 560 : 900;
    row.style.cssText = `white-space:pre;font-family:${fam};font-weight:${wt};font-size:${p.size}px;line-height:1;letter-spacing:${p.font === "pixel" ? "-.045em" : "-.05em"};color:${ink}`;
    const chars = splitChars(row, p.word);
    const dot = el("div", "abs", root); dot.style.cssText = `width:${p.size * 0.11}px;height:${p.size * 0.11}px;background:${A}`;
    const br = [0, 1, 2, 3].map(() => { const b = el("div", "abs", root); b.style.cssText = `width:44px;height:44px;border-color:${A};border-style:solid;border-width:0`; return b; });
    const stk = el("div", "abs", root);
    stk.style.cssText = `padding:8px 22px 10px;border-radius:6px;background:${A};color:#0D0E11;font-family:var(--sans);font-weight:700;font-size:40px;letter-spacing:-.02em;display:${p.sticker ? "block" : "none"}`;
    stk.textContent = p.sticker;
    return { root, lead, hb: lead.querySelector(".hb"), box, row, chars, dot, br, stk, A, ink };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt;
    MK.behind(L, this); if (p.theme === "light") MK.light();
    const [cx, top] = k.head, base = top + p.lift;                 // the word's baseline sits a little below the head top
    if (!s.w) { s.w = s.chars.reduce((a, c) => a + c.getBoundingClientRect().width, 0); s.h = p.size; }   // the glyphs, not the full-width row
    const out = seg(k.t, k.t1 - 0.36, k.t1), eo = iCubic(out);
    s.box.style.top = `${(base - s.h * 0.86).toFixed(1)}px`; s.box.style.height = `${(s.h * 1.02).toFixed(1)}px`;
    s.lead.style.top = `${(base - s.h * 0.86 - 100).toFixed(1)}px`;
    const la = oCubic(seg(t, 0, 0.25));
    s.lead.style.opacity = (la * (1 - eo)).toFixed(3);
    s.lead.style.transform = `translateY(${((1 - la) * 16 - eo * 20).toFixed(1)}px)`;
    if (s.hb) s.hb.style.transform = `rotate(-3deg) scaleX(${oExpo(seg(t, 0.22, 0.5)).toFixed(4)})`;
    // letters rise out of the mask, staggered, with a little vertical blur; leave by dropping back in
    s.chars.forEach((c, i) => {
      const u = oQuint(seg(t, 0.36 + i * 0.045, 0.66 + i * 0.045)), v = iCubic(seg(k.t, k.t1 - 0.36 + i * 0.02, k.t1 - 0.12 + i * 0.02));
      c.style.transform = `translateY(${((1 - u) * s.h * 1.05 + v * s.h * 1.05).toFixed(1)}px)`;
      if (p.decode) { const lock = 0.5 + i * 0.075, G = "abcdeghknopqrsuxyz";
        if (!s.fw) s.fw = s.chars.map(q => q.getBoundingClientRect().width);
        c.style.width = `${s.fw[i].toFixed(1)}px`; c.style.textAlign = "center";
        const h = Math.imul((Math.floor(k.F / 2) + 3) * 2654435761 ^ (i + 7) * 40503, 1597334677) >>> 0;
        txt(c, t >= lock ? p.word[i] : G[h % G.length]); }
      mblur(c, 0, (1 - u) * 10 + v * 10);
    });
    const x1 = 540 + s.w / 2;
    const dp = spring(t - 0.36 - s.chars.length * 0.045 - 0.25, 0.4, 16);
    s.dot.style.left = `${(x1 + p.size * 0.07).toFixed(1)}px`; s.dot.style.top = `${(base - s.h * 0.2).toFixed(1)}px`;
    s.dot.style.transform = `scale(${Math.max(0, dp).toFixed(3)})`; s.dot.style.display = p.dot ? "block" : "none";
    s.dot.style.opacity = (1 - eo).toFixed(3);
    // highlighter sticker slaps on, tilted, at the top-left of the lead-in
    const sp = spring(t - 0.95, 0.38, 18);
    s.stk.style.left = `${(540 - s.w / 2 - 20).toFixed(1)}px`; s.stk.style.top = `${(base - s.h * 0.86 - 150).toFixed(1)}px`;
    s.stk.style.transform = `rotate(${(-8 + (1 - clamp(sp)) * -14).toFixed(2)}deg) scale(${(t < 0.95 ? 0 : 1.6 - 0.6 * sp).toFixed(4)})`;
    s.stk.style.opacity = (clamp((t - 0.95) / 0.03) * (1 - eo)).toFixed(3);
    // corner brackets: snap from the centre out to frame the word
    const bo = oBack(seg(t, 0.62, 0.9), 2.2);
    const bx0 = 540 - s.w / 2 - 34, bx1 = 540 + s.w / 2 + 34 - 44, by0 = base - s.h * 0.86 - 10, by1 = base + 4 - 44;
    s.br.forEach((b, j) => {
      const L_ = j % 2 === 0, T_ = j < 2;
      const x = lerp(540 - 22, L_ ? bx0 : bx1, bo), y = lerp(base - s.h * 0.4, T_ ? by0 : by1, bo);
      b.style.display = p.brackets ? "block" : "none";
      b.style.left = `${x.toFixed(1)}px`; b.style.top = `${y.toFixed(1)}px`;
      b.style.borderWidth = `${T_ ? 8 : 0}px ${L_ ? 0 : 8}px ${T_ ? 0 : 8}px ${L_ ? 8 : 0}px`;
      b.style.opacity = (clamp(bo * 3) * (1 - eo)).toFixed(3);
    });
  },
});
