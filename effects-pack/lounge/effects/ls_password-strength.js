// Password Strength: a walnut-glass sign-up sheet rises; a passphrase types itself (each character flips to a dot),
// a four-segment meter climbs Weak -> Fair -> Good -> Strong (the last in lamp amber) and the checklist ticks off.
FX.def("ls_password-strength", {
  name: "Password Strength", cat: "ui",
  desc: "A walnut-glass sign-up sheet rises; a passphrase types itself with every character flipping to a dot, a four-segment meter climbs from Weak to Strong (the last segment glowing lamp amber) and a short checklist ticks off before the sheet slips away.",
  use: "Security and privacy tips, 'make it stronger' advice, levelling up a habit or skill, or any build-up that ends in a satisfying 'Strong'.",
  needs: [],
  params: { phrase: "velvet-sofa-lamp-light", title: "Make it <i>unforgettable.</i>",
    checks: ["12+ characters", "Words, not a word", "Not ‘password123’"] },
  pre: 0.0, post: 0.06,
  sfx: [["pv-pop", 0.02, -18, 0], ["pv-typing", 0.16, -20, 0], ["pv-tick", 0.3, -22, -0.2], ["pv-tick2", 0.48, -22, 0], ["pv-tick", 0.66, -22, 0.2],
    ["pv-chime", 0.84, -18, 0], ["pv-glow", 0.86, -24, 0], ["pv-whoosh", 1.24, -22, 0]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:120px;top:1034px;width:840px;height:466px;border-radius:36px;overflow:hidden;" +
      "background:linear-gradient(180deg, rgba(43,34,25,.78), rgba(22,16,12,.84));backdrop-filter:blur(26px) saturate(1.15);-webkit-backdrop-filter:blur(26px) saturate(1.15);" +
      "border:1px solid rgba(246,238,223,.13);box-shadow:0 34px 90px rgba(12,7,3,.6), 0 10px 26px rgba(12,7,3,.35), inset 0 1px 0 rgba(255,240,215,.14);";
    const segs = [0, 1, 2, 3].map((i) => `<div class="sg" style="position:absolute;left:${44 + i * 191}px;top:278px;width:179px;height:8px;border-radius:4px;background:rgba(246,238,223,.12);overflow:hidden">
        <div class="sf" style="position:absolute;inset:0;transform-origin:0 50%;transform:scaleX(0)"></div></div>`).join("");
    const checks = P.checks.map((c, i) => `<div class="ck" style="position:absolute;left:44px;top:${330 + i * 42}px;height:32px;display:flex;align-items:center;gap:14px;font:500 23px var(--sans);color:rgba(246,238,223,.5)">
        <svg width="26" height="26" viewBox="0 0 26 26" style="overflow:visible"><circle class="cc" cx="13" cy="13" r="11.5" fill="none" stroke="rgba(246,238,223,.35)" stroke-width="1.6"/>
          <path class="cp" d="M7.6 13.4l3.6 3.5 7.2-7.6" fill="none" stroke="#1D1611" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="18 18" stroke-dashoffset="18"/></svg>
        <span>${c}</span></div>`).join("");
    card.innerHTML = `
      <div style="position:absolute;left:44px;top:36px;font:500 15px var(--mono);letter-spacing:.3em;color:rgba(228,213,188,.7)">NEW PASSWORD · STEP 2 OF 3</div>
      <div style="position:absolute;left:44px;top:62px;font:400 52px/1.05 var(--serif);color:#F6EEDF;letter-spacing:-.01em">${P.title}</div>
      <div class="fld" style="position:absolute;left:44px;top:146px;width:752px;height:96px;border-radius:24px;background:rgba(14,10,7,.55);
        box-shadow:inset 0 2px 8px rgba(0,0,0,.4), 0 0 0 1px rgba(246,238,223,.14)">
        <div style="position:absolute;left:28px;top:12px;font:500 13px var(--mono);letter-spacing:.26em;color:rgba(228,213,188,.55)">PASSPHRASE</div>
        <div style="position:absolute;left:26px;top:36px;height:46px;display:flex;align-items:center;white-space:nowrap">
          <span class="dots" style="font:700 30px/1 var(--mono);letter-spacing:.06em;color:#E4D5BC"></span><span class="last" style="font:500 36px/1 var(--mono);color:#F6EEDF"></span>
          <span class="caret" style="display:inline-block;width:3px;height:38px;margin-left:4px;border-radius:2px;background:#F6EEDF"></span></div>
        <svg style="position:absolute;right:26px;top:33px" width="34" height="30" viewBox="0 0 34 30" fill="none" stroke="rgba(228,213,188,.7)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M2 15s5.5-10 15-10 15 10 15 10-5.5 10-15 10S2 15 2 15z"/><circle cx="17" cy="15" r="4.5"/><path d="M5 27 29 3"/></svg>
      </div>
      ${segs}
      <div class="lv" style="position:absolute;right:44px;top:246px;font:500 19px var(--mono);letter-spacing:.22em;text-transform:uppercase;color:rgba(246,238,223,.5)">—</div>
      <div style="position:absolute;left:44px;top:249px;font:500 15px var(--mono);letter-spacing:.26em;color:rgba(228,213,188,.55)">STRENGTH</div>
      ${checks}`;
    return { card, dots: card.querySelector(".dots"), last: card.querySelector(".last"), caret: card.querySelector(".caret"), lv: card.querySelector(".lv"),
      sf: [...card.querySelectorAll(".sf")], cks: [...card.querySelectorAll(".ck")].map((c) => ({ c, cc: c.querySelector(".cc"), cp: c.querySelector(".cp") })) };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params, ph = P.phrase;
    const inn = spring(lt, 0.62, 16), iv = clamp(lt / 0.08);
    const ex = ioCubic(clamp((lt - (d - 0.28)) / 0.25));
    fx(s.card, iv * (1 - ex), ex * 6, `translateY(${((1 - inn) * 120 + ex * 70).toFixed(1)}px) scale(${lerp(0.94, 1, inn).toFixed(4)})`);
    L.video({ filter: `brightness(${(1 - 0.14 * iv * (1 - ex)).toFixed(3)})` });
    // typing: 0.14 -> 0.8 (slight human rhythm)
    const T0 = 0.14, T1 = 0.8, N = ph.length;
    const u = clamp((lt - T0) / (T1 - T0));
    const n = Math.min(N, Math.floor(N * (u + 0.012 * Math.sin(u * 37))) + (u > 0 ? 1 : 0)) * (u > 0 ? 1 : 0);
    const tl = T0 + (T1 - T0) * clamp((n - 1) / N);                       // when the newest char arrived
    const showLast = n > 0 && lt - tl < 0.09 && n < N + 1;
    const nDots = showLast ? n - 1 : n;
    txt(s.dots, "•".repeat(Math.max(0, nDots)));
    txt(s.last, showLast ? ph[n - 1] : "");
    s.caret.style.opacity = (lt < T0 || lt > T1 + 0.05) ? (Math.floor(lt * 3.4) % 2 ? 0.15 : 1) : 1;
    // strength
    const th = [3, 8, 14, 20], lvl = th.filter((t) => n >= t).length;
    const names = ["—", "Weak", "Fair", "Good", "Strong"], cols = ["", "#9A7354", "#E3C48E", "#B4C29C", "#FF9A3C"];
    s.sf.forEach((f, i) => {
      const at = T0 + (T1 - T0) * (th[i] / N);
      const p = n >= th[i] ? oCubic(clamp((lt - at) / 0.1)) : 0;
      f.style.transform = `scaleX(${p.toFixed(3)})`;
      f.style.background = cols[Math.max(1, lvl)];
      f.style.boxShadow = lvl === 4 ? "0 0 14px rgba(255,154,60,.75)" : "none";
    });
    txt(s.lv, names[lvl]);
    s.lv.style.color = lvl === 4 ? "#FF9A3C" : lvl ? "#E4D5BC" : "rgba(246,238,223,.5)";
    // checklist
    const ckAt = [T0 + (T1 - T0) * (12 / N), T0 + (T1 - T0) * (12.5 / N) + 0.06, T1 + 0.06];
    s.cks.forEach((c, i) => {
      const p = oCubic(clamp((lt - ckAt[i]) / 0.12));
      c.cc.setAttribute("fill", p > 0 ? `rgba(180,194,156,${p.toFixed(3)})` : "none");
      c.cc.setAttribute("stroke", p > 0 ? "rgba(180,194,156,.9)" : "rgba(246,238,223,.35)");
      c.cp.setAttribute("stroke-dashoffset", (18 * (1 - p)).toFixed(2));
      c.c.style.color = p > 0.5 ? "#F6EEDF" : "rgba(246,238,223,.5)";
    });
  },
});
