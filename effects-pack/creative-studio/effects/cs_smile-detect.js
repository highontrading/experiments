// Smile Detect: a camera-app face box snaps onto his face, a smile meter climbs to 98% while the auto-shutter ring
// fills, the shutter fires (flash, tiny press) and the captured frame flies into the gallery thumbnail.
FX.def("cs_smile-detect", {
  name: "Smile Detect", cat: "ui",
  desc: "A camera-app face box snaps onto his face, a smile meter climbs to 98% as the auto-shutter ring fills, then the shutter fires with a soft flash and the captured frame flies down into the gallery thumbnail.",
  use: "Genuine-smile, good-vibes or 'caught on camera' moments; any beat about happiness, photos or capturing a moment.",
  needs: ["head"],
  params: { target: 98 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -19], ["pv-tick", 0.14, -23], ["pv-tick2", 0.3, -24], ["pv-tick", 0.46, -24], ["pv-tick2", 0.6, -23], ["shutter", 0.72, -13], ["pv-send", 0.8, -21]],
  setup(L) {
    const box = el("div", "abs", L.OV); box.style.cssText = "left:0;top:0;width:200px;height:200px;";
    const br = (pos) => `<div style="position:absolute;width:48px;height:48px;border-color:#F4EBDD;border-style:solid;border-width:0;${pos};filter:drop-shadow(0 0 6px rgba(255,230,190,.6)) drop-shadow(0 2px 6px rgba(23,17,12,.5))"></div>`;
    box.innerHTML = br("left:0;top:0;border-left-width:5px;border-top-width:5px;border-top-left-radius:12px") + br("right:0;top:0;border-right-width:5px;border-top-width:5px;border-top-right-radius:12px") +
      br("left:0;bottom:0;border-left-width:5px;border-bottom-width:5px;border-bottom-left-radius:12px") + br("right:0;bottom:0;border-right-width:5px;border-bottom-width:5px;border-bottom-right-radius:12px") +
      `<div class="ft" style="position:absolute;left:0;top:-42px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--cream);white-space:nowrap;text-shadow:0 1px 8px rgba(23,17,12,.8)">FACE · 1</div>`;
    const meter = el("div", "abs", L.OV);
    meter.style.cssText = "left:600px;top:560px;width:330px;padding:22px 26px 24px;border-radius:26px;background:rgba(30,20,12,.55);border:1px solid rgba(244,235,221,.22);backdrop-filter:blur(20px) saturate(1.2);-webkit-backdrop-filter:blur(20px) saturate(1.2);box-shadow:var(--shadow),inset 0 1px 0 rgba(255,240,220,.12);";
    meter.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font:500 21px var(--mono);letter-spacing:.22em;color:var(--muted)">SMILE</span><span class="st" style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--tan)">DETECTING</span></div>
      <div class="n" style="font:400 104px var(--serif);line-height:1;color:var(--cream);margin:10px 0 14px;letter-spacing:-.02em">0%</div>
      <div style="position:relative;height:8px;border-radius:4px;background:rgba(244,235,221,.16);overflow:hidden"><div class="bf" style="position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;border-radius:4px;background:linear-gradient(90deg,#C8A77A,#F4EBDD)"></div></div>
      <div style="display:flex;justify-content:space-between;margin-top:10px;font:500 20px var(--mono);letter-spacing:.1em;color:var(--faint)"><span>0</span><span>50</span><span>100</span></div>`;
    const shut = el("div", "abs", L.OV);
    shut.style.cssText = "left:450px;top:1372px;width:180px;height:180px;";
    shut.innerHTML = `<svg width="180" height="180" viewBox="0 0 180 180" style="position:absolute;left:0;top:0;filter:drop-shadow(0 12px 24px rgba(23,17,12,.5))">
      <circle cx="90" cy="90" r="80" fill="rgba(30,20,12,.35)" stroke="rgba(244,235,221,.35)" stroke-width="3"/>
      <circle class="rg" cx="90" cy="90" r="80" fill="none" stroke="#E4572E" stroke-width="5" stroke-linecap="round" transform="rotate(-90 90 90)" stroke-dasharray="502.65" stroke-dashoffset="502.65"/>
      <circle class="in" cx="90" cy="90" r="62" fill="#F4EBDD"/></svg>
      <div style="position:absolute;left:-60px;top:196px;width:300px;text-align:center;font:500 20px var(--mono);letter-spacing:.22em;color:var(--cream);text-shadow:0 1px 8px rgba(23,17,12,.8)">AUTO · SMILE</div>`;
    const flash = el("div", "abs", L.TOP); flash.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#FFF6E8;";
    const thumb = el("div", "abs", L.OV);
    thumb.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;border-radius:0;overflow:hidden;box-shadow:0 20px 50px rgba(23,17,12,.6);border:0 solid #F4EBDD;";
    const timg = el("div", "abs", thumb); timg.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    return { box, ft: box.querySelector(".ft"), meter, n: meter.querySelector(".n"), st: meter.querySelector(".st"), bf: meter.querySelector(".bf"),
      shut, rg: shut.querySelector(".rg"), inn: shut.querySelector(".in"), flash, thumb, timg };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, tgt = +this.params.target;
    const out = iCubic(clamp((lt - (d - 0.16)) / 0.14)), alive = 1 - out;
    const FIRE = 0.72;
    // face box: snaps from large onto the face (spring), then tracks
    const [cx, top, hw, chin] = k.head;
    const bx0 = cx - hw - 34, by0 = top - 26, bw = hw * 2 + 68, bh = chin - top + 56;
    const sp = spring(lt, 0.55, 18), sc = 1 + (1 - sp) * 0.7;
    vis(s.box, lt >= 0 && alive > 0);
    s.box.style.width = bw.toFixed(1) + "px"; s.box.style.height = bh.toFixed(1) + "px";
    s.box.style.transformOrigin = "50% 50%";
    s.box.style.transform = `translate(${bx0.toFixed(1)}px,${by0.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    s.box.style.opacity = (Math.min(1, lt / 0.06) * alive).toFixed(3);
    // smile meter climbs
    const mi = oQuint(clamp((lt - 0.08) / 0.26));
    const val = tgt * ioCubic(clamp((lt - 0.12) / (FIRE - 0.16)));
    vis(s.meter, mi > 0 && alive > 0);
    fx(s.meter, mi * alive, 0, `translateX(${((1 - mi) * 40).toFixed(1)}px)`);
    txt(s.n, Math.round(val) + "%");
    s.bf.style.transform = `scaleX(${(val / 100).toFixed(4)})`;
    txt(s.st, lt < FIRE - 0.04 ? "DETECTING" : "CAPTURED");
    s.st.style.color = lt < FIRE - 0.04 ? "var(--tan)" : "var(--cream)";
    // shutter ring fills, inner disc presses when it fires
    const si = oQuint(clamp((lt - 0.1) / 0.26));
    vis(s.shut, si > 0 && alive > 0);
    fx(s.shut, si * alive, 0, `translateY(${((1 - si) * 30).toFixed(1)}px)`);
    s.rg.setAttribute("stroke-dashoffset", (502.65 * (1 - clamp(val / tgt))).toFixed(2));
    const press = Math.sin(Math.PI * clamp((lt - FIRE + 0.03) / 0.16));
    s.inn.setAttribute("r", (62 - 10 * press).toFixed(2));
    // flash
    const fl = lt >= FIRE ? Math.exp(-(lt - FIRE) * 16) * 0.75 : 0;
    vis(s.flash, fl > 0.01); s.flash.style.opacity = fl.toFixed(3);
    // captured frame flies to the gallery thumb (bottom-left)
    const ti = oExpo(clamp((lt - FIRE - 0.02) / 0.3));
    const fireFt = Math.min(359, Math.floor((k.t0 + FIRE) * 24));
    vis(s.thumb, lt >= FIRE && alive > 0);
    if (lt >= FIRE) {
      L.frameEl(s.timg, fireFt);
      const tw = 120 / 1080, scl = lerp(1, tw, ti);
      const x = lerp(0, 96, ti), y = lerp(0, 1296, ti);
      s.thumb.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${scl.toFixed(4)})`;
      s.thumb.style.borderRadius = (lerp(0, 160, ti)).toFixed(1) + "px";
      s.thumb.style.borderWidth = (lerp(0, 36, ti)).toFixed(1) + "px";
      s.thumb.style.opacity = alive.toFixed(3);
    }
  },
});
