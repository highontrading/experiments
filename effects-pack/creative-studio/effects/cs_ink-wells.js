// Ink Wells: three square glass inkwells set down on the piano top, then fill with ink to different levels like a bar
// chart (sloshing meniscus, glass refraction, window glints); paper tags hanging over the edge carry the values.
FX.def("cs_ink-wells", {
  name: "Ink Wells", cat: "data",
  desc: "Three square glass inkwells set down on top of the piano and fill with ink to different levels like a bar chart, the ink sloshing to rest behind glass that catches the window light, while little paper tags hanging over the edge count up to each value, the tallest in vermilion ink.",
  use: "Comparisons of three numbers, progress, budgets, 'which one wins' and any small bar chart with an analogue feel.",
  needs: [],
  params: { values: [42, 68, 91], labels: ["Ideas", "Drafts", "Shipped"] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-pop", 0.02, -20, -0.6], ["pv-pop2", 0.08, -20, -0.5], ["pv-pop3", 0.14, -20, -0.4], ["bubble", 0.26, -22, -0.5], ["pv-riser", 0.28, -26, -0.5], ["pv-tick2", 0.74, -21, -0.4], ["pv-glass", 0.8, -20, -0.4]],
  setup(L) {
    // refraction: each glass shows the room behind it slightly magnified and softened
    const refr = [0, 1, 2].map(() => { const r = el("div", "abs", L.IF); r.style.cssText = "left:0;top:0;width:92px;height:104px;border-radius:14px;overflow:hidden;";
      const im = el("div", "abs", r); im.style.cssText = "left:0;top:0;width:1080px;height:1920px;filter:blur(1.4px) brightness(1.08) contrast(.92) sepia(.15);transform-origin:0 0;"; return { r, im }; });
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const tags = [0, 1, 2].map(() => {
      const t = el("div", "abs", L.IF);
      t.style.cssText = "left:0;top:0;width:108px;height:76px;transform-origin:54px -26px;";
      t.innerHTML = `<div style="position:absolute;left:-6px;top:10px;width:108px;height:76px;border-radius:5px;background:rgba(24,12,4,.4);filter:blur(7px)"></div>
        <div style="position:absolute;inset:0;border-radius:5px;background:linear-gradient(180deg,#F7F0E4,#E9DDC8);box-shadow:inset 0 0 0 1px rgba(140,106,72,.25)">
          <div class="v" style="position:absolute;left:0;right:0;top:4px;text-align:center;font:400 42px/1.1 var(--serif);color:#17110C"></div>
          <div class="l" style="position:absolute;left:0;right:0;top:48px;text-align:center;font:500 20px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#8C6A48"></div>
          <div style="position:absolute;left:49px;top:-14px;width:10px;height:10px;border-radius:50%;border:2px solid #B8996C;background:#F4EBDD"></div>
        </div>`;
      return { t, v: t.querySelector(".v"), l: t.querySelector(".l") };
    });
    return { cv, ctx: cv.getContext("2d"), tags, refr };
  },
  frame(k, L, s) {
    const P = k.params || {}, VAL = P.values || [42, 68, 91], LAB = P.labels || ["Ideas", "Drafts", "Shipped"];
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.cv, live); s.tags.forEach(t => vis(t.t, live)); s.refr.forEach(r => vis(r.r, live)); if (!live) return;
    // camera leans toward the piano top
    const z = ioCubic(clamp(lt / 0.3)) * (1 - ioCubic(clamp((lt - (d - 0.24)) / 0.24)));
    L.cam({ s: 1 + 0.7 * z, ox: 190, oy: 640, x: 128 * z, y: 150 * z });
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const TOPY = 676, XS = [74, 186, 298], BW = 92, BH = 104;
    const imax = VAL.indexOf(Math.max(...VAL));
    const out = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    XS.forEach((cx, i) => {
      // set down: drops a little and settles with a bounce
      const sd = spring(lt - i * 0.06, 0.5, 20);
      const lift = (1 - sd) * -70 - out * 40;
      const a = clamp((lt - i * 0.06) / 0.06) * (1 - out);
      const rf = s.refr[i];
      if (a <= 0) { s.tags[i].t.style.opacity = "0"; rf.r.style.opacity = "0"; return; }
      const fillP = oCubic(clamp((lt - 0.26 - i * 0.07) / 0.5));
      const lev = VAL[i] / 100 * fillP;
      const slosh = Math.sin((lt - 0.26) * 16 + i) * Math.exp(-Math.max(0, lt - 0.76) * 5) * 5 * (fillP > 0 ? 1 : 0) * (1 - fillP * 0.6);
      const x0 = cx - BW / 2, y1 = TOPY + lift, y0 = y1 - BH;
      // refraction window: shifted, magnified copy of what is behind the glass
      L.frameEl(rf.im);
      rf.r.style.opacity = a.toFixed(3);
      rf.r.style.transform = `translate(${x0.toFixed(1)}px,${y0.toFixed(1)}px)`;
      const M = 1.12; rf.im.style.transform = `translate(${(-(cx - 6) * M + BW / 2).toFixed(1)}px,${(-(y0 + BH / 2) * M + BH / 2).toFixed(1)}px) scale(${M})`;
      c.save(); c.globalAlpha = a;
      // contact shadow on the piano top (window right -> shadow left)
      c.save(); c.filter = "blur(6px)"; c.fillStyle = "rgba(20,10,4,.55)"; c.beginPath(); c.ellipse(cx - 16, TOPY + 2, BW * 0.62, 9, 0, 0, 7); c.fill(); c.restore();
      // glass body: faint warm tint + thick base
      const rr = 14;
      const body = () => { c.beginPath(); c.roundRect(x0, y0, BW, BH, rr); };
      body(); c.fillStyle = "rgba(236,222,196,.16)"; c.fill();
      // ink (inside walls of ~7px, base 16px)
      const iy1 = y1 - 16, ih = (BH - 30) * lev, ix0 = x0 + 7, iw = BW - 14;
      if (ih > 0.5) {
        c.save(); c.beginPath(); c.roundRect(ix0, y0 + 8, iw, BH - 24, 8); c.clip();
        const ink = i === imax ? ["#7E2410", "#C2441F", "#F07A4C"] : i === 0 ? ["#0E0906", "#1E140D", "#4A3220"] : ["#1C120B", "#3A2616", "#7A5232"];
        const g = c.createLinearGradient(ix0, 0, ix0 + iw, 0); g.addColorStop(0, ink[0]); g.addColorStop(0.55, ink[1]); g.addColorStop(0.86, ink[2]); g.addColorStop(1, ink[0]);
        c.fillStyle = g;
        c.beginPath(); c.moveTo(ix0, iy1 - ih - slosh); c.quadraticCurveTo(ix0 + iw / 2, iy1 - ih + 3, ix0 + iw, iy1 - ih + slosh); c.lineTo(ix0 + iw, iy1 + 4); c.lineTo(ix0, iy1 + 4); c.closePath(); c.fill();
        // meniscus highlight
        const dg = c.createLinearGradient(0, iy1 - ih, 0, iy1); dg.addColorStop(0, "rgba(0,0,0,0)"); dg.addColorStop(1, "rgba(10,5,2,.35)"); c.fillStyle = dg; c.fillRect(ix0, iy1 - ih - 6, iw, ih + 10);
        c.strokeStyle = "rgba(255,236,210,.6)"; c.lineWidth = 1.5;
        c.beginPath(); c.moveTo(ix0, iy1 - ih - slosh); c.quadraticCurveTo(ix0 + iw / 2, iy1 - ih + 3, ix0 + iw, iy1 - ih + slosh); c.stroke();
        c.restore();
      }
      // thick glass base & walls: darker refractive edges, bright rim on the right (window)
      c.save(); body(); c.clip();
      let g2 = c.createLinearGradient(x0, 0, x0 + BW, 0);
      g2.addColorStop(0, "rgba(40,26,14,.35)"); g2.addColorStop(0.1, "rgba(40,26,14,0)"); g2.addColorStop(0.82, "rgba(255,246,228,0)"); g2.addColorStop(0.9, "rgba(255,246,228,.55)"); g2.addColorStop(0.95, "rgba(255,246,228,.1)"); g2.addColorStop(1, "rgba(40,26,14,.3)");
      c.fillStyle = g2; c.fillRect(x0, y0, BW, BH);
      c.fillStyle = "rgba(230,214,186,.28)"; c.fillRect(x0, y1 - 16, BW, 16);
      c.fillStyle = "rgba(255,248,232,.5)"; c.fillRect(x0 + 8, y1 - 16, BW - 16, 1.5);
      c.restore();
      body(); c.strokeStyle = "rgba(255,244,224,.55)"; c.lineWidth = 1.5; c.stroke();
      // shoulder + neck + brass collar
      c.fillStyle = "rgba(236,222,196,.3)"; c.beginPath(); c.roundRect(cx - 20, y0 - 18, 40, 22, 5); c.fill();
      c.strokeStyle = "rgba(255,244,224,.5)"; c.lineWidth = 1.2; c.stroke();
      const bg = c.createLinearGradient(cx - 24, 0, cx + 24, 0); bg.addColorStop(0, "#7A5A30"); bg.addColorStop(0.65, "#F3D9A6"); bg.addColorStop(0.8, "#E3C08A"); bg.addColorStop(1, "#8A6334");
      c.fillStyle = bg; c.beginPath(); c.roundRect(cx - 24, y0 - 32, 48, 16, 4); c.fill();
      // vertical specular streak (window)
      c.fillStyle = "rgba(255,250,240,.65)"; c.fillRect(x0 + BW - 14, y0 + 14, 3, BH - 40);
      c.restore();
      // tag hangs over the front edge on a string, swings a little
      const tg = s.tags[i];
      const sw = Math.sin((lt - 0.2 - i * 0.06) * 9) * Math.exp(-Math.max(0, lt - 0.2 - i * 0.06) * 4) * 7;
      const ta = clamp((lt - 0.16 - i * 0.06) / 0.1) * (1 - out);
      tg.t.style.opacity = ta.toFixed(3);
      tg.t.style.transform = `translate(${(cx - 54).toFixed(1)}px,${(TOPY + 30 + lift * 0.3).toFixed(1)}px) rotate(${sw.toFixed(2)}deg)`;
      c.save(); c.globalAlpha = ta; c.strokeStyle = "#B8996C"; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(cx + 18, y0 - 10); c.quadraticCurveTo(cx + 26, TOPY - 10, cx + sw * 0.4, TOPY + 22 + lift * 0.3); c.stroke(); c.restore();
      txt(tg.v, String(Math.round(VAL[i] * fillP)));
      txt(tg.l, LAB[i]);
      tg.v.style.color = i === imax ? "#C8461F" : "#17110C";
    });
  },
});
