// Library Card: a kraft book pocket rises beside him, the cream date-due card slides up out of it, and three date stamps
// thump down one after another, the last in lamp amber. Then the card slips back into its pocket.
FX.def("ls_library-card", {
  name: "Library Card", cat: "text",
  desc: "A kraft library pocket rises beside him, a cream date-due card slides up out of it and three rubber date stamps thump down in turn, the last one in lamp amber, before the card slips back.",
  use: "Deadlines, 'due date' or 'overdue' jokes, reading lists, book talk, and any beat about time, renewals or keeping a record.",
  needs: [],
  params: { title: "The Art of Slowing Down", call: "158.1 VIB", stamps: ["DEC 08 2026", "DEC 22 2026", "JAN 05 2027"] },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -20, -0.4], ["pv-swipe", 0.1, -21, -0.4], ["pv-thump", 0.42, -15, -0.4], ["pv-thump", 0.58, -15, -0.4], ["pv-thump", 0.74, -12, -0.4], ["pv-pop", 0.76, -24, -0.4], ["paper", 0.95, -22, -0.4]],
  setup(L) {
    const P = this.params;
    const noise = document.createElement("canvas"); noise.width = noise.height = 160;
    { const g = noise.getContext("2d"), r = rng(55);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(248,241,227,${(0.3 + r() * 0.6).toFixed(2)})`; g.fillRect(r() * 160, r() * 160, 1 + r() * 2.2, 1 + r() * 1.6); } }
    const nUrl = noise.toDataURL(); L.need(nUrl);
    const X = 92, PY = 1200, PW = 380, PH = 270;     // pocket
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${X}px;top:${PY - 470}px;width:${PW}px;height:${PH + 470}px;transform-origin:50% 100%;`;
    // card (behind the pocket front)
    const CW = 330, CH = 470;
    const clip = el("div", "abs", root);
    clip.style.cssText = `left:0;top:0;width:${PW}px;height:${470 + PH - 8}px;overflow:hidden;`;
    const card = el("div", "abs", clip);
    card.style.cssText = `left:${(PW - CW) / 2}px;top:470px;width:${CW}px;height:${CH}px;border-radius:4px;color:#2A1D12;
      background:linear-gradient(180deg,#FBF6EC,#F1E7D3);box-shadow:0 18px 30px rgba(20,10,3,.4),inset 0 0 0 1px rgba(120,90,50,.15);`;
    const rows = [0, 1, 2, 3, 4].map(i => `<div style="position:absolute;left:18px;right:18px;top:${126 + i * 64}px;height:1.5px;background:rgba(111,129,96,.55)"></div>`).join("");
    card.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:0;height:8px;background:#6F8160;border-radius:4px 4px 0 0"></div>
      <div style="position:absolute;left:22px;top:24px;font:400 30px/1 Fraunces;letter-spacing:.04em">DATE DUE</div>
      <div style="position:absolute;right:20px;top:30px;font:700 20px SpaceMono;letter-spacing:.02em;color:rgba(42,29,18,.7)">${P.call}</div>
      <div style="position:absolute;left:22px;top:72px;width:${CW - 44}px;font:400 23px/1.1 Fraunces;font-style:italic;color:rgba(42,29,18,.78);white-space:nowrap;overflow:hidden">${P.title}</div>
      <div style="position:absolute;left:168px;top:118px;bottom:24px;width:1.5px;background:rgba(111,129,96,.4)"></div>
      ${rows}`;
    const INK = ["#3A2A1E", "#4F6242", "#E57A1C"];
    const stamps = P.stamps.map((t, i) => {
      const d = el("div", "abs", card);
      d.style.cssText = `left:24px;top:${136 + i * 64}px;white-space:nowrap;font:700 29px SpaceMono;letter-spacing:.06em;
        background:url("${nUrl}") 0 0/160px 160px,${INK[i]};-webkit-background-clip:text;background-clip:text;color:transparent;transform-origin:40% 60%;`;
      d.textContent = t;
      return d;
    });
    // pocket front (kraft)
    const pocket = el("div", "abs", root);
    pocket.style.cssText = `left:0;top:470px;width:${PW}px;height:${PH}px;border-radius:3px 3px 6px 6px;
      background:repeating-linear-gradient(83deg,rgba(90,60,25,.05) 0 2px,rgba(0,0,0,0) 2px 7px),linear-gradient(180deg,#D9B988,#C49E66 60%,#B58F58);
      clip-path:polygon(0 18px,50% 0,100% 18px,100% 100%,0 100%);box-shadow:0 24px 40px rgba(20,10,3,.5);`;
    pocket.innerHTML = `
      <div style="position:absolute;left:28px;right:28px;top:56px;text-align:center;font:400 30px/1 Fraunces;color:#4A3018;letter-spacing:.04em">Lamp Hour Library</div>
      <div style="position:absolute;left:60px;right:60px;top:98px;height:1.5px;background:rgba(74,48,24,.5)"></div>
      <div style="position:absolute;left:24px;right:24px;top:118px;text-align:center;font:700 20px SpaceMono;letter-spacing:.12em;color:rgba(74,48,24,.85);line-height:1.5">PLEASE KEEP THIS<br>CARD IN THE POCKET</div>
      <div style="position:absolute;left:24px;right:24px;bottom:22px;display:flex;justify-content:space-between;font:700 20px SpaceMono;color:rgba(74,48,24,.7);letter-spacing:.1em"><span>Nº 0418</span><span>VIBE FX</span></div>`;
    const lip = el("div", "abs", root);   // shadow the pocket edge casts on the card
    lip.style.cssText = `left:${(PW - CW) / 2}px;top:${470 - 10}px;width:${CW}px;height:24px;background:linear-gradient(180deg,rgba(20,10,3,0),rgba(20,10,3,.28));`;
    return { root, card, stamps, pocket, lip };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.75, 16), ex = k.out(0.18, iCubic);
    fx(s.root, Math.min(1, lt / 0.08) * (1 - ex), ex * 5, `translateY(${((1 - pin) * 260 + ex * 220).toFixed(1)}px) rotate(${(-2.5 + (1 - pin) * -4).toFixed(2)}deg)`);
    // card slides up out of the pocket, then back down at the end
    const up = oExpo(clamp((lt - 0.1) / 0.34)), down = ioCubic(clamp((lt - (d - 0.32)) / 0.18));
    const lift = 350 * up * (1 - down);
    // tiny knock-down on every stamp hit
    let knock = 0;
    [0.42, 0.58, 0.74].forEach(t0 => { const u = lt - t0; if (u > 0 && u < 0.14) knock += 5 * Math.sin(Math.PI * u / 0.14) * (1 - u / 0.14); });
    s.card.style.transform = `translateY(${(-lift + knock).toFixed(1)}px) rotate(${(1.2 * up).toFixed(2)}deg)`;
    s.lip.style.opacity = up.toFixed(3);
    // stamps: big and soft -> slam -> ink settles
    s.stamps.forEach((st, i) => {
      const t0 = 0.4 + i * 0.16, u = lt - t0;
      if (u < 0) { st.style.opacity = 0; return; }
      const e = clamp(u / 0.06);
      const sc = 1 + 0.55 * (1 - oCubic(e));
      st.style.opacity = (Math.min(1, e * 1.3) * (i === 2 ? 1 : 0.9)).toFixed(3);
      st.style.transform = `rotate(${[-2.2, 1.4, -3.4][i]}deg) scale(${sc.toFixed(3)})`;
      st.style.filter = e < 1 ? `blur(${((1 - e) * 3).toFixed(2)}px)` : "none";
      if (i === 2) st.style.textShadow = "none";
    });
  },
});
