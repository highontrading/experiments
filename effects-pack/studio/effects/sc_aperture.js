// Aperture Ring: a graphite lens aperture ring (knurled band with engraved f-stops) turns from f/16 to f/1.4
// under a copper index; the iris opens and the seamless behind him melts into soft blur while he stays sharp.
FX.def("sc_aperture", {
  name: "Aperture Ring", cat: "camera",
  desc: "A graphite lens aperture ring slides in above him and turns from f/16 to f/1.4 under a copper index while an iris opens; the backdrop melts into creamy blur behind him and he stays tack sharp.",
  use: "Isolate the speaker for an important line, explain depth of field, or add a cinematic shallow-focus beat.",
  needs: ["cut", "plate"],
  params: { stops: ["22", "16", "11", "8", "5.6", "4", "2.8", "2", "1.4", "1.2"], from: 1, to: 8 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-tick", 0.24, -22, -0.2], ["pv-tick2", 0.34, -23, -0.1], ["pv-tick", 0.44, -22, 0], ["pv-tick2", 0.54, -23, 0.1], ["pv-tick", 0.64, -22, 0.2], ["pv-glow", 0.5, -20, 0], ["pv-click", 0.74, -18, 0], ["pv-reverse", 0.96, -21, 0]],
  setup(L) {
    const P = this.params, SP = 128;
    const bg = el("img", "abs", L.IB);
    bg.src = L.plateUrl; bg.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 900px;-webkit-mask-image:linear-gradient(180deg,#000 0,#000 1260px,transparent 1520px);mask-image:linear-gradient(180deg,#000 0,#000 1260px,transparent 1520px);";
    // optical falloff behind him (cool vignette) + far studio practicals that bloom into bokeh discs
    const vig = el("div", "abs", L.IB);
    vig.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(ellipse 62% 46% at 52% 46%,rgba(39,50,60,0) 40%,rgba(39,50,60,.20) 78%,rgba(27,35,44,.42) 100%);";
    const BK = [[836, 640, 1], [930, 770, .8], [782, 905, .65], [962, 1010, .7], [176, 1120, .75], [296, 1210, .55], [176, 1330, .6], [880, 1180, .5]];
    const bok = el("div", "abs", L.IB);
    bok.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    bok.innerHTML = BK.map(([x, y, a]) => `<div class="bk" data-a="${a}" style="position:absolute;left:${x}px;top:${y}px;width:0;height:0">
        <div style="position:absolute;left:-50px;top:-50px;width:100px;height:100px;border-radius:50%;background:radial-gradient(circle,rgba(245,247,246,.30) 0,rgba(214,226,232,.38) 70%,rgba(245,247,246,.62) 92%,rgba(245,247,246,0) 100%)"></div></div>`).join("");
    const band = el("div", "abs", L.OV);
    band.style.cssText = "left:100px;top:376px;width:880px;height:104px;";
    band.innerHTML = `<div style="position:absolute;inset:0;border-radius:22px;overflow:hidden;background:linear-gradient(180deg,#323E49 0%,#1B232C 30%,#151B22 70%,#2A353F 100%);
        box-shadow:0 26px 60px rgba(38,56,70,.34),0 6px 16px rgba(38,56,70,.24),inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1px 0 rgba(255,255,255,.06)">
        <div class="kn" style="position:absolute;left:0;top:0;width:2000px;height:18px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.13) 0 3px,rgba(0,0,0,.25) 3px 9px)"></div>
        <div class="kn2" style="position:absolute;left:0;bottom:0;width:2000px;height:18px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.13) 0 3px,rgba(0,0,0,.25) 3px 9px)"></div>
        <div class="nums" style="position:absolute;left:0;top:30px;height:44px;white-space:nowrap">
          ${P.stops.map((v, i) => `<div class="nm" style="position:absolute;left:${i * SP}px;width:${SP}px;margin-left:${-SP / 2}px;text-align:center;font:500 34px var(--mono);color:rgba(245,247,246,.92);letter-spacing:.02em">${v}</div>
            <div style="position:absolute;left:${i * SP + SP / 2}px;top:14px;width:4px;height:4px;border-radius:2px;background:rgba(245,247,246,.45)"></div>`).join("")}</div>
        <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(21,27,34,.95) 0%,rgba(21,27,34,0) 22%,rgba(21,27,34,0) 78%,rgba(21,27,34,.95) 100%)"></div></div>
      <div style="position:absolute;left:428px;top:-16px;width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-top:15px solid var(--copper)"></div>`;
    const ro = el("div", "abs", L.OV);
    ro.style.cssText = "left:92px;top:540px;width:380px;";
    ro.innerHTML = `<div style="display:flex;align-items:center;gap:22px">
        <svg width="86" height="86" viewBox="-50 -50 100 100"><circle r="47" fill="#1B232C"/><circle r="47" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2"/>
          <g class="bl"></g><polygon class="ho" fill="#C3D0D6"/></svg>
        <div><div class="label" style="color:rgba(18,24,32,.7);font-size:20px">Aperture</div>
          <div class="serif" style="font-size:96px;line-height:96px;color:var(--ink);white-space:nowrap"><i>f</i>/<span class="v">16</span></div></div></div>`;
    return { bg, vig, bok, bk: [...bok.querySelectorAll('.bk')], band, nums: band.querySelector(".nums"), kn: band.querySelector(".kn"), kn2: band.querySelector(".kn2"), nm: [...band.querySelectorAll(".nm")],
      ro, v: ro.querySelector(".v"), ho: ro.querySelector(".ho"), bl: ro.querySelector(".bl"), SP };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params, n = P.stops.length;
    const turn = ioCubic(clamp((lt - 0.2) / 0.56));                 // 0 = f/16, 1 = f/1.4
    const back = ioCubic(clamp((lt - (d - 0.24)) / 0.22));           // blur releases on exit
    const pos = lerp(P.from, P.to, turn);
    // ring: the active stop sits under the index at x = 440 (band coords)
    s.nums.style.transform = `translateX(${(440 - pos * s.SP).toFixed(2)}px)`;
    s.kn.style.transform = s.kn2.style.transform = `translateX(${(-(pos * s.SP) % 9 - 9).toFixed(2)}px)`;
    s.nm.forEach((e, i) => { const dd = Math.abs(i - pos); e.style.opacity = (0.4 + 0.6 * clamp(1 - dd)).toFixed(3); e.style.color = dd < 0.5 ? "#F5F7F6" : "rgba(245,247,246,.9)"; });
    const bin = oQuint(clamp(lt / 0.26)), bout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.band, bin * (1 - bout), bout * 6, `translateY(${((1 - bin) * -40 - bout * 30).toFixed(1)}px)`);
    fx(s.ro, oQuint(clamp((lt - 0.08) / 0.26)) * (1 - bout), bout * 6, `translateY(${((1 - oQuint(clamp((lt - 0.08) / 0.26))) * 24).toFixed(1)}px)`);
    const si = Math.round(pos);
    txt(s.v, P.stops[clamp(si, 0, n - 1)]);
    // iris: heptagon hole opening with the turn
    const hr = lerp(8, 40, turn), N = 7, rot = turn * 40;
    let pts = "", bl = "";
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + rot * Math.PI / 180;
      const x = Math.cos(a) * hr, y = Math.sin(a) * hr; pts += `${x.toFixed(2)},${y.toFixed(2)} `;
      const a2 = a + 1.2; bl += `<line x1="${x.toFixed(2)}" y1="${y.toFixed(2)}" x2="${(Math.cos(a2) * 47).toFixed(2)}" y2="${(Math.sin(a2) * 47).toFixed(2)}" stroke="rgba(255,255,255,.22)" stroke-width="1.6"/>`; }
    s.ho.setAttribute("points", pts);
    if (s.bl.dataset.h !== bl) { s.bl.innerHTML = bl; s.bl.dataset.h = bl; }
    // depth of field: blurred plate behind, he stays sharp on the cut-out
    const b = 34 * turn * (1 - back);
    const dep = turn * (1 - back);
    L.cam({ s: 1 + 0.06 * dep, y: -10 * dep });
    s.vig.style.opacity = dep.toFixed(3);
    // practicals: tiny sharp points at f/16, swelling into soft discs as the iris opens
    s.bk.forEach((e, i) => { const a = +e.dataset.a; const r = lerp(0.07, 1.15 + 0.25 * (i % 3) * 0.5, dep);
      e.style.transform = `scale(${r.toFixed(3)})`; e.style.opacity = (a * clamp(bin * 1.4) * (1 - bout) * lerp(1, 0.85, dep)).toFixed(3);
      e.style.filter = `blur(${(lerp(0, 1.6, dep)).toFixed(2)}px)`; });
    L.cut(true);
    if (b > 0.05) {
      s.bg.style.opacity = clamp(b / 2.5).toFixed(3);
      s.bg.style.filter = `blur(${b.toFixed(2)}px) brightness(${(1 + b * 0.0015).toFixed(4)}) contrast(${(1 - b * 0.004).toFixed(4)})`;
      s.bg.style.transform = `scale(${(1 + b * 0.0035).toFixed(5)})`;
      s.bg.style.display = "block";
    } else s.bg.style.display = "none";
  },
});
