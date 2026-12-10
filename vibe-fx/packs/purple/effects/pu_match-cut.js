// Match Cut: eye-line locked hard cuts between the violet, oxblood and blush backdrops, with a paint-chip label that swaps colour on every cut.
// Eye positions (sunglasses centroid) measured from the three plates around this window, so every cut lands on his eyes.
const PU_MC_EYES = {   // footage frame 113..146 step 3: [x, y]
  purple: [[555, 450], [555, 450], [558, 448], [560, 445], [554, 440], [540, 439], [521, 441], [498, 444], [482, 447], [466, 452], [461, 454], [466, 454]],
  red:    [[624, 477], [630, 477], [627, 473], [614, 473], [585, 477], [569, 477], [549, 477], [526, 477], [520, 475], [514, 474], [506, 474], [500, 475]],
  pink:   [[540, 452], [548, 454], [555, 456], [564, 452], [570, 453], [571, 455], [572, 451], [568, 448], [560, 451], [548, 454], [539, 456], [529, 460]],
};
const PU_MC_REL = { purple: 1.0, pink: 1.0, red: 1.15 };   // head size relative to the purple plate
FX.def("pu_match-cut", {
  name: "Match Cut", cat: "frame",
  desc: "Hard cuts on the beat between the same pose on violet, oxblood and blush backdrops, locked on his eyes so only the world changes, while a paint-chip label swaps its colour and name with every cut.",
  use: "Outfit, colourway or 'same me, different world' beats: show variations of one look without breaking the shot.",
  needs: ["multi-bg", "head"],
  params: { order: "purple,red,pink,purple" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whip", 0.02, -18], ["pv-thump", 0.16, -12, -0.2], ["camera-flash", 0.16, -24], ["pv-thump", 0.4, -12, 0.2],
        ["pv-thump", 0.64, -13], ["pv-tick2", 0.66, -20], ["pv-reverse", 0.86, -21]],
  setup(L) {
    const lay = {};
    ["purple", "red", "pink"].forEach(bg => { const d = el("div", "abs", L.OV);
      d.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;transform-origin:0 0;display:none;"; lay[bg] = d; });
    const scrim = el("div", "abs", L.OV);
    scrim.style.cssText = "left:0;top:0;width:1080px;height:520px;background:linear-gradient(180deg,rgba(13,10,28,.5),rgba(13,10,28,.22) 55%,rgba(13,10,28,0));";
    const flash = el("div", "abs", L.OV); flash.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#F5F1FA;opacity:0;";
    const chip = el("div", "abs", L.OV);
    chip.style.cssText = `left:72px;top:1228px;width:256px;height:316px;border-radius:6px;overflow:hidden;background:#F5F1FA;
      box-shadow:0 30px 70px rgba(8,4,28,.5), 0 8px 18px rgba(8,4,28,.3);transform-origin:20% 100%;`;
    chip.innerHTML = `<div class="sw" style="position:absolute;left:12px;right:12px;top:12px;height:176px;border-radius:3px;overflow:hidden">
        <div class="c0" style="position:absolute;inset:0"></div><div class="c1" style="position:absolute;inset:0"></div></div>
      <div class="tx" style="position:absolute;left:20px;right:16px;top:198px;height:106px;overflow:hidden">
        <div class="tr" style="position:absolute;left:0;top:0;width:100%"></div></div>`;
    const SW = { purple: ["#3D3683", "Violet", "No.01 · 3D3683"], red: ["#8C1B2B", "Oxblood", "No.02 · 8C1B2B"], pink: ["#E8A6B0", "Blush", "No.03 · E8A6B0"] };
    const ORD = ["purple", "red", "pink", "purple"];
    const tr = chip.querySelector(".tr");
    tr.innerHTML = ORD.map((b, i) => `<div style="height:106px;padding-top:4px">
        <div style="font:italic 400 58px var(--serif);line-height:1;color:#0D0A1C;letter-spacing:-.01em">${SW[b][1]}</div>
        <div style="font:500 20px var(--mono);letter-spacing:.12em;color:rgba(13,10,28,.62);margin-top:10px;white-space:nowrap">${SW[b][2]}</div></div>`).join("");
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1182px;font:500 20px var(--mono);letter-spacing:.22em;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:12px";
    tag.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.8)"></span><span class="n">BACKDROP 01 / 03</span>`;
    return { lay, scrim, flash, chip, c0: chip.querySelector(".c0"), c1: chip.querySelector(".c1"), tr, tag, tn: tag.querySelector(".n"), SW, ORD };
  },
  frame(k, L, s) {
    const lt = k.lt, ft = k.ft;
    const CUTS = [0.16, 0.4, 0.64];
    let seg = 0; CUTS.forEach((c, i) => { if (lt >= c) seg = i + 1; });
    const bg = s.ORD[seg];
    // eye positions now (interpolate the measured table)
    const eye = (b) => { const tb = PU_MC_EYES[b], u = clamp((ft - 113) / 3, 0, tb.length - 1), i = Math.min(tb.length - 2, Math.floor(u)), f = u - i;
      return [lerp(tb[i][0], tb[i + 1][0], f), lerp(tb[i][1], tb[i + 1][1], f)]; };
    const E = { purple: eye("purple"), red: eye("red"), pink: eye("pink") };
    const T = [(E.purple[0] + E.red[0] + E.pink[0]) / 3, (E.purple[1] + E.red[1] + E.pink[1]) / 3];
    // engage (ease into the locked framing), hold through the cuts, release back to the untouched shot
    const eng = oExpo(clamp(lt / 0.16)) * (1 - ioCubic(clamp((lt - 0.84) / (k.d - 0.86))));
    const lastKick = CUTS.filter(c => lt >= c).pop();
    const kick = lastKick === undefined ? 0 : 0.028 * Math.exp(-(lt - lastKick) / 0.07);
    const Z = 1.2;
    for (const b of ["purple", "red", "pink"]) {
      const d = s.lay[b];
      if (b !== bg) { d.style.display = "none"; continue; }
      d.style.display = "block";
      const u = L.altUrl(b, ft); L.need(u);
      if (d.dataset.u !== u) { d.style.backgroundImage = `url("${u}")`; d.dataset.u = u; }
      const [ex, ey] = E[b];
      let sc = Z / PU_MC_REL[b];
      sc = Math.max(sc, T[0] / ex, (1080 - T[0]) / (1080 - ex), T[1] / ey, (1920 - T[1]) / (1920 - ey));
      sc *= 1 + kick;
      // blend from identity (engage 0) to the locked transform (engage 1)
      const S = lerp(1, sc, eng), tx = lerp(0, T[0] - sc * ex, eng), ty = lerp(0, T[1] - sc * ey, eng);
      d.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${S.toFixed(5)})`;
    }
    // keep the reel chrome legible over the warm backdrops
    s.scrim.style.opacity = (bg === "purple" ? 0 : 1).toFixed(2);
    // one-frame pearl flash on every cut
    const fl = CUTS.reduce((m, c) => Math.max(m, lt >= c && lt < c + 0.07 ? 0.16 * (1 - (lt - c) / 0.07) : 0), 0);
    s.flash.style.opacity = fl.toFixed(3);
    // paint chip: in, colour wipes on every cut, out
    const ci = spring(lt - 0.04, 0.62, 14), co = k.out(0.18, iCubic);
    fx(s.chip, clamp(ci * 1.6) * (1 - co), 0, `translateY(${((1 - ci) * 120 + co * 60).toFixed(1)}px) rotate(${((1 - ci) * -8 - 3).toFixed(2)}deg)`);
    fx(s.tag, clamp(ci * 1.6) * (1 - co), 0, `translateY(${((1 - ci) * 120 + co * 60).toFixed(1)}px)`);
    const prev = s.ORD[Math.max(0, seg - 1)], wp = seg === 0 ? 1 : oExpo(clamp((lt - CUTS[seg - 1]) / 0.2));
    s.c0.style.background = s.SW[seg === 0 ? bg : prev][0];
    s.c1.style.background = s.SW[bg][0];
    s.c1.style.clipPath = `inset(${((1 - wp) * 100).toFixed(2)}% 0 0 0)`;
    const ty = -106 * (seg - 1 + (seg === 0 ? 1 : oExpo(clamp((lt - CUTS[seg - 1]) / 0.22))));
    s.tr.style.transform = `translateY(${ty.toFixed(1)}px)`;
    txt(s.tn, `BACKDROP 0${({ purple: 1, red: 2, pink: 3 })[bg]} / 03`);
  },
});
