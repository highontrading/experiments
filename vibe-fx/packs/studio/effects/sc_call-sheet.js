// Call Sheet: a paper production call sheet (with a graphite bulldog clip) slides in beside him; the fields type in
// line by line on a typewriter rhythm and the Talent field lands his name in copper.
FX.def("sc_call-sheet", {
  name: "Call Sheet", cat: "text",
  desc: "A crisp paper production call sheet with a graphite bulldog clip slides in beside him and types itself in field by field: scene, take, location, wardrobe, and the talent line with his name in copper.",
  use: "Introduce the speaker or a shoot with film-set flavour: behind-the-scenes, crew intros, 'day in the life' on set.",
  needs: [],
  params: { talent: "Idea Bro", rows: [["Scene", "07"], ["Take", "03"], ["Location", "Studio B"], ["Wardrobe", "Ivory tee, stone"], ["Props", "Walnut chair"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, -0.4], ["paper", 0.04, -21, -0.4], ["pv-typing", 0.2, -18, -0.3], ["pv-typing", 0.5, -20, -0.3], ["pv-pop2", 0.74, -17, -0.3], ["pv-whip", 0.98, -19, -0.4]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:64px;top:404px;width:430px;height:556px;transform-origin:50% 0;";
    const row = (a, i) => `<div class="r" style="display:flex;gap:14px;align-items:baseline;padding:9px 0;border-bottom:1px solid rgba(18,24,32,.1)">
        <div style="width:122px;font:500 20px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:rgba(18,24,32,.6)">${a[0]}</div>
        <div class="v" style="flex:1;font:500 23px var(--mono);letter-spacing:.02em;color:var(--ink);white-space:pre"></div></div>`;
    w.innerHTML = `<div style="position:absolute;inset:0;background:linear-gradient(180deg,#FCFCFA,#F3F3EF);border-radius:6px;
        box-shadow:0 34px 70px rgba(38,56,70,.28),0 8px 18px rgba(38,56,70,.18);overflow:hidden">
        <div style="position:absolute;inset:0;opacity:.5;background:repeating-linear-gradient(0deg,rgba(18,24,32,.018) 0 1px,transparent 1px 3px)"></div></div>
      <div style="position:absolute;left:34px;right:34px;top:48px">
        <div style="display:flex;justify-content:space-between;align-items:flex-end">
          <div style="font:800 36px var(--sans);letter-spacing:.01em;color:var(--ink);line-height:1">CALL SHEET</div>
          <div style="font:500 20px var(--mono);letter-spacing:.1em;color:rgba(18,24,32,.62)">DAY 07</div></div>
        <div style="height:3px;background:var(--ink);margin:16px 0 4px"></div>
        <div style="font:500 20px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:rgba(18,24,32,.62);margin-bottom:8px">Int. Studio · Day</div>
        ${P.rows.map(row).join("")}
        <div style="margin-top:16px;padding:12px 18px;border-radius:10px;background:rgba(18,24,32,.045);display:flex;justify-content:space-between;align-items:center">
          <div><div style="font:500 20px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:rgba(18,24,32,.62)">Talent</div>
            <div class="tl serif" style="font-size:54px;line-height:60px;color:var(--copper);white-space:pre;margin-top:2px"></div></div>
          <div class="ck" style="width:44px;height:44px;border-radius:50%;background:var(--ink);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(38,56,70,.3)">
            <svg width="22" height="22" viewBox="0 0 22 22"><path d="M5 11.5 L9.5 16 L17 6.5" fill="none" stroke="#F5F7F6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>
      </div>
      <div style="position:absolute;left:170px;top:-26px;width:100px;height:58px">
        <div style="position:absolute;left:0;top:14px;width:100px;height:40px;border-radius:8px;background:linear-gradient(180deg,#3C4B57,#1B232C);box-shadow:0 8px 16px rgba(38,56,70,.35),inset 0 1px 0 rgba(255,255,255,.2)"></div>
        <div style="position:absolute;left:20px;top:0;width:60px;height:26px;border:4px solid #6F8492;border-bottom:none;border-radius:14px 14px 0 0"></div></div>`;
    const vals = [...w.querySelectorAll(".v")].map((e, i) => splitChars(e, P.rows[i][1]));
    const tl = splitChars(w.querySelector(".tl"), P.talent);
    return { w, vals, tl, rows: [...w.querySelectorAll(".r")], ck: w.querySelector(".ck") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.7, 15), pout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const x = (1 - pin) * -560 - pout * 600, r = (1 - pin) * -6 - 1.6 + pout * -4;
    fx(s.w, clamp(lt / 0.08), 0, `translate(${x.toFixed(1)}px,${(pout * 30).toFixed(1)}px) rotate(${r.toFixed(3)}deg)`);
    // type the rows: each char 14 ms, rows start staggered
    let t = 0.2;
    s.vals.forEach((cs, i) => {
      cs.forEach((c, j) => { const a = lt >= t + j * 0.012; c.style.opacity = a ? 1 : 0; });
      s.rows[i].style.opacity = (0.35 + 0.65 * clamp((lt - t + 0.06) / 0.08)).toFixed(3);
      t += 0.04 + cs.length * 0.006;
    });
    // talent: serif name rises char by char in walnut, then the copper check pops
    const t2 = 0.6;
    s.tl.forEach((c, j) => { const a = oQuint(clamp((lt - t2 - j * 0.022) / 0.2)); c.style.opacity = a.toFixed(3); c.style.transform = `translateY(${((1 - a) * 22).toFixed(1)}px)`; });
    const ck = oBack(clamp((lt - 0.76) / 0.22), 2.6);
    s.ck.style.transform = `scale(${Math.max(0, ck).toFixed(3)})`;
  },
});
