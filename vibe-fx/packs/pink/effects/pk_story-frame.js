// Story Frame: the shot shrinks into an Instagram story on cream paper: segmented progress bars, avatar with a champagne
// ring, a "fit check" sticker and a reply bar; the heart gets tapped in ember.
FX.def("pk_story-frame", {
  name: "Story Frame", cat: "ui",
  desc: "The live shot glides back into a rounded story card on cream paper with segmented progress bars, a champagne-ringed avatar, a tilted 'fit check' sticker and a reply bar, then the heart is tapped in ember before it all expands back to full frame.",
  use: "Reposts, 'as seen on my story', behind-the-scenes and anything you want to frame as social-native content.",
  needs: [],
  params: { handle: "vibe.fx", time: "2h", sticker: "fit check" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-glass", 0.16, -22], ["pv-pop2", 0.34, -18, -0.2], ["pv-tick", 0.7, -20, 0.5], ["heart-pop", 0.72, -16, 0.5], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const sur = el("div", "abs", L.OV);
    sur.style.cssText = "inset:0;background:radial-gradient(90% 60% at 50% 45%, #FBF1EA 0%, #F3E4DC 60%, #EBD3CB 100%);";
    sur.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0;opacity:.32;mix-blend-mode:multiply">
      <filter id="sf-paper"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="7"/><feColorMatrix values="0 0 0 0 .6  0 0 0 0 .38  0 0 0 0 .4  0 0 0 .28 0"/></filter>
      <rect width="100%" height="100%" filter="url(#sf-paper)"/></svg>`;
    const shw = el("div", "abs", L.OV); shw.style.cssText = "inset:0;";
    const shc = el("div", "abs", shw); shc.style.cssText = "box-shadow:0 46px 90px rgba(110,26,49,.30), 0 14px 30px rgba(110,26,49,.18);";
    // chrome, laid out at full frame scale, transformed like the camera
    const ch = el("div", "abs", L.OV);
    ch.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 0;overflow:hidden;";
    ch.innerHTML = `
      <div style="position:absolute;left:0;top:0;width:1080px;height:420px;background:linear-gradient(180deg,rgba(42,11,20,.42),rgba(42,11,20,0))"></div>
      <div style="position:absolute;left:0;bottom:0;width:1080px;height:360px;background:linear-gradient(0deg,rgba(42,11,20,.42),rgba(42,11,20,0))"></div>
      <div class="bars" style="position:absolute;left:36px;right:36px;top:40px;height:7px;display:flex;gap:10px">
        ${[0, 1, 2, 3, 4].map(() => `<i style="flex:1;height:7px;border-radius:4px;background:rgba(255,247,240,.38);overflow:hidden;position:relative"><b style="position:absolute;inset:0;background:#FFF7F0;transform-origin:0 50%"></b></i>`).join("")}
      </div>
      <div class="hdr" style="position:absolute;left:36px;right:36px;top:84px;height:96px;display:flex;align-items:center;gap:22px">
        <div style="width:92px;height:92px;border-radius:50%;padding:4px;background:conic-gradient(from 210deg,#E2C18A,#B8894A,#F3DDB0,#C9707F,#E2C18A)">
          <div style="width:84px;height:84px;border-radius:50%;border:4px solid #FFF7F0;background:linear-gradient(150deg,#8E2440,#5A132A);display:flex;align-items:center;justify-content:center;font:italic 400 44px var(--serif);color:#FFF7F0">vf</div></div>
        <div style="font:600 40px var(--sans);color:#FFF7F0;letter-spacing:-.005em">${P.handle}</div>
        <div style="font:500 38px var(--sans);color:rgba(255,247,240,.72)">${P.time}</div>
        <div style="flex:1"></div>
        <svg width="64" height="64" viewBox="0 0 24 24"><g fill="#FFF7F0"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></g></svg>
        <svg width="60" height="60" viewBox="0 0 24 24" style="margin-left:10px"><path d="M5 5L19 19M19 5L5 19" stroke="#FFF7F0" stroke-width="2.2" stroke-linecap="round"/></svg>
      </div>
      <div class="stk" style="position:absolute;left:150px;top:1236px;transform-origin:50% 50%">
        <div style="padding:20px 40px 26px;border-radius:26px;background:#FFF7F0;box-shadow:0 20px 40px rgba(60,10,24,.28);font:italic 400 104px/1 var(--serif);color:var(--wine);white-space:nowrap;letter-spacing:-.01em">${P.sticker}</div></div>
      <div class="rep" style="position:absolute;left:36px;right:36px;top:1764px;height:116px;display:flex;align-items:center;gap:34px">
        <div style="flex:1;height:116px;border-radius:999px;border:2.5px solid rgba(255,247,240,.82);display:flex;align-items:center;padding:0 46px;font:500 40px var(--sans);color:rgba(255,247,240,.9)">Send message</div>
        <div class="hw" style="position:relative;width:80px;height:80px">
          <div class="tap" style="position:absolute;left:-30px;top:-30px;width:140px;height:140px;border-radius:50%;border:3px solid #FF5A1F;opacity:0"></div>
          <svg class="hs" width="80" height="80" viewBox="0 0 24 24" style="position:absolute;inset:0;overflow:visible"><path d="M12 20.6s-8-5-9.8-10C1.1 7.2 3.2 3.6 6.7 3.6c2.2 0 3.7 1.2 5.3 3.2 1.6-2 3.1-3.2 5.3-3.2 3.5 0 5.6 3.6 4.5 7-1.8 5-9.8 10-9.8 10z" fill="none" stroke="#FFF7F0" stroke-width="1.9" stroke-linejoin="round"/></svg></div>
        <svg width="76" height="76" viewBox="0 0 24 24"><path d="M21.5 2.8L10.4 13.6M21.5 2.8l-6.8 18.6-4.3-7.8-7.9-4.3z" fill="none" stroke="#FFF7F0" stroke-width="1.9" stroke-linejoin="round"/></svg>
      </div>`;
    const bars = [...ch.querySelectorAll(".bars b")];
    return { sur, shw, shc, ch, bars, hdr: ch.querySelector(".hdr"), stk: ch.querySelector(".stk"), rep: ch.querySelector(".rep"),
      hs: ch.querySelector(".hs"), hp: ch.querySelector(".hs path"), tap: ch.querySelector(".tap") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ein = spring(lt, 0.82, 12), eout = k.out(0.24, ioCubic);
    const e = ein * (1 - eout);
    const S = lerp(1, 0.66, e), Y = lerp(0, 352, e);
    L.cam({ s: S, ox: 540, oy: 0, y: Y });
    const x0 = 540 - 540 * S, y0 = Y, w = 1080 * S, h = 1920 * S, r = 46 * clamp(e * 1.4);
    const rr = (x, y, w, h, r) => `M ${x + r} ${y} H ${x + w - r} A ${r} ${r} 0 0 1 ${x + w} ${y + r} V ${y + h - r} A ${r} ${r} 0 0 1 ${x + w - r} ${y + h} H ${x + r} A ${r} ${r} 0 0 1 ${x} ${y + h - r} V ${y + r} A ${r} ${r} 0 0 1 ${x + r} ${y} Z`;
    const on = e > 0.002;
    vis(s.sur, on); vis(s.shw, on); vis(s.ch, on);
    if (!on) return;
    const hole = `path(evenodd, 'M -10 -10 H 1090 V 1930 H -10 Z ${rr(x0, y0, w, h, r)}')`;
    s.sur.style.clipPath = hole; s.shw.style.clipPath = hole;
    s.shc.style.cssText = `left:${x0.toFixed(2)}px;top:${y0.toFixed(2)}px;width:${w.toFixed(2)}px;height:${h.toFixed(2)}px;border-radius:${r.toFixed(2)}px;box-shadow:0 46px 90px rgba(110,26,49,${(.3 * e).toFixed(3)}), 0 14px 30px rgba(110,26,49,${(.18 * e).toFixed(3)});`;
    s.ch.style.transform = `translateY(${Y.toFixed(2)}px) scale(${S.toFixed(5)})`;
    s.ch.style.borderRadius = `${(r / S).toFixed(2)}px`;
    // chrome reveal
    const ca = clamp((lt - 0.12) / 0.22), cOut = iCubic(clamp((lt - (k.d - 0.27)) / 0.11));
    const cA = oCubic(ca) * (1 - cOut);
    s.ch.style.opacity = cA.toFixed(3);
    s.hdr.style.transform = `translateY(${((1 - oExpo(ca)) * -30).toFixed(1)}px)`;
    s.rep.style.transform = `translateY(${((1 - oExpo(ca)) * 40).toFixed(1)}px)`;
    // progress: 2 watched, the 3rd runs
    s.bars.forEach((b, i) => { const p = i < 2 ? 1 : i === 2 ? clamp((lt - 0.1) / 1.05) : 0; b.style.transform = `scaleX(${p.toFixed(4)})`; });
    // sticker: pops in on a spring with a slight twist
    const sp = spring(lt - 0.3, 0.55, 15);
    s.stk.style.transform = `rotate(${(-6 + (1 - sp) * 14).toFixed(2)}deg) scale(${(sp).toFixed(4)})`;
    s.stk.style.opacity = clamp((lt - 0.3) / 0.05).toFixed(3);
    // heart tap
    const tp = clamp((lt - 0.7) / 0.32);
    const liked = lt > 0.71;
    s.hp.setAttribute("fill", liked ? "#FF5A1F" : "none"); s.hp.setAttribute("stroke", liked ? "#FF5A1F" : "#FFF7F0");
    const hsc = lt < 0.7 ? 1 : lt < 0.74 ? 1 - 0.25 * clamp((lt - 0.7) / 0.04) : 0.75 + 0.25 * spring(lt - 0.74, 0.4, 22);
    s.hs.style.transform = `scale(${hsc.toFixed(4)})`;
    s.tap.style.opacity = (tp > 0 && tp < 1 ? (1 - tp) * 0.9 : 0).toFixed(3);
    s.tap.style.transform = `scale(${(0.4 + oCubic(tp) * 0.9).toFixed(3)})`;
  },
});
