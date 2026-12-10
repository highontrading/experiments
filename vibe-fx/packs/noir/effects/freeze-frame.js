// Freeze Frame: a shutter snaps, the shot freezes with a flash, drains a little colour and settles back into
// a bordered print with a timecode, then springs back to full frame and resumes.
FX.def("freeze-frame", {
  name: "Freeze Frame", cat: "camera",
  desc: "A shutter snaps and flashes, the shot freezes mid-gesture, loses a touch of colour and pulls back into an ivory-bordered print with crop marks and a live timecode, then springs back and resumes.",
  use: "Record-scratch beats, 'yep, that's me' intros, or any moment you want to pause and point at.",
  needs: [],
  params: { label: "FREEZE" },
  pre: 0.02, post: 0.1,
  sfx: [["shutter", 0.01, -12], ["pv-thump", 0.06, -17], ["pv-whoosh", 0.12, -22], ["pv-tick2", 0.5, -22], ["pv-reverse", 0.86, -19]],
  setup(L) {
    const shutA = el("div", "abs", L.OV), shutB = el("div", "abs", L.OV);
    shutA.style.cssText = "left:0;top:0;width:1080px;height:960px;background:#050506;";
    shutB.style.cssText = "left:0;top:960px;width:1080px;height:960px;background:#050506;";
    const flash = el("div", "abs", L.OV); flash.style.cssText = "inset:0;background:#FFF8EE;";
    // the print: a frame-sized box we transform exactly like the camera
    const print = el("div", "abs", L.OV);
    print.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const border = el("div", "abs", print);
    border.style.cssText = "left:-16px;top:-16px;right:-16px;bottom:-16px;border:16px solid #F2EDE3;border-radius:4px;box-shadow:0 40px 120px rgba(0,0,0,.75), 0 10px 30px rgba(0,0,0,.5);";
    const marks = el("div", "abs", print);
    marks.style.cssText = "inset:0;";
    marks.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;inset:0"><g fill="none" stroke="#F2EDE3" stroke-width="3" opacity=".9">
      <path d="M60 420 V380 H100 M1020 420 V380 H980 M60 1500 V1540 H100 M1020 1500 V1540 H980"/></g>
      <g stroke="#F2EDE3" stroke-width="2" opacity=".5"><path d="M520 960 H560 M540 940 V980"/></g></svg>`;
    const tc = el("div", "abs", print);
    tc.style.cssText = "left:60px;top:1568px;font:500 26px var(--mono);letter-spacing:.14em;color:var(--ivory);white-space:nowrap;display:flex;align-items:center;gap:16px;";
    tc.innerHTML = `<span style="display:inline-flex;gap:6px"><i style="width:7px;height:24px;background:var(--ember);display:block"></i><i style="width:7px;height:24px;background:var(--ember);display:block"></i></span><span class="t"></span>`;
    const tag = el("div", "abs", print);
    tag.style.cssText = "right:60px;top:1568px;font:700 26px var(--mono);letter-spacing:.3em;color:var(--ink);background:var(--ivory);padding:6px 10px 6px 16px;border-radius:4px;white-space:nowrap;";
    const label = String(this.params.label);
    tag.textContent = label;
    // longer labels shrink to fit beside the timecode (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (t) => { cx2.font = "700 26px Mono"; return cx2.measureText(t).width + [...t].length * 7.8; };
    const fitAll = () => { const w = tw(label), lim = Math.max(440, tw("FREEZE")); if (w > lim) tag.style.fontSize = (26 * lim / w).toFixed(2) + "px"; };
    return { shutA, shutB, flash, print, border, marks, tc, tcT: tc.querySelector(".t"), tag, fitAll };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt;
    const frozen = lt >= 0.05 && lt < 1.1;
    const fz = Math.floor((k.t0 + 0.05) * SF);
    if (frozen) L.foot(fz);
    // shutter blades snap shut for two frames, then open on the frozen frame
    const sh = lt < 0 ? 0 : lt < 0.03 ? oCubic(lt / 0.03) : lt < 0.05 ? 1 : 1 - oExpo(clamp((lt - 0.05) / 0.09));
    vis(s.shutA, sh > 0.001); vis(s.shutB, sh > 0.001);
    s.shutA.style.transform = `translateY(${(-960 * (1 - sh)).toFixed(1)}px)`;
    s.shutB.style.transform = `translateY(${(960 * (1 - sh)).toFixed(1)}px)`;
    const fl = lt >= 0.05 ? Math.exp(-(lt - 0.05) * 16) : 0;
    vis(s.flash, fl > 0.01); s.flash.style.opacity = (0.72 * fl).toFixed(3);
    // pull back into a print, hold with a slow drift, spring back
    const inP = spring(lt - 0.1, 0.78, 13);
    const back = ioCubic(clamp((lt - 0.9) / 0.26));
    const amt = inP * (1 - back);
    const sc = 1 - 0.13 * amt - 0.012 * clamp((lt - 0.3) / 0.6) * (1 - back);
    const rot = -1.6 * amt;
    const ty = -26 * amt;
    const ox = 540, oy = 960;
    if (amt > 0.0005) L.cam({ s: sc, r: rot, y: ty, ox, oy });
    const T = `translate(${ox}px,${(oy + ty).toFixed(2)}px) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(5)}) translate(${-ox}px,${-oy}px)`;
    s.print.style.transform = T;
    const po = clamp(amt * 3);
    vis(s.print, po > 0.002);
    s.border.style.opacity = po.toFixed(3);
    // colour drains while frozen
    const dr = frozen ? clamp((lt - 0.05) / 0.2) * (1 - back) : 0;
    if (dr > 0) L.video({ filter: `saturate(${(1 - 0.5 * dr).toFixed(3)}) contrast(${(1 + 0.06 * dr).toFixed(3)}) brightness(${(1 + 0.03 * dr).toFixed(3)})` });
    // overlays inside the print
    const ov = clamp((lt - 0.2) / 0.18) * (1 - clamp((lt - 0.86) / 0.12));
    fx(s.marks, ov, 0);
    fx(s.tc, ov, 0, `translateY(${((1 - oCubic(ov)) * 14).toFixed(1)}px)`);
    const tagIn = spring(lt - 0.3, 0.6, 18);
    fx(s.tag, lt > 0.3 ? clamp(tagIn * 2) * (1 - clamp((lt - 0.86) / 0.1)) : 0, 0, `scale(${(0.8 + 0.2 * tagIn).toFixed(3)}) rotate(${((1 - tagIn) * 6).toFixed(2)}deg)`);
    // timecode: the frozen frame, then the live clock ticking past it in the frame counter
    const f30 = Math.floor((k.t0 + 0.05) * 30);
    const live = Math.floor(k.t * 30);
    const ff = (n) => `00:00:${String(Math.floor(n / 30)).padStart(2, "0")}:${String(n % 30).padStart(2, "0")}`;
    txt(s.tcT, `${ff(f30)}\u2003+${String(Math.max(0, live - f30)).padStart(2, "0")}F`);
  },
});
