// Picture Dive: a framed portrait of the live shot appears on the wall behind him; the camera dives into it
// until the picture becomes the frame. Every layer is re-laid-out each frame (no bitmap scaling), so the
// picture lands pin-sharp and identical to the live shot.
FX.def("picture-dive", {
  name: "Picture Dive", cat: "frame",
  desc: "A matted, framed picture of the live shot hangs on the wall behind the speaker, then the camera dives straight into it, frame within frame, and lands back on the full shot.",
  use: "Transitions, 'let's go deeper' and story-within-a-story moments, or to loop a scene into itself.",
  needs: ["cut"],
  params: { caption: "SELF-PORTRAIT, LIVE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.04, -19], ["pv-riser", 0.18, -20], ["pv-whoosh", 0.5, -14], ["pv-thump", 0.96, -13]],
  setup(L) {
    const P = { x: 82, y: 444, w: 180, h: 320 };   // picture aperture in world px (9:16)
    const box = el("div", "abs", L.OV); box.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const foot = el("div", "abs", box);
    const pic = el("div", "abs", box);            // frame + mat + aperture
    pic.style.cssText = "background:#0B0B0C;box-shadow:0 30px 60px rgba(0,0,0,.6), 0 6px 16px rgba(0,0,0,.4);";
    const mat = el("div", "abs", pic); mat.style.background = "linear-gradient(160deg,#F2EDE3,#DDD5C6)";
    const ap = el("div", "abs", mat); ap.style.cssText += ";overflow:hidden;box-shadow:inset 0 2px 6px rgba(0,0,0,.35);";
    const inner = el("div", "abs", ap); inner.style.cssText = "left:0;top:0;width:100%;height:100%;";
    const mini = el("div", "abs", ap); mini.style.cssText = "background:#0B0B0C;";   // Droste: the picture inside the picture
    const miniIn = el("div", "abs", mini);
    const glare = el("div", "abs", ap);
    glare.style.cssText = "left:-60%;top:0;width:60%;height:100%;background:linear-gradient(100deg, transparent, rgba(255,255,255,.16), transparent);transform:skewX(-18deg);";
    const per = el("div", "person", box);
    const cap = el("div", "abs", box);
    cap.style.cssText = "font:500 20px var(--mono);letter-spacing:.18em;color:var(--bone);white-space:nowrap;";
    cap.textContent = String(this.params.caption);
    return { P, box, foot, pic, mat, ap, inner, mini, miniIn, glare, per, cap, fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt, P = s.P;
    if (!s.fit && s.cap.offsetWidth) {   // a longer caption shrinks to sit under the frame (measured once fonts are loaded); default untouched
      s.fit = 1; const w = s.cap.offsetWidth;
      if (w > 320) s.cap.style.fontSize = `${(20 * 320 / w).toFixed(2)}px`;
    }
    const D0 = 0.24, D1 = 0.94;
    const landed = lt >= D1;
    if (landed) {
      vis(s.box, false);
      // landing settle on the live shot
      const q = lt - D1; L.cam({ s: 1 + 0.035 * Math.exp(-q * 14) * Math.cos(q * 20) * clamp(1 - q / 0.25) });
      return;
    }
    vis(s.box, true);
    L.video({ hide: true });
    const u = ioCubic(clamp((lt - D0) / (D1 - D0)));
    const Send = 1080 / P.w, sc = Math.exp(Math.log(Send) * u);
    const v = Math.sqrt((sc - 1) / (Send - 1));
    const pcx = P.x + P.w / 2, pcy = P.y + P.h / 2;
    const Cx = lerp(pcx, 540, v), Cy = lerp(pcy, 960, v);
    const R = (x, y, w, h) => [Cx + (x - pcx) * sc, Cy + (y - pcy) * sc, w * sc, h * sc];
    const put = (e, r) => { e.style.left = r[0].toFixed(2) + "px"; e.style.top = r[1].toFixed(2) + "px"; e.style.width = r[2].toFixed(2) + "px"; e.style.height = r[3].toFixed(2) + "px"; };
    const full = R(0, 0, 1080, 1920);
    put(s.foot, full); L.frameEl(s.foot); s.foot.style.backgroundSize = `${full[2].toFixed(2)}px ${full[3].toFixed(2)}px`;
    const speed = Math.sin(u * Math.PI);
    s.foot.style.filter = `blur(${(speed * 3 * (lt > D0 ? 1 : 0)).toFixed(2)}px) brightness(${(1 - 0.3 * k.inn(0.2) * (1 - u)).toFixed(3)})`;
    // picture appears on the wall (scale + fade), then rides the dive
    const ap = spring(lt - 0.02, 0.7, 14);
    const M = 22, F = 7;
    put(s.pic, R(P.x - M - F, P.y - M - F, P.w + 2 * (M + F), P.h + 2 * (M + F)));
    const pr = [F * sc, F * sc, (P.w + 2 * M) * sc, (P.h + 2 * M) * sc];
    s.mat.style.left = pr[0] + "px"; s.mat.style.top = pr[1] + "px"; s.mat.style.width = pr[2] + "px"; s.mat.style.height = pr[3] + "px";
    s.ap.style.left = (M * sc) + "px"; s.ap.style.top = (M * sc) + "px"; s.ap.style.width = (P.w * sc) + "px"; s.ap.style.height = (P.h * sc) + "px";
    const aw = P.w * sc, ah = P.h * sc;
    L.frameEl(s.inner); s.inner.style.backgroundSize = `${aw.toFixed(2)}px ${ah.toFixed(2)}px`;
    // Droste level 2
    const k2 = P.w / 1080;
    const mx = (P.x - M - F) * k2 * sc, my = (P.y - M - F) * k2 * sc, mw = (P.w + 2 * (M + F)) * k2 * sc, mh = (P.h + 2 * (M + F)) * k2 * sc;
    s.mini.style.cssText = `left:${mx}px;top:${my}px;width:${mw}px;height:${mh}px;background:#0B0B0C;padding:${F * k2 * sc}px;`;
    s.miniIn.style.cssText = `left:${(F + M) * k2 * sc}px;top:${(F + M) * k2 * sc}px;width:${P.w * k2 * sc}px;height:${P.h * k2 * sc}px;box-shadow:0 0 0 ${M * k2 * sc}px #E8E1D3;`;
    L.frameEl(s.miniIn); s.miniIn.style.backgroundSize = "100% 100%";
    s.mini.style.opacity = (1 - ioCubic(clamp((u - 0.55) / 0.4))).toFixed(3);
    s.pic.style.opacity = clamp(ap * 2).toFixed(3);
    s.pic.style.transformOrigin = "50% 50%";
    s.pic.style.transform = `scale(${(0.9 + 0.1 * Math.min(ap, 1.05)).toFixed(4)})`;
    s.glare.style.transform = `translateX(${(lerp(0, 300, clamp((lt - 0.05) / 0.5))).toFixed(1)}%) skewX(-18deg)`;
    s.glare.style.opacity = (1 - u).toFixed(3);
    // person stays in front of the picture
    put(s.per, full); L.person(s.per);
    s.per.style.backgroundSize = "100% 100%";
    s.per.style.filter = `blur(${(speed * 3 * (lt > D0 ? 1 : 0)).toFixed(2)}px)`;
    // caption plaque under the frame
    const cr = R(P.x - M - F, P.y + P.h + M + F + 16, 300, 30);
    s.cap.style.left = cr[0] + "px"; s.cap.style.top = cr[1] + "px";
    s.cap.style.transform = `scale(${sc.toFixed(4)})`; s.cap.style.transformOrigin = "0 0";
    s.cap.style.opacity = (clamp((lt - 0.12) / 0.15) * (1 - clamp(u * 3))).toFixed(3);
  },
});
