// Light Meter: a handheld incident light meter rises beside him; the copper needle swings across the EV dial and the
// readouts roll through stops before settling on f/2.8 · 1/125 · ISO 100.
FX.def("sc_light-meter", {
  name: "Light Meter", cat: "ui",
  desc: "A graphite handheld light meter with a white incident dome rises beside him, takes a reading off his face, the copper needle swings across the EV dial and the readouts roll through the stops before locking on f/2.8, 1/125, ISO 100.",
  use: "Photography, lighting or 'getting the exposure right' moments, or any reel about measuring and dialling something in.",
  needs: ["head"],
  params: { f: "2.8", shutter: "125", iso: "100" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-click", 0.16, -18, -0.4], ["pv-tick", 0.3, -22, -0.4], ["pv-tick2", 0.42, -22, -0.4], ["pv-tick", 0.54, -22, -0.4], ["pv-chime", 0.66, -18, -0.3], ["pv-whoosh", 1.0, -20, -0.3]],
  setup(L) {
    const X = 84, Y = 418, Wd = 380;
    const dev = el("div", "abs", L.OV);
    dev.style.cssText = `left:${X}px;top:${Y}px;width:${Wd}px;height:640px;transform-origin:0 0;`;
    // ticks of the dial
    let ticks = "";
    for (let i = 0; i <= 20; i++) {
      const a = (-60 + i * 6) * Math.PI / 180, r0 = i % 5 ? 118 : 108, r1 = 130;
      ticks += `<line x1="${(150 + Math.sin(a) * r0).toFixed(1)}" y1="${(150 - Math.cos(a) * r0).toFixed(1)}" x2="${(150 + Math.sin(a) * r1).toFixed(1)}" y2="${(150 - Math.cos(a) * r1).toFixed(1)}" stroke="#121820" stroke-opacity="${i % 5 ? .45 : .9}" stroke-width="${i % 5 ? 2 : 3}"/>`;
      if (i % 5 === 0) ticks += `<text x="${(150 + Math.sin(a) * 90).toFixed(1)}" y="${(150 - Math.cos(a) * 90 + 7).toFixed(1)}" text-anchor="middle" font-family="Mono" font-size="20" fill="#3C4B57">${8 + i / 5 * 2}</text>`;
    }
    dev.innerHTML = `
      <div class="dome" style="position:absolute;left:${Wd / 2 - 78}px;top:0;width:156px;height:96px;border-radius:78px 78px 10px 10px;
        background:radial-gradient(70% 90% at 34% 26%,#FFFFFF 0%,#F2F4F4 40%,#C9D2D7 100%);box-shadow:inset -10px -8px 22px rgba(60,75,87,.25),0 6px 14px rgba(38,56,70,.2)"></div>
      <div style="position:absolute;left:${Wd / 2 - 96}px;top:88px;width:192px;height:24px;border-radius:8px;background:linear-gradient(180deg,#3C4B57,#1B232C)"></div>
      <div class="body" style="position:absolute;left:0;top:106px;width:${Wd}px;height:534px;border-radius:46px;
        background:linear-gradient(160deg,#2E3A45 0%,#1B232C 55%,#151B22 100%);border:1px solid rgba(245,247,246,.14);
        box-shadow:0 40px 90px rgba(38,56,70,.34),0 10px 26px rgba(38,56,70,.22),inset 0 1px 0 rgba(255,255,255,.12)">
        <div style="position:absolute;left:24px;right:24px;top:24px;height:250px;border-radius:30px;background:linear-gradient(180deg,#F7F9F9,#E3E9EC);
          box-shadow:inset 0 2px 6px rgba(18,24,32,.18);overflow:hidden">
          <svg width="332" height="250" viewBox="-16 0 332 250" style="position:absolute;left:0;top:0">
            <path d="M ${150 + Math.sin(-1.047) * 140} ${150 - Math.cos(-1.047) * 140} A 140 140 0 0 1 ${150 + Math.sin(1.047) * 140} ${150 - Math.cos(1.047) * 140}" fill="none" stroke="#A9BCC8" stroke-width="4"/>
            ${ticks}
            <text x="150" y="214" text-anchor="middle" font-family="Mono" font-size="20" letter-spacing="4" fill="#6F8492">EV · INCIDENT</text>
          </svg>
          <div class="ndl" style="position:absolute;left:166px;top:28px;width:4px;height:136px;margin-left:-2px;border-radius:2px;background:var(--copper);transform-origin:2px 122px;box-shadow:0 2px 4px rgba(18,24,32,.25)"></div>
          <div style="position:absolute;left:155px;top:139px;width:22px;height:22px;border-radius:50%;background:#1B232C;border:3px solid #F5F7F6"></div>
        </div>
        <div style="position:absolute;left:30px;top:300px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted-l)">APERTURE</div>
        <div style="position:absolute;left:30px;top:324px;height:96px;overflow:hidden;width:320px">
          <div class="fv" style="font:400 96px/96px var(--serif);color:var(--ivory);letter-spacing:-.02em;white-space:nowrap"></div></div>
        <div style="position:absolute;left:30px;right:30px;top:432px;height:1px;background:rgba(245,247,246,.18)"></div>
        <div style="position:absolute;left:30px;top:450px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted-l)">SHUTTER</div>
        <div class="sv" style="position:absolute;left:30px;top:476px;font:600 34px var(--sans);color:var(--ivory);letter-spacing:.01em"></div>
        <div style="position:absolute;left:200px;top:450px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted-l)">ISO</div>
        <div class="iv" style="position:absolute;left:200px;top:476px;font:600 34px var(--sans);color:var(--ivory)"></div>
        <div class="led" style="position:absolute;right:30px;top:306px;width:10px;height:10px;border-radius:50%;background:#F5F7F6"></div>
      </div>`;
    const beam = document.createElement("canvas");
    return { dev, ndl: dev.querySelector(".ndl"), fv: dev.querySelector(".fv"), sv: dev.querySelector(".sv"), iv: dev.querySelector(".iv"),
      led: dev.querySelector(".led"), dome: dev.querySelector(".dome"), X, Y, Wd };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const pin = spring(lt, 0.62, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const y = (1 - pin) * 520 + pout * 160, rot = (1 - pin) * -8 + pout * 4;
    fx(s.dev, clamp(lt / 0.08) * (1 - pout), pout * 8, `translateY(${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(.86)`);
    // measuring: 0.16 .. 0.66
    const mp = clamp((lt - 0.16) / 0.5);
    const target = 9;  // degrees on the dial (EV ~ 13)
    const sweep = mp <= 0 ? -58 : lerp(-58, target, 1 - Math.exp(-mp * 5)) + Math.sin(mp * 22) * 26 * Math.exp(-mp * 5.5);
    s.ndl.style.transform = `rotate(${sweep.toFixed(2)}deg)`;
    const FS = ["1.4", "2", "2.8", "4", "5.6", "8", "11", "16"], SS = ["15", "30", "60", "125", "250", "500"], IS = ["400", "200", "100"];
    const roll = (arr, fin, p, n) => { if (p >= 1) return fin; const i = Math.floor(p * n) % arr.length; return arr[(arr.indexOf(fin) + 1 + i) % arr.length]; };
    txt(s.fv, "f/" + roll(FS, P.f, mp, 9));
    txt(s.sv, "1/" + roll(SS, P.shutter, clamp((lt - 0.2) / 0.42), 7));
    txt(s.iv, roll(IS, P.iso, clamp((lt - 0.24) / 0.3), 3));
    const lock = clamp((lt - 0.66) / 0.08);
    s.fv.style.transform = `translateY(${(mp < 1 ? 0 : (1 - oBack(lock)) * 30).toFixed(1)}px)`;
    s.led.style.background = mp > 0 && mp < 1 ? (Math.floor(lt * 16) % 2 ? "#F5F7F6" : "#6F8492") : "#F5F7F6";
    s.led.style.boxShadow = lock > 0 ? `0 0 ${(12 * lock).toFixed(1)}px rgba(245,247,246,.9)` : "none";
    // reading line from the dome to his face (back canvas, dashed, soft)
    const c = L.cb, [hx, ht, hw, chin] = k.head;
    const ra = clamp((lt - 0.12) / 0.2) * (1 - clamp((lt - (d - 0.3)) / 0.14)) * (1 - pout);
    if (ra > 0) {
      const x0 = s.X + (s.Wd / 2 + 70) * .86, y0 = s.Y + 44 + y, x1 = hx - hw - 18, y1 = (ht + chin) / 2 + 10;
      const dp = oExpo(clamp((lt - 0.12) / 0.3));
      c.save(); c.globalAlpha = ra * 0.85; c.strokeStyle = "rgba(18,24,32,.7)"; c.lineWidth = 2.5; c.setLineDash([6, 8]); c.lineDashOffset = -lt * 60;
      c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, dp), lerp(y0, y1, dp)); c.stroke(); c.setLineDash([]);
      if (dp > 0.95) { c.strokeStyle = "rgba(18,24,32,.7)"; c.beginPath(); c.arc(x1, y1, 9 + 4 * Math.sin(lt * 12), 0, Math.PI * 2); c.stroke();
        c.fillStyle = "#121820"; c.beginPath(); c.arc(x1, y1, 3.5, 0, Math.PI * 2); c.fill(); }
      c.restore();
    }
  },
});
