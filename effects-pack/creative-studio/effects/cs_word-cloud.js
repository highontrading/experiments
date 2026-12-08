// Word Cloud: words about him fly in from around the room and lock into a tight, weighted word cloud beside him
// (serif display for the big words, mono labels for the small ones, one vermilion hero word), then scatter away.
FX.def("cs_word-cloud", {
  name: "Word Cloud", cat: "data",
  desc: "Words about him drift in from around the room and lock into a tight, weighted word cloud beside him, big serif words at the heart, small mono labels around the edge and one vermilion hero word, before they scatter away.",
  use: "Personality, brand values, 'how people describe me' or audience-comment moments.",
  needs: [],
  params: { words: "curious:10,maker:7,warm:6,playful:5,analog:4,calm:4,coffee:3,honest:3,dreamer:3,studio:2,laughs:2,pianist:2,early riser:2,kind:2" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -22, 0.4], ["pv-pop", 0.06, -20, 0.4], ["pv-tick", 0.14, -24, 0.3], ["pv-tick2", 0.2, -24, 0.5], ["pv-tick", 0.26, -24, 0.4], ["pv-pop2", 0.36, -22, 0.4], ["pv-whoosh", 1.14, -21, 0.4]],
  setup(L) {
    const words = this.params.words.split(",").map((w, i) => { const [t, v] = w.split(":"); return { t, v: +v, i }; });
    const scrim = el("div", "abs", L.IF);
    scrim.style.cssText = "left:420px;top:280px;width:680px;height:720px;background:radial-gradient(closest-side,rgba(23,17,12,.66),rgba(23,17,12,.45) 55%,rgba(23,17,12,0));";
    const box = el("div", "abs", L.IF); box.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const max = Math.max(...words.map(w => w.v));
    const items = words.map((w, i) => {
      const e = el("div", "abs", box); e.textContent = w.v >= 3 ? w.t : w.t.toUpperCase();
      const big = w.v >= 3;
      const fs = big ? Math.round(44 + 96 * (w.v - 3) / (max - 3)) : 22;
      const col = i === 0 ? "var(--vermilion)" : big ? (i % 3 === 1 ? "var(--tan)" : "var(--cream)") : "var(--bone)";
      e.style.cssText = `left:0;top:0;white-space:nowrap;line-height:1;color:${col};text-shadow:0 2px 14px rgba(23,17,12,.8),0 0 3px rgba(23,17,12,.6);` +
        (big ? `font:${i % 2 === 0 ? "italic " : ""}400 ${fs}px var(--serif);letter-spacing:-.01em;` : `font:500 ${fs}px var(--mono);letter-spacing:.2em;opacity:.9;`);
      return { e, w, big, fs };
    });
    return { scrim, box, items, laid: false };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (!s.laid) {   // spiral layout, measured once fonts are ready (deterministic)
      const CX = 755, CY = 630, placed = [];
      const ov = (a, b) => !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y);
      s.items.forEach((it, i) => {
        const r = it.e.getBoundingClientRect(), w = r.width + (it.big ? 16 : 18), h = it.big ? it.fs * 1.02 + 8 : it.fs + 16;
        for (let a = 0; a < 900; a += 0.09) {
          const rad = 2.6 * a, x = CX + Math.cos(a + i) * rad * 1.05 - w / 2, y = CY + Math.sin(a + i) * rad * 0.95 - h / 2;
          const R = { x, y, w, h };
          if (x < 528 || x + w > 958 || y < 366 || y + h > 990) continue;
          if (!placed.some(p => ov(p, R))) { placed.push(R); it.x = x; it.y = y - (it.big ? it.fs * 0.1 : 0); break; }
        }
        if (it.x === undefined) { it.x = -2000; it.y = 0; }
        const rr = rng(77 + i * 13); it.fx = (rr() - 0.5) * 700; it.fy = (rr() - 0.5) * 900; it.rot = (rr() - 0.5) * 30;
      });
      s.laid = true;
    }
    const out = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const si = oCubic(clamp(lt / 0.3));
    vis(s.scrim, si > 0 && out < 1); fx(s.scrim, si * (1 - out), 0);
    s.items.forEach((it, i) => {
      const t0 = 0.02 + i * 0.028;
      const p = spring(lt - t0, 0.72, 13);
      const a = clamp((lt - t0) / 0.12);
      const o = out;
      const x = it.x + it.fx * (1 - p) + it.fx * 0.25 * o, y = it.y + it.fy * (1 - p) - 60 * o * (i % 2 ? 1 : -1);
      const drift = Math.sin(lt * 3.2 + i * 1.7) * 3.5, driftX = Math.cos(lt * 2.6 + i * 2.3) * 3;
      const blur = Math.min(12, Math.abs(1 - p) * 18) + o * 10;
      fx(it.e, a * (1 - o) * (it.big ? 1 : 0.9), blur, `translate(${(x + driftX).toFixed(1)}px,${(y + drift).toFixed(1)}px) rotate(${(it.rot * (1 - p)).toFixed(2)}deg) scale(${((0.7 + 0.3 * Math.min(p, 1.1)) * (i === 0 ? 1 + 0.04 * Math.sin(Math.PI * clamp((lt - 0.5) / 0.4)) : 1)).toFixed(4)})`);
    });
  },
});
