// Post Card: the camera makes room and a glass Instagram post springs up beside him; a double-tap lands an ember heart and the likes roll.
FX.def("post-card", {
  name: "Post Card", cat: "ui",
  desc: "The shot dollies aside as a dark-glass Instagram post springs up beside the speaker, showing a black-and-white still of them; a double-tap blooms an ember heart and the like count rolls up.",
  use: "Social proof, 'this post did numbers', or teasing a feed post or carousel from the same shoot.",
  needs: [],
  params: { handle: "vibe.fx", location: "Studio 04 · Berlin", likes: 12480, caption: "off-white, on purpose." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -15, 0.3], ["pv-pop", 0.2, -22, 0.3], ["heart-pop", 0.44, -13, 0.3], ["pv-tick2", 0.56, -22, 0.3], ["pv-whip", 1.0, -19, 0.3]],
  setup(L) {
    const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const P = { handle: esc(this.params.handle), location: esc(this.params.location), likes: Math.round(+this.params.likes) || 0, caption: esc(this.params.caption) };
    const ini = esc((String(this.params.handle).match(/[^@\s]/) || ["v"])[0]);
    // the room continues past the right edge (mirrored plate) so the dolly never reveals black
    const ext = el("div", "abs", L.BG);
    ext.style.cssText = `left:1080px;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/1080px 1920px;transform:scaleX(-1);transform-origin:50% 50%`;
    L.need(L.plateUrl);
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:470px;top:600px;width:490px;border-radius:30px;background:rgba(14,14,16,.78);overflow:hidden;transform-origin:50% 100%;";
    const ic = (d, w = 44) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="#F2EDE3" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:16px;padding:20px 22px">
        <div style="width:58px;height:58px;border-radius:50%;padding:3px;background:conic-gradient(from 200deg,#FF5A1F,#C9A46A,#FF5A1F)">
          <div style="width:100%;height:100%;border-radius:50%;border:3px solid #111;background:linear-gradient(140deg,#2B2B2F,#151517);display:flex;align-items:center;justify-content:center;font:italic 400 30px var(--serif);color:var(--ivory)">${ini}</div></div>
        <div style="flex:1;line-height:1.15;min-width:0"><div class="hd" style="font:600 26px var(--sans);color:var(--ivory);white-space:nowrap">${P.handle}</div>
          <div class="lc" style="font:500 20px var(--sans);color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${P.location}</div></div>
        <div style="font:700 26px var(--sans);color:var(--muted);letter-spacing:.1em">···</div></div>
      <div class="img" style="position:relative;width:490px;height:580px;overflow:hidden;background:#111">
        <div class="ph" style="position:absolute;left:0;top:0;width:490px;height:580px;background-repeat:no-repeat"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 70%,rgba(0,0,0,.25))"></div>
        <div class="big" style="position:absolute;left:245px;top:330px;width:0;height:0">
          <svg width="160" height="146" viewBox="0 0 24 22" style="position:absolute;left:-80px;top:-73px;filter:drop-shadow(0 14px 30px rgba(0,0,0,.45))"><defs><linearGradient id="pcH" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FF7A45"/><stop offset="1" stop-color="#F04A12"/></linearGradient></defs><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="url(#pcH)"/></svg></div>
        <div style="position:absolute;right:18px;top:18px;font:500 20px var(--mono);letter-spacing:.12em;color:var(--ivory);background:rgba(10,10,11,.55);padding:6px 12px;border-radius:999px">1/4</div>
      </div>
      <div style="display:flex;align-items:center;gap:22px;padding:18px 20px 6px">
        <div class="hk" style="transform-origin:50% 55%">${ic('<path class="hp" d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z"/>')}</div>
        ${ic('<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z"/>')}
        ${ic('<path d="M22 3 9.5 13.5M22 3l-7 18-5.5-7.5L2 9z"/>')}
        <div style="flex:1"></div>
        ${ic('<path d="M6 3h12v18l-6-4.5L6 21z"/>')}</div>
      <div style="padding:8px 24px 26px">
        <div style="font:600 25px var(--sans);color:var(--ivory)"><span class="lk" style="font-variant-numeric:tabular-nums">${fmt(P.likes)}</span> likes</div>
        <div class="cp" style="font:500 24px var(--sans);color:var(--bone);margin-top:8px;white-space:nowrap"><b style="font-weight:700;color:var(--ivory)">${P.handle}</b>&nbsp; ${P.caption}</div>
        <div style="font:500 20px var(--mono);letter-spacing:.14em;color:var(--faint);margin-top:12px">2 MINUTES AGO</div></div>`;
    return { card, ph: card.querySelector(".ph"), big: card.querySelector(".big"), hk: card.querySelector(".hk"), hp: card.querySelector(".hp"),
      lk: card.querySelector(".lk"), P, hd: card.querySelector(".hd"), cp: card.querySelector(".cp"), fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (!s.fit && s.cp.offsetWidth) {   // long handle / caption shrink (caption then ellipsizes) once fonts are loaded; defaults untouched
      s.fit = 1;
      const hw = s.hd.scrollWidth, hmax = s.hd.offsetWidth;
      if (hw > hmax) s.hd.style.fontSize = `${Math.max(18, 26 * hmax / hw).toFixed(1)}px`;
      if (hw > hmax * 26 / 18) { s.hd.style.overflow = "hidden"; s.hd.style.textOverflow = "ellipsis"; }
      const cw = s.cp.scrollWidth;
      if (cw > 442) { s.cp.style.fontSize = `${Math.max(19, 24 * 442 / cw).toFixed(1)}px`; s.cp.style.overflow = "hidden"; s.cp.style.textOverflow = "ellipsis"; }
    }
    // camera dollies left to make room, returns before t1
    const dol = Math.min(oExpo(clamp(lt / 0.42)), 1 - ioCubic(clamp((k.t - (k.t1 - 0.26)) / 0.26)));
    L.cam({ x: -190 * dol, s: 1 + 0.03 * dol });
    // card springs up with a slight 3D settle
    const sp = spring(lt - 0.03, 0.62, 13);
    const ex = k.out(0.2, iCubic);
    const y = (1 - sp) * 560 + ex * 260, rx = (1 - sp) * 22 - ex * 8, sc = 0.94 + 0.06 * sp - ex * 0.06;
    fx(s.card, Math.min(clamp(sp * 2.2), 1 - ex), ex * 12 + (1 - clamp(sp * 1.6)) * 6,
      `perspective(1600px) translateY(${y.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateZ(${((1 - sp) * 3 + ex * 2).toFixed(2)}deg) scale(${sc.toFixed(4)})`);
    // the post image: a black-and-white still of him, cropped to the upper body
    L.frameEl(s.ph, 300);
    s.ph.style.backgroundSize = "760px 1351px";
    s.ph.style.backgroundPosition = `-134px ${(-150 - 16 * oCubic(clamp(lt / 1.2))).toFixed(1)}px`;
    s.ph.style.filter = "grayscale(1) contrast(1.12) brightness(1.06)";
    // double-tap heart
    const hp = lt - 0.42;
    const hs = hp < 0 ? 0 : spring(hp, 0.42, 20) * (1 - iCubic(clamp((hp - 0.34) / 0.18)));
    const hl = clamp((hp - 0.34) / 0.18);
    fx(s.big, hp < 0 ? 0 : 1 - hl, 0, `translateY(${(-hl * 60).toFixed(1)}px) scale(${Math.max(0, hs).toFixed(3)})`);
    // like icon fills, count rolls
    const liked = lt > 0.47;
    s.hp.setAttribute("fill", liked ? "#FF5A1F" : "none"); s.hp.setAttribute("stroke", liked ? "#FF5A1F" : "#F2EDE3");
    s.hk.style.transform = `scale(${(1 + 0.35 * Math.sin(clamp((lt - 0.47) / 0.16) * Math.PI)).toFixed(3)})`;
    const n = Math.round(s.P.likes + 1 + 46 * oCubic(clamp((lt - 0.47) / 0.55))) - (liked ? 0 : 1);
    txt(s.lk, fmt(liked ? n : s.P.likes));
  },
});
