// Pan and Scan: graphite letterbox bars close the frame to a 2.39:1 scope band, the shot punches in and pans sideways like a
// widescreen film being scanned for a narrow screen (a copper scan window tracks it on a mini map), then everything opens back.
FX.def("sc_pan-scan", {
  name: "Pan and Scan", cat: "camera",
  desc: "Graphite letterbox bars slide in to a 2.39:1 scope band and the shot glides sideways like a widescreen film being scanned, with a copper scan window tracking the move on a mini map and a running timecode, then the bars open back up.",
  use: "Cinematic beats, film references, 'widescreen moment' reveals, or to add a deliberate camera move to a static talking shot.",
  needs: ["head"],
  params: { ratio: "1.85 : 1" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0], ["pv-thump", 0.18, -15, 0], ["pv-whoosh", 0.3, -21, -0.5], ["pv-tick", 0.62, -23, 0.3], ["pv-reverse", 0.92, -19, 0.4]],
  setup(L) {
    const P = this.params, BAND = 600, CY = 960;
    const top = el("div", "abs", L.OV), bot = el("div", "abs", L.OV);
    const barCss = "left:0;width:1080px;background:linear-gradient(180deg,#1E262E,#171D24);";
    top.style.cssText = barCss + `top:0;height:${CY - BAND / 2}px;transform-origin:50% 0;box-shadow:0 1px 0 rgba(245,247,246,.08);`;
    bot.style.cssText = barCss + `top:${CY + BAND / 2}px;height:${1920 - CY - BAND / 2}px;transform-origin:50% 100%;box-shadow:0 -1px 0 rgba(245,247,246,.08);`;
    const tTxt = el("div", "abs", top);
    tTxt.style.cssText = "left:72px;right:72px;bottom:26px;display:flex;justify-content:space-between;font:500 21px var(--mono);letter-spacing:.2em;color:rgba(245,247,246,.78);";
    tTxt.innerHTML = `<span>REEL 02 · SCOPE EXTRACTION</span><span style="color:var(--ivory)">${P.ratio}</span>`;
    const tTitle = el("div", "abs serif", top);
    tTitle.style.cssText = "left:68px;bottom:70px;font-size:96px;line-height:1;color:var(--ivory);letter-spacing:-.015em;white-space:nowrap;";
    tTitle.innerHTML = `Pan and <i>Scan</i>`;
    const bTxt = el("div", "abs", bot);
    bTxt.style.cssText = "left:72px;right:72px;top:30px;display:flex;justify-content:space-between;align-items:center;font:500 21px var(--mono);letter-spacing:.16em;color:rgba(245,247,246,.78);";
    bTxt.innerHTML = `<span class="tc" style="font-variant-numeric:tabular-nums;color:var(--ivory)">00:02:21:00</span>
      <span style="position:relative;display:block;width:260px;height:44px;border:1.5px solid rgba(245,247,246,.5);border-radius:3px">
        <span style="position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(245,247,246,.18)"></span>
        <span class="win" style="position:absolute;top:-6px;width:96px;height:52px;border:2.5px solid var(--copper);border-radius:3px;box-shadow:0 0 0 3px rgba(16,21,27,.6)"></span></span>`;
    return { top, bot, tTxt, tTitle, bTxt, tc: bTxt.querySelector(".tc"), win: bTxt.querySelector(".win"), CY };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const bi = oExpo(clamp(lt / 0.26)), bo = ioCubic(clamp((lt - (d - 0.24)) / 0.24));
    const b = bi * (1 - bo);
    s.top.style.transform = `scaleY(${b.toFixed(4)})`; s.bot.style.transform = `scaleY(${b.toFixed(4)})`;
    const ta = clamp((lt - 0.12) / 0.16) * (1 - clamp((lt - (d - 0.3)) / 0.1));
    [s.tTxt, s.bTxt].forEach(e => fx(e, ta, 0)); fx(s.tTitle, ta, 0, `translateY(${((1 - oCubic(clamp((lt - 0.12) / 0.2))) * 20).toFixed(1)}px)`);
    if (b > 0.25) { L.hud(false); L.wm(true); }
    // camera: punch in, then a slow lateral scan, back to rest on exit
    const zi = ioCubic(clamp(lt / 0.3)), zo = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    const e = zi * (1 - zo);
    const sc = lerp(1, 1.5, e);
    const pan = ioSine(clamp((lt - 0.14) / 0.84));
    const [hx, ht, , chin] = k.head, fy = (ht + chin) / 2;
    const px = lerp(190, -190, pan) * e;
    let cxx = px + (540 - hx) * e, cyy = (900 - fy) * e;
    cxx = clamp(cxx, 1080 - ((1080 - hx) * sc + hx), -((0 - hx) * sc + hx));
    cyy = clamp(cyy, 1920 - ((1920 - fy) * sc + fy), -((0 - fy) * sc + fy));
    L.cam({ s: sc, ox: hx, oy: fy, x: cxx, y: cyy });
    s.win.style.left = (lerp(0, 164, pan)).toFixed(1) + "px";
    const fr = 21 * 24 + Math.floor(lt * 24);
    txt(s.tc, `00:02:${String(Math.floor(fr / 24)).padStart(2, "0")}:${String(fr % 24).padStart(2, "0")}`);
  },
});
