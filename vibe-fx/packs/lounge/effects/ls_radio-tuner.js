// Radio Tuner: a mid-century walnut radio rises over his knees; the amber needle sweeps the backlit dial through static,
// overshoots, and locks onto the station, whose name lights up while the tuning eye closes. Then it sinks away.
FX.def("ls_radio-tuner", {
  name: "Radio Tuner", cat: "decor",
  desc: "A mid-century walnut radio rises in front of him; its amber needle sweeps the backlit glass dial through crackling static, overshoots and locks onto the station, which lights up by name.",
  use: "'Tune in', 'finding the right frequency', changing topics, music or podcast beats, or any 'dial it in' moment.",
  needs: [],
  params: { station: "LOUNGE", freq: "101.7", stations: [["JAZZ", 89.7], ["TALK", 94.5], ["LOUNGE", 101.7], ["SOUL", 106.3]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, 0], ["glitch", 0.14, -27, 0.1], ["pv-tick", 0.22, -25, -0.2], ["pv-tick2", 0.3, -25, 0.0], ["pv-tick", 0.38, -25, 0.2], ["glitch", 0.4, -29, 0.2], ["pv-chime", 0.6, -18, 0.15], ["pv-swipe", 0.98, -21, 0]],
  setup(L) {
    const P = this.params;
    const X = 110, Y = 1150, Wd = 850, Hd = 340;
    const F0 = 88, F1 = 108;
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${X}px;top:${Y}px;width:${Wd}px;height:${Hd}px;transform-origin:50% 100%;`;
    // contact shadow
    root.innerHTML = `<div style="position:absolute;left:40px;right:40px;bottom:-26px;height:50px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,10,3,.6),rgba(20,10,3,0));filter:blur(6px)"></div>`;
    const cab = el("div", "abs", root);
    cab.style.cssText = `inset:0;border-radius:38px;overflow:hidden;
      background:
        repeating-linear-gradient(92deg,rgba(255,220,170,.035) 0 3px,rgba(0,0,0,0) 3px 9px,rgba(30,12,2,.07) 9px 11px,rgba(0,0,0,0) 11px 23px),
        radial-gradient(120% 90% at 22% 0%,#7A4D2A 0%,#5A3519 40%,#3A210F 100%);
      box-shadow:0 34px 80px rgba(20,10,3,.6),0 10px 24px rgba(20,10,3,.45),inset 0 2px 0 rgba(255,214,160,.25),inset 0 -6px 14px rgba(20,8,2,.5);`;
    // grain streaks
    const gr = rng(77); let streaks = "";
    for (let i = 0; i < 26; i++) { const y = gr() * Hd, h = 1 + gr() * 3, a = 0.03 + gr() * 0.06;
      streaks += `<div style="position:absolute;left:0;right:0;top:${y.toFixed(0)}px;height:${h.toFixed(1)}px;background:linear-gradient(90deg,rgba(255,210,150,0),rgba(255,210,150,${a.toFixed(3)}) ${(gr() * 60 + 20).toFixed(0)}%,rgba(255,210,150,0));transform:rotate(${((gr() - 0.5) * 1.4).toFixed(2)}deg)"></div>`; }
    cab.innerHTML = streaks + `<div style="position:absolute;inset:14px;border-radius:28px;border:1.5px solid rgba(227,196,142,.5);box-shadow:inset 0 0 0 1px rgba(20,8,2,.4)"></div>`;
    // speaker grille (woven linen)
    const gri = el("div", "abs", cab);
    gri.style.cssText = `left:42px;top:42px;width:236px;height:${Hd - 84}px;border-radius:20px;
      background:repeating-linear-gradient(0deg,rgba(60,40,20,.28) 0 2px,rgba(0,0,0,0) 2px 4px),repeating-linear-gradient(90deg,rgba(60,40,20,.22) 0 2px,rgba(0,0,0,0) 2px 4px),
      radial-gradient(90% 80% at 40% 30%,#D9C7A6,#B8A07A 70%,#9C8460);
      box-shadow:inset 0 3px 10px rgba(20,8,2,.55),0 0 0 3px rgba(227,196,142,.55),0 0 0 5px rgba(40,20,8,.6);`;
    gri.innerHTML = `<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:8px 16px;border-radius:6px;
      background:linear-gradient(180deg,#F3D9A4,#C79C5A);color:#3A2410;font:400 26px/1 DMSerif;font-style:italic;letter-spacing:.02em;box-shadow:0 3px 6px rgba(20,8,2,.5)">Lamp Hour</div>`;
    // dial window
    const DX = 310, DY = 44, DW = Wd - DX - 42, DH = 168;
    const dial = el("div", "abs", cab);
    dial.style.cssText = `left:${DX}px;top:${DY}px;width:${DW}px;height:${DH}px;border-radius:18px;overflow:hidden;
      background:linear-gradient(180deg,#2A1A0D,#1A1009);box-shadow:inset 0 4px 14px rgba(0,0,0,.6),0 0 0 3px rgba(227,196,142,.6),0 0 0 5px rgba(40,20,8,.6);`;
    const glow = el("div", "abs", dial);
    glow.style.cssText = `inset:0;background:radial-gradient(70% 90% at 50% 55%,rgba(255,216,160,.9),rgba(255,170,90,.42) 62%,rgba(255,154,60,.12));`;
    const noise = document.createElement("canvas"); noise.width = 240; noise.height = 84;
    { const g = noise.getContext("2d"), im = g.createImageData(240, 84), r = rng(31);
      for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = 255; im.data[i + 1] = 220; im.data[i + 2] = 170; im.data[i + 3] = v > 200 ? (v - 200) * 4 : 0; }
      g.putImageData(im, 0, 0); }
    const nUrl = noise.toDataURL(); L.need(nUrl);
    const stat = el("div", "abs", dial);
    stat.style.cssText = `inset:0;background:url("${nUrl}") 0 0/240px 84px;mix-blend-mode:screen;opacity:0;`;
    const px = (f) => 36 + (f - F0) / (F1 - F0) * (DW - 72);
    let sc = "";
    for (let f = F0; f <= F1 + 1e-6; f += 0.5) {
      const big = Math.abs(f % 4) < 1e-6, mid = Math.abs(f % 1) < 1e-6;
      sc += `<div style="position:absolute;left:${px(f).toFixed(1)}px;top:${DH - 60}px;width:${big ? 2 : 1.2}px;height:${big ? 18 : mid ? 11 : 6}px;background:rgba(40,22,8,${big ? .9 : .7})"></div>`;
      if (big) sc += `<div style="position:absolute;left:${(px(f) - 30).toFixed(1)}px;width:60px;text-align:center;top:${DH - 38}px;font:700 20px var(--mono);color:rgba(40,22,8,.88)">${f}</div>`;
    }
    const scale = el("div", "abs", dial); scale.style.cssText = "inset:0;"; scale.innerHTML = sc +
      `<div style="position:absolute;left:18px;right:18px;top:${DH - 61}px;height:1.5px;background:rgba(40,22,8,.7)"></div>
       <div style="position:absolute;right:16px;top:12px;font:700 15px var(--mono);letter-spacing:.2em;color:rgba(40,22,8,.7)">FM · MHz</div>`;
    const names = P.stations.map(([n, f]) => {
      const d = el("div", "abs", dial);
      d.style.cssText = `left:${(px(f) - 70).toFixed(1)}px;width:140px;top:40px;text-align:center;font:400 28px/1 Fraunces;font-style:italic;color:rgba(40,22,8,.78);letter-spacing:.01em`;
      d.textContent = n.charAt(0) + n.slice(1).toLowerCase();
      return { d, f, n };
    });
    const needle = el("div", "abs", dial);
    needle.style.cssText = `left:0;top:10px;width:3px;height:${DH - 20}px;margin-left:-1.5px;border-radius:2px;background:linear-gradient(180deg,rgba(255,154,60,.2),#FF9A3C 20%,#FF9A3C 80%,rgba(255,154,60,.2));box-shadow:0 0 10px rgba(255,154,60,.9);`;
    const glass = el("div", "abs", dial);
    glass.style.cssText = `inset:0;background:linear-gradient(170deg,rgba(255,250,240,.22),rgba(255,250,240,0) 38%),linear-gradient(0deg,rgba(20,8,2,.35),rgba(20,8,2,0) 30%);`;
    // readout + tuning eye + knobs under the dial
    const row = el("div", "abs", cab);
    row.style.cssText = `left:${DX}px;top:${DY + DH + 26}px;width:${DW}px;height:84px;`;
    const knob = (x) => { const k = el("div", "abs", row);
      k.style.cssText = `left:${x}px;top:0;width:78px;height:78px;border-radius:50%;background:radial-gradient(circle at 36% 30%,#F8E3B8,#D2A866 35%,#8C6230 75%,#5A3B1C);
        box-shadow:0 8px 16px rgba(20,8,2,.55),inset 0 -3px 6px rgba(40,20,6,.5);`;
      k.innerHTML = `<div style="position:absolute;inset:10px;border-radius:50%;background:repeating-conic-gradient(rgba(60,36,12,.35) 0 4deg,rgba(255,240,210,.12) 4deg 8deg)"></div>
        <div class="mk" style="position:absolute;left:37px;top:8px;width:4px;height:18px;border-radius:2px;background:#3A2410"></div>`; return k; };
    const k1 = knob(0), k2 = knob(DW - 78);
    const read = el("div", "abs", row);
    read.style.cssText = `left:104px;top:4px;width:${DW - 208}px;height:72px;border-radius:14px;background:rgba(20,10,4,.55);box-shadow:inset 0 2px 8px rgba(0,0,0,.55);
      display:flex;align-items:center;justify-content:center;gap:16px;white-space:nowrap;`;
    read.innerHTML = `<span class="eye" style="width:14px;height:14px;border-radius:50%;background:#5A3B1C;box-shadow:inset 0 0 0 2px rgba(255,214,160,.2)"></span>
      <span class="fq" style="font:700 30px var(--mono);letter-spacing:.06em;color:var(--ivory)">88.0</span>
      <span class="nm" style="font:500 20px var(--mono);letter-spacing:.24em;color:rgba(246,238,223,.45)">SEARCHING</span>`;
    const q = (c) => row.querySelector(c);
    return { root, glow, stat, names, needle, k1: k1.querySelector(".mk").parentElement, k2, eye: q(".eye"), fq: q(".fq"), nm: q(".nm"), px, F0, F1 };
  },
  frame(k, L, s) {
    const lt = k.lt, P = this.params;
    const ein = spring(lt, 0.72, 15), ex = k.out(0.2, iCubic);
    fx(s.root, Math.min(1, lt / 0.1) * (1 - ex), ex * 6, `translateY(${((1 - ein) * 200 + ex * 160).toFixed(1)}px) rotate(${((1 - ein) * -3).toFixed(2)}deg)`);
    // needle: sweep 88 -> ~106 then back, overshoot and lock on the station
    const target = +P.freq;
    let f;
    const a = clamp((lt - 0.12) / 0.26), b = clamp((lt - 0.38) / 0.22);
    if (lt < 0.38) f = lerp(88.6, 106.2, ioCubic(a));
    else f = lerp(106.2, target, 1) + (106.2 - target) * (1 - spring(lt - 0.38, 0.42, 22)) ;
    f = clamp(f, 88, 108);
    s.needle.style.left = s.px(f).toFixed(1) + "px";
    const locked = lt > 0.58;
    const near = Math.abs(f - target) < 0.15;
    // static: strong between stations, gone once locked
    const dist = Math.min(...s.names.map(n => Math.abs(f - n.f)));
    const stAmt = locked ? Math.max(0, 1 - (lt - 0.58) / 0.1) * 0.3 : clamp(dist / 2.2) * 0.9 * clamp((lt - 0.1) / 0.1);
    const r = rng(k.F * 7 + 3);
    s.stat.style.opacity = stAmt.toFixed(3);
    s.stat.style.backgroundPosition = `${Math.floor(r() * 240)}px ${Math.floor(r() * 84)}px`;
    const flick = locked ? 1 : 0.72 + 0.28 * r();
    s.glow.style.opacity = (clamp(lt / 0.2) * flick).toFixed(3);
    // station names: the locked one lights up amber
    s.names.forEach(n => {
      const on = n.n === P.station && locked;
      const pr = Math.exp(-Math.pow((f - n.f) / 0.9, 2));
      n.d.style.color = on ? "#C9580A" : `rgba(40,22,8,${(0.62 + 0.3 * pr).toFixed(2)})`;
      n.d.style.textShadow = on ? `0 0 ${(9 * oCubic(clamp((lt - 0.58) / 0.15))).toFixed(1)}px rgba(255,170,80,.7)` : "none";
      n.d.style.transform = `scale(${(1 + (on ? 0.08 * oBack(clamp((lt - 0.58) / 0.2)) : 0.04 * pr)).toFixed(3)})`;
    });
    // readout + eye
    txt(s.fq, f.toFixed(1));
    txt(s.nm, locked ? P.station : "SEARCHING");
    s.nm.style.color = locked ? "var(--amber)" : "rgba(246,238,223,.45)";
    s.eye.style.background = locked ? "#FF9A3C" : near ? "#9C6A2E" : "#5A3B1C";
    s.eye.style.boxShadow = locked ? "0 0 14px rgba(255,154,60,.9)" : "inset 0 0 0 2px rgba(255,214,160,.2)";
    // knobs: the tuning knob turns with the needle
    s.k2.style.transform = `rotate(${((f - 88) * 18).toFixed(1)}deg)`;
    s.k1.style.transform = `rotate(${(-40 + 80 * oCubic(clamp(lt / 0.3))).toFixed(1)}deg)`;
  },
});
