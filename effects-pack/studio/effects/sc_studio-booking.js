// Studio Booking: a light glass booking card slides in beside him: a week strip where a date gets picked, a grid of time slots
// where a cursor taps one and it fills copper, then the confirm button morphs into a "Booked" state with a check that draws.
FX.def("sc_studio-booking", {
  name: "Studio Booking", cat: "ui",
  desc: "A frosted booking card slides in beside him, a date is picked from the week strip, a cursor taps a time slot that fills walnut copper, and the confirm button morphs into a booked state with a check that draws itself.",
  use: "Calls to action for bookings, appointments, consultations, classes or launches: 'book your session' moments.",
  needs: [],
  params: { title: "Book the studio", place: "Studio Chair · Room 2", day: 3, slot: 4 },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-glass", 0.06, -22, -0.4], ["pv-click", 0.34, -17, -0.4], ["pv-click", 0.66, -16, -0.3], ["pv-pop2", 0.7, -19, -0.3], ["pv-click", 0.98, -17, -0.3], ["pv-chime", 1.06, -16, -0.3], ["pv-whip", 1.42, -19, -0.5]],
  setup(L) {
    const P = this.params;
    const card = el("div", "glass abs", L.OV);
    card.style.cssText += "left:60px;top:396px;width:440px;padding:28px 26px 26px;";
    const days = [["MO", 14], ["TU", 15], ["WE", 16], ["TH", 17], ["FR", 18], ["SA", 19]];
    const slots = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00", "19:30", "21:00"];
    const taken = [1, 5, 7];
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center"><div class="label" style="color:rgba(18,24,32,.72)">December 2026</div>
        <div style="font:500 20px var(--mono);color:rgba(18,24,32,.6)">‹ ›</div></div>
      <div class="serif" style="font-size:54px;line-height:1;margin-top:10px;color:var(--ink)">Book the <i>studio</i></div>
      <div style="font:500 21px var(--sans);color:rgba(18,24,32,.7);margin-top:8px">${P.place}</div>
      <div class="days" style="display:flex;gap:6px;margin-top:20px">${days.map(([n, d]) => `<div class="dy" style="position:relative;flex:1;height:84px;border-radius:18px;border:1px solid rgba(18,24,32,.12);background:rgba(255,255,255,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
          <div class="bgk" style="position:absolute;inset:-1px;border-radius:18px;background:var(--coal);opacity:0"></div>
          <div class="a" style="position:relative;font:500 20px var(--mono);color:rgba(18,24,32,.62)">${n}</div><div class="b" style="position:relative;font:600 28px var(--sans);color:var(--ink)">${d}</div></div>`).join("")}</div>
      <div style="height:1px;background:var(--hair);margin:20px 0 16px"></div>
      <div class="label" style="color:rgba(18,24,32,.72);font-size:20px">Available sessions</div>
      <div class="slots" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px">${slots.map((t, i) => `<div class="sl" style="position:relative;height:56px;border-radius:14px;border:1px solid rgba(18,24,32,${taken.includes(i) ? .06 : .16});background:rgba(255,255,255,${taken.includes(i) ? .2 : .55});display:flex;align-items:center;justify-content:center;overflow:hidden">
          <div class="fill" style="position:absolute;inset:0;background:var(--copper);border-radius:13px;transform:scale(0);"></div>
          <span style="position:relative;font:600 23px var(--sans);font-variant-numeric:tabular-nums;color:${taken.includes(i) ? "rgba(18,24,32,.32)" : "var(--ink)"};${taken.includes(i) ? "text-decoration:line-through" : ""}">${t}</span></div>`).join("")}</div>
      <div class="btn" style="position:relative;margin-top:20px;height:68px;border-radius:999px;background:var(--coal);color:var(--ivory);display:flex;align-items:center;justify-content:center;gap:14px;font:600 24px var(--sans);overflow:hidden;box-shadow:0 12px 26px rgba(27,35,44,.28)">
        <span class="bt1">Confirm · Thu 17, 15:00</span>
        <span class="bt2" style="position:absolute;display:flex;align-items:center;gap:12px;opacity:0"><svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="none" stroke="#F5F7F6" stroke-width="2.2"/><path class="ck" d="M9 15.5 l4 4 l8 -9" fill="none" stroke="#F5F7F6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="20" stroke-dashoffset="20"/></svg>Booked — see you there</span></div>`;
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:34px;height:40px;";
    cur.innerHTML = `<svg width="34" height="40" viewBox="0 0 34 40"><path d="M4 3 L4 31 L11 25 L16 37 L21 35 L16 23 L26 23 Z" fill="#F5F7F6" stroke="#121820" stroke-width="2" stroke-linejoin="round"/></svg>`;
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;border:2px solid rgba(18,24,32,.5);";
    return { card, cur, ring, dys: [...card.querySelectorAll(".dy")], sls: [...card.querySelectorAll(".sl")], btn: card.querySelector(".btn"),
      bt1: card.querySelector(".bt1"), bt2: card.querySelector(".bt2"), ck: card.querySelector(".ck") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ci = spring(lt, 0.8, 15), ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.card, clamp(ci * 2) * (1 - ex), ex * 6, `translateX(${((1 - ci) * -90 - ex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * ci).toFixed(4)})`);
    const box = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const dayEl = s.dys[P.day], slotEl = s.sls[P.slot];
    // cursor path: enter -> day (tap 0.34) -> slot (tap 0.66) -> button (tap 0.98)
    const pD = box(dayEl), pS = box(slotEl), pB = box(s.btn), p0 = [620, 1180];
    const T = [[0.12, 0.32, p0, pD], [0.38, 0.64, pD, pS], [0.7, 0.96, pS, [pB[0] + 60, pB[1]]]];
    let cp = p0;
    T.forEach(([a, b, A, B]) => { if (lt >= a) cp = mix(A, B, ioCubic(clamp((lt - a) / (b - a)))); });
    const taps = [0.34, 0.66, 0.98];
    let press = 0; taps.forEach(t => { const q = lt - t; if (q > -0.03 && q < 0.1) press = Math.max(press, Math.sin(clamp((q + 0.03) / 0.13) * Math.PI)); });
    const ca = clamp((lt - 0.12) / 0.1) * (1 - clamp((lt - 1.1) / 0.14));
    fx(s.cur, ca, 0, `translate(${(cp[0] - 4).toFixed(1)}px,${(cp[1] - 3).toFixed(1)}px) scale(${(1 - 0.14 * press).toFixed(3)})`);
    let rt = -1; taps.forEach(t => { if (lt >= t && lt < t + 0.3) rt = t; });
    if (rt > 0) { const q = clamp((lt - rt) / 0.3); fx(s.ring, (1 - q) * 0.8 * ca, 0, `translate(${cp[0].toFixed(1)}px,${cp[1].toFixed(1)}px) scale(${(0.4 + oCubic(q)).toFixed(3)})`); } else s.ring.style.opacity = "0";
    // day selected
    const dp = spring(lt - 0.34, 0.6, 20);
    dayEl.querySelector(".bgk").style.opacity = clamp(dp * 1.5).toFixed(3);
    dayEl.querySelector(".bgk").style.transform = `scale(${(0.8 + 0.2 * dp).toFixed(3)})`;
    dayEl.querySelector(".a").style.color = lt > 0.36 ? "rgba(245,247,246,.75)" : "rgba(18,24,32,.62)";
    dayEl.querySelector(".b").style.color = lt > 0.36 ? "#F5F7F6" : "var(--ink)";
    // slots shimmer in after the day is picked
    s.sls.forEach((e, i) => { const q = oCubic(clamp((lt - 0.38 - i * 0.02) / 0.16)); e.style.opacity = (lt < 0.38 ? 0.55 : 0.55 + 0.45 * q).toFixed(3); });
    const fp = spring(lt - 0.66, 0.62, 18);
    slotEl.querySelector(".fill").style.transform = `scale(${fp.toFixed(3)})`;
    slotEl.querySelector("span").style.color = lt > 0.7 ? "#FFF8F2" : "var(--ink)";
    // confirm -> booked
    const bp = clamp((lt - 1.0) / 0.2);
    s.bt1.style.opacity = (1 - bp).toFixed(3); s.bt1.style.transform = `translateY(${(-bp * 20).toFixed(1)}px)`;
    s.bt2.style.opacity = bp.toFixed(3); s.bt2.style.transform = `translateY(${((1 - bp) * 20).toFixed(1)}px)`;
    s.ck.style.strokeDashoffset = (20 * (1 - ioCubic(clamp((lt - 1.08) / 0.2)))).toFixed(2);
    s.btn.style.transform = `scale(${(1 - 0.03 * (lt > 0.95 && lt < 1.1 ? Math.sin(clamp((lt - 0.95) / 0.15) * Math.PI) : 0)).toFixed(4)})`;
  },
});
