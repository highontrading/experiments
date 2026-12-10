// Bookmark: a vermilion silk ribbon bookmark drops from the top of frame with weight, a cream card tag "p. 214" on a
// brass eyelet hangs from its tail, swings like a pendulum and settles; then the ribbon is drawn back up.
FX.def("cs_bookmark", {
  name: "Bookmark", cat: "ui",
  desc: "A vermilion silk ribbon bookmark drops from the top of the frame with real weight, a cream card tag reading \"p. 214\" on a brass eyelet hangs from its frayed tail, swings like a pendulum with a soft shadow on the wall and settles, then is drawn back up.",
  use: "'Save this for later', chapters, references, quotes and any 'remember this page' moment.",
  needs: [],
  params: { page: "p. 214", note: "save for later" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0.4], ["pv-thump", 0.2, -20, 0.4], ["paper", 0.22, -20, 0.4], ["pv-tick", 0.46, -25, 0.4], ["pv-reverse", 0.92, -20, 0.4]],
  setup(L) {
    const wrap = el("div", "abs", L.OV); wrap.style.cssText = "inset:0;";
    const cv = el("canvas", "", wrap); cv.width = 1080; cv.height = 1920;
    // tag (DOM, so the type is crisp)
    const tag = el("div", "abs", wrap);
    tag.style.cssText = "left:0;top:0;width:250px;height:150px;transform-origin:125px 0;";
    tag.innerHTML = `
      <div class="ts" style="position:absolute;left:-14px;top:18px;width:250px;height:150px;border-radius:10px;background:rgba(24,12,4,.45);filter:blur(14px)"></div>
      <div style="position:absolute;left:0;top:0;width:250px;height:150px;border-radius:10px 10px 10px 10px;
        clip-path:polygon(22% 0,78% 0,100% 18%,100% 100%,0 100%,0 18%);background:linear-gradient(180deg,#F7F0E4,#EADFCB);
        box-shadow:inset 0 0 0 1px rgba(140,106,72,.25)">
        <div style="position:absolute;left:0;right:0;top:44px;text-align:center;font:400 66px/1 var(--serif);font-style:italic;color:#17110C" class="pg">p. 214</div>
        <div style="position:absolute;left:0;right:0;top:112px;text-align:center;font:500 20px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:#8C6A48" class="nt">save for later</div>
        <div style="position:absolute;left:0;right:0;top:0;height:150px;background:linear-gradient(105deg,rgba(255,255,255,0) 55%,rgba(255,250,240,.45) 70%,rgba(255,255,255,0) 82%)"></div>
      </div>
      <div style="position:absolute;left:111px;top:6px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 62% 35%,#FFF1CF,#E3C08A 45%,#8A6334 85%);box-shadow:0 2px 3px rgba(24,12,4,.5)">
        <div style="position:absolute;left:8px;top:8px;width:12px;height:12px;border-radius:50%;background:#3A2A1C;box-shadow:inset 0 2px 2px rgba(0,0,0,.6)"></div></div>`;
    return { wrap, cv, ctx: cv.getContext("2d"), tag, pg: tag.querySelector(".pg"), nt: tag.querySelector(".nt") };
  },
  frame(k, L, s) {
    const P = k.params || {};
    txt(s.pg, P.page || "p. 214"); txt(s.nt, P.note || "save for later");
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.wrap, live); if (!live) return;
    L.hud("min");
    // ribbon hangs from above the frame at x=AX; its free length drops in, overshoots and settles, retracts at the end
    const AX = 880, TOP = -300;
    const drop = spring(lt, 0.5, 13);
    const up = ioCubic(clamp((lt - (d - 0.24)) / 0.24));
    const LEN = (960 * drop) * (1 - up) + 20;
    // pendulum: kicked by the stop, damped
    const sw = lt > 0.08 ? Math.sin((lt - 0.08) * 6.4) * Math.exp(-(lt - 0.08) * 3.2) : 0;
    const ang = (0.09 * sw - 0.025) * (1 - up);         // radians, + = tail to the right
    const tipX = AX + Math.sin(ang) * LEN, tipY = TOP + Math.cos(ang) * LEN;
    // the ribbon curves (lags behind the swing) : quadratic with control at 55% along the chord, offset against the swing
    const mx = AX + Math.sin(ang * 0.35) * LEN * 0.55, my = TOP + LEN * 0.55;
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const W = 58;
    const ribbon = (dx, dy, fill) => {
      // sample the centre line and offset normals for width
      const N = 40, Lp = [], Rp = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N;
        const x = (1 - t) * (1 - t) * AX + 2 * (1 - t) * t * mx + t * t * tipX;
        const y = (1 - t) * (1 - t) * TOP + 2 * (1 - t) * t * my + t * t * tipY;
        const tx = 2 * (1 - t) * (mx - AX) + 2 * t * (tipX - mx), ty = 2 * (1 - t) * (my - TOP) + 2 * t * (tipY - my);
        const l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l;
        // slight twist: width narrows where the silk turns
        const tw = 1 - 0.28 * Math.pow(Math.sin(t * Math.PI * 1.5 + lt * 4), 2) * Math.min(1, Math.abs(sw) * 3 + 0.2);
        Lp.push([x + nx * W / 2 * tw + dx, y + ny * W / 2 * tw + dy]); Rp.push([x - nx * W / 2 * tw + dx, y - ny * W / 2 * tw + dy]);
      }
      c.beginPath(); c.moveTo(Lp[0][0], Lp[0][1]); Lp.forEach(p => c.lineTo(p[0], p[1]));
      // swallow-tail notch at the end
      const e = Lp.length - 1, cx = (Lp[e][0] + Rp[e][0]) / 2, cy = (Lp[e][1] + Rp[e][1]) / 2;
      const tx = tipX - mx, ty = tipY - my, l = Math.hypot(tx, ty) || 1;
      c.lineTo(Lp[e][0] + tx / l * 26, Lp[e][1] + ty / l * 26); c.lineTo(cx, cy); c.lineTo(Rp[e][0] + tx / l * 26, Rp[e][1] + ty / l * 26);
      for (let i = e; i >= 0; i--) c.lineTo(Rp[i][0], Rp[i][1]);
      c.closePath(); c.fillStyle = fill; c.fill();
      return { Lp, Rp };
    };
    // shadow on the wall (falls down-left)
    c.save(); c.filter = "blur(10px)"; ribbon(-26, 22, "rgba(24,12,4,.5)"); c.restore();
    // silk body with sheen bands
    const gx = (AX + tipX) / 2;
    const g = c.createLinearGradient(gx - W / 2, 0, gx + W / 2, 0);
    g.addColorStop(0, "#B8401C"); g.addColorStop(0.08, "#D84F28"); g.addColorStop(0.5, "#E4572E"); g.addColorStop(0.8, "#EA6A40"); g.addColorStop(0.93, "#E25A31"); g.addColorStop(1, "#BC421E");
    ribbon(0, 0, g);
    // satin highlight travelling down with the swing
    c.save(); c.globalCompositeOperation = "screen";
    const hy = (lt * 700) % 1400 - 200;
    const hg = c.createLinearGradient(0, hy - 140, 0, hy + 140);
    hg.addColorStop(0, "rgba(255,210,180,0)"); hg.addColorStop(0.5, "rgba(255,210,180,.35)"); hg.addColorStop(1, "rgba(255,210,180,0)");
    ribbon(0, 0, hg);
    // lengthwise satin specular, right of centre (window side), drifting with the twist
    const sx = gx + W * (0.16 + 0.1 * Math.sin(lt * 5));
    const sg2 = c.createLinearGradient(sx - 9, 0, sx + 9, 0);
    sg2.addColorStop(0, "rgba(255,214,196,0)"); sg2.addColorStop(0.5, "rgba(255,226,210,.42)"); sg2.addColorStop(1, "rgba(255,214,196,0)");
    ribbon(0, 0, sg2); c.restore();
    // fine silk weave lines
    c.save(); c.globalAlpha = 0.18; c.strokeStyle = "#5A1A08"; c.lineWidth = 1;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(AX + i * 8, TOP); c.quadraticCurveTo(mx + i * 8, my, tipX + i * 8 * Math.cos(ang), tipY - i * 8 * Math.sin(ang)); c.stroke(); }
    c.restore();
    // a few loose threads at the swallowtail
    { const tx = tipX - mx, ty = tipY - my, l = Math.hypot(tx, ty) || 1, ux = tx / l, uy = ty / l, nx = -uy, ny = ux;
      c.strokeStyle = "rgba(196,70,34,.85)"; c.lineWidth = 1.3; c.lineCap = "round";
      [[-24, 30, 6], [-14, 22, -4], [18, 26, 5], [26, 34, -3]].forEach(([o, Lh, bend]) => {
        const sx0 = tipX + nx * o + ux * 18, sy0 = tipY + ny * o + uy * 18;
        c.beginPath(); c.moveTo(sx0, sy0); c.quadraticCurveTo(sx0 + ux * Lh * 0.5 + nx * bend, sy0 + uy * Lh * 0.5 + ny * bend, sx0 + ux * Lh + nx * bend * 0.4, sy0 + uy * Lh + ny * bend * 0.4); c.stroke(); }); }
    // tag hangs from a short cord at the ribbon tip, swinging with a lag
    const cordL = 78;
    const tagAng = ang * 1.6 + (lt > 0.12 ? Math.sin((lt - 0.12) * 9) * Math.exp(-(lt - 0.12) * 3.6) * 0.18 : 0);
    const ex = tipX - Math.sin(ang) * 10, ey = tipY - Math.cos(ang) * 10;
    const kx = ex + Math.sin(tagAng) * cordL, ky = ey + Math.cos(tagAng) * cordL;
    c.strokeStyle = "#E3C08A"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(ex, ey); c.lineTo(kx, ky); c.stroke();
    c.strokeStyle = "rgba(24,12,4,.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(ex - 12, ey + 14); c.lineTo(kx - 12, ky + 14); c.stroke();
    s.tag.style.transform = `translate(${(kx - 125).toFixed(1)}px,${(ky - 20).toFixed(1)}px) scale(1.08) rotate(${(-tagAng * 57.3).toFixed(2)}deg)`;
    s.tag.style.opacity = clamp(lt / 0.05).toFixed(3);
  },
});
