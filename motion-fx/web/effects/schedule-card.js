// Schedule Card: a compact frosted week planner settles in the clear space above the speaker; day rows set one by
// one and rounded time blocks slide into them already done, a hairline 'now' marker sweeps down the week and the
// header counts up the hours saved.
FX.def("schedule-card", {
  name: "Schedule Card", cat: "ui",
  desc: "A compact frosted week-planner card settles above the speaker: day rows set one by one, rounded time blocks slide into them already marked done, a hairline 'now' marker sweeps down the week and the header counts up the hours saved.",
  use: "Time and systems ('Your week, automated, 12h saved'): calm proof that the work runs itself.",
  needs: [],
  params: { title: "Your week", tag: "AUTOMATED", rows: [["Mon", "Client onboarding", 0.04, 0.56], ["Tue", "Follow-ups", 0.3, 0.42], ["Thu", "Inbox zero", 0.5, 0.42]],
            unit: "saved", hours: 12, theme: "dark", behind: false, rowH: 76, y: null },
  pre: 0.02, post: 0.1, dur: 3.2,
  sfx: [["mfxu-glass", 0.0, -18, 0], ["mfxu-haptic", 0.06, -17, 0], ["mfxu-tick", 0.35, -22, -0.2], ["mfxu-tap", 0.42, -20, -0.2], ["mfxu-tick", 0.55, -22, 0],
        ["mfxu-tap", 0.62, -20, 0], ["mfxu-tick", 0.75, -22, 0.2], ["mfxu-tap", 0.82, -20, 0.2], ["mfxu-count", 1.1, -21, 0.3], ["mfxu-confirm", 1.8, -17, 0.3], ["mfxu-tick", 2.9, -24, 0]],
  setup(L) {
    const p = this.params, light = p.theme === "light", ink = light ? "#0D0E11" : "#F4F5F7";
    const root = el("div", "abs", MK.host(L, this)); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const card = el("div", "abs " + (light ? "mc-glass-l" : "mc-glass-d"), root);
    card.style.cssText += ";left:100px;width:880px;border-radius:46px;overflow:hidden;padding:34px 44px 30px";
    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:flex-end">
        <div><div class="tag" style="font-family:var(--mono);font-weight:500;font-size:22px;letter-spacing:.24em;opacity:.6">${p.tag}</div>
          <div style="margin-top:6px;font-family:var(--sans);font-weight:700;font-size:50px;letter-spacing:-.03em">${p.title}</div></div>
        <div style="text-align:right"><span class="h" style="font-family:var(--sans);font-weight:700;font-size:64px;letter-spacing:-.04em">0h</span>
          <span style="font-family:var(--sans);font-weight:500;font-size:30px;opacity:.65;margin-left:8px">${p.unit}</span></div></div>
      <div class="rows" style="position:relative;margin-top:22px"></div>`;
    const rowsEl = card.querySelector(".rows");
    const rows = p.rows.map(([d, label, x, w]) => { const r = el("div", "", rowsEl);
      r.style.cssText = `position:relative;height:${p.rowH}px;border-top:1.5px solid ${rgba(ink, .1)};display:flex;align-items:center`;
      r.innerHTML = `<span style="width:86px;font-family:var(--mono);font-size:22px;letter-spacing:.16em;opacity:.6;text-transform:uppercase">${d}</span>
        <div style="position:relative;flex:1;height:${p.rowH - 22}px"><div class="blk" style="position:absolute;left:${x * 100}%;width:${w * 100}%;top:0;height:100%;border-radius:16px;background:${rgba(ink, light ? .07 : .13)};border:1.5px solid ${rgba(ink, .2)};display:flex;align-items:center;gap:12px;padding:0 18px;font-family:var(--sans);font-size:27px;font-weight:500;white-space:nowrap;overflow:hidden">
        <svg width="22" height="22" viewBox="-11 -11 22 22" style="flex:none"><circle r="9" fill="none" stroke="${ink}" stroke-width="2" opacity=".55"/><path class="ck" d="M -4 0 L -1 3 L 4 -3" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${label}</div></div>`;
      return r; });
    const now = el("div", "abs", rowsEl); now.style.cssText = `left:86px;right:0;height:2px;background:${ink};opacity:.6`;
    return { root, card, rows, now, hEl: card.querySelector(".h") };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; MK.behind(L, this); if (p.theme === "light") MK.light();
    if (!s.ch) s.ch = s.card.offsetHeight;
    // the whole card sits in the clear space above the head
    const y0 = p.y ?? Math.max(40, k.head[1] - 40 - s.ch), out = seg(k.t, k.t1 - 0.42, k.t1), eo = iCubic(out);
    const a = spring(t, 0.72, 11);
    s.card.style.top = `${(y0 + (1 - a) * 50 + eo * 30).toFixed(1)}px`;
    s.card.style.opacity = (clamp(t / 0.12) * (1 - eo)).toFixed(3); s.card.style.filter = `blur(${((1 - clamp(a)) * 10 + eo * 10).toFixed(2)}px)`;
    s.rows.forEach((r, i) => { const ra = oQuint(seg(t, 0.3 + i * 0.2, 0.7 + i * 0.2)), ba = oQuint(seg(t, 0.4 + i * 0.2, 0.85 + i * 0.2));
      r.style.opacity = ra.toFixed(3); const b = r.querySelector(".blk");
      b.style.transform = `translateX(${((1 - ba) * 60).toFixed(1)}px)`; b.style.opacity = ba.toFixed(3);
      const ck = r.querySelector(".ck"); ck.setAttribute("stroke-dasharray", `${(14 * oCubic(seg(t, 0.7 + i * 0.2, 0.95 + i * 0.2))).toFixed(2)} 20`); });
    const nw = seg(t, 0.9, 2.3); s.now.style.top = `${(nw * p.rowH * s.rows.length).toFixed(1)}px`; s.now.style.opacity = (0.6 * Math.min(1, nw * 6) * (1 - seg(t, 2.2, 2.4))).toFixed(3);
    txt(s.hEl, `${Math.round(p.hours * oCubic(seg(t, 1.1, 1.8)))}h`);
  },
});
