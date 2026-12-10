// Brass Nameplate: an engraved, brushed-brass plaque is set onto the piano's lower panel (screws, bevel, contact
// shadow on the walnut); the camera leans in and a specular glint rakes across the engraving from the window side.
FX.def("cs_brass-nameplate", {
  name: "Brass Nameplate", cat: "text",
  desc: "An engraved brushed-brass plaque settles onto the piano's walnut panel with four slotted screws and a soft contact shadow; the camera leans in as a bright specular glint rakes across the engraved name from the window side.",
  use: "Introducing a person, a studio or a brand with heritage: names, titles, 'est.' dates and founder credits.",
  needs: [],
  params: { name: "Theo <i>Marlow</i>", sub: "STUDIO · EST. 2026" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-thump", 0.04, -15], ["pv-click", 0.1, -21, -0.5], ["pv-shimmer", 0.38, -18, -0.4], ["pv-glass", 0.44, -24, -0.4], ["pv-reverse", 0.98, -23]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:112px;top:1176px;width:214px;height:112px;perspective:700px;";
    const sh = el("div", "abs", wrap);
    sh.style.cssText = "left:-6px;top:4px;width:220px;height:116px;border-radius:8px;background:rgba(14,7,2,.75);filter:blur(7px);";
    const pl = el("div", "abs", wrap);
    pl.style.cssText = "left:0;top:0;width:214px;height:112px;border-radius:7px;overflow:hidden;transform-origin:0 50%;" +
      "background:repeating-linear-gradient(90deg,rgba(255,250,230,.07) 0 1px,rgba(80,50,15,.05) 1px 3px,rgba(255,245,220,.04) 3px 4px)," +
      "linear-gradient(100deg,#8E6630 0%,#C9A061 22%,#E8CB91 46%,#B88A47 64%,#D9B676 84%,#9A7136 100%);" +
      "box-shadow:inset 0 0 0 1px rgba(255,236,190,.45), inset 0 0 0 4px rgba(120,82,30,.5), inset 0 0 0 5px rgba(255,236,190,.35), inset -2px -3px 6px rgba(70,40,10,.45), inset 2px 2px 4px rgba(255,240,200,.4);";
    const eng = (sz, fam, ls) => `font:${fam};font-size:${sz}px;letter-spacing:${ls};color:#4A2F12;text-shadow:0 1px 0 rgba(255,238,196,.75), 0 -1px 0 rgba(50,28,8,.55);white-space:nowrap;`;
    pl.innerHTML = `
      ${[[10, 10], [196, 10], [10, 94], [196, 94]].map(([x, y], i) => `<div style="position:absolute;left:${x}px;top:${y}px;width:9px;height:9px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#F6E2B4,#A57A3C 70%);box-shadow:0 1px 1px rgba(40,20,4,.6)"><div style="position:absolute;left:1px;top:4px;width:7px;height:1.2px;background:#5A3A14;transform:rotate(${[20, -35, 70, 5][i]}deg)"></div></div>`).join("")}
      <div style="position:absolute;left:0;right:0;top:20px;text-align:center;${eng(12, "500 12px var(--mono)", ".2em")}">${P.sub}</div>
      <div style="position:absolute;left:0;right:0;top:40px;text-align:center;${eng(40, "400 40px var(--serif)", "-.01em")};line-height:1">${P.name}</div>
      <div style="position:absolute;left:62px;right:62px;top:88px;height:1px;background:rgba(70,42,12,.55);box-shadow:0 1px 0 rgba(255,238,196,.6)"></div>
      <div style="position:absolute;left:104px;top:85px;width:7px;height:7px;border-radius:50%;background:#E4572E;box-shadow:inset 0 1px 1px rgba(255,200,170,.6), 0 1px 0 rgba(255,238,196,.6)"></div>
      <div class="gl" style="position:absolute;top:-40px;left:0;width:90px;height:200px;background:linear-gradient(90deg,rgba(255,250,235,0),rgba(255,252,240,1) 22%,rgba(255,250,235,0) 40%,rgba(255,250,235,0) 64%,rgba(255,250,235,.8) 72%,rgba(255,250,235,0) 80%);mix-blend-mode:screen;transform-origin:0 0"></div>`;
    // window light falling on the plate (soft warm wash in the room)
    const bloom = el("div", "abs", L.IF);
    bloom.style.cssText = "left:150px;top:1180px;width:120px;height:100px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,200,130,.35),rgba(255,180,110,0));mix-blend-mode:screen;";
    return { wrap, sh, pl, gl: pl.querySelector(".gl"), bloom };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (lt >= d + 0.02) { vis(s.wrap, false); vis(s.bloom, false); return; }
    vis(s.wrap, true); vis(s.bloom, true);
    // placed: drops onto the panel from slightly in front (bigger, softer shadow), settles with a little spring
    const land = spring(lt - 0.02, 0.62, 19);
    const out = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    const sc = 1 + (1 - land) * 0.22, a = clamp((lt - 0.02) / 0.07) * (1 - out);
    s.pl.style.transform = `rotateY(16deg) skewY(-4deg) scale(${sc.toFixed(4)}) translateY(${(out * 14).toFixed(1)}px)`;
    s.pl.style.opacity = a.toFixed(3);
    fx(s.sh, a * (0.45 + 0.55 * clamp(land)), 0, `translate(${((1 - land) * -18).toFixed(1)}px, ${((1 - land) * 22).toFixed(1)}px) rotateY(16deg) skewY(-4deg) scale(${(sc * (1 + (1 - land) * 0.1)).toFixed(4)})`);
    s.sh.style.filter = `blur(${(5 + (1 - clamp(land)) * 14).toFixed(1)}px)`;
    // glint rakes from right (window) to left
    const gp = ioCubic(clamp((lt - 0.36) / 0.42));
    s.gl.style.transform = `translateX(${lerp(260, -110, gp).toFixed(1)}px) rotate(18deg)`;
    s.gl.style.opacity = (Math.sin(Math.PI * gp) * 0.95).toFixed(3);
    fx(s.bloom, Math.sin(Math.PI * gp) * 0.8 * (1 - out));
    // camera leans in on the plaque and back out
    const z = ioCubic(clamp(lt / 0.42)) * (1 - ioCubic(clamp((lt - (d - 0.26)) / 0.26)));
    L.cam({ s: 1 + 0.55 * z, ox: 220, oy: 1232, x: 112 * z, y: -150 * z });
  },
});
