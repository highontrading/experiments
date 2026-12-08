// Chord Card: a walnut chord-chart card rises over the shelves; on its ivory-and-ebony keyboard four finger dots press
// C, E, G and B as an arpeggio (keys dip, warm light under each), then "Cmaj7" lands in serif with its spelling.
FX.def("cs_chord-card", {
  name: "Chord Card", cat: "ui",
  desc: "A walnut chord-chart card rises over the shelves; on its ivory-and-ebony keyboard four finger dots press C, E, G and B as a rolling arpeggio, each key dipping under a warm glow, then 'Cmaj7' lands in serif with its spelling and finger numbers.",
  use: "Music lessons, piano and songwriting content, 'the secret ingredient' or any 'here's the formula' moment.",
  needs: [],
  params: { chord: "C<i>maj7</i>", notes: ["C", "E", "G", "B"], keys: [0, 4, 7, 11], fingers: [1, 2, 3, 5] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.0, -18], ["pv-tick", 0.2, -22, 0.1], ["pv-tick2", 0.28, -22, 0.2], ["pv-tick", 0.36, -22, 0.3], ["pv-tick2", 0.44, -22, 0.4], ["pv-chime", 0.56, -16, 0.3], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs card", L.OV);
    card.style.cssText += ";left:532px;top:396px;width:424px;height:470px;border-radius:28px;overflow:hidden;transform-origin:50% 100%;" +
      "background:linear-gradient(180deg,#2E2118,#1A120C);box-shadow:var(--shadow), inset 0 1px 0 rgba(255,236,206,.14);";
    const W = 360, N = 10, kw = W / N;    // C..E: wide keys so the skipped keys read clearly
    const black = { 0: 1, 1: 1, 3: 1, 4: 1, 5: 1 };    // after white index (mod 7): C# D# _ F# G# A#
    let keys = "";
    for (let i = 0; i < N; i++) keys += `<div class="wk" data-i="${i}" style="position:absolute;left:${i * kw}px;top:0;width:${kw - 2}px;height:150px;border-radius:0 0 7px 7px;
      background:linear-gradient(180deg,#E9DDC8,#F6EEE0 70%,#E2D3BB);box-shadow:inset 0 -6px 0 #D2C0A2, 0 3px 4px rgba(0,0,0,.35);transform-origin:50% 0"></div>`;
    for (let i = 0; i < N - 1; i++) if (black[i % 7] && i !== 2 && i !== 6 && i !== 9) keys += `<div style="position:absolute;left:${(i + 1) * kw - kw * 0.3 - 1}px;top:0;width:${kw * 0.6}px;height:94px;border-radius:0 0 5px 5px;
      background:linear-gradient(180deg,#2A201A,#120D09 80%,#3A2E26);box-shadow:inset 0 -5px 0 #050302, 1px 3px 4px rgba(0,0,0,.5)"></div>`;
    card.innerHTML = `
      <div style="position:absolute;left:32px;top:28px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.22em;color:var(--muted);white-space:nowrap"><span style="width:8px;height:8px;border-radius:50%;background:var(--tan)"></span>CHORD · ROOT POSITION</div>
      <div class="nm" style="position:absolute;left:30px;top:64px;font:400 104px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em;white-space:nowrap">${P.chord}</div>
      <div style="position:absolute;left:32px;top:196px;width:${W}px;height:12px;border-radius:4px 4px 0 0;background:linear-gradient(180deg,#5A3C24,#3A2616)"></div>
      <div class="kb" style="position:absolute;left:32px;top:208px;width:${W}px;height:160px">${keys}<div style="position:absolute;left:0;right:0;top:0;height:10px;background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,0))"></div></div>
      <div class="fg" style="position:absolute;left:32px;top:388px;width:${W}px;height:60px"></div>`;
    const kb = card.querySelector(".kb");
    // semitone -> white key index (for C major naturals) and finger dots on the keys
    const whiteOf = { 0: 0, 2: 1, 4: 2, 5: 3, 7: 4, 9: 5, 11: 6 };
    const dots = P.keys.map((st, j) => { const wi = whiteOf[st % 12] + 7 * Math.floor(st / 12);
      const d = el("div", "abs", kb);
      d.style.cssText = `left:${wi * kw + kw / 2 - 13}px;top:110px;width:26px;height:26px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 16px var(--mono);color:${j === 0 ? "#FFF3EA" : "#17110C"};background:${j === 0 ? "#E4572E" : "radial-gradient(circle at 40% 35%,#F3D9A6,#C8A77A)"};box-shadow:0 3px 8px rgba(24,12,4,.45)`;
      d.textContent = P.fingers[j]; return { d, wi }; });
    const fgEl = card.querySelector(".fg");
    const labs = dots.map(({ wi }, j) => { const t = el("div", "abs", fgEl); t.style.cssText = `left:${wi * kw + kw / 2 - 20}px;top:0;width:40px;text-align:center;font:500 22px var(--mono);color:var(--muted)`; t.textContent = P.notes[j]; return t; });
    return { card, wk: [...card.querySelectorAll(".wk")], dots, labs, nm: card.querySelector(".nm") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.08; vis(s.card, live);
    if (!live) return;
    const sp = spring(lt, 0.62, 15), out = ioCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.card, clamp(lt / 0.06) * (1 - out), 0, `translateY(${((1 - sp) * 90 + out * 50).toFixed(1)}px) rotate(${((1 - sp) * -3).toFixed(2)}deg)`);
    // arpeggio presses
    const T = [0.18, 0.26, 0.34, 0.42];
    s.wk.forEach(w => { w.style.transform = "none"; w.style.background = "linear-gradient(180deg,#E9DDC8,#F6EEE0 70%,#E2D3BB)"; });
    s.dots.forEach(({ d, wi }, j) => {
      const t = lt - T[j];
      const a = t < 0 ? 0 : spring(t, 0.5, 22);
      fx(d, clamp(a) * (1 - out), 0, `scale(${(0.3 + 0.7 * a).toFixed(3)})`);
      const press = t < 0 ? 0 : Math.exp(-t * 7) * 0.9 + 0.35;
      const w = s.wk[wi];
      w.style.transform = `perspective(400px) rotateX(${(-press * 5).toFixed(2)}deg) translateY(${(press * 2).toFixed(1)}px)`;
      if (t >= 0) w.style.background = `linear-gradient(180deg,#E9DDC8,rgba(255,226,170,${(0.6 + 0.4 * Math.exp(-t * 6)).toFixed(3)}) 75%,#E2C9A2)`;
      fx(s.labs[j], clamp(t / 0.1) * (1 - out), 0, `translateY(${((1 - clamp(t / 0.12)) * -8).toFixed(1)}px)`);
    });
    // chord name lands after the roll
    const nl = lt < 0.54 ? 0 : spring(lt - 0.54, 0.55, 16);
    fx(s.nm, clamp(nl), (1 - clamp(nl)) * 6, `translateY(${((1 - nl) * 24).toFixed(1)}px) scale(${(0.94 + 0.06 * nl).toFixed(4)})`);
    s.nm.style.transformOrigin = "0 100%";
  },
});
