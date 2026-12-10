// Champagne: a claret bottle pops its cork, a crystal coupe springs up on the floor, fills with gold, and a fizz of bubbles streams up the side column.
FX.def("pk_champagne", {
  name: "Champagne", cat: "decor",
  desc: "A claret-and-gold bottle neck leans into frame and pops its cork with a fine spray, a crystal coupe springs up on the floor, fills with champagne gold under a cream mousse, and a stream of bubbles rises up the side column to a 'Cuvée Blush' label.",
  use: "Celebrations, wins, launches, milestones and 'cheers to that' moments.",
  needs: [],
  params: { title: "Cuvée <i>Blush</i>", sub: "BRUT · MMXXVI" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -20, -0.6], ["pv-pop", 0.1, -10, -0.5], ["pv-shimmer", 0.14, -18, -0.5], ["pv-glass", 0.32, -16, -0.6], ["bubble", 0.42, -22, -0.6], ["pv-tick2", 0.5, -24, -0.4], ["pv-reverse", 1.0, -22, -0.4]],
  setup(L) {
    const P = this.params;
    // bottle neck (local x runs along the neck, mouth at x = 270)
    const bottle = el("div", "abs", L.OV);
    bottle.style.cssText = "left:-40px;top:1440px;width:300px;height:200px;margin-top:-100px;transform-origin:0 100px;";
    bottle.innerHTML = `<svg width="300" height="200" viewBox="0 0 300 200" style="overflow:visible;filter:drop-shadow(0 18px 26px rgba(110,26,49,.35))">
      <defs>
        <linearGradient id="pkChB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9C2F4C"/><stop offset=".35" stop-color="#6E1A31"/><stop offset=".8" stop-color="#3E0C1C"/><stop offset="1" stop-color="#5A132A"/></linearGradient>
        <linearGradient id="pkChF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3DCA6"/><stop offset=".3" stop-color="#C99A55"/><stop offset=".62" stop-color="#8A5D28"/><stop offset="1" stop-color="#D9B272"/></linearGradient>
      </defs>
      <path d="M-120 10 L40 10 C 90 10, 110 66, 150 68 L262 68 L262 132 L150 132 C 110 134, 90 190, 40 190 L-120 190 Z" fill="url(#pkChB)"/>
      <path d="M150 64 L268 64 L268 136 L150 136 C 140 136, 132 120, 128 100 C 132 80, 140 64, 150 64 Z" fill="url(#pkChF)"/>
      <path d="M180 64 L180 136 M196 64 L196 136" stroke="rgba(90,50,20,.35)" stroke-width="2"/>
      <rect x="262" y="60" width="14" height="80" rx="4" fill="url(#pkChF)"/>
      <path d="M-110 30 L36 30 C 70 30, 96 70, 130 78" fill="none" stroke="rgba(255,247,240,.35)" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="-20" cy="100" rx="70" ry="44" fill="#FFF7F0"/><ellipse cx="-20" cy="100" rx="62" ry="37" fill="none" stroke="#B8894A" stroke-width="2"/>
      <text x="-20" y="108" text-anchor="middle" font-family="Serif" font-style="italic" font-size="26" fill="#6E1A31">Blush</text>
    </svg>`;
    const cork = el("div", "abs", L.OV);
    cork.style.cssText = "left:0;top:0;width:56px;height:64px;margin:-32px 0 0 -28px;transform-origin:28px 32px;";
    cork.innerHTML = `<svg width="56" height="64" viewBox="0 0 56 64"><defs><linearGradient id="pkChC" x1="0" x2="1"><stop offset="0" stop-color="#A97E4E"/><stop offset=".5" stop-color="#E0BE8C"/><stop offset="1" stop-color="#9A6E40"/></linearGradient></defs>
      <path d="M6 22 C 6 4, 50 4, 50 22 L 50 26 L 40 30 L 40 60 L 16 60 L 16 30 L 6 26 Z" fill="url(#pkChC)"/>
      <path d="M8 18 C 12 8, 44 8, 48 18" fill="none" stroke="#8E2440" stroke-width="5"/><circle cx="28" cy="12" r="4" fill="#B8894A"/></svg>`;
    // crystal coupe
    const coupe = el("div", "abs", L.OV);
    coupe.style.cssText = "left:58px;top:1236px;width:240px;height:304px;transform-origin:120px 290px;";
    coupe.innerHTML = `<svg width="240" height="304" viewBox="0 0 240 304" style="overflow:visible">
      <defs>
        <clipPath id="pkChBowl"><path d="M12 24 C 30 96, 210 96, 228 24 Z"/></clipPath>
        <linearGradient id="pkChL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6DFA4"/><stop offset=".5" stop-color="#E2B866"/><stop offset="1" stop-color="#C08A3E"/></linearGradient>
        <linearGradient id="pkChG" x1="0" x2="1"><stop offset="0" stop-color="rgba(255,255,255,.55)"/><stop offset=".25" stop-color="rgba(255,255,255,.08)"/><stop offset=".75" stop-color="rgba(255,255,255,.06)"/><stop offset="1" stop-color="rgba(255,255,255,.45)"/></linearGradient>
        <radialGradient id="pkChS" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="rgba(110,26,49,.32)"/><stop offset="1" stop-color="rgba(110,26,49,0)"/></radialGradient>
      </defs>
      <ellipse cx="120" cy="292" rx="120" ry="20" fill="url(#pkChS)"/>
      <path d="M12 24 C 30 96, 210 96, 228 24 Z" fill="url(#pkChG)" stroke="rgba(255,250,244,.85)" stroke-width="2.5"/>
      <g clip-path="url(#pkChBowl)"><rect class="liq" x="0" y="90" width="240" height="90" fill="url(#pkChL)"/>
        <ellipse class="foam" cx="120" cy="90" rx="120" ry="7" fill="#FFF7EA"/></g>
      <ellipse cx="120" cy="24" rx="108" ry="12" fill="none" stroke="rgba(255,252,246,.95)" stroke-width="2.5"/>
      <path d="M26 32 C 40 70, 70 82, 96 84" fill="none" stroke="rgba(255,255,255,.75)" stroke-width="4" stroke-linecap="round"/>
      <path d="M112 86 C 116 120, 114 230, 108 272 L 132 272 C 126 230, 124 120, 128 86 Z" fill="rgba(255,250,244,.55)" stroke="rgba(255,252,246,.9)" stroke-width="1.5"/>
      <path d="M118 100 L 116 262" stroke="rgba(255,255,255,.9)" stroke-width="2"/>
      <ellipse cx="120" cy="276" rx="74" ry="12" fill="rgba(255,250,244,.55)" stroke="rgba(255,252,246,.95)" stroke-width="2"/>
      <path d="M58 279 C 90 286, 150 286, 182 279" fill="none" stroke="rgba(110,26,49,.25)" stroke-width="2"/>
    </svg>`;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:430px;white-space:nowrap;";
    lab.innerHTML = `<div style="font:400 64px/1 var(--serif);color:var(--ink);letter-spacing:-.01em">${P.title.replace("<i>", '<i style="color:var(--wine)">')}</div>
      <div style="margin-top:14px;font:500 21px var(--mono);letter-spacing:.24em;color:var(--wine)"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ember);margin-right:12px;vertical-align:3px"></span>${P.sub}</div>
      <div style="margin-top:16px;width:170px;height:2px;background:linear-gradient(90deg,#E2C18A,rgba(184,137,74,0))"></div>`;
    // bubbles + spray (deterministic)
    const r = rng(4242);
    const bubbles = Array.from({ length: 90 }, () => ({ b: 0.3 + r() * 0.62, x: 120 + (r() - 0.5) * 150, sp: 520 + r() * 600, rad: 2.5 + Math.pow(r(), 2) * 9, ph: r() * 6.28, wob: 6 + r() * 16 }));
    const spray = Array.from({ length: 40 }, () => ({ a: -Math.PI / 2 + 0.42 + (r() - 0.5) * 0.9, v: 500 + r() * 900, rad: 1.5 + r() * 4, life: 0.25 + r() * 0.3 }));
    const q = (c) => coupe.querySelector(c);
    return { bottle, cork, coupe, lab, liq: q(".liq"), foam: q(".foam"), bubbles, spray };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic), g = L.cf;
    // bottle leans in from the lower-left corner, pops, then leaves
    const bin = spring(lt, 0.7, 16), bout = ioCubic(clamp((lt - 0.2) / 0.26));
    const ang = -62 + (1 - bin) * 25 + bout * 18;
    const recoil = lt > 0.1 ? Math.exp(-(lt - 0.1) * 18) * Math.sin((lt - 0.1) * 40) * 3 : 0;
    fx(s.bottle, clamp(lt / 0.06) * (1 - bout), bout * 3,
      `translate(${(-(1 - bin) * 120 - bout * 200).toFixed(1)}px,${((1 - bin) * 160 + bout * 240).toFixed(1)}px) rotate(${(ang + recoil).toFixed(2)}deg)`);
    const rad = ang * Math.PI / 180, mx = -40 + Math.cos(rad) * 276, my = 1440 + Math.sin(rad) * 276;
    // cork flight
    const ct = lt - 0.1;
    if (ct < 0) { fx(s.cork, clamp(lt / 0.06), 0, `translate(${mx.toFixed(1)}px,${my.toFixed(1)}px) rotate(${(ang + 90).toFixed(1)}deg) scale(1.3)`); }
    else {
      const vx = 380, vy = -2600, gr = 2400;
      const cx = mx + vx * ct, cy = my + vy * ct + 0.5 * gr * ct * ct;
      fx(s.cork, 1 - clamp((ct - 0.32) / 0.1), Math.min(6, ct * 30), `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) rotate(${(ang + 90 + ct * 1500).toFixed(1)}deg) scale(1.3) scaleY(${(1 + Math.min(0.5, 1.4 * (1 - ct * 3))).toFixed(3)})`);
    }
    // spray burst from the mouth
    if (ct > 0 && ct < 0.6) {
      g.save();
      for (const p of s.spray) { const tt = ct; if (tt > p.life) continue;
        const a = 1 - tt / p.life;
        const x = mx + Math.cos(p.a) * p.v * tt, y = my + Math.sin(p.a) * p.v * tt + 900 * tt * tt;
        g.globalAlpha = a * 0.9; g.fillStyle = "#FFF4DC";
        g.beginPath(); g.arc(x, y, p.rad * (0.6 + a * 0.6), 0, 6.283); g.fill();
        g.globalAlpha = a * 0.6; g.strokeStyle = "#C99A55"; g.lineWidth = 1; g.stroke(); }
      g.restore();
    }
    // coupe springs up on the floor
    const cp = spring(lt - 0.28, 0.6, 15);
    fx(s.coupe, clamp((lt - 0.28) / 0.08) * (1 - ex), (1 - clamp(cp * 1.4)) * 5 + ex * 4,
      `translateY(${((1 - cp) * 90 + ex * 60).toFixed(1)}px) scale(${(0.7 + 0.3 * cp).toFixed(4)})`);
    // pour level + mousse
    const lv = oCubic(clamp((lt - 0.3) / 0.45));
    const ly = lerp(92, 34, lv);
    s.liq.setAttribute("y", ly.toFixed(1));
    s.foam.setAttribute("cy", ly.toFixed(1));
    s.foam.setAttribute("ry", (5 + 4 * Math.sin(clamp((lt - 0.3) / 0.6) * Math.PI)).toFixed(2));
    // bubbles stream up the column
    const base = 1236 + 30 + (1 - cp) * 90;
    g.save();
    for (const b of s.bubbles) {
      const tt = lt - b.b; if (tt <= 0) continue;
      const y = base - (b.sp * tt + 500 * tt * tt);
      if (y < 380) continue;
      const fade = clamp((y - 380) / 260) * clamp(tt / 0.06) * (1 - ex);
      if (fade <= 0) continue;
      const x = 58 + b.x + Math.sin(b.ph + tt * 9) * b.wob * clamp(tt * 4);
      const rr = b.rad * (0.7 + clamp(tt * 2) * 0.5);
      g.globalAlpha = fade;
      g.fillStyle = "rgba(255,240,205,.32)"; g.beginPath(); g.arc(x, y, rr, 0, 6.283); g.fill();
      g.strokeStyle = "rgba(201,154,85,.95)"; g.lineWidth = 1.4; g.stroke();
      g.fillStyle = "rgba(255,255,250,.95)"; g.beginPath(); g.arc(x - rr * 0.35, y - rr * 0.35, Math.max(0.8, rr * 0.28), 0, 6.283); g.fill();
    }
    g.restore();
    // label
    const lp = oExpo(clamp((lt - 0.34) / 0.4));
    fx(s.lab, lp * (1 - ex), (1 - lp) * 4, `translateY(${((1 - lp) * 26 - ex * 20).toFixed(1)}px)`);
  },
});
