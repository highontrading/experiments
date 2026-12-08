// Camera Back: the shot pulls back and turns out to be playing on the rear screen of a graphite mirrorless camera
// (held vertical) with live exposure settings, focus box and timecode, against the soft-focus studio; then it
// pushes back into the screen.
FX.def("sc_camera-back", {
  name: "Camera Back", cat: "camera",
  desc: "The shot pulls back to reveal it is playing on the rear screen of a graphite mirrorless camera held upright in the same soft-focus studio, with live exposure settings, a running timecode and a focus box on his face, then pushes back into the screen.",
  use: "Behind-the-scenes reveals, 'this is how we shot it' beats, or creator and photography content.",
  needs: ["plate", "head"],
  params: { shutter: "1/125", f: "F2.8", iso: "ISO 100" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-reverse", 0.0, -17], ["pv-thump", 0.32, -16], ["pv-click", 0.4, -19], ["pv-tick", 0.56, -23], ["pv-whoosh", 0.84, -18]],
  setup(L) {
    const P = this.params;
    const S = 0.44, DY = 52, SW = 1080 * S, SH = 1920 * S, SX = 540 - SW / 2, SY = 960 - SH / 2 + DY;
    L.need(L.plateUrl);
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;";
    // soft-focus studio around the camera (hole where the screen is)
    const bg = el("div", "abs", root);
    const r = 14, hole = `M0 0H1080V1920H0Z M${SX + r} ${SY}H${SX + SW - r}Q${SX + SW} ${SY} ${SX + SW} ${SY + r}V${SY + SH - r}Q${SX + SW} ${SY + SH} ${SX + SW - r} ${SY + SH}H${SX + r}Q${SX} ${SY + SH} ${SX} ${SY + SH - r}V${SY + r}Q${SX} ${SY} ${SX + r} ${SY}Z`;
    bg.style.cssText = `left:0;top:0;width:1080px;height:1920px;clip-path:path(evenodd,"${hole}");overflow:hidden;`;
    bg.innerHTML = `<img src="${L.plateUrl}" style="position:absolute;left:-270px;top:-480px;width:1620px;height:2880px;filter:blur(16px) brightness(.97) saturate(.9)">
      <div style="position:absolute;inset:0;background:radial-gradient(70% 50% at 50% 50%,rgba(18,24,32,0),rgba(18,24,32,.18))"></div>`;
    // camera body
    const BX = SX - 120, BY = SY - 150, BW = SW + 240, BH = SH + 290;
    const body = el("div", "abs", bg);
    body.style.cssText = `left:${BX}px;top:${BY}px;width:${BW}px;height:${BH}px;border-radius:64px;
      background:linear-gradient(100deg,#323D47 0%,#222B33 30%,#1A2128 70%,#11161B 100%);
      box-shadow:0 60px 120px rgba(18,24,32,.45),0 20px 40px rgba(18,24,32,.3),inset 0 2px 0 rgba(255,255,255,.12),inset 0 -3px 0 rgba(0,0,0,.4);`;
    const leather = "repeating-radial-gradient(circle at 30% 40%,rgba(255,255,255,.025) 0 1px,rgba(0,0,0,.05) 1px 3px)";
    // top plate: mode dial, hot shoe, shutter button + dial (protrude above the body)
    const top = el("div", "abs", bg);
    top.style.cssText = `left:${BX}px;top:${BY - 46}px;width:${BW}px;height:60px;`;
    top.innerHTML = `<div style="position:absolute;left:70px;top:0;width:150px;height:60px;border-radius:14px 14px 4px 4px;background:repeating-linear-gradient(90deg,#2E3943 0 3px,#1B232C 3px 6px);box-shadow:inset 0 2px 0 rgba(255,255,255,.12)"></div>
      <div style="position:absolute;left:${BW / 2 - 70}px;top:18px;width:140px;height:42px;border-radius:8px 8px 0 0;background:linear-gradient(180deg,#56636E,#27323C);box-shadow:inset 0 2px 0 rgba(255,255,255,.2)"></div>
      <div style="position:absolute;right:80px;top:6px;width:120px;height:54px;border-radius:14px 14px 4px 4px;background:repeating-linear-gradient(90deg,#2E3943 0 3px,#1B232C 3px 6px)"></div>
      <div style="position:absolute;right:110px;top:-14px;width:60px;height:26px;border-radius:30px 30px 6px 6px;background:linear-gradient(180deg,#8E9AA3,#3C4B57);box-shadow:inset 0 2px 0 rgba(255,255,255,.35)"></div>`;
    bg.insertBefore(top, body);
    body.innerHTML = `
      <div style="position:absolute;right:0;top:110px;bottom:130px;width:26px;border-radius:14px 0 0 14px;background:${leather},#11161B;box-shadow:inset 2px 0 3px rgba(0,0,0,.5)"></div>
      <div style="position:absolute;left:18px;right:18px;top:${BH - 118}px;bottom:18px;border-radius:0 0 50px 50px;background:${leather},#151B21;box-shadow:inset 0 2px 4px rgba(0,0,0,.5)"></div>
      <div style="position:absolute;left:${BW / 2 - 130}px;top:22px;width:260px;height:104px;border-radius:30px;background:${leather},#0E1216;box-shadow:inset 0 2px 6px rgba(0,0,0,.7),0 2px 0 rgba(255,255,255,.06)">
        <div style="position:absolute;left:84px;top:14px;width:92px;height:76px;border-radius:20px;background:radial-gradient(60% 60% at 40% 35%,#3A4A58,#06090C 70%);box-shadow:inset 0 0 0 3px #1B232C"></div></div>
      <div style="position:absolute;left:34px;top:44px;font:500 20px var(--mono);letter-spacing:.22em;color:rgba(169,188,200,.7)">MENU</div>
      <div style="position:absolute;right:34px;top:44px;font:500 20px var(--mono);letter-spacing:.22em;color:rgba(169,188,200,.7)">AF-ON</div>
      ${[0, 1, 2].map(i => `<div style="position:absolute;right:${120 / 2 - 22}px;top:${180 + i * 120}px;width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3C4B57,#151B22);box-shadow:0 2px 3px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12)"></div>
        <div style="position:absolute;right:${120 / 2 - 40}px;top:${232 + i * 120}px;width:80px;text-align:center;font:500 20px var(--mono);color:rgba(169,188,200,.7)">${["Fn", "ISO", "▶"][i]}</div>`).join("")}
      <div style="position:absolute;right:${120 / 2 - 50}px;top:${SH - 60}px;width:100px;height:100px;border-radius:50%;background:repeating-conic-gradient(#2A343D 0 4deg,#1B232C 4deg 8deg);box-shadow:0 3px 6px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.1)">
        <div style="position:absolute;inset:22px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3C4B57,#151B22)"></div></div>
      <div style="position:absolute;left:${120 / 2 - 20}px;top:${SH / 2 + 60}px;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#46535F,#151B22);box-shadow:0 2px 4px rgba(0,0,0,.5)"></div>
      <div style="position:absolute;left:${120 - 10}px;top:${150 - 10}px;width:${SW + 20}px;height:${SH + 20}px;border-radius:22px;background:#07090B;box-shadow:inset 0 0 0 2px rgba(255,255,255,.05)"></div>`;
    // screen overlays (UI on the rear screen)
    const ui = el("div", "abs", root);
    ui.style.cssText = `left:${SX}px;top:${SY}px;width:${SW}px;height:${SH}px;border-radius:14px;overflow:hidden;`;
    ui.innerHTML = `<div style="position:absolute;left:0;right:0;top:0;height:74px;background:linear-gradient(180deg,rgba(7,9,11,.7),rgba(7,9,11,0))"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:96px;background:linear-gradient(0deg,rgba(7,9,11,.78),rgba(7,9,11,0))"></div>
      <div style="position:absolute;left:18px;top:16px;display:flex;align-items:center;gap:10px;font:600 22px var(--sans);color:#F5F7F6"><span class="rec" style="width:12px;height:12px;border-radius:50%;background:var(--copper);display:inline-block"></span>REC <span class="tc" style="font:500 21px var(--mono)"></span></div>
      <div style="position:absolute;right:18px;top:18px;display:flex;align-items:center;gap:10px;font:500 20px var(--mono);color:#F5F7F6">4K 25p <span style="width:34px;height:16px;border:2px solid #F5F7F6;border-radius:3px;position:relative;display:inline-block"><i style="position:absolute;left:2px;top:2px;bottom:2px;width:20px;background:#F5F7F6"></i></span></div>
      <div style="position:absolute;left:18px;right:18px;bottom:16px;display:flex;justify-content:space-between;font:600 25px var(--sans);color:#F5F7F6;letter-spacing:.01em">
        <span>${P.shutter}</span><span>${P.f}</span><span>${P.iso}</span><span style="font:500 21px var(--mono);align-self:center">±0.0</span></div>
      <div class="fb" style="position:absolute;width:120px;height:140px;border:0"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(125deg,rgba(255,255,255,.12) 0%,rgba(255,255,255,0) 32%,rgba(255,255,255,0) 70%,rgba(255,255,255,.05) 100%)"></div>`;
    const fb = ui.querySelector(".fb");
    fb.innerHTML = [0, 1, 2, 3].map(i => `<i style="position:absolute;width:22px;height:22px;${i < 2 ? "top:0" : "bottom:0"};${i % 2 ? "right:0" : "left:0"};border:0 solid #F5F7F6;border-${i < 2 ? "top" : "bottom"}-width:3px;border-${i % 2 ? "right" : "left"}-width:3px"></i>`).join("");
    return { root, ui, fb, tc: ui.querySelector(".tc"), rec: ui.querySelector(".rec"), S, DY, SX, SY, SW, SH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = ioQuint(clamp((lt - 0.0) / 0.4)), pout = ioCubic(clamp((lt - (d - 0.3)) / 0.28));
    const p = pin * (1 - pout);
    const sc = lerp(1, s.S, p);
    L.cam({ s: sc, ox: 540, oy: 960, y: s.DY * p });
    // root scales with the same factor so the screen hole stays locked to the footage
    const rs = sc / s.S;
    s.root.style.transform = `translateY(${(s.DY * p).toFixed(2)}px) scale(${rs.toFixed(5)}) translateY(${-s.DY}px)`;
    s.root.style.opacity = clamp(p * 4).toFixed(3);
    const uiA = clamp((lt - 0.34) / 0.12) * (1 - clamp((lt - (d - 0.34)) / 0.08));
    s.ui.style.opacity = uiA.toFixed(3);
    // focus box on the face (screen coords)
    const [hx, ht, hw, chin] = k.head;
    const fx0 = (hx - 540) * s.S + s.SW / 2, fy0 = ((ht + chin) / 2 - 960) * s.S + s.SH / 2;
    const fp = spring(lt - 0.42, 0.5, 20);
    s.fb.style.left = (fx0 - 60).toFixed(1) + "px"; s.fb.style.top = (fy0 - 70).toFixed(1) + "px";
    s.fb.style.transform = `scale(${(1.5 - 0.5 * clamp(fp, 0, 1.3)).toFixed(3)})`;
    s.fb.style.opacity = clamp((lt - 0.42) / 0.05).toFixed(3);
    const fr = Math.floor((k.t + 4) * 25);
    txt(s.tc, `00:00:${String(Math.floor(fr / 25) % 60).padStart(2, "0")}:${String(fr % 25).padStart(2, "0")}`);
    s.rec.style.opacity = Math.floor(lt * 2.5) % 2 ? ".35" : "1";
    if (p > 0.02) L.hud("full");
  },
});
