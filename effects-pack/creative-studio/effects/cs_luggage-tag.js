// Luggage Tag: a kraft luggage tag on a waxed string swings in from the chair's armrest, flips to show a handwritten word,
// and settles with a damped pendulum sway, then is yanked away.
FX.def("cs_luggage-tag", {
  name: "Luggage Tag", cat: "text",
  desc: "A kraft-card luggage tag on a waxed cotton string swings in from the chair arm, turns over to show a hand-inked word with a vermilion reinforcement ring, and settles with a lazy damped sway before it is whisked away.",
  use: "Travel, 'where to next', labels and naming moments, or tagging a person, mood or plan with one handwritten word.",
  needs: [],
  params: { word: "Lisbon", sub: "DESTINATION" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -18, 0.4], ["paper", 0.12, -17, 0.4], ["pv-tick", 0.3, -22, 0.4], ["paper", 0.5, -22, 0.4], ["pv-whoosh", 0.98, -20, 0.5]],
  setup(L) {
    const P = this.params;
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const pv = el("div", "abs", L.IF);                 // pivot at the armrest
    pv.style.cssText = "left:820px;top:1080px;width:0;height:0;";
    const tag = el("div", "abs", pv);
    tag.style.cssText = "left:-130px;top:80px;width:260px;height:430px;transform-origin:130px -80px;";
    const sh = el("div", "abs", tag);
    sh.style.cssText = "left:0;top:0;width:260px;height:430px;background:rgba(20,10,4,.55);filter:blur(14px);clip-path:polygon(22% 0,78% 0,100% 13%,100% 100%,0 100%,0 13%);";
    const card = el("div", "abs", tag);
    card.style.cssText = "left:0;top:0;width:260px;height:430px;clip-path:polygon(22% 0,78% 0,100% 13%,100% 100%,0 100%,0 13%);" +
      "background:radial-gradient(120% 80% at 80% 20%, #D4B184 0%, #C19B6B 55%, #A9845A 100%);";
    // kraft fibre
    const fc = document.createElement("canvas"); fc.width = 260; fc.height = 430;
    { const g = fc.getContext("2d"), r = rng(13); for (let i = 0; i < 1400; i++) { const x = r() * 260, y = r() * 430, l = 2 + r() * 9, a = r() * 3.14;
      g.strokeStyle = r() < .5 ? `rgba(70,44,20,${(.06 + r() * .12).toFixed(2)})` : `rgba(255,236,200,${(.05 + r() * .1).toFixed(2)})`; g.lineWidth = .7;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } }
    card.style.backgroundImage = `url(${fc.toDataURL()}), ` + card.style.background;
    card.innerHTML = `
      <div style="position:absolute;left:50%;top:44px;width:62px;height:62px;margin-left:-31px;border-radius:50%;background:radial-gradient(circle, transparent 13px, #E4572E 14px, #D04A24 26px, rgba(0,0,0,.12) 27px, transparent 30px)"></div>
      <div style="position:absolute;left:50%;top:62px;width:26px;height:26px;margin-left:-13px;border-radius:50%;background:#2A1C12;box-shadow:inset 2px 2px 4px rgba(0,0,0,.6)"></div>
      <div style="position:absolute;left:24px;right:24px;top:138px;height:1px;background:rgba(40,24,10,.35)"></div>
      <div style="position:absolute;left:0;right:0;top:156px;text-align:center;font:500 20px/1 var(--mono);letter-spacing:.24em;color:rgba(40,24,10,.75)">${P.sub}</div>
      <div class="w" style="position:absolute;left:0;right:0;top:190px;text-align:center;font:400 92px/1 Hand;color:#1E140C;transform:rotate(-5deg)">${P.word}</div>
      <div style="position:absolute;left:30px;right:30px;top:300px;height:2px;background:rgba(40,24,10,.28)"></div>
      <div style="position:absolute;left:30px;right:30px;top:340px;height:2px;background:rgba(40,24,10,.28)"></div>
      <div style="position:absolute;left:30px;top:354px;font:500 20px/1 var(--mono);letter-spacing:.18em;color:rgba(40,24,10,.6)">Nº 0417</div>
      <div class="lt" style="position:absolute;inset:0;background:linear-gradient(90deg, rgba(40,20,6,.22), rgba(255,236,200,0) 40%, rgba(255,236,200,.16))"></div>`;
    // back face (blank kraft) shown when the card is turned away
    const back = el("div", "abs", tag);
    back.style.cssText = card.style.cssText; back.style.backgroundImage = card.style.backgroundImage; back.style.filter = "brightness(.82)";
    L.IF.appendChild(cv);   // the string loops over the card through the eyelet
    return { cv, g: cv.getContext("2d"), pv, tag, card, back, sh };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const ex = clamp((lt - (d - 0.18)) / 0.16), exE = iCubic(ex);
    if (lt < 0) { s.tag.style.opacity = 0; return; }
    // swing in from the right (off the arm) as a damped pendulum
    const th = 62 * Math.exp(-lt * 3.6) * Math.cos(lt * 9.2) + exE * -75;          // degrees
    // turn over (rotateY) from the back to the face early in the swing
    const turn = 180 * (1 - oCubic(clamp((lt - 0.06) / 0.32))) + 14 * Math.sin(lt * 5) * Math.exp(-lt * 3);
    const drop = (1 - oBack(clamp(lt / 0.22), 1.4)) * -120 - exE * 260;
    s.tag.style.transform = `translateY(${drop.toFixed(1)}px) rotate(${th.toFixed(2)}deg) perspective(900px) rotateY(${turn.toFixed(2)}deg)`;
    s.tag.style.opacity = (clamp(lt / 0.05) * (1 - clamp((ex - 0.5) / 0.5))).toFixed(3);
    const face = Math.cos(turn * Math.PI / 180) > 0;
    s.card.style.display = face ? "block" : "none"; s.back.style.display = face ? "none" : "block";
    s.sh.style.transform = `translate(${(-18 - Math.abs(Math.sin(turn * Math.PI / 180)) * 10).toFixed(1)}px, 22px) scaleX(${Math.abs(Math.cos(turn * Math.PI / 180)).toFixed(3)})`;
    s.sh.style.opacity = (0.75 * Math.abs(Math.cos(turn * Math.PI / 180))).toFixed(3);
    // waxed string from the armrest knot to the tag's eyelet
    // the eyelet sits 225 px below the pivot in tag space; rotate, then translate by the drop (CSS order)
    const a = th * Math.PI / 180, x0 = 820, y0 = 1080;
    const sx = x0, sy = y0 + 6;
    const tx = x0 - Math.sin(a) * 155, ty = y0 + drop + Math.cos(a) * 155;
    const op = +s.tag.style.opacity;
    if (op > 0.01) {
      g.globalAlpha = op; g.lineCap = "round";
      const mx = (sx + tx) / 2 + 14, my = (sy + ty) / 2 + 18;
      g.strokeStyle = "rgba(20,10,4,.35)"; g.lineWidth = 5; g.filter = "blur(3px)";
      g.beginPath(); g.moveTo(sx - 8, sy + 10); g.quadraticCurveTo(mx - 10, my + 14, tx - 10, ty + 14); g.stroke(); g.filter = "none";
      g.strokeStyle = "#EDE2CC"; g.lineWidth = 3.2; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, tx, ty); g.stroke();
      g.strokeStyle = "rgba(140,106,72,.7)"; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo(mx, my, tx, ty); g.stroke(); g.setLineDash([]);
      // knot on the armrest
      g.fillStyle = "#EDE2CC"; g.beginPath(); g.ellipse(sx, sy, 8, 6, 0.4, 0, 7); g.fill();
      g.globalAlpha = 1;
    }
  },
});
