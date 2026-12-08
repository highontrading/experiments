// Comment Drop: big serif letters E-D-I-T fall into a glass comment composer, post, and get liked.
FX.def("comment-drop", {
  name: "Comment Drop", cat: "ui",
  desc: "Huge serif letters drop one by one into a glass comment box, collapse into the text field, post as a comment and get an ember like.",
  use: "The call to action: 'comment X to get Y'. Swap the word for any keyword.",
  needs: [],
  params: { word: "EDIT", handle: "you", avatarText: "Y" },   // avatarText: 1-2 initials
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.06, -16, -0.3], ["pv-pop2", 0.13, -16, -0.1], ["pv-pop3", 0.2, -16, 0.1], ["pv-pop", 0.27, -16, 0.3], ["pv-send", 0.62, -14], ["heart-pop", 0.84, -15]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const word = String(P.word), av = esc([...String(P.avatarText)].slice(0, 2).join(""));
    const big = el("div", "abs", L.OV); big.style.cssText = "left:0;width:1080px;top:930px;text-align:center;white-space:nowrap;";
    const letters = [...word].map(c => { const s = el("span", "serif", big); s.textContent = c === " " ? "\u00a0" : c;
      s.style.cssText = "display:inline-block;font-size:250px;line-height:1;color:var(--ivory);font-style:italic;margin:0 6px;text-shadow:0 20px 60px rgba(0,0,0,.6)"; return s; });
    const box = el("div", "abs glass", L.OV);
    box.style.cssText += ";background:rgba(14,14,16,.78);left:90px;width:900px;top:1290px;height:124px;border-radius:999px;display:flex;align-items:center;padding:0 18px 0 22px;gap:22px;";
    box.innerHTML = `<div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,#2A2A2E,#18181A);border:1px solid var(--hair);display:flex;align-items:center;justify-content:center;font:600 34px var(--sans);color:var(--bone)">${av}</div>
      <div class="fld" style="flex:1;font:500 40px var(--sans);color:var(--faint);letter-spacing:.01em;white-space:nowrap">Add a comment…</div>
      <div class="snd" style="width:96px;height:84px;border-radius:999px;display:flex;align-items:center;justify-content:center;font:700 28px var(--sans);color:var(--muted);background:rgba(242,237,227,.06)">Post</div>`;
    const posted = el("div", "abs", L.OV);
    posted.style.cssText = "left:90px;width:900px;top:1110px;height:150px;display:flex;align-items:center;gap:24px;padding:0 34px;border-radius:30px;background:rgba(14,14,16,.72);border:1px solid var(--hair);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:var(--shadow)";
    posted.innerHTML = `<div style="width:84px;height:84px;border-radius:50%;background:linear-gradient(135deg,#FF7A45,#FF5A1F);display:flex;align-items:center;justify-content:center;font:700 36px var(--sans);color:#fff">${av}</div>
      <div style="flex:1;min-width:0"><div class="hd" style="font:600 28px var(--sans);color:var(--muted);white-space:nowrap">${esc(P.handle)} <span style="font-weight:500;color:var(--faint)">· now</span></div>
      <div class="pw" style="font:800 52px var(--sans);letter-spacing:.04em;color:var(--ivory);margin-top:2px;white-space:nowrap">${esc(word)}</div></div>
      <svg class="hrt" width="64" height="58" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="none" stroke="#F2EDE3" stroke-width="1.6"/></svg>`;
    // longer words shrink to fit (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (font, t, ls) => { cx2.font = font; return cx2.measureText(t).width + [...t].length * ls; };
    const fk = (w, wDef, maxW) => { const lim = Math.max(maxW, wDef); return w <= lim ? 1 : lim / w; };
    const fld = box.querySelector(".fld"), pw = posted.querySelector(".pw"), hd = posted.querySelector(".hd");
    const st = { big, letters, box, fld, snd: box.querySelector(".snd"), posted, hrt: posted.querySelector("path"), word, bk: 1, fldFs: "40px" };
    st.fitAll = () => {
      st.bk = fk(tw("italic 400 250px Serif", word, 12), tw("italic 400 250px Serif", "EDIT", 12), 980);
      if (st.bk < 1) letters.forEach(c => { c.style.fontSize = (250 * st.bk).toFixed(2) + "px"; });
      const f1 = fk(tw("800 40px 'Inter Display'", word, 0.4), tw("800 40px 'Inter Display'", "EDIT", 0.4), 620);
      st.fldFs = f1 < 1 ? (40 * f1).toFixed(2) + "px" : "40px";
      const f2 = fk(tw("800 52px 'Inter Display'", word, 2.08), tw("800 52px 'Inter Display'", "EDIT", 2.08), 620);
      if (f2 < 1) pw.style.fontSize = (52 * f2).toFixed(2) + "px";
      const f3 = fk(tw("600 28px 'Inter Display'", String(P.handle) + " · now", 0), tw("600 28px 'Inter Display'", "you · now", 0), 600);
      if (f3 < 1) hd.style.fontSize = (28 * f3).toFixed(2) + "px";
    };
    return st;
  },
  frame(k, L, s) {
    s.fitAll();
    const ea = k.env(0.2, 0.2);
    // composer
    fx(s.box, ea, 0, `translateY(${((1 - k.inn(0.3, oExpo)) * 80 + k.out(0.2) * 40).toFixed(1)}px)`);
    // letters drop with springs, then collapse into the field
    const col = ioCubic(clamp((k.lt - 0.44) / 0.16));
    const n = s.letters.length, stg = n > 4 ? 0.21 / (n - 1) : 0.07;   // longer words drop faster so all land before the collapse
    const shift = (n - 4) * 82 * s.bk;   // keeps the collapse aimed at the field for other word lengths (0 for 4 letters)
    s.letters.forEach((c, i) => {
      const sp = spring(k.lt - 0.06 - i * stg, 0.55, 18);
      const y = (1 - sp) * -900 + col * 390, sc = 1 - col * 0.82, x = col * (-260 - i * 40 + i * 52 * 0.18 + shift);
      c.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)}) rotate(${((1 - sp) * (i % 2 ? 8 : -8)).toFixed(2)}deg)`;
      c.style.opacity = (k.lt < 0.06 + i * stg ? 0 : 1 - col).toFixed(3);
    });
    // field text appears as the letters land in it
    const typed = k.lt > 0.56;
    txt(s.fld, typed ? s.word : "Add a comment…");
    s.fld.style.fontSize = typed ? s.fldFs : "40px";
    s.fld.style.color = typed ? "var(--ivory)" : "var(--faint)"; s.fld.style.fontWeight = typed ? "800" : "500";
    const press = k.lt > 0.6;
    s.snd.style.background = press ? "var(--ember)" : "rgba(242,237,227,.06)"; s.snd.style.color = press ? "#fff" : "var(--muted)";
    s.snd.style.transform = `scale(${(1 - 0.12 * Math.sin(clamp((k.lt - 0.6) / 0.1) * Math.PI)).toFixed(3)})`;
    // posted comment rises out of the composer
    const pp = spring(k.lt - 0.64, 0.7, 16);
    fx(s.posted, Math.min(clamp(pp * 2), 1 - k.out(0.18)), (1 - clamp(pp * 1.5)) * 8,
      `translateY(${((1 - pp) * 150).toFixed(1)}px) scale(${(0.94 + 0.06 * pp).toFixed(3)})`);
    const lk = k.lt > 0.84;
    s.hrt.setAttribute("fill", lk ? "#FF5A1F" : "none"); s.hrt.setAttribute("stroke", lk ? "#FF5A1F" : "#F2EDE3");
    s.hrt.parentNode.style.transform = `scale(${(1 + 0.45 * Math.sin(clamp((k.lt - 0.84) / 0.14) * Math.PI)).toFixed(3)})`;
  },
});
