// Colour Swatch: a pixel loupe magnifies the crimson wall, samples it, and a paper colour chip below fills with the exact red and its code.
FX.def("rd_colour-swatch", {
  name: "Colour Swatch", cat: "data",
  desc: "A round pixel loupe lands on the wall and zooms into the paper's actual pixels, a hairline drops from it and a paper colour chip fills with the sampled crimson, its name and hex code setting in underneath.",
  use: "Colour stories, brand palettes, outfit and set-design breakdowns: name the exact colour that makes the shot.",
  needs: [],
  params: { name: "Rouge Noir", code: "RN 09-1862", x: 176, y: 712, hex: "#650E1E" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -18, -0.5], ["pv-tick", 0.2, -21, -0.5], ["pv-click", 0.34, -19, -0.5], ["pv-swipe", 0.38, -21, -0.5], ["pv-chime", 0.62, -20, -0.5], ["pv-reverse", 1.0, -24, -0.5]],
  setup(L) {
    const P = this.params, D = 176;
    const loupe = el("div", "abs", L.OV);
    loupe.style.cssText = `left:${P.x - D / 2}px;top:${P.y - D / 2}px;width:${D}px;height:${D}px;`;
    loupe.innerHTML = `
      <div style="position:absolute;inset:-10px;border-radius:50%;box-shadow:0 22px 40px rgba(20,0,4,.55)"></div>
      <div class="lens" style="position:absolute;inset:0;border-radius:50%;overflow:hidden;background:#3a0810">
        <div class="img" style="position:absolute;left:0;top:0;image-rendering:pixelated;background-repeat:no-repeat"></div>
        <div class="grid" style="position:absolute;inset:0"></div>
        <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 34% 28%,rgba(255,240,235,.18),rgba(255,255,255,0) 40%)"></div>
      </div>
      <div style="position:absolute;inset:0;border-radius:50%;border:3px solid var(--ivory)"></div>
      <div class="cell" style="position:absolute;left:${D / 2 - 7}px;top:${D / 2 - 7}px;width:14px;height:14px;border:2px solid var(--champagne)"></div>`;
    const lead = el("div", "abs", L.OV);
    lead.style.cssText = `left:${P.x}px;top:${P.y + D / 2 + 8}px;width:1px;height:${1134 - (P.y + D / 2 + 8)}px;background:rgba(242,237,227,.7);transform-origin:50% 0;`;
    const drop = el("div", "abs", L.OV);
    drop.style.cssText = `left:${P.x - 6}px;top:${P.y + D / 2 + 2}px;width:12px;height:12px;border-radius:50%;background:${P.hex};border:1.5px solid var(--ivory);`;
    const hexTag = el("div", "abs", L.OV);
    hexTag.style.cssText = `left:72px;top:${P.y - D / 2 - 52}px;white-space:nowrap;font:500 21px/1 var(--mono);letter-spacing:.18em;color:var(--ivory);`;
    hexTag.innerHTML = `<span style="color:var(--muted)">SAMPLE</span>&nbsp;&nbsp;<span class="hx"></span>`;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:66px;top:1134px;width:224px;height:392px;";
    card.innerHTML = `
      <div style="position:absolute;inset:0;border-radius:4px;background:rgba(20,0,4,.55);filter:blur(18px);transform:translate(8px,18px)"></div>
      <div style="position:absolute;inset:0;border-radius:4px;background:linear-gradient(180deg,#F6F1E8,#ECE5D8);overflow:hidden">
        <div style="position:absolute;left:12px;top:12px;right:12px;height:236px;background:rgba(11,7,8,.06)"></div>
        <div class="fill" style="position:absolute;left:12px;top:12px;right:12px;height:236px;background:${P.hex};transform-origin:50% 0;box-shadow:inset 0 0 0 1px rgba(0,0,0,.12)"></div>
        <div style="position:absolute;left:20px;top:268px;right:16px;color:var(--ink)">
          <div class="t1" style="font:400 36px/1 var(--serif)"><i>${P.name}</i></div>
          <div class="t2" style="margin-top:14px;font:500 20px/1 var(--mono);letter-spacing:.14em">${P.code}</div>
          <div class="t3" style="margin-top:10px;font:500 20px/1 var(--mono);letter-spacing:.14em;color:rgba(11,7,8,.5)">${P.hex}</div>
        </div></div>`;
    return { loupe, img: loupe.querySelector(".img"), grid: loupe.querySelector(".grid"), cell: loupe.querySelector(".cell"), lead, drop, hexTag,
      hx: hexTag.querySelector(".hx"), card, fill: card.querySelector(".fill"), ts: [...card.querySelectorAll(".t1,.t2,.t3")], D };
  },
  frame(k, L, s) {
    const P = this.params, D = s.D;
    const ex = k.out(0.2, iCubic);
    // loupe lands with a spring
    const a = spring(k.lt, 0.62, 16);
    fx(s.loupe, clamp(k.lt / 0.06) * (1 - ex), ex * 6, `translate(${((1 - clamp(a)) * 40).toFixed(1)}px,${((1 - clamp(a)) * -30).toFixed(1)}px) scale(${(0.6 + 0.4 * a).toFixed(3)})`);
    // zoom into the pixels: magnification ramps 1x -> 11x
    const zm = ioCubic(clamp((k.lt - 0.1) / 0.32)), m = lerp(1.6, 11, zm);
    L.frameEl(s.img);
    s.img.style.backgroundSize = `${(1080 * m).toFixed(1)}px ${(1920 * m).toFixed(1)}px`;
    s.img.style.width = (1080 * m).toFixed(1) + "px"; s.img.style.height = (1920 * m).toFixed(1) + "px";
    s.img.style.transform = `translate(${(D / 2 - P.x * m).toFixed(1)}px,${(D / 2 - P.y * m).toFixed(1)}px)`;
    const ga = clamp((m - 6) / 4);
    s.grid.style.background = `repeating-linear-gradient(0deg,rgba(242,237,227,${(0.22 * ga).toFixed(3)}) 0 1px,transparent 1px ${m.toFixed(2)}px),repeating-linear-gradient(90deg,rgba(242,237,227,${(0.22 * ga).toFixed(3)}) 0 1px,transparent 1px ${m.toFixed(2)}px)`;
    s.grid.style.backgroundPosition = `${(D / 2 - m / 2).toFixed(2)}px ${(D / 2 - m / 2).toFixed(2)}px`;
    const cp = clamp((k.lt - 0.34) / 0.1);
    fx(s.cell, cp, 0, `scale(${(1.6 - 0.6 * oBack(cp)).toFixed(3)})`);
    // hex readout types on
    const hp = clamp((k.lt - 0.34) / 0.22), n = Math.round(hp * P.hex.length);
    txt(s.hx, P.hex.slice(0, n) + (n < P.hex.length && hp > 0 ? "▍" : ""));
    fx(s.hexTag, Math.min(clamp((k.lt - 0.3) / 0.1), 1) * (1 - ex), 0, `translateY(${((1 - oExpo(clamp((k.lt - 0.3) / 0.3))) * 12).toFixed(1)}px)`);
    // hairline drops to the chip and a bead of colour runs down it
    const lp = oExpo(clamp((k.lt - 0.36) / 0.3));
    fx(s.lead, 0.8 * (1 - ex), 0, `scaleY(${lp.toFixed(4)})`);
    const dp = ioCubic(clamp((k.lt - 0.38) / 0.26)), len = 1134 - (P.y + D / 2 + 8);
    fx(s.drop, dp > 0 && dp < 1 ? 1 : 0, 0, `translateY(${(dp * len).toFixed(1)}px)`);
    // the chip rises in, then its colour field fills from the top
    const ca = spring(k.lt - 0.26, 0.8, 15);
    fx(s.card, clamp((k.lt - 0.26) / 0.08) * (1 - ex), ex * 6, `translateY(${((1 - ca) * 120 + ex * 30).toFixed(1)}px)`);
    const fp = oCubic(clamp((k.lt - 0.6) / 0.28));
    s.fill.style.transform = `scaleY(${fp.toFixed(4)})`;
    s.ts.forEach((t, i) => { const p = clamp((k.lt - 0.66 - i * 0.05) / 0.22);
      fx(t, oCubic(p), (1 - oCubic(p)) * 3, `translateY(${((1 - oExpo(p)) * 10).toFixed(1)}px)`); });
  },
});
