// Balance Scale: a polished brass balance rises in front of him; a light "Hype" block tips it one way, a brass "Taste" weight drops and wins.
FX.def("pk_balance-scale", {
  name: "Balance Scale", cat: "data",
  desc: "A polished champagne-brass balance rises into frame; a pale porcelain 'Hype' block drops onto one pan and tips it, then a heavy brass 'Taste' weight lands on the other, swings the beam past level and settles it with an ember needle reading the verdict.",
  use: "Comparisons, trade-offs and 'what really matters' beats: any A-versus-B where one side clearly wins.",
  needs: [],
  params: { left: "Hype", right: "Taste" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-tick", 0.22, -16, -0.5], ["pv-thump", 0.44, -12, 0.5], ["coin", 0.46, -24, 0.5], ["pv-chime", 0.78, -22]],
  setup(L) {
    const P = { x: 540, y: 990 }, HL = 330, CH = 250;
    const rig = el("div", "abs", L.OV); rig.style.cssText = "inset:0;";
    const brassV = "linear-gradient(180deg, #F4DDAE 0%, #D2AE70 30%, #B8894A 55%, #7A5526 100%)";
    const brassH = "linear-gradient(90deg, #6A4519 0%, #B8894A 22%, #F4DDAE 42%, #C9A266 60%, #8A6430 82%, #5E3F18 100%)";
    // contact shadow + base + pillar
    rig.insertAdjacentHTML("beforeend", `
      <div style="position:absolute;left:${P.x - 220}px;top:1512px;width:440px;height:46px;border-radius:50%;background:rgba(110,26,49,.32);filter:blur(16px)"></div>
      <div style="position:absolute;left:${P.x - 150}px;top:1488px;width:300px;height:38px;border-radius:10px 10px 6px 6px;background:${brassH};box-shadow:inset 0 2px 0 rgba(255,244,220,.7), 0 8px 18px rgba(110,26,49,.25)"></div>
      <div style="position:absolute;left:${P.x - 100}px;top:1458px;width:200px;height:34px;border-radius:10px 10px 0 0;background:${brassH};box-shadow:inset 0 2px 0 rgba(255,244,220,.7)"></div>
      <div style="position:absolute;left:${P.x - 13}px;top:${P.y}px;width:26px;height:${1460 - P.y}px;background:${brassH};box-shadow:inset 0 0 0 1px rgba(90,60,20,.25)"></div>
      <div style="position:absolute;left:${P.x - 28}px;top:1280px;width:56px;height:22px;border-radius:11px;background:${brassH}"></div>`);
    // fixed arc scale behind the needle
    const arc = el("div", "abs", rig);
    arc.style.cssText = `left:${P.x - 110}px;top:${P.y - 140}px;width:220px;height:140px;`;
    let ticks = ""; for (let i = -6; i <= 6; i++) { const a = i * 4 * Math.PI / 180, r1 = 96, r2 = i % 3 ? 86 : 78;
      ticks += `<line x1="${110 + r1 * Math.sin(a)}" y1="${140 - r1 * Math.cos(a)}" x2="${110 + r2 * Math.sin(a)}" y2="${140 - r2 * Math.cos(a)}" stroke="#6E1A31" stroke-width="${i % 3 ? 2 : 3}" stroke-linecap="round"/>`; }
    arc.innerHTML = `<svg width="220" height="140"><path d="M${110 - 100 * Math.sin(0.44)} ${140 - 100 * Math.cos(0.44)} A100 100 0 0 1 ${110 + 100 * Math.sin(0.44)} ${140 - 100 * Math.cos(0.44)}" fill="none" stroke="#B8894A" stroke-width="2.5"/>${ticks}</svg>`;
    // beam (rotates about the pivot) with needle
    const beam = el("div", "abs", rig);
    beam.style.cssText = `left:${P.x}px;top:${P.y}px;width:0;height:0;`;
    beam.innerHTML = `
      <div style="position:absolute;left:-3px;top:-118px;width:6px;height:118px;border-radius:3px;background:linear-gradient(90deg,#7A5526,#F4DDAE,#8A6430)"></div>
      <div style="position:absolute;left:-7px;top:-126px;width:14px;height:14px;border-radius:50%;background:#FF5A1F;box-shadow:0 0 0 3px rgba(255,247,240,.8)"></div>
      <div style="position:absolute;left:${-HL - 10}px;top:-11px;width:${2 * HL + 20}px;height:22px;border-radius:11px;background:${brassV};box-shadow:0 10px 22px rgba(110,26,49,.28), inset 0 1px 0 rgba(255,250,236,.8)"></div>
      <div style="position:absolute;left:${-HL - 16}px;top:-16px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #FBEBC6, #B8894A 55%, #6A4519)"></div>
      <div style="position:absolute;left:${HL - 16}px;top:-16px;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #FBEBC6, #B8894A 55%, #6A4519)"></div>
      <div style="position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #FFF1D0, #C9A266 50%, #6A4519);box-shadow:0 6px 14px rgba(110,26,49,.3)"></div>
      <div style="position:absolute;left:-9px;top:-9px;width:18px;height:18px;border-radius:50%;background:#6E1A31;box-shadow:inset 0 2px 3px rgba(0,0,0,.3)"></div>`;
    // pans (hang from the beam ends, stay level)
    const pan = (side) => { const d = el("div", "abs", rig);
      d.style.cssText = "left:0;top:0;width:0;height:0;";
      d.innerHTML = `<svg width="240" height="${CH + 60}" style="position:absolute;left:-120px;top:0;overflow:visible">
          <defs><linearGradient id="bs-d${side}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F4DDAE"/><stop offset=".45" stop-color="#C9A266"/><stop offset="1" stop-color="#6A4519"/></linearGradient></defs>
          <path d="M120 0 L18 ${CH} M120 0 L222 ${CH}" stroke="#B8894A" stroke-width="2.5"/>
          <circle cx="120" cy="0" r="7" fill="#B8894A"/>
          <path d="M8 ${CH} Q120 ${CH + 66} 232 ${CH} Z" fill="url(#bs-d${side})"/>
          <ellipse cx="120" cy="${CH}" rx="112" ry="13" fill="#E9CC94" stroke="#8A6430" stroke-width="1.5"/></svg>`;
      return d; };
    const pL = pan("l"), pR = pan("r");
    // weights
    const wL = el("div", "abs", pL);
    wL.style.cssText = `left:-58px;top:${CH - 80}px;width:116px;height:76px;border-radius:14px;background:linear-gradient(180deg,#FFFBF7,#F1DCD6);box-shadow:inset 0 -6px 12px rgba(201,112,127,.18), 0 10px 18px rgba(110,26,49,.22);display:flex;flex-direction:column;align-items:center;justify-content:center;`;
    wL.innerHTML = `<div style="font:italic 400 38px/1 var(--serif);color:var(--wine)">Hype</div><div style="font:500 15px var(--mono);letter-spacing:.2em;color:var(--muted);margin-top:4px">0.2 KG</div>`;
    const wR = el("div", "abs", pR);
    wR.style.cssText = `left:-78px;top:${CH - 128}px;width:156px;height:124px;`;
    wR.innerHTML = `<div style="position:absolute;left:58px;top:0;width:40px;height:30px;border-radius:20px 20px 4px 4px;background:${brassH}"></div>
      <div style="position:absolute;left:0;top:22px;width:156px;height:102px;border-radius:30px 30px 12px 12px;background:${brassH};box-shadow:inset 0 3px 0 rgba(255,246,222,.7), 0 12px 22px rgba(110,26,49,.3);display:flex;flex-direction:column;align-items:center;justify-content:center">
        <div style="font:italic 400 44px/1 var(--serif);color:#4A1020">Taste</div><div style="font:700 15px var(--mono);letter-spacing:.24em;color:rgba(74,16,32,.75);margin-top:4px">1 KG</div></div>`;
    // verdict
    const ver = el("div", "abs", L.OV);
    ver.style.cssText = "left:540px;top:1548px;height:64px;padding:0 30px;border-radius:999px;display:flex;align-items:center;gap:14px;white-space:nowrap;background:linear-gradient(180deg,#7A1F38,#5A132A);box-shadow:var(--shadow-sm);border:1px solid rgba(226,193,138,.5);";
    ver.innerHTML = `<span class="dot"></span><span style="font:500 22px var(--mono);letter-spacing:.2em;color:rgba(255,247,240,.7)">WEIGHED</span><span style="font:italic 400 36px/1 var(--serif);color:#FFF7F0">taste wins</span>`;
    return { rig, beam, pL, pR, wL, wR, ver, P, HL };
  },
  frame(k, L, s) {
    const lt = k.lt, P = s.P;
    const ent = spring(lt, 0.78, 13), ex = k.out(0.2, iCubic);
    fx(s.rig, Math.min(clamp(lt / 0.1), 1 - ex), ex * 4, `translateY(${((1 - ent) * 260 + ex * 220).toFixed(1)}px)`);
    // beam angle: light block tips left a little, heavy weight swings it right past level and settles
    const tL = 0.22, tR = 0.44;
    const a1 = -6 * spring(lt - tL, 0.5, 13), a2 = 15 * spring(lt - tR, 0.38, 11);
    const th = a1 + a2;   // final +9 deg (right side down)
    s.beam.style.transform = `rotate(${th.toFixed(3)}deg)`;
    const r = th * Math.PI / 180;
    const lx = P.x - s.HL * Math.cos(r), ly = P.y - s.HL * Math.sin(r), rx = P.x + s.HL * Math.cos(r), ry = P.y + s.HL * Math.sin(r);
    s.pL.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px) rotate(${(-th * 0.15).toFixed(2)}deg)`;
    s.pR.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px) rotate(${(-th * 0.15).toFixed(2)}deg)`;
    // weights fall under gravity, land, bounce a touch
    const drop = (t0, h) => { const a = lt - (t0 - 0.16);
      if (a < 0) return { y: -h, o: 0 };
      if (a < 0.16) { const q = a / 0.16; return { y: -h * (1 - q * q), o: clamp(q * 3) }; }
      const b = a - 0.16; return { y: -18 * Math.exp(-14 * b) * Math.abs(Math.sin(b * 22)), o: 1 }; };
    const dl = drop(tL, 520), dr = drop(tR, 620);
    fx(s.wL, dl.o, 0, `translateY(${dl.y.toFixed(1)}px)`);
    fx(s.wR, dr.o, 0, `translateY(${dr.y.toFixed(1)}px)`);
    const vp = oCubic(clamp((lt - 0.74) / 0.2));
    fx(s.ver, Math.min(vp, 1 - ex), 0, `translate(-50%, ${((1 - vp) * 18 + ex * 30).toFixed(1)}px) scale(${(0.92 + 0.08 * vp).toFixed(3)})`);
  },
});
