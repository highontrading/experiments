// Boarding Pass: an ivory boarding pass glides in, settles, and its stub tears away along the perforation and falls.
FX.def("rd_boarding-pass", {
  name: "Boarding Pass", cat: "ui",
  desc: "An ivory first-class boarding pass glides in with a soft tilt, its route and seat set in serif and mono, then the stub tears away along the perforation and tumbles out of frame.",
  use: "Travel, launches, 'next stop' and destination reveals, or any 'you are going' moment.",
  needs: [],
  params: { from: "CDG", fromCity: "Paris", to: "MXP", toCity: "Milano", flight: "RN 027", date: "08 DEC", gate: "F12", seat: "1A" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, 0.4], ["pv-thump", 0.2, -18], ["paper", 0.5, -14, 0.3], ["pv-whip", 0.62, -20, 0.4], ["pv-whoosh", 1.0, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const X = 100, Y = 1130, MW = 612, SW = 268, H = 384, R = 18;
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${X}px;top:${Y}px;width:${MW + SW}px;height:${H}px;transform-origin:50% 100%;`;
    const notch = (side) => `radial-gradient(circle ${R}px at ${side} 0, #0000 97%, #000 100%) top/100% 51% no-repeat, radial-gradient(circle ${R}px at ${side} 100%, #0000 97%, #000 100%) bottom/100% 51% no-repeat`;
    const paper = "background:linear-gradient(180deg,#FBF8F1,#F2EDE3);color:#0B0708;";
    const main = el("div", "abs", root);
    main.style.cssText = `left:0;top:0;width:${MW}px;height:${H}px;border-radius:24px 0 0 24px;${paper}-webkit-mask:${notch("100%")};mask:${notch("100%")};`;
    const bars = (() => { const r = rng(27); let h = ""; for (let i = 0; i < 46; i++) { const w = [2, 2, 3, 4, 6][Math.floor(r() * 5)];
      h += `<i style="display:inline-block;width:${w}px;height:100%;margin-right:${[2, 3, 4][Math.floor(r() * 3)]}px;background:${i % 7 === 3 ? "transparent" : "#0B0708"}"></i>`; } return h; })();
    const plane = `<svg width="38" height="38" viewBox="0 0 24 24"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2.2 1.6V21l3.7-1 3.7 1v-1.4L13 18v-5z" fill="#0B0708" transform="rotate(90 12 12)"/></svg>`;
    main.innerHTML = `
      <div style="position:absolute;left:40px;top:30px;right:44px;display:flex;justify-content:space-between;align-items:baseline">
        <div style="font:400 38px var(--serif);letter-spacing:-.01em">Rouge <i>Air</i></div>
        <div style="font:600 20px var(--mono);letter-spacing:.3em;color:#6E101B">BOARDING PASS</div></div>
      <div style="position:absolute;left:40px;right:44px;top:84px;height:1px;background:rgba(11,7,8,.16)"></div>
      <div style="position:absolute;left:40px;top:100px;width:528px;display:flex;justify-content:space-between;align-items:flex-end">
        <div><div style="font:400 104px/1 var(--serif);letter-spacing:-.02em">${P.from}</div><div style="margin-top:8px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(11,7,8,.55);text-transform:uppercase">${P.fromCity}</div></div>
        <div class="route" style="flex:1;margin:0 18px 54px;height:38px;position:relative">
          <div style="position:absolute;left:0;right:0;top:19px;border-top:2px dotted rgba(11,7,8,.45)"></div>
          <div class="pl" style="position:absolute;left:0;top:0">${plane}</div></div>
        <div style="text-align:right"><div style="font:400 104px/1 var(--serif);letter-spacing:-.02em;font-style:italic">${P.to}</div><div style="margin-top:8px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(11,7,8,.55);text-transform:uppercase">${P.toCity}</div></div></div>
      <div style="position:absolute;left:40px;right:44px;bottom:34px;display:flex;justify-content:space-between">
        ${[["Flight", P.flight], ["Date", P.date], ["Gate", P.gate], ["Board", "19:40"]].map(([a, b]) =>
          `<div><div style="font:500 20px var(--mono);letter-spacing:.2em;color:rgba(11,7,8,.5);text-transform:uppercase">${a}</div><div style="margin-top:6px;font:700 30px 'Inter Display',Inter,var(--sans);letter-spacing:-.01em">${b}</div></div>`).join("")}</div>`;
    const perf = el("div", "abs", root);
    perf.style.cssText = `left:${MW - 1}px;top:${R + 8}px;height:${H - 2 * R - 16}px;width:0;border-left:3px dotted rgba(11,7,8,.28);`;
    const stub = el("div", "abs", root);
    stub.style.cssText = `left:${MW}px;top:0;width:${SW}px;height:${H}px;border-radius:0 24px 24px 0;${paper}-webkit-mask:${notch("0")};mask:${notch("0")};transform-origin:0% 0%;`;
    stub.innerHTML = `
      <div style="position:absolute;left:34px;top:32px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(11,7,8,.5)">SEAT</div>
      <div style="position:absolute;left:30px;top:58px;font:400 128px/1 var(--serif);letter-spacing:-.03em">${P.seat}</div>
      <div style="position:absolute;right:28px;top:30px;padding:8px 12px 7px;border-radius:6px;background:linear-gradient(135deg,#F1DFB4,#D9B87E 55%,#EAD3A0);font:700 18px var(--mono);letter-spacing:.2em;color:#2A060B">FIRST</div>
      <div style="position:absolute;left:34px;top:226px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(11,7,8,.55)">${P.from} → ${P.to}</div>
      <div style="position:absolute;left:34px;right:28px;bottom:32px;height:58px;overflow:hidden;white-space:nowrap">${bars}</div>`;
    const shadow = el("div", "abs", L.OV);
    shadow.style.cssText = `left:${X + 20}px;top:${Y + 40}px;width:${MW + SW - 40}px;height:${H - 30}px;border-radius:30px;background:rgba(20,0,4,.55);filter:blur(34px);`;
    return { root, main, stub, perf, shadow, pl: main.querySelector(".pl"), MW };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const a = spring(lt, 0.66, 13);
    const ex = k.out(0.22, iCubic);
    const cen = 134 * ioCubic(clamp((lt - 0.66) / 0.36));   // recentres once the stub is gone
    const tx = (1 - a) * 760 - ex * 900 + cen, rot = (1 - a) * 9 - ex * 6;
    // recoil when the stub is ripped
    const tear = clamp((lt - 0.52) / 0.5);
    const rec = lt > 0.52 ? Math.sin(clamp((lt - 0.52) / 0.3) * Math.PI) * Math.exp(-(lt - 0.52) * 3) : 0;
    s.root.style.transform = `translateX(${tx.toFixed(1)}px) rotate(${(rot - rec * 1.6).toFixed(3)}deg)`;
    s.root.style.opacity = Math.min(clamp(lt / 0.08), 1 - clamp((lt - (k.d - 0.1)) / 0.1)).toFixed(3);
    s.root.style.filter = (1 - clamp(lt / 0.16)) * 8 + ex * 10 > 0.05 ? `blur(${((1 - clamp(lt / 0.16)) * 8 + ex * 10).toFixed(2)}px)` : "none";
    // the stub: a tug, then it peels away and drops, turning
    const tug = clamp((lt - 0.44) / 0.1);
    const fall = clamp((lt - 0.54) / 0.6);
    const fx1 = -cen + 14 * oCubic(tug) * (1 - fall) + 120 * oCubic(fall) + 260 * iCubic(fall);
    const fy1 = 6 * oCubic(tug) + 40 * oCubic(fall) + 820 * iQuad(fall);
    const fr = 2 * oCubic(tug) + 24 * oCubic(fall) + 30 * iCubic(fall);
    s.stub.style.transform = `translate(${fx1.toFixed(1)}px,${fy1.toFixed(1)}px) rotate(${fr.toFixed(2)}deg)`;
    s.stub.style.opacity = (1 - clamp((fall - 0.55) / 0.35)).toFixed(3);
    s.stub.style.filter = fall > 0.2 ? `blur(${(fall * 3).toFixed(2)}px) drop-shadow(0 24px 30px rgba(20,0,4,.45))` : "drop-shadow(0 18px 24px rgba(20,0,4,.35))";
    s.perf.style.opacity = (0.9 - 0.4 * tear).toFixed(3);
    // plane glides along the route as the card settles
    const pp = oCubic(clamp((lt - 0.12) / 0.6));
    s.pl.style.transform = `translateX(${(pp * 96).toFixed(1)}px)`;
    // soft contact shadow follows the card
    fx(s.shadow, Math.min(a, 1) * (1 - ex) * 0.9, 0, `translateX(${tx.toFixed(1)}px)`);
    s.shadow.style.filter = "blur(34px)";
  },
});
