// Stitch Type: a champagne needle runs across the frame and embroiders a word in ivory thread: a running-stitch
// outline first, then a satin-stitch fill with raised-thread shadow, with the thread trailing from the needle's eye.
FX.def("rd_stitch-type", {
  name: "Stitch Type", cat: "text",
  desc: "A champagne needle darts across the frame and embroiders a word in ivory thread: a running-stitch outline traces the letters, a satin-stitch fill follows with a raised-thread shadow, and the thread trails from the needle's eye.",
  use: "Craft, couture, handmade and 'made with care' moments, brand names and signature words.",
  needs: [],
  params: { word: "Atelier", label: "Hand-stitched · Nº 05" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.6], ["pv-typing", 0.08, -19], ["pv-tick2", 0.4, -23, 0.1], ["pv-tick2", 0.7, -23, 0.5], ["pv-shimmer", 0.98, -20, 0.6], ["pv-reverse", 1.32, -21]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const T = `x="540" y="1430" text-anchor="middle" font-family="DMSerif" font-style="italic" font-size="262" letter-spacing="2"`;
    wrap.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <pattern id="rdStSatin" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(38)">
          <rect width="7" height="7" fill="#EFE8DA"/><rect width="1.8" height="7" fill="rgba(120,96,80,.38)"/><rect x="3.6" width="0.8" height="7" fill="rgba(255,255,255,.55)"/></pattern>
        <linearGradient id="rdStSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#2A060B" stop-opacity=".25"/></linearGradient>
        <clipPath id="rdStClipA"><rect class="ca" x="0" y="0" width="0" height="1920"/></clipPath>
        <clipPath id="rdStClipB"><rect class="cb" x="0" y="0" width="0" height="1920"/></clipPath>
        <filter id="rdStShadow" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="5"/></filter>
      </defs>
      <g clip-path="url(#rdStClipB)">
        <text ${T} fill="rgba(20,0,4,.6)" transform="translate(5 9)" filter="url(#rdStShadow)">${P.word}</text>
        <text ${T} fill="url(#rdStSatin)">${P.word}</text>
        <text ${T} fill="url(#rdStSheen)">${P.word}</text>
      </g>
      <g clip-path="url(#rdStClipA)">
        <text class="mt" ${T} fill="none" stroke="#F2EDE3" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="11 7">${P.word}</text>
      </g>
      <path class="thr" fill="none" stroke="#F2EDE3" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>
      <g class="ndl"><path d="M0 0 C 5 -40, 9 -120, 0 -190 C -9 -120, -5 -40, 0 0Z" fill="url(#rdStNeedle)"/>
        <ellipse cx="0" cy="-168" rx="2.4" ry="9" fill="#2A060B"/></g>
      <defs><linearGradient id="rdStNeedle" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8C6E3F"/><stop offset=".45" stop-color="#F3E4C2"/><stop offset=".6" stop-color="#E6CF9F"/><stop offset="1" stop-color="#7B5E33"/></linearGradient></defs>
    </svg>`;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:0;width:1080px;top:1484px;text-align:center;font:500 22px var(--mono);letter-spacing:.26em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--champagne);margin-right:16px;vertical-align:2px"></span>${P.label}`;
    const q = (c) => wrap.querySelector(c);
    return { wrap, ca: q(".ca"), cb: q(".cb"), mt: q(".mt"), thr: q(".thr"), ndl: q(".ndl"), lab };
  },
  frame(k, L, s) {
    const lt = k.lt;
    let bb; try { bb = s.mt.getBBox(); } catch (e) { bb = null; }
    if (!bb || !bb.width) bb = { x: 170, y: 1230, width: 740, height: 260 };
    const x0 = bb.x - 20, x1 = bb.x + bb.width + 24;
    // the needle runs the outline, the satin fill follows behind it
    const pa = ioSine(clamp((lt - 0.06) / 0.86)), pb = ioSine(clamp((lt - 0.2) / 0.86));
    const ex = clamp((k.t - (k.t1 - 0.24)) / 0.24), exE = iCubic(ex);
    const ax = lerp(x0, x1, pa), bx = lerp(x0, x1, pb);
    s.ca.setAttribute("width", Math.max(0, ax).toFixed(1));
    s.cb.setAttribute("width", Math.max(0, bx).toFixed(1));
    // needle: dips in and out of the "fabric" as it travels; leaves to the right when done
    const yTop = bb.y + bb.height * 0.18, yBot = bb.y + bb.height * 0.78;
    const bob = 0.5 + 0.5 * Math.sin(lt * 34);
    const ny = lerp(yTop, yBot, bob);
    const leave = oCubic(clamp((lt - 0.94) / 0.3));
    const nx = ax + leave * 260, nyy = ny - leave * 220;
    const na = Math.min(oCubic(clamp(lt / 0.1)), 1 - leave);
    s.ndl.setAttribute("transform", `translate(${nx.toFixed(1)} ${nyy.toFixed(1)}) rotate(${(38 + 10 * Math.sin(lt * 34 + 1.3) + leave * 30).toFixed(2)})`);
    s.ndl.setAttribute("opacity", na.toFixed(3));
    // thread from the eye back to the last stitch
    const ang = (38 + 10 * Math.sin(lt * 34 + 1.3) + leave * 30) * Math.PI / 180;
    const eyeX = nx + Math.sin(ang) * 168, eyeY = nyy - Math.cos(ang) * 168;
    const sx = Math.max(x0, ax - 40), sy = lerp(yTop, yBot, 0.5 + 0.5 * Math.sin(lt * 34 - 1.6));
    s.thr.setAttribute("d", `M${eyeX.toFixed(1)} ${eyeY.toFixed(1)} Q ${((eyeX + sx) / 2 - 30).toFixed(1)} ${(Math.max(eyeY, sy) + 60).toFixed(1)} ${sx.toFixed(1)} ${sy.toFixed(1)}`);
    s.thr.setAttribute("opacity", (0.9 * na).toFixed(3));
    // whole piece: a soft settle, then lifts away on exit
    const enter = oCubic(clamp(lt / 0.12));
    fx(s.wrap, enter * (1 - exE), exE * 8, `translateY(${(-exE * 40).toFixed(1)}px) scale(${(1 - 0.03 * exE).toFixed(4)})`);
    s.wrap.style.transformOrigin = "540px 1360px";
    const la = clamp((lt - 0.3) / 0.3);
    fx(s.lab, oCubic(la) * (1 - clamp(ex * 1.6)), 0, `translateY(${((1 - oExpo(la)) * 12).toFixed(1)}px)`);
    L.video({ filter: `brightness(${(1 - 0.08 * Math.min(enter, 1 - exE)).toFixed(3)})` });
  },
});
