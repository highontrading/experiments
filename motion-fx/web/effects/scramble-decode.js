// Scramble Decode: a word cycles through random mono glyphs and locks in letter by letter, left to right, into a
// clean heavy grotesk; a tilted highlighter sticker slaps on above it.
FX.def("scramble-decode", {
  name: "Scramble Decode", cat: "text",
  desc: "A word arrives as cycling random monospace glyphs and decodes letter by letter, left to right, each letter snapping into a clean heavy grotesk with a flash of the accent; a small lead-in types above and a tilted highlighter sticker slaps on with a bounce.",
  use: "Reveals and payoffs ('You built a... product'), tech / AI topics, anything that should feel computed or unlocked.",
  needs: [],
  params: { word: "product", lead: "You built a", sticker: "Congrats!", accent: "E4FF3A", theme: "light" },
  pre: 0.02, post: 0.12, dur: 2.5,
  sfx: [["mfx-roll", 0.0, -16, -0.2], ["mfx-blip", 0.2, -21, -0.2], ["mfx-blip-hi", 0.32, -21, -0.1], ["mfx-blip", 0.44, -21, 0],
        ["mfx-blip-hi", 0.56, -21, 0.1], ["mfx-blip", 0.68, -21, 0.15], ["mfx-lock", 0.82, -12, 0.2], ["mfx-swipe", 0.9, -17, -0.3],
        ["mfx-pop", 0.98, -14, -0.3], ["mfx-roll", 2.1, -20, 0]],
  setup(L) {
    const A = "#" + this.params.accent, ink = this.params.theme === "light" ? "#0E0F12" : "#F4F5F7";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const lead = el("div", "abs", root); lead.style.cssText = `left:0;width:1080px;text-align:center;white-space:pre;font-family:var(--sans);font-weight:600;font-size:46px;letter-spacing:-.02em;color:${ink}`;
    const lc = splitChars(lead, this.params.lead);
    const row = el("div", "abs", root); row.style.cssText = `left:0;width:1080px;text-align:center;white-space:pre;line-height:1;color:${ink}`;
    const chars = [...this.params.word].map(ch => { const s = el("span", "", row); s.style.cssText = "display:inline-block;text-align:center;overflow:visible"; return s; });
    const stk = el("div", "abs", root);
    stk.style.cssText = `padding:10px 26px 12px;border-radius:10px;background:${A};color:#111;font-family:var(--sans);font-weight:800;font-size:40px;letter-spacing:-.02em;box-shadow:0 10px 30px ${rgba(A, .45)};transform-origin:50% 50%`;
    stk.textContent = this.params.sticker;
    return { root, lead, lc, row, chars, stk, A, ink };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const t = k.lt, cy = k.head[1] - 20, w = String(this.params.word), n = w.length;
    if (!s.cw) {   // each slot takes its final letter's width, so the decoded word is spaced naturally and nothing jumps
      s.cw = s.chars.map((c, i) => { c.style.cssText += ";font-family:var(--grot);font-weight:700;font-size:160px;letter-spacing:-.04em"; txt(c, w[i]); return c.getBoundingClientRect().width; });
      s.chars.forEach((c, i) => { c.style.width = `${s.cw[i].toFixed(1)}px`; }); s.ww = s.cw.reduce((a, b) => a + b, 0); }
    const out = seg(k.t, k.t1 - 0.4, k.t1);
    const G = "abcdefghijklmnopqrstuvwxyz0123456789#%&@";
    s.row.style.top = `${cy - 75}px`;
    s.lead.style.top = `${cy - 150}px`;
    s.chars.forEach((c, i) => {
      const lock = 0.2 + i * 0.1, unlock = k.t1 - 0.4 + (n - 1 - i) * 0.04;    // decode L->R, re-scramble R->L to leave
      const on = t > i * 0.025 && k.t < unlock + 0.14;
      if (!on) { c.style.opacity = 0; return; }
      const locked = t >= lock && k.t < unlock;
      const h = Math.imul((Math.floor(k.F / 2) + 1) * 2654435761 ^ (i + 1) * 40503, 1597334677) >>> 0;   // hashed seed: neighbours differ
      const r = rng(h % 2147483646 + 1); r(); r();
      txt(c, locked ? w[i] : G[Math.floor(r() * G.length)]);
      c.style.fontFamily = locked ? "var(--grot)" : "var(--mono)";
      c.style.fontWeight = locked ? 700 : 400;
      c.style.fontSize = locked ? "160px" : "120px";
      c.style.letterSpacing = locked ? "-.04em" : "0";
      const fl = locked ? Math.exp(-(t - lock) * 10) : 0;
      c.style.color = locked ? mixHex(s.ink, darken(s.A, .25), fl) : rgba(s.ink, 0.45);
      c.style.opacity = (k.t > unlock ? 1 - seg(k.t, unlock + 0.06, unlock + 0.14) : 1).toFixed(3);
      c.style.transform = locked ? `translateY(${(-10 * fl).toFixed(1)}px) scale(${(1 + 0.08 * fl).toFixed(3)})` : "none";
    });
    s.lc.forEach((c, i) => { const a = seg(t, 0.05 + i * 0.03, 0.1 + i * 0.03); c.style.opacity = (a * (1 - out)).toFixed(3); });
    // the sticker slaps on with a bounce, tilted, just above-left of the word
    const sp = spring(t - 0.92, 0.38, 18);
    s.stk.style.left = `${540 - s.ww / 2 - 70}px`; s.stk.style.top = `${cy - 270}px`;
    s.stk.style.transform = `rotate(${(-9 + (1 - clamp(sp)) * -14).toFixed(2)}deg) scale(${(t < 0.92 ? 0 : 1.6 - 0.6 * sp).toFixed(4)})`;
    s.stk.style.opacity = (clamp((t - 0.92) / 0.03) * (1 - iCubic(out))).toFixed(3);
  },
});
