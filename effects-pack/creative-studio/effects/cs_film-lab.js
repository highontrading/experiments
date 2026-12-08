// Film Lab: a kraft film-lab order envelope slides up beside him; its boxes tick themselves (35mm, develop + scan,
// push +1) in pen, a vermilion lab stamp lands, then a "Scans ready" notification drops in from the top.
FX.def("cs_film-lab", {
  name: "Film Lab", cat: "ui",
  desc: "A kraft film-lab order envelope slides up beside him and fills itself in, pen ticks for 35mm, develop + scan and push +1, a vermilion lab stamp thumps down, then a 'Scans ready' notification drops in with a thumbnail of the shot.",
  use: "Photography, behind-the-scenes or 'results are in' moments; anything about waiting for something analogue to come back.",
  needs: ["cut"],
  params: { name: "STUDIO · ROLL 07", note: "Scans ready", sub: "36 frames · TIFF 4K" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -15, 0.4], ["pv-swipe", 0.02, -21, 0.4], ["pv-tick", 0.2, -20, 0.4], ["pv-tick2", 0.3, -20, 0.4], ["pv-tick", 0.4, -20, 0.4], ["pv-thump", 0.52, -15, 0.4], ["notification", 0.7, -19, 0.2]],
  setup(L) {
    const P = this.params;
    const env = el("div", "abs", L.IB);   // behind him: his mug hand passes in front of the envelope
    env.style.cssText = "left:606px;top:516px;width:388px;height:470px;border-radius:5px;transform-origin:50% 100%;" +
      "background:radial-gradient(120% 90% at 85% 8%,#e6c89a,#cfa874 55%,#b98f5c);color:#33261B;box-shadow:var(--shadow);overflow:hidden;";
    const tc = document.createElement("canvas"); tc.width = 400; tc.height = 500; const tg = tc.getContext("2d"), r = rng(77);
    for (let i = 0; i < 1600; i++) { tg.fillStyle = `rgba(${r() < .5 ? "90,60,30" : "255,240,210"},${(r() * 0.12).toFixed(3)})`; tg.fillRect(r() * 400, r() * 500, 1 + r() * 4, 1); }
    const box = (lbl, on) => `<div style="display:flex;align-items:center;gap:14px;margin:0 0 14px"><span style="position:relative;width:28px;height:28px;border:2px solid #33261B;border-radius:3px;display:inline-block"><svg class="${on ? "tk" : ""}" width="34" height="34" viewBox="0 0 34 34" style="position:absolute;left:-2px;top:-8px;overflow:visible"><path d="M5 18 L13 26 L30 3" fill="none" stroke="#1d1712" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="44" stroke-dashoffset="44"/></svg></span><span style="font:500 22px var(--mono);letter-spacing:.14em">${lbl}</span></div>`;
    env.innerHTML = `<div style="position:absolute;inset:0;background:url(${tc.toDataURL()})"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:74px;background:linear-gradient(180deg,rgba(60,36,16,.18),rgba(60,36,16,0));clip-path:polygon(0 0,100% 0,100% 40%,50% 100%,0 40%);"></div>
      <div style="position:absolute;left:30px;top:76px;right:30px">
        <div style="font:italic 400 54px var(--serif);line-height:1">Film Lab</div>
        <div style="font:700 20px var(--mono);letter-spacing:.24em;margin:8px 0 18px">ORDER ENVELOPE</div>
        <div style="height:2px;background:#33261B;opacity:.6;margin-bottom:20px"></div>
        ${box("35MM C-41", 1)}${box("120 FORMAT", 0)}${box("DEVELOP + SCAN", 1)}${box("PUSH +1 STOP", 1)}
        <div style="margin-top:12px;font:500 20px var(--mono);letter-spacing:.14em;border-top:1px dashed rgba(51,38,27,.5);padding-top:14px">NAME&nbsp;&nbsp;<span style="font:400 34px Hand;letter-spacing:0">${P.name}</span></div>
      </div>
      <div class="stp" style="position:absolute;right:22px;bottom:30px;width:150px;height:150px;border-radius:50%;border:4px solid #E4572E;color:#E4572E;display:flex;flex-direction:column;align-items:center;justify-content:center;transform:rotate(-14deg);mix-blend-mode:multiply;opacity:0">
        <div style="font:700 20px var(--mono);letter-spacing:.2em">LAB</div><div style="font:400 44px var(--serif);line-height:1">DONE</div><div style="font:700 20px var(--mono);letter-spacing:.16em">12·08</div></div>`;
    const ticks = [...env.querySelectorAll(".tk path")];
    const note = el("div", "abs", L.OV);
    note.style.cssText = "left:90px;top:372px;width:900px;padding:22px 26px;border-radius:30px;display:flex;align-items:center;gap:22px;background:rgba(30,20,12,.62);border:1px solid rgba(244,235,221,.22);backdrop-filter:blur(24px) saturate(1.2);-webkit-backdrop-filter:blur(24px) saturate(1.2);box-shadow:var(--shadow),inset 0 1px 0 rgba(255,240,220,.12);";
    note.innerHTML = `<div style="width:74px;height:74px;border-radius:18px;background:linear-gradient(160deg,#33261B,#17110C);border:1px solid rgba(244,235,221,.2);display:flex;align-items:center;justify-content:center"><div style="width:34px;height:34px;border-radius:50%;border:4px solid #E3C08A;box-shadow:inset 0 0 0 6px #241A12,inset 0 0 0 9px #E3C08A"></div></div>
      <div style="flex:1;min-width:0"><div style="display:flex;justify-content:space-between"><span style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">FILM LAB</span><span style="font:500 20px var(--mono);letter-spacing:.14em;color:var(--faint)">NOW</span></div>
      <div style="font:600 34px var(--sans);color:var(--cream);margin-top:4px">${P.note}</div><div style="font:500 24px var(--sans);color:var(--muted)">${P.sub}</div></div>
      <div class="th" style="width:66px;height:117px;border-radius:10px;background-size:cover;background-position:40% 45%;border:2px solid rgba(244,235,221,.6)"></div>`;
    return { env, ticks, stp: env.querySelector(".stp"), note, th: note.querySelector(".th") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const ei = spring(lt, 0.7, 13), eo = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    vis(s.env, lt >= 0 && eo < 1);
    s.env.style.transform = `translateY(${((1 - Math.min(ei, 1.05)) * 520 + eo * 40).toFixed(1)}px) rotate(${(2.5 - (1 - Math.min(ei, 1)) * 6).toFixed(2)}deg)`;
    s.env.style.opacity = (clamp(lt / 0.06) * (1 - eo)).toFixed(3);
    s.ticks.forEach((p, i) => p.setAttribute("stroke-dashoffset", (44 * (1 - oCubic(clamp((lt - 0.2 - i * 0.1) / 0.1)))).toFixed(1)));
    const sp = clamp((lt - 0.52) / 0.08);
    s.stp.style.opacity = (sp * 0.88).toFixed(3);
    s.stp.style.transform = `rotate(-14deg) scale(${(1.5 - 0.5 * oCubic(sp)).toFixed(3)})`;
    if (lt > 0.52 && lt < 0.64) L.cam({ s: 1 + 0.006 * Math.sin(Math.PI * (lt - 0.52) / 0.12) });
    const ni = spring(lt - 0.68, 0.72, 16), no = iCubic(clamp((lt - (d - 0.14)) / 0.12));
    vis(s.note, lt >= 0.68 && no < 1, "flex");
    L.frameEl(s.th, 270);
    s.note.style.transform = `translateY(${((1 - Math.min(ni, 1.04)) * -200 - no * 60).toFixed(1)}px) scale(${(0.94 + 0.06 * Math.min(ni, 1)).toFixed(4)})`;
    s.note.style.opacity = (clamp((lt - 0.68) / 0.08) * (1 - no)).toFixed(3);
  },
});
