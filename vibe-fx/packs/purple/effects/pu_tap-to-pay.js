// Tap to Pay: a glass contactless pay sheet springs up, the reader pulses, a saffron ring completes and a check lands: Done.
FX.def("pu_tap-to-pay", {
  name: "Tap to Pay", cat: "ui",
  desc: "A frosted contactless pay sheet springs up with a velvet card and the amount; the reader waves pulse, a saffron ring sweeps closed and a check draws in as the status flips to Done.",
  use: "Prices, purchases, 'link in bio / buy now' calls to action, and any 'that was easy' moment.",
  needs: [],
  params: { merchant: "Velvet Studio", amount: "€240.00", item: "Oversized tee · Ivory", last4: "0303" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-tick2", 0.3, -22], ["pv-tick", 0.42, -22], ["pv-riser", 0.44, -26], ["pv-chime", 0.8, -14], ["pv-pop", 0.82, -20], ["pv-whoosh", 0.98, -21]],
  setup(L) {
    const sh = el("div", "abs", L.OV);
    sh.style.cssText = "left:110px;top:1122px;width:860px;height:430px;border-radius:40px;" +
      "background:linear-gradient(180deg,rgba(33,26,72,.80),rgba(17,12,38,.88));border:1px solid rgba(245,241,250,.16);" +
      "backdrop-filter:blur(28px) saturate(1.25);-webkit-backdrop-filter:blur(28px) saturate(1.25);" +
      "box-shadow:0 44px 100px rgba(8,4,28,.62),0 12px 30px rgba(8,4,28,.4),inset 0 1px 0 rgba(255,255,255,.09);";
    sh.innerHTML = `
      <div style="position:absolute;left:50%;top:14px;width:72px;height:6px;margin-left:-36px;border-radius:3px;background:rgba(245,241,250,.22)"></div>
      <div class="card" style="position:absolute;left:40px;top:48px;width:238px;height:150px;border-radius:18px;overflow:hidden;
        background:radial-gradient(120% 90% at 18% 10%,#8C7BE0 0%,#5A4BB8 34%,#2A2160 78%,#1D1640 100%);
        box-shadow:0 18px 34px rgba(8,4,28,.55),inset 0 1px 0 rgba(255,255,255,.25)">
        <div style="position:absolute;inset:0;background:repeating-radial-gradient(circle at 120% 130%,rgba(245,241,250,.07) 0 1px,transparent 1px 9px)"></div>
        <div style="position:absolute;left:20px;top:52px;width:40px;height:30px;border-radius:6px;background:var(--champagne);box-shadow:inset 0 0 0 1px rgba(120,80,30,.35)"></div>
        <div style="position:absolute;left:20px;top:16px;font:700 17px var(--mono);letter-spacing:.3em;color:rgba(245,241,250,.9)">VELVET</div>
        <div style="position:absolute;left:20px;bottom:14px;font:500 17px var(--mono);letter-spacing:.16em;color:rgba(245,241,250,.85)">•••• 0303</div>
        <svg width="26" height="26" viewBox="0 0 24 24" style="position:absolute;right:16px;top:14px" fill="none" stroke="rgba(245,241,250,.85)" stroke-width="1.8" stroke-linecap="round">
          <path d="M8 8.5a5 5 0 0 1 0 7"/><path d="M11.5 6a8.5 8.5 0 0 1 0 12"/><path d="M15 3.5a12 12 0 0 1 0 17"/></svg>
        <div class="glint" style="position:absolute;top:-40%;left:-60%;width:40%;height:180%;transform:rotate(18deg);background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.28),rgba(255,255,255,0))"></div>
      </div>
      <div style="position:absolute;left:304px;top:62px;font:600 34px var(--sans);color:var(--ivory);letter-spacing:-.01em">Velvet Card</div>
      <div style="position:absolute;left:304px;top:112px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)">DEBIT · •••• 0303</div>
      <div style="position:absolute;left:304px;top:150px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--lilac)">VELVET STUDIO</div>
      <div style="position:absolute;left:40px;right:40px;top:236px;height:1px;background:rgba(245,241,250,.12)"></div>
      <div style="position:absolute;left:40px;top:264px;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)">Pay Velvet Studio</div>
      <div style="position:absolute;left:40px;top:300px;font:500 28px var(--sans);color:var(--bone)">Oversized tee · Ivory</div>
      <div class="amt serif" style="position:absolute;right:250px;top:254px;font-size:92px;line-height:1;color:var(--ivory);letter-spacing:-.02em;font-variant-numeric:tabular-nums">€240<span style="font-size:56px;color:var(--bone)">.00</span></div>
      <div class="rg" style="position:absolute;right:40px;top:46px;width:180px;height:180px">
        <svg width="180" height="180" viewBox="0 0 180 180" style="position:absolute;left:0;top:0;overflow:visible">
          <circle cx="90" cy="90" r="78" fill="none" stroke="rgba(245,241,250,.12)" stroke-width="6"/>
          <circle class="pr" cx="90" cy="90" r="78" fill="none" stroke="#FFB547" stroke-width="6" stroke-linecap="round" transform="rotate(-90 90 90)" stroke-dasharray="0 999"/>
          <circle class="fill" cx="90" cy="90" r="0" fill="#FFB547"/>
          <g class="cl" fill="none" stroke="#F5F1FA" stroke-width="5" stroke-linecap="round">
            <path class="a1" d="M78 72a26 26 0 0 1 0 36"/><path class="a2" d="M92 60a42 42 0 0 1 0 60"/><path class="a3" d="M106 48a58 58 0 0 1 0 84"/></g>
          <path class="ck" d="M60 92 L82 113 L122 70" fill="none" stroke="#0D0A1C" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0 200"/>
        </svg></div>
      <div class="st" style="position:absolute;right:40px;top:254px;width:180px;text-align:center;font:500 20px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--muted);line-height:1.5">Hold near<br>reader</div>`;
    const q = (c) => sh.querySelector(c);
    return { sh, card: q(".card"), glint: q(".glint"), pr: q(".pr"), fill: q(".fill"), cl: q(".cl"), a: [q(".a1"), q(".a2"), q(".a3")], ck: q(".ck"), st: q(".st"), rg: q(".rg") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.18, iCubic);
    const sp = spring(lt, 0.74, 14);
    const tDone = 0.8;
    const bump = lt > tDone ? Math.exp(-(lt - tDone) * 14) * Math.sin((lt - tDone) * 40) * 0.012 : 0;
    fx(s.sh, clamp(lt / 0.12) * (1 - ex), (1 - clamp(lt / 0.16)) * 8 + ex * 6,
      `translateY(${((1 - sp) * 170 + ex * 90).toFixed(1)}px) scale(${(0.95 + 0.05 * Math.min(sp, 1.02) + bump).toFixed(4)})`);
    // card tilts in, glint sweeps across
    const cs = spring(lt - 0.08, 0.6, 15);
    s.card.style.transform = `perspective(700px) rotateY(${((1 - cs) * -28).toFixed(2)}deg) translateX(${((1 - cs) * -30).toFixed(1)}px)`;
    const gp = ioCubic(clamp((lt - 0.2) / 0.5));
    s.glint.style.transform = `translateX(${(gp * 520).toFixed(1)}px) rotate(18deg)`;
    // contactless waves pulse in sequence until the payment completes
    const done = lt >= tDone;
    s.a.forEach((a, i) => {
      const ph = ((lt - 0.2) * 2.6 - i * 0.22);
      const v = lt < 0.2 ? 0.18 : 0.25 + 0.75 * Math.max(0, Math.sin(ph * Math.PI * 2 * 0.5)) ** 2;
      a.style.opacity = (done ? 0 : v * (1 - clamp((lt - 0.7) / 0.1))).toFixed(3);
    });
    // saffron ring sweeps closed
    const rp = ioCubic(clamp((lt - 0.4) / 0.4));
    const C = 2 * Math.PI * 78;
    s.pr.setAttribute("stroke-dasharray", `${(C * rp).toFixed(1)} ${C + 10}`);
    s.pr.style.opacity = rp > 0 ? 1 : 0;
    // check draws, fill blooms
    const cp = oCubic(clamp((lt - tDone) / 0.14));
    s.ck.setAttribute("stroke-dasharray", `${(100 * cp).toFixed(1)} 200`);
    const fp = oBack(clamp((lt - tDone) / 0.2), 2.2);
    s.fill.setAttribute("r", (66 * Math.max(0, fp)).toFixed(1));
    s.fill.setAttribute("fill", "#FFB547");
    s.fill.style.filter = "drop-shadow(0 0 18px rgba(255,181,71,.45))";
    s.rg.style.transform = `scale(${(1 + (done ? 0.06 * Math.sin(clamp((lt - tDone) / 0.2) * Math.PI) : 0)).toFixed(3)})`;
    s.st.innerHTML = done ? `<span style="color:var(--ivory)">Done</span>` : (lt > 0.4 ? "Paying…" : "Hold near<br>reader");
  },
});
