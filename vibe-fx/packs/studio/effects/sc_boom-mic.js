// Boom Mic: a graphite shotgun microphone with a grey foam windshield, hung in a suspension mount on a carbon boom
// pole, swings in from the right (below the title band) and settles just above his head with a soft shadow on the
// backdrop, while a graphite level meter pulses with his voice (peak cell copper).
FX.def("sc_boom-mic", {
  name: "Boom Mic", cat: "decor",
  desc: "A graphite shotgun microphone with a grey foam windshield, hung in a suspension mount on a carbon boom pole, swings in from the side and settles just above his head with a soft shadow on the backdrop, while a graphite level meter pulses with his voice.",
  use: "Podcasts, interviews, behind-the-scenes or 'mic check' moments, or to make a talking-head clip feel like a real production.",
  needs: ["head"],
  params: { channel: "CH 1" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -17, 0.4], ["pv-thump", 0.22, -18, 0.3], ["pv-click", 0.3, -20, -0.3], ["pv-tick2", 0.5, -24, -0.3], ["pv-reverse", 0.94, -20, 0.4]],
  setup(L) {
    const P = this.params;
    const m = el("div", "abs", L.OV);
    m.style.cssText = "left:72px;top:400px;width:420px;height:124px;border-radius:26px;background:linear-gradient(180deg,#27323C,#161C23);border:1px solid rgba(245,247,246,.14);box-shadow:0 26px 60px rgba(38,56,70,.3),0 8px 18px rgba(38,56,70,.2),inset 0 1px 0 rgba(255,255,255,.1);";
    m.innerHTML = `<div style="position:absolute;left:26px;top:22px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.2em;color:#F5F7F6"><span class="rec" style="width:10px;height:10px;border-radius:50%;background:#F5F7F6;display:inline-block"></span>REC · ${P.channel}</div>
      <div class="db" style="position:absolute;right:26px;top:19px;font:500 22px var(--mono);color:rgba(245,247,246,.8)"></div>
      <div class="segs" style="position:absolute;left:26px;right:26px;top:66px;height:30px;display:flex;gap:4px"></div>`;
    const segs = m.querySelector(".segs"), S = [];
    for (let i = 0; i < 28; i++) { const sg = el("i", "", segs); sg.style.cssText = "flex:1;border-radius:3px;background:rgba(245,247,246,.1);display:block"; S.push(sg); }
    // foam texture for the windshield
    const fz = document.createElement("canvas"); fz.width = 160; fz.height = 80;
    const g = fz.getContext("2d"), r = rng(9);
    g.fillStyle = "#59646E"; g.fillRect(0, 0, 160, 80);
    for (let i = 0; i < 1600; i++) { const v = 70 + r() * 70; g.fillStyle = `rgba(${v},${v + 8},${v + 14},${(0.25 + r() * 0.4).toFixed(2)})`; g.fillRect(r() * 160, r() * 80, 1 + r() * 2, 1 + r() * 2); }
    return { m, S, db: m.querySelector(".db"), rec: m.querySelector(".rec"), fz };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const inn = spring(lt, 0.62, 10), outP = iCubic(clamp((lt - (d - 0.22)) / 0.22));
    const swing = Math.sin(lt * 8) * 2.6 * Math.exp(-lt * 3.4) * clamp(lt / 0.12);
    const [hx, ht] = k.head;
    // pivot of the boom: off the right edge; the rig swings in around it
    const PX = 1240, PY = 330;
    const rot = swing + (1 - clamp(inn, 0, 1.2)) * 3;
    const slide = (1 - inn) * 640 + outP * 680;   // the boom op extends / retracts the pole along its own axis
    const tipX = hx - 10, tipY = ht - 46;
    const ang = -11 * Math.PI / 180, ca = Math.cos(ang), sa = Math.sin(ang);
    const LEN = 340, R = 19;
    const draw = (c, shadow) => {
      c.save();
      c.translate(PX, PY); c.rotate(rot * Math.PI / 180); c.translate(-PX, -PY);
      c.translate(slide * 0.985, -slide * 0.17);
      if (shadow) c.translate(54, 34);
      // pole: from the mount out to the pivot
      const mx = tipX + ca * 226 + sa * 62, my = tipY + sa * 226 - ca * 62;
      if (shadow) { c.fillStyle = c.strokeStyle = "#263846"; c.lineCap = "round";
        c.lineWidth = 18; c.beginPath(); c.moveTo(mx, my); c.lineTo(PX, PY); c.stroke();
        c.lineWidth = 2 * R + 6; c.beginPath(); c.moveTo(tipX, tipY); c.lineTo(tipX + ca * LEN, tipY + sa * LEN); c.stroke(); c.restore(); return; }
      const pa = Math.atan2(PY - my, PX - mx);
      const nx = -Math.sin(pa), ny = Math.cos(pa);
      const pg = c.createLinearGradient(mx - nx * 9, my - ny * 9, mx + nx * 9, my + ny * 9);
      pg.addColorStop(0, "#7A8791"); pg.addColorStop(.25, "#3C4B57"); pg.addColorStop(.7, "#1B232C"); pg.addColorStop(1, "#0E1317");
      c.lineCap = "butt"; c.strokeStyle = pg; c.lineWidth = 17; c.beginPath(); c.moveTo(mx, my); c.lineTo(PX, PY); c.stroke();
      // twist-lock collars
      [150, 330].forEach(dd => { const x = mx + Math.cos(pa) * dd, y = my + Math.sin(pa) * dd;
        const cg = c.createLinearGradient(x - nx * 12, y - ny * 12, x + nx * 12, y + ny * 12); cg.addColorStop(0, "#56636E"); cg.addColorStop(.5, "#1B232C"); cg.addColorStop(1, "#0B0F12");
        c.strokeStyle = cg; c.lineWidth = 24; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(pa) * 30, y + Math.sin(pa) * 30); c.stroke(); });
      // cable: XLR tail loops up to the pole
      const xx = tipX + ca * (LEN + 26), xy = tipY + sa * (LEN + 26);
      c.strokeStyle = "#11161B"; c.lineWidth = 5; c.lineCap = "round";
      c.beginPath(); c.moveTo(xx, xy); c.bezierCurveTo(xx + 50, xy + 30, mx + 120, my + 60, mx + Math.cos(pa) * 200, my + Math.sin(pa) * 200 + 6); c.stroke();
      // ---- local mic frame (x along the axis from the tip)
      c.save(); c.translate(tipX, tipY); c.rotate(ang);
      // suspension: mount block + two struts + rings with elastic lyres
      const blk = c.createLinearGradient(0, -78, 0, -48); blk.addColorStop(0, "#46535F"); blk.addColorStop(1, "#151B22");
      c.fillStyle = blk; c.beginPath(); c.roundRect(176, -84, 100, 26, 8); c.fill();
      c.fillStyle = "#151B22"; c.beginPath(); c.roundRect(214, -100, 26, 22, 5); c.fill();
      [190, 262].forEach(x => {
        c.fillStyle = "#1B232C"; c.fillRect(x - 4, -60, 8, 20);
        c.strokeStyle = "rgba(18,24,32,.85)"; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(x - 14, -44); c.quadraticCurveTo(x, -R - 8, x - 14, -R - 2); c.moveTo(x + 14, -44); c.quadraticCurveTo(x, -R - 8, x + 14, -R - 2); c.stroke();
        c.beginPath(); c.ellipse(x, -48, 16, 5, 0, 0, Math.PI * 2); c.fillStyle = "#27323C"; c.fill();
      });
      // body cylinder: lit top, dark underside, specular stripe
      const bg = c.createLinearGradient(0, -R, 0, R);
      bg.addColorStop(0, "#56636E"); bg.addColorStop(.16, "#9AA6AE"); bg.addColorStop(.26, "#46535F"); bg.addColorStop(.6, "#1B232C"); bg.addColorStop(.92, "#0B0F12"); bg.addColorStop(1, "#27323C");
      c.fillStyle = bg; c.beginPath(); c.roundRect(60, -R, LEN - 60, 2 * R, 6); c.fill();
      // slotted interference tube (front half)
      for (let i = 0; i < 8; i++) { const x = 118 + i * 15; c.fillStyle = "rgba(6,8,10,.85)"; c.beginPath(); c.roundRect(x, -R + 7, 7, 2 * R - 14, 3.5); c.fill();
        c.fillStyle = "rgba(255,255,255,.12)"; c.fillRect(x, -R + 7, 7, 1.5); }
      // rings on the body
      [190, 262].forEach(x => { const rg = c.createLinearGradient(0, -R - 4, 0, R + 4); rg.addColorStop(0, "#3C4B57"); rg.addColorStop(.5, "#0E1317"); rg.addColorStop(1, "#1B232C");
        c.fillStyle = rg; c.beginPath(); c.roundRect(x - 7, -R - 4, 14, 2 * R + 8, 4); c.fill(); });
      // XLR end cap
      const eg = c.createLinearGradient(0, -R + 3, 0, R - 3); eg.addColorStop(0, "#C9D1D6"); eg.addColorStop(.3, "#8E9AA3"); eg.addColorStop(1, "#3C4B57");
      c.fillStyle = eg; c.beginPath(); c.roundRect(LEN - 4, -R + 4, 30, 2 * R - 8, 4); c.fill();
      // foam windshield over the tip: soft rounded capsule with texture + shading
      c.save(); c.beginPath(); c.roundRect(-16, -R - 9, 112, 2 * R + 18, R + 9); c.clip();
      c.drawImage(s.fz, -16, -R - 9, 112, 2 * R + 18);
      const fg = c.createLinearGradient(0, -R - 9, 0, R + 9); fg.addColorStop(0, "rgba(220,228,232,.45)"); fg.addColorStop(.3, "rgba(220,228,232,.08)"); fg.addColorStop(.75, "rgba(10,14,18,.25)"); fg.addColorStop(1, "rgba(10,14,18,.5)");
      c.fillStyle = fg; c.fillRect(-16, -R - 9, 112, 2 * R + 18); c.restore();
      c.restore();
      c.restore();
    };
    const sv = clamp(lt / 0.04) * (1 - clamp((lt - (d - 0.02)) / 0.1));
    const cb = L.cb; cb.save(); cb.globalAlpha = 0.22 * sv * clamp(inn); cb.filter = "blur(16px)"; draw(cb, true); cb.restore(); cb.filter = "none";
    L.cf.save(); L.cf.globalAlpha = sv; draw(L.cf, false); L.cf.restore();
    // level meter
    const mi = spring(lt - 0.16, 0.7, 15), mo = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.m, clamp((lt - 0.16) / 0.08) * (1 - mo), mo * 6, `translateY(${((1 - mi) * 24 + mo * 10).toFixed(1)}px)`);
    const R2 = rng(Math.floor(lt * 30) + 991); R2();
    const syl = Math.max(0, Math.sin(lt * 21)) ** 0.6 * Math.max(0, Math.sin(lt * 7.3 + 1));
    const live = clamp((lt - 0.06) / 0.1) * (1 - clamp((lt - 0.82) / 0.2));
    const lvl = clamp((0.32 + 0.6 * syl + 0.1 * R2()) * live + 0.06);
    const pk = Math.max(lvl, Math.min(0.93, 0.62 + 0.3 * live)), pki = Math.min(27, Math.floor(pk * 28));
    s.S.forEach((g, i) => { const f = (i + 0.5) / 28;
      g.style.background = i === pki && live > 0.2 ? "#B8703F" : f < lvl ? `rgba(245,247,246,${(0.55 + 0.45 * f).toFixed(2)})` : "rgba(245,247,246,.1)"; });
    txt(s.db, (lvl > 0.08 ? "−" + Math.round(42 - lvl * 34) : "−∞") + " dB");
    s.rec.style.opacity = Math.floor(lt * 3) % 2 ? "0.45" : "1";
  },
});
