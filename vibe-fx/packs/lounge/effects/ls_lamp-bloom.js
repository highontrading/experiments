// Lamp Bloom: the orange mushroom lamp swells like a dimmer pushed up; its highlights halate across the room (a blurred,
// screened copy of the frame's own highlights), an amber wash rolls out from the lamp and wraps him, then it settles.
FX.def("ls_lamp-bloom", {
  name: "Lamp Bloom", cat: "camera",
  desc: "The orange mushroom lamp swells in brightness like a dimmer pushed up: a soft film halation blooms out of every highlight, an amber glow rolls across the wall and wraps him, then the room settles back.",
  use: "Warm, nostalgic or 'feel-good' beats, a memory, a realisation, or to give any line a golden-hour glow.",
  needs: [],
  params: {},
  pre: 0.0, post: 0.1,
  sfx: [["pv-riser", 0.0, -22, -0.5], ["pv-glow", 0.12, -16, -0.5], ["pv-pad", 0.3, -22, -0.3], ["pv-reverse", 0.82, -24, 0]],
  setup(L) {
    const bloom = el("div", "abs", L.IF);
    bloom.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;mix-blend-mode:lighten;filter:contrast(1.5) saturate(1.35) sepia(.25) blur(22px);";
    const wide = el("div", "abs", L.IF);
    wide.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;mix-blend-mode:screen;filter:contrast(1.9) saturate(1.4) sepia(.3) blur(70px);";
    const mk = (blend) => { const c = el("canvas", "", L.IF); c.width = 1080; c.height = 1920; c.style.mixBlendMode = blend; return c; };
    const warm = mk("soft-light"), hot = mk("screen"), tint = mk("color"), deep = mk("multiply");
    // the shade itself, re-laid crisp on top of the halation: the real lamp pixels, pushed deeper and hotter, so the
    // dome keeps its form and reads deep orange while the room blooms around it
    const shade = el("div", "abs", L.IF);
    shade.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;" +
      "clip-path:ellipse(104px 62px at 178px 758px);-webkit-mask-image:radial-gradient(ellipse 104px 62px at 178px 758px,#000 72%,transparent 100%);mask-image:radial-gradient(ellipse 104px 62px at 178px 758px,#000 72%,transparent 100%);";
    return { shade, bloom, wide, warm, hot, gw: warm.getContext("2d"), gh: hot.getContext("2d"), gt: tint.getContext("2d"), gd: deep.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // dimmer curve: quick swell, a slow breath at the top, then a long settle that lands exactly at t1
    const up = oCubic(clamp(lt / 0.32)), dn = ioCubic(clamp((lt - (d - 0.42)) / 0.42));
    const e = up * (1 - dn) * (1 + 0.05 * Math.sin(clamp(lt / d) * Math.PI * 3));
    const LX = 178, LY = 752;
    L.frameEl(s.bloom); L.frameEl(s.wide); L.frameEl(s.shade);
    s.shade.style.opacity = clamp(e * 1.1).toFixed(3);
    s.shade.style.filter = `brightness(${(1 - 0.04 * e).toFixed(3)}) saturate(${(1 + 0.9 * e).toFixed(3)}) hue-rotate(${(-15 * e).toFixed(2)}deg) contrast(${(1 + 0.18 * e).toFixed(3)})`;
    s.bloom.style.opacity = (0.42 * e).toFixed(3);
    s.wide.style.opacity = (0.24 * e).toFixed(3);
    L.video({ filter: `brightness(${(1 + 0.08 * e).toFixed(3)}) saturate(${(1 + 0.12 * e).toFixed(3)}) sepia(${(0.06 * e).toFixed(3)})` });
    L.cam({ s: 1 + 0.025 * e, ox: 420, oy: 880 });
    const gw = s.gw, gh = s.gh;
    gw.clearRect(0, 0, 1080, 1920); gh.clearRect(0, 0, 1080, 1920); s.gt.clearRect(0, 0, 1080, 1920); s.gd.clearRect(0, 0, 1080, 1920);
    if (e < 0.003) return;
    // the amber wash rolls outward from the lamp
    const R = lerp(300, 1350, oCubic(clamp(lt / 0.55)));
    let g = gw.createRadialGradient(LX, LY, 0, LX, LY, R);
    g.addColorStop(0, `rgba(255,110,30,${(0.85 * e).toFixed(3)})`); g.addColorStop(0.45, `rgba(255,115,35,${(0.28 * e).toFixed(3)})`); g.addColorStop(1, "rgba(255,130,40,0)");
    gw.fillStyle = g; gw.fillRect(0, 0, 1080, 1920);
    // the shade itself burns hotter: a lit dome with a hot core and a halo
    g = gh.createRadialGradient(LX, LY + 6, 0, LX, LY + 6, 260);
    g.addColorStop(0, `rgba(255,120,35,${(0.45 * e).toFixed(3)})`); g.addColorStop(0.25, `rgba(255,110,30,${(0.28 * e).toFixed(3)})`); g.addColorStop(1, "rgba(255,140,50,0)");
    gh.fillStyle = g; gh.fillRect(0, 0, 1080, 1920);
    // keep the lamp and its halo lamp-orange (colour blend keeps the luminance, sets the hue), right through the shade core
    g = s.gt.createRadialGradient(LX, LY, 0, LX, LY, 440);
    g.addColorStop(0, `rgba(255,100,22,${(0.5 * e).toFixed(3)})`); g.addColorStop(0.3, `rgba(255,108,26,${(0.55 * e).toFixed(3)})`); g.addColorStop(0.6, `rgba(255,124,36,${(0.32 * e).toFixed(3)})`); g.addColorStop(1, "rgba(255,128,36,0)");
    s.gt.fillStyle = g; s.gt.fillRect(0, 300, 760, 1000);
    // deepen the shade itself: a soft multiply pulls green/blue down so the hot dome reads deep orange, never yellow
    g = s.gd.createRadialGradient(LX, LY + 4, 0, LX, LY + 4, 190);
    g.addColorStop(0, `rgba(255,120,40,${(0.45 * e).toFixed(3)})`); g.addColorStop(0.5, `rgba(255,130,50,${(0.35 * e).toFixed(3)})`); g.addColorStop(0.78, `rgba(255,150,70,${(0.15 * e).toFixed(3)})`); g.addColorStop(1, "rgba(255,180,120,0)");
    s.gd.save(); s.gd.translate(LX, LY + 4); s.gd.scale(1, 0.62); s.gd.translate(-LX, -(LY + 4)); s.gd.fillStyle = g; s.gd.fillRect(-20, 500, 420, 520); s.gd.restore();
    // light pooling on the sideboard top under the lamp
    g = gh.createRadialGradient(LX, 905, 0, LX, 905, 230);
    g.addColorStop(0, `rgba(255,170,80,${(0.35 * e).toFixed(3)})`); g.addColorStop(1, "rgba(255,150,60,0)");
    gh.save(); gh.translate(0, 905); gh.scale(1, 0.3); gh.translate(0, -905); gh.fillStyle = g; gh.fillRect(0, 600, 600, 600); gh.restore();
  },
});
