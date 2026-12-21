// Cursor Scroll: one line types itself letter by letter while the camera follows the cursor, so the sentence
// scrolls left off the frame; the newest letters arrive in the accent and cool to ink, the full stop becomes a glowing dot.
FX.def("cursor-scroll", {
  name: "Cursor Scroll", cat: "text",
  desc: "A single line types itself letter by letter, each letter sliding in with a touch of motion blur in the accent colour before cooling to ink, while the frame tracks the cursor so the sentence scrolls away to the left; the full stop swells into a glowing accent dot.",
  use: "A one-sentence thesis or hook said slowly ('Creativity isn't about adding more.'): minimal, typographic, very clean.",
  needs: [],
  params: { text: "Creativity isn't about adding more.", accent: "E8193C", theme: "light" },
  pre: 0.02, post: 0.12, dur: 3.2,
  sfx: [["mfx-sine-rise", 0.0, -24, 0], ["mfx-key", 0.05, -16, -0.2], ["mfx-key-2", 0.2, -17, -0.1], ["mfx-key", 0.38, -16, 0],
        ["mfx-key-2", 0.55, -17, 0.05], ["mfx-key", 0.76, -16, 0.1], ["mfx-key-2", 0.95, -17, 0.15], ["mfx-key", 1.12, -16, 0.2],
        ["mfx-key-2", 1.3, -17, 0.2], ["mfx-key", 1.5, -16, 0.25], ["mfx-dot", 1.72, -13, 0.3], ["mfx-bloom", 1.8, -22, 0.3], ["mfx-whoosh", 2.85, -24, -0.4]],
  setup(L) {
    const dark = this.params.theme === "light" ? "#16171B" : "#F4F5F7";
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden";
    const line = el("div", "abs", root);
    line.style.cssText = `left:0;white-space:pre;font-family:var(--sans);font-weight:500;font-size:112px;letter-spacing:-.035em;line-height:1;color:${dark}`;
    const txt0 = String(this.params.text);
    const end = /[.!?]$/.test(txt0) ? txt0.slice(-1) : "";
    const body = end ? txt0.slice(0, -1) : txt0;
    const chars = splitChars(line, body);
    const dot = el("div", "abs", root);
    return { root, line, chars, dot, dark, acc: "#" + this.params.accent, end, adv: null };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const n = s.chars.length, rate = 0.052;                     // fixed typing speed: cues line up for any window
    if (!s.adv) { s.adv = s.chars.map(c => c.offsetWidth); }
    const tl = (i) => 0.05 + i * rate;                        // letter i lands at tl(i)
    const y = k.head[1] + 60;
    // typed width as a continuous function of time (letters slide in over 3 frames)
    const typedW = (t) => { let w = 0; for (let i = 0; i < n; i++) w += s.adv[i] * clamp((t - tl(i)) / 0.1); return w; };
    const dotT = tl(n) + 0.12, dotX = (t) => typedW(t) + 34 * clamp((t - tl(n)) / 0.1);
    // camera keeps the cursor near x = 760 (smoothed: mean of the target over the last 0.3 s, still a pure function of t)
    let off = 0; for (let j = 0; j < 10; j++) { const tt = k.lt - j * 0.03; off += Math.min(0, 760 - (90 + dotX(tt))); } off /= 10;
    const exit = iCubic(seg(k.t, k.t1 - 0.35, k.t1));
    off -= exit * 700;
    s.line.style.top = `${y}px`;
    s.line.style.transform = `translateX(${(90 + off).toFixed(1)}px)`;
    // left edge fades out like the reference (soft mask)
    s.root.style.webkitMaskImage = "linear-gradient(90deg, transparent 0px, #000 220px, #000 100%)";
    s.chars.forEach((c, i) => {
      const a = clamp((k.lt - tl(i)) / 0.1), age = k.lt - tl(i);
      if (a <= 0) { c.style.opacity = 0; return; }
      c.style.opacity = oCubic(a).toFixed(3);
      c.style.transform = `translateX(${((1 - oCubic(a)) * 46).toFixed(1)}px)`;
      c.style.color = mixHex(s.acc, s.dark, oCubic(seg(age, 0.12, 0.55)));
      mblur(c, (1 - a) * 10 + exit * 26, 0);
    });
    // the full stop: a glowing accent dot that swells and breathes
    const dg = spring(k.lt - dotT, 0.45, 13), x = 90 + off + dotX(k.lt);
    const r = 13 * Math.max(0, dg) * (1 + 0.6 * oCubic(seg(k.lt, dotT + 0.25, dotT + 0.7)) + 0.06 * Math.sin(k.t * 8));
    s.dot.style.cssText = `display:${k.lt > dotT - 0.02 ? "block" : "none"};left:${(x - r).toFixed(1)}px;top:${(y + 84 - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px;border-radius:50%;
      background:${s.acc};box-shadow:0 0 ${(r * 1.5).toFixed(0)}px ${rgba(s.acc, .9)}, 0 0 ${(r * 4).toFixed(0)}px ${rgba(s.acc, .5)};opacity:${(1 - exit).toFixed(3)}`;
  },
});
