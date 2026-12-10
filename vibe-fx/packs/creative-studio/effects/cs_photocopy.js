// Photocopy: a copier lamp bar sweeps down and leaves a high-contrast xerox of the shot (toner speckle, drum streaks,
// lid-shadow edges, a hair of skew), then a second pass of the lamp restores the colour.
FX.def("cs_photocopy", {
  name: "Photocopy", cat: "person",
  desc: "A copier's lamp bar sweeps down the frame and leaves a crunchy black-and-cream xerox of him, with toner speckle, grey drum streaks and dark lid-shadow edges, then a second pass of the lamp prints the colour back.",
  use: "Zine, DIY, punk or 'copy that' moments; anything about duplicating, sharing or going analogue.",
  needs: [],
  params: { label: "COPY 01 / 01  ·  100%  ·  DARKER" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-riser", 0.0, -26], ["pv-click", 0.34, -18], ["pv-tick", 0.48, -23], ["pv-swipe", 0.86, -17], ["pv-click", 1.14, -21]],
  setup(L) {
    const P = this.params;
    const sv = el("div", "abs", L.IF);
    sv.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="csXerox" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values=".33 .55 .12 0 0  .33 .55 .12 0 0  .33 .55 .12 0 0  0 0 0 1 0"/>
        <feGaussianBlur stdDeviation="1.1"/><feComponentTransfer><feFuncR type="linear" slope="1.25" intercept="0.05"/><feFuncG type="linear" slope="1.25" intercept="0.05"/><feFuncB type="linear" slope="1.25" intercept="0.05"/></feComponentTransfer>
        <feComponentTransfer>
          <feFuncR type="table" tableValues=".09 .09 .09 .09 .14 .55 .93 .945 .945 .945"/>
          <feFuncG type="table" tableValues=".067 .067 .067 .067 .11 .52 .89 .91 .91 .91"/>
          <feFuncB type="table" tableValues=".047 .047 .047 .047 .09 .47 .82 .847 .847 .847"/>
        </feComponentTransfer>
      </filter></defs></svg>`;
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#EFE6D8;";
    const img = el("div", "abs", wrap); img.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#csXerox);transform-origin:540px 960px;transform:rotate(.35deg) translate(5px,-3px) scale(1.012);";
    const ghost = el("div", "abs", wrap); ghost.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:url(#csXerox);mix-blend-mode:multiply;opacity:.22;transform-origin:540px 960px;transform:rotate(.35deg) translate(7px,-3px) scale(1.012);";
    // toner speckle, drum streaks, lid-shadow edges: one static texture
    const tc = document.createElement("canvas"); tc.width = 1080; tc.height = 1920; const g = tc.getContext("2d"), r = rng(9071);
    for (let i = 0; i < 5200; i++) { let x = r() * 1080, y = r() * 1920; const z = r(); if (z < 0.4) { x = 120 + r() * 160 + (i % 3) * 300; y = (i * 37) % 1920; }
      g.fillStyle = z < 0.75 ? `rgba(23,17,12,${(0.25 + r() * 0.5).toFixed(3)})` : `rgba(239,230,216,${(0.4 + r() * 0.5).toFixed(3)})`;
      const sz = 0.5 + r() * (z < 0.03 ? 2.6 : 0.9); g.beginPath(); g.arc(x, y, sz, 0, 7); g.fill(); }
    [[118, 14, .22], [341, 3, .35], [612, 26, .16], [655, 2, .3], [884, 9, .24], [990, 2, .28]].forEach(([x, w, a]) => {
      const gr = g.createLinearGradient(0, 0, 0, 1920); gr.addColorStop(0, `rgba(23,17,12,${a})`); gr.addColorStop(.5, `rgba(23,17,12,${a * 0.5})`); gr.addColorStop(1, `rgba(23,17,12,${a})`);
      g.fillStyle = gr; g.fillRect(x, 0, w, 1920); });
    let gr = g.createLinearGradient(0, 0, 110, 0); gr.addColorStop(0, "rgba(23,17,12,.97)"); gr.addColorStop(.35, "rgba(23,17,12,.7)"); gr.addColorStop(1, "rgba(23,17,12,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 110, 1920);
    gr = g.createLinearGradient(0, 0, 0, 90); gr.addColorStop(0, "rgba(23,17,12,.9)"); gr.addColorStop(1, "rgba(23,17,12,0)"); g.fillStyle = gr; g.fillRect(0, 0, 1080, 90);
    gr = g.createLinearGradient(1080, 0, 1030, 0); gr.addColorStop(0, "rgba(23,17,12,.85)"); gr.addColorStop(1, "rgba(23,17,12,0)"); g.fillStyle = gr; g.fillRect(1030, 0, 50, 1920);
    gr = g.createLinearGradient(0, 1920, 0, 1850); gr.addColorStop(0, "rgba(23,17,12,.9)"); gr.addColorStop(1, "rgba(23,17,12,0)"); g.fillStyle = gr; g.fillRect(0, 1850, 1080, 70);
    const tex = el("div", "abs", wrap); tex.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url(${tc.toDataURL()}) 0 0/1080px 1920px;`;
    // stamp-like copy counter, typed on the copy
    const lab = el("div", "abs", wrap);
    lab.style.cssText = "left:90px;top:1446px;padding:12px 18px;background:#EFE6D8;box-shadow:0 6px 16px rgba(24,12,4,.35);font:700 22px var(--mono);letter-spacing:.2em;color:#1d1712;white-space:nowrap;transform-origin:0 50%";
    lab.innerHTML = `${P.label}<span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:var(--vermilion);margin-left:16px;vertical-align:1px"></span>`;
    // the lamp bar
    const bar = el("div", "abs", L.OV);
    bar.style.cssText = "left:0;top:0;width:1080px;height:0;";
    bar.innerHTML = `<div style="position:absolute;left:0;right:0;top:-260px;height:260px;background:linear-gradient(180deg,rgba(255,244,222,0),rgba(255,244,222,.16))"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:200px;background:linear-gradient(180deg,rgba(255,244,222,.22),rgba(255,244,222,0))"></div>
      <div style="position:absolute;left:0;right:0;top:-16px;height:32px;background:linear-gradient(180deg,rgba(255,236,200,0),rgba(255,246,228,.85) 40%,rgba(255,252,244,1) 50%,rgba(255,246,228,.85) 60%,rgba(255,236,200,0));filter:blur(2px)"></div>
      <div style="position:absolute;left:0;right:0;top:-46px;height:92px;background:radial-gradient(60% 50% at 50% 50%,rgba(255,214,160,.55),rgba(255,214,160,0));"></div>`;
    return { wrap, img, ghost, lab, bar };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.frameEl(s.img); L.frameEl(s.ghost);
    const a = ioCubic(clamp(lt / 0.38)), b = ioCubic(clamp((lt - (d - 0.34)) / 0.34));
    const pass2 = lt > d - 0.34;
    const y = (pass2 ? b : a) * 1980 - 30;
    const top = pass2 ? y : -10, bot = pass2 ? 1930 : y;
    const on = a > 0 && b < 1;
    vis(s.wrap, on);
    vis(s.bar, (a > 0 && a < 1) || (b > 0 && b < 1));
    if (!on) return;
    s.wrap.style.clipPath = `inset(${Math.max(0, top).toFixed(1)}px 0 ${Math.max(0, 1920 - bot).toFixed(1)}px 0)`;
    s.bar.style.transform = `translateY(${y.toFixed(1)}px)`;
    s.bar.style.opacity = Math.sqrt(Math.sin(Math.PI * (pass2 ? b : a))).toFixed(3);
    // the copy "drops" onto the tray: tiny settle once the first pass is done
    const land = spring(lt - 0.38, 0.5, 20);
    s.img.style.transform = `rotate(${(0.55 + (1 - Math.min(land, 1.2)) * 0.4).toFixed(3)}deg) translate(6px,${(-4 + (1 - Math.min(land, 1.2)) * 8).toFixed(1)}px) scale(1.012)`;
    const li = oQuint(clamp((lt - 0.4) / 0.2));
    fx(s.lab, li, 0, `translateX(${((1 - li) * -16).toFixed(1)}px) rotate(-1.2deg)`);
  },
});
