// Viewfinder REC: a cinema-camera viewfinder powers on over the shot: corner brackets, saffron REC + running
// timecode, battery, exposure strip, audio meters, and an AF box that hunts then locks onto his face with a punch-in.
FX.def("pu_viewfinder-rec", {
  name: "Viewfinder REC", cat: "frame",
  desc: "A cinema-camera viewfinder powers on over the shot: crisp corner brackets, a blinking saffron REC dot with running timecode, battery and exposure readouts, live audio meters, and an autofocus box that hunts and then locks onto his face.",
  use: "Behind-the-scenes, 'we're rolling', vlog or creator moments: any beat that should feel shot live on a real camera.",
  needs: ["head"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-click", 0.0, -16], ["pv-glass", 0.04, -22], ["pv-tick", 0.38, -21], ["pv-tick2", 0.46, -20], ["pv-pop", 0.56, -17], ["record-stop", 1.02, -20]],
  setup(L) {
    const ov = el("div", "abs", L.OV); ov.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const X0 = 64, X1 = 1016, Y0 = 204, Y1 = 1596, A = 76;
    const NS = "http://www.w3.org/2000/svg";
    const br = document.createElementNS(NS, "svg"); br.setAttribute("width", 1080); br.setAttribute("height", 1920);
    br.style.cssText = "position:absolute;left:0;top:0;overflow:visible;transform-origin:540px 900px;filter:drop-shadow(0 2px 6px rgba(8,4,28,.45))";
    br.innerHTML = `<g fill="none" stroke="#F5F1FA" stroke-width="4" stroke-linecap="square">
      <path d="M${X0} ${Y0 + A}V${Y0}H${X0 + A}M${X1 - A} ${Y0}H${X1}V${Y0 + A}M${X1} ${Y1 - A}V${Y1}H${X1 - A}M${X0 + A} ${Y1}H${X0}V${Y1 - A}"/></g>
      <g stroke="rgba(245,241,250,.14)" stroke-width="1.5">
      <path d="M${X0 + (X1 - X0) / 3} ${Y0 + 120}V${Y1 - 120}M${X0 + 2 * (X1 - X0) / 3} ${Y0 + 120}V${Y1 - 120}M${X0 + 120} ${Y0 + (Y1 - Y0) / 3}H${X1 - 120}M${X0 + 120} ${Y0 + 2 * (Y1 - Y0) / 3}H${X1 - 120}"/></g>
      <g stroke="rgba(245,241,250,.6)" stroke-width="2"><path d="M528 ${(Y0 + Y1) / 2}h24M540 ${(Y0 + Y1) / 2 - 12}v24"/></g>`;
    ov.appendChild(br);
    const mono = "font:500 22px var(--mono);letter-spacing:.16em;color:var(--ivory);white-space:nowrap;text-shadow:0 1px 8px rgba(8,4,28,.6);";
    const top = el("div", "abs", ov);
    top.style.cssText = `left:${X0 + 34}px;top:${Y0 + 26}px;width:${X1 - X0 - 68}px;display:flex;justify-content:space-between;align-items:center;${mono}`;
    top.innerHTML = `<span style="display:flex;align-items:center;gap:12px"><i class="rd" style="width:16px;height:16px;border-radius:50%;background:var(--saffron);box-shadow:0 0 16px rgba(255,181,71,.9);display:inline-block"></i><b style="font-weight:700">REC</b><span class="tc">00:00:00:00</span></span>
      <span style="color:var(--bone)">4K · 24P</span>
      <span style="display:flex;align-items:center;gap:10px"><svg width="44" height="22" viewBox="0 0 44 22"><rect x="1" y="1" width="38" height="20" rx="4" fill="none" stroke="#F5F1FA" stroke-width="2"/><rect x="40" y="7" width="3" height="8" rx="1" fill="#F5F1FA"/><rect class="bt" x="4" y="4" width="28" height="14" rx="2" fill="#F5F1FA"/></svg><span>87%</span></span>`;
    const bot = el("div", "abs", ov);
    bot.style.cssText = `left:${X0 + 34}px;top:${Y1 - 64}px;width:${X1 - X0 - 68}px;display:flex;justify-content:space-between;align-items:center;${mono}`;
    bot.innerHTML = `<span class="mt" style="display:flex;flex-direction:column;gap:7px"></span><span style="color:var(--bone)">ISO 800&nbsp;&nbsp;ƒ1.8&nbsp;&nbsp;1/50&nbsp;&nbsp;<span style="color:var(--lilac)">5600K</span></span>`;
    const mt = bot.querySelector(".mt"), segs = [];
    for (let c = 0; c < 2; c++) { const row = el("div", "", mt); row.style.cssText = "display:flex;gap:4px;align-items:center";
      el("span", "", row, c ? "R" : "L").style.cssText = "font-size:20px;width:20px;color:var(--muted)";
      const r = []; for (let i = 0; i < 14; i++) { const sg = el("i", "", row); sg.style.cssText = "display:inline-block;width:10px;height:10px;border-radius:2px;background:rgba(245,241,250,.16)"; r.push(sg); } segs.push(r); }
    const af = el("div", "abs", L.OV);
    af.style.cssText = "left:0;top:0;width:100px;height:100px;";
    af.innerHTML = `<svg class="afs" style="position:absolute;left:0;top:0;overflow:visible" width="100" height="100"><path class="afp" fill="none" stroke="#F5F1FA" stroke-width="3"/></svg>
      <div class="afl" style="position:absolute;left:0;top:-40px;${mono}font-size:20px"></div>`;
    return { ov, br, top, bot, segs, rd: top.querySelector(".rd"), tc: top.querySelector(".tc"), af, afp: af.querySelector(".afp"), afl: af.querySelector(".afl") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    L.hud("min");
    const pin = k.inn(0.22, oExpo), out = k.out(0.16, iCubic);
    const on = Math.min(clamp(lt / 0.06), 1 - out);
    s.br.style.transform = `scale(${(1.07 - 0.07 * pin + 0.05 * out).toFixed(4)})`;
    s.br.style.opacity = on.toFixed(3);
    fx(s.top, on, 0, `translateY(${((1 - pin) * -18).toFixed(1)}px)`);
    fx(s.bot, on, 0, `translateY(${((1 - pin) * 18).toFixed(1)}px)`);
    s.rd.style.opacity = (Math.floor((lt + 0.02) / 0.28) % 2 === 0 ? 1 : 0.25).toFixed(2);
    const fr = Math.round(k.t * 24);
    txt(s.tc, `00:00:${String(Math.floor(fr / 24)).padStart(2, "0")}:${String(fr % 24).padStart(2, "0")}`);
    s.segs.forEach((row, c) => {
      const r = rng(k.F * 7 + c * 101 + 5); r(); const lvl = 6 + Math.floor((0.5 + 0.5 * Math.sin(k.F * 0.9 + c)) * 4 + r() * 4);
      row.forEach((sg, i) => { sg.style.background = i < lvl ? (i >= 12 ? "var(--lilac)" : "rgba(245,241,250,.85)") : "rgba(245,241,250,.16)"; });
    });
    // autofocus: hunts from a wide box, then locks onto the face
    const [hx, ht, hw, chin] = k.head;
    const fw = hw * 2 * 1.45, fh = (chin - ht) * 1.28, fcx = hx, fcy = (ht + chin) / 2;
    const hunt = clamp((lt - 0.1) / 0.36), lock = lt >= 0.46;
    const hp = ioCubic(hunt);
    const wob = (1 - hunt) * 0.08 * Math.sin(lt * 30) + (lock ? 0 : 0.03 * Math.sin(lt * 46) * (1 - hp));
    let bw = lerp(fw * 1.8, fw, hp) * (1 + wob), bh = lerp(fh * 1.7, fh, hp) * (1 + wob);
    const pulse = lock ? Math.sin(clamp((lt - 0.46) / 0.16) * Math.PI * 2) * (1 - clamp((lt - 0.46) / 0.16)) : 0;
    bw *= 1 + 0.06 * pulse; bh *= 1 + 0.06 * pulse;
    const bx = lerp(fcx + 70, fcx, hp) - bw / 2, by = lerp(fcy + 150, fcy, hp) - bh / 2;
    const c = Math.min(bw, bh) * 0.24;
    s.afp.setAttribute("d", `M0 ${c}V0H${c}M${bw - c} 0H${bw}V${c}M${bw} ${bh - c}V${bh}H${bw - c}M${c} ${bh}H0V${bh - c}`);
    s.afp.setAttribute("stroke", lock ? "#F5F1FA" : "#B9A8F2");
    s.afp.setAttribute("stroke-width", lock ? 3.5 : 2.5);
    s.af.style.transform = `translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;
    s.af.style.opacity = (clamp((lt - 0.08) / 0.08) * (1 - out)).toFixed(3);
    s.afl.innerHTML = lock ? `<span style="color:var(--ivory)">● AF LOCK · FACE</span>` : `<span style="color:var(--lilac)">○ AF-C · SEARCH</span>`;
    // gentle punch-in on lock, back to rest by t1
    const pi = ioCubic(clamp((lt - 0.46) / 0.3)) * (1 - ioCubic(clamp((lt - (k.d - 0.24)) / 0.24)));
    L.cam({ s: 1 + 0.04 * pi, ox: fcx, oy: fcy });
  },
});
