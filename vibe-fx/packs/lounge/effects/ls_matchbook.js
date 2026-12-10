// Matchbook: a lounge matchbook lands beside him, its cover flips open, a match strikes across the striker and the
// flame warmly lights the word printed inside the cover, then it's shaken out (smoke wisp) and the book drops away.
FX.def("ls_matchbook", {
  name: "Matchbook", cat: "text",
  desc: "A sage letterpress matchbook lands beside him and flips open; a match rasps across the striker, catches, and its flickering flame warms up the word printed inside the cover before it's shaken out in a curl of smoke.",
  use: "Spark moments: the idea that 'lights it up', a hot take, a launch word, or any single word that should feel ignited.",
  needs: [],
  params: { word: "Ignite", club: "Lamp Hour", no: "Nº 07" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.4], ["paper", 0.16, -18, -0.4], ["pv-whip", 0.4, -16, -0.3], ["pv-glow", 0.47, -14, -0.2], ["pv-shimmer", 0.6, -22, -0.2], ["pv-whoosh", 0.97, -20, -0.3]],
  setup(L) {
    const P = this.params;
    const G = el("div", "abs", L.OV);   // group: local coords, rotated as one object
    G.style.cssText = "left:78px;top:880px;width:480px;height:620px;transform-origin:180px 520px;perspective:1300px;";
    const grain = (op) => `repeating-linear-gradient(90deg,rgba(255,255,255,${op}) 0 1px,transparent 1px 3px),repeating-linear-gradient(0deg,rgba(0,0,0,${op}) 0 1px,transparent 1px 4px)`;
    G.innerHTML = `
      <div class="sh" style="position:absolute;left:30px;top:270px;width:320px;height:300px;border-radius:8px;background:rgba(20,10,3,.55);filter:blur(22px);transform:translate(14px,22px)"></div>
      <div class="back" style="position:absolute;left:20px;top:260px;width:320px;height:300px;border-radius:5px;background:linear-gradient(180deg,#56664A,#45543B);box-shadow:inset 0 0 0 1px rgba(20,10,3,.35)"></div>
      <div class="matches" style="position:absolute;left:34px;top:268px;width:292px;height:230px;"></div>
      <div class="flap" style="position:absolute;left:20px;top:478px;width:320px;height:82px;border-radius:0 0 5px 5px;
        background:${grain(.03)},linear-gradient(180deg,#5E6E50,#4C5B41);box-shadow:0 -2px 6px rgba(20,10,3,.35),inset 0 1px 0 rgba(246,238,223,.12)">
        <div style="position:absolute;left:18px;right:18px;top:16px;height:30px;border-radius:3px;
          background:radial-gradient(circle at 30% 40%,rgba(255,240,215,.08) 0 1px,transparent 1.5px) 0 0/5px 5px,radial-gradient(circle at 70% 70%,rgba(0,0,0,.35) 0 1px,transparent 1.5px) 0 0/4px 4px,linear-gradient(180deg,#3A2A1F,#2A1E15);
          box-shadow:inset 0 1px 2px rgba(0,0,0,.6),0 1px 0 rgba(246,238,223,.1)"></div>
        <div style="position:absolute;left:0;right:0;top:54px;text-align:center;font:500 13px var(--mono);letter-spacing:.32em;color:rgba(246,238,223,.62)">STRIKE ON BOX</div>
      </div>
      <div class="cov" style="position:absolute;left:20px;top:260px;width:320px;height:232px;transform-origin:50% 0;transform-style:preserve-3d;">
        <div class="cf" style="position:absolute;inset:0;border-radius:5px 5px 2px 2px;backface-visibility:hidden;-webkit-backface-visibility:hidden;
          background:${grain(.035)},radial-gradient(120% 90% at 20% 10%,#6E7F5F,#4E5D43 70%);box-shadow:inset 0 0 0 1px rgba(20,10,3,.3),inset 0 -10px 18px rgba(20,10,3,.25)">
          <div style="position:absolute;left:0;right:0;top:30px;text-align:center;font:500 15px var(--mono);letter-spacing:.42em;color:rgba(246,238,223,.78)">${P.club.toUpperCase()}</div>
          <div style="position:absolute;left:110px;top:66px;width:100px;height:100px;border-radius:50%;border:1.5px solid rgba(246,238,223,.7);box-shadow:inset 0 0 0 5px rgba(78,93,67,1),inset 0 0 0 6.5px rgba(246,238,223,.45)"></div>
          <div style="position:absolute;left:0;right:0;top:88px;text-align:center;font:italic 400 52px/1 var(--serif);color:#F6EEDF;text-shadow:0 1px 0 rgba(20,10,3,.4)">LH</div>
          <div style="position:absolute;left:0;right:0;top:186px;text-align:center;font:500 12px var(--mono);letter-spacing:.34em;color:rgba(246,238,223,.6)">SOCIAL CLUB · EST. 1972</div>
        </div>
        <div class="cb" style="position:absolute;inset:0;border-radius:2px 2px 5px 5px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateX(180deg);overflow:hidden;
          background:${grain(.04)},linear-gradient(180deg,#EADFC8,#F3EADA 40%,#E6D8BE);box-shadow:inset 0 0 0 1px rgba(20,10,3,.18)">
          <div style="position:absolute;left:22px;right:22px;top:20px;display:flex;justify-content:space-between;font:500 12px var(--mono);letter-spacing:.3em;color:rgba(18,13,9,.55)"><span>${P.no}</span><span>${P.club.toUpperCase()}</span></div>
          <div style="position:absolute;left:22px;right:22px;top:44px;height:1px;background:rgba(18,13,9,.22)"></div>
          <div class="wd" style="position:absolute;left:0;right:0;top:64px;text-align:center;font:italic 400 96px/1 var(--serif);letter-spacing:-.01em;color:#2A1C10">${P.word}</div>
          <div style="position:absolute;left:22px;right:22px;top:178px;height:1px;background:rgba(18,13,9,.22)"></div>
          <div style="position:absolute;left:0;right:0;top:192px;text-align:center;font:500 11px var(--mono);letter-spacing:.3em;color:rgba(18,13,9,.5)">CLOSE COVER BEFORE STRIKING</div>
          <div class="lit" style="position:absolute;inset:0;mix-blend-mode:soft-light;background:radial-gradient(70% 90% at 92% 70%,rgba(255,170,80,.95),rgba(255,140,50,.35) 45%,rgba(255,140,50,0) 80%)"></div>
          <div class="dim" style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(34,20,8,.5),rgba(34,20,8,.62))"></div>
        </div>
      </div>
      <div class="stick" style="position:absolute;left:0;top:0;width:16px;height:200px;border-radius:2px;transform-origin:8px 10px;
        background:linear-gradient(90deg,#A8977A,#CDBF9F 45%,#9A8A6C)">
        <div style="position:absolute;left:-5px;top:-10px;width:26px;height:30px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 35% 30%,#A4472A,#6E2814 70%)"></div>
        <div class="char" style="position:absolute;left:-5px;top:-10px;width:26px;height:36px;border-radius:50% 50% 45% 45%;background:radial-gradient(circle at 40% 30%,#3A2A20,#140D09 70%);opacity:0"></div>
      </div>
      <canvas class="fl" width="480" height="620" style="position:absolute;left:0;top:0"></canvas>`;
    const M = G.querySelector(".matches");
    for (let i = 0; i < 10; i++) {
      const m = el("div", "", M);
      m.style.cssText = `position:absolute;left:${i * 29}px;top:${(i % 2) * 4}px;width:24px;height:226px;border-radius:3px 3px 0 0;
        background:linear-gradient(180deg,rgba(20,10,3,0) 60%,rgba(20,10,3,.28)),linear-gradient(90deg,#9E8D6E,#C2B394 50%,#8F7F62);box-shadow:1px 0 2px rgba(20,10,3,.35)`;
      m.innerHTML = `<div style="position:absolute;left:-1px;top:-2px;width:26px;height:30px;border-radius:50% 50% 40% 40%;background:radial-gradient(circle at 35% 30%,#A64A2C,#6A2612 72%);box-shadow:0 2px 3px rgba(20,10,3,.35)"></div>`;
    }
    const q = (c) => G.querySelector(c);
    return { G, cov: q(".cov"), wd: q(".wd"), lit: q(".lit"), dim: q(".dim"), stick: q(".stick"), char: q(".char"), fl: q(".fl"), sh: q(".sh") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // group entrance (spring from below, tilting) and exit (drop + fade)
    const gin = spring(lt, 0.62, 15), gout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const gy = (1 - gin) * 140 + gout * 220, gr = -4 + (1 - gin) * -10 + gout * 8;
    s.G.style.transform = `translateY(${gy.toFixed(1)}px) rotate(${gr.toFixed(2)}deg)`;
    s.G.style.opacity = (clamp(lt / 0.08) * (1 - gout)).toFixed(3);
    // cover flips open (up and back over the top fold)
    const cp = ioCubic(clamp((lt - 0.12) / 0.26)), cs = spring(lt - 0.12, 0.55, 18);
    const ang = Math.min(1.03, lerp(cp, cs, 0.5)) * 180;
    s.cov.style.transform = `rotateX(${ang.toFixed(2)}deg)`;
    // the match: drawn from the left, rasped along the striker, catches, lifts up beside the cover
    const st = clamp((lt - 0.34) / 0.13), lift = oCubic(clamp((lt - 0.5) / 0.26));
    const sx = lerp(-40, 300, ioCubic(st)), sy = 506;            // along the striker strip
    const hx = lerp(sx, 396, lift), hy = lerp(sy, 236, lift) + Math.sin(lt * 7) * 3 * lift;
    const srot = lerp(-62, -4, lift);
    const sOn = lt > 0.3;
    vis(s.stick, sOn);
    s.stick.style.transform = `translate(${(hx - 8).toFixed(1)}px,${(hy - 10).toFixed(1)}px) rotate(${srot.toFixed(2)}deg)`;
    s.stick.style.opacity = clamp((lt - 0.3) / 0.05).toFixed(3);
    const lit = lt > 0.47;
    const snuff = clamp((lt - (d - 0.28)) / 0.08);     // shaken out just before the exit
    const fa = lit ? oCubic(clamp((lt - 0.47) / 0.06)) * (1 - snuff) : 0;
    s.char.style.opacity = clamp((lt - 0.5) / 0.3).toFixed(3);
    // word lights up with the flame
    const glow = fa * (0.85 + 0.15 * Math.sin(lt * 31) * Math.sin(lt * 17 + 1));
    s.dim.style.opacity = (1 - glow * 0.92).toFixed(3);
    s.lit.style.opacity = (glow * 0.95).toFixed(3);
    s.wd.style.color = glow > 0.02 ? `rgb(${Math.round(lerp(42, 92, glow))},${Math.round(lerp(28, 40, glow))},${Math.round(lerp(16, 14, glow))})` : "#2A1C10";
    s.wd.style.textShadow = glow > 0.02 ? `0 0 ${(18 * glow).toFixed(1)}px rgba(255,150,60,${(0.55 * glow).toFixed(3)})` : "none";
    // flame + sparks + smoke on the local canvas
    const c = s.fl.getContext("2d"); c.clearRect(0, 0, 480, 620);
    const rad = srot * Math.PI / 180;
    const fx0 = hx + Math.sin(rad) * 6, fy0 = hy - 8;   // flame sits on the match head
    if (lt > 0.42 && lt < 0.56) {                     // sparks off the striker
      const r = rng(7 + Math.floor(lt * 120));
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI * (0.15 + r() * 0.7), v = 30 + r() * 90, tt = r() * 0.08;
        const px = sx + Math.cos(a) * v * (tt + 0.03) * 6, py = sy + Math.sin(a) * v * (tt + 0.03) * 6 + 40 * tt;
        c.fillStyle = `rgba(255,${180 + Math.floor(r() * 60)},${90 + Math.floor(r() * 60)},${(0.9 * (1 - tt / 0.08)).toFixed(3)})`;
        c.beginPath(); c.arc(px, py, 1.2 + r() * 1.6, 0, 7); c.fill();
      }
    }
    if (fa > 0.01) {
      const fl = 1 + 0.12 * Math.sin(lt * 37) + 0.08 * Math.sin(lt * 61 + 2), sway = Math.sin(lt * 13) * 4;
      const fh = 92 * fa * fl, fw = 23 * fa;
      // room-scale glow
      c.globalCompositeOperation = "lighter";
      const g0 = c.createRadialGradient(fx0, fy0 - 18, 0, fx0, fy0 - 18, 190);
      g0.addColorStop(0, `rgba(255,150,60,${(0.42 * fa).toFixed(3)})`); g0.addColorStop(0.35, `rgba(255,120,40,${(0.14 * fa).toFixed(3)})`); g0.addColorStop(1, "rgba(255,120,40,0)");
      c.fillStyle = g0; c.fillRect(0, 0, 480, 620);
      c.globalCompositeOperation = "source-over";
      const tear = (w, h, col0, col1) => {
        c.beginPath(); c.moveTo(fx0, fy0 + 6);
        c.bezierCurveTo(fx0 + w, fy0 + 2, fx0 + w * 0.9, fy0 - h * 0.45, fx0 + sway, fy0 - h);
        c.bezierCurveTo(fx0 - w * 0.9, fy0 - h * 0.45, fx0 - w, fy0 + 2, fx0, fy0 + 6);
        const g = c.createLinearGradient(fx0, fy0 + 6, fx0, fy0 - h); g.addColorStop(0, col0); g.addColorStop(1, col1);
        c.fillStyle = g; c.fill(); };
      c.save(); c.filter = "blur(2px)";
      tear(fw * 1.25, fh * 1.05, `rgba(255,120,40,${(0.85 * fa).toFixed(3)})`, "rgba(255,90,30,0)");
      c.restore();
      tear(fw, fh * 0.92, `rgba(255,170,70,${fa.toFixed(3)})`, "rgba(255,130,50,0.1)");
      tear(fw * 0.5, fh * 0.52, `rgba(255,246,220,${fa.toFixed(3)})`, "rgba(255,210,140,0.2)");
    }
    if (snuff > 0) {                                     // smoke wisp after the shake-out
      const sp = clamp((lt - (d - 0.28)) / 0.28);
      c.strokeStyle = `rgba(228,213,188,${(0.4 * Math.sin(Math.PI * sp)).toFixed(3)})`; c.lineWidth = 2.2; c.lineCap = "round";
      c.beginPath();
      for (let i = 0; i <= 24; i++) { const u = i / 24; const yy = fy0 - u * 150 * oCubic(sp); const xx = fx0 + Math.sin(u * 7 + lt * 6) * 10 * u;
        i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.stroke();
    }
    // warm spill on the room around the book (in front canvas, world coords)
    if (fa > 0.01) {
      const cfc = L.cf, wx = 78 + fx0, wy = 880 + fy0 + gy;
      cfc.save(); cfc.globalCompositeOperation = "soft-light";
      const g = cfc.createRadialGradient(wx, wy, 0, wx, wy, 520);
      g.addColorStop(0, `rgba(255,150,60,${(0.55 * fa).toFixed(3)})`); g.addColorStop(1, "rgba(255,150,60,0)");
      cfc.fillStyle = g; cfc.fillRect(wx - 520, wy - 520, 1040, 1040); cfc.restore();
    }
  },
});
