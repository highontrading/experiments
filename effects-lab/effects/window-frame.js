// Window Frame: the full-screen shot shrinks into a floating desktop window (title bar, lights, live timecode) over a blurred wallpaper of itself, then expands back.
FX.def("window-frame", {
  name: "Window Frame", cat: "frame",
  desc: "The shot shrinks from full screen into a floating dark-glass desktop window with traffic lights and a live timecode, hovering over a blurred wallpaper of itself, then expands back to full screen.",
  use: "Screen-recording, 'behind the edit', software or workflow moments; or to frame a clip as a file being worked on.",
  needs: [],
  params: { title: "take_03.mov" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-glass", 0.2, -19], ["pv-click", 0.6, -22], ["pv-whip", 0.96, -18]],
  setup(L) {
    const title = String(this.params.title);
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    // a long file name shrinks (down to 15 px) and then ellipsizes to stay between the traffic lights and the timecode
    const g = document.createElement("canvas").getContext("2d"); g.font = "600 22px 'Inter Display'";
    const tw = g.measureText(title).width * 1.01, tk = tw > 260 ? Math.max(15 / 22, 260 / tw) : 1;
    const ttl = tk < 1 ? `<span style="display:inline-block;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:${(22 * tk).toFixed(1)}px">${esc(title)}</span>` : esc(title);
    const win = el("div", "abs", L.OV);
    win.style.cssText = "left:0;top:0;transform-origin:0 0;overflow:hidden;background:#0d0d0f;";
    const bar = el("div", "abs", win);
    bar.style.cssText = "left:0;top:0;right:0;height:60px;display:flex;align-items:center;padding:0 22px;gap:12px;background:linear-gradient(180deg,#232326,#18181b);border-bottom:1px solid rgba(242,237,227,.10);";
    bar.innerHTML = `
      <span style="width:16px;height:16px;border-radius:50%;background:#FF5A1F;box-shadow:inset 0 0 0 1px rgba(0,0,0,.25)"></span>
      <span style="width:16px;height:16px;border-radius:50%;background:rgba(242,237,227,.34)"></span>
      <span style="width:16px;height:16px;border-radius:50%;background:rgba(242,237,227,.18)"></span>
      <div style="position:absolute;left:0;right:0;top:0;height:60px;display:flex;align-items:center;justify-content:center;gap:12px;font:600 22px var(--sans);color:var(--ivory);letter-spacing:.01em">
        <svg width="18" height="20" viewBox="0 0 18 20"><rect x="1" y="1" width="16" height="18" rx="3" fill="none" stroke="rgba(242,237,227,.6)" stroke-width="1.6"/><path d="M7 7 L12 10 L7 13 Z" fill="rgba(242,237,227,.8)"/></svg>
        ${ttl}</div>
      <div class="tc" style="margin-left:auto;font:500 20px var(--mono);letter-spacing:.08em;color:var(--muted)">00:00:00:00</div>`;
    const content = el("div", "abs", win);
    content.style.cssText = "left:0;top:60px;width:1080px;height:1920px;transform-origin:0 0;";
    const shot = el("div", "abs", content);
    shot.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
    const vig = el("div", "abs", content);
    vig.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(120% 85% at 50% 42%, transparent 55%, rgba(0,0,0,.5) 100%);";
    const scrub = el("div", "abs", win);
    scrub.style.cssText = "left:0;right:0;bottom:0;height:120px;background:linear-gradient(180deg,transparent,rgba(0,0,0,.55));";
    scrub.innerHTML = `<div style="position:absolute;left:28px;right:28px;bottom:34px;height:4px;border-radius:2px;background:rgba(242,237,227,.22)">
        <div class="pr" style="position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:2px;background:var(--ivory);transform-origin:0 50%"></div>
        <div class="kn" style="position:absolute;top:-6px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:var(--ivory);box-shadow:0 2px 8px rgba(0,0,0,.5)"></div></div>
      <div style="position:absolute;left:28px;bottom:52px;font:500 20px var(--mono);letter-spacing:.08em;color:var(--ivory)">▶&nbsp;&nbsp;<span class="ct">0:09</span> <span style="color:var(--muted)">/ 0:15</span></div>`;
    const rim = el("div", "abs", L.OV);
    rim.style.cssText = "left:0;top:0;transform-origin:0 0;border:1px solid rgba(242,237,227,.22);pointer-events:none;";
    const shadow = el("div", "abs", L.OV);
    shadow.style.cssText = "left:0;top:0;transform-origin:0 0;background:rgba(0,0,0,.7);filter:blur(40px);";
    L.OV.insertBefore(shadow, win);
    return { scrub, pr: scrub.querySelector('.pr'), kn: scrub.querySelector('.kn'), ct: scrub.querySelector('.ct'), vig, win, bar, content, shot, rim, shadow, tc: bar.querySelector(".tc") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const inn = oExpo(clamp(lt / 0.42));
    const out = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    const a = inn * (1 - out);                       // 0 = full screen, 1 = windowed
    const SC = 0.64, BAR = 60;
    const sc = lerp(1, SC, a);
    const cw = 1080 * sc, chh = 1920 * sc, ww = cw, wh = chh + BAR;
    // gentle drift while floating
    const drift = Math.sin(clamp((lt - 0.2) / 0.8) * Math.PI) * a;
    const x = lerp(0, (1080 - ww) / 2, a) + 6 * drift;
    const y = lerp(-BAR, 372, a) - 10 * drift;
    const rad = 28 * a;
    if (lt >= d) { vis(s.win, false); vis(s.rim, false); vis(s.shadow, false); return; }
    vis(s.win, true); vis(s.rim, true); vis(s.shadow, true);
    L.frameEl(s.shot);
    L.video({ blur: 34 * a, filter: `brightness(${(1 - 0.32 * a).toFixed(3)}) saturate(${(1 - 0.2 * a).toFixed(3)})` });
    L.cam({ s: 1 + 0.12 * a, ox: 540, oy: 960 });   // wallpaper fills the edges despite the blur
    L.grade({ vignette: 1 });
    Object.assign(s.win.style, { left: x.toFixed(2) + "px", top: y.toFixed(2) + "px", width: ww.toFixed(2) + "px", height: wh.toFixed(2) + "px", borderRadius: rad.toFixed(2) + "px" });
    s.vig.style.opacity = a.toFixed(3);
    s.content.style.transform = `scale(${sc.toFixed(5)})`;
    Object.assign(s.rim.style, { left: x.toFixed(2) + "px", top: y.toFixed(2) + "px", width: ww.toFixed(2) + "px", height: wh.toFixed(2) + "px", borderRadius: rad.toFixed(2) + "px", opacity: a.toFixed(3) });
    Object.assign(s.shadow.style, { left: (x + 10).toFixed(2) + "px", top: (y + 50).toFixed(2) + "px", width: (ww - 20).toFixed(2) + "px", height: wh.toFixed(2) + "px", borderRadius: rad.toFixed(2) + "px", opacity: (a * 0.9).toFixed(3) });
    // live timecode
    const T = 9 * 3600 * 0 + k.t + 128.4;
    const fr = Math.floor((T % 1) * 24), ss = Math.floor(T) % 60, mm = Math.floor(T / 60) % 60;
    txt(s.tc, `00:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}:${String(fr).padStart(2, "0")}`);
    s.tc.style.color = "var(--muted)";
    // scrubber runs while the window floats
    const sp = lerp(0.58, 0.74, clamp(lt / d));
    s.pr.style.transform = `scaleX(${sp.toFixed(4)})`; s.kn.style.left = (sp * 100).toFixed(2) + "%";
    s.scrub.style.opacity = clamp((a - 0.6) / 0.4).toFixed(3);
    txt(s.ct, `0:${String(Math.floor(k.t)).padStart(2, "0")}`);
  },
});
