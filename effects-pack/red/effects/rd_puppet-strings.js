// Puppet Strings: a lacquered marionette control descends, ivory strings drop to his hands and head, and the bar tilts him like a puppet.
FX.def("rd_puppet-strings", {
  name: "Puppet Strings", cat: "person",
  desc: "A black-lacquer marionette control with gold caps lowers into frame, fine ivory strings drop to his hands and head, and as the bar tilts he sways and lifts on the strings before they are drawn back up.",
  use: "Control, manipulation and 'who is really pulling the strings' beats: algorithms, brands, habits, peer pressure.",
  needs: ["cut", "plate", "head"],
  params: { caption: "Act II", line: "Who pulls|the strings?" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-tick", 0.16, -22, -0.4], ["pv-tick2", 0.22, -22, 0.4], ["pv-tick", 0.28, -22, -0.1], ["pv-swipe", 0.44, -20, -0.3], ["pv-swipe", 0.72, -20, 0.3], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const P = this.params;
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:1350px;white-space:nowrap;";
    cap.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div>
      <div style="font:500 21px var(--mono);letter-spacing:.3em;color:var(--champagne);text-transform:uppercase">${P.caption}</div>
      <div style="margin-top:10px;font:400 50px/1.04 var(--serif);color:var(--ivory)">${P.line.split("|")[0]}<br><i>${P.line.split("|")[1]}</i></div>`;
    return { cap };
  },
  frame(k, L, s) {
    const lt = k.lt, g = L.cf;
    L.hud("min");
    L.plate(true); L.video({ hide: true });
    const [hx, ht, hw, hc] = k.head;
    // ---- motion
    const drop = spring(lt, 0.7, 12);                    // control lowers in
    const up = iCubic(clamp((lt - (k.d - 0.26)) / 0.26)); // control + strings lift away
    const sw = clamp((lt - 0.4) / 0.62);
    const phi = 11 * Math.sin(sw * Math.PI * 2) * (1 - sw * 0.55) * (sw > 0 && sw < 1 ? 1 : 0);  // bar tilt (deg)
    const lag = clamp((lt - 0.47) / 0.62);
    const theta = -2.4 * Math.sin(lag * Math.PI * 2) * (1 - lag * 0.55) * (lag > 0 && lag < 1 ? 1 : 0); // body sway (deg)
    const lift = -30 * Math.pow(Math.sin(clamp((lt - 0.42) / 0.56) * Math.PI), 2);
    const PX = 560, PY = 1900;
    const tr = (x, y) => { const r = theta * Math.PI / 180, dx = x - PX, dy = y - PY;
      return [PX + dx * Math.cos(r) - dy * Math.sin(r), PY + dx * Math.sin(r) + dy * Math.cos(r) + lift]; };
    L.cut(true, { transform: `translate(0px, ${lift.toFixed(2)}px) translate(20px, 940px) rotate(${theta.toFixed(3)}deg) translate(-20px, -940px)` });
    // ---- the control (airplane-style marionette cross)
    const cx = hx + 10, cy = lerp(-120, 262, drop) - up * 360;
    const pr = phi * Math.PI / 180;
    const bar = (x, y) => [cx + (x * Math.cos(pr) - y * Math.sin(pr)), cy + (x * Math.sin(pr) + y * Math.cos(pr))];
    // attachment points on the body (in footage space), mapped through the sway
    const tgt = [
      { b: [-250, 0], p: tr(386, 1150) },  // his right hand
      { b: [250, 0], p: tr(716, 1152) },   // his left hand
      { b: [-70, 0], p: tr(hx - hw * 0.72, ht + 26) },
      { b: [70, 0], p: tr(hx + hw * 0.72, ht + 26) },
    ];
    g.save();
    // strings: tips fall from the bar to their targets, staggered; slack strings bow slightly
    tgt.forEach((o, i) => {
      const [bx, by] = bar(o.b[0], o.b[1]);
      const q = oCubic(clamp((lt - 0.14 - i * 0.035) / 0.24));
      if (q <= 0) return;
      const r = 1 - up;
      const tx = lerp(bx, o.p[0], q), ty = lerp(by, o.p[1], q * r + (1 - r) * 0) - (1 - r) * 0;
      const ex = lerp(tx, bx, up), ey = lerp(ty, by, up);
      const slack = (1 - q) * 30 + Math.abs(phi) * 0.4;
      const mx = (bx + ex) / 2 + slack * (i % 2 ? 1 : -1) * 0.35, my = (by + ey) / 2;
      g.strokeStyle = "rgba(242,237,227,.82)"; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      // a faint highlight along the string
      g.strokeStyle = "rgba(255,250,240,.25)"; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      // knot at the tip
      g.fillStyle = "#F2EDE3"; g.beginPath(); g.arc(ex, ey, 3.2, 0, Math.PI * 2); g.fill();
    });
    // control bar body
    const wood = (x0, y0, x1, y1, w) => {
      const [ax, ay] = bar(x0, y0), [bx, by] = bar(x1, y1);
      g.lineCap = "round";
      g.strokeStyle = "rgba(20,0,4,.45)"; g.lineWidth = w + 6; g.beginPath(); g.moveTo(ax, ay + 10); g.lineTo(bx, by + 10); g.stroke();
      const gr = g.createLinearGradient(ax, ay - w / 2, ax, ay + w / 2);
      gr.addColorStop(0, "#3A1218"); gr.addColorStop(0.35, "#1A0609"); gr.addColorStop(1, "#0B0708");
      g.strokeStyle = gr; g.lineWidth = w; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      g.strokeStyle = "rgba(242,237,227,.22)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax, ay - w / 2 + 3); g.lineTo(bx, by - w / 2 + 3); g.stroke();
    };
    wood(0, -70, 0, 70, 20);      // cross piece (seen in perspective)
    wood(-262, 0, 262, 0, 24);    // main bar
    [[-262, 0], [262, 0], [0, -70], [0, 70]].forEach(([x, y]) => {
      const [px, py] = bar(x, y);
      const cg = g.createRadialGradient(px - 4, py - 4, 1, px, py, 15);
      cg.addColorStop(0, "#F3E3BC"); cg.addColorStop(0.5, "#C9A46A"); cg.addColorStop(1, "#6E4E25");
      g.fillStyle = cg; g.beginPath(); g.arc(px, py, 14, 0, Math.PI * 2); g.fill();
    });
    // hanging hook line above the control
    const [hx0, hy0] = bar(0, -12);
    g.strokeStyle = "rgba(242,237,227,.5)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx0, hy0); g.lineTo(cx, -20); g.stroke();
    g.restore();
    const ca = clamp((lt - 0.36) / 0.3);
    fx(s.cap, oCubic(ca) * (1 - k.out(0.2, iCubic)), 0, `translateY(${((1 - oExpo(ca)) * 20).toFixed(1)}px)`);
  },
});
