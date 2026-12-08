// Clapperboard: a lacquered ink slate rises into shot in front of him, its striped sticks snap shut, and it drops away.
FX.def("rd_clapperboard", {
  name: "Clapperboard", cat: "ui",
  desc: "An ink-lacquer film slate with ivory chalk lettering (production, roll, scene, take) rises in front of him, the striped sticks snap shut with a jolt, and the slate drops out of shot.",
  use: "Behind-the-scenes, 'take two', the start of a new chapter or any 'action!' moment.",
  needs: [],
  params: { prod: "Rouge Noir", roll: "A05", scene: "12", take: "3", director: "V. FX", camera: "A-CAM", date: "08.12.26" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-tick2", 0.16, -22], ["snap", 0.5, -11], ["pv-thump", 0.5, -14], ["pv-swipe", 1.0, -19]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:220px;top:1050px;width:640px;height:500px;transform-origin:50% 100%;";
    const shadow = el("div", "abs", root);
    shadow.style.cssText = "left:10px;right:10px;top:90px;bottom:0;border-radius:18px;box-shadow:0 50px 90px rgba(20,0,4,.7),0 14px 30px rgba(20,0,4,.5);";
    const stripes = "repeating-linear-gradient(118deg,#F2EDE3 0 40px,#0B0708 40px 80px)";
    const stick = (top) => { const d = el("div", "abs", root);
      d.style.cssText = `left:0;top:${top}px;width:640px;height:62px;border-radius:8px;background:${stripes};box-shadow:inset 0 0 0 1px rgba(242,237,227,.25),0 8px 18px rgba(20,0,4,.45);transform-origin:22px 50%;overflow:hidden;`;
      const g = el("div", "abs", d); g.style.cssText = "inset:0;background:linear-gradient(180deg,rgba(255,255,255,.22),rgba(255,255,255,0) 45%,rgba(0,0,0,.25));"; return d; };
    const low = stick(84);
    const up = stick(20);
    const hinge = el("div", "abs", root);
    hinge.style.cssText = "left:8px;top:32px;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#F3E4C2,#C9A46A 60%,#7B5E33);box-shadow:0 2px 6px rgba(0,0,0,.6);";
    const flash = el("div", "abs", root);
    flash.style.cssText = "left:-40px;top:20px;width:720px;height:130px;background:radial-gradient(50% 50% at 50% 60%,rgba(242,237,227,.75),rgba(242,237,227,0));";
    const board = el("div", "abs", root);
    board.style.cssText = "left:0;top:150px;width:640px;height:350px;border-radius:6px 6px 16px 16px;overflow:hidden;" +
      "background:linear-gradient(160deg,#1A0D10 0%,#0B0708 45%,#120709 100%);border:1px solid rgba(242,237,227,.18);";
    const lab = (t) => `<div style="font:500 17px var(--mono);letter-spacing:.24em;color:rgba(242,237,227,.55)">${t}</div>`;
    const cell = "position:absolute;padding:16px 22px;border-color:rgba(242,237,227,.22);border-style:solid;border-width:0;";
    board.innerHTML = `
      <div style="${cell}left:0;top:0;width:640px;height:96px;border-bottom-width:1px;display:flex;align-items:center;justify-content:space-between">
        <div>${lab("PROD.")}<div style="font:italic 400 52px/1 var(--serif);color:var(--ivory);margin-top:4px">${P.prod}</div></div>
        <div style="text-align:right">${lab("FPS · 24")}<div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--ivory);margin-top:10px;display:flex;align-items:center;gap:10px;justify-content:flex-end"><span style="width:9px;height:9px;border-radius:50%;background:var(--champagne)"></span>SYNC</div></div></div>
      <div style="${cell}left:0;top:96px;width:214px;height:150px;border-right-width:1px;border-bottom-width:1px">${lab("ROLL")}<div style="font:400 92px/1 var(--serif);color:var(--ivory);margin-top:8px">${P.roll}</div></div>
      <div style="${cell}left:214px;top:96px;width:213px;height:150px;border-right-width:1px;border-bottom-width:1px">${lab("SCENE")}<div style="font:400 92px/1 var(--serif);color:var(--ivory);margin-top:8px">${P.scene}</div></div>
      <div style="${cell}left:427px;top:96px;width:213px;height:150px;border-bottom-width:1px">${lab("TAKE")}<div style="height:96px;overflow:hidden;margin-top:8px"><div class="tk" style="font:italic 400 92px/1 var(--serif);color:var(--ivory)">${P.take}</div></div></div>
      <div style="${cell}left:0;top:246px;width:214px;height:104px;border-right-width:1px">${lab("DIRECTOR")}<div style="font:500 24px var(--mono);letter-spacing:.1em;color:var(--ivory);margin-top:10px">${P.director}</div></div>
      <div style="${cell}left:214px;top:246px;width:213px;height:104px;border-right-width:1px">${lab("CAMERA")}<div style="font:500 24px var(--mono);letter-spacing:.1em;color:var(--ivory);margin-top:10px">${P.camera}</div></div>
      <div style="${cell}left:427px;top:246px;width:213px;height:104px">${lab("DATE")}<div style="font:500 24px var(--mono);letter-spacing:.08em;color:var(--ivory);margin-top:10px">${P.date}</div></div>
      <div style="position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,0) 30%,rgba(255,240,230,.07) 42%,rgba(255,255,255,0) 54%)"></div>`;
    return { root, up, low, flash, board, tk: board.querySelector(".tk") };
  },
  frame(k, L, s) {
    const SNAP = 0.5;
    // rise in from below, handheld tilt settling
    const r = spring(k.lt, 0.68, 12);
    const ex = clamp((k.t - (k.t1 - 0.22)) / 0.22), exE = iCubic(ex);
    const y = (1 - r) * 700 + exE * 980;
    let rot = (1 - r) * -9 - 2.2 + exE * 7;
    // the snap: the board jolts down and the camera takes a tiny hit
    const hit = k.lt > SNAP ? Math.exp(-(k.lt - SNAP) * 14) * Math.sin((k.lt - SNAP) * 55) : 0;
    const jolt = k.lt > SNAP ? Math.exp(-(k.lt - SNAP) * 10) : 0;
    rot += hit * 1.2;
    s.root.style.transform = `translate(0px,${(y + jolt * 10).toFixed(1)}px) rotate(${rot.toFixed(3)}deg)`;
    s.root.style.opacity = (clamp(k.lt / 0.08) * (1 - clamp(ex * 1.4 - 0.4))).toFixed(3);
    s.root.style.filter = exE > 0.02 ? `blur(${(exE * 8).toFixed(2)}px)` : "none";
    // upper stick: opens (anticipation) then accelerates shut
    const open = oCubic(clamp((k.lt - 0.08) / 0.22));
    const shut = clamp((k.lt - 0.3) / (SNAP - 0.3));
    let a = -30 * open * (1 - shut * shut * shut);
    if (k.lt > SNAP) a = -1.6 * Math.exp(-(k.lt - SNAP) * 16) * Math.abs(Math.sin((k.lt - SNAP) * 40));
    s.up.style.transform = `rotate(${a.toFixed(3)}deg)`;
    s.low.style.transform = `rotate(${(-0.4 * open * (1 - shut)).toFixed(3)}deg)`;
    // the take number rolls over on the clap (previous take -> this take)
    const P = this.params, tp = clamp((k.lt - SNAP) / 0.18);
    txt(s.tk, k.lt < SNAP ? String(Math.max(1, (+P.take || 2) - 1)) : P.take);
    s.tk.style.transform = `translateY(${(k.lt < SNAP ? 0 : (1 - oExpo(tp)) * 70).toFixed(1)}px)`;
    s.tk.style.color = k.lt >= SNAP && tp < 1 ? "var(--champagne)" : "var(--ivory)";
    const fl = k.lt > SNAP ? Math.exp(-(k.lt - SNAP) * 12) : 0;
    s.flash.style.opacity = (fl * 0.55).toFixed(3);
    L.cam({ y: hit * 7, s: 1 + 0.012 * jolt });
    // the footage dims slightly so the slate reads as a foreground object
    const dim = k.env(0.25, 0.22);
    L.video({ filter: `brightness(${(1 - 0.12 * dim).toFixed(3)})` });
  },
});
