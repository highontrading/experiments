// Golden Ratio: a golden-rectangle composition guide draws itself square by square, the amber Fibonacci spiral sweeps
// inward and the whole construction settles so its pole lands exactly on his face, with ratio labels; then it retracts.
FX.def("ls_golden-ratio", {
  name: "Golden Ratio", cat: "frame",
  desc: "A golden-rectangle composition guide draws itself square by square in fine parchment hairlines while an amber Fibonacci spiral sweeps inward, and the whole construction settles so its pole lands exactly on his face, ratio labels ticking in.",
  use: "Design, photography and composition talk, 'the perfect shot', aesthetics, or to frame the speaker as the point of focus.",
  needs: ["head"],
  params: { width: 580 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -22, 0], ["pv-tick", 0.08, -24, -0.3], ["pv-tick2", 0.16, -24, 0.3], ["pv-tick", 0.24, -24, -0.2], ["pv-tick2", 0.32, -24, 0.2],
    ["pv-glow", 0.5, -20, 0], ["pv-chime", 0.62, -21, 0], ["pv-reverse", 0.94, -22, 0]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg", PHI = (1 + Math.sqrt(5)) / 2, Wg = this.params.width, Hg = Wg * PHI;
    // squares (unflipped: first square on top, then right, bottom, left ...) and spiral arcs
    let x = 0, y = 0, w = Wg, h = Hg; const sq = [];
    for (let i = 0; i < 9; i++) {
      const dir = i % 4, s = Math.min(w, h);
      let r, c, a0;
      if (dir === 0) { r = [x, y, s]; c = [x, y + s]; a0 = -90; y += s; h -= s; }
      else if (dir === 1) { r = [x + w - s, y, s]; c = [x + w - s, y]; a0 = 0; w -= s; }
      else if (dir === 2) { r = [x, y + h - s, s]; c = [x + s, y + h - s]; a0 = 90; h -= s; }
      else { r = [x, y, s]; c = [x + s, y + s]; a0 = 180; x += s; w -= s; }
      sq.push({ r, c, a0, s });
    }
    const last = sq[sq.length - 1].r, pole = [last[0] + last[2] / 2, last[1] + last[2] / 2];
    // flip vertically so the big square sits at the bottom and the spiral winds up into the face
    const F = (p) => [p[0], Hg - p[1]];
    const P = F(pole);
    let spiral = "";
    sq.forEach((q, i) => {
      const rad = (a) => a * Math.PI / 180;
      const p0 = F([q.c[0] + q.s * Math.cos(rad(q.a0)), q.c[1] + q.s * Math.sin(rad(q.a0))]);
      const p1 = F([q.c[0] + q.s * Math.cos(rad(q.a0 + 90)), q.c[1] + q.s * Math.sin(rad(q.a0 + 90))]);
      spiral += (i ? "" : `M${p0[0].toFixed(2)} ${p0[1].toFixed(2)}`) + ` A${q.s.toFixed(2)} ${q.s.toFixed(2)} 0 0 0 ${p1[0].toFixed(2)} ${p1[1].toFixed(2)}`;
    });
    const sv = document.createElementNS(NS, "svg");
    sv.setAttribute("width", 1080); sv.setAttribute("height", 1920);
    sv.style.cssText = "position:absolute;left:0;top:0;overflow:visible;";
    const lines = sq.map((q, i) => { const a = F([q.r[0], q.r[1]]), b = F([q.r[0] + q.s, q.r[1] + q.s]);
      return `<rect class="sq" x="${Math.min(a[0], b[0]).toFixed(2)}" y="${Math.min(a[1], b[1]).toFixed(2)}" width="${q.s.toFixed(2)}" height="${q.s.toFixed(2)}" fill="none" stroke="rgba(246,238,223,.55)" stroke-width="${i < 4 ? 1.4 : 1}"/>`; }).join("");
    const lab = (i, t) => { const q = sq[i], a = F([q.r[0], q.r[1]]), b = F([q.r[0] + q.s, q.r[1] + q.s]);
      const x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]);
      return `<text class="lb" x="${(x0 + 12).toFixed(1)}" y="${(y0 + 26).toFixed(1)}" font-family="Mono" font-size="${i < 2 ? 19 : 15}" letter-spacing="2" fill="rgba(246,238,223,.8)">${t}</text>`; };
    sv.innerHTML = `<defs><filter id="lsGrG" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4"/></filter></defs>
      <g class="grp">
        <rect class="outer" x="0" y="0" width="${Wg}" height="${Hg.toFixed(2)}" fill="none" stroke="rgba(246,238,223,.75)" stroke-width="1.6"/>
        ${lines}
        <path class="spg" d="${spiral}" fill="none" stroke="#FF9A3C" stroke-width="9" stroke-linecap="round" opacity=".35" filter="url(#lsGrG)"/>
        <path class="sp" d="${spiral}" fill="none" stroke="#FF9A3C" stroke-width="3" stroke-linecap="round"/>
        ${lab(0, "1.000")}${lab(1, "0.618")}${lab(2, "0.382")}${lab(3, "0.236")}
        <g class="tg" transform="translate(${P[0].toFixed(2)} ${P[1].toFixed(2)})">
          <circle r="34" fill="none" stroke="rgba(246,238,223,.85)" stroke-width="1.5"/>
          <path d="M-50 0h12M38 0h12M0 -50v12M0 38v12" stroke="rgba(246,238,223,.85)" stroke-width="1.5"/>
          <circle r="4" fill="#FF9A3C"/></g>
      </g>`;
    L.IF.appendChild(sv);
    const tag = el("div", "abs", L.IF);
    tag.style.cssText = "left:0;top:0;white-space:nowrap;padding:8px 20px 10px 18px;border-radius:40px;background:rgba(29,22,17,.62);border:1px solid rgba(246,238,223,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(10,6,3,.35);display:flex;align-items:center;";
    tag.innerHTML = `<span style="font:italic 400 48px/1 var(--serif);color:#F6EEDF">φ</span><span style="margin-left:12px;font:500 19px var(--mono);letter-spacing:.18em;color:#E4D5BC">1 : 1.618</span>`;
    const sp = sv.querySelector(".sp"), spg = sv.querySelector(".spg");
    const len = sp.getTotalLength ? 0 : 0;
    return { sv, grp: sv.querySelector(".grp"), sp, spg, sqs: [...sv.querySelectorAll(".sq")], lbs: [...sv.querySelectorAll(".lb")], outer: sv.querySelector(".outer"),
      tg: sv.querySelector(".tg"), tag, P, Wg, Hg, len };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [hx, ht, , hc] = k.head, fxp = hx, fyp = ht + (hc - ht) * 0.5;
    const set = ioCubic(clamp(lt / 0.62));
    const ex = ioCubic(clamp((lt - (d - 0.2)) / 0.18));
    // settle: larger + rotated -> exact fit on the face
    const sc = lerp(1.32, 1, set) * (1 + 0.08 * ex), rot = lerp(-7, 0, set);
    s.grp.setAttribute("transform", `translate(${fxp.toFixed(2)} ${fyp.toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${sc.toFixed(4)}) translate(${(-s.P[0]).toFixed(2)} ${(-s.P[1]).toFixed(2)})`);
    s.sv.style.opacity = (clamp(lt / 0.06) * (1 - ex)).toFixed(3);
    // draw: outer frame, squares one by one, spiral sweeps inward
    const L0 = s.len || (s.len = 4000);
    const dp = oCubic(clamp((lt - 0.06) / 0.6));
    s.sp.setAttribute("stroke-dasharray", `${L0} ${L0}`);
    s.sp.setAttribute("stroke-dashoffset", ((1 - dp) * L0 * 0.62).toFixed(1));
    s.spg.setAttribute("stroke-dasharray", `${L0} ${L0}`);
    s.spg.setAttribute("stroke-dashoffset", ((1 - dp) * L0 * 0.62).toFixed(1));
    const per = 2 * (s.Wg + s.Hg);
    s.outer.setAttribute("stroke-dasharray", `${per} ${per}`);
    s.outer.setAttribute("stroke-dashoffset", ((1 - oCubic(clamp(lt / 0.3))) * per).toFixed(1));
    s.sqs.forEach((r, i) => { r.style.opacity = (oCubic(clamp((lt - 0.08 - i * 0.04) / 0.14)) * (i < 4 ? 1 : i < 6 ? 0.7 : 0.4)).toFixed(3); });
    s.lbs.forEach((t, i) => { t.style.opacity = oCubic(clamp((lt - 0.3 - i * 0.06) / 0.14)).toFixed(3); });
    const tg = spring(lt - 0.58, 0.5, 18);
    s.tg.style.opacity = clamp(tg * 2).toFixed(3);
    s.tg.setAttribute("transform", `translate(${s.P[0].toFixed(2)} ${s.P[1].toFixed(2)}) scale(${(lt > 0.58 ? (1.6 - 0.6 * tg) / sc : 0).toFixed(3)}) rotate(${((1 - tg) * 45).toFixed(1)})`);
    // floating ratio tag next to his face
    const ti = oCubic(clamp((lt - 0.62) / 0.2));
    fx(s.tag, ti * (1 - ex), 0, `translate(${(fxp + 105).toFixed(1)}px,${(fyp - 200 + (1 - ti) * 16).toFixed(1)}px)`);
  },
});
