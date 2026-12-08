// Exposure Bracket: three shutter hits freeze the frame at 0, -1 and +1 EV; each exposure collapses from full screen
// into a contact-sheet slot side by side, an EV scale tracks the bracket and the keeper gets a saffron selection.
FX.def("pu_exposure-bracket", {
  name: "Exposure Bracket", cat: "camera",
  desc: "Three shutter hits freeze the shot at 0, −1 and +1 EV; each exposure shrinks from full screen into a row of three prints while an EV scale tracks the bracket, and the keeper gets a saffron pick.",
  use: "Photography, lighting or 'which version?' beats, or any opener that should feel like a camera at work.",
  needs: [],
  pre: 0.0, post: 0.1,
  sfx: [["shutter", 0.05, -15, 0], ["shutter", 0.21, -17, -0.35], ["shutter", 0.37, -17, 0.35], ["pv-swipe", 0.1, -22], ["pv-tick2", 0.74, -17], ["pv-whoosh", 1.0, -23]],
  setup(L) {
    const S = 0.24, CW = 1080 * S, CH = 1920 * S, GAP = 22, X0 = Math.round((1080 - (CW * 3 + GAP * 2)) / 2), Y0 = 1086;
    // shots in capture order (real AEB order: 0, -, +) -> slot index
    const shots = [{ ev: 0, slot: 1, at: 0.05, f: "brightness(1) contrast(1.02)" },
      { ev: -1, slot: 0, at: 0.21, f: "brightness(.5) contrast(1.12) saturate(1.05)" },
      { ev: 1, slot: 2, at: 0.37, f: "brightness(1.7) contrast(.86) saturate(.82)" }];
    shots.forEach(s => {
      s.card = el("div", "abs", L.OV);
      s.card.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;overflow:hidden;display:none;";
      s.img = el("div", "abs", s.card); s.img.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
      s.sheen = el("div", "abs", s.card);   // glossy print sheen
      s.sheen.style.cssText = "inset:0;background:linear-gradient(160deg,rgba(245,241,250,.16) 0%,rgba(245,241,250,0) 34%);";
      s.lab = el("div", "abs", L.OV);
      s.lab.style.cssText = `left:${X0 + s.slot * (CW + GAP)}px;top:${Y0 + CH - 62}px;width:${CW}px;display:flex;justify-content:center;`;
      s.lab.innerHTML = `<div style="display:flex;align-items:center;gap:10px;padding:8px 16px;border-radius:999px;background:rgba(13,10,28,.62);border:1px solid var(--hair);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:500 21px var(--mono);letter-spacing:.14em;color:var(--ivory);white-space:nowrap">
        <span class="d" style="width:8px;height:8px;border-radius:50%;background:var(--lilac)"></span>${s.ev > 0 ? "+1" : s.ev < 0 ? "−1" : "0"} EV</div>`;
      s.dot = s.lab.querySelector(".d");
      s.x = X0 + s.slot * (CW + GAP);
    });
    // saffron pick ring on the keeper (0 EV)
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = `left:${X0 + CW + GAP - 9}px;top:${Y0 - 9}px;width:${CW + 18}px;height:${CH + 18}px;border-radius:26px;border:3px solid var(--saffron);box-shadow:0 0 34px rgba(255,181,71,.28);`;
    const keep = el("div", "abs", L.OV);
    keep.style.cssText = `left:${X0 + CW + GAP}px;top:${Y0 - 56}px;width:${CW}px;text-align:center;font:500 20px var(--mono);letter-spacing:.22em;color:var(--saffron);`;
    keep.textContent = ""; keep.style.display = "none";
    // EV meter capsule: AEB label | -2 .. +2 scale in 1/3 stops | live EV readout
    const sc = el("div", "abs", L.OV);
    const SW = 400, CAPW = 780, SY = 968;
    sc.style.cssText = `left:${540 - CAPW / 2}px;top:${SY}px;width:${CAPW}px;height:92px;border-radius:999px;background:rgba(17,12,40,.58);border:1px solid var(--hair);backdrop-filter:blur(18px) saturate(1.2);-webkit-backdrop-filter:blur(18px) saturate(1.2);box-shadow:0 18px 50px rgba(8,4,28,.45), inset 0 1px 0 rgba(255,255,255,.07);`;
    let h = `<div style="position:absolute;left:34px;top:0;height:92px;display:flex;align-items:center;gap:12px;font:500 21px var(--mono);letter-spacing:.2em;color:var(--muted)"><b style="color:var(--ivory);font-weight:700">AEB</b>3F</div>
      <div class="ev" style="position:absolute;right:34px;top:0;height:92px;display:flex;align-items:center;font:700 24px var(--mono);letter-spacing:.08em;color:var(--ivory)">0.0 EV</div>
      <div class="sc" style="position:absolute;left:${(CAPW - SW) / 2}px;top:0;width:${SW}px;height:92px">
      <div style="position:absolute;left:0;right:0;top:40px;height:1px;background:var(--hair)"></div>`;
    for (let i = 0; i <= 12; i++) { const x = i / 12 * SW, maj = i % 3 === 0;
      h += `<div style="position:absolute;left:${x - 1}px;top:${maj ? 30 : 35}px;width:2px;height:${maj ? 20 : 10}px;background:${maj ? "rgba(245,241,250,.75)" : "rgba(245,241,250,.32)"}"></div>`;
      if (maj) h += `<div style="position:absolute;left:${x - 30}px;top:56px;width:60px;text-align:center;font:500 20px var(--mono);color:var(--muted)">${["−2", "−1", "0", "+1", "+2"][i / 3]}</div>`; }
    sc.innerHTML = h + "</div>";
    const scl = sc.querySelector(".sc");
    const marks = [0, 1, 2].map(() => { const m = el("div", "abs", scl);
      m.style.cssText = "top:12px;width:0;height:0;margin-left:-8px;border-left:8px solid transparent;border-right:8px solid transparent;border-top:12px solid var(--ivory);"; return m; });
    const tag = el("div", "abs", L.OV); tag.style.display = "none";
    return { shots, ring, keep, sc, marks, tag, ev: sc.querySelector(".ev"), S, CW, CH, X0, Y0, SW };
  },
  frame(k, L, s) {
    const out = k.out(0.22, iCubic);
    const fps = 24;
    let shown = 0, flash = 0;
    s.shots.forEach((sh, i) => {
      const lt = k.lt - sh.at;
      if (!vis(sh.card, lt >= 0)) { fx(sh.lab, 0); return; }
      shown = i + 1;
      L.frameEl(sh.img, clamp(Math.floor((k.t0 + sh.at) * fps), 0, 357));
      sh.img.style.filter = sh.f;
      const hold = 0.05, m = oExpo(clamp((lt - hold) / 0.36));
      if (lt < hold + 0.06) flash = Math.max(flash, 1 - clamp((lt - hold) / 0.06));
      // exit: drop with a stagger
      const xo = iCubic(clamp((k.lt - (k.d - 0.27 + i * 0.03)) / 0.19));
      const sc = lerp(1, s.S, m), x = lerp(0, sh.x, m), y = lerp(0, s.Y0, m) + xo * 90;
      const r = lerp(0, 20, m) / sc;
      sh.card.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) scale(${sc.toFixed(5)})`;
      sh.card.style.borderRadius = r.toFixed(1) + "px";
      const sm = 1 / sc;
      sh.card.style.boxShadow = m > 0.02 ? `0 ${(26 * sm).toFixed(0)}px ${(60 * sm).toFixed(0)}px rgba(8,4,28,${(0.55 * m).toFixed(3)}), 0 0 0 ${(1 * sm).toFixed(1)}px rgba(245,241,250,${(0.22 * m).toFixed(3)})` : "none";
      sh.card.style.opacity = (1 - xo).toFixed(3);
      sh.card.style.filter = xo > 0.01 ? `blur(${(xo * 8 * sm).toFixed(1)}px)` : "none";
      sh.sheen.style.opacity = m.toFixed(3);
      const la = clamp((lt - 0.3) / 0.16);
      fx(sh.lab, oCubic(la) * (1 - xo), 0, `translateY(${((1 - oCubic(la)) * 14 + xo * 90).toFixed(1)}px)`);
      sh.dot.style.background = sh.ev === 0 && k.lt > 0.74 ? "var(--saffron)" : "var(--lilac)";
    });
    // live footage dims a touch while the prints sit over it
    const dim = k.env(0.3, 0.22);
    L.video({ filter: `brightness(${(1 - 0.14 * dim).toFixed(3)})` });
    // EV scale + markers
    const se = k.env(0.18, 0.18, oExpo);
    fx(s.sc, se, 0, `translateY(${((1 - se) * 18).toFixed(1)}px) scale(${(0.94 + 0.06 * se).toFixed(4)})`);
        // active marker glides between captures
    const evNow = k.lt < 0.21 ? 0 : k.lt < 0.37 ? lerp(0, -1, oExpo(clamp((k.lt - 0.21) / 0.1))) : k.lt < 0.6 ? lerp(-1, 1, oExpo(clamp((k.lt - 0.37) / 0.12))) : lerp(1, 0, ioCubic(clamp((k.lt - 0.6) / 0.16)));
    txt(s.ev, `${evNow > 0.05 ? "+" : evNow < -0.05 ? "−" : ""}${Math.abs(evNow).toFixed(1)} EV`);
    [0, -1, 1].forEach((ev, i) => { const m = s.marks[i]; const at = s.shots[i].at;
      const p = oBack(clamp((k.lt - at) / 0.14), 2.2);
      m.style.left = ((ev + 2) / 4 * s.SW).toFixed(1) + "px";
      m.style.opacity = clamp((k.lt - at) / 0.06).toFixed(3);
      m.style.transform = `translateY(${((1 - p) * -14).toFixed(1)}px)`;
      m.style.borderTopColor = Math.abs(evNow - ev) < 0.15 ? "var(--ivory)" : "rgba(245,241,250,.45)"; });
    // keeper ring
    const kp = clamp((k.lt - 0.74) / 0.2), ks = spring(k.lt - 0.74, 0.55, 20);
    const kx = iCubic(clamp((k.lt - (k.d - 0.27 + 0.03)) / 0.19));
    fx(s.ring, (k.lt > 0.74 ? clamp(kp * 3) : 0) * (1 - kx), 0, `translateY(${(kx * 90).toFixed(1)}px) scale(${(1.06 - 0.06 * ks).toFixed(4)})`);
    if (0) fx(s.keep, (k.lt > 0.78 ? oCubic(clamp((k.lt - 0.78) / 0.15)) : 0) * (1 - kx), 0, `translateY(${((1 - oCubic(clamp((k.lt - 0.78) / 0.15))) * 10 + kx * 90).toFixed(1)}px)`);
    void shown; void flash; void out;
  },
});
