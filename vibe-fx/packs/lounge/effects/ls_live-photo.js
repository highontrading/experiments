// Live Photo: a shutter blink freezes the frame and it shrinks into a photo with a LIVE badge; a long-press makes the
// photo play for a beat (badge rings spin, the image swells), it settles, then expands back into the live shot.
FX.def("ls_live-photo", {
  name: "Live Photo", cat: "ui",
  desc: "A soft shutter blink freezes the shot and it settles into a rounded photo with a LIVE badge; a long-press ripples under a fingertip and the photo comes alive for a beat before it settles and expands back into the moving shot.",
  use: "Moments worth replaying: a reaction, a 'wait for it' beat, a memory, or to make a still idea feel alive.",
  needs: [],
  params: { stamp: "Tonight · 21:14" },
  pre: 0.02, post: 0.06,
  sfx: [["shutter", 0.0, -16], ["pv-swipe", 0.04, -21, 0], ["pv-pop2", 0.26, -21, -0.3], ["pv-click", 0.4, -19, 0], ["pv-shimmer", 0.44, -22, 0], ["pv-whoosh", 0.96, -19, 0]],
  setup(L) {
    const P = this.params;
    const bd = el("div", "abs", L.TOP);
    bd.style.cssText = "left:-60px;top:-60px;width:1200px;height:2040px;background-size:100% 100%;filter:blur(30px) brightness(.42) saturate(.85) sepia(.15);";
    const tint = el("div", "abs", L.TOP);
    tint.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 60% at 50% 45%,rgba(40,26,14,.2),rgba(18,13,9,.75));";
    const sh = el("div", "abs", L.TOP);      // soft shadow under the photo
    sh.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;border-radius:48px;background:rgba(14,8,3,.7);filter:blur(40px);";
    const card = el("div", "abs", L.TOP);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;overflow:hidden;background-size:100% 100%;";
    const vg = el("div", "abs", card);
    vg.style.cssText = "inset:0;width:100%;height:100%;box-shadow:inset 0 0 0 2px rgba(246,238,223,.14);background:linear-gradient(180deg,rgba(18,13,9,.28),rgba(18,13,9,0) 18%,rgba(18,13,9,0) 82%,rgba(18,13,9,.35));";
    const flash = el("div", "abs", L.TOP);
    flash.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#FFF4E2;";
    const badge = el("div", "abs", L.TOP);
    badge.style.cssText = "left:0;top:0;display:flex;align-items:center;gap:12px;padding:12px 22px 12px 16px;border-radius:999px;background:rgba(30,22,15,.46);border:1px solid rgba(246,238,223,.2);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);transform-origin:0 50%;";
    badge.innerHTML = `<svg width="34" height="34" viewBox="0 0 34 34" style="overflow:visible"><g class="ic" fill="none" stroke="#F6EEDF" stroke-width="2">
        <circle cx="17" cy="17" r="4.5" fill="#F6EEDF" stroke="none"/><circle cx="17" cy="17" r="9"/>
        <circle class="dash" cx="17" cy="17" r="14.5" stroke-dasharray="2.2 3.4" stroke-linecap="round"/></g></svg>
      <span class="tx" style="font:700 22px var(--mono);letter-spacing:.24em;color:#F6EEDF">LIVE</span>`;
    const meta = el("div", "abs", L.TOP);
    meta.style.cssText = "left:0;top:0;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(246,238,223,.8);text-shadow:0 1px 10px rgba(20,10,3,.6);white-space:nowrap;";
    meta.textContent = P.stamp;
    const bar = el("div", "abs", L.TOP);
    bar.style.cssText = "left:0;top:0;width:180px;height:3px;border-radius:2px;background:rgba(246,238,223,.22);overflow:hidden;";
    bar.innerHTML = `<b style="position:absolute;inset:0;background:var(--amber);transform-origin:0 50%"></b>`;
    const touch = el("div", "abs", L.TOP);
    touch.style.cssText = "left:0;top:0;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;background:radial-gradient(circle,rgba(255,248,236,.42),rgba(255,248,236,.16) 50%,rgba(255,248,236,.04) 68%);border:2px solid rgba(255,248,236,.6);box-shadow:0 0 30px rgba(255,248,236,.18);";
    return { bd, tint, sh, card, flash, badge, meta, bar, barB: bar.firstChild, touch, dash: badge.querySelector(".dash"), ic: badge.querySelector(".ic"), tx: badge.querySelector(".tx") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const f0 = clamp(Math.floor(k.t0 * 24), 0, 357);
    const pin = oExpo(clamp((lt - 0.02) / 0.3));
    const press = clamp((lt - 0.4) / 0.08), rel = clamp((lt - 0.84) / 0.1);
    const held = press * (1 - rel);
    const ex = ioCubic(clamp((lt - (d - 0.21)) / 0.21));
    const SC = 0.7, CY = 830;
    let sc = lerp(1, SC, pin) * (1 + 0.035 * oCubic(press) - 0.035 * oCubic(rel)) ;
    sc = lerp(sc, 1, ex);
    const cy = lerp(lerp(960, CY, pin), 960, ex);
    const on = lt < d;
    [s.bd, s.tint, s.sh, s.card, s.flash, s.badge, s.meta, s.bar, s.touch].forEach(e => vis(e, on, e === s.badge ? "flex" : "block"));
    if (!on) return;
    L.hud(ex > 0.85 ? "full" : false);
    // which footage frame the photo shows: frozen, then plays faster than live until it catches up with live
    const live = k.ft;
    const play = lt < 0.4 ? f0 : Math.min(live, Math.round(f0 + (lt - 0.4) * 24 * 1.7));
    const pf = ex > 0 ? live : play;
    L.frameEl(s.card, pf); L.frameEl(s.bd, f0);
    const bdA = pin * (1 - ex);
    s.bd.style.opacity = bdA.toFixed(3); s.tint.style.opacity = bdA.toFixed(3);
    const ty = cy - 960;
    const R = lerp(0, 46, Math.min(pin, 1 - ex)) / sc;
    s.card.style.transform = `translateY(${ty.toFixed(2)}px) scale(${sc.toFixed(5)})`;
    s.card.style.borderRadius = `${R.toFixed(2)}px`;
    s.sh.style.transform = `translateY(${(ty + 30).toFixed(2)}px) scale(${(sc * 0.97).toFixed(5)})`;
    s.sh.style.opacity = (Math.min(pin, 1 - ex) * 0.9).toFixed(3);
    // shutter blink
    s.flash.style.opacity = (0.55 * (1 - oCubic(clamp(lt / 0.12)))).toFixed(3);
    // card rect for the overlay UI
    const cw = 1080 * sc, ch = 1920 * sc, x0 = 540 - cw / 2, y0 = cy - ch / 2;
    const uiA = clamp((lt - 0.22) / 0.12) * (1 - clamp((lt - (d - 0.24)) / 0.08));
    const bs = 0.86 + 0.14 * spring(lt - 0.22, 0.55, 18);
    s.badge.style.transform = `translate(${(x0 + 28).toFixed(1)}px,${(y0 + 28).toFixed(1)}px) scale(${bs.toFixed(3)})`;
    s.badge.style.opacity = uiA.toFixed(3);
    // while held: rings turn amber and the dashed ring spins
    const col = held > 0.5 ? "#FF9A3C" : "#F6EEDF";
    s.ic.setAttribute("stroke", col); s.ic.firstElementChild.setAttribute("fill", col);
    s.tx.style.color = col;
    s.dash.setAttribute("transform", `rotate(${(lt * 220).toFixed(1)} 17 17)`);
    s.meta.style.transform = `translate(${(x0 + 30).toFixed(1)}px,${(y0 + ch - 62).toFixed(1)}px)`;
    s.meta.style.opacity = (uiA * 0.95).toFixed(3);
    s.bar.style.transform = `translate(${(x0 + cw - 210).toFixed(1)}px,${(y0 + 50).toFixed(1)}px)`;
    s.bar.style.opacity = (uiA * clamp((lt - 0.38) / 0.06)).toFixed(3);
    s.barB.style.transform = `scaleX(${clamp((lt - 0.42) / 0.42).toFixed(4)})`;
    // fingertip long-press
    const tp = clamp((lt - 0.36) / 0.1);
    const ta = tp * (1 - clamp((lt - 0.84) / 0.1));
    const tsc = 0.6 + 0.4 * oBack(tp, 2) + 0.08 * Math.sin((lt - 0.4) * 9) * held;
    s.touch.style.transform = `translate(300px,${(cy + 450).toFixed(1)}px) scale(${tsc.toFixed(3)})`;
    s.touch.style.opacity = (ta * 0.9).toFixed(3);
  },
});
