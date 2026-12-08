// Snooze: a smoked-glass alarm card with a little brass bell clock drops in and rings ("Back to work, 3:00 PM");
// a fingertip drags it sideways to reveal the snooze tray, lets go, and the card springs off. Snoozed.
FX.def("cs_snooze", {
  name: "Snooze", cat: "ui",
  desc: "A smoked-glass alarm card with a tiny brass twin-bell clock drops in and rings 'Back to work, 3:00 PM'; a fingertip drags it aside to reveal a walnut snooze tray, lets go, and the card springs away: snoozed for nine minutes.",
  use: "Procrastination jokes, 'five more minutes', breaks, coffee moments and anything about ignoring the clock.",
  needs: [],
  params: { title: "Back to <i>work,</i>", time: "3:00", ampm: "PM", snooze: "9 MIN" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-pop", 0.0, -17], ["pv-chime", 0.07, -18], ["tick", 0.24, -24], ["tick", 0.34, -25], ["pv-swipe", 0.5, -18, 0.2], ["pv-whip", 0.8, -17, 0.4], ["pv-pop3", 0.86, -20]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV); root.style.cssText = "left:90px;top:1296px;width:900px;height:212px;";
    // tray under the card (revealed by the swipe)
    const tray = el("div", "abs", root);
    tray.style.cssText = "left:0;top:0;width:900px;height:212px;border-radius:30px;background:linear-gradient(180deg,#2C2017,#1B130D);border:1px solid rgba(244,235,221,.14);box-shadow:inset 0 2px 14px rgba(10,5,2,.6), var(--shadow-sm);overflow:hidden;";
    tray.innerHTML = `<div class="tc" style="position:absolute;left:44px;top:0;height:212px;display:flex;align-items:center;gap:26px;white-space:nowrap">
        <div style="position:relative;width:78px;height:78px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#F07A52,#E4572E 55%,#B53E1E);box-shadow:0 8px 20px rgba(120,30,8,.45), inset 0 -4px 10px rgba(90,20,4,.35), inset 0 2px 3px rgba(255,220,200,.5)">
          <div style="position:absolute;left:22px;top:18px;width:38px;height:38px;border-radius:50%;box-shadow:-9px 4px 0 0 #F4EBDD;transform:rotate(-20deg)"></div></div>
        <div><div style="font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted)">SNOOZE</div>
        <div class="tt" style="font:400 58px/1.05 var(--serif);color:var(--ivory);margin-top:6px">${P.snooze.replace("MIN", "<i>min</i>")}</div></div></div>`;
    // the card
    const card = el("div", "abs", root);
    card.style.cssText = "left:0;top:0;width:900px;height:212px;border-radius:30px;background:linear-gradient(180deg,rgba(52,38,27,.62),rgba(28,19,12,.66));border:1px solid rgba(244,235,221,.2);backdrop-filter:blur(26px) saturate(1.3);-webkit-backdrop-filter:blur(26px) saturate(1.3);box-shadow:var(--shadow), inset 0 1px 0 rgba(255,240,220,.16);transform-origin:50% 0;";
    card.innerHTML = `
      <div class="clk" style="position:absolute;left:34px;top:46px;width:120px;height:130px;transform-origin:60px 70px">
        <div style="position:absolute;left:8px;top:2px;width:40px;height:26px;border-radius:40px 40px 6px 6px;background:var(--champagne);transform:rotate(-28deg);box-shadow:0 3px 6px rgba(24,12,4,.4)"></div>
        <div style="position:absolute;right:8px;top:2px;width:40px;height:26px;border-radius:40px 40px 6px 6px;background:var(--champagne);transform:rotate(28deg);box-shadow:0 3px 6px rgba(24,12,4,.4)"></div>
        <div class="ham" style="position:absolute;left:57px;top:0;width:6px;height:22px;border-radius:3px;background:#B98B4E;transform-origin:3px 22px"></div>
        <div style="position:absolute;left:10px;top:20px;width:100px;height:100px;border-radius:50%;background:var(--champagne);box-shadow:0 10px 22px rgba(20,10,3,.55), inset 0 -3px 6px rgba(90,55,20,.45)">
          <div style="position:absolute;left:8px;top:8px;width:84px;height:84px;border-radius:50%;background:radial-gradient(circle at 60% 35%,#FBF4E8,#EDE1CC 70%,#D8C6A8);box-shadow:inset 0 3px 8px rgba(60,35,12,.35)">
            ${[...Array(12)].map((_, i) => `<div style="position:absolute;left:41px;top:5px;width:2px;height:${i % 3 ? 5 : 9}px;background:#3A2A1C;transform-origin:1px 37px;transform:rotate(${i * 30}deg)"></div>`).join("")}
            <div style="position:absolute;left:40px;top:20px;width:4px;height:23px;border-radius:2px;background:#2A1D13;transform-origin:2px 22px"></div>
            <div style="position:absolute;left:41px;top:40px;width:20px;height:4px;border-radius:2px;background:#2A1D13"></div>
            <div style="position:absolute;left:41.5px;top:14px;width:1.5px;height:30px;background:#8C6A48;transform-origin:.75px 28px;transform:rotate(200deg)"></div>
            <div style="position:absolute;left:38px;top:38px;width:8px;height:8px;border-radius:50%;background:#2A1D13"></div>
          </div></div>
        <div style="position:absolute;left:22px;top:114px;width:12px;height:14px;border-radius:2px;background:#9E7440;transform:rotate(24deg)"></div>
        <div style="position:absolute;right:22px;top:114px;width:12px;height:14px;border-radius:2px;background:#9E7440;transform:rotate(-24deg)"></div>
      </div>
      <div class="rg" style="position:absolute;left:30px;top:36px;width:130px;height:60px"></div>
      <div style="position:absolute;left:190px;top:42px;display:flex;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted);white-space:nowrap">ALARM <span style="opacity:.5">·</span> STUDIO</div>
      <div style="position:absolute;left:188px;top:84px;font:400 74px/1 var(--serif);color:var(--ivory);white-space:nowrap;letter-spacing:-.01em">${P.title}</div>
      <div style="position:absolute;right:40px;top:40px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted)">NOW</div>
      <div style="position:absolute;right:40px;top:80px;display:flex;align-items:baseline;gap:10px;white-space:nowrap">
        <span style="font:400 92px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em">${P.time}</span>
        <span style="font:500 24px var(--mono);letter-spacing:.16em;color:var(--tan)">${P.ampm}</span></div>
      <div style="position:absolute;left:190px;right:40px;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(244,235,221,.0))"></div>`;
    // ring lines around the bells
    const rg = card.querySelector(".rg");
    const rings = [-1, 1].map(sd => [0, 1].map(j => { const a = el("div", "abs", rg);
      a.style.cssText = `left:${sd < 0 ? 4 - j * 10 : 104 + j * 10}px;top:${10 - j * 6}px;width:${18 + j * 8}px;height:${30 + j * 12}px;border:2.5px solid rgba(227,192,138,.8);border-color:transparent;${sd < 0 ? "border-left-color" : "border-right-color"}:rgba(227,192,138,.85);border-radius:50%;`; return a; })).flat();
    // fingertip
    const tip = el("div", "abs", L.OV);
    tip.style.cssText = "left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;background:radial-gradient(circle at 50% 45%,rgba(255,248,236,.62),rgba(244,235,221,.38) 55%,rgba(244,235,221,.12) 70%,rgba(244,235,221,0) 72%);box-shadow:0 0 0 2px rgba(255,248,236,.55), 0 0 26px rgba(255,240,220,.35);";
    return { root, tray, card, clk: card.querySelector(".clk"), ham: card.querySelector(".ham"), rings, tip, tc: tray.querySelector(".tc"), tt: tray.querySelector(".tt") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.08;
    vis(s.root, live); vis(s.tip, live);
    if (!live) return;
    // drop in (spring, with a slight tilt that settles)
    const sp = spring(lt, 0.55, 17);
    const y0 = (1 - sp) * -120, rot0 = (1 - sp) * -4;
    // ring: card buzzes, clock rocks, hammer chatters
    const ringE = clamp((lt - 0.08) / 0.06) * (1 - clamp((lt - 0.46) / 0.08));
    const buzz = Math.sin(lt * 2 * Math.PI * 17) * ringE;
    // swipe: finger drags right, releases, card flicks off with a spring
    const drag = ioCubic(clamp((lt - 0.5) / 0.28));
    const fling = lt > 0.78 ? oExpo(clamp((lt - 0.78) / 0.26)) : 0;
    const cx = drag * 360 + fling * 820;
    const cardA = clamp(lt / 0.06);
    fx(s.card, cardA, 0, `translate(${(cx + buzz * 3).toFixed(1)}px, ${y0.toFixed(1)}px) rotate(${(rot0 + buzz * 0.5 + fling * 6).toFixed(2)}deg)`);
    s.clk.style.transform = `rotate(${(buzz * 9).toFixed(2)}deg)`;
    s.ham.style.transform = `rotate(${(Math.sin(lt * 2 * Math.PI * 23) * 32 * ringE).toFixed(1)}deg)`;
    s.rings.forEach((r, i) => { const ph = (lt * 5 + (i % 2) * 0.5) % 1; fx(r, ringE * (1 - ph) * 0.9, 0, `scale(${(0.8 + ph * 0.5).toFixed(3)})`); });
    // tray: hidden under the card until the drag, then the snooze confirm pulses and the whole thing folds away
    const trayA = clamp((lt - 0.48) / 0.06);
    const conf = lt > 0.82 ? spring(lt - 0.82, 0.45, 18) : 0;
    const gone = ioCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.tray, trayA * (1 - gone), 0, `translateY(${(y0 + gone * 40).toFixed(1)}px) scale(${(1 - gone * 0.06).toFixed(4)})`);
    s.tc.style.transform = `translateX(${(conf * (450 - 44 - 170)).toFixed(1)}px) scale(${(1 + 0.08 * Math.sin(Math.PI * clamp((lt - 0.82) / 0.2))).toFixed(4)})`;
    s.tc.style.transformOrigin = "0 50%";
    // fingertip: lands on the card, presses, drags, lifts
    const tIn = clamp((lt - 0.4) / 0.1), tOut = clamp((lt - 0.78) / 0.08);
    const tx = 90 + 340 + drag * 360 + tOut * 60, ty = 1296 + 112 - tOut * 30;
    const press = 1 - 0.12 * clamp((lt - 0.46) / 0.06) * (1 - tOut);
    fx(s.tip, oCubic(tIn) * (1 - tOut) * 0.95, 0, `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${((1.25 - 0.25 * oCubic(tIn)) * press).toFixed(4)})`);
  },
});
