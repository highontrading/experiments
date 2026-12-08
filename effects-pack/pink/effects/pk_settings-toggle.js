// Settings Toggle: an iOS-style settings group in cream glass rises in; three switches flip on in sequence, the last in ember.
FX.def("pk_settings-toggle", {
  name: "Settings Toggle", cat: "ui",
  desc: "A frosted cream settings group rises over the shot and three switches flip on one after another (Fit check, Soft daylight, Main character), with stretchy knobs, claret tracks and a final ember switch.",
  use: "Glow-up, 'mode on', mindset or preference beats: whenever a creator switches something on.",
  needs: [],
  params: { rows: ["Fit check", "Soft daylight", "Main character"] },
  pre: 0.04, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["toggle", 0.32, -16, -0.1], ["toggle", 0.48, -16, 0.05], ["toggle", 0.64, -14, 0.15], ["pv-chime", 0.7, -22]],
  setup(L) {
    const rows = this.params.rows;
    const icons = [
      // hanger
      `<path d="M16 9.5a3 3 0 1 1 3.6 2.9c-.9.2-1.6 1-1.6 1.9v1.2L28 22.4c.9.6.5 2-.6 2H4.6c-1.1 0-1.5-1.4-.6-2L16 15" fill="none" stroke="#FFF7F0" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
      // sun
      `<circle cx="16" cy="16" r="5.4" fill="none" stroke="#FFF7F0" stroke-width="2.1"/><g stroke="#FFF7F0" stroke-width="2.1" stroke-linecap="round"><path d="M16 3.5v3M16 25.5v3M3.5 16h3M25.5 16h3M7.2 7.2l2.1 2.1M22.7 22.7l2.1 2.1M7.2 24.8l2.1-2.1M22.7 9.3l2.1-2.1"/></g>`,
      // star / spotlight
      `<path d="M16 4.5l3.3 7.1 7.7.9-5.7 5.3 1.5 7.7L16 21.6l-6.8 3.9 1.5-7.7L5 12.5l7.7-.9z" fill="none" stroke="#FFF7F0" stroke-width="2.1" stroke-linejoin="round"/>`,
    ];
    const tiles = ["linear-gradient(150deg,#C9707F,#8E2440)", "linear-gradient(150deg,#E2C18A,#B8894A)", "linear-gradient(150deg,#8E2440,#4A0E20)"];
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:110px;top:1050px;width:860px;border-radius:38px;padding:8px 0 10px;background:rgba(255,247,240,.86);";
    const head = el("div", "", card);
    head.style.cssText = "display:flex;align-items:flex-end;justify-content:space-between;padding:22px 40px 18px;";
    head.innerHTML = `<div><div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);margin-bottom:10px">SETTINGS / PROFILE</div><div class="serif" style="font-size:62px;line-height:1;color:var(--ink)">Your <i style="color:var(--wine)">mode</i></div></div>
      <div class="cnt" style="font:500 22px var(--mono);letter-spacing:.18em;color:var(--muted)">0 OF 3 ON</div>`;
    const R = rows.map((t, i) => {
      const r = el("div", "", card);
      r.style.cssText = `position:relative;display:flex;align-items:center;gap:30px;height:116px;padding:0 36px 0 40px;`;
      r.innerHTML = `<div style="position:absolute;left:134px;right:0;top:0;height:1px;background:var(--hair)"></div>
        <div style="width:66px;height:66px;border-radius:18px;background:${tiles[i]};display:flex;align-items:center;justify-content:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 14px rgba(110,26,49,.22)">
          <svg width="38" height="38" viewBox="0 0 32 32">${icons[i]}</svg></div>
        <div style="flex:1"><div style="font:600 40px var(--sans);letter-spacing:-.01em;color:var(--ink)">${t}</div></div>
        <div class="trk" style="position:relative;width:124px;height:74px;border-radius:999px;background:rgba(42,11,20,.12);box-shadow:inset 0 2px 4px rgba(42,11,20,.08)">
          <div class="on" style="position:absolute;inset:0;border-radius:999px;background:${i === 2 ? "linear-gradient(180deg,#FF6E38,#F04E14)" : "linear-gradient(180deg,#A0304D,#7A1F38)"};opacity:0"></div>
          <div class="knb" style="position:absolute;left:5px;top:5px;width:64px;height:64px;border-radius:999px;background:linear-gradient(180deg,#FFFFFF,#FFF4EC);box-shadow:0 6px 14px rgba(110,26,49,.28),0 1px 2px rgba(110,26,49,.2)"></div>
        </div>`;
      return { r, on: r.querySelector(".on"), knb: r.querySelector(".knb") };
    });
    R[0].r.firstElementChild.style.display = "none";
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "width:120px;height:120px;border-radius:50%;border:2px solid rgba(110,26,49,.5);";
    return { card, cnt: head.querySelector(".cnt"), R, ring };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.18, iCubic);
    const sp = spring(lt + 0.02, 0.72, 15);
    fx(s.card, clamp(lt / 0.12) * (1 - ex), (1 - clamp(sp * 1.3)) * 10 + ex * 8,
      `translateY(${((1 - sp) * 160 + ex * 90).toFixed(1)}px) scale(${(0.96 + 0.04 * sp - ex * 0.03).toFixed(4)})`);
    const T = [0.32, 0.48, 0.64];
    let n = 0;
    s.R.forEach((o, i) => {
      const a = lt - T[i];
      const p = spring(a, 0.66, 20);                // knob travel (overshoots a hair)
      const press = Math.sin(clamp(a / 0.16) * Math.PI) * (a > 0 ? 1 : 0); // stretch while "pressed"
      const x = 5 + p * 50;
      o.knb.style.width = (64 + 14 * press).toFixed(1) + "px";
      o.knb.style.transform = `translateX(${(x - (p > 0.5 ? 14 * press : 0)).toFixed(1)}px)`;
      o.on.style.opacity = clamp(a / 0.12).toFixed(3);
      if (a > 0.06) n++;
      // row lifts very slightly as it switches
      o.r.style.background = `rgba(${i === 2 ? "255,90,31" : "142,36,64"},${(0.06 * Math.sin(clamp(a / 0.3) * Math.PI)).toFixed(3)})`;
    });
    txt(s.cnt, `${n} OF 3 ON`);
    s.cnt.style.color = n === 3 ? "var(--wine)" : "var(--muted)";
    // tap ring on each switch
    let ra = -1, ri = 0; T.forEach((t0, i) => { if (lt >= t0 - 0.02 && lt < t0 + 0.26) { ra = lt - t0 + 0.02; ri = i; } });
    if (ra >= 0) {
      const q = oCubic(clamp(ra / 0.28));
      const top = 1050 + 8 + 136 + ri * 116 + 58;
      s.ring.style.left = `${872 - 60}px`; s.ring.style.top = `${top - 60}px`;
      fx(s.ring, (1 - q) * 0.9 * (1 - ex), 0, `scale(${(0.4 + 0.9 * q).toFixed(3)})`);
    } else s.ring.style.opacity = 0;
  },
});
