// Cookie Banner: a tasteful smoked-glass consent sheet slides up ("We use good vibes"), its toggles switch on one by
// one, "Accept all" is tapped, turns into a tick and the sheet dismisses.
FX.def("ls_cookie-banner", {
  name: "Cookie Banner", cat: "ui",
  desc: "A tasteful smoked-glass consent sheet slides up ('We use good vibes'), with a hand-drawn cookie glyph and little toggles that switch on one by one; 'Accept all' is tapped, becomes a tick and the sheet glides away.",
  use: "Playful openers and closers, 'by watching you agree to...', terms-and-conditions jokes, or any consent and opt-in moment.",
  needs: [],
  params: { title: "We use", em: "good vibes.", body: "And a few cookies, to keep the lamps warm and the playlist right. Change it anytime." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0], ["pv-pop2", 0.18, -21, -0.2], ["toggle", 0.4, -22, -0.3], ["toggle", 0.5, -22, 0], ["pv-click", 0.78, -14, 0.3],
    ["pv-chime", 0.86, -19, 0.2], ["pv-whip", 1.1, -19, 0]],
  setup(L) {
    const P = this.params;
    const sh = el("div", "abs", L.OV);
    sh.style.cssText = "left:110px;top:1052px;width:840px;height:462px;border-radius:42px;padding:38px 42px;" +
      "background:linear-gradient(180deg,rgba(40,30,22,.76),rgba(20,15,10,.84));border:1px solid rgba(246,238,223,.16);" +
      "backdrop-filter:blur(28px) saturate(1.25);-webkit-backdrop-filter:blur(28px) saturate(1.25);" +
      "box-shadow:0 36px 90px rgba(20,10,3,.6),0 10px 26px rgba(20,10,3,.35),inset 0 1px 0 rgba(255,240,215,.1);";
    const tog = (label, on, lock) => `<div class="tg" data-on="${on ? 1 : 0}" style="display:flex;align-items:center;gap:14px">
        <div class="tr" style="position:relative;width:62px;height:36px;border-radius:18px;background:rgba(246,238,223,.16)">
          <div class="th" style="position:absolute;left:4px;top:4px;width:28px;height:28px;border-radius:50%;background:#F6EEDF;box-shadow:0 3px 8px rgba(20,10,3,.4)"></div></div>
        <div style="font:500 17px var(--mono);letter-spacing:.16em;color:rgba(246,238,223,.72)">${label}${lock ? ` <span style="opacity:.5">·&nbsp;REQ.</span>` : ""}</div></div>`;
    sh.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:16px">
          <svg class="ck" width="54" height="54" viewBox="0 0 54 54" fill="none" stroke="#F6EEDF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M44 26.5A18 18 0 1 1 27.5 9a6 6 0 0 0 7 7 6 6 0 0 0 9.5 10.5z"/>
            <circle cx="20" cy="22" r="2.2"/><circle cx="29" cy="33" r="2.2"/><circle cx="19" cy="34" r="1.6"/>
            <circle cx="33" cy="23" r="2.4" fill="#FF9A3C" stroke="#FF9A3C"/></svg>
          <div style="font:500 18px var(--mono);letter-spacing:.22em;color:rgba(246,238,223,.55)">PRIVACY · THE LOUNGE</div></div>
        <div style="font:500 18px var(--mono);letter-spacing:.16em;color:rgba(246,238,223,.4)">1 / 1</div></div>
      <div style="margin-top:22px;font:400 66px var(--serif);line-height:1;color:#F6EEDF;letter-spacing:-.015em">${P.title} <i style="color:#E4D5BC">${P.em}</i></div>
      <div style="margin-top:16px;width:700px;font:500 23px/1.4 var(--sans);color:rgba(246,238,223,.62)">${P.body}</div>
      <div class="tgs" style="margin-top:24px;display:flex;gap:30px">${tog("ESSENTIAL", 1, 1)}${tog("GOOD VIBES", 1)}${tog("ANALYTICS", 0)}</div>
      <div style="position:absolute;left:42px;right:42px;bottom:36px;height:68px;display:flex;gap:18px">
        <div style="flex:1;border-radius:999px;border:1px solid rgba(246,238,223,.28);display:flex;align-items:center;justify-content:center;font:600 25px var(--sans);color:rgba(246,238,223,.82)">Customize</div>
        <div class="acc" style="position:relative;flex:1.25;border-radius:999px;background:#F6EEDF;display:flex;align-items:center;justify-content:center;gap:12px;font:700 25px var(--sans);color:#120D09;overflow:hidden">
          <svg class="okc" width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#120D09" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" style="display:none"><path class="tk" d="M5 13.5l5 5L21 8" stroke-dasharray="24" stroke-dashoffset="24"/></svg>
          <span class="al">Accept all</span>
          <div class="rip" style="position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;background:rgba(18,13,9,.18);opacity:0"></div></div>
      </div>`;
    const tap = el("div", "abs", L.OV);
    tap.style.cssText = "left:0;top:0;width:58px;height:58px;margin:-29px;border-radius:50%;background:rgba(246,238,223,.82);box-shadow:0 0 0 12px rgba(246,238,223,.16),0 8px 20px rgba(20,10,3,.4);";
    const q = (c) => sh.querySelector(c);
    return { sh, tap, tgs: [...sh.querySelectorAll(".tg")], acc: q(".acc"), al: q(".al"), okc: q(".okc"), tk: q(".tk"), rip: q(".rip"), ck: q(".ck") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const up = spring(lt, 0.74, 14), dn = iCubic(clamp((lt - (d - 0.3)) / 0.26));
    fx(s.sh, clamp(lt / 0.1) * (1 - clamp((lt - (d - 0.12)) / 0.1)), dn * 4, `translateY(${((1 - up) * 520 + dn * 560).toFixed(1)}px)`);
    s.ck.style.transform = `rotate(${((1 - spring(lt - 0.12, 0.5, 14)) * -60).toFixed(1)}deg)`;
    // toggles: essential is on from the start, good vibes flips on, analytics stays off
    s.tgs.forEach((t, i) => {
      const target = i === 0 ? 1 : i === 1 ? spring(lt - 0.4, 0.6, 20) : 0;
      const th = t.querySelector(".th"), tr = t.querySelector(".tr");
      th.style.transform = `translateX(${(26 * target).toFixed(2)}px)`;
      const on = clamp(target);
      tr.style.background = `rgba(${Math.round(lerp(246, 111, on))},${Math.round(lerp(238, 129, on))},${Math.round(lerp(223, 96, on))},${lerp(0.16, 1, on).toFixed(3)})`;
      if (i === 0) tr.style.opacity = 0.7;
    });
    // tap Accept all
    const tp = clamp((lt - 0.6) / 0.34);
    vis(s.tap, tp > 0 && tp < 1);
    const ay = 1052 + 462 - 36 - 34 + (1 - up) * 520;
    if (tp > 0 && tp < 1) {
      const ti = oCubic(clamp(tp / 0.4)), to = clamp((tp - 0.55) / 0.4);
      fx(s.tap, ti * (1 - to), 0, `translate(${(760 + (1 - ti) * 70).toFixed(1)}px,${(ay + (1 - ti) * 90).toFixed(1)}px) scale(${(1.25 - 0.25 * ti).toFixed(3)})`);
    }
    const press = Math.sin(Math.PI * clamp((lt - 0.76) / 0.12));
    s.acc.style.transform = `scale(${(1 - 0.05 * press).toFixed(3)})`;
    const rp = clamp((lt - 0.78) / 0.25);
    s.rip.style.opacity = (rp > 0 ? 1 - rp : 0).toFixed(3); s.rip.style.transform = `scale(${(1 + rp * 10).toFixed(2)})`;
    const done = lt > 0.84;
    vis(s.okc, done, "block");
    txt(s.al, done ? "Accepted" : "Accept all");
    s.tk.setAttribute("stroke-dashoffset", (24 * (1 - oCubic(clamp((lt - 0.84) / 0.16)))).toFixed(1));
  },
});
