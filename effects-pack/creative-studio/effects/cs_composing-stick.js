// Composing Stick: a steel composing stick slides in; lead sorts drop into it one at a time with a click, their raised
// faces mirrored (the headline reads backwards, as type does), then the whole stick flips over like a pulled proof and
// the word appears readable, printed in ink on cream paper with a slight letterpress bite.
FX.def("cs_composing-stick", {
  name: "Composing Stick", cat: "text",
  desc: "A steel composing stick slides in and metal type sorts drop into it one by one with a click, their raised letters mirrored so the headline reads backwards, then the stick flips over like a pulled proof and the word appears printed in ink on cream paper.",
  use: "Headlines, key words, craft and 'how it's made' moments, or to set a single word with old-world weight.",
  needs: [],
  params: { word: "CRAFT" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19, 0.4], ["pv-click", 0.18, -16, 0.3], ["pv-click", 0.25, -17, 0.35], ["pv-click", 0.32, -16, 0.4], ["pv-click", 0.39, -17, 0.45], ["pv-click", 0.46, -16, 0.5],
    ["pv-whip", 0.6, -17, 0.4], ["pv-thump", 0.78, -16, 0.4], ["paper", 0.8, -20, 0.4]],
  setup(L) {
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:500px;top:470px;width:470px;height:190px;perspective:1400px;";
    const shadow = el("div", "abs", stage);
    shadow.style.cssText = "left:-16px;top:34px;width:480px;height:180px;border-radius:14px;background:rgba(24,12,4,.55);filter:blur(22px);";
    const card = el("div", "abs", stage);
    card.style.cssText = "left:0;top:0;width:470px;height:190px;transform-style:preserve-3d;transform-origin:50% 50%;";
    // front: the stick
    const front = el("div", "abs", card);
    front.style.cssText = "inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;";
    front.innerHTML = `
      <div style="position:absolute;left:0;top:26px;width:470px;height:150px;border-radius:6px;background:linear-gradient(180deg,#A89C8A 0%,#7E7264 40%,#5A5046 100%);
        box-shadow:inset 0 2px 0 rgba(255,248,236,.55), inset 0 -3px 6px rgba(20,12,6,.45), inset -4px 0 0 rgba(255,244,226,.25)"></div>
      <div style="position:absolute;left:0;top:10px;width:470px;height:20px;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#D4C6B0,#8E8270);box-shadow:inset 0 1px 0 rgba(255,250,240,.8)"></div>
      <div style="position:absolute;left:0;top:10px;width:30px;height:166px;border-radius:5px;background:linear-gradient(90deg,#7A7166,#C9BFB1 60%,#8E857A);box-shadow:2px 0 4px rgba(20,12,6,.4)"></div>
      <div style="position:absolute;left:4px;top:58px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 60% 35%,#FFF1CF,#E3C08A 45%,#7A5A30)"></div>
      <div style="position:absolute;left:30px;top:40px;width:430px;height:122px;border-radius:3px;background:linear-gradient(180deg,#2A231C,#3A3128);box-shadow:inset 0 3px 6px rgba(10,6,2,.6)"></div>
      <div class="sorts" style="position:absolute;left:30px;top:40px;width:430px;height:122px"></div>
      <div style="position:absolute;right:12px;top:-30px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(244,235,221,.85);text-shadow:0 1px 8px rgba(23,17,12,.7)" class="lb">SETTING · 48 PT</div>`;
    // back: the pulled proof
    const back = el("div", "abs", card);
    back.style.cssText = "inset:0;transform:rotateX(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:5px;" +
      "background:linear-gradient(180deg,#F7F0E4,#EADFCB);box-shadow:inset 0 0 0 1px rgba(140,106,72,.25);";
    back.innerHTML = `
      <div class="pw" style="position:absolute;left:0;right:0;top:28px;text-align:center;font:400 128px/1 DMSerif;letter-spacing:.06em;color:#1B140E;
        text-shadow:0 0 1px rgba(27,20,14,.6), 1px 1px 0 rgba(255,250,240,.5)"></div>
      <div style="position:absolute;left:150px;right:150px;top:150px;height:3px;background:#E4572E"></div>
      <div style="position:absolute;left:22px;top:160px;font:500 20px var(--mono);letter-spacing:.2em;color:#8C6A48">PROOF Nº 1</div>
      <div style="position:absolute;right:22px;top:160px;font:500 20px var(--mono);letter-spacing:.2em;color:#8C6A48">48 PT</div>`;
    return { stage, shadow, card, sortsEl: front.querySelector(".sorts"), pw: back.querySelector(".pw"), sorts: [], word: null };
  },
  frame(k, L, s) {
    const WORD = String((k.params && k.params.word) || "CRAFT").toUpperCase().slice(0, 6);
    if (s.word !== WORD) {
      s.word = WORD; s.sortsEl.innerHTML = ""; txt(s.pw, WORD);
      const n = WORD.length, sw = Math.min(80, 410 / n);
      // composed right-to-left as seen from the face: mirrored letters, reversed order
      s.sorts = [...WORD].map((ch, i) => {
        const d = el("div", "abs", s.sortsEl);
        const x = 430 - 10 - (i + 1) * sw;
        d.style.cssText = `left:${x}px;top:6px;width:${sw - 4}px;height:110px;border-radius:3px;
          background:linear-gradient(90deg,#3E372F 0%,#5C534A 30%,#6A6056 70%,#8E8478 92%,#4A423A 100%);
          box-shadow:inset 0 2px 0 rgba(255,250,240,.6), inset 0 -4px 4px rgba(20,12,6,.35), -2px 3px 4px rgba(10,6,2,.45);`;
        d.innerHTML = `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;transform:scaleX(-1);
          font:400 92px/1 DMSerif;color:#CDC2B2;text-shadow:1px 0 0 rgba(255,248,236,.9), -2px 3px 2px rgba(10,6,2,.75)">${ch}</div>
          <div style="position:absolute;left:0;right:0;bottom:12px;height:4px;background:rgba(20,12,6,.35)"></div>`;
        return d;
      });
    }
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.stage, live); if (!live) return;
    // stick slides in from the right
    const e = spring(lt, 0.7, 14), out = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    // flip (rotateX: tips towards camera like a proof being turned over)
    const fl = ioCubic(clamp((lt - 0.6) / 0.24));
    const land = lt > 0.84 ? Math.sin((lt - 0.84) * 30) * Math.exp(-(lt - 0.84) * 10) * 3 : 0;
    s.card.style.transform = `rotateX(${(fl * 180 + land).toFixed(2)}deg) translateZ(${(Math.sin(Math.PI * fl) * 60).toFixed(1)}px)`;
    fx(s.stage, clamp(e * 3) * (1 - out), 0, `translateX(${((1 - e) * 220).toFixed(1)}px) translateY(${(out * 30).toFixed(1)}px) rotate(${((1 - e) * 4 - 1.2).toFixed(2)}deg)`);
    s.shadow.style.transform = `translateY(${(Math.sin(Math.PI * fl) * 30).toFixed(1)}px) scale(${(1 - 0.1 * Math.sin(Math.PI * fl)).toFixed(3)})`;
    s.shadow.style.opacity = (1 - 0.4 * Math.sin(Math.PI * fl)).toFixed(3);
    // sorts drop in one by one (in composing order: first letter sits at the right end of the face)
    s.sorts.forEach((so, i) => {
      const t0 = 0.12 + i * 0.07, a = lt - t0;
      if (a < 0) { so.style.opacity = "0"; return; }
      const p = spring(a, 0.55, 26);
      so.style.opacity = clamp(a / 0.04).toFixed(3);
      so.style.transform = `translateY(${((1 - p) * -120).toFixed(1)}px) rotate(${((1 - p) * (i % 2 ? 8 : -8)).toFixed(2)}deg)`;
    });
  },
});
