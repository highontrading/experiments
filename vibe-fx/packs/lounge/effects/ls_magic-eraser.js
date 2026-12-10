// Magic Eraser: a photo-editor toolbar slides up, a brush paints glowing amber over him, on release he dissolves
// out of the shot (the empty sofa stays), then Undo is tapped and he is restored.
FX.def("ls_magic-eraser", {
  name: "Magic Eraser", cat: "ui",
  desc: "A photo-editor toolbar slides up and a brush paints a glowing amber mask over him; on release he dissolves out of the shot, leaving the empty velvet sofa, until Undo is tapped and he snaps back.",
  use: "Jokes about removing yourself, 'what if I wasn't here', AI-edit or photo-app tutorials, or any before/after beat.",
  needs: ["plate"],
  params: { tool: "Magic Eraser", brush: 64 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-glow", 0.12, -22, 0.1], ["pv-shimmer", 0.2, -24, 0.2], ["pv-whoosh", 0.5, -18, 0], ["pv-glass", 0.56, -18, 0.1],
    ["pv-click", 0.82, -15, -0.4], ["pv-reverse", 0.84, -19, 0], ["pv-swipe", 1.0, -21, 0]],
  setup(L) {
    const P = this.params;
    const bar = el("div", "abs", L.OV);
    bar.style.cssText = "left:120px;top:1372px;width:840px;height:132px;border-radius:34px;display:flex;align-items:center;padding:0 26px;gap:22px;" +
      "background:linear-gradient(180deg,rgba(38,28,20,.72),rgba(22,16,11,.78));border:1px solid rgba(246,238,223,.16);" +
      "backdrop-filter:blur(26px) saturate(1.2);-webkit-backdrop-filter:blur(26px) saturate(1.2);" +
      "box-shadow:0 30px 80px rgba(20,10,3,.55),0 8px 24px rgba(20,10,3,.35),inset 0 1px 0 rgba(255,240,215,.1);";
    bar.innerHTML = `
      <div class="ub" style="position:relative;width:84px;height:84px;border-radius:50%;flex:none;background:rgba(246,238,223,.08);border:1px solid rgba(246,238,223,.2);display:flex;align-items:center;justify-content:center">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#F6EEDF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 15h13a8 8 0 0 1 0 16H16"/><path d="M17 9l-6 6 6 6"/></svg>
        <div class="rp" style="position:absolute;inset:-2px;border-radius:50%;border:2px solid #B4C29C;opacity:0"></div>
      </div>
      <div style="width:1px;height:70px;background:rgba(246,238,223,.16);flex:none"></div>
      <div style="width:66px;height:66px;border-radius:20px;flex:none;background:rgba(255,154,60,.14);border:1px solid rgba(255,154,60,.45);display:flex;align-items:center;justify-content:center">
        <svg width="38" height="38" viewBox="0 0 38 38" fill="none" stroke="#FF9A3C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 27l12-12 7 7-9 9H11z"/><path d="M15 20l7 7"/><path d="M26 8l1.2 2.8L30 12l-2.8 1.2L26 16l-1.2-2.8L22 12l2.8-1.2z"/></svg></div>
      <div style="flex:1;min-width:0">
        <div style="font:italic 400 44px var(--serif);line-height:1;color:#F6EEDF;letter-spacing:-.01em">${P.tool}</div>
        <div class="st" style="margin-top:10px;font:500 18px var(--mono);letter-spacing:.2em;color:rgba(246,238,223,.6);white-space:nowrap">BRUSH OVER TO REMOVE</div>
      </div>
      <div style="width:200px;flex:none">
        <div style="display:flex;justify-content:space-between;font:500 16px var(--mono);letter-spacing:.18em;color:rgba(246,238,223,.5)"><span>SIZE</span><span>${P.brush}</span></div>
        <div style="position:relative;margin-top:14px;height:4px;border-radius:2px;background:rgba(246,238,223,.18)">
          <div style="position:absolute;left:0;top:0;height:4px;width:58%;border-radius:2px;background:#F6EEDF"></div>
          <div style="position:absolute;left:58%;top:-9px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#F6EEDF;box-shadow:0 4px 12px rgba(20,10,3,.5)"></div></div>
      </div>`;
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:132px;height:132px;margin:-66px 0 0 -66px;border-radius:50%;border:2px solid rgba(246,238,223,.92);" +
      "box-shadow:0 0 0 1px rgba(20,10,3,.35),inset 0 0 0 1px rgba(20,10,3,.25),0 6px 20px rgba(20,10,3,.35);";
    cur.innerHTML = `<div style="position:absolute;left:50%;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:#F6EEDF"></div>`;
    const tap = el("div", "abs", L.OV);
    tap.style.cssText = "left:162px;top:1438px;width:56px;height:56px;margin:-28px;border-radius:50%;background:rgba(246,238,223,.85);box-shadow:0 0 0 10px rgba(246,238,223,.18);";
    // brush path (zig-zag over his whole silhouette) + cumulative lengths
    const PTS = [[470, 770], [640, 760], [655, 860], [440, 890], [370, 1000], [860, 1010], [915, 1110], [330, 1120], [320, 1235], [950, 1215], [1010, 1300],
      [380, 1310]];
    const cum = [0]; for (let i = 1; i < PTS.length; i++) cum.push(cum[i - 1] + Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1]));
    const r = rng(77), sparks = [];
    for (let i = 0; i < 90; i++) { const u = r() * cum[cum.length - 1]; sparks.push({ u, ox: (r() - 0.5) * 120, oy: (r() - 0.5) * 120, t: r(), s: 1 + r() * 2.6 }); }
    const off = document.createElement("canvas"); off.width = 1080; off.height = 1920;
    return { off, og: off.getContext("2d"), bar, st: bar.querySelector(".st"), ub: bar.querySelector(".ub"), rp: bar.querySelector(".rp"), cur, tap, PTS, cum, sparks };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const at = (u) => { const { PTS, cum } = s; for (let i = 1; i < PTS.length; i++) if (u <= cum[i] || i === PTS.length - 1) {
      const f = clamp((u - cum[i - 1]) / (cum[i] - cum[i - 1])); return [lerp(PTS[i - 1][0], PTS[i][0], f), lerp(PTS[i - 1][1], PTS[i][1], f)]; } };
    const total = s.cum[s.cum.length - 1];
    // toolbar
    const bin = spring(lt, 0.78, 15), bout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.bar, clamp(lt / 0.1) * (1 - bout), 0, `translateY(${((1 - bin) * 190 + bout * 210).toFixed(1)}px)`);
    // brushing 0.12 -> 0.5 (ease in-out along the path)
    const bp = ioSine(clamp((lt - 0.12) / 0.38));
    const u = bp * total, head = at(u);
    const curIn = oCubic(clamp((lt - 0.06) / 0.1)), curOut = clamp((lt - 0.5) / 0.1);
    vis(s.cur, lt > 0.05 && lt < 0.62);
    fx(s.cur, curIn * (1 - curOut), 0, `translate(${head[0].toFixed(1)}px,${head[1].toFixed(1)}px) scale(${(0.9 + 0.1 * curIn - 0.15 * curOut).toFixed(3)})`);
    // release: paint flares, he dissolves (plate = the empty sofa), then sparkles settle
    const rel = clamp((lt - 0.5) / 0.18);
    const gone = ioCubic(clamp((lt - 0.52) / 0.16));
    const back = ioCubic(clamp((lt - 0.86) / 0.12));
    const hidden = gone * (1 - back);
    if (hidden > 0.001) { L.plate(true); L.video({ opacity: 1 - hidden }); }
    const c = L.cf;
    if (lt > 0.12 && rel < 1) {
      const o = s.off, g = s.og;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
      g.lineCap = "round"; g.lineJoin = "round";
      g.beginPath();
      const { PTS, cum } = s;
      g.moveTo(PTS[0][0], PTS[0][1]);
      for (let i = 1; i < PTS.length; i++) { if (cum[i] <= u) g.lineTo(PTS[i][0], PTS[i][1]); else { g.lineTo(head[0], head[1]); break; } }
      g.strokeStyle = "rgb(255,154,60)"; g.lineWidth = 132; g.stroke();
      g.globalCompositeOperation = "destination-out";
      g.strokeStyle = "rgba(0,0,0,.72)"; g.lineWidth = 122; g.stroke();
      g.globalCompositeOperation = "source-over";
      const fl = Math.sin(Math.PI * rel);
      c.save();
      c.globalCompositeOperation = "screen";
      c.globalAlpha = (1 - rel) * (0.85 + 0.15 * fl);
      c.filter = "blur(18px)"; c.drawImage(o, 0, 0);
      c.filter = "none"; c.drawImage(o, 0, 0);
      c.restore();
    }
    // dissolve sparkles over the painted area
    if (lt > 0.48 && lt < 0.86) {
      c.save(); c.globalCompositeOperation = "lighter";
      s.sparks.forEach(p => {
        const q = clamp((lt - 0.5 - p.t * 0.14) / 0.22); if (q <= 0 || q >= 1) return;
        const [x, y] = at(p.u), a = Math.sin(Math.PI * q);
        c.fillStyle = `rgba(255,${Math.round(190 + 50 * p.t)},${Math.round(130 + 80 * p.t)},${(0.85 * a).toFixed(3)})`;
        c.beginPath(); c.arc(x + p.ox, y + p.oy - q * 40, p.s * (0.6 + a * 0.6), 0, 7); c.fill();
      });
      c.restore();
    }
    // undo tap
    const tp = clamp((lt - 0.8) / 0.22);
    vis(s.tap, tp > 0 && tp < 1);
    if (tp > 0 && tp < 1) {
      const ti = oCubic(clamp(tp / 0.25)), to = clamp((tp - 0.35) / 0.5);
      fx(s.tap, ti * (1 - to), 0, `translateY(${bin < 1 ? ((1 - bin) * 190 + bout * 210).toFixed(1) : 0}px) scale(${(1.3 - 0.3 * ti).toFixed(3)})`);
    }
    const press = Math.sin(Math.PI * clamp((lt - 0.82) / 0.14));
    s.ub.style.transform = `scale(${(1 - 0.1 * press).toFixed(3)})`;
    s.ub.style.background = `rgba(246,238,223,${(0.08 + 0.2 * press).toFixed(3)})`;
    const rpp = clamp((lt - 0.84) / 0.3);
    s.rp.style.opacity = (rpp > 0 ? (1 - rpp) * 0.9 : 0).toFixed(3);
    s.rp.style.transform = `scale(${(1 + rpp * 0.7).toFixed(3)})`;
    txt(s.st, lt < 0.14 ? "BRUSH OVER TO REMOVE" : lt < 0.5 ? "ERASING…" : lt < 0.84 ? "OBJECT REMOVED" : "RESTORED · UNDO");
  },
});
