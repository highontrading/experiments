// End Card: the call to action. The last frame blurs back under a dark glass veil, the headline rises in, the keyword
// types into a comment box and posts, a heart lands, a DM notification drops in and a follow pill settles.
// All text comes from params, so it works for any creator and any keyword.
FX.def("vx_end-card", {
  name: "End Card", cat: "ui",
  desc: "The reel's last frame blurs back under dark glass; a serif headline rises, the keyword types into a glass comment box and posts with an accent heart, a DM notification slides in and a follow pill lands.",
  use: "Ending and call to action: 'comment KEYWORD and I'll DM you', lead magnets, follow for more.",
  needs: [],
  params: { before: "Comment", keyword: "VIBEFX", after: "and I'll DM you", handle: "@vibe.fx",
            dm: "sent you a message", follow: "Follow for more" },
  pre: 0.02, post: 0.04,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-typing", 0.55, -24], ["pv-pop2", 1.15, -18], ["pv-glow", 1.3, -22], ["message-sent", 1.6, -19]],
  setup(L) {
    const P = this.params;
    const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    const veil = el("div", "abs", L.OV);
    veil.style.cssText = "left:-40px;top:-40px;width:1160px;height:2000px;background:linear-gradient(180deg,rgba(10,12,14,.55),rgba(10,12,14,.78));";
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:84px;width:836px;top:520px;color:var(--ivory);";
    const h = el("div", "", wrap);
    h.style.cssText = "font:400 104px/0.98 var(--serif);letter-spacing:-.02em;";
    h.innerHTML = `<div class="l1" style="overflow:hidden;padding-bottom:.06em"><span style="display:inline-block">${esc(P.before)} <i style="color:var(--ember)">${esc(P.keyword)}</i></span></div>` +
      `<div class="l2" style="overflow:hidden;padding-bottom:.06em"><span style="display:inline-block">${esc(P.after)}</span></div>`;
    const box = el("div", "", wrap);
    box.style.cssText = "margin-top:70px;display:flex;align-items:center;gap:22px;height:116px;padding:0 26px 0 22px;border-radius:999px;" +
      "background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.18);box-shadow:0 30px 70px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.12);" +
      "backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);";
    box.innerHTML = `<div style="width:66px;height:66px;border-radius:50%;flex:none;background:linear-gradient(135deg,rgba(255,255,255,.5),rgba(255,255,255,.12));border:1px solid rgba(255,255,255,.3)"></div>
      <div class="ty" style="flex:1;font:600 44px var(--sans);letter-spacing:.02em;white-space:nowrap;overflow:hidden"></div>
      <div class="post" style="font:700 30px var(--sans);color:var(--ember);letter-spacing:.02em">Post</div>`;
    box.style.position = "relative";
    const heart = el("div", "", box);
    heart.style.cssText = "position:absolute;right:30px;top:26px;width:64px;height:64px;";
    heart.innerHTML = `<svg viewBox="0 0 24 24" width="64" height="64"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.8 6.6 4.8c2.1 0 3.4 1.1 4.2 2.3.4.6 1.2.6 1.6 0 .8-1.2 2.1-2.3 4.2-2.3 3.6 0 5.7 3.6 4.2 7C19.5 16.4 12 21 12 21z" fill="var(--ember)"/></svg>`;
    const dm = el("div", "", wrap);
    dm.style.cssText = "margin-top:44px;display:flex;align-items:center;gap:20px;padding:26px 30px;border-radius:30px;" +
      "background:rgba(250,248,244,.96);color:#14161A;box-shadow:0 30px 70px rgba(0,0,0,.38);";
    dm.innerHTML = `<div style="width:60px;height:60px;border-radius:18px;flex:none;background:var(--ember);display:flex;align-items:center;justify-content:center">
        <svg viewBox="0 0 24 24" width="32" height="32"><path d="M3 11.5 21 4l-7.5 18-2.2-7.3L3 11.5z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg></div>
      <div style="min-width:0"><div style="font:700 32px var(--sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(P.handle)}</div>
      <div style="font:500 28px var(--sans);color:rgba(20,22,26,.6);margin-top:4px;white-space:nowrap">${esc(P.dm)}</div></div>
      <div style="margin-left:auto;font:500 22px var(--mono);color:rgba(20,22,26,.45);letter-spacing:.1em">NOW</div>`;
    const pill = el("div", "", wrap);
    pill.style.cssText = "margin:44px auto 0;width:max-content;padding:20px 40px;border-radius:999px;border:1px solid rgba(255,255,255,.3);" +
      "font:500 26px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory);";
    pill.textContent = P.follow;
    return { veil, wrap, l1: h.querySelector(".l1 span"), l2: h.querySelector(".l2 span"), box, ty: box.querySelector(".ty"),
             post: box.querySelector(".post"), heart, dm, pill };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const fin = clamp(lt / 0.35);
    L.video({ blur: 26 * oCubic(fin) });
    L.cam({ s: 1 + 0.05 * oCubic(fin) });
    L.hud(false);
    s.veil.style.opacity = oCubic(fin).toFixed(3);
    const out = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    s.wrap.style.opacity = (1 - out).toFixed(3);
    const rise = (a) => `translateY(${((1 - oExpo(clamp((lt - a) / 0.45))) * 110).toFixed(2)}%)`;
    s.l1.style.transform = rise(0.1); s.l2.style.transform = rise(0.18);
    // comment box: in, type the keyword, post
    const bi = oExpo(clamp((lt - 0.3) / 0.4));
    s.box.style.opacity = bi.toFixed(3);
    s.box.style.transform = `translateY(${((1 - bi) * 40).toFixed(1)}px)`;
    const kw = String(P.keyword), nT = Math.floor(clamp((lt - 0.55) / 0.5) * kw.length + 1e-6);
    const posted = lt >= 1.15;
    const caret = !posted && Math.floor(lt * 4) % 2 === 0 ? `<span style="display:inline-block;width:3px;height:44px;vertical-align:-8px;background:var(--ivory);margin-left:4px"></span>` : "";
    s.ty.innerHTML = kw.slice(0, nT).replace(/[&<>"]/g, "") + caret;
    s.post.style.opacity = ((0.45 + 0.55 * (nT >= kw.length ? 1 : 0)) * (1 - clamp((lt - 1.2) / 0.1))).toFixed(2);
    const pb = clamp((lt - 1.15) / 0.18);
    s.box.style.transform += ` scale(${(1 - 0.03 * Math.sin(pb * Math.PI)).toFixed(4)})`;
    // heart
    const hp = clamp((lt - 1.25) / 0.35);
    s.heart.style.opacity = (hp > 0 ? 1 : 0).toString();
    s.heart.style.transform = `scale(${(hp > 0 ? oBack(hp) : 0).toFixed(3)})`;
    // DM and follow pill
    const dp = oExpo(clamp((lt - 1.55) / 0.45));
    s.dm.style.opacity = dp.toFixed(3);
    s.dm.style.transform = `translateY(${((1 - dp) * -60).toFixed(1)}px)`;
    const fp = oCubic(clamp((lt - 1.9) / 0.4));
    s.pill.style.opacity = fp.toFixed(3);
    s.pill.style.transform = `translateY(${((1 - fp) * 24).toFixed(1)}px)`;
  },
});
