// Echo Type: a solid ivory word lands in front of him while a train of outlined copies recedes into depth towards
// a vanishing point at his chest; the outlines keep travelling forward like a sound echo, then the stack drains away.
FX.def("rd_echo-type", {
  name: "Echo Type", cat: "text",
  desc: "A solid ivory italic word lands in front of him while a train of hairline outlines recedes into depth towards his chest, pulsing forward one after another like an echo, then the whole stack drains back into the distance.",
  use: "Repetition, reverb and 'again and again' ideas: hooks, catchphrases and words that should ring out.",
  needs: [],
  params: { word: "again", copies: 6 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-thump", 0.12, -14], ["pv-glow", 0.16, -21], ["pv-tick2", 0.3, -24], ["pv-tick2", 0.48, -26], ["pv-tick2", 0.66, -28], ["pv-reverse", 0.94, -20]],
  setup(L) {
    const P = this.params;
    const FS = 300;
    const mk = (parent, solid) => { const d = el("div", "abs", parent);
      d.style.cssText = `left:0;top:0;width:1080px;text-align:center;font:italic 400 ${FS}px/1 var(--serif);letter-spacing:-.025em;white-space:nowrap;transform-origin:540px 150px;` +
        (solid ? "color:var(--ivory);text-shadow:0 18px 40px rgba(20,0,4,.55);" : "color:transparent;-webkit-text-stroke:2.5px #F2EDE3;");
      d.innerHTML = solid ? `${P.word}<span style="color:var(--champagne)">.</span>` : `${P.word}<span style="color:transparent">.</span>`;
      return d; };
    const wash = el("div", "abs", L.IF);
    wash.style.cssText = "left:140px;top:560px;width:800px;height:820px;border-radius:50%;background:radial-gradient(closest-side, rgba(24,2,6,.5), rgba(24,2,6,.28) 55%, rgba(24,2,6,0));";
    const copies = [...Array(P.copies)].map(() => { const c = mk(L.IF, false); c.style.filter = "drop-shadow(0 0 1px rgba(20,0,4,.95)) drop-shadow(0 0 3px rgba(20,0,4,.5))"; return c; });
    const front = mk(L.IF, true);
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1520px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted);text-transform:uppercase;white-space:nowrap;display:flex;gap:28px;";
    tag.innerHTML = `<span style="color:var(--ivory)">Echo</span><span>${P.copies} repeats</span><span>−3 dB</span>`;
    return { wash, copies, front, tag };
  },
  frame(k, L, s) {
    const lt = k.lt, n = s.copies.length;
    const F = [540, 1180], V = [540, 880];          // front word position (top-left of its line box centre) and vanishing point
    const land = spring(lt, 0.62, 15), ex = k.out(0.24, ioCubic);
    // the echo train: depth phase advances, copies flow forward from the vanishing point towards the front word
    const flow = lt * 1.6;
    s.copies.forEach((c, i) => {
      let d = (i + 1) - (flow % 1);                 // depth 0..n (1 = right behind the front word)
      d = d + (1 - land) * 2.5 + ex * 4;             // on entry the train arrives from deep; on exit it drains away
      const sc = Math.pow(0.88, d), u = 1 - sc;
      const x = F[0], y = F[1] - 1000 * u;
      const fadeIn = clamp((n - d) / 1.2), fadeNear = clamp(d / 0.6);
      const op = clamp(lt / 0.12) * fadeIn * fadeNear * (1 - 0.1 * d) * (1 - ex);
      vis(c, op > 0.01);
      if (op <= 0.01) return;
      c.style.opacity = op.toFixed(3);
      c.style.transform = `translate(${(x - 540).toFixed(1)}px,${(y - 150).toFixed(1)}px) scale(${sc.toFixed(4)})`;
      c.style.webkitTextStrokeWidth = (2.5 / Math.max(sc, 0.35)).toFixed(2) + "px";
    });
    // the front word flies in from depth and lands; on exit it sinks into the stack
    const fsc = lerp(0.55, 1, land) * (1 - 0.35 * ex);
    const fy = lerp(F[1] - 380, F[1], land) - ex * 120;
    fx(s.front, clamp(lt / 0.1) * (1 - ex), (1 - clamp(land * 1.4)) * 10 + ex * 8,
      `translate(0px,${(fy - 150).toFixed(1)}px) scale(${fsc.toFixed(4)})`);
    const wa = k.env(0.25, 0.22, oCubic, iCubic);
    fx(s.wash, wa, 0, `scale(${(0.9 + 0.1 * wa).toFixed(3)})`);
    const ta = Math.min(oExpo(clamp((lt - 0.2) / 0.3)), 1 - k.out(0.16, iCubic));
    fx(s.tag, ta, 0, `translateX(${((1 - ta) * -20).toFixed(1)}px)`);
  },
});
