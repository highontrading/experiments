// Book Spines: the book stack on the sideboard grows tall, the new spines carrying a phrase in embossed foil type, then sinks back.
FX.def("ls_book-spines", {
  name: "Book Spines", cat: "text",
  desc: "The book stack on the sideboard grows tall as cloth-bound hardbacks rise out of it, their spines spelling a phrase in embossed brass-foil capitals in the lamp light, then the stack sinks back to its normal height.",
  use: "Learning, reading lists, 'the lessons I'd keep' or any short phrase of 3-4 words that should feel literary and collected.",
  needs: ["cut"],
  params: { words: ["GOOD", "IDEAS", "TAKE", "TIME"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, -0.3], ["pv-thump", 0.1, -20, -0.3], ["pv-tick", 0.16, -21, -0.3], ["pv-tick2", 0.22, -21, -0.3], ["pv-tick", 0.28, -21, -0.3], ["pv-shimmer", 0.4, -22, -0.3], ["pv-reverse", 0.92, -21, -0.3]],
  BASE: 846,
  setup(L) {
    const words = this.params.words, BASE = this.BASE;
    const CLOTH = [["#3D4A33", "#2A3423"], ["#5B3A26", "#3E2618"], ["#B9AB8E", "#968767"], ["#2B2219", "#1A130D"], ["#6F8160", "#55654A"]];
    const HTS = [58, 64, 54, 62, 58], XO = [6, -4, 10, -2, 4], WD = [196, 206, 188, 210, 198];
    // clip: the stack rises out of / sinks into the existing pile
    const clip = el("div", "abs", L.IB); clip.style.cssText = `left:240px;top:0;width:280px;height:${BASE}px;overflow:hidden;`;
    const col = el("div", "abs", clip); col.style.cssText = `left:0;top:0;width:280px;height:${BASE}px;`;
    let y = BASE; const books = [];
    for (let i = words.length - 1; i >= 0; i--) {
      const h = HTS[i % 5], w = WD[i % 5], cl = CLOTH[i % 5], light = i % 5 === 2;
      y -= h;
      const b = el("div", "abs", col);
      b.style.cssText = `left:${(140 - w / 2 + XO[i % 5]).toFixed(0)}px;top:${y}px;width:${w}px;height:${h}px;border-radius:4px 6px 6px 4px;
        background:linear-gradient(90deg,rgba(255,176,96,.28),rgba(255,176,96,0) 55%,rgba(20,10,3,.18)),linear-gradient(180deg,rgba(255,240,215,.16),rgba(255,240,215,0) 22%,rgba(0,0,0,0) 70%,rgba(0,0,0,.35)),linear-gradient(90deg,${cl[0]},${cl[1]});
        box-shadow:0 3px 4px rgba(20,10,3,.45),inset 0 1px 0 rgba(255,240,215,.18),inset 0 -2px 0 rgba(0,0,0,.25);transform:rotate(${((i % 2 ? -1 : 1) * 0.6).toFixed(2)}deg)`;
      const ink = light ? "#5B3A26" : null;
      b.innerHTML = `<div style="position:absolute;left:12px;top:8px;bottom:8px;width:2px;background:linear-gradient(#F3D9A4,#A87A3E);opacity:.8"></div>
        <div style="position:absolute;left:18px;top:8px;bottom:8px;width:1px;background:#E3C48E;opacity:.5"></div>
        <div style="position:absolute;right:12px;top:8px;bottom:8px;width:2px;background:linear-gradient(#F3D9A4,#A87A3E);opacity:.8"></div>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:400 ${Math.round(h * 0.56)}px/1 var(--serif);letter-spacing:.16em;padding-left:.16em;
          ${ink ? `color:${ink};text-shadow:0 1px 0 rgba(255,240,215,.35)` : `background:linear-gradient(180deg,#FFF0D2 0%,#E3C48E 40%,#A87A3E 72%,#F3D9A4 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 1px 0 rgba(0,0,0,.5)) drop-shadow(0 -0.5px 0 rgba(255,240,215,.25))`}">${words[i]}</div>`;
      books.unshift({ b, y, h });
    }
    const top = y;
    // the top cover, seen slightly from above
    const cover = el("div", "abs", col); cover.style.cssText = `left:${140 - WD[0] / 2 + XO[0] + 4}px;top:${top - 9}px;width:${WD[0] - 8}px;height:10px;border-radius:3px;background:linear-gradient(180deg,#4E5C42,#3D4A33);transform:skewX(-20deg);box-shadow:inset 0 1px 0 rgba(255,240,215,.2)`;
    return { clip, col, books, top, h: BASE - top + 10 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const H = s.h;
    // rise: each book lags a little behind the one above, with a soft overshoot; sink: the reverse
    s.books.forEach((bk, i) => {
      const n = s.books.length, lag = (n - 1 - i) * 0.035;
      const r = spring(lt - 0.04 - lag * 0.6, 0.62, 13);
      const sink = iCubic(clamp((lt - (d - 0.26) - i * 0.02) / 0.22));
      const off = (1 - r) * H + sink * H;
      bk.b.style.translate = `0 ${off.toFixed(1)}px`;
    });
    const r0 = spring(lt - 0.04, 0.62, 13), sink0 = iCubic(clamp((lt - (d - 0.26)) / 0.22));
    s.col.style.transform = "none";
    [...s.col.children].slice(s.books.length).forEach(e => { e.style.translate = `0 ${((1 - r0) * H + sink0 * H).toFixed(1)}px`; });
    // a little sheen travels along the foil once the stack stands
    const sh = clamp((lt - 0.42) / 0.4);
    s.books.forEach((bk, i) => { const t = bk.b.lastElementChild; t.style.opacity = (0.82 + 0.18 * Math.sin(Math.PI * clamp(sh * 1.6 - i * 0.15))).toFixed(3); });
  },
});
