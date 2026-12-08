// Comic Bubble: an inked, halftone-shaded speech bubble pops out of his mouth with a bold word, tail tracking his head.
FX.def("pk_comic-bubble", {
  name: "Comic Bubble", cat: "text",
  desc: "A hand-inked cream speech bubble with a claret print offset and halftone shading springs out of his mouth, the word punches in letter by letter, the tail follows his head as he tilts, then it snaps back into his mouth.",
  use: "One-liners, reactions and inner monologue: whenever the person should 'say' something without speaking.",
  needs: ["head"],
  params: { word: "SAY|LESS" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.03, -13, 0.3], ["pv-pop2", 0.16, -19, 0.35], ["pv-pop3", 0.24, -19, 0.4], ["pv-tick2", 0.36, -21, 0.4], ["pv-reverse", 0.98, -22, 0.3]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const CX = 778, CY = 500, RX = 188, RY = 132;
    // organic, hand-inked ellipse: deterministic radius wobble, smoothed with Catmull-Rom -> bezier
    const r = rng(41), n = 14, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, w = 1 + (r() - 0.5) * 0.06;
      pts.push([CX + Math.cos(a) * RX * w, CY + Math.sin(a) * RY * w]); }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < n; i++) { const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`; }
    d += "Z";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 1080); svg.setAttribute("height", 1920);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    svg.innerHTML = `<defs>
        <pattern id="cb-dots" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
          <circle cx="6.5" cy="6.5" r="3.4" fill="#C9707F"/></pattern>
        <radialGradient id="cb-fade" cx="0.78" cy="0.86" r="0.7"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
        <mask id="cb-m" maskContentUnits="userSpaceOnUse"><rect x="${CX - RX}" y="${CY - RY}" width="${RX * 2}" height="${RY * 2}" fill="url(#cb-fade)"/></mask>
        <clipPath id="cb-clip"><path d="${d}"/></clipPath>
        <linearGradient id="cb-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF6"/><stop offset="1" stop-color="#FBEDE4"/></linearGradient>
      </defs>
      <g class="grp">
        <g class="off" transform="translate(14,16)" fill="#6E1A31"><path class="tail" d=""/><path d="${d}"/></g>
        <g class="ink" fill="none" stroke="#2A0B14" stroke-width="13" stroke-linejoin="round"><path class="tail" d=""/><path d="${d}"/></g>
        <g class="fil" fill="url(#cb-paper)"><path class="tail" d=""/><path d="${d}"/></g>
        <g clip-path="url(#cb-clip)"><rect x="${CX - RX}" y="${CY - RY}" width="${RX * 2}" height="${RY * 2}" fill="url(#cb-dots)" mask="url(#cb-m)" opacity=".55"/></g>
        <path d="M${CX - RX * 0.62},${CY - RY * 0.52} Q${CX - RX * 0.3},${CY - RY * 0.86} ${CX + RX * 0.1},${CY - RY * 0.84}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".9"/>
      </g>
      <g class="lines" stroke="#2A0B14" stroke-width="7" stroke-linecap="round">
        <line x1="${CX + RX * 0.82}" y1="${CY - RY * 1.02}" x2="${CX + RX * 0.98}" y2="${CY - RY * 1.32}"/>
        <line x1="${CX + RX * 1.0}" y1="${CY - RY * 0.78}" x2="${CX + RX * 1.22}" y2="${CY - RY * 0.96}"/>
        <line x1="${CX + RX * 1.08}" y1="${CY - RY * 0.42}" x2="${CX + RX * 1.3}" y2="${CY - RY * 0.44}"/>
      </g>`;
    const wrap = el("div", "abs", L.IF);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    wrap.appendChild(svg);
    // the word: condensed, inked, slightly skewed like hand lettering; ember on the bang
    const [w1, w2] = this.params.word.split("|");
    const word = el("div", "abs", wrap);
    word.style.cssText = `left:${CX - RX}px;top:${CY - 118}px;width:${RX * 2}px;text-align:center;font:400 100px/0.94 Condensed;color:#2A0B14;letter-spacing:.01em;transform-origin:50% 60%;`;
    const l1 = el("div", "", word), l2 = el("div", "", word);
    const ch = [...splitChars(l1, w1), ...splitChars(l2, w2)];
    const bang = el("span", "", l2, "!"); bang.style.cssText = "display:inline-block;color:#FF5A1F;margin-left:4px;";
    ch.push(bang);
    ch.forEach(c => { c.style.transformOrigin = "50% 80%"; });
    return { wrap, svg, grp: svg.querySelector(".grp"), tails: [...svg.querySelectorAll(".tail")], lines: svg.querySelector(".lines"),
      lineEls: [...svg.querySelectorAll(".lines line")], word, ch, CX, CY, RX, RY };
  },
  frame(k, L, s) {
    const lt = k.lt, [hx, ht, hw, hc] = k.head;
    // mouth: lower third of the face, a little toward camera-right; tail stops just short of it
    const mx = hx + hw * 0.32, my = ht + (hc - ht) * 0.86;
    const a1 = Math.PI * 0.80, a2 = Math.PI * 0.93;   // tail base on the lower-left of the bubble
    const b1 = [s.CX + Math.cos(a1) * s.RX * 0.86, s.CY + Math.sin(a1) * s.RY * 0.86];
    const b2 = [s.CX + Math.cos(a2) * s.RX * 0.86, s.CY + Math.sin(a2) * s.RY * 0.86];
    const dx = mx - s.CX, dy = my - s.CY, dl = Math.hypot(dx, dy);
    const tip = [mx - dx / dl * 52, my - dy / dl * 52];
    const mid = [(b1[0] + b2[0]) / 2, (b1[1] + b2[1]) / 2];
    const bend = [lerp(mid[0], tip[0], 0.5) + 18, lerp(mid[1], tip[1], 0.5) + 26];
    const td = `M${b1[0].toFixed(1)},${b1[1].toFixed(1)} Q${bend[0].toFixed(1)},${(bend[1] + 10).toFixed(1)} ${tip[0].toFixed(1)},${tip[1].toFixed(1)} Q${(bend[0] - 10).toFixed(1)},${(bend[1] - 18).toFixed(1)} ${b2[0].toFixed(1)},${b2[1].toFixed(1)}Z`;
    s.tails.forEach(p => p.setAttribute("d", td));
    // pop out of the mouth on a bouncy spring; hold breathes; exit sucks back into the mouth
    const sp = spring(lt - 0.03, 0.62, 18), ex = k.out(0.17, iCubic);
    const sc = Math.max(0.001, sp * (1 - ex)) * (1 + 0.012 * Math.sin(lt * 7));
    const rot = (1 - sp) * -14 + ex * 10;
    s.wrap.style.transformOrigin = `${tip[0].toFixed(1)}px ${tip[1].toFixed(1)}px`;
    s.wrap.style.transform = `rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    s.wrap.style.opacity = clamp((lt - 0.03) / 0.04).toFixed(3);
    s.word.style.transform = `rotate(-5deg) skewX(-6deg)`;
    s.ch.forEach((c, i) => {
      const t0 = 0.11 + i * 0.034, cp = spring(lt - t0, 0.62, 24);
      c.style.opacity = clamp((lt - t0) / 0.025).toFixed(3);
      c.style.transform = `scale(${lerp(1.45, 1, cp).toFixed(3)}) rotate(${((1 - cp) * (i % 2 ? 7 : -7)).toFixed(2)}deg)`;
    });
    // action lines flick out after the pop and retract
    const lp = clamp((lt - 0.12) / 0.2), lo = clamp((lt - 0.5) / 0.2);
    s.lines.style.opacity = (oCubic(lp) * (1 - lo) * (1 - ex)).toFixed(3);
    s.lineEls.forEach((ln, i) => { const L0 = 1 - oExpo(clamp((lt - 0.12 - i * 0.03) / 0.16));
      ln.setAttribute("stroke-dasharray", "60 60"); ln.setAttribute("stroke-dashoffset", (L0 * 60 - lo * 60).toFixed(1)); });
  },
});
