// Up Next: a smoked-glass "Up next" card slides in at the lower right with a live thumbnail and an amber countdown ring;
// when the ring completes the thumbnail expands to fill the screen and lands seamlessly back on the live shot.
FX.def("ls_up-next", {
  name: "Up Next", cat: "ui",
  desc: "A smoked-glass 'Up next' card slides in at the corner with a live thumbnail of him and an amber countdown ring; when the ring closes, the thumbnail expands to full screen and lands seamlessly on the live shot.",
  use: "Teasing the next part or episode, series content, 'stay for the next one' moments, and chapter transitions.",
  needs: [],
  params: { title: "The quiet hour", meta: "EP 15 · 12 MIN" },
  pre: 0.02, post: 0.04,
  sfx: [["pv-swipe", 0.0, -18, 0.4], ["pv-tick", 0.2, -24, 0.4], ["pv-tick", 0.38, -24, 0.4], ["pv-tick", 0.56, -24, 0.4], ["pv-pop2", 0.7, -19, 0.4], ["pv-whoosh", 0.72, -17, 0.1], ["pv-thump", 1.0, -19, 0]],
  setup(L) {
    const P = this.params;
    const CX = 436, CY = 1270, CW = 494, CH = 210;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:${CX}px;top:${CY}px;width:${CW}px;height:${CH}px;border-radius:28px;
      background:linear-gradient(180deg,rgba(40,30,21,.72),rgba(22,16,11,.84));border:1px solid rgba(246,238,223,.16);
      backdrop-filter:blur(24px) saturate(1.2);-webkit-backdrop-filter:blur(24px) saturate(1.2);box-shadow:0 34px 80px rgba(20,10,3,.55),inset 0 1px 0 rgba(255,240,215,.12);`;
    const TX = CX + 18, TY = CY + 18, TW = 232, TH = 174;
    const txtb = el("div", "abs", card);
    txtb.style.cssText = `left:${TW + 40}px;top:24px;width:${CW - TW - 58}px;`;
    txtb.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font:700 20px var(--mono);letter-spacing:.2em;color:var(--sage)"><span>UP NEXT</span><span class="cd" style="color:var(--amber)">3</span></div>
      <div class="serif" style="font-size:44px;line-height:1.02;margin-top:14px;color:var(--ivory)">${P.title.replace(/(\S+)$/, "<i>$1</i>")}</div>
      <div style="margin-top:12px;font:500 20px var(--mono);letter-spacing:.06em;color:var(--muted);white-space:nowrap">${P.meta}</div>`;
    const th = el("div", "abs", L.OV);
    th.style.cssText = `left:${TX}px;top:${TY}px;width:${TW}px;height:${TH}px;overflow:hidden;background-repeat:no-repeat;`;
    const dim = el("div", "abs", th); dim.style.cssText = "inset:0;background:rgba(18,13,9,.28);";
    const ring = el("div", "abs", th);
    ring.style.cssText = `left:50%;top:50%;width:84px;height:84px;margin:-42px 0 0 -42px;`;
    ring.innerHTML = `<svg width="84" height="84" viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" fill="rgba(18,13,9,.45)" stroke="rgba(246,238,223,.28)" stroke-width="4"/>
      <circle class="rg" cx="42" cy="42" r="36" fill="none" stroke="#FF9A3C" stroke-width="4" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" transform="rotate(-90 42 42)"/>
      <path d="M35 29 L57 42 L35 55 Z" fill="#F6EEDF"/></svg>`;
    return { card, txtb, cd: txtb.querySelector(".cd"), th, dim, ring, rg: ring.querySelector(".rg"), T: { x: TX, y: TY, w: TW, h: TH }, CX, CY };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ein = oExpo(clamp(lt / 0.32));
    const slide = (1 - ein) * 520;
    // countdown ring 0.14 -> 0.7
    const rp = clamp((lt - 0.14) / 0.56);
    s.rg.setAttribute("stroke-dashoffset", (1 - rp).toFixed(4));
    txt(s.cd, String(Math.max(1, 3 - Math.floor(rp * 3))));
    // expansion 0.72 -> end
    const e = ioQuint(clamp((lt - 0.72) / (d - 0.74)));
    const card_a = 1 - oCubic(clamp((lt - 0.7) / 0.14));
    fx(s.card, Math.min(1, ein * 1.4) * card_a, 0, `translateX(${slide.toFixed(1)}px) scale(${(1 - 0.04 * (1 - card_a)).toFixed(4)})`);
    const T = s.T;
    const x = lerp(T.x + slide, 0, e), y = lerp(T.y, 0, e), w = lerp(T.w, 1080, e), h = lerp(T.h, 1920, e);
    const on = lt < d;
    vis(s.th, on);
    if (!on) return;
    s.th.style.left = x.toFixed(2) + "px"; s.th.style.top = y.toFixed(2) + "px";
    s.th.style.width = w.toFixed(2) + "px"; s.th.style.height = h.toFixed(2) + "px";
    s.th.style.borderRadius = lerp(18, 0, e).toFixed(2) + "px";
    s.th.style.opacity = Math.min(1, ein * 1.4).toFixed(3);
    s.th.style.boxShadow = e > 0.99 ? "none" : `0 ${(10 + 30 * e).toFixed(1)}px ${(24 + 60 * e).toFixed(1)}px rgba(20,10,3,${(0.4 * (1 - e)).toFixed(3)})`;
    // crop: face-centred -> full frame
    const cw = lerp(500, 1080, e), ch = cw * h / w;
    const ccx = lerp(552, 540, e), ccy = lerp(905, 960, e);
    const sc = w / cw;
    const url = L.srcUrl(k.ft); L.need(url);
    if (s.th.dataset.u !== url) { s.th.style.backgroundImage = `url("${url}")`; s.th.dataset.u = url; }
    s.th.style.backgroundSize = `${(1080 * sc).toFixed(2)}px ${(1920 * sc).toFixed(2)}px`;
    s.th.style.backgroundPosition = `${(-(ccx - cw / 2) * sc).toFixed(2)}px ${(-(ccy - ch / 2) * sc).toFixed(2)}px`;
    const chrome = 1 - oCubic(clamp((lt - 0.7) / 0.12));
    s.dim.style.opacity = chrome.toFixed(3); s.ring.style.opacity = chrome.toFixed(3);
    s.ring.style.transform = `scale(${(1 + 0.12 * Math.sin(Math.PI * clamp((lt - 0.66) / 0.1))).toFixed(3)})`;
  },
});
