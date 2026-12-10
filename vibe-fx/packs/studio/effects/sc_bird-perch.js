// Bird Perch: a small minimal graphite bird with a copper breast flies in, lands on the chair back beside him with a little
// bounce, looks around, hop-turns, and flies off.
FX.def("sc_bird-perch", {
  name: "Bird Perch", cat: "decor",
  desc: "A small minimal graphite bird with a walnut-copper breast flaps in from the right, lands on the walnut chair back beside him with a soft bounce, cocks its head, hop-turns to look around, then flies off.",
  use: "Light, charming or 'a little visitor' moments, nature or calm-morning content, and playful pauses in a talk.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, 0.6], ["pv-pop3", 0.36, -19, 0.3], ["pv-tick", 0.52, -24, 0.3], ["pv-tick2", 0.66, -23, 0.3], ["pv-swipe", 0.86, -20, 0.5]],
  setup() { return {}; },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, c = L.cf;
    const PX = 812, PY = 928, S = 1.8;                  // perch point: top of the chair back
    const LAND = 0.36, TURN = 0.62, OFF = d - 0.32;
    let x, y, facing = -1, wing = 0, perched = false, tilt = 0, sq = 1, legs = 0;
    const flap = (t, sp = 34) => Math.sin(t * sp);
    if (lt < LAND) {                                  // fly in along a curve, slowing down
      const p = clamp(lt / LAND), e = oCubic(p);
      x = lerp(1140, PX, e); y = lerp(560, PY, e) - Math.sin(Math.PI * e) * 120;
      wing = flap(lt) * (1 - p * 0.3); tilt = (1 - e) * 0.25 - Math.max(0, p - 0.8) * 1.2; legs = clamp((p - 0.75) / 0.25);
    } else if (lt < OFF) {                            // perched: settle, look around, hop-turn
      perched = true; legs = 1;
      const st = lt - LAND;
      x = PX; y = PY - Math.max(0, Math.sin(st * 22) * Math.exp(-st * 10)) * 6;
      sq = 1 - Math.sin(st * 22) * Math.exp(-st * 12) * 0.08;
      wing = st < 0.1 ? flap(st, 40) * (1 - st / 0.1) * 0.6 : 0;
      tilt = st < 0.12 ? 0 : Math.sin((st - 0.12) * 14) * 0.18 * clamp((TURN - lt) / 0.05);
      if (lt >= TURN) { facing = 1; const h = lt - TURN; y -= Math.sin(Math.PI * clamp(h / 0.1)) * 14; tilt = h > 0.14 ? -0.2 * Math.sin((h - 0.14) * 12) : 0; }
    } else {                                          // take off to the upper right
      const p = clamp((lt - OFF) / 0.4), e = iCubic(p) * 0.7 + p * 0.3;
      facing = 1; legs = 1 - clamp(p / 0.2);
      x = lerp(PX, 1180, e); y = lerp(PY, 520, e) - Math.sin(Math.PI * e) * 60;
      wing = flap(lt, 38); tilt = -0.35 * clamp(p * 3);
    }
    const a = clamp(lt / 0.05) * (1 - clamp((lt - (d + 0.02)) / 0.06));
    if (a <= 0 || x > 1160) return;
    c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(facing * S, S * sq);
    // contact shadow on the chair top while perched
    if (perched) { c.save(); c.scale(1, 1); c.fillStyle = "rgba(30,20,14,.28)"; c.beginPath(); c.ellipse(4, 0, 18, 3.2, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    c.translate(0, -24); c.rotate(-tilt);
    c.shadowColor = "rgba(30,44,56,.26)"; c.shadowBlur = 10; c.shadowOffsetX = 8 * facing; c.shadowOffsetY = 8;
    // legs
    if (legs > 0) { c.strokeStyle = "#1B232C"; c.lineWidth = 1.8; c.lineCap = "round"; c.beginPath();
      c.moveTo(2, 12); c.lineTo(1, 12 + 12 * legs); c.moveTo(8, 11); c.lineTo(8, 11 + 13 * legs); c.stroke(); }
    // tail
    c.fillStyle = "#1F2830"; c.beginPath(); c.moveTo(-16, 0); c.lineTo(-35, -9 - (perched ? Math.max(0, Math.sin(lt * 18)) * 3 : 0)); c.lineTo(-33, -1); c.lineTo(-15, 8); c.closePath(); c.fill();
    // body
    const bg = c.createLinearGradient(0, -22, 0, 18); bg.addColorStop(0, "#3C4B57"); bg.addColorStop(1, "#1B232C");
    c.fillStyle = bg; c.beginPath(); c.moveTo(-20, 1);
    c.bezierCurveTo(-16, -18, 4, -24, 17, -15); c.bezierCurveTo(26, -4, 21, 12, 8, 15); c.bezierCurveTo(-6, 18, -18, 12, -20, 1); c.closePath(); c.fill();
    c.shadowColor = "transparent";
    // copper breast
    c.save(); c.clip(); c.fillStyle = "#B8703F"; c.beginPath(); c.ellipse(14, 6, 11, 10, -0.3, 0, Math.PI * 2); c.fill(); c.restore();
    // head
    c.fillStyle = "#27323C"; c.beginPath(); c.arc(19, -16, 11, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#E3E9EC"; c.beginPath(); c.moveTo(29, -19); c.lineTo(40, -15.5); c.lineTo(29, -12.5); c.closePath(); c.fill();
    c.fillStyle = "#07090C"; c.beginPath(); c.arc(23.4, -18.5, 2.3, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(24.2, -19.3, 0.7, 0, Math.PI * 2); c.fill();
    // wing (pivots at the shoulder)
    c.save(); c.translate(-2, -10); c.rotate(-wing * 1.1);
    const wg = c.createLinearGradient(-30, 0, 4, 0); wg.addColorStop(0, "#121820"); wg.addColorStop(1, "#56656F");
    c.fillStyle = wg; c.beginPath(); c.moveTo(6, 0); c.bezierCurveTo(-3, -7, -18, -7, -26, 3); c.bezierCurveTo(-15, 7, -4, 7, 6, 0); c.closePath(); c.fill();
    c.strokeStyle = "rgba(245,247,246,.25)"; c.lineWidth = 1; c.beginPath(); c.moveTo(2, -1); c.bezierCurveTo(-6, -4, -15, -4, -23, 2); c.stroke();
    c.restore();
    c.restore();
  },
});
