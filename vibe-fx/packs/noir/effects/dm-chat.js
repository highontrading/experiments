// DM Chat: a glass direct-message thread scrolls in under the speaker: two incoming bubbles, a typing indicator, a reply, a like.
FX.def("dm-chat", {
  name: "DM Chat", cat: "ui",
  desc: "A dark-glass DM thread rises over the floor: two messages land, a typing indicator bounces, an ivory reply sends and the thread scrolls up as an ember heart reacts.",
  use: "Social proof, quoting a follower question, or setting up a punchline as a conversation.",
  needs: [],
  params: { name: "Noa Laurent", msg1: "wait. who edited this?", msg2: "it looks so expensive", reply: "100% code. no app." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-pop", 0.1, -17, -0.3], ["pv-pop2", 0.25, -18, -0.3], ["pv-typing", 0.4, -24, 0.3], ["pv-send", 0.64, -15, 0.3], ["heart-pop", 0.86, -17, 0.2]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:96px;top:996px;width:852px;height:568px;overflow:hidden;background:rgba(14,14,16,.66);";
    const head = el("div", "abs", card);
    head.style.cssText = "left:0;top:0;width:852px;height:108px;display:flex;align-items:center;gap:20px;padding:0 32px;border-bottom:1px solid var(--hair)";
    head.innerHTML = `<div style="position:relative;width:60px;height:60px;border-radius:50%;background:linear-gradient(140deg,#3A3631,#17171A);border:1px solid var(--hair);display:flex;align-items:center;justify-content:center;font:600 26px var(--sans);color:var(--bone)">N
        <span style="position:absolute;right:-1px;bottom:-1px;width:16px;height:16px;border-radius:50%;background:var(--ivory);border:3px solid #141416"></span></div>
      <div style="flex:1"><div style="font:600 30px var(--sans);color:var(--ivory);letter-spacing:-.005em">${P.name}</div>
        <div style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted);margin-top:4px">ACTIVE NOW</div></div>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F2EDE3" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9.2"/><path d="M12 11v5.2M12 7.6v.2"/></svg>`;
    const body = el("div", "abs", card);
    body.style.cssText = "left:0;top:109px;width:852px;height:459px;overflow:hidden";
    const bub = (txtS, out) => { const w = el("div", "abs", body);
      w.style.cssText = `left:32px;width:788px;top:0;display:flex;justify-content:${out ? "flex-end" : "flex-start"}`;
      const b = el("div", "", w, txtS);
      b.style.cssText = `position:relative;padding:20px 30px;font:500 36px var(--sans);letter-spacing:-.005em;line-height:1.15;border-radius:34px;white-space:nowrap;` +
        (out ? "background:var(--ivory);color:var(--ink);border-bottom-right-radius:10px;transform-origin:100% 100%;box-shadow:0 14px 34px rgba(0,0,0,.35)"
             : "background:rgba(242,237,227,.09);color:var(--ivory);border:1px solid var(--hair);border-bottom-left-radius:10px;transform-origin:0 100%");
      return { w, b }; };
    const m1 = bub(P.msg1, false), m2 = bub(P.msg2, false), m3 = bub(P.reply, true);
    // typing indicator in the reply slot
    const typ = el("div", "abs", body);
    typ.style.cssText = "right:32px;top:0;width:124px;height:78px;border-radius:34px;border-bottom-right-radius:10px;background:rgba(242,237,227,.14);border:1px solid var(--hair);display:flex;align-items:center;justify-content:center;gap:12px;transform-origin:100% 100%";
    const dots = [0, 1, 2].map(() => { const d = el("span", "", typ); d.style.cssText = "width:13px;height:13px;border-radius:50%;background:var(--ivory)"; return d; });
    // heart reaction chip on the reply
    const heart = el("div", "abs", m3.b);
    heart.style.cssText = "left:-22px;bottom:-24px;width:52px;height:52px;border-radius:50%;background:#1A1A1D;border:1px solid var(--hair);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(0,0,0,.45)";
    heart.innerHTML = `<svg width="28" height="26" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="#FF5A1F"/></svg>`;
    const seen = el("div", "abs", body);
    seen.style.cssText = "right:36px;top:0;font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)";
    seen.textContent = "SEEN · JUST NOW";
    return { card, body, m1, m2, m3, typ, dots, heart, seen };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // card entrance / exit
    const ci = k.inn(0.32, oExpo), co = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(ci * 1.6), 1 - co), co * 8,
      `translateY(${((1 - ci) * 140 + co * 60).toFixed(1)}px) scale(${(0.95 + 0.05 * ci - 0.04 * co).toFixed(4)})`);
    // message springs
    const sp = (t0) => clamp(spring(lt - t0, 0.62, 17), 0, 1.2);
    const a1 = sp(0.1), a2 = sp(0.25), aT = sp(0.4), a3 = sp(0.64), aS = sp(0.8);
    const morph = clamp((lt - 0.62) / 0.06);
    // slot heights (px): the card grows upward from a fixed bottom edge as messages arrive
    const H1 = 102, H2 = 102, H3 = 112, HS = 46, BOT = 1552;
    const g = (a) => clamp(a, 0, 1.06);
    const slot3 = lerp(96, H3, morph) * g(aT);
    const C = 26 + H1 * g(a1) + H2 * g(a2) + slot3 + HS * g(aS);
    const cardH = 109 + C;
    s.card.style.top = (BOT - cardH).toFixed(1) + "px"; s.card.style.height = cardH.toFixed(1) + "px";
    s.body.style.height = C.toFixed(1) + "px";
    const B = C - 12;
    const yS = B - HS * g(aS);
    const y3 = yS - slot3;
    const y2 = y3 - H2 * g(a2);
    const y1 = y2 - H1 * g(a1);
    const place = (m, y, a, dir) => {
      vis(m.w, a > 0.001, "flex");
      m.w.style.top = y.toFixed(1) + "px";
      m.b.style.transform = `translateY(${((1 - clamp(a)) * 30).toFixed(1)}px) scale(${(0.6 + 0.4 * a).toFixed(4)})`;
      m.b.style.opacity = clamp(a * 2.2).toFixed(3);
    };
    place(s.m1, y1, a1); place(s.m2, y2, a2); place(s.m3, y3 + 4, a3);
    // typing bubble: in at 0.40, collapses as the reply lands
    const tOn = aT > 0.001 && morph < 1;
    vis(s.typ, tOn, "flex");
    if (tOn) {
      s.typ.style.top = (y3 + 8).toFixed(1) + "px";
      const tsc = (0.5 + 0.5 * aT) * (1 - 0.5 * morph);
      s.typ.style.transform = `scale(${tsc.toFixed(4)})`;
      s.typ.style.opacity = (clamp(aT * 2) * (1 - morph)).toFixed(3);
      s.dots.forEach((d, i) => { const ph = Math.max(0, Math.sin((lt - 0.4) * 2 * Math.PI * 2.6 - i * 0.9));
        d.style.transform = `translateY(${(-9 * ph).toFixed(2)}px)`; d.style.opacity = (0.45 + 0.55 * ph).toFixed(3); });
    }
    // heart reaction pops onto the reply
    const h = spring(lt - 0.86, 0.45, 20);
    vis(s.heart, lt > 0.86, "flex");
    s.heart.style.transform = `scale(${Math.max(0, h).toFixed(4)}) rotate(${((1 - h) * -25).toFixed(2)}deg)`;
    // seen receipt
    vis(s.seen, aS > 0.001);
    s.seen.style.top = (yS + 10).toFixed(1) + "px";
    s.seen.style.opacity = clamp(aS).toFixed(3);
  },
});
