// Tilt Up: hard cut to a tight shot of the sneakers, the camera tilts up the full body to his face, then eases back out to the wide.
FX.def("pu_tilt-up", {
  name: "Tilt Up", cat: "camera",
  desc: "A fashion-film tilt: the shot cuts tight on the sneakers, the camera glides up the trousers, chain and tee to land on his face with a touch of vertical motion blur, while a tilt gauge counts to zero; then it settles back to the wide.",
  use: "Outfit reveals, 'fit check' moments and any full-body look you want to present head to toe.",
  needs: ["head"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-thump", 0.0, -16], ["pv-swipe", 0.1, -18, 0.0], ["pv-riser", 0.12, -24], ["pv-tick2", 0.72, -19], ["pv-whoosh", 0.8, -19]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const f = el("div", "abs", L.OV);
    f.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="puTiltBlur" x="0" y="-5%" width="100%" height="110%"><feGaussianBlur class="b" stdDeviation="0 0"/></filter></svg>`;
    // floor continuation under the frame (the tight framing looks below the bottom edge)
    const ext = el("div", "abs", L.BG);
    ext.style.cssText = `left:0;top:1900px;width:1080px;height:420px;background-image:url("${L.plateUrl}");background-size:1080px 19200px;background-position:0 -19000px;`;
    const shade = el("div", "abs", ext); shade.style.cssText = "inset:0;background:linear-gradient(180deg,rgba(13,10,28,0),rgba(13,10,28,.35));";
    L.need(L.plateUrl);
    // tilt gauge (screen space)
    const gz = el("div", "abs", L.OV);
    gz.style.cssText = "left:64px;top:600px;width:200px;height:720px;";
    const lad = el("div", "abs", gz); lad.style.cssText = "left:0;top:0;width:200px;height:720px;overflow:hidden;-webkit-mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent)";
    const strip = el("div", "abs", lad);
    let h = "";
    for (let i = -10; i <= 50; i++) {
      const y = i * 24, major = i % 5 === 0;
      h += `<div style="position:absolute;left:0;top:${y}px;width:${major ? 34 : 18}px;height:2px;background:${major ? "rgba(245,241,250,.7)" : "rgba(245,241,250,.28)"}"></div>`;
      if (major) h += `<div style="position:absolute;left:46px;top:${y - 12}px;font:500 20px var(--mono);letter-spacing:.1em;color:rgba(245,241,250,.55)">${i === 0 ? "0°" : "−" + i + "°"}</div>`;
    }
    strip.innerHTML = h;
    const notch = el("div", "abs", gz);
    notch.style.cssText = "left:-10px;top:359px;width:54px;height:3px;border-radius:2px;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.6)";
    const rd = el("div", "abs", gz);
    rd.style.cssText = "left:0;top:740px;font:500 21px var(--mono);letter-spacing:.2em;color:var(--bone);white-space:nowrap";
    return { blur: f.querySelector(".b"), ext, gz, strip, rd };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const S = 2.35;
    const tilt = ioCubic(clamp((lt - 0.1) / 0.64));          // feet -> face
    const pull = ioCubic(clamp((lt - 0.8) / (d - 0.82)));       // tight -> wide
    const cFeet = 1720, cFace = 470;
    const c = lerp(cFeet, cFace, tilt);
    const sc = lerp(S, 1, pull);
    // keep the framing centre moving smoothly toward the wide's centre as we pull out
    const cy = lerp(c, 960, pull);
    if (lt < d) L.cam({ s: sc, ox: 540, oy: cy, y: 960 - cy });
    s.ext.style.display = lt < d ? "block" : "none";
    // vertical motion blur from the tilt speed
    const v = Math.abs(ioCubic(clamp((lt - 0.1 + 0.02) / 0.64)) - ioCubic(clamp((lt - 0.1 - 0.02) / 0.64))) / 0.04;
    const mb = v * 0.6 * (1 - pull);
    s.blur.setAttribute("stdDeviation", `0 ${mb.toFixed(2)}`);
    if (mb > 0.15) L.video({ filter: "url(#puTiltBlur)" });
    // gauge: ladder scrolls from -32 deg to 0
    const deg = lerp(32, 0, tilt);
    s.strip.style.transform = `translateY(${(360 - deg * 24 / 1).toFixed(1)}px)`;
    txt(s.rd, `TILT  ${deg < 0.05 ? "0.0" : "−" + deg.toFixed(1)}°`);
    const ga = Math.min(oCubic(clamp(lt / 0.2)), 1 - iCubic(clamp((lt - 0.82) / 0.22)));
    fx(s.gz, ga, 0, `translateX(${((1 - oExpo(clamp(lt / 0.35))) * -40).toFixed(1)}px)`);
  },
});
