// Synonyms: a parchment thesaurus card rises with the key word; its synonyms fan out behind it like a hand of cards,
// one is picked (amber mark) and the hand collapses back into the chosen word.
FX.def("ls_synonyms", {
  name: "Synonyms", cat: "text",
  desc: "A letterpressed parchment card rises with a key word, its synonyms fan out behind it like a hand of playing cards, one lifts with an amber mark and the whole hand folds back into the chosen word.",
  use: "When he searches for the right word, reframes an idea, or you want to show options narrowing to one choice.",
  needs: [],
  params: { key: "Bold", words: ["Daring", "Brave", "Fearless", "Audacious"], chosen: 2, pos: "adj." },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0], ["paper", 0.16, -20, -0.3], ["pv-tick", 0.2, -22, -0.4], ["pv-tick2", 0.25, -22, 0.4], ["pv-tick", 0.3, -23, -0.2],
    ["pv-pop2", 0.56, -18, 0.2], ["paper", 0.74, -21, 0.1], ["pv-chime", 0.86, -21, 0.2], ["pv-whip", 1.03, -20, 0]],
  setup(L) {
    const P = this.params;
    // paper grain (static, deterministic)
    const g = document.createElement("canvas"); g.width = g.height = 200;
    const x = g.getContext("2d"), im = x.createImageData(200, 200), r = rng(5151);
    for (let i = 0; i < im.data.length; i += 4) { const v = r(); im.data[i] = 120; im.data[i + 1] = 92; im.data[i + 2] = 60; im.data[i + 3] = Math.floor(v * v * 34); }
    x.putImageData(im, 0, 0);
    const grain = g.toDataURL("image/png");
    const order = [P.words[0], P.words[1], P.key, P.words[2], P.words[3]];   // fan order, key in the centre
    const chosenIdx = 3;                                                      // "Fearless"
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const cards = order.map((w, i) => {
      const isKey = i === 2;
      const c = el("div", "abs", wrap);
      c.style.cssText = `left:415px;top:1056px;width:250px;height:344px;border-radius:18px;transform-origin:125px 640px;
        background:url("${grain}") 0 0/200px 200px, radial-gradient(130% 90% at 18% 0%, #FFF8EA 0%, #F6EEDF 46%, #E9DCC4 100%);
        box-shadow:0 26px 60px rgba(20,10,3,.42), 0 6px 16px rgba(20,10,3,.30), inset 0 0 0 1px rgba(255,255,255,.5);color:#120D09;overflow:hidden;`;
      c.innerHTML = `
        <div style="position:absolute;inset:12px;border-radius:10px;border:1px solid rgba(18,13,9,.22)"></div>
        <div style="position:absolute;${i > 2 ? "right" : "left"}:26px;top:22px;text-align:${i > 2 ? "right" : "left"};${isKey ? "display:none;" : ""}">
          <div style="font:italic 400 34px var(--serif);line-height:1;color:#120D09">${w}</div>
          <div style="margin-top:6px;font:500 13px var(--mono);letter-spacing:.22em;color:rgba(18,13,9,.5)">N°0${i + 1} · SYN.</div></div>
        <div style="position:absolute;left:26px;top:24px;font:500 15px var(--mono);letter-spacing:.22em;color:rgba(18,13,9,.55);${isKey ? "" : "display:none;"}">N°03</div>
        <div style="position:absolute;right:26px;top:24px;font:500 15px var(--mono);letter-spacing:.22em;color:rgba(18,13,9,.55);${isKey ? "" : "display:none;"}">KEY</div>
        <div style="position:absolute;left:0;right:0;top:${isKey ? 104 : 130}px;text-align:center;font-family:var(--serif);font-size:${isKey ? 92 : 58}px;line-height:1;letter-spacing:-.01em;${isKey ? "" : "font-style:italic;"}white-space:nowrap">${w}</div>
        <div style="position:absolute;left:0;right:0;top:${isKey ? 214 : 202}px;text-align:center;font:italic 400 24px Fraunces;color:rgba(18,13,9,.55)">${P.pos}</div>
        <div class="ul" style="position:absolute;left:62px;right:62px;top:${isKey ? 206 : 196}px;height:3px;border-radius:2px;background:#FF9A3C;transform-origin:0 50%;transform:scaleX(0)"></div>
        <div style="position:absolute;left:26px;right:26px;bottom:56px;height:1px;background:rgba(18,13,9,.18)"></div>
        <div style="position:absolute;left:26px;right:26px;bottom:26px;display:flex;justify-content:space-between;font:500 14px var(--mono);letter-spacing:.2em;color:rgba(18,13,9,.45)"><span>THESAURUS</span><span>${String(w.length).padStart(2, "0")} L</span></div>
        <div class="dt" style="display:none;position:absolute;right:30px;top:58px;width:12px;height:12px;border-radius:50%;background:#FF9A3C;box-shadow:0 0 14px rgba(255,154,60,.7);transform:scale(0)"></div>
        <div class="sh" style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(18,13,9,0),rgba(18,13,9,.16));opacity:0"></div>`;
      return { c, ul: c.querySelector(".ul"), dt: c.querySelector(".dt"), sh: c.querySelector(".sh"), i };
    });
    // z order: chosen on top at the end; build order sets base stacking
    return { grain, cards, chosenIdx, wrap };
  },
  frame(k, L, s) {
    L.need(s.grain);
    const lt = k.lt, d = k.d;
    // master: rise in, fan, pick, collapse, exit
    const rise = spring(lt, 0.72, 15);
    const fan = spring(lt - 0.14, 0.62, 13);                     // 0..1(overshoot)
    const pick = oQuint(clamp((lt - 0.5) / 0.22));
    const col = ioCubic(clamp((lt - 0.7) / 0.2));                // collapse toward chosen
    const ex = ioCubic(clamp((lt - (d - 0.22)) / 0.19));
    const angles = [-27, -13.5, 0, 13.5, 27];
    const C = s.chosenIdx;
    s.cards.forEach(o => {
      const i = o.i, isC = i === C, isKey = i === 2;
      // fanned angle, then collapse: every card swings to 0 and slides under the chosen one
      let a = angles[i] * fan;
      a = lerp(a, 0, col);
      const lift = isC ? -46 * pick * (1 - 0.35 * col) : 0;
      const drop = isC ? 0 : 18 * col;
      // non-key cards come out from behind the key card
      const vis0 = isKey ? 1 : clamp(fan * 3);
      const op = (isC ? 1 : (1 - clamp((col - 0.55) / 0.45))) * vis0 * (1 - ex);
      const ry = (1 - rise) * 300 + ex * 90;
      const sc = (0.94 + 0.06 * rise + 0.025 * clamp((lt - 0.8) / 0.4)) * (1 - 0.06 * ex) * (isC ? 1 + 0.04 * pick : 1);
      const xo = 0;
      o.c.style.zIndex = isC && pick > 0.01 ? 10 : (isKey ? 5 : 5 - Math.abs(i - 2));
      fx(o.c, op, ex * 6 + (1 - clamp(rise * 1.6)) * 5, `translate(${xo}px,${(ry + lift + drop).toFixed(1)}px) rotate(${a.toFixed(2)}deg) scale(${sc.toFixed(4)})`);
      // non-chosen cards dim slightly when one is picked
      o.sh.style.opacity = (isC ? 0 : 0.9 * pick).toFixed(3);
      if (isC) {
        o.ul.style.transform = `scaleX(${oExpo(clamp((lt - 0.56) / 0.3)).toFixed(4)})`;
        o.dt.style.transform = `scale(${spring(lt - 0.6, 0.45, 18).toFixed(3)})`;
      }
    });
  },
});
