// Comment Reply: a viewer comment lands in a glass thread card, the creator's reply types out underneath
// along a drawn thread line, and an ember "Pinned" badge snaps on.
FX.def("comment-reply", {
  name: "Comment Reply", cat: "ui",
  desc: "A glass comment card rises in, a creator reply types itself out along a drawn thread line, and an ember Pinned badge snaps onto it as the likes tick up.",
  use: "Answering a viewer question on screen, FAQ beats, or social proof: 'you asked, here's the answer'.",
  needs: [],
  params: { handle: "mara.studio", comment: "the lighting in this is unreal. setup?", creator: "vibe.fx", reply: "one key light, one black flag. zero spill." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0.2], ["pv-pop2", 0.06, -20], ["pv-typing", 0.32, -22], ["pv-pop", 0.72, -15, 0.3], ["pv-tick2", 0.86, -22]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:72px;top:1104px;width:876px;padding:34px 36px 30px;background:rgba(14,14,16,.74);border-radius:30px;overflow:hidden;";
    const heart = (fill) => `<svg width="30" height="28" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="${fill}" stroke="#F2EDE3" stroke-opacity=".7" stroke-width="1.7"/></svg>`;
    card.innerHTML = `
      <div class="c1" style="display:flex;gap:22px;position:relative">
        <div style="flex:none;width:76px;height:76px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#5A544B,#2A2826 70%);border:1px solid var(--hair);display:flex;align-items:center;justify-content:center;font:600 30px var(--sans);color:var(--bone);letter-spacing:.02em">M</div>
        <div style="flex:1;min-width:0">
          <div style="font:600 27px var(--sans);color:var(--ivory)">${P.handle} <span style="font-weight:500;color:var(--faint)">· 2h</span></div>
          <div style="font:500 36px/1.25 var(--sans);color:var(--ivory);margin-top:6px;letter-spacing:-.005em">${P.comment}</div>
          <div style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--faint);margin-top:12px">REPLY · <span class="vr">VIEW 1 REPLY</span></div>
        </div>
        <div style="flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;padding-top:6px">${heart("none")}
          <div style="font:500 20px var(--mono);color:var(--muted)">2.4K</div></div>
      </div>
      <div class="rp" style="display:flex;gap:20px;position:relative;margin-top:26px;padding-left:96px">
        <div class="av" style="flex:none;width:64px;height:64px;border-radius:50%;border:1.5px solid var(--ivory);background-repeat:no-repeat;box-shadow:0 6px 18px rgba(0,0,0,.5)"></div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:12px;font:600 27px var(--sans);color:var(--ivory)">${P.creator}
            <span style="font:600 17px var(--mono);letter-spacing:.14em;color:var(--ink);background:var(--ivory);padding:5px 9px 4px;border-radius:6px">CREATOR</span>
            <span class="pin" style="display:inline-flex;align-items:center;gap:8px;font:600 17px var(--mono);letter-spacing:.14em;color:var(--ember);border:1.5px solid rgba(255,90,31,.7);background:rgba(255,90,31,.1);padding:4px 11px 3px 8px;border-radius:999px">
              <svg width="16" height="18" viewBox="0 0 16 18"><path d="M5 1h6l-1 5 3 3H3l3-3z M8 9v8" fill="#FF5A1F" stroke="#FF5A1F" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>PINNED</span>
            <span style="font-weight:500;color:var(--faint)">· now</span></div>
          <div class="ty" style="font:500 36px/1.25 var(--sans);color:var(--ivory);margin-top:6px;letter-spacing:-.005em;white-space:nowrap"></div>
          <div style="display:flex;align-items:center;gap:10px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--faint);margin-top:12px">${heart("rgba(242,237,227,.85)").replace('width="30" height="28"', 'width="22" height="20"')}<span class="lk" style="color:var(--muted)">0</span></div>
        </div>
      </div>`;
    // thread line: from under the first avatar, curving into the reply avatar
    const th = el("div", "abs", card);
    th.style.cssText = "left:0;top:0;width:876px;height:400px;pointer-events:none;";
    th.innerHTML = `<svg width="876" height="400" style="position:absolute;left:0;top:0;overflow:visible"><path class="tp" d="" fill="none" stroke="rgba(242,237,227,.32)" stroke-width="2" stroke-linecap="round"/></svg>`;
    const av = card.querySelector(".av");
    const url = L.srcUrl(330);
    av.style.backgroundImage = `url("${url}")`;
    // face ~ (538, 455) in the frame: scale it so the face fills the 64 px circle
    const z = 0.36; av.style.backgroundSize = `${1080 * z}px ${1920 * z}px`;
    av.style.backgroundPosition = `${(-538 * z + 31).toFixed(1)}px ${(-462 * z + 31).toFixed(1)}px`;
    return { card, c1: card.querySelector(".c1"), rp: card.querySelector(".rp"), ty: card.querySelector(".ty"), pin: card.querySelector(".pin"),
      lk: card.querySelector(".lk"), vr: card.querySelector(".vr"), tp: th.querySelector(".tp"), url, reply: P.reply };
  },
  frame(k, L, s) {
    L.need(s.url);
    // card entry: spring rise with focus; exit: drop + blur
    const sp = spring(k.lt, 0.72, 15), ex = k.out(0.2, iCubic);
    fx(s.card, clamp(k.lt / 0.12) * (1 - ex), (1 - clamp(sp * 1.3)) * 10 + ex * 8,
      `translateY(${((1 - sp) * 120 + ex * 70).toFixed(1)}px) scale(${(0.96 + 0.04 * sp - ex * 0.03).toFixed(4)})`);
    // thread line draws from the first avatar down into the reply avatar
    const lp = ioCubic(clamp((k.lt - 0.2) / 0.16));
    const r1 = s.c1.offsetHeight;
    const x0 = 36 + 38, y0 = 34 + 76 + 10, y1 = 34 + r1 + 26 + 32, x1 = 36 + 96 - 6;
    const d = `M${x0} ${y0} V${(y1 - 22).toFixed(0)} Q${x0} ${y1} ${x0 + 22} ${y1} H${x1}`;
    s.tp.setAttribute("d", d);
    const len = (y1 - 22 - y0) + 35 + (x1 - x0 - 22);
    s.tp.setAttribute("stroke-dasharray", `${len.toFixed(1)} ${len.toFixed(1)}`);
    s.tp.setAttribute("stroke-dashoffset", ((1 - lp) * len).toFixed(1));
    // reply row slides in from the thread; the card grows to make room for it
    const rs = spring(k.lt - 0.28, 0.75, 16);
    const gh = spring(k.lt - 0.22, 0.8, 17);
    s.card.style.height = (34 + r1 + gh * (26 + s.rp.offsetHeight) + 30).toFixed(1) + "px";
    fx(s.rp, clamp((k.lt - 0.28) / 0.1), (1 - clamp(rs * 1.4)) * 6, `translateX(${((1 - rs) * -40).toFixed(1)}px)`);
    txt(s.vr, k.lt > 0.28 ? "HIDE REPLY" : "VIEW 1 REPLY");
    // typing with a caret
    const n = Math.floor(clamp((k.lt - 0.34) / 0.36) * s.reply.length);
    const caretOn = k.lt > 0.3 && (n < s.reply.length || Math.floor(k.lt * 4) % 2 === 0);
    s.ty.innerHTML = s.reply.slice(0, n) + `<span style="display:inline-block;width:3px;height:36px;margin-left:3px;vertical-align:-6px;background:var(--ivory);opacity:${caretOn ? 0.9 : 0}"></span>`;
    // pinned badge snaps on (the one ember hit)
    const pp = spring(k.lt - 0.72, 0.45, 20);
    s.pin.style.opacity = clamp((k.lt - 0.72) / 0.05).toFixed(3);
    s.pin.style.transform = `scale(${(0.6 + 0.4 * pp).toFixed(3)})`;
    // likes tick up on the reply
    const lk = Math.round(ioCubic(clamp((k.lt - 0.78) / 0.3)) * 318);
    txt(s.lk, lk > 0 ? String(lk) : "0");
  },
});
