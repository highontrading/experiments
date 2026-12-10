// Laugh Track: as he leans over in a big laugh, hand-lettered "ha ha HA!" letters pop out of his mouth one by one,
// arc up over the shelving and land with a springy ink overshoot (a wet bleed that swells past the letter and pulls
// back), flicking tiny ink spatters; the last HA! lands in vermilion.
FX.def("cs_laugh-track", {
  name: "Laugh Track", cat: "text",
  desc: "As he leans over laughing, hand-lettered 'ha ha HA!' letters pop out of his mouth one by one, arc up over the shelving and land with a springy wet-ink overshoot and tiny spatters, the final HA! in vermilion, then they bounce away.",
  use: "Laughs, jokes, reactions and blooper moments: makes a real laugh visible and funny without emoji.",
  needs: ["head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.06, -18, 0.2], ["pv-pop2", 0.16, -19, 0.3], ["pv-pop", 0.3, -18, 0.3], ["pv-pop3", 0.4, -18, 0.4], ["pv-pop2", 0.54, -16, 0.3], ["pv-pop", 0.62, -15, 0.3], ["pv-swipe", 1.0, -22, 0.4]],
  setup(L) {
    // words: [text, x, y, size, rot, t0, accent]
    const W = [["ha", 600, 880, 170, -8, 0.04, 0], ["ha", 780, 720, 200, 6, 0.26, 0], ["HA!", 660, 580, 250, -5, 0.5, 1]];
    const ADV = { h: 0.42, a: 0.4, H: 0.56, A: 0.5, "!": 0.22 };
    const letters = [];
    W.forEach(([t, x, y, sz, rot, t0, acc], wi) => {
      let acc0 = 0; const tw = [...t].reduce((a2, c2) => a2 + ADV[c2], 0);
      [...t].forEach((ch, ci) => {
        const box = el("div", "abs", L.IF); box.style.cssText = "left:0;top:0;transform-origin:50% 80%;";
        const bleed = el("span", "", box); bleed.textContent = ch;
        bleed.style.cssText = `position:absolute;left:0;top:0;font:400 ${sz}px/1 Hand;color:${acc ? "#B8401F" : "#3A2618"};filter:blur(3px);opacity:.8;`;
        const ink = el("span", "", box); ink.textContent = ch;
        ink.style.cssText = `position:relative;display:block;font:400 ${sz}px/1 Hand;color:${acc ? "#E4572E" : "#F4EBDD"};
          text-shadow:0 2px 0 ${acc ? "#9E3418" : "rgba(60,38,22,.9)"},-3px 6px 12px rgba(24,12,4,.55);`;
        const off = acc0 * sz; acc0 += ADV[ch];
        letters.push({ box, bleed, ink, ch, x: x + off - tw * sz / 2, y, sz, rot: rot + (ci % 2 ? 5 : -4), t0: t0 + ci * 0.06, acc, wi, ci });
      });
    });
    const spat = el("canvas", "", L.IF); spat.width = 1080; spat.height = 1920; spat.style.cssText = "position:absolute;left:0;top:0;";
    return { letters, spat, sg: spat.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [hx, ht, hw, hc] = k.head;
    const mx = hx + hw * 0.25, my = hc - 34;                     // mouth
    const outP = (i) => iCubic(clamp((lt - (d - 0.24) - i * 0.025) / 0.2));
    const g = s.sg; g.clearRect(0, 0, 1080, 1920);
    s.letters.forEach((Lt, i) => {
      const t = lt - Lt.t0;
      if (t < 0) { Lt.box.style.display = "none"; return; }
      Lt.box.style.display = "block";
      // flight along an arc from the mouth (0..0.16 s), then a squashy landing spring
      const fp = oCubic(clamp(t / 0.16));
      const x = lerp(mx, Lt.x, fp), y = lerp(my, Lt.y, fp) - Math.sin(Math.PI * fp) * 90;
      const land = clamp(spring(t - 0.12, 0.38, 22), 0, 1.6);
      const sc = t < 0.12 ? lerp(0.15, 0.9, fp) : lerp(0.9, 1, land);
      const sq = t >= 0.12 ? (land - 1) * 0.6 : 0;                  // squash & stretch around the landing
      const o = outP(i);
      const wob = Math.sin(t * 9 + i) * 2 * (1 - o);
      Lt.box.style.transform = `translate(${(x - Lt.sz * 0.25).toFixed(1)}px,${(y - Lt.sz * 0.8 - o * 120).toFixed(1)}px) rotate(${(Lt.rot * fp + wob + o * 20).toFixed(2)}deg) scale(${(sc * (1 + sq) * (1 - o * 0.6)).toFixed(4)},${(sc * (1 - sq * 0.8) * (1 - o * 0.6)).toFixed(4)})`;
      Lt.box.style.opacity = (clamp(t / 0.05) * (1 - o)).toFixed(3);
      // wet ink bleed: swells past the letterform at the landing and pulls back in
      const bl = t > 0.1 ? Math.exp(-(t - 0.1) * 9) : 0;
      Lt.bleed.style.transform = `scale(${(1 + 0.16 * bl).toFixed(4)})`; Lt.bleed.style.opacity = (0.15 + 0.75 * bl).toFixed(3);
      // spatter flicks out at landing
      const sp = clamp((t - 0.12) / 0.18);
      if (sp > 0 && sp < 1 && o < 0.5) {
        const r = rng(900 + i * 17);
        for (let j = 0; j < 6; j++) {
          const a = r() * 6.283, dist = (20 + r() * 40) * oCubic(sp) * (Lt.sz / 140), rad = (1.5 + r() * 3.2) * (1 - sp * 0.5);
          g.fillStyle = Lt.acc ? `rgba(228,87,46,${(0.85 * (1 - sp)).toFixed(3)})` : `rgba(244,235,221,${(0.8 * (1 - sp)).toFixed(3)})`;
          g.beginPath(); g.arc(Lt.x + Lt.sz * 0.2 + Math.cos(a) * dist, Lt.y - Lt.sz * 0.35 + Math.sin(a) * dist, rad, 0, 6.283); g.fill();
        }
      }
    });
    // a little breath puff at the mouth on each pop
    const pops = s.letters.map(l => l.t0);
    pops.forEach(t0 => { const p = clamp((lt - t0) / 0.16); if (p <= 0 || p >= 1) return;
      g.strokeStyle = `rgba(244,235,221,${(0.5 * (1 - p)).toFixed(3)})`; g.lineWidth = 2.5; g.lineCap = "round";
      for (let j = 0; j < 3; j++) { const a = -0.9 + j * 0.45, r0 = 18 + p * 34; g.beginPath(); g.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0); g.lineTo(mx + Math.cos(a) * (r0 + 14), my + Math.sin(a) * (r0 + 14)); g.stroke(); } });
  },
});
