// Hook Title: the opening line as a big editorial headline set BEHIND the creator (their head and shoulders stay in
// front of the type), with a mono kicker and one accent rule. Positioned from the head track, so it works on any
// framing; tone follows the footage (ink on light sets, ivory on dark ones).
FX.def("vx_hook-title", {
  name: "Hook Title", cat: "text",
  desc: "The hook as a huge serif headline set behind the creator: words rise out of a mask one by one, the last word in italic, a mono kicker and a short accent rule above, then the type lifts away with a soft blur.",
  use: "Opening hook: the first line of the video as a title the viewer reads in the first second, text behind you.",
  needs: ["cut", "head"],
  params: { title: "Nobody tells you *this*", kicker: "Reels · Nº 01", tone: "auto" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-thump", 0.12, -17], ["pv-shimmer", 0.3, -25]],
  setup(L) {
    const P = this.params;
    const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const box = el("div", "abs", L.IB);
    box.style.cssText = "left:60px;width:960px;top:0;text-align:center;";
    const kick = el("div", "", box);
    kick.style.cssText = "display:inline-flex;align-items:center;gap:14px;font:500 24px var(--mono);letter-spacing:.32em;text-transform:uppercase;";
    kick.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--ember)"></span><span>${esc(P.kicker)}</span>`;
    const rule = el("div", "", box);
    rule.style.cssText = "width:120px;height:3px;margin:22px auto 26px;background:var(--ember);transform-origin:50% 50%;";
    const head = el("div", "", box);
    head.style.cssText = "font:400 200px/0.9 var(--serif);letter-spacing:-.025em;white-space:nowrap;";
    // *word* = italic emphasis; words are masked lines that rise into place
    const words = String(P.title).split(/\s+/).filter(Boolean);
    const spans = words.map((w) => {
      const it = /^\*.*\*$/.test(w);
      const m = el("span", "", head);
      m.style.cssText = "display:inline-block;overflow:hidden;vertical-align:top;padding:0 .12em .08em;margin:0 -.06em;";
      const s = el("span", "", m, esc(it ? w.slice(1, -1) : w));
      s.style.cssText = `display:inline-block;${it ? "font-style:italic;" : ""}will-change:transform;`;
      return s;
    });
    return { box, kick, rule, head, spans, fitted: false };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    L.cut(true);
    if (!s.fitted) {   // fonts are loaded by the first frame: break into at most 2 lines and fit 960 px
      s.fitted = true;
      // the headline sits ABOVE the head with only the bottom of its last line tucked behind the hair, so every
      // word stays readable: it must fit between the safe top (150) and the head
      const top = k.head[1];
      let size = 200;
      s.head.style.whiteSpace = "normal";
      s.head.style.fontSize = size + "px";
      const room = () => top - 150 + size * 0.9 * 0.3;
      const fits = () => s.head.scrollWidth <= 960 && s.head.offsetHeight <= size * 0.9 * 2 + 30 && s.box.offsetHeight <= room();
      while (size > 84 && !fits()) { size -= 6; s.head.style.fontSize = size + "px"; }
      // tone: light footage gets ink type, dark footage ivory
      const dark = P.tone === "dark" || (P.tone === "auto" && (CFG.light === false));
      const ink = dark ? "var(--ivory)" : "var(--ink)";
      s.head.style.color = ink;
      s.kick.style.color = dark ? "var(--muted-l)" : "var(--muted)";
      const h = s.box.offsetHeight;
      s.y = Math.max(150, Math.min(1500 - h, top - h + size * 0.9 * 0.3));
    }
    s.box.style.top = s.y.toFixed(1) + "px";
    const ex = clamp((lt - (d - 0.24)) / 0.24), exE = iCubic(ex);
    s.kick.style.opacity = (oCubic(clamp(lt / 0.2)) * (1 - exE)).toFixed(3);
    s.kick.style.transform = `translateY(${((1 - oExpo(clamp(lt / 0.3))) * 18 - exE * 30).toFixed(1)}px)`;
    s.rule.style.transform = `scaleX(${(oExpo(clamp((lt - 0.08) / 0.4)) * (1 - exE)).toFixed(3)})`;
    s.spans.forEach((sp, i) => {
      const p = oExpo(clamp((lt - 0.04 - i * 0.06) / 0.42));
      const out = iCubic(clamp((lt - (d - 0.24) - i * 0.02) / 0.2));
      sp.style.transform = `translateY(${((1 - p) * 105 - out * 40).toFixed(2)}%)`;
      sp.style.opacity = (1 - out).toFixed(3);
      sp.style.filter = out > 0.02 ? `blur(${(out * 8).toFixed(2)}px)` : "none";
    });
    // a slow push-in keeps the hold alive
    L.cam({ s: 1 + 0.03 * ioSine(clamp(lt / d)) });
  },
});
