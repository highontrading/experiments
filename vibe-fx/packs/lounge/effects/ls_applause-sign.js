// Applause Sign: a vintage walnut-and-brass studio sign drops in on chains on the wall behind him; marquee bulbs chase
// on around its edge, the APPLAUSE letters light one by one, the whole sign double-blinks, then powers down and lifts away.
FX.def("ls_applause-sign", {
  name: "Applause Sign", cat: "decor",
  desc: "A vintage walnut-and-brass studio sign swings down on chains onto the gallery wall behind him; marquee bulbs chase on around its edge, the APPLAUSE letters light one by one and the sign double-blinks, warming the wall and his head, before it powers down.",
  use: "Wins, punchlines, milestones, 'give it up for...', audience callouts, or any moment that deserves a round of applause.",
  needs: ["cut"],
  params: { word: "APPLAUSE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, 0], ["pv-thump", 0.16, -18, 0], ["pv-tick", 0.22, -24, -0.3], ["pv-tick2", 0.3, -24, 0], ["pv-tick", 0.38, -24, 0.3], ["clap", 0.6, -18, 0],
    ["pv-glow", 0.62, -20, 0], ["pv-reverse", 0.96, -22, 0]],
  setup(L) {
    const X = 236, Y = 528, Wd = 608, Ht = 178;
    const glow = el("div", "abs", L.IB);
    glow.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:radial-gradient(${Wd * 0.85}px ${Ht * 1.6}px at ${X + Wd / 2}px ${Y + Ht / 2}px, rgba(255,190,110,.42) 0%, rgba(255,160,80,.14) 50%, rgba(255,150,70,0) 100%);`;
    const box = el("div", "abs", L.IB);
    box.style.cssText = `left:${X}px;top:${Y}px;width:${Wd}px;height:${Ht}px;transform-origin:${Wd / 2}px -160px;`;
    box.innerHTML = `
      <svg width="${Wd}" height="200" style="position:absolute;left:0;top:-200px;overflow:visible">
        <g stroke="#B48C52" stroke-width="3" fill="none">
          ${[0, 1].map(j => { const x0 = j ? Wd - 70 : 70; let p = ""; for (let i = 0; i < 12; i++) p += `<ellipse cx="${x0 + (j ? -1 : 1) * i * 3.2}" cy="${200 - 10 - i * 16}" rx="${i % 2 ? 2.5 : 5}" ry="8"/>`; return p; }).join("")}
        </g></svg>
      <div style="position:absolute;inset:0;border-radius:22px;background:linear-gradient(180deg,#3A2C20,#1D1611 60%,#160F0A);box-shadow:0 30px 60px rgba(20,10,3,.6),0 8px 18px rgba(20,10,3,.4),inset 0 0 0 3px #B48C52,inset 0 0 0 5px #4A3216,inset 0 2px 0 6px rgba(255,240,210,.08)"></div>
      <div style="position:absolute;left:30px;right:30px;top:30px;bottom:30px;border-radius:10px;background:radial-gradient(120% 140% at 50% 40%,#2A1C12,#120B07);box-shadow:inset 0 3px 10px rgba(0,0,0,.6)"></div>
      <div class="lt" style="position:absolute;left:0;right:0;top:41px;display:flex;justify-content:center;gap:6px;font:400 98px/1 Condensed;letter-spacing:.06em"></div>
      <div class="bl" style="position:absolute;inset:0"></div>`;
    const lt = box.querySelector(".lt");
    const letters = [...this.params.word].map(ch => { const s = el("span", "", lt); s.textContent = ch; s.style.display = "inline-block"; return s; });
    const bl = box.querySelector(".bl"), bulbs = [];
    const per = [];
    const step = 34, inset = 15;
    for (let x = inset; x <= Wd - inset + 0.1; x += (Wd - 2 * inset) / 17) per.push([x, inset]);
    for (let y = inset + (Ht - 2 * inset) / 4; y < Ht - inset - 1; y += (Ht - 2 * inset) / 4) per.push([Wd - inset, y]);
    for (let x = Wd - inset; x >= inset - 0.1; x -= (Wd - 2 * inset) / 17) per.push([x, Ht - inset]);
    for (let y = Ht - inset - (Ht - 2 * inset) / 4; y > inset + 1; y -= (Ht - 2 * inset) / 4) per.push([inset, y]);
    per.forEach(([x, y]) => { const b = el("div", "abs", bl); b.style.cssText = `left:${x - 6}px;top:${y - 6}px;width:12px;height:12px;border-radius:50%;`; bulbs.push(b); });
    const rim = el("div", "abs", L.IF);
    rim.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:radial-gradient(150px 70px at 551px 735px, rgba(255,190,120,.4) 0%, rgba(255,170,90,0) 100%);";
    void step;
    return { glow, box, letters, bulbs, rim };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const drop = spring(lt, 0.55, 16), up = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const swing = (1 - drop) * 7;
    fx(s.box, clamp(lt / 0.06) * (1 - clamp((up - 0.6) / 0.4)), up * 3,
      `translateY(${((1 - drop) * -520 - up * 560).toFixed(1)}px) rotate(${swing.toFixed(2)}deg)`);
    // power: bulbs chase on, letters light one by one, double blink, then off
    const off = clamp((lt - (d - 0.22)) / 0.06);
    const blink = (lt > 0.62 && lt < 0.68) || (lt > 0.74 && lt < 0.8) ? 0.25 : 1;
    const N = s.bulbs.length;
    s.bulbs.forEach((b, i) => {
      const on0 = clamp((lt - 0.16 - (i / N) * 0.3) / 0.03);
      const chase = lt > 0.82 ? ((Math.floor(lt * 14) + i) % 2 ? 1 : 0.35) : 1;
      const v = on0 * chase * blink * (1 - off);
      b.style.background = v > 0.02 ? `radial-gradient(circle at 40% 40%, #FFFBEF 0%, #FFE2B0 ${(35 + 20 * v).toFixed(0)}%, rgba(255,154,60,${(0.9 * v).toFixed(2)}) 100%)` : "radial-gradient(circle at 40% 40%, #6A5440, #2E2118)";
      b.style.boxShadow = v > 0.02 ? `0 0 ${(6 + 12 * v).toFixed(1)}px rgba(255,154,60,${(0.8 * v).toFixed(2)})` : "inset 0 -1px 2px rgba(0,0,0,.6)";
    });
    let lit = 0;
    s.letters.forEach((c, i) => {
      const v = clamp((lt - 0.24 - i * 0.04) / 0.04) * blink * (1 - off);
      lit += v;
      c.style.color = v > 0.02 ? `rgb(${Math.round(lerp(70, 255, v))},${Math.round(lerp(52, 236, v))},${Math.round(lerp(36, 205, v))})` : "#46342A";
      c.style.textShadow = v > 0.02 ? `0 0 ${(10 + 18 * v).toFixed(1)}px rgba(255,170,80,${(0.75 * v).toFixed(2)}), 0 0 3px rgba(255,240,210,${(0.8 * v).toFixed(2)})` : "inset 0 1px 0 rgba(0,0,0,.6)";
    });
    const L8 = lit / s.letters.length;
    fx(s.glow, L8 * (1 - clamp((up - 0.2) / 0.5)));
    fx(s.rim, L8 * 0.9);
  },
});
