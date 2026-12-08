// Slot Machine: a lacquered three-reel slot window rises over his legs, the ivory drums spin with motion blur and land
// one by one with a mechanical bounce on a row of serif sevens; a champagne payline lights and the payout counts up.
FX.def("rd_slot-machine", {
  name: "Slot Machine", cat: "data",
  desc: "A lacquered three-reel slot window rises in, ivory drums spin with motion blur and click to a stop one by one on three serif sevens, then a champagne payline lights and the payout counts up.",
  use: "Wins, lucky breaks, giveaways and 'jackpot' moments: any number or result that should feel like it just paid out.",
  needs: [],
  params: { win: "7", payout: 7777, label: "Rouge Noir · Nº 03" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-typing", 0.06, -24], ["pv-click", 0.42, -13, -0.4], ["pv-click", 0.56, -13, 0], ["pv-click", 0.71, -12, 0.4],
    ["pv-chime", 0.74, -15], ["pv-shimmer", 0.78, -20], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const X = 120, Y = 1118, WD = 840, HT = 440;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += `left:${X}px;top:${Y}px;width:${WD}px;height:${HT}px;border-radius:30px;transform-origin:50% 100%;`;
    const head = el("div", "abs", card);
    head.style.cssText = "left:40px;right:40px;top:28px;display:flex;justify-content:space-between;align-items:center;font:500 21px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--muted);white-space:nowrap;";
    head.innerHTML = `<span style="color:var(--ivory)">${P.label}</span><span>3 reels · 1 line</span>`;
    const CW = 228, CH = 190, WH = 282, GX = 40, top = 78;
    const sym = (c) => {
      if (c === "7") return `<span style="font:italic 400 190px/1 var(--serif);color:var(--ink);letter-spacing:-.02em">${P.win}</span>`;
      if (c === "D") return `<svg width="96" height="120" viewBox="0 0 48 60"><path d="M24 2 L46 30 L24 58 L2 30 Z" fill="#6E101B"/><path d="M24 2 L46 30 L24 30 Z" fill="#9E1C2A"/><path d="M2 30 L24 30 L24 58 Z" fill="#2A060B"/></svg>`;
      if (c === "S") return `<svg width="112" height="112" viewBox="0 0 50 50"><path d="M25 3 L30.4 19 L47 19 L33.6 29 L38.8 46 L25 35.6 L11.2 46 L16.4 29 L3 19 L19.6 19 Z" fill="#0B0708"/></svg>`;
      if (c === "B") return `<span style="font:700 40px var(--mono);letter-spacing:.2em;color:var(--ivory);background:var(--ink);padding:16px 22px 16px 30px;border-radius:10px">BAR</span>`;
      return `<svg width="120" height="96" viewBox="0 0 60 48"><path d="M4 40 L8 12 L20 26 L30 6 L40 26 L52 12 L56 40 Z" fill="#6E101B"/><rect x="4" y="40" width="52" height="6" rx="1.5" fill="#2A060B"/></svg>`;
    };
    const reels = [0, 1, 2].map(i => {
      const win = el("div", "abs", card);
      win.style.cssText = `left:${GX + i * (CW + 24)}px;top:${top}px;width:${CW}px;height:${WH}px;border-radius:16px;overflow:hidden;background:#EFE9DE;box-shadow:inset 0 0 0 1px rgba(11,7,8,.25), 0 14px 30px rgba(20,0,4,.45);`;
      const strip = el("div", "abs", win);
      strip.style.cssText = `left:0;top:0;width:${CW}px;`;
      const r = rng(77 + i * 31), N = 24, F = 19 + i % 2, pool = ["D", "S", "B", "C", "D", "S", "C"];
      for (let n = 0; n < N; n++) {
        const c = n === F ? "7" : (n === F - 1 || n === F + 1) ? pool[(i * 2 + n) % pool.length] : pool[Math.floor(r() * pool.length)];
        const cell = el("div", "", strip, sym(c));
        cell.style.cssText = `height:${CH}px;display:flex;align-items:center;justify-content:center;`;
      }
      // drum shading: the cylinder darkens towards its top and bottom edges
      const shade = el("div", "abs", win);
      shade.style.cssText = "inset:0;background:linear-gradient(180deg, rgba(42,6,11,.78) 0%, rgba(42,6,11,.18) 22%, rgba(255,255,255,0) 40%, rgba(255,255,255,.0) 60%, rgba(42,6,11,.18) 78%, rgba(42,6,11,.78) 100%);";
      const gloss = el("div", "abs", win);
      gloss.style.cssText = "left:0;right:0;top:34%;height:10%;background:linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.22), rgba(255,255,255,0));";
      return { win, strip, F };
    });
    // payline: champagne hairline with notches at each end
    const pay = el("div", "abs", card);
    pay.style.cssText = `left:22px;right:22px;top:${top + WH / 2 - 1.5}px;height:3px;background:var(--champagne);transform-origin:0 50%;box-shadow:0 0 18px rgba(230,207,159,.55);`;
    const nl = el("div", "abs", card), nr = el("div", "abs", card);
    [nl, nr].forEach((n, j) => { n.style.cssText = `top:${top + WH / 2 - 11}px;${j ? "right:8px" : "left:8px"};width:0;height:0;border-top:11px solid transparent;border-bottom:11px solid transparent;${j ? "border-right" : "border-left"}:14px solid var(--champagne);`; });
    const foot = el("div", "abs", card);
    foot.style.cssText = `left:40px;right:40px;top:${top + WH + 22}px;display:flex;justify-content:space-between;align-items:baseline;white-space:nowrap;`;
    foot.innerHTML = `<span style="font:500 21px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--muted)">Payout</span><span style="font:400 54px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em"><i style="color:var(--muted)">×</i> <span class="n">0</span></span>`;
    const num = foot.querySelector(".n");
    return { card, reels, pay, nl, nr, num, CH, WH, foot };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    // card: rises on a calm spring, leaves by sinking with blur
    const a = spring(lt, 0.78, 16), ex = k.out(0.2, iCubic);
    const y = (1 - a) * 160 + ex * 140;
    fx(s.card, clamp(lt / 0.1) * (1 - ex), ex * 10, `translateY(${y.toFixed(1)}px) scale(${(0.96 + 0.04 * a - 0.04 * ex).toFixed(4)})`);
    const lands = [0.42, 0.56, 0.71], D = 15;
    s.reels.forEach((R, i) => {
      const T = lands[i], u = clamp(lt / T);
      // decelerating drum (quartic), then a short mechanical bounce as the detent catches
      let pos = R.F - D * (1 - oQuart(u)) * (1 + i * 0.12);
      const vel = D * (1 + i * 0.12) * 4 * Math.pow(1 - u, 3) / T;   // cells per second
      if (lt > T) { const b = lt - T; pos += -0.12 * Math.exp(-b * 18) * Math.sin(b * 38); }
      const ty = -(pos * s.CH) + s.WH / 2 - s.CH / 2;
      const bl = Math.min(9, vel * 0.32);
      s.reels[i].strip.style.transform = `translateY(${ty.toFixed(1)}px) scaleY(${(1 + Math.min(0.08, vel * 0.003)).toFixed(4)})`;
      s.reels[i].strip.style.filter = bl > 0.3 ? `blur(${bl.toFixed(2)}px)` : "none";
    });
    // win: payline sweeps across and pulses, the payout counts up
    const w = clamp((lt - 0.72) / 0.22);
    s.pay.style.transform = `scaleX(${oExpo(w).toFixed(4)})`;
    s.pay.style.opacity = (w > 0 ? 0.7 + 0.3 * Math.cos((lt - 0.72) * 18) * Math.exp(-(lt - 0.72) * 3) : 0).toFixed(3);
    const na = oExpo(clamp((lt - 0.8) / 0.12));
    s.nl.style.opacity = s.nr.style.opacity = na.toFixed(3);
    s.nl.style.transform = `translateX(${((1 - na) * -16).toFixed(1)}px)`; s.nr.style.transform = `translateX(${((1 - na) * 16).toFixed(1)}px)`;
    const c = oCubic(clamp((lt - 0.74) / 0.3));
    txt(s.num, fmt(Math.round(P.payout * c)));
    s.num.style.color = c > 0.99 ? "var(--champagne)" : "var(--ivory)";
    L.cam({ s: 1 + 0.02 * ioSine(k.p) });
  },
});
