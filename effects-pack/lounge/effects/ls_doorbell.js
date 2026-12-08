// Doorbell: a smart-doorbell notification drops over the gallery wall with a live fisheye view of him on the sofa,
// the bell rings, "Answer" is tapped, and the card tucks back up.
FX.def("ls_doorbell", {
  name: "Doorbell", cat: "ui",
  desc: "A smoked-glass doorbell notification drops in over the gallery wall with a live fisheye door-cam view of him on the sofa, the brass bell rings, 'Answer' is tapped with a soft ripple and the card tucks away.",
  use: "Announce an arrival, a guest, a surprise or 'guess who's here' moment; any knock-knock beat in a story.",
  needs: [],
  params: { place: "Front Door", title: "Someone's at the door", sub: "Motion · Lounge cam", time: "20:41" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -20, 0.1], ["ding-dong", 0.05, -15, 0.1], ["pv-click", 0.64, -16, 0.2], ["pv-glass", 0.68, -24, 0.2], ["pv-swipe", 0.96, -20, 0]],
  setup(L) {
    const P = this.params, D = 270;
    // barrel (fisheye) displacement map, built once
    const c = document.createElement("canvas"); c.width = c.height = D;
    const g = c.getContext("2d"), im = g.createImageData(D, D), SC = 110;
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
      const u = (x + 0.5) / D * 2 - 1, v = (y + 0.5) / D * 2 - 1, r2 = u * u + v * v, f = 0.56 + 0.44 * Math.min(1, r2);
      const dx = u * (D / 2) * (f - 1), dy = v * (D / 2) * (f - 1), i = (y * D + x) * 4;
      im.data[i] = clamp(128 + dx / SC * 255, 0, 255); im.data[i + 1] = clamp(128 + dy / SC * 255, 0, 255); im.data[i + 2] = 128; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0);
    const map = c.toDataURL("image/png");
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:100px;top:376px;width:840px;height:330px;transform-origin:50% 0;";
    w.innerHTML = `
      <svg width="0" height="0" style="position:absolute"><filter id="lsDbFish" filterUnits="userSpaceOnUse" x="0" y="0" width="${D}" height="${D}" color-interpolation-filters="sRGB">
        <feImage href="${map}" x="0" y="0" width="${D}" height="${D}" preserveAspectRatio="none" result="m"/>
        <feDisplacementMap in="SourceGraphic" in2="m" scale="${SC}" xChannelSelector="R" yChannelSelector="G"/></filter></svg>
      <div class="card glass" style="position:absolute;inset:0;border-radius:34px;background:linear-gradient(160deg,rgba(43,34,25,.78),rgba(22,16,11,.74));overflow:hidden">
        <div class="sh" style="position:absolute;top:-60px;bottom:-60px;width:200px;background:linear-gradient(90deg,transparent,rgba(255,240,215,.08),transparent);transform:skewX(-16deg)"></div></div>
      <div class="cam" style="position:absolute;left:30px;top:30px;width:${D}px;height:${D}px;border-radius:50%;overflow:hidden;background:#1D1611;
          box-shadow:0 0 0 1px rgba(246,238,223,.22),0 0 0 9px rgba(18,13,9,.55),0 0 0 10px rgba(227,196,142,.35),0 18px 40px rgba(20,10,3,.5)">
        <div class="fish" style="position:absolute;left:0;top:0;width:${D}px;height:${D}px;filter:url(#lsDbFish)">
          <div class="fr" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div></div>
        <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 50%,transparent 52%,rgba(18,9,3,.55) 88%,rgba(18,9,3,.85) 100%)"></div>
        <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 34% 26%,rgba(255,240,215,.22),transparent 40%)"></div>
        <div class="live" style="position:absolute;left:0;right:0;top:20px;text-align:center;font:700 16px var(--mono);letter-spacing:.24em;color:var(--ivory)">
          <span class="ld" style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ivory);margin-right:8px;vertical-align:2px"></span>LIVE</div>
        <div class="ts" style="position:absolute;left:0;right:0;bottom:36px;text-align:center;font:500 18px var(--mono);letter-spacing:.16em;color:rgba(246,238,223,.8)"></div>
      </div>
      <div style="position:absolute;left:336px;top:34px;right:30px;display:flex;align-items:center;gap:14px">
        <div class="bell" style="width:46px;height:46px;border-radius:14px;background:linear-gradient(180deg,#3A2E22,#221A13);border:1px solid var(--hair);display:flex;align-items:center;justify-content:center;transform-origin:50% 20%">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#E3C48E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 18 V11.5 a7 7 0 0 1 14 0 V18 l2 2 H4 z"/><path d="M10.5 22.5 a2.6 2.6 0 0 0 5 0"/><path d="M13 3.2 v1.4"/></svg></div>
        <div style="font:500 21px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--bone)">${P.place}</div>
        <div style="margin-left:auto;font:500 20px var(--mono);letter-spacing:.14em;color:var(--faint)">NOW</div>
      </div>
      <div class="rg" style="position:absolute;left:359px;top:57px;width:0;height:0"></div>
      <div class="ti" style="position:absolute;left:336px;top:100px;font:400 50px/1.02 var(--serif);color:var(--ivory);letter-spacing:-.01em;white-space:nowrap">${P.title.replace(/(\S+)$/, "<i>$1</i>")}</div>
      <div style="position:absolute;left:338px;top:164px;font:600 22px var(--sans);color:var(--muted)">${P.sub}</div>
      <div style="position:absolute;left:336px;top:226px;right:30px;display:flex;gap:14px">
        <div class="ans" style="position:relative;flex:1.05;height:72px;border-radius:999px;background:linear-gradient(180deg,#FFAA55,#F08A2C);color:#2A1607;display:flex;align-items:center;justify-content:center;gap:12px;font:700 25px var(--sans);
            box-shadow:0 10px 26px rgba(255,154,60,.28),inset 0 1px 0 rgba(255,255,255,.4);overflow:hidden">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2A1607" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>
          <span class="al">Answer</span>
          <div class="rip" style="position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;background:rgba(255,246,230,.55)"></div></div>
        <div style="flex:1;height:72px;border-radius:999px;border:1.5px solid rgba(246,238,223,.28);background:rgba(246,238,223,.06);display:flex;align-items:center;justify-content:center;font:600 24px var(--sans);color:var(--ivory)">Quick Reply</div>
      </div>`;
    const rg = w.querySelector(".rg"), rings = [0, 1].map(() => { const r = el("div", "abs", rg);
      r.style.cssText = "left:-23px;top:-23px;width:46px;height:46px;border-radius:16px;border:1.5px solid rgba(227,196,142,.8)"; return r; });
    const q = (c) => w.querySelector(c);
    L.need(map);
    return { w, map, fr: q(".fr"), fish: q(".fish"), sh: q(".sh"), bell: q(".bell"), rings, ans: q(".ans"), rip: q(".rip"), al: q(".al"),
      ts: q(".ts"), ld: q(".ld"), time: P.time };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.need(s.map);
    // drop in from above the wall, tuck back up on exit
    const pin = spring(lt, 0.62, 15), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const y = (1 - pin) * -56 - ex * 40, sc = lerp(0.9, 1, clamp(pin)) - ex * 0.08;
    fx(s.w, clamp(lt / 0.09) * (1 - ex), (1 - clamp(lt / 0.1)) * 6 + ex * 8, `translateY(${y.toFixed(1)}px) scale(${sc.toFixed(4)})`);
    // live door-cam: frames him from chest up, connects with a short push-in
    L.frameEl(s.fr);
    const zin = oCubic(clamp((lt - 0.04) / 0.4)), S = lerp(0.3, 0.335, zin);
    const cx = 585, cy = 1050;
    s.fr.style.transform = `translate(${(135 - cx * S).toFixed(1)}px,${(135 - cy * S).toFixed(1)}px) scale(${S.toFixed(4)})`;
    s.fish.style.opacity = clamp((lt - 0.06) / 0.16).toFixed(3);
    const sec = 7 + Math.floor(lt);
    txt(s.ts, `${s.time}:${String(sec).padStart(2, "0")}`);
    s.ld.style.opacity = (Math.floor(lt * 4) % 2 ? 0.3 : 1).toFixed(2);
    // the bell rings: decaying swing + two brass rings
    const bl = lt - 0.06, sw = bl > 0 ? Math.sin(bl * 34) * 16 * Math.exp(-bl * 4.2) : 0;
    s.bell.style.transform = `rotate(${sw.toFixed(2)}deg)`;
    s.rings.forEach((r, i) => { const a = clamp((lt - 0.08 - i * 0.18) / 0.55);
      r.style.opacity = (a > 0 ? (1 - a) * 0.9 : 0).toFixed(3); r.style.transform = `scale(${(1 + oCubic(a) * 1.4).toFixed(3)})`; });
    // tap on Answer
    const tp = lt - 0.64, press = tp > 0 ? Math.sin(Math.PI * clamp(tp / 0.16)) : 0;
    s.ans.style.transform = `scale(${(1 - press * 0.05).toFixed(4)})`;
    const ra = clamp(tp / 0.4);
    s.rip.style.opacity = (tp > 0 ? (1 - ra) * 0.8 : 0).toFixed(3);
    s.rip.style.transform = `scale(${(oCubic(ra) * 22).toFixed(2)})`;
    txt(s.al, tp > 0.12 ? "Connecting" : "Answer");
    const shp = ioCubic(clamp((lt - 0.2) / 0.6));
    s.sh.style.left = lerp(-260, 900, shp).toFixed(1) + "px"; s.sh.style.opacity = Math.sin(Math.PI * shp).toFixed(3);
  },
});
