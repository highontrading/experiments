// Extruded 3D: a heavy word built from stacked depth slices swings into view in real perspective, turns to show its depth, then tips away.
FX.def("extruded-3d", {
  name: "Extruded 3D", cat: "text",
  desc: "A heavy condensed word with real extruded depth swings up out of the floor in perspective, slowly turns to show its sculpted sides under a moving light, then tips away.",
  use: "One-word statements and brand names that need weight: a product name, a verdict, a big 'NEW'.",
  needs: [],
  params: { word: "ICON" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.2, -11], ["pv-glass", 0.24, -22], ["pv-swipe", 1.0, -19]],
  setup(L) {
    const word = String(this.params.word), N = 56, STEP = 1.6;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:1120px;width:1080px;height:520px;perspective:1500px;perspective-origin:50% 30%;";
    const shadow = el("div", "abs", stage);
    shadow.style.cssText = "left:190px;top:400px;width:700px;height:80px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),rgba(0,0,0,.35) 50%,transparent);filter:blur(6px);";
    const rig = el("div", "abs", stage);
    rig.style.cssText = "left:540px;top:250px;width:0;height:0;transform-style:preserve-3d;";
    const layers = [];
    for (let i = N; i >= 0; i--) {
      const d = el("div", "abs", rig, word);
      const u = i / N;
      d.style.cssText = `left:0;top:0;transform:translate(-50%,-50%) translateZ(${(-i * STEP).toFixed(2)}px);font:400 330px/1 Condensed;letter-spacing:.02em;white-space:nowrap;backface-visibility:visible;`;
      if (i === 0) {
        d.style.background = "linear-gradient(180deg,#FFFBF3 0%,#F2EDE3 46%,#CFC7B8 100%)";
        d.style.webkitBackgroundClip = "text"; d.style.backgroundClip = "text"; d.style.color = "transparent";
      } else {
        const c = Math.round(lerp(150, 34, Math.pow(u, 0.7)));
        d.style.color = `rgb(${c + 6},${c + 2},${c - 6})`;
      }
      layers.push(d);
    }
    // a thin ember rim on the very back slice: the one accent
    layers[0].style.color = "#FF5A1F"; layers[0].style.opacity = ".9";
    const spec = el("div", "abs", rig, word);
    spec.style.cssText = "left:0;top:0;transform:translate(-50%,-50%) translateZ(.6px);font:400 330px/1 Condensed;letter-spacing:.02em;white-space:nowrap;color:transparent;" +
      "background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.75) 46%,transparent 58%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:0;width:1080px;top:1568px;text-align:center;font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted);white-space:nowrap;";
    // longer words shrink to fit (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (t) => { cx2.font = "400 330px Condensed"; return cx2.measureText(t).width + [...t].length * 6.6; };
    const fitAll = () => { const w = tw(word), lim = Math.max(800, tw("ICON"));
      if (w > lim) { const fs = (330 * lim / w).toFixed(2) + "px"; layers.forEach(d => { d.style.fontSize = fs; }); spec.style.fontSize = fs; } };
    return { stage, rig, layers, spec, shadow, lab, fitAll };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt;
    const sp = spring(lt - 0.02, 0.58, 11);        // swing up into place
    const turn = ioSine(clamp((lt - 0.2) / 0.85));  // slow turn while held
    const ex = k.out(0.22, iCubic);
    const rx = lerp(82, 12, sp) - 4 * turn - ex * 70;
    const ry = lerp(-44, -28, sp) + 54 * turn + ex * 26;
    const ty = (1 - sp) * 160 + ex * 120;
    const sc = lerp(0.7, 1, Math.min(sp, 1.1)) - 0.15 * ex;
    const op = Math.min(clamp((lt + 0.02) / 0.1), 1 - clamp((ex - 0.4) / 0.6));
    s.rig.style.transform = `translateY(${ty.toFixed(1)}px) scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    s.stage.style.opacity = op.toFixed(3);
    s.stage.style.filter = ex > 0.02 ? `blur(${(ex * 10).toFixed(2)}px)` : (sp < 0.3 ? `blur(${((0.3 - sp) * 16).toFixed(2)}px)` : "none");
    // specular sweep travels across the face as it turns
    s.spec.style.backgroundPosition = `${(100 - turn * 100 - sp * 20).toFixed(1)}% 0`;
    s.spec.style.opacity = (0.55 * clamp(sp)).toFixed(3);
    // contact shadow tightens as it lands
    fx(s.shadow, clamp(sp) * 0.9 * (1 - ex), 0, `scale(${(0.6 + 0.4 * clamp(sp) + 0.05 * turn).toFixed(3)},${(0.6 + 0.4 * clamp(sp)).toFixed(3)}) translateX(${(turn * 30 - 15).toFixed(1)}px)`);
    const la = Math.min(oCubic(clamp((lt - 0.22) / 0.25)), 1 - k.out(0.16));
    s.lab.innerHTML = `DEPTH 90&nbsp;MM <span style="color:var(--faint)">·</span> ROT <span style="color:var(--ivory)">${ry >= 0 ? "+" : "−"}${Math.abs(ry).toFixed(0).padStart(2, "0")}°</span> <span style="color:var(--ember)">●</span>`;
    fx(s.lab, la, 0, `translateY(${((1 - la) * 12).toFixed(1)}px)`);
  },
});
