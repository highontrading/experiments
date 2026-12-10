// Nutrition Label: an FDA-style "Style Facts" panel in cream and bordeaux ink slides in beside him, its rules draw on,
// the daily values count up row by row and the over-the-limit "Main character" line lands in ember.
FX.def("pk_nutrition-label", {
  name: "Nutrition Label", cat: "data",
  desc: "A crisp FDA-style 'Style Facts' panel in cream and bordeaux ink slides in beside him, its heavy rules draw on, the percent daily values count up row by row and the over-the-limit 'Main character' line lands in ember.",
  use: "Breakdowns, 'what's in this look', ingredient or recipe-style lists, and tongue-in-cheek stats about a person or product.",
  needs: [],
  params: { title: "Style Facts", serving: "1 fit (head to toe)", kcal: 100 },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -17, -0.5], ["paper", 0.04, -20, -0.5], ["pv-tick", 0.3, -23, -0.4], ["pv-tick2", 0.4, -23, -0.4], ["pv-tick", 0.5, -23, -0.4], ["pv-pop", 0.62, -17, -0.4], ["pv-whoosh", 1.0, -22, -0.5]],
  setup(L) {
    const P = this.params;
    const ROWS = [["Drip", "", 98], ["Aura", "", 84], ["Main character", "energy", 140], ["Effort", "(visible)", 3]];
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:72px;top:1030px;width:392px;padding:14px 18px 14px;background:linear-gradient(180deg,#FFFBF6,#FBF1EA);border:3px solid var(--ink);border-radius:4px;color:var(--ink);box-shadow:0 30px 70px rgba(110,26,49,.26),0 8px 20px rgba(110,26,49,.16);transform-origin:0 100%;";
    const rule = (h, cls = "") => `<div class="ru ${cls}" style="height:${h}px;background:var(--ink);transform-origin:0 50%"></div>`;
    card.innerHTML = `
      <div style="font:800 52px/1 'Inter Display',Inter,sans-serif;letter-spacing:-.03em">${P.title}</div>
      <div style="margin:8px 0 8px">${rule(1.5)}</div>
      <div style="display:flex;justify-content:space-between;font:700 22px/1.2 'Inter Display',Inter,sans-serif"><span>Serving size</span><span>${P.serving}</span></div>
      <div style="margin:8px 0 6px">${rule(11)}</div>
      <div style="font:700 20px 'Inter Display',Inter,sans-serif">Amount per look</div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:-2px"><span style="font:800 40px/1.1 'Inter Display',Inter,sans-serif;letter-spacing:-.02em">Confidence</span><span class="kc" style="font:800 48px/1.1 'Inter Display',Inter,sans-serif;letter-spacing:-.02em">0</span></div>
      <div style="margin:6px 0 4px">${rule(6)}</div>
      <div style="text-align:right;font:700 20px 'Inter Display',Inter,sans-serif">% Daily Value*</div>
      ${ROWS.map((r, i) => `<div class="row" style="position:relative">${rule(1.5)}<div style="position:relative;display:flex;justify-content:space-between;align-items:baseline;padding:7px 0 6px;font:500 23px/1.15 'Inter Display',Inter,sans-serif">
        ${i === 2 ? '<i class="hl" style="position:absolute;left:-8px;right:-8px;top:3px;bottom:2px;background:rgba(255,90,31,.12);border-left:4px solid #FF5A1F;transform-origin:0 50%"></i>' : ''}
        <span style="position:relative"><b style="font-weight:800">${r[0]}</b> ${r[1]}</span><b class="v" style="position:relative;font-weight:800${i === 2 ? ';color:#FF5A1F' : ''}">0%</b></div></div>`).join("")}
      <div style="margin:2px 0 8px">${rule(11)}</div>
      <div style="font:500 20px/1.35 var(--mono);letter-spacing:.02em;color:var(--muted)">* Based on a 2,000-vibe daily diet.</div>`;
    return { card, ROWS, rules: [...card.querySelectorAll(".ru")], rows: [...card.querySelectorAll(".row")], vals: [...card.querySelectorAll(".v")], kc: card.querySelector(".kc"), hl: card.querySelector(".hl") };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const ca = spring(lt - 0.01, 0.76, 15);
    fx(s.card, clamp(ca * 2) * (1 - clamp(ex * 1.2)), (1 - clamp(ca * 1.4)) * 10 + ex * 12,
      `translate(${((1 - ca) * -300 - ex * 340).toFixed(1)}px, ${((1 - ca) * 20).toFixed(1)}px) rotate(${((1 - ca) * -5 + ex * -3).toFixed(2)}deg) scale(1.08)`);
    // rules draw on top to bottom
    s.rules.forEach((r, i) => { r.style.transform = `scaleX(${oExpo(clamp((lt - 0.08 - i * 0.03) / 0.32)).toFixed(4)})`; });
    // big number and rows count up in sequence
    const kp = oCubic(clamp((lt - 0.16) / 0.42));
    txt(s.kc, `${Math.round(this.params.kcal * kp)}%`);
    s.ROWS.forEach((r, i) => {
      const p = oCubic(clamp((lt - 0.24 - i * 0.1) / 0.4));
      txt(s.vals[i], `${Math.round(r[2] * p)}%`);
      const ra = oCubic(clamp((lt - 0.18 - i * 0.06) / 0.25));
      s.rows[i].lastElementChild.style.opacity = ra.toFixed(3);
      s.rows[i].lastElementChild.style.transform = `translateX(${((1 - ra) * -14).toFixed(1)}px)`;
    });
    // ember highlight lands on the over-the-limit row
    const hp = spring(lt - 0.62, 0.6, 18);
    s.hl.style.transform = `scaleX(${clamp(hp, 0, 1).toFixed(4)})`;
    s.vals[2].style.transform = `scale(${(1 + 0.18 * Math.max(0, Math.sin(Math.PI * clamp((lt - 0.62) / 0.22)))).toFixed(3)})`;
    s.vals[2].style.display = "inline-block"; s.vals[2].style.transformOrigin = "100% 70%";
  },
});
