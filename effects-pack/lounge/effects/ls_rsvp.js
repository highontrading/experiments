// RSVP: a letterpress invitation card (date, lounge address) rises over his legs with a smoked-glass RSVP strip;
// 'Going' is tapped and fills amber, his own face joins the guest avatars and the count rolls up by one.
FX.def("ls_rsvp", {
  name: "RSVP", cat: "ui",
  desc: "An elegant letterpress invitation (an evening in the lounge, date, address) rises in with a smoked-glass RSVP strip; 'Going' is tapped and fills with lamp amber, his face joins the guest avatars and the count rolls up by one.",
  use: "Events, launches, live sessions, workshops or 'save the date' calls to action; any invite-style announcement.",
  needs: [],
  params: { kicker: "You're invited", title: "An evening in", em: "the Lounge", date: "SAT 14 DEC · 8 PM", place: "12 Walnut Row, Lamp District", count: 23 },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -19, 0], ["pv-swipe", 0.02, -21, 0], ["pv-click", 0.56, -15, -0.1], ["pv-pop2", 0.62, -18, 0.1], ["pv-tick", 0.7, -22, 0.2], ["pv-whip", 0.98, -21, 0]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:130px;top:1062px;width:800px;height:448px;transform-origin:50% 100%;";
    const av = (t, bg, fg) => `<div style="width:52px;height:52px;border-radius:50%;background:${bg};color:${fg};border:3px solid #1E1611;margin-left:-14px;display:flex;align-items:center;justify-content:center;font:700 17px var(--sans);letter-spacing:.02em">${t}</div>`;
    w.innerHTML = `
      <div class="pc" style="position:absolute;left:0;top:0;width:800px;height:300px;border-radius:14px 14px 0 0;color:#2B2219;
          background:radial-gradient(120% 120% at 20% 0%,#FBF3E4,#EFE3CC 60%,#E4D4B6);box-shadow:inset 0 0 0 1px rgba(90,60,30,.15)">
        <div style="position:absolute;left:14px;top:14px;right:14px;bottom:14px;border:1px solid rgba(43,34,25,.35);border-radius:6px"></div>
        <div style="position:absolute;left:48px;top:44px;font:500 18px var(--mono);letter-spacing:.32em;text-transform:uppercase;color:rgba(43,34,25,.6)">${P.kicker}</div>
        <div style="position:absolute;left:46px;top:76px;font:400 72px/1 var(--serif);letter-spacing:-.015em;white-space:nowrap">${P.title} <i>${P.em}</i></div>
        <div style="position:absolute;left:48px;top:178px;width:704px;height:1px;background:rgba(43,34,25,.25)"></div>
        <div style="position:absolute;left:48px;top:204px;font:700 22px var(--mono);letter-spacing:.18em">${P.date}</div>
        <div style="position:absolute;left:48px;top:240px;font:600 22px var(--sans);color:rgba(43,34,25,.66)">${P.place}</div>
        <svg style="position:absolute;right:46px;top:198px" width="70" height="70" viewBox="0 0 70 70" fill="none" stroke="#2B2219" stroke-width="1.6">
          <circle cx="35" cy="35" r="32" stroke-dasharray="2 3"/><circle cx="35" cy="35" r="25"/>
          <path d="M20 37 C20 26 27 21 35 21 C43 21 50 26 50 37 Z"/><path d="M33 37 V48 M37 37 V48 M27 50 H43"/></svg>
      </div>
      <div class="glass" style="position:absolute;left:0;top:300px;width:800px;height:148px;border-radius:0 0 30px 30px;border-top:none;background:linear-gradient(180deg,rgba(30,22,16,.86),rgba(20,14,10,.84))"></div>
      <div style="position:absolute;left:34px;top:338px;display:flex;gap:12px">
        <div class="go" style="position:relative;width:176px;height:70px;border-radius:999px;border:1.5px solid rgba(246,238,223,.3);display:flex;align-items:center;justify-content:center;gap:10px;font:700 24px var(--sans);color:var(--ivory);overflow:hidden">
          <div class="gf" style="position:absolute;inset:0;border-radius:999px;background:linear-gradient(180deg,#FFAA55,#F08A2C);transform-origin:50% 50%"></div>
          <svg class="ck" style="position:relative" width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#2A1607" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="ckp" d="M4 11.5 L9 16 L18 6" stroke-dasharray="22" stroke-dashoffset="22"/></svg>
          <span class="gl" style="position:relative">Going</span></div>
        <div style="width:150px;height:70px;border-radius:999px;border:1.5px solid rgba(246,238,223,.2);display:flex;align-items:center;justify-content:center;font:600 23px var(--sans);color:var(--muted)">Maybe</div>
        <div style="width:150px;height:70px;border-radius:999px;border:1.5px solid rgba(246,238,223,.2);display:flex;align-items:center;justify-content:center;font:600 23px var(--sans);color:var(--muted)">Can't</div>
      </div>
      <div style="position:absolute;right:30px;top:332px;display:flex;flex-direction:column;align-items:flex-end;gap:8px">
        <div style="display:flex;align-items:center;padding-left:14px">
          ${av("AM", "#B4C29C", "#1E1611")}${av("JR", "#E4D5BC", "#1E1611")}${av("LK", "#8A6B4E", "#F6EEDF")}
          <div class="me" style="width:52px;height:52px;border-radius:50%;border:3px solid #1E1611;margin-left:-14px;overflow:hidden;position:relative;background:#2B2219">
            <div class="mf" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div></div></div>
        <div style="display:flex;align-items:center;gap:8px;font:500 19px var(--mono);letter-spacing:.14em;color:var(--muted)">
          <div style="height:24px;overflow:hidden"><div class="cn" style="font:700 20px/24px var(--mono);color:var(--ivory)"><div>${P.count}</div><div>${P.count + 1}</div></div></div>GOING</div>
      </div>`;
    const q = (c) => w.querySelector(c);
    return { w, gf: q(".gf"), ckp: q(".ckp"), gl: q(".gl"), go: q(".go"), me: q(".me"), mf: q(".mf"), cn: q(".cn") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.7, 14), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.w, clamp(lt / 0.08) * (1 - ex), ex * 6,
      `translateY(${((1 - pin) * 120 + ex * 70).toFixed(1)}px) rotate(${((1 - pin) * -3 + ex * 2).toFixed(2)}deg) scale(${(1 - ex * 0.04).toFixed(4)})`);
    // tap: press, amber fill blooms from the centre, tick draws, label turns ink
    const tp = lt - 0.56;
    const press = tp > 0 ? Math.sin(Math.PI * clamp(tp / 0.16)) : 0;
    s.go.style.transform = `scale(${(1 - 0.06 * press).toFixed(4)})`;
    const f = tp > 0 ? oExpo(clamp(tp / 0.22)) : 0;
    s.gf.style.transform = `scale(${f.toFixed(4)})`; s.gf.style.opacity = (f > 0 ? 1 : 0).toFixed(2);
    s.ckp.setAttribute("stroke-dashoffset", (22 * (1 - oCubic(clamp((tp - 0.06) / 0.18)))).toFixed(2));
    s.gl.style.color = f > 0.4 ? "#2A1607" : "var(--ivory)";
    // he joins the guests (live face crop), the count rolls up
    L.frameEl(s.mf);
    const S = 0.27, fxh = 551, fyh = 840;
    s.mf.style.transform = `translate(${(23 - fxh * S).toFixed(1)}px,${(23 - fyh * S).toFixed(1)}px) scale(${S})`;
    const ja = spring(tp - 0.1, 0.5, 18);
    s.me.style.transform = `scale(${Math.max(0, ja).toFixed(4)})`; s.me.style.opacity = (tp > 0.1 ? 1 : 0).toFixed(2);
    s.cn.style.transform = `translateY(${(-24 * oBack(clamp((tp - 0.14) / 0.3))).toFixed(2)}px)`;
  },
});
