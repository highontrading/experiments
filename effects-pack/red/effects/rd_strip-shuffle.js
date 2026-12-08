// Strip Shuffle: the frame is cut into horizontal bands of different heights that slide out of register in both
// directions, revealing ink between them with indexed hairline seams, then lock back one by one with a click.
FX.def("rd_strip-shuffle", {
  name: "Strip Shuffle", cat: "frame",
  desc: "The shot splits into horizontal bands of different heights that glide out of register in alternating directions over ink, with numbered ivory seams, then snap back into place band by band.",
  use: "Transitions, 'let me rearrange that' beats, fashion-editorial rhythm on a drop or a cut.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -16, -0.3], ["pv-whip", 0.08, -19, 0.3], ["pv-tick2", 0.62, -18, -0.2], ["pv-tick2", 0.68, -19, 0.2], ["pv-tick", 0.74, -19], ["pv-thump", 0.84, -15]],
  H: [210, 160, 260, 140, 230, 180, 250, 150, 340],
  D: [-200, 250, -130, 310, -270, 170, -230, 140, -110],
  setup(L) {
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#0B0708;";
    const bands = [], seams = [], labs = [];
    let y = 0;
    this.H.forEach((h, i) => {
      const b = el("div", "abs", box);
      b.style.cssText = `left:0;top:${y}px;width:1080px;height:${h}px;background-repeat:no-repeat;`;
      b.dataset.y = y; bands.push(b);
      if (i > 0) { const sm = el("div", "abs", L.OV);
        sm.style.cssText = `left:0;top:${y - 1}px;width:1080px;height:2px;background:rgba(242,237,227,.55);transform-origin:${i % 2 ? "0" : "100%"} 50%;`; seams.push(sm); }
      const lb = el("div", "abs", L.OV, String(i + 1).padStart(2, "0"));
      lb.style.cssText = `top:${y + 14}px;${i % 2 ? "right:136px" : "left:72px"};font:500 20px var(--mono);letter-spacing:.2em;color:${i === 4 ? "var(--champagne)" : "var(--ivory)"};`;
      labs.push(lb);
      y += h;
    });
    return { box, bands, seams, labs };
  },
  frame(k, L, s) {
    const lt = k.lt, n = this.H.length;
    L.video({ hide: true });
    let alive = 0;
    s.bands.forEach((b, i) => {
      L.frameEl(b);
      b.style.backgroundSize = "1080px 1920px";
      const y = +b.dataset.y;
      // out: staggered glide; back: staggered spring lock (outer bands first)
      const o = oExpo(clamp((lt - i * 0.022) / 0.3));
      const order = [0, 8, 1, 7, 2, 6, 3, 5, 4].indexOf(i);
      const tb = lt - 0.56 - order * 0.035;
      const back = tb <= 0 ? 0 : spring(tb, 0.62, 19);
      const drift = 18 * Math.sin(lt * 3 + i) * (1 - clamp(back)) * (1 - clamp(tb * 8));   // keeps the held state alive
      const dx = this.D[i] * o * (1 - back) + drift * o;
      alive += Math.abs(dx);
      b.style.backgroundPosition = `${dx.toFixed(2)}px ${-y}px`;
      const sh = clamp(Math.abs(dx) / 60);
      b.style.boxShadow = sh > 0.01 ? `0 0 40px rgba(0,0,0,${(0.55 * sh).toFixed(3)})` : "none";
      const bl = tb > 0 && tb < 0.08 ? (1 - tb / 0.08) * 2.5 : lt > 0 && lt < 0.3 ? Math.sin(Math.PI * o) * 3 : 0;   // motion blur only while moving
      b.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
    });
    // when everything is locked back the box can go (no residue)
    const done = lt > 0.6 && alive < 0.5;
    vis(s.box, !done);
    if (done) L.video({ hide: false });
    const sa = Math.min(oCubic(clamp(lt / 0.2)), 1 - ioCubic(clamp((lt - 0.7) / 0.22)));
    s.seams.forEach((sm, i) => { sm.style.transform = `scaleX(${oExpo(clamp((lt - 0.04 - i * 0.02) / 0.35)).toFixed(4)})`; sm.style.opacity = sa.toFixed(3); });
    s.labs.forEach((lb, i) => { const a = clamp((lt - 0.12 - i * 0.02) / 0.25);
      fx(lb, oCubic(a) * sa, 0, `translateY(${((1 - oExpo(a)) * 10).toFixed(1)}px)`); });
    L.cam({ s: 1 });
  },
});
