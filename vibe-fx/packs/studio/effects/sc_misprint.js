// Misprint: a huge word stamps onto the backdrop behind him in two riso ink layers, steel and copper, badly
// misregistered (offset, slightly rotated, halftone texture, overprint darkening where they overlap); the layers
// drift, then slide into perfect registration with a snap, the registration marks closing into one.
FX.def("sc_misprint", {
  name: "Misprint", cat: "text",
  desc: "A huge word stamps onto the wall behind him in two riso ink layers, steel and copper, misregistered and overprinting darker where they cross, then the plates slide into perfect registration with a snap as the crop-mark targets close into one.",
  use: "Print, zine and editorial flavour for a key word; a tactile title or a 'getting it right' beat.",
  needs: ["cut"],
  params: { word: "INK", sub: "Riso · 2 inks" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.0, -13, -0.3], ["paper", 0.02, -20, -0.3], ["pv-thump", 0.08, -17, -0.2], ["pv-swipe", 0.5, -21, -0.3], ["pv-click", 0.62, -15, -0.3], ["pv-whip", 1.0, -20, -0.3]],
  setup(L) {
    const P = this.params;
    const box = el("div", "abs", L.IB);
    box.style.cssText = "left:58px;top:420px;width:640px;height:520px;";
    const lay = (col, cls) => `<div class="${cls}" style="position:absolute;left:0;top:0;mix-blend-mode:multiply;font:400 440px/440px var(--cond, Condensed);font-family:Condensed;letter-spacing:.01em;
        color:transparent;background:radial-gradient(circle,rgba(18,24,32,.22) 1.1px,transparent 1.7px) 0 0/7px 7px,radial-gradient(circle,rgba(255,255,255,.16) 1px,transparent 1.6px) 3px 4px/9px 9px,${col};
        -webkit-background-clip:text;background-clip:text;white-space:nowrap">${P.word}</div>`;
    box.innerHTML = lay("#6F8492", "ls") + lay("#B8703F", "lc") +
      `<div class="sub" style="position:absolute;left:66px;top:468px;font:500 22px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:rgba(18,24,32,.78)">${P.sub}</div>`;
    const mk = (c) => `<g stroke="${c}" stroke-width="2.4" fill="none" style="mix-blend-mode:multiply"><circle r="15"/><path d="M -26 0 H 26 M 0 -26 V 26"/></g>`;
    const marks = el("div", "abs", L.IB);
    marks.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    marks.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <g class="m1s">${mk("#6F8492")}</g><g class="m1c">${mk("#B8703F")}</g><g class="m2s">${mk("#6F8492")}</g><g class="m2c">${mk("#B8703F")}</g>
      <g class="bars"><rect x="0" y="0" width="22" height="22" fill="#6F8492"/><rect x="26" y="0" width="22" height="22" fill="#B8703F"/><rect x="52" y="0" width="22" height="22" fill="#50402F"/></g></svg>`;
    const q = (c) => marks.querySelector(c);
    return { box, ls: box.querySelector(".ls"), lc: box.querySelector(".lc"), sub: box.querySelector(".sub"), m: [q(".m1s"), q(".m1c"), q(".m2s"), q(".m2c")], bars: q(".bars"), marks };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, REG = 0.56;
    L.cut(true);
    // stamp in: both plates land (copper a beat later), scale down onto the paper
    const st = oExpo(clamp(lt / 0.12)), st2 = oExpo(clamp((lt - 0.06) / 0.12));
    const ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    // misregistration: offsets drift, then spring to zero at REG
    const reg = spring(lt - REG, 0.55, 22);
    const drift = (a, f, p) => a * Math.sin(lt * f + p);
    const mis = 1 - reg;
    const sx = (-34 + drift(5, 9, 0.3)) * mis, sy = (20 + drift(4, 11, 1)) * mis, sr = -1.4 * mis;
    const cx = (40 + drift(6, 8, 2)) * mis, cy = (-26 + drift(5, 10, 0.5)) * mis, cr = 1.8 * mis;
    s.ls.style.transform = `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px) rotate(${sr.toFixed(3)}deg) scale(${(1.08 - 0.08 * st).toFixed(4)})`;
    s.lc.style.transform = `translate(${cx.toFixed(2)}px,${cy.toFixed(2)}px) rotate(${cr.toFixed(3)}deg) scale(${(1.08 - 0.08 * st2).toFixed(4)})`;
    s.ls.style.opacity = (st * (1 - ex)).toFixed(3); s.lc.style.opacity = (st2 * (1 - ex)).toFixed(3);
    s.box.style.filter = ex > 0.01 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    const su = oCubic(clamp((lt - 0.2) / 0.24));
    s.sub.style.opacity = (su * (1 - ex)).toFixed(3); s.sub.style.transform = `translateY(${((1 - su) * 12).toFixed(1)}px)`;
    // registration marks: top-left of the word block and bottom-right; the two colours close into one
    const P1 = [92, 470], P2 = [92, 874];
    const tr = (g, p, dx, dy, r) => g.setAttribute("transform", `translate(${(p[0] + dx).toFixed(1)} ${(p[1] + dy).toFixed(1)}) rotate(${r.toFixed(2)})`);
    tr(s.m[0], P1, sx, sy, sr); tr(s.m[1], P1, cx, cy, cr); tr(s.m[2], P2, sx, sy, sr); tr(s.m[3], P2, cx, cy, cr);
    s.marks.style.opacity = (clamp((lt - 0.1) / 0.12) * (1 - ex)).toFixed(3);
    s.bars.setAttribute("transform", `translate(368 ${P2[1] + 18})`);
    s.bars.setAttribute("opacity", su.toFixed(3));
  },
});
