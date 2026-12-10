// Drying Line: the shot shrinks into a wet fibre print and swings onto a darkroom drying line between two wooden
// pegs, beside older sepia prints that sway on the same twine; a drop of fixer runs off its corner, a vermilion
// grease-pencil "keep" mark circles it, then the print grows back to full frame.
FX.def("cs_drying-line", {
  name: "Drying Line", cat: "frame",
  desc: "The live shot shrinks into a glossy wet fibre print and swings onto a darkroom drying line on two wooden pegs, between older sepia prints swaying on the same twine; a drop of fixer runs off its corner and a vermilion grease-pencil 'keep' mark is circled before it grows back to full frame.",
  use: "Picking a favourite take, 'this is the one', behind-the-scenes, photography or memories: a tactile frame that returns to live.",
  needs: [],
  params: { mark: "keep" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-click", 0.22, -17, -0.1], ["pv-click", 0.25, -19, 0.1], ["paper", 0.27, -18], ["bubble", 0.62, -25, 0.3], ["pv-tick", 0.7, -22, 0.2], ["pv-reverse", 0.84, -19]],
  setup(L) {
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    // darkroom wall
    const tc = document.createElement("canvas"); tc.width = 540; tc.height = 960; const tg = tc.getContext("2d"), r = rng(808);
    const wg = tg.createRadialGradient(400, 380, 40, 400, 380, 760); wg.addColorStop(0, "#4A3626"); wg.addColorStop(0.5, "#2B1F15"); wg.addColorStop(1, "#140E09");
    tg.fillStyle = wg; tg.fillRect(0, 0, 540, 960);
    for (let i = 0; i < 9000; i++) { tg.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,220,170"},${(r() * 0.05).toFixed(3)})`; tg.fillRect(r() * 540, r() * 960, 1 + r() * 2, 1 + r() * 2); }
    // tongue-and-groove boards
    for (let x = 0; x < 540; x += 46) { tg.fillStyle = "rgba(0,0,0,.18)"; tg.fillRect(x, 0, 2, 960); tg.fillStyle = "rgba(255,220,170,.04)"; tg.fillRect(x + 2, 0, 1, 960); }
    const wall = el("div", "abs", root); wall.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url(${tc.toDataURL("image/jpeg", 0.9)}) 0 0/100% 100%;`;
    // twine
    const tw = el("canvas", "", root); tw.width = 1080; tw.height = 300; tw.style.cssText = "position:absolute;left:0;top:380px;";
    // older prints (sepia) on the line
    const mkPrint = (par, w, h, f, filt) => { const p = el("div", "abs", par);
      p.style.cssText = `left:0;top:0;width:${w}px;height:${h}px;background:#EFE6D6;border-radius:2px;transform-origin:50% 0;box-shadow:-18px 26px 40px rgba(8,4,2,.55),0 2px 4px rgba(8,4,2,.4);`;
      const im = el("div", "abs", p); im.style.cssText = `left:${w * 0.06}px;top:${w * 0.06}px;width:${w * 0.88}px;height:${h - w * 0.12 - 20}px;background-size:cover;background-position:50% 40%;filter:${filt};`;
      const gl = el("div", "abs", p); gl.style.cssText = "left:0;top:0;width:100%;height:100%;background:linear-gradient(120deg,rgba(255,250,240,0) 40%,rgba(255,250,240,.14) 52%,rgba(255,250,240,0) 62%);";
      return { p, im }; };
    const side = [mkPrint(root, 330, 470, 40, "grayscale(1) sepia(.55) contrast(1.1) brightness(.95)"), mkPrint(root, 330, 470, 290, "grayscale(1) sepia(.35) contrast(1.15)")];
    side[0].f = 40; side[1].f = 300;
    // the live print
    const B = 64;
    const live = el("div", "abs", root);
    live.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:540px 0;background:#F2EADC;border-radius:3px;`;
    const lim = el("div", "abs", live); lim.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;";
    const wet = el("div", "abs", live); wet.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(115deg,rgba(255,250,240,0) 38%,rgba(255,250,240,.22) 50%,rgba(255,250,240,0) 60%);background-size:260% 100%;";
    const mark = el("div", "abs", live);
    mark.style.cssText = `left:${B}px;top:${1920 - B - 4}px;height:${B}px;display:flex;align-items:center;gap:18px;font:400 84px/1 Hand;color:#E4572E;`;
    mark.innerHTML = `<svg width="190" height="70" style="position:absolute;left:-30px;top:-14px;overflow:visible;transform:scale(1.5);transform-origin:0 0"><path class="ring" d="M30 40 C 20 8, 150 0, 168 26 C 184 52, 60 70, 22 50 C 10 42, 40 18, 70 14" fill="none" stroke="#E4572E" stroke-width="5" stroke-linecap="round"/></svg>
      <span style="position:relative;left:22px">${this.params.mark}</span>`;
    const stamp = el("div", "abs", live);
    stamp.style.cssText = `right:${B}px;top:${1920 - B + 14}px;font:500 34px var(--mono);letter-spacing:.2em;color:rgba(60,40,22,.6);`;
    stamp.textContent = "FB · 8×10 · 03";
    // pegs (canvas-drawn, reused)
    const pegC = document.createElement("canvas"); pegC.width = 60; pegC.height = 150; const pg = pegC.getContext("2d");
    const wood = (x, w) => { const g = pg.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#8E6640"); g.addColorStop(0.45, "#D2AC7C"); g.addColorStop(0.8, "#E6C79A"); g.addColorStop(1, "#9C7448"); return g; };
    pg.fillStyle = wood(10, 20); pg.beginPath(); pg.roundRect(10, 4, 20, 142, [8, 8, 4, 4]); pg.fill();
    pg.fillStyle = wood(30, 20); pg.beginPath(); pg.roundRect(30, 4, 20, 142, [8, 8, 4, 4]); pg.fill();
    pg.fillStyle = "rgba(40,22,8,.45)"; pg.fillRect(29.5, 4, 1.2, 142);
    for (let i = 0; i < 6; i++) { pg.strokeStyle = "rgba(60,35,15,.18)"; pg.beginPath(); pg.moveTo(14 + i * 6, 10); pg.lineTo(13 + i * 6, 140); pg.stroke(); }
    const sp = pg.createLinearGradient(0, 50, 0, 70); sp.addColorStop(0, "#D9D3CA"); sp.addColorStop(0.5, "#7C756C"); sp.addColorStop(1, "#BDB6AC");
    pg.fillStyle = sp; pg.fillRect(6, 52, 48, 14);
    pg.strokeStyle = "rgba(30,26,22,.6)"; for (let x = 8; x < 54; x += 4) { pg.beginPath(); pg.moveTo(x, 52); pg.lineTo(x + 2, 66); pg.stroke(); }
    const pegUrl = pegC.toDataURL();
    const peg = () => { const p = el("div", "abs", root); p.style.cssText = `left:0;top:0;width:36px;height:90px;background:url(${pegUrl}) 0 0/100% 100%;filter:drop-shadow(-6px 8px 6px rgba(8,4,2,.5));`; return p; };
    const pegs = [peg(), peg(), peg(), peg(), peg(), peg()];
    const drop = el("div", "abs", root);
    drop.style.cssText = "left:0;top:0;width:14px;height:18px;border-radius:50% 50% 50% 50% / 60% 60% 40% 40%;background:radial-gradient(circle at 60% 35%,rgba(255,250,240,.95),rgba(220,200,170,.5) 40%,rgba(120,90,60,.35) 75%);box-shadow:0 0 6px rgba(255,236,205,.3);";
    return { root, tw, twg: tw.getContext("2d"), side, live, lim, wet, mark, ring: mark.querySelector(".ring"), stamp, pegs, drop, B };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, B = s.B;
    // shrink 0..0.28, hold/swing, grow 0.86..d
    const a = ioCubic(clamp(lt / 0.28)), b = ioCubic(clamp((lt - 0.86) / (d - 0.86)));
    const m = a * (1 - b);                       // 0 = full frame, 1 = hung print
    if (m <= 0.0005 && lt > 0.5) { s.root.style.display = "none"; return; }
    s.root.style.display = "block";
    L.video({ hide: true });
    // line + layout in hung state
    const SC = 0.52, LY = 500;                   // print scale and line y
    const pw = 1080 * SC;
    // live print transform: from full frame to hung (pivot top centre)
    const tx = lerp(0, 540 - 540, m), sc = lerp(1, SC, m);
    const topY = lerp(0, LY - 26, m);
    // swing: pendulum after landing, damped
    const sw = lt > 0.22 ? Math.exp(-(lt - 0.22) * 4.2) * Math.sin((lt - 0.22) * 11) : 0;
    const rot = (m > 0.98 ? 1 : m) * (3.4 * sw) + (1 - m) * 0;
    const inPrint = clamp(m * 1.4);
    s.live.style.transform = `translate(${tx.toFixed(2)}px,${topY.toFixed(2)}px) scale(${sc.toFixed(5)}) rotate(${rot.toFixed(3)}deg)`;
    s.live.style.boxShadow = `-${(30 * m).toFixed(1)}px ${(46 * m).toFixed(1)}px ${(80 * m).toFixed(1)}px rgba(8,4,2,${(0.6 * m).toFixed(3)})`;
    // image inset grows into the paper border
    const ins = B * inPrint;
    L.frameEl(s.lim);
    s.lim.style.left = ins + "px"; s.lim.style.top = ins + "px"; s.lim.style.width = (1080 - 2 * ins) + "px"; s.lim.style.height = (1920 - 2 * ins) + "px";
    s.lim.style.backgroundSize = "1080px 1920px"; s.lim.style.backgroundPosition = `${-ins}px ${-ins}px`;
    s.wet.style.opacity = inPrint.toFixed(3);
    s.wet.style.backgroundPosition = `${(100 - clamp((lt - 0.2) / 0.7) * 100).toFixed(1)}% 0`;
    s.live.style.borderRadius = (3 / sc).toFixed(1) + "px";
    // the grease-pencil mark draws on
    const mp = clamp((lt - 0.5) / 0.26);
    s.mark.style.opacity = (inPrint * clamp(mp * 4)).toFixed(3); s.stamp.style.opacity = inPrint.toFixed(3);
    s.ring.style.strokeDasharray = "520"; s.ring.style.strokeDashoffset = (520 * (1 - oCubic(mp))).toFixed(1);
    // the line slides in with the side prints (a lateral dolly), sags a little under the weight
    const slide = (1 - oCubic(clamp((lt - 0.06) / 0.34))) + iCubic(clamp((lt - 0.86) / 0.24));
    const g = s.twg; g.clearRect(0, 0, 1080, 300);
    const lineA = clamp(m * 1.6);
    const ly0 = LY - 380;                         // canvas-local
    const sag = (x) => ly0 + 22 * Math.sin(Math.PI * x / 1080) - 10;
    g.globalAlpha = lineA;
    g.strokeStyle = "rgba(8,4,2,.5)"; g.lineWidth = 3; g.filter = "blur(3px)"; g.beginPath(); for (let x = 0; x <= 1080; x += 20) { const y = sag(x) + 18; x ? g.lineTo(x - 10, y) : g.moveTo(x - 10, y); } g.stroke(); g.filter = "none";
    g.strokeStyle = "#C8A77A"; g.lineWidth = 2.6; g.beginPath(); for (let x = 0; x <= 1080; x += 20) { const y = sag(x); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = "rgba(255,236,205,.5)"; g.lineWidth = 1; g.beginPath(); for (let x = 0; x <= 1080; x += 20) { const y = sag(x) - 0.8; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.globalAlpha = 1;
    // side prints
    const sx = [-170 - slide * 420, 920 + slide * 420];
    s.side.forEach((P, i) => {
      const x = sx[i], yLine = sag(x + 165) + 380;
      const ss = Math.sin(lt * (5 + i) + i * 2) * 1.8 * (0.4 + 0.6 * Math.abs(sw) + 0.3);
      P.p.style.transform = `translate(${x.toFixed(1)}px,${(yLine - 6).toFixed(1)}px) rotate(${ss.toFixed(2)}deg)`;
      P.p.style.opacity = lineA.toFixed(3);
      L.frameEl(P.im, P.f); P.im.style.backgroundSize = "cover";
    });
    // pegs: two on the live print, two on each side print
    const lx0 = 540 - pw / 2, lx1 = 540 + pw / 2;
    const pegX = [lx0 + pw * 0.16, lx1 - pw * 0.16, sx[0] + 60, sx[0] + 270, sx[1] + 60, sx[1] + 270];
    const land = clamp((lt - 0.2) / 0.08);
    s.pegs.forEach((p, i) => {
      const x = pegX[i], y = sag(x) + 380 - 34;
      const isLive = i < 2;
      const al = isLive ? land * (1 - clamp((lt - 0.84) / 0.06)) : lineA;
      const ry = isLive ? Math.sin(Math.PI * clamp((lt - 0.2) / 0.1)) * -8 : 0;
      p.style.transform = `translate(${(x - 18).toFixed(1)}px,${(y + ry).toFixed(1)}px) rotate(${(isLive ? rot * 0.6 : 0).toFixed(2)}deg)`;
      p.style.opacity = al.toFixed(3);
    });
    // a drop of fixer runs off the print's bottom-right corner and falls
    const dp = clamp((lt - 0.46) / 0.38);
    const cx = lx1 - 18, cy = LY - 26 + 1920 * SC;
    if (dp > 0 && dp < 1 && m > 0.95) {
      const grow = clamp(dp / 0.45), fall = clamp((dp - 0.45) / 0.55);
      s.drop.style.display = "block";
      s.drop.style.transform = `translate(${(cx - 7).toFixed(1)}px,${(cy - 6 + 900 * fall * fall).toFixed(1)}px) scale(${(0.4 + 0.6 * grow).toFixed(3)},${(0.4 + 0.6 * grow + 0.5 * fall).toFixed(3)})`;
      s.drop.style.opacity = (1 - fall * 0.3).toFixed(3);
    } else s.drop.style.display = "none";
  },
});
