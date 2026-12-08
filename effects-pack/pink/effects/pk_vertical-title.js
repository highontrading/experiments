// Vertical Title: a tall serif title set sideways along the left edge, letters rising out of their baseline one after another.
FX.def("pk_vertical-title", {
  name: "Vertical Title", cat: "text",
  desc: "A towering serif title runs up the left edge like a magazine spine, each letter rising out of its baseline in a wave from the floor to the top, tucked behind his arm, with a mono spine label and a champagne hairline on the opposite edge.",
  use: "Chapter titles, names and one-line themes when the centre belongs to the subject: editorial, calm and very readable.",
  needs: ["cut"],
  params: { title: "Blush|Edit", spine: "THE BLUSH ISSUE — Nº 10" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18, -0.5], ["pv-shimmer", 0.1, -22, -0.5], ["pv-tick2", 0.3, -24, 0.5], ["pv-thump", 0.36, -18, -0.4], ["pv-reverse", 0.98, -22, -0.4]],
  setup(L) {
    const P = this.params;
    const [w1, w2] = P.title.split("|");
    const FS = 262;
    const title = el("div", "abs", L.IB);
    title.style.cssText = `left:50px;top:1548px;transform-origin:0 0;transform:rotate(-90deg);white-space:nowrap;font:400 ${FS}px/1 var(--serif);letter-spacing:-.012em;`;
    const letters = [];
    const add = (word, it) => [...word].forEach(c => {
      const m = el("span", "", title); m.style.cssText = `display:inline-block;overflow:hidden;height:${FS * 1.08}px;vertical-align:top;padding:0 .1em;margin:0 -.1em;`;
      const s = el("span", "", m, c === " " ? "&nbsp;" : c);
      s.style.cssText = `display:inline-block;${it ? "font-style:italic;color:var(--wine);padding-right:.02em;" : "color:var(--ink);"}`;
      letters.push(s); });
    add(w1, false);
    const gap = el("span", "", title); gap.style.cssText = "display:inline-block;width:.24em";
    add(w2, true);
    // champagne hairline under the spine label
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:939px;top:1066px;width:2px;height:380px;background:linear-gradient(180deg,#B8894A,#E2C18A 70%,rgba(226,193,138,0));transform-origin:50% 0;";
    // spine label on the right column, reading top to bottom
    const spine = el("div", "abs", L.OV);
    spine.style.cssText = "left:952px;top:560px;transform-origin:0 0;transform:rotate(90deg);white-space:nowrap;font:500 22px/1 var(--mono);letter-spacing:.3em;color:var(--wine);";
    spine.innerHTML = `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--ember);margin-right:18px;vertical-align:1px"></span>${P.spine}`;
    return { title, letters, rule, spine };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, n = s.letters.length;
    const ex = k.out(0.22, iCubic);
    // the wave: first letter (at the floor) leads, the last (at the top) follows
    s.letters.forEach((c, i) => {
      const a = spring(lt - 0.02 - i * 0.035, 0.8, 17);
      const o = clamp(ex * 1.6 - (n - 1 - i) * 0.05);          // exit: top letters sink first
      const y = (1 - a) * 300 + o * 300;
      const bl = (1 - clamp(a * 1.3)) * 10 + o * 8;
      c.style.transform = `translateY(${y.toFixed(1)}px)`;
      c.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
      c.style.opacity = (clamp(a * 2) * (1 - clamp(o * 1.3))).toFixed(3);
    });
    // hold: the spine drifts slowly upward and tracking opens a hair
    const hold = ioSine(clamp(lt / k.d));
    s.title.style.transform = `translateY(${(-26 * hold).toFixed(1)}px) rotate(-90deg)`;
    s.title.style.letterSpacing = `${(-0.012 + 0.01 * hold).toFixed(4)}em`;
    // hairline grows from the floor
    s.rule.style.transform = `scaleY(${(oExpo(clamp((lt - 0.12) / 0.6)) * (1 - ex)).toFixed(4)})`;
    // spine label slides down into place
    const sa = oExpo(clamp((lt - 0.18) / 0.45));
    fx(s.spine, clamp((lt - 0.18) / 0.15) * (1 - ex), (1 - sa) * 6 + ex * 6, `translateY(${((1 - sa) * -80 + ex * 60).toFixed(1)}px) rotate(90deg)`);
  },
});
