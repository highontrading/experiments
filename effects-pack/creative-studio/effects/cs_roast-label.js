// Roast Label: the front of a kraft coffee bag (crimped tin-tie top, one-way valve) slides in from the right; the
// roast-level scale slides to its mark, tasting notes tick in with pencil checks and a vermilion roast-date stamp thumps.
FX.def("cs_roast-label", {
  name: "Roast Label", cat: "ui",
  desc: "The kraft front of a coffee bag, crimped tin-tie top and one-way valve, slides in beside him with a springy paper flex: origin and process in letterpress, a roast-level scale slides to its mark, three tasting notes tick in with pencil checks and a vermilion roast-date stamp thumps on.",
  use: "Product details, specs, ingredients, 'what's in it' or any origin story told as a tactile label.",
  needs: [],
  params: { origin: "Yirgacheffe", country: "ETHIOPIA · WASHED", notes: ["Bergamot", "Stone fruit", "Cacao nib"], date: "ROASTED 08 DEC" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, 0.5], ["paper", 0.04, -18, 0.5], ["pv-swipe", 1.02, -21, 0.6], ["pv-tick", 0.28, -21, 0.4], ["pv-tick", 0.4, -21, 0.4], ["pv-tick", 0.52, -21, 0.4], ["pv-tick2", 0.64, -22, 0.4], ["pv-thump", 0.76, -14, 0.4]],
  setup(L) {
    const P = this.params;
    // kraft texture
    const tc = document.createElement("canvas"); tc.width = 352; tc.height = 540; const tg = tc.getContext("2d"), r = rng(919);
    const bg = tg.createLinearGradient(0, 0, 400, 520); bg.addColorStop(0, "#CFA472"); bg.addColorStop(1, "#B98B5A"); tg.fillStyle = bg; tg.fillRect(0, 0, 400, 520);
    for (let i = 0; i < 2600; i++) { const a = r() * 0.16; tg.strokeStyle = r() < 0.55 ? `rgba(80,45,15,${a})` : `rgba(255,232,195,${a})`;
      tg.lineWidth = 0.5 + r() * 0.8; const x = r() * 400, y = r() * 520, an = r() * 6.28, l = 2 + r() * 7; tg.beginPath(); tg.moveTo(x, y); tg.lineTo(x + Math.cos(an) * l, y + Math.sin(an) * l); tg.stroke(); }
    const wrap = el("div", "abs", L.OV); wrap.style.cssText = "left:604px;top:380px;width:352px;height:560px;transform-origin:0 50%;filter:drop-shadow(-16px 24px 22px rgba(24,12,4,.5)) drop-shadow(0 3px 4px rgba(24,12,4,.3));";
    const card = el("div", "abs", wrap);
    card.style.cssText = `left:0;top:0;width:352px;height:540px;color:#2A1A0E;background:url(${tc.toDataURL("image/jpeg", 0.92)}) 0 0/100% 100%;
      border-radius:4px 4px 10px 10px;transform-origin:0 0;`;
    const notes = P.notes.map((n, i) => `<div class="nt" style="display:flex;align-items:center;gap:14px;height:38px">
        <span style="position:relative;width:26px;height:26px;border:2px solid rgba(42,26,14,.7);border-radius:4px;flex:none">
          <svg width="34" height="30" style="position:absolute;left:-2px;top:-8px;overflow:visible"><path class="ck" d="M4 16 L12 25 L32 0" fill="none" stroke="#2A1A0E" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="44" stroke-dashoffset="44"/></svg></span>
        <span style="font:italic 400 30px/1 Fraunces;color:#2A1A0E">${n}</span></div>`).join("");
    card.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:0;height:40px;background:repeating-linear-gradient(90deg,rgba(60,35,12,.22) 0 3px,rgba(255,232,195,.12) 3px 6px);box-shadow:0 2px 0 rgba(60,35,12,.25)"></div>
      <div style="position:absolute;left:-6px;right:-6px;top:46px;height:10px;border-radius:5px;background:linear-gradient(180deg,#EDE6DA,#9C948A 60%,#6E665E);box-shadow:0 2px 3px rgba(24,12,4,.35)"></div>
      <div style="position:absolute;right:26px;top:74px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 60% 35%,#D8CDBB,#A89C88 60%,#7C705E);box-shadow:inset 0 0 0 4px rgba(60,40,20,.25),0 1px 0 rgba(255,232,195,.4)"></div>
      <div style="position:absolute;left:30px;right:30px;top:112px;text-align:center;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(42,26,14,.75)">${P.country}</div>
      <div style="position:absolute;left:0;right:0;top:140px;text-align:center;font:400 58px/1 DMSerif;letter-spacing:-.01em;color:#22150C;text-shadow:0 1px 0 rgba(255,232,195,.35)">${P.origin}</div>
      <div style="position:absolute;left:30px;right:30px;top:212px;height:2px;background:rgba(42,26,14,.5)"></div>
      <div style="position:absolute;left:30px;right:30px;top:226px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.16em;color:rgba(42,26,14,.7)"><span>LIGHT</span><span>ROAST</span><span>DARK</span></div>
      <div style="position:absolute;left:30px;right:30px;top:258px;height:14px;border-radius:7px;background:linear-gradient(90deg,#D9B07A,#A06C3C 45%,#5A3418 75%,#2A160A);box-shadow:inset 0 1px 2px rgba(0,0,0,.35)"></div>
      <div class="mk" style="position:absolute;left:30px;top:250px;width:6px;height:30px;margin-left:-3px;border-radius:3px;background:#1E120A;box-shadow:0 0 0 2px #E9DCC5"></div>
      <div style="position:absolute;left:30px;right:30px;top:292px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(42,26,14,.75)">TASTING NOTES</div>
      <div style="position:absolute;left:30px;right:30px;top:322px">${notes}</div>
      <div class="stp" style="position:absolute;right:26px;bottom:22px;padding:8px 12px;text-align:center;line-height:1.15;border:3px solid #E4572E;border-radius:6px;color:#E4572E;font:700 20px var(--mono);letter-spacing:.16em;transform:rotate(-7deg);mix-blend-mode:multiply;opacity:.92">${P.date.replace(" ", "<br>")}</div>
      <div style="position:absolute;left:30px;bottom:34px;font:500 20px var(--mono);letter-spacing:.12em;color:rgba(42,26,14,.65)">250 G</div>
      <div style="position:absolute;inset:0;background:linear-gradient(110deg,rgba(255,236,205,0) 55%,rgba(255,236,205,.16) 80%,rgba(255,236,205,.05));"></div>`;
    const q = (c) => card.querySelectorAll(c);
    return { wrap, mk: card.querySelector(".mk"), cks: [...q(".ck")], nts: [...q(".nt")], stp: card.querySelector(".stp") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // slides in from the right with a spring and a slight paper flex; slides back out on the exit
    const inP = clamp(spring(lt, 0.6, 13), 0, 1.15);
    const outP = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    const vel = (spring(lt + 0.01, 0.6, 13) - spring(lt, 0.6, 13)) * 100 - outP * 2;
    const thump = Math.sin(Math.PI * clamp((lt - 0.76) / 0.1));
    s.wrap.style.transform = `translate(${((1 - inP) * 480 + outP * 520).toFixed(1)}px,${(thump * 3).toFixed(1)}px) skewY(${(-vel * 0.5).toFixed(2)}deg) rotate(${(-1.2 + (1 - Math.min(1, inP)) * 4).toFixed(2)}deg)`;
    s.wrap.style.opacity = clamp(lt / 0.04).toFixed(3);
    // roast scale marker slides (light -> medium-light)
    const mp = oCubic(clamp((lt - 0.16) / 0.3));
    s.mk.style.transform = `translateX(${(292 * 0.36 * mp + Math.sin(Math.PI * clamp((lt - 0.16) / 0.3)) * 8).toFixed(1)}px)`;
    // notes tick
    s.nts.forEach((n, i) => { const t0 = 0.28 + i * 0.12; const a = clamp((lt - t0 + 0.06) / 0.1);
      n.style.opacity = (0.35 + 0.65 * a).toFixed(3);
      s.cks[i].setAttribute("stroke-dashoffset", (44 * (1 - oCubic(clamp((lt - t0) / 0.1)))).toFixed(1)); });
    // stamp thumps down
    const sp = clamp((lt - 0.74) / 0.1);
    const ss = sp <= 0 ? 0 : 1 + 0.7 * (1 - oBack(sp, 2.2));
    s.stp.style.opacity = sp > 0 ? (0.92 * clamp(sp * 3)).toFixed(3) : "0";
    s.stp.style.transform = `rotate(-7deg) scale(${ss.toFixed(3)})`;
  },
});
