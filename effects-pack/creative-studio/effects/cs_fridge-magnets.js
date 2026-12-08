// Fridge Magnets: chunky lacquered letter magnets are pulled onto the steel wire shelving one by one (accelerating like a real
// magnet), clack into place with a wobble and spell a word; one slips and swings, then they are plucked off.
FX.def("cs_fridge-magnets", {
  name: "Fridge Magnets", cat: "text",
  desc: "Chunky glossy letter magnets are yanked onto the studio's steel wire shelf one after another, each accelerating in like a real magnet and clacking down with a wobble to spell a word; the last letter slips and swings on its corner, then they're plucked off.",
  use: "Playful one-word titles and punchlines: home, family, kids, routines, or any warm, light-hearted beat.",
  needs: [],
  params: { word: "PLAY" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-click", 0.10, -14, 0.3], ["pv-click", 0.17, -15, 0.35], ["pv-click", 0.24, -14, 0.4], ["pv-click", 0.31, -13, 0.45], ["pv-tick2", 0.58, -18, 0.45], ["pv-swipe", 0.98, -21, 0.4]],
  setup(L) {
    const word = (this.params.word || "PLAY").toUpperCase().slice(0, 5);
    // letter colours: cream enamel, khaki, the one vermilion, deep teal (the navy poster), brass
    const COL = [["#F2E7D4", "#BDA98A"], ["#C8A77A", "#8E6F47"], ["#E4572E", "#9E3518"], ["#2F5B5E", "#1A3537"], ["#E3C08A", "#A07A42"]];
    const ORDER = [0, 1, 2, 3, 4];
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const r = rng(311);
    const widths = { I: 46, J: 72, L: 76, M: 118, W: 128, A: 100, Y: 96, P: 90, O: 104, Q: 104, G: 100, C: 96, D: 98 };
    const ws = [...word].map(c => widths[c] || 92);
    const gap = -2, total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1);
    let x = 738 - total / 2;
    const M = [...word].map((c, i) => {
      const [fg, side] = COL[ORDER[i % 5]];
      const m = el("div", "abs", wrap);
      m.style.cssText = `left:${x.toFixed(0)}px;top:540px;width:${ws[i]}px;height:150px;transform-origin:50% 60%;`;
      // shadow on the shelf (separate so it can grow when the magnet is in the air)
      const sh = el("div", "abs", m, c);
      sh.style.cssText = `left:0;top:0;width:100%;text-align:center;font:900 146px/150px 'Inter Display',Inter,sans-serif;letter-spacing:0;color:rgba(20,10,3,.8);`;
      // the extruded plastic body: stacked offsets toward the lower left (light comes from the window, screen-right)
      const body = el("div", "abs", m, c);
      let ts = []; for (let j = 1; j <= 7; j++) ts.push(`${-j * 0.8}px ${j * 1.0}px 0 ${side}`);
      body.style.cssText = `left:0;top:0;width:100%;text-align:center;font:900 146px/150px 'Inter Display',Inter,sans-serif;color:${side};text-shadow:${ts.join(",")};`;
      // glossy face: gradient clipped to the glyph, specular toward the window
      const face = el("div", "abs", m, c);
      face.style.cssText = `left:0;top:0;width:100%;text-align:center;font:900 146px/150px 'Inter Display',Inter,sans-serif;
        background:linear-gradient(115deg, ${fg} 0%, ${fg} 52%, rgba(255,248,236,.9) 63%, ${fg} 72%, ${fg} 100%);
        -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;`;
      const o = { m, sh, body, face, x, w: ws[i], rest: (r() - .5) * 9, dy: (r() - .5) * 16, from: [(r() - .5) * 260 + 120, -120 - r() * 160] };
      x += ws[i] + gap;
      return o;
    });
    return { M };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, n = s.M.length;
    s.M.forEach((o, i) => {
      const ti = 0.03 + i * 0.07;           // the moment of release toward the shelf
      const tHit = ti + 0.1;                // contact
      const a = lt - ti;
      if (a < 0) { o.m.style.opacity = 0; return; }
      // magnetic pull: accelerating approach (iCubic), then a clack + rotational wobble spring
      const ap = clamp(a / 0.1), pull = iCubic(ap);
      const after = lt - tHit;
      let sc, tx, ty, rot, blur, lift;
      const last = i === n - 1;
      // the slip: the last letter loses grip and swings on its corner, then settles
      const slip = last ? spring(lt - 0.56, 0.32, 15) : 0;
      if (after < 0) {
        sc = lerp(1.55, 1, pull); tx = o.from[0] * (1 - pull); ty = o.from[1] * (1 - pull); rot = o.rest + (1 - pull) * 24 * (i % 2 ? 1 : -1);
        blur = (1 - ap) * 5 + ap * 2.5; lift = 1 - pull;
      } else {
        const sq = Math.exp(-after * 26) * Math.sin(after * 60);     // impact squash
        sc = 1 - 0.06 * sq; tx = 0; ty = 0;
        rot = o.rest + 7 * Math.exp(-after * 9) * Math.sin(after * 34) * (i % 2 ? 1 : -1);
        blur = 0; lift = 0;
      }
      rot += slip * 16; ty += slip * 18; tx += slip * -6;
      // exit: plucked off toward camera, quick succession
      const ex = clamp((lt - (d - 0.2) - i * 0.03) / 0.13), exE = iCubic(ex);
      sc *= 1 + exE * 0.5; ty -= exE * 120; tx += exE * 70; rot += exE * 18; blur += exE * 7; lift = Math.max(lift, exE);
      const op = Math.min(clamp(a / 0.05), 1 - clamp((ex - 0.5) / 0.5));
      o.m.style.opacity = op.toFixed(3);
      o.m.style.transform = `translate(${tx.toFixed(1)}px, ${(ty + o.dy).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      o.m.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : "none";
      // shadow falls down-left; in the air it is larger, softer and further away
      const sx = -8 - lift * 38, sy = 12 + lift * 60, sb = 6 + lift * 22;
      o.sh.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) scale(${(1 - lift * 0.08).toFixed(3)})`;
      o.sh.style.filter = `blur(${sb.toFixed(1)}px)`;
      o.sh.style.opacity = (0.75 - lift * 0.45).toFixed(3);
    });
  },
});
