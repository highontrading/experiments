// Memories: a photos-app "Memories" card slides up beside him with a slow Ken Burns of another moment of him and a
// serif title + date, story segments fill, then the card flips over to the next memory and slides away.
FX.def("ls_memories", {
  name: "Memories", cat: "ui",
  desc: "A photos-app 'Memories' card slides up beside him with a slow Ken Burns of another moment of him, a serif title and date; its story bar fills and the card flips over to the next memory.",
  use: "Nostalgia, throwbacks, 'a year ago today', recaps and before/after stories.",
  needs: [],
  params: { a: ["Evenings at home", "DEC 2026 · 14 PHOTOS"], b: ["Last summer", "AUG 2026 · 32 PHOTOS"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.4], ["pv-pop2", 0.16, -23, -0.4], ["pv-whip", 0.56, -19, -0.4], ["pv-glass", 0.66, -23, -0.4], ["pv-swipe", 0.98, -21, -0.4]],
  setup(L) {
    const P = this.params;
    const X = 76, Y = 890, CW = 400, CH = 540;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = `left:${X}px;top:${Y}px;width:${CW}px;height:${CH}px;perspective:1400px;`;
    const card = el("div", "abs", stage);
    card.style.cssText = `inset:0;transform-style:preserve-3d;`;
    const face = (d, back, f) => {
      const fc = el("div", "abs", card);
      fc.style.cssText = `inset:0;border-radius:32px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background:#1D1611;
        box-shadow:0 40px 80px rgba(20,10,3,.6),0 10px 24px rgba(20,10,3,.4);${back ? "transform:rotateY(180deg);" : ""}`;
      const ph = el("div", "abs", fc); ph.style.cssText = `inset:0;background-repeat:no-repeat;filter:${back ? "sepia(.3) saturate(1.05) contrast(1.04) brightness(1.04)" : "sepia(.12) contrast(1.04)"};`;
      const gr = el("div", "abs", fc); gr.style.cssText = `inset:0;background:linear-gradient(180deg,rgba(18,13,9,.55) 0%,rgba(18,13,9,0) 26%,rgba(18,13,9,0) 50%,rgba(18,13,9,.82) 100%);`;
      fc.insertAdjacentHTML("beforeend", `
        <div style="position:absolute;left:24px;right:24px;top:20px;display:flex;gap:8px">
          <div style="flex:1;height:4px;border-radius:2px;background:rgba(246,238,223,.3);overflow:hidden"><b class="s1" style="display:block;height:100%;width:0;background:var(--ivory)"></b></div>
          <div style="flex:1;height:4px;border-radius:2px;background:rgba(246,238,223,.3);overflow:hidden"><b class="s2" style="display:block;height:100%;width:0;background:var(--ivory)"></b></div></div>
        <div style="position:absolute;left:26px;top:44px;display:flex;align-items:center;gap:12px;font:700 20px var(--mono);letter-spacing:.22em;color:var(--ivory)">
          <span style="width:9px;height:9px;border-radius:50%;background:var(--amber);box-shadow:0 0 12px var(--amber)"></span>MEMORIES</div>
        <div class="tt" style="position:absolute;left:28px;right:24px;bottom:72px;font:400 58px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em">${d[0].replace(/(\S+)$/, "<i>$1</i>")}</div>
        <div class="dt" style="position:absolute;left:30px;bottom:34px;font:500 20px var(--mono);letter-spacing:.18em;color:rgba(246,238,223,.72)">${d[1]}</div>`);
      return { fc, ph, s1: fc.querySelector(".s1"), s2: fc.querySelector(".s2"), tt: fc.querySelector(".tt"), dt: fc.querySelector(".dt"), f };
    };
    // [footage frame, focus x, focus y, crop width]
    const A = face(P.a, false, [300, 556, 1010, 600]), B = face(P.b, true, [110, 700, 1040, 640]);
    return { stage, card, A, B, CW, CH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ein = oExpo(clamp(lt / 0.34)), ex = k.out(0.2, iCubic);
    fx(s.stage, Math.min(1, ein * 1.5) * (1 - ex), ex * 6, `translateY(${((1 - ein) * 220 + ex * 180).toFixed(1)}px) rotate(${((1 - ein) * -4).toFixed(2)}deg) scale(${(0.94 + 0.06 * ein).toFixed(4)})`);
    // flip at 0.56
    const fl = ioCubic(clamp((lt - 0.54) / 0.3));
    const lift = Math.sin(Math.PI * fl);
    s.card.style.transform = `translateZ(${(lift * 80).toFixed(1)}px) rotateY(${(fl * 180).toFixed(2)}deg)`;
    // Ken Burns on each face + story segments
    [[s.A, 0], [s.B, 0.5]].forEach(([F, t0]) => {
      const [f, cx, cy, cw] = F.f;
      const u = clamp((lt - t0) / 0.9);
      const z = 1 + 0.14 * ioSine(u);
      const sc = s.CW / cw * z;
      const ox = s.CW / 2 - (cx + 30 * u) * sc, oy = s.CH / 2 - (cy - 20 * u) * sc;
      const url = L.srcUrl(clamp(f + Math.floor(lt * 24), 0, 357)); L.need(url);
      if (F.ph.dataset.u !== url) { F.ph.style.backgroundImage = `url("${url}")`; F.ph.dataset.u = url; }
      F.ph.style.backgroundSize = `${(1080 * sc).toFixed(1)}px ${(1920 * sc).toFixed(1)}px`;
      F.ph.style.backgroundPosition = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
      F.s1.style.width = (t0 === 0 ? clamp((lt - 0.1) / 0.45) * 100 : 100).toFixed(1) + "%";
      F.s2.style.width = (t0 === 0 ? 0 : clamp((lt - 0.7) / 0.5) * 100).toFixed(1) + "%";
      const ta = oCubic(clamp((lt - (t0 === 0 ? 0.14 : 0.72)) / 0.3));
      F.tt.style.transform = `translateY(${((1 - ta) * 24).toFixed(1)}px)`; F.tt.style.opacity = ta.toFixed(3);
      F.dt.style.opacity = oCubic(clamp((lt - (t0 === 0 ? 0.22 : 0.78)) / 0.3)).toFixed(3);
    });
  },
});
