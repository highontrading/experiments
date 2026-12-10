// Paint Roller: a loaded roller on a long handle rolls across the wall behind him and lays a wet stripe of claret,
// nap texture and all; a "wet paint" chip names the colour.
FX.def("pk_paint-roller", {
  name: "Paint Roller", cat: "decor",
  desc: "A paint roller loaded with claret rolls across the blush wall behind him, laying a fresh wet stripe with real nap texture, ragged edges and a satin sheen, then a 'wet paint' colour chip pins the shade.",
  use: "Rebrands, 'new era' and colour announcements: refresh the set without leaving it.",
  needs: ["cut"],
  params: { colour: "#7E1F3A", name: "Claret", code: "8E2440", y: 640, h: 250 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.04, -20, -0.7], ["paper", 0.1, -18, -0.4], ["paper", 0.38, -20, 0.2], ["pv-whoosh", 0.62, -22, 0.7], ["pv-pop2", 0.72, -19, -0.6], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    // roller assembly (drawn once in SVG, moved per frame)
    const RW = 78, RH = P.h + 34;
    const rol = el("div", "abs", L.IB);
    rol.style.cssText = `left:0;top:${P.y - 17}px;width:${RW}px;height:${RH}px;`;
    const frame = el("div", "abs", rol);
    frame.style.cssText = "left:0;top:0;width:400px;height:900px;";
    frame.innerHTML = `<svg width="400" height="900" style="position:absolute;left:-160px;top:0;overflow:visible">
      <defs><linearGradient id="pr-steel" x1="0" x2="1"><stop offset="0" stop-color="#8F7F82"/><stop offset=".5" stop-color="#F4ECEC"/><stop offset="1" stop-color="#8F7F82"/></linearGradient>
      <linearGradient id="pr-handle" x1="0" x2="1"><stop offset="0" stop-color="#E8D6CC"/><stop offset=".45" stop-color="#FFF9F3"/><stop offset="1" stop-color="#CDB6AA"/></linearGradient>
      <linearGradient id="pr-gold" x1="0" x2="1"><stop offset="0" stop-color="#A8803F"/><stop offset=".5" stop-color="#F3DDB0"/><stop offset="1" stop-color="#A8803F"/></linearGradient></defs>
      <path d="M${160 + RW / 2} ${RH - 2} V${RH + 30} L${160 + RW / 2 - 70} ${RH + 120}" fill="none" stroke="url(#pr-steel)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="translate(${160 + RW / 2 - 70} ${RH + 120}) rotate(28)">
        <rect x="-15" y="-6" width="30" height="40" rx="5" fill="url(#pr-gold)"/>
        <rect x="-18" y="30" width="36" height="1200" rx="18" fill="url(#pr-handle)"/>
      </g></svg>`;
    const drum = el("div", "abs", rol);
    drum.style.cssText = `left:0;top:12px;width:${RW}px;height:${RH - 24}px;border-radius:10px;overflow:hidden;` +
      `box-shadow:0 18px 30px rgba(74,14,32,.35);`;
    const nap = el("div", "abs", drum);
    nap.style.cssText = `left:0;top:0;width:${RW}px;height:100%;` +
      `background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0 5px,rgba(255,220,226,.16) 5px 7px,rgba(40,4,14,.18) 7px 9px,rgba(255,255,255,0) 9px 13px),${P.colour};`;
    const shade = el("div", "abs", drum);
    shade.style.cssText = "inset:0;background:linear-gradient(90deg,rgba(40,4,14,.55) 0%,rgba(40,4,14,0) 30%,rgba(255,230,234,.22) 48%,rgba(40,4,14,0) 66%,rgba(40,4,14,.6) 100%);";
    const capT = el("div", "abs", rol), capB = el("div", "abs", rol);
    [capT, capB].forEach((c, i) => c.style.cssText = `left:-3px;${i ? "bottom" : "top"}:0;width:${RW + 6}px;height:16px;border-radius:8px;` +
      `background:linear-gradient(90deg,#D9C6BC,#FFF9F3 45%,#C8B2A6);box-shadow:0 2px 4px rgba(74,14,32,.25);`);
    // wet-paint chip
    const chip = el("div", "abs", L.OV);
    chip.style.cssText = `left:66px;top:${P.y + P.h + 44}px;width:226px;border-radius:14px;overflow:hidden;background:#FFF7F0;box-shadow:var(--shadow-sm);`;
    chip.innerHTML = `<div style="height:92px;background:${P.colour};box-shadow:inset 0 -1px 0 rgba(0,0,0,.08)"></div>` +
      `<div style="padding:14px 18px 16px"><div style="font:400 40px/1 var(--serif);color:var(--ink)">${P.name}</div>` +
      `<div style="margin-top:10px;display:flex;align-items:center;gap:10px;font:500 20px var(--mono);letter-spacing:.1em;white-space:nowrap;color:var(--muted)">` +
      `<span style="width:9px;height:9px;border-radius:50%;background:var(--ember)"></span>WET · ${P.code}</div></div>`;
    // static per-effect randomness for the stripe edges and nap streaks
    const r = rng(777);
    const streaks = Array.from({ length: 46 }, () => ({ y: r(), a: r(), w: 0.6 + r() * 1.6, light: r() > 0.5, x0: r() * 500 - 100, len: 300 + r() * 900 }));
    const ph = [r() * 6, r() * 6, r() * 6, r() * 6];
    return { rol, nap, chip, streaks, ph, RW };
  },
  frame(k, L, s) {
    L.cut(true);
    const P = this.params, c = L.cb, lt = k.lt;
    const roll = ioSine(clamp((lt - 0.04) / 0.72));
    const rx = lerp(-140, 1180, roll);           // roller centre x
    const ex = k.out(0.2, iCubic);
    // the stripe
    const x1 = Math.min(1080, rx - 6), Y0 = P.y, Y1 = P.y + P.h;
    const nT = (x) => 3.2 * Math.sin(x * 0.021 + s.ph[0]) + 2.1 * Math.sin(x * 0.067 + s.ph[1]) + 1.2 * Math.sin(x * 0.19);
    const nB = (x) => 3.0 * Math.sin(x * 0.024 + s.ph[2]) + 2.2 * Math.sin(x * 0.071 + s.ph[3]) + 1.1 * Math.sin(x * 0.17 + 1);
    if (x1 > -20) {
      c.save();
      c.globalAlpha = 1 - ex;
      if (ex > 0.01) c.filter = `blur(${(ex * 6).toFixed(2)}px)`;
      c.beginPath(); c.moveTo(-20, Y0 + nT(-20));
      for (let x = -20; x <= x1; x += 6) c.lineTo(x, Y0 + nT(x));
      c.lineTo(x1, Y0 + 6); c.lineTo(x1, Y1 - 6);
      for (let x = x1; x >= -20; x -= 6) c.lineTo(x, Y1 + nB(x));
      c.closePath();
      c.fillStyle = P.colour; c.fill();
      c.save(); c.clip();
      // nap streaks, satin sheen and a heavier load near the roller
      for (const st of s.streaks) {
        c.fillStyle = st.light ? `rgba(255,214,222,${(0.02 + st.a * 0.05).toFixed(3)})` : `rgba(40,4,14,${(0.03 + st.a * 0.06).toFixed(3)})`;
        for (let xs = st.x0 - 1200; xs < x1; xs += st.len + 140) c.fillRect(xs, Y0 + st.y * P.h, Math.min(st.len, x1 - xs), st.w);
      }
      let g = c.createLinearGradient(0, Y0, 0, Y1);
      g.addColorStop(0, "rgba(255,226,232,.22)"); g.addColorStop(0.25, "rgba(255,226,232,.04)"); g.addColorStop(0.7, "rgba(40,4,14,0)"); g.addColorStop(1, "rgba(40,4,14,.22)");
      c.fillStyle = g; c.fillRect(-20, Y0 - 10, x1 + 40, P.h + 20);
      g = c.createLinearGradient(x1 - 160, 0, x1, 0);
      g.addColorStop(0, "rgba(40,4,14,0)"); g.addColorStop(1, "rgba(40,4,14,.25)");
      c.fillStyle = g; c.fillRect(x1 - 160, Y0 - 10, 160, P.h + 20);
      // a satin highlight glides along once the coat is down
      const sh = ioSine(clamp((lt - 0.55) / 0.5));
      if (sh > 0 && sh < 1) { const hx = lerp(-200, 1200, sh);
        g = c.createLinearGradient(hx - 120, 0, hx + 120, 0);
        g.addColorStop(0, "rgba(255,236,240,0)"); g.addColorStop(0.5, "rgba(255,236,240,.2)"); g.addColorStop(1, "rgba(255,236,240,0)");
        c.fillStyle = g; c.fillRect(hx - 120, Y0 - 10, 240, P.h + 20); }
      c.restore();
      c.restore();
      c.globalAlpha = 1; c.filter = "none";
    }
    // roller: rolls (nap texture travels with distance), slight bob from the pressure
    const on = roll > 0 && roll < 1;
    s.rol.style.display = on ? "block" : "none";
    if (on) {
      const bob = Math.sin(lt * 40) * 1.5;
      s.rol.style.transform = `translate(${(rx - s.RW / 2).toFixed(1)}px,${bob.toFixed(1)}px) rotate(${(-1.5 + 0.8 * Math.sin(lt * 9)).toFixed(2)}deg)`;
      s.nap.style.backgroundPosition = `${(-rx * 0.9).toFixed(1)}px 0`;
    }
    // colour chip
    const ca = spring(lt - 0.66, 0.66, 14);
    fx(s.chip, clamp(ca * 2) * (1 - ex), ex * 6, `translate(${((1 - ca) * -60 - ex * 40).toFixed(1)}px,0) rotate(${((1 - ca) * -6 - 2).toFixed(2)}deg)`);
  },
});
