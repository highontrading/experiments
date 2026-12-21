// Cursor Scroll: one line types itself letter by letter while the frame follows the cursor, the newest letters
// arriving in the accent and cooling to ink; when the full stop lands as a glowing dot, the camera eases back and
// the whole sentence settles, centred and complete, before it slides away.
FX.def("cursor-scroll", {
  name: "Cursor Scroll", cat: "text",
  desc: "A single line types itself letter by letter, each letter sliding in with a touch of motion blur in the accent colour before cooling to ink, while the frame tracks the cursor; the full stop swells into a glowing accent dot, then the camera eases back so the whole sentence settles centred on screen.",
  use: "A one-sentence thesis or hook said slowly ('Creativity isn't about adding more.'): minimal, typographic, very clean.",
  needs: [],
  params: { text: "Creativity isn't about adding more.", accent: "E8193C", theme: "light" },
  pre: 0.02, post: 0.12, dur: 4.2,
  sfx: [["mfx-sine-rise", 0.0, -24, 0], ["mfx-key", 0.05, -16, -0.2], ["mfx-key-2", 0.2, -17, -0.1], ["mfx-key", 0.38, -16, 0],
        ["mfx-key-2", 0.55, -17, 0.05], ["mfx-key", 0.76, -16, 0.1], ["mfx-key-2", 0.95, -17, 0.15], ["mfx-key", 1.12, -16, 0.2],
        ["mfx-key-2", 1.3, -17, 0.2], ["mfx-key", 1.5, -16, 0.25], ["mfx-dot", 1.72, -13, 0.3], ["mfx-bloom", 1.8, -22, 0.3],
        ["mfx-whoosh", 2.0, -24, 0], ["mfx-glass", 2.5, -22, 0], ["mfx-whoosh", 3.85, -22, -0.4]],
  setup(L) {
    const dark = this.params.theme === "light" ? "#16171B" : "#F4F5F7";
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden";
    const wrap = el("div", "abs", root); wrap.style.cssText = "left:0;top:0;transform-origin:0 0";
    const line = el("div", "abs", wrap);
    line.style.cssText = `left:0;top:0;white-space:pre;font-family:var(--sans);font-weight:500;font-size:112px;letter-spacing:-.035em;line-height:1;color:${dark}`;
    const txt0 = String(this.params.text);
    const end = /[.!?]$/.test(txt0) ? txt0.slice(-1) : "";
    const chars = splitChars(line, end ? txt0.slice(0, -1) : txt0);
    const dot = el("div", "abs", wrap);
    return { root, wrap, line, chars, dot, dark, acc: "#" + this.params.accent, adv: null };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const n = s.chars.length, rate = 0.052;                     // fixed typing speed: cues line up for any window
    if (!s.adv) {
      s.adv = s.chars.map(c => c.offsetWidth);
      s.pre = []; let a = 0; s.adv.forEach(w => { s.pre.push(a); a += w; }); s.tw = a;
      // final layout: two balanced lines (break at the space that minimises the longer line; splitChars stores spaces as no-break spaces)
      let best = n, bw = Infinity;
      s.chars.forEach((c, i) => { if (c.textContent.trim() === "") { const w1 = s.pre[i], w2 = s.tw - s.pre[i] - s.adv[i] + 60; const m = Math.max(w1, w2); if (m < bw) { bw = m; best = i; } } });
      s.brk = best; s.w1 = s.pre[best] ?? s.tw; s.w2 = best < n ? s.tw - s.pre[best] - s.adv[best] : 0;
      s.sf = Math.min(1, 960 / Math.max(s.w1, s.w2 + 60));
    }
    const tl = (i) => 0.05 + i * rate;
    const typedW = (t) => { let w = 0; for (let i = 0; i < n; i++) w += s.adv[i] * clamp((t - tl(i)) / 0.1); return w; };
    const dotT = tl(n) + 0.12, dotX = (t) => typedW(t) + 34 * clamp((t - tl(n)) / 0.1);
    const C = (k.head[1] + k.head[3]) / 2 - 70, y = C - 56;
    // typing: the frame keeps the cursor near x = 760 (smoothed over the last 0.3 s, still a pure function of t)
    let off = 0; for (let j = 0; j < 10; j++) { const tt = k.lt - j * 0.03; off += Math.min(0, 760 - (90 + dotX(tt))); } off /= 10;
    const exit = iCubic(seg(k.t, k.t1 - 0.35, k.t1));
    const lh = 118 * s.sf, sf = s.sf;
    const x1 = 540 - s.w1 * sf / 2, x2 = 540 - (s.w2 + 34) * sf / 2, y1 = C - lh, y2 = C;
    const fitAll = ioCubic(seg(k.lt, dotT + 0.3, dotT + 1.0));
    s.wrap.style.transform = "none";
    const fade = 220 * (1 - fitAll);
    s.root.style.webkitMaskImage = fade > 1 ? `linear-gradient(90deg, transparent 0px, #000 ${fade.toFixed(0)}px, #000 100%)` : "none";
    s.chars.forEach((c, i) => {
      const a = clamp((k.lt - tl(i)) / 0.1), age = k.lt - tl(i);
      if (a <= 0) { c.style.opacity = 0; return; }
      // settle choreography: the visible tail glides down into line two; line one (scrolled off by now) then
      // rises into place letter by letter with a soft blur reveal, so no letter ever crosses another
      const second = i > s.brk;
      const f = ioCubic(seg(k.lt, dotT + 0.3, dotT + 0.95));
      const xs = 90 + off + s.pre[i] + (1 - oCubic(a)) * 46, ys = y;
      c.style.transformOrigin = "0 0";
      c.style.color = mixHex(s.acc, s.dark, oCubic(seg(age, 0.12, 0.55)));
      if (second) {
        const xf = x2 + (s.pre[i] - s.pre[s.brk] - s.adv[s.brk]) * sf;
        const X = lerp(xs, xf, f) - exit * 900, Y = lerp(ys, y2, f), sc = lerp(1, sf, f);
        c.style.transform = `translate(${(X - s.pre[i]).toFixed(1)}px, ${Y.toFixed(1)}px) scale(${sc.toFixed(4)})`;
        c.style.opacity = (oCubic(a) * (1 - exit)).toFixed(3);
        mblur(c, (1 - a) * 10 + exit * 26, 0);
      } else {
        const gone = seg(k.lt, dotT + 0.3, dotT + 0.42);          // leave the scroll (they are off-frame already)
        const r = oCubic(seg(k.lt, dotT + 0.72 + i * 0.022, dotT + 1.02 + i * 0.022));
        if (r > 0) {
          const X = x1 + s.pre[i] * sf - exit * 900, Y = y1 + (1 - r) * 34;
          c.style.transform = `translate(${(X - s.pre[i]).toFixed(1)}px, ${Y.toFixed(1)}px) scale(${sf.toFixed(4)})`;
          c.style.opacity = (i === s.brk ? 0 : r * (1 - exit)).toFixed(3);
          mblur(c, exit * 26, (1 - r) * 8);
        } else {
          c.style.transform = `translate(${(xs - s.pre[i]).toFixed(1)}px, ${ys.toFixed(1)}px)`;
          c.style.opacity = (oCubic(a) * (1 - gone)).toFixed(3);
          mblur(c, (1 - a) * 10, 0);
        }
      }
    });
    // the full stop: a glowing accent dot that swells, breathes and rides to the end of the second line
    const f = ioCubic(seg(k.lt, dotT + 0.3, dotT + 0.95));
    const dg = spring(k.lt - dotT, 0.45, 13);
    const dxs = 90 + off + dotX(k.lt), dys = y + 84;
    const dx = lerp(dxs, x2 + (s.w2 + 34) * sf, f) - exit * 900, dy = lerp(dys, y2 + 84 * sf, f);
    const r = 13 * lerp(1, Math.max(sf, 0.8), f) * Math.max(0, dg) * (1 + 0.6 * oCubic(seg(k.lt, dotT + 0.25, dotT + 0.7)) + 0.06 * Math.sin(k.t * 8));
    s.dot.style.cssText = `display:${k.lt > dotT - 0.02 ? "block" : "none"};left:${(dx - r).toFixed(1)}px;top:${(dy - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px;border-radius:50%;
      background:${s.acc};box-shadow:0 0 ${(r * 1.5).toFixed(0)}px ${rgba(s.acc, .9)}, 0 0 ${(r * 4).toFixed(0)}px ${rgba(s.acc, .5)};opacity:${(1 - exit).toFixed(3)}`;
  },
});
