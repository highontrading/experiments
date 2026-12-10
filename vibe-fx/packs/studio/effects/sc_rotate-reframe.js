// Rotate Reframe: the portrait frame turns 90 degrees like a camera body being rolled into landscape; the picture
// rides the turn, then levels itself (gimbal-style) into an upright 16:9 crop between graphite letterbox bars.
// Then it rolls back to vertical. Pure screen-space geometry: window (rotating mask) + counter-rotating content.
FX.def("sc_rotate-reframe", {
  name: "Rotate Reframe", cat: "camera",
  desc: "The vertical frame rolls 90 degrees into a landscape 16:9 window between graphite letterbox bars, the picture levelling itself upright like a gimbal, then rolls back to full vertical.",
  use: "Switch to a cinematic widescreen moment, flag 'landscape version', or add a physical camera move between beats.",
  needs: [],
  params: { label: "16 : 9  ·  Landscape" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -16, 0], ["pv-thump", 0.3, -15, 0], ["pv-click", 0.42, -21, 0.2], ["pv-whip", 0.9, -17, 0], ["pv-thump", 1.12, -18, 0]],
  setup(L) {
    const P = this.params;
    const bars = el("div", "abs", L.OV);
    bars.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(90% 60% at 50% 46%,#26313B,#151B22 75%);";
    const lbl = el("div", "abs", L.OV);
    lbl.style.cssText = "left:0;width:1080px;top:0;text-align:center;";
    lbl.innerHTML = `<div class="a" style="position:absolute;left:0;width:1080px;top:470px;display:flex;justify-content:center;align-items:center;gap:16px">
        <span style="width:30px;height:18px;border:2px solid rgba(245,247,246,.8);border-radius:4px;display:inline-block"></span>
        <span style="font:500 24px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(245,247,246,.82)">${P.label}</span></div>
      <div class="b" style="position:absolute;left:0;width:1080px;top:1296px;display:flex;justify-content:center;gap:40px;font:500 22px var(--mono);letter-spacing:.2em;color:rgba(245,247,246,.6)">
        <span>4K</span><span style="color:var(--copper)">●&nbsp;REC</span><span>24 FPS</span></div>`;
    const win = el("div", "abs", L.OV);
    win.style.cssText = "left:0;top:0;width:0;height:0;";
    const clip = el("div", "abs", win);
    clip.style.cssText = "left:0;top:0;overflow:hidden;background:#C3D0D6;box-shadow:0 40px 90px rgba(0,0,0,.45),0 0 0 1px rgba(245,247,246,.14);";
    const ct = el("div", "abs", clip);
    ct.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    return { bars, lbl, a: lbl.querySelector(".a"), b: lbl.querySelector(".b"), win, clip, ct };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // p: frame rotation progress, q: content levelling (lags p)
    const pin = spring(lt, 0.74, 15), qin = ioCubic(clamp((lt - 0.1) / 0.34));
    const po = ioCubic(clamp((lt - (d - 0.27)) / 0.25)), qo = ioCubic(clamp((lt - (d - 0.3)) / 0.25));
    const p = pin * (1 - po), q = qin * (1 - qo);
    const on = lt < d - 0.005;
    vis(s.bars, on); vis(s.win, on); vis(s.lbl, on);
    if (!on) return;
    L.hud(p < 0.12 ? "full" : false); L.wm(p > 0.12);
    L.video({ opacity: p > 0.002 ? 0 : 1 });
    const ws = lerp(1, 1000 / 1920, p), aw = 90 * p;
    const cx = 540, cy = lerp(960, 900, p);
    const W = 1080 * ws, H = 1920 * ws;
    s.win.style.transform = `translate(${cx}px,${cy.toFixed(2)}px) rotate(${aw.toFixed(3)}deg)`;
    const rr = 26 * clamp(p * 3);
    Object.assign(s.clip.style, { left: (-W / 2).toFixed(2) + "px", top: (-H / 2).toFixed(2) + "px", width: W.toFixed(2) + "px", height: H.toFixed(2) + "px", borderRadius: rr.toFixed(1) + "px" });
    // content angle on screen: rides the frame, then levels to upright
    const ac = aw - 90 * q;
    const rel = ac - aw;           // relative to the window
    const fyp = lerp(960, 872, q);
    // while the content still rides the frame (q=0), it is the frame itself, so it shrinks with the window
    const k2 = lerp(ws, 1, clamp(q)) * (1 + 0.62 * Math.sin(Math.PI * clamp(q)) * 0.9 + 0.03 * clamp((lt - 0.4) / 0.5) * (1 - po));
    s.ct.style.transform = `translate(${(W / 2).toFixed(2)}px,${(H / 2).toFixed(2)}px) rotate(${rel.toFixed(3)}deg) scale(${k2.toFixed(5)}) translate(-540px,${(-fyp).toFixed(2)}px)`;
    L.frameEl(s.ct);
    // bars fade in as the turn starts; labels arrive after the level
    s.bars.style.opacity = clamp(p * 4).toFixed(3);
    const la = oQuint(clamp((lt - 0.4) / 0.26)) * (1 - clamp((lt - (d - 0.3)) / 0.1));
    fx(s.a, la, 0, `translateY(${((1 - la) * -16).toFixed(1)}px)`);
    fx(s.b, la, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
  },
});
