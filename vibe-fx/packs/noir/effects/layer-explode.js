// Layer Explode: the frame comes apart into four glass planes (set, talent, type, interface) fanned out in
// perspective, each one labelled, then the stack slams shut back into the live shot.
FX.def("layer-explode", {
  name: "Layer Explode", cat: "person",
  desc: "The shot splits into four labelled glass layers (set, talent, type, interface) that fan apart in 3D perspective, drift, then snap back together into the live frame.",
  use: "Behind-the-scenes, 'how it's made' or process beats: whenever you want to show that an edit is built in layers.",
  needs: ["cut", "plate"],
  params: { word: "Vibe", caption: "Built in layers" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -15], ["pv-glass", 0.14, -20, -0.3], ["pv-tick", 0.2, -22, -0.1], ["pv-tick2", 0.26, -22, 0.1], ["pv-tick", 0.32, -22, 0.3],
    ["pv-reverse", 0.86, -19], ["pv-thump", 1.05, -12]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2600px;perspective-origin:540px 900px;overflow:hidden;";
    const bg = el("div", "abs", root);
    bg.style.cssText = "inset:0;background:radial-gradient(90% 60% at 50% 46%, #17171A 0%, #0A0A0B 70%);";
    // faint floor grid for depth
    const grid = el("div", "abs", root);
    grid.style.cssText = "left:-540px;top:1180px;width:2160px;height:1400px;transform-origin:50% 0;transform:rotateX(78deg);" +
      "background-image:linear-gradient(rgba(242,237,227,.07) 2px, transparent 2px),linear-gradient(90deg, rgba(242,237,227,.07) 2px, transparent 2px);" +
      "background-size:120px 120px;-webkit-mask-image:radial-gradient(60% 70% at 50% 0%, #000 20%, transparent 75%);";
    const stack = el("div", "abs", root);
    stack.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 960px;";
    const mk = (name, n, accent) => {
      const p = el("div", "abs", stack);
      p.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;overflow:visible;";
      const face = el("div", "abs", p);
      face.style.cssText = "inset:0;overflow:hidden;";
      const rim = el("div", "abs", p);
      rim.style.cssText = "inset:0;border:3px solid rgba(242,237,227,.42);pointer-events:none;";
      const lab = el("div", "abs", p);
      lab.style.cssText = "right:0;top:-118px;display:flex;align-items:center;gap:24px;font:500 54px var(--mono);letter-spacing:.16em;color:var(--ivory);white-space:nowrap;transform-origin:100% 100%;";
      lab.innerHTML = `<span style="color:${accent ? "var(--ember)" : "var(--muted)"}">${n}</span><span style="width:60px;height:3px;background:${accent ? "var(--ember)" : "rgba(242,237,227,.45)"}"></span>${name}`;
      return { p, face, rim, lab };
    };
    const set = mk("SET", "01"), tal = mk("TALENT", "02", true), typ = mk("TYPE", "03"), ui = mk("INTERFACE", "04");
    const plate = el("div", "abs", set.face); plate.style.cssText = `inset:0;background:url("${L.plateUrl}") 0 0/100% 100% no-repeat;`;
    L.need(L.plateUrl);
    const person = el("div", "person", tal.face);
    tal.face.style.background = "rgba(242,237,227,.035)";
    // type layer: big serif word sitting behind the head
    const word = el("div", "abs serif", typ.face);
    word.style.cssText = "left:0;width:1080px;top:560px;text-align:center;font-size:330px;line-height:1;color:var(--ivory);letter-spacing:-.03em;white-space:nowrap;";
    word.innerHTML = `<i>${esc(P.word)}</i>`;
    typ.face.style.background = "rgba(242,237,227,.025)";
    // interface layer: caption + meta pills over the legs
    ui.face.style.background = "rgba(242,237,227,.025)";
    const cap = el("div", "abs glass", ui.face);
    cap.style.cssText += ";left:120px;width:840px;top:1360px;height:150px;border-radius:999px;display:flex;align-items:center;gap:26px;padding:0 40px;";
    cap.innerHTML = `<span class="dot" style="width:18px;height:18px"></span><span class="ct" style="font:700 52px var(--sans);color:var(--ivory);white-space:nowrap">${esc(P.caption)}</span><span style="margin-left:auto;font:500 34px var(--mono);letter-spacing:.14em;color:var(--muted)">00:01</span>`;
    const chip = el("div", "abs", ui.face);
    chip.style.cssText = "left:120px;top:1550px;font:500 34px var(--mono);letter-spacing:.18em;color:var(--muted);";
    chip.textContent = "REC · 4K · 24FPS";
    return { root, stack, grid, L4: [set, tal, typ, ui], person, word, cap, chip, ct: cap.querySelector(".ct") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // explode (spring, lands ~0.35s) -> slow drift -> snap shut (ends exactly at t1 - 0.04)
    const ex = spring(lt - 0.02, 0.74, 11);
    const sh = ioQuint(clamp((lt - 0.86) / 0.32));
    const e = Math.max(0, ex * (1 - sh));
    const live = e < 0.002 && lt > 0.5 || lt < 0.02;
    vis(s.root, !live);
    // landing kick: the frame "lands" with a tiny settle (back at rest by t1)
    const kp = clamp((lt - 1.04) / 0.18);
    if (kp > 0 && kp < 1) L.cam({ s: 1 + 0.03 * Math.sin(kp * Math.PI) * (1 - kp) });
    if (live) return;
    if (!s.fit) {  // long word / caption: shrink to fit the frame and the caption pill (defaults are narrower: unchanged)
      const ww = s.word.firstChild.offsetWidth, cw = s.ct.offsetWidth;
      if (ww > 0) { s.fit = 1;
        if (ww > 980) s.word.style.fontSize = (330 * 980 / ww).toFixed(2) + "px";
        if (cw > 560) s.ct.style.fontSize = (52 * 560 / cw).toFixed(2) + "px"; }
    }
    L.video({ hide: true });
    const drift = ioSine(clamp((lt - 0.2) / 0.9));
    const ry = -40 * e - 7 * drift * e, rx = 14 * e, sc = 1 - 0.53 * e;
    const gap = 400 * e;
    s.stack.style.transform = `translateY(${(125 * e).toFixed(1)}px) translateX(${(-6 * e).toFixed(1)}px) scale(${sc.toFixed(4)}) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    s.grid.style.opacity = (e * 0.9).toFixed(3);
    const order = [-1.5, -0.5, 0.5, 1.5];
    s.L4.forEach((l, i) => {
      // layers peel off one after another
      const li = spring(lt - 0.03 - i * 0.035, 0.7, 12) * (1 - sh);
      const z = order[i] * gap * (0.6 + 0.4 * clamp(li));
      l.p.style.transform = `translateZ(${z.toFixed(1)}px)`;
      const r = 40 * e;
      l.face.style.borderRadius = l.rim.style.borderRadius = r.toFixed(1) + "px";
      l.rim.style.opacity = clamp(e * 2).toFixed(3);
      l.p.style.boxShadow = "none";
      const la = clamp((lt - 0.16 - i * 0.06) / 0.16);
      const lo = oCubic(la) * (1 - clamp((lt - 0.8) / 0.12));
      fx(l.lab, lo, 0, `translateX(${((1 - oExpo(la)) * -40).toFixed(1)}px)`);
    });
    s.L4[0].face.style.filter = `brightness(${(1 - 0.25 * e).toFixed(3)})`;
    L.person(s.person);
    // type + UI layers only exist while the stack is open
    const tv = clamp((e - 0.35) * 2.2) * (1 - clamp((lt - 0.94) / 0.1));
    s.L4[2].p.style.opacity = s.L4[3].p.style.opacity = tv.toFixed(3);
    s.L4[1].face.style.background = `rgba(242,237,227,${(0.035 * e).toFixed(4)})`;
  },
});
