// Lineup: a police height chart rises on the wall behind him, a number placard swings onto his chest, a flash fires.
FX.def("rd_lineup", {
  name: "Lineup", cat: "data",
  desc: "Ivory height-chart rules rise up the crimson wall behind him, a champagne marker reads his height, a numbered placard swings onto his chest and a mugshot flash fires.",
  use: "Guilty-pleasure confessions, 'suspect' jokes, callouts and character intros with a wink.",
  needs: ["cut", "head"],
  params: { number: "05", dept: "Rouge Noir P.D.", date: "08 · 12 · 26", height: "6′0″" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -20], ["pv-tick2", 0.12, -22], ["pv-swipe", 0.2, -17], ["pv-pop", 0.36, -15], ["camera-flash", 0.52, -13], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const PX = 21.4, FLOOR = 1900;               // px per inch and the floor line for this footage
    const chart = el("div", "abs", L.IB);
    chart.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const lines = [];
    for (let inch = 18; inch <= 75; inch++) {
      const y = FLOOR - inch * PX; if (y < 352 || y > 1530) continue;
      const major = inch % 12 === 0, half = inch % 6 === 0;
      const d = el("div", "abs", chart);
      if (half) {
        d.style.cssText = `left:60px;width:960px;top:${y.toFixed(1)}px;height:${major ? 3 : 2}px;background:rgba(242,237,227,${major ? 0.62 : 0.34});transform-origin:0 50%;`;
        const ft = Math.floor(inch / 12), inn = inch % 12, t = inn ? `${ft}′${inn}″` : `${ft}′`;
        const a = el("div", "abs", chart, t), b = el("div", "abs", chart, t);
        const css = `top:${(y - (major ? 44 : 34)).toFixed(1)}px;font:${major ? "400 40px" : "400 28px"} Condensed;letter-spacing:.04em;color:rgba(242,237,227,${major ? 0.92 : 0.6});`;
        a.style.cssText = css + "left:72px;" + (y < 400 ? "visibility:hidden;" : ""); b.style.cssText = css + "right:72px;";   // keep the HUD label clear
        lines.push({ d, y, lab: [a, b] });
      } else {
        // inch ticks at both edges only
        d.style.cssText = `left:60px;width:960px;top:${y.toFixed(1)}px;height:2px;background:linear-gradient(90deg,rgba(242,237,227,.4) 0 44px,transparent 44px 916px,rgba(242,237,227,.4) 916px);transform-origin:0 50%;`;
        lines.push({ d, y, lab: [] });
      }
    }
    // height marker (in front of the wall, beside his head)
    const mark = el("div", "abs", L.IF);
    mark.style.cssText = "left:0;top:0;height:0;";
    mark.innerHTML = `<div style="position:absolute;left:0;top:-1px;width:150px;height:2px;background:var(--champagne)"></div>
      <div style="position:absolute;left:160px;top:-18px;font:500 22px var(--mono);letter-spacing:.16em;color:var(--champagne);white-space:nowrap">H ${P.height}</div>`;
    // the placard: ivory board hung on two cords from the collar
    const plc = el("div", "abs", L.IF);
    plc.style.cssText = "left:0;top:0;width:340px;height:210px;transform-origin:170px -150px;";
    plc.innerHTML = `
      <svg width="340" height="160" style="position:absolute;left:0;top:-150px;overflow:visible"><path d="M70 0 L40 152 M270 0 L300 152" stroke="#0B0708" stroke-width="3" fill="none"/></svg>
      <div style="position:absolute;inset:0;background:#EFE8DA;border-radius:6px;box-shadow:0 24px 50px rgba(20,0,4,.55),0 6px 14px rgba(20,0,4,.4);color:#0B0708;text-align:center">
        <div style="position:absolute;left:18px;right:18px;top:16px;display:flex;justify-content:space-between;font:500 17px var(--mono);letter-spacing:.16em;text-transform:uppercase"><span>${P.dept}</span><span>Nº</span></div>
        <div style="position:absolute;left:0;right:0;top:44px;font:400 118px/1 Condensed;letter-spacing:.02em">${P.number}</div>
        <div style="position:absolute;left:18px;right:18px;bottom:14px;border-top:1.5px solid #0B0708;padding-top:8px;font:500 17px var(--mono);letter-spacing:.2em">${P.date}</div>
        <div style="position:absolute;left:30px;top:-6px;width:12px;height:12px;border-radius:50%;background:#2A060B"></div>
        <div style="position:absolute;right:30px;top:-6px;width:12px;height:12px;border-radius:50%;background:#2A060B"></div>
      </div>`;
    const flash = el("div", "abs", L.TOP);
    flash.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(80% 60% at 50% 35%,#FBF7EF,#F2EDE3 60%,#E9DCC6);";
    return { chart, lines, mark, plc, flash, PX, FLOOR };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, ex = clamp((k.t - (k.t1 - 0.24)) / 0.24);
    // rules rise bottom-up with a stagger and draw out from the left
    const n = s.lines.length;
    s.lines.forEach((ln, i) => {
      const st = 0.02 + i * 0.0065;
      const p = clamp((lt - st) / 0.34), e = oExpo(p);
      const xo = clamp((ex * 1.5) - (n - 1 - i) * 0.0085);
      const y = (1 - e) * 90 + iCubic(xo) * -40;
      ln.d.style.transform = `translateY(${y.toFixed(1)}px) scaleX(${e.toFixed(4)})`;
      ln.d.style.opacity = (Math.min(clamp(p * 3), 1 - iCubic(xo))).toFixed(3);
      ln.lab.forEach(l => fx(l, Math.min(clamp((p - 0.2) * 2.5), 1 - iCubic(xo)), 0, `translateY(${y.toFixed(1)}px)`));
    });
    // height marker at the top of his head
    const [hx, ht] = k.head;
    const mp = clamp((lt - 0.3) / 0.3), me = oExpo(mp);
    s.mark.style.transform = `translate(${(hx + 90 + (1 - me) * 40).toFixed(1)}px,${(ht - 2).toFixed(1)}px)`;
    s.mark.style.opacity = (oCubic(mp) * (1 - clamp(ex * 2))).toFixed(3);
    // placard swings in from below and settles on its cords
    const pr = spring(lt - 0.2, 0.55, 12), pe = clamp((lt - 0.2) / 0.08);
    const sw = (1 - pr) * 14 + Math.sin(lt * 5) * 0.6 * pr;
    const drop = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.2));
    const px = hx - 170, py = 770 + (1 - Math.min(pr, 1.2)) * 520 + drop * 700;
    s.plc.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${(sw + drop * 10).toFixed(3)}deg)`;
    s.plc.style.opacity = (pe * (1 - clamp(drop * 2 - 0.6))).toFixed(3);
    // mugshot flash
    const ft = lt - 0.52;
    const fl = ft < 0 ? 0 : ft < 0.03 ? ft / 0.03 : Math.exp(-(ft - 0.03) * 16);
    fx(s.flash, 0.5 * fl, 0);
    s.flash.style.mixBlendMode = "screen";
    // harsher, flatter grade while booked
    const g = k.env(0.2, 0.22);
    L.video({ filter: `contrast(${(1 + 0.08 * g).toFixed(3)}) saturate(${(1 - 0.12 * g).toFixed(3)})` });
  },
});
