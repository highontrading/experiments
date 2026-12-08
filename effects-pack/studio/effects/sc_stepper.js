// Stepper: an onboarding stepper (1-2-3-4) on a light glass card beside him; a progress line runs down the rail
// and each node fills and checks off in turn, the last one in copper, while the header counter ticks up.
FX.def("sc_stepper", {
  name: "Stepper", cat: "ui",
  desc: "A light glass onboarding card with a vertical 1-2-3-4 stepper lands beside him; a graphite progress line runs down the rail and each step fills and checks off in turn, finishing on a copper fourth step.",
  use: "Walk through a process, a tutorial's steps or a checklist of what is coming, with a satisfying sense of completion.",
  needs: [],
  params: { steps: [["Set the scene", "Seamless, one chair"], ["Light it", "Soft key, screen left"], ["Roll camera", "24 fps, locked off"], ["Publish", "Reel goes live"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18, -0.4], ["pv-tick", 0.26, -20, -0.4], ["pv-tick", 0.42, -20, -0.4], ["pv-tick2", 0.58, -20, -0.4], ["pv-chime", 0.76, -17, -0.4], ["pv-whip", 1.0, -20, -0.4]],
  setup(L) {
    const P = this.params, Y0 = 148, GAP = 90;
    const w = el("div", "abs glass", L.OV);
    w.style.cssText += "left:62px;top:410px;width:420px;height:572px;border-radius:30px;";
    w.innerHTML = `<div style="position:absolute;left:36px;top:34px;right:36px;display:flex;justify-content:space-between;align-items:center">
        <div class="label" style="color:rgba(18,24,32,.66);font-size:20px">Onboarding</div>
        <div style="font:500 20px var(--mono);letter-spacing:.14em;color:rgba(18,24,32,.66)">STEP <b class="n" style="color:var(--ink)">1</b> / 4</div></div>
      <div class="serif" style="position:absolute;left:36px;top:70px;font-size:58px;line-height:64px;color:var(--ink)">Get <i>started</i></div>
      <div style="position:absolute;left:61px;top:${Y0 + 28}px;width:4px;height:${GAP * 3}px;border-radius:2px;background:rgba(18,24,32,.12)"></div>
      <div class="fill" style="position:absolute;left:61px;top:${Y0 + 28}px;width:4px;height:${GAP * 3}px;border-radius:2px;background:var(--ink);transform-origin:50% 0"></div>
      ${P.steps.map((st, i) => `<div class="st" style="position:absolute;left:36px;top:${Y0 + i * GAP}px;width:360px;height:56px">
        <div class="ring" style="position:absolute;left:-6px;top:-6px;width:66px;height:66px;border-radius:50%;border:2px solid ${i === 3 ? "rgba(184,112,63,.6)" : "rgba(18,24,32,.35)"}"></div>
        <div style="position:absolute;left:0;top:0;width:54px;height:54px;border-radius:50%;background:#F7F9FA;border:2px solid rgba(18,24,32,.2);
          display:flex;align-items:center;justify-content:center;font:600 22px var(--sans);color:rgba(18,24,32,.6)">${i + 1}</div>
        <div class="dn" style="position:absolute;left:0;top:0;width:54px;height:54px;border-radius:50%;background:${i === 3 ? "var(--copper)" : "var(--ink)"};
          display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px ${i === 3 ? "rgba(110,65,38,.32)" : "rgba(38,56,70,.28)"}">
          <svg width="26" height="26" viewBox="0 0 26 26"><path class="ck" d="M6 13.5 L11 18.5 L20 8" fill="none" stroke="#F5F7F6" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="24" stroke-dashoffset="24"/></svg></div>
        <div style="position:absolute;left:80px;top:0;font:600 27px var(--sans);letter-spacing:-.01em;color:var(--ink);white-space:nowrap">${st[0]}</div>
        <div style="position:absolute;left:80px;top:34px;font:500 20px var(--mono);letter-spacing:.06em;color:rgba(18,24,32,.62);white-space:nowrap">${st[1]}</div></div>`).join("")}
      <div style="position:absolute;left:36px;right:36px;bottom:30px;height:54px;border-radius:999px;background:var(--ink);display:flex;align-items:center;justify-content:center;
        font:600 23px var(--sans);color:var(--ivory);letter-spacing:.01em" class="btn">Continue&nbsp;&nbsp;→</div>`;
    const sts = [...w.querySelectorAll(".st")];
    return { w, n: w.querySelector(".n"), fill: w.querySelector(".fill"), sts, dn: sts.map(e => e.querySelector(".dn")), ck: sts.map(e => e.querySelector(".ck")),
      ring: sts.map(e => e.querySelector(".ring")), btn: w.querySelector(".btn") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.72, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.w, clamp(lt / 0.1) * (1 - pout), pout * 8, `translateY(${((1 - pin) * 60 + pout * 40).toFixed(1)}px) scale(${(0.96 + 0.04 * pin).toFixed(4)})`);
    const T = [0.26, 0.42, 0.58, 0.76];
    let done = 0;
    T.forEach((t, i) => {
      const a = oBack(clamp((lt - t) / 0.16), 2.2), c = oCubic(clamp((lt - t - 0.04) / 0.14));
      s.dn[i].style.transform = `scale(${Math.max(0, a).toFixed(3)})`;
      s.ck[i].setAttribute("stroke-dashoffset", (24 * (1 - c)).toFixed(2));
      if (lt >= t) done = i + 1;
      // the active (next) node breathes with a ring until it is completed
      const act = i === 0 ? lt < t : lt >= T[i - 1] && lt < t;
      const rp = act ? (lt * 3) % 1 : 0;
      s.ring[i].style.opacity = act ? (0.9 * (1 - rp)).toFixed(3) : 0;
      s.ring[i].style.transform = `scale(${(0.85 + rp * 0.35).toFixed(3)})`;
      const pulse = Math.sin(Math.PI * clamp((lt - t) / 0.2));
      s.sts[i].style.transform = `translateX(${(pulse * 6).toFixed(2)}px)`;
    });
    // progress line between the nodes
    const seg = (i) => oCubic(clamp((lt - T[i] - 0.02) / (T[i + 1] - T[i] - 0.02)));
    const f = (seg(0) + seg(1) + seg(2)) / 3;
    s.fill.style.transform = `scaleY(${f.toFixed(4)})`;
    txt(s.n, String(Math.max(1, done)));
    const b = Math.sin(Math.PI * clamp((lt - 0.8) / 0.18));
    s.btn.style.transform = `scale(${(1 - 0.04 * b).toFixed(4)})`;
  },
});
