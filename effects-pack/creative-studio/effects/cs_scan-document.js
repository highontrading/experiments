// Scan Document: a document-scanner app takes over: the camera leans in on the drawing pinned to the wall, the
// detection quad hunts then snaps its corner handles to the curled paper, the shutter fires and the page lifts off the
// wall, flattens into a crisp perspective-corrected scan and files itself as a thumbnail.
FX.def("cs_scan-document", {
  name: "Scan Document", cat: "ui",
  desc: "A document-scanner app takes over the shot: the camera leans in on a drawing pinned to the wall, the detection outline hunts and snaps its handles to the curled paper's corners, the shutter fires and the page lifts off the wall as a flat, crisp, perspective-corrected scan that files itself as a saved thumbnail.",
  use: "Saving, capturing, 'I kept this', research, references and any 'grab that' moment.",
  needs: [],
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, -0.4], ["pv-tick", 0.2, -22, -0.5], ["pv-click", 0.34, -17, -0.4], ["shutter", 0.44, -14, 0], ["pv-glass", 0.5, -20, 0], ["pv-send", 0.8, -18, -0.3], ["pv-pop", 0.9, -22, -0.4]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<filter id="csScanEnh" color-interpolation-filters="sRGB">
      <feComponentTransfer><feFuncR type="linear" slope="1.2" intercept="-0.03"/><feFuncG type="linear" slope="1.2" intercept="-0.03"/><feFuncB type="linear" slope="1.18" intercept="-0.03"/></feComponentTransfer>
    </filter>`;
    L.OV.appendChild(svg);
    const ui = el("div", "abs", L.OV); ui.style.cssText = "inset:0;";
    const cv = el("canvas", "", ui); cv.width = 1080; cv.height = 1920;
    // the scanned page: the full frame, homography-mapped so the paper's quad lands on the target corners
    const docBox = el("div", "abs", ui); docBox.style.cssText = "inset:0;";
    const docShadow = el("div", "abs", docBox); docShadow.style.cssText = "left:0;top:0;background:rgba(24,12,4,.55);filter:blur(26px);border-radius:8px;";
    const card = el("div", "abs", docBox); card.style.cssText = "left:0;top:0;background:linear-gradient(180deg,#F6EFE3,#EDE3D2);border-radius:4px;";
    const doc = el("div", "abs", docBox); doc.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const docImg = el("div", "abs", doc); docImg.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // top mode capsule
    const top = el("div", "abs", ui);
    top.style.cssText = "left:540px;top:392px;transform:translateX(-50%);display:flex;align-items:center;gap:16px;padding:16px 30px;border-radius:999px;white-space:nowrap;" +
      "background:rgba(30,20,12,.55);border:1px solid var(--hair);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:var(--shadow-sm);" +
      "font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);";
    top.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;background:var(--ivory)"></span><span class="st">Looking for a page</span>`;
    // bottom bar: shutter + saved thumbnail + label
    const bar = el("div", "abs", ui); bar.style.cssText = "left:0;top:0;";
    bar.innerHTML = `
      <div class="sh" style="position:absolute;left:484px;top:1372px;width:112px;height:112px;border-radius:50%;border:5px solid rgba(244,235,221,.92);box-shadow:0 10px 30px rgba(24,12,4,.5)">
        <div class="shi" style="position:absolute;inset:9px;border-radius:50%;background:#F4EBDD;box-shadow:inset 0 -6px 10px rgba(140,106,72,.35)"></div></div>
      <div style="position:absolute;left:676px;top:1416px;white-space:nowrap;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(244,235,221,.7)">AUTO · B&amp;W OFF</div>`;
    const saved = el("div", "abs", ui);
    saved.style.cssText = "left:214px;top:1386px;display:flex;align-items:center;gap:14px;padding:14px 24px 14px 16px;border-radius:999px;white-space:nowrap;" +
      "background:rgba(30,20,12,.6);border:1px solid var(--hair);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:var(--shadow-sm);" +
      "font:600 26px var(--sans);color:var(--ivory);";
    saved.innerHTML = `<span style="width:34px;height:34px;border-radius:50%;background:var(--vermilion);display:flex;align-items:center;justify-content:center">
      <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3.5 9.5l3.5 3.5 7.5-8" fill="none" stroke="#F4EBDD" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>Saved to Scans`;
    const flash = el("div", "abs", ui); flash.style.cssText = "inset:0;background:#FFF6E6;";
    return { card, ui, cv, ctx: cv.getContext("2d"), docBox, doc, docImg, docShadow, top, st: top.querySelector(".st"), bar, sh: bar.querySelector(".sh"), shi: bar.querySelector(".shi"), saved, flash };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d;
    vis(s.ui, live);
    L.hud("min");
    if (!live) return;
    // camera leans in on the pinned drawing
    const O = [118, 285], SMAX = 2.4, TO = [118 + 118 * (SMAX - 1) - 2, 285 + 285 * (SMAX - 1) - 2];   // keeps the frame edges covered
    const zin = ioCubic(clamp(lt / 0.3)), zout = ioCubic(clamp((lt - (d - 0.22)) / 0.22));
    const z = zin * (1 - zout);
    const S = 1 + (SMAX - 1) * z, tx = (TO[0] - O[0]) * z, ty = (TO[1] - O[1]) * z;
    L.cam({ s: S, ox: O[0], oy: O[1], x: tx, y: ty });
    const scr = ([x, y]) => [(x - O[0]) * S + O[0] + tx, (y - O[1]) * S + O[1] + ty];
    // the paper's corners in the footage (curled kid's drawing): TL, TR, BR, BL
    const Q = [[79, 196], [152, 207], [158, 375], [80, 363]];
    const QS = Q.map(scr);
    // detection quad: hunts (a loose, drifting box) then springs onto the corners
    const hunt = clamp((lt - 0.1) / 0.14), snap = spring(lt - 0.24, 0.55, 22);
    const cxq = QS.reduce((a, p) => a + p[0], 0) / 4, cyq = QS.reduce((a, p) => a + p[1], 0) / 4;
    const loose = QS.map(([x, y], i) => [cxq + (x - cxq) * 1.45 + Math.sin(lt * 9 + i) * 14, cyq + (y - cyq) * 1.22 + Math.cos(lt * 8 + i * 2) * 12]);
    const QD = lt < 0.24 ? loose : loose.map((p, i) => [lerp(p[0], QS[i][0], snap), lerp(p[1], QS[i][1], snap)]);
    const ui = oCubic(clamp(lt / 0.16)) * (1 - oCubic(clamp((lt - (d - 0.16)) / 0.16)));
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const shot = 0.44, lift = clamp((lt - 0.48) / 0.3), file = clamp((lt - 0.78) / 0.16);
    const quadA = hunt * (1 - clamp((lt - shot) / 0.06));
    // viewfinder: dim outside the page, soft cream fill inside, hairline + handles
    if (quadA > 0.01) {
      c.save();
      c.fillStyle = `rgba(23,15,9,${(0.34 * quadA).toFixed(3)})`;
      c.beginPath(); c.rect(0, 0, 1080, 1920); c.moveTo(QD[0][0], QD[0][1]); [3, 2, 1].forEach(i => c.lineTo(QD[i][0], QD[i][1])); c.closePath(); c.fill("evenodd");
      c.beginPath(); c.moveTo(QD[0][0], QD[0][1]); QD.slice(1).forEach(p => c.lineTo(p[0], p[1])); c.closePath();
      c.fillStyle = `rgba(244,235,221,${(0.12 * quadA).toFixed(3)})`; c.fill();
      c.lineWidth = 3; c.strokeStyle = `rgba(244,235,221,${(0.95 * quadA).toFixed(3)})`; c.stroke();
      QD.forEach(([x, y], i) => {
        const pop = lt < 0.24 ? 0.7 : 0.7 + 0.3 * clamp(spring(lt - 0.24 - i * 0.025, 0.45, 26));
        c.fillStyle = `rgba(24,12,4,${(0.4 * quadA).toFixed(3)})`; c.beginPath(); c.arc(x - 1, y + 3, 17 * pop, 0, 7); c.fill();
        c.fillStyle = `rgba(244,235,221,${quadA.toFixed(3)})`; c.beginPath(); c.arc(x, y, 16 * pop, 0, 7); c.fill();
        c.fillStyle = `rgba(23,17,12,${quadA.toFixed(3)})`; c.beginPath(); c.arc(x, y, 6 * pop, 0, 7); c.fill();
      });
      c.restore();
    }
    // after the shot: background dims, the page lifts and flattens
    const dimA = Math.min(oCubic(clamp((lt - shot) / 0.12)), 1 - oCubic(clamp((lt - (d - 0.2)) / 0.16)));
    if (dimA > 0.01) { c.fillStyle = `rgba(23,15,9,${(0.55 * dimA).toFixed(3)})`; c.fillRect(0, 0, 1080, 1920); }
    const docOn = lt >= shot && lt < d - 0.02;
    vis(s.docBox, docOn);
    if (docOn) {
      L.frameEl(s.docImg);
      const W0 = 236, H0 = 526, CX = 540, CY = 900;
      const flat = [[CX - W0 / 2, CY - H0 / 2], [CX + W0 / 2, CY - H0 / 2], [CX + W0 / 2, CY + H0 / 2], [CX - W0 / 2, CY + H0 / 2]];
      const TW = 84, TH = 188, TX = 100, TY = 1340;
      const thumb = [[TX, TY], [TX + TW, TY], [TX + TW, TY + TH], [TX, TY + TH]];
      const pl = ioQuint(lift), pf = ioCubic(file);
      // during the lift add a little 3D-ish tilt by easing corners at different rates
      const T = QS.map((p, i) => { const pi = clamp(pl * (1 + (i % 2 ? 0.12 : -0.06))); const a = [lerp(p[0], flat[i][0], ioCubic(clamp(pi))), lerp(p[1], flat[i][1], ioCubic(clamp(pi)))];
        return [lerp(a[0], thumb[i][0], pf), lerp(a[1], thumb[i][1], pf)]; });
      const H = homog(Q, T);
      s.doc.style.transform = `matrix3d(${H.join(",")})`;
      const qc = [119.5, 285], QI = Q.map(([x, y]) => [lerp(x, qc[0], 0.06 * pl), lerp(y, qc[1], 0.03 * pl)]);
      s.doc.style.clipPath = `polygon(${QI.map(p => p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px").join(",")})`;
      s.docImg.style.filter = pl > 0.3 ? "url(#csScanEnh)" : "none";
      // paper whitening as it flattens
      s.docImg.style.opacity = "1";
      const xs = T.map(p => p[0]), ys = T.map(p => p[1]);
      const bx = Math.min(...xs), by = Math.min(...ys), bw = Math.max(...xs) - bx, bh = Math.max(...ys) - by;
      const m = 14 * pl;
      Object.assign(s.card.style, { left: (bx - m).toFixed(1) + "px", top: (by - m).toFixed(1) + "px", width: (bw + 2 * m).toFixed(1) + "px", height: (bh + 2 * m).toFixed(1) + "px", opacity: clamp(pl * 1.6).toFixed(3) });
      Object.assign(s.docShadow.style, { left: (bx - 14).toFixed(1) + "px", top: (by + 18).toFixed(1) + "px", width: bw.toFixed(1) + "px", height: bh.toFixed(1) + "px", opacity: (0.9 * pl).toFixed(3) });
      s.docBox.style.opacity = (1 - clamp((lt - (d - 0.12)) / 0.1)).toFixed(3);
    }
    // chrome
    fx(s.top, ui, 0, `translateX(-50%) translateY(${((1 - ui) * -20).toFixed(1)}px)`);
    txt(s.st, lt < 0.26 ? "Looking for a page" : lt < shot ? "Hold still · capturing" : lt < 0.78 ? "Page captured" : "1 page · PDF");
    fx(s.bar, ui * (1 - clamp((lt - 0.8) / 0.1)), 0, `translateY(${((1 - ui) * 40).toFixed(1)}px)`);
    const press = Math.sin(Math.PI * clamp((lt - (shot - 0.04)) / 0.12));
    s.shi.style.transform = `scale(${(1 - 0.16 * press).toFixed(3)})`;
    const sv = spring(lt - 0.86, 0.6, 18);
    fx(s.saved, lt > 0.86 ? clamp(sv * 2) * (1 - clamp((lt - (d - 0.1)) / 0.1)) : 0, 0, `translateX(${((1 - sv) * -30).toFixed(1)}px) scale(${(0.9 + 0.1 * sv).toFixed(3)})`);
    const fl = lt > shot ? Math.exp(-(lt - shot) * 34) : 0;
    s.flash.style.opacity = (0.42 * fl).toFixed(3);

    // homography mapping 4 src points to 4 dst points -> CSS matrix3d (column-major)
    function homog(src, dst) {
      const sq = (p) => { // unit square -> quad
        const [x0, y0] = p[0], [x1, y1] = p[1], [x2, y2] = p[2], [x3, y3] = p[3];
        const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
        const den = dx1 * dy2 - dx2 * dy1;
        const g = (sx * dy2 - dx2 * sy) / den, h = (dx1 * sy - sx * dy1) / den;
        return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h, 1];
      };
      const inv = (m) => { const [a, b, c2, d2, e, f, g, h, i] = m;
        const A = e * i - f * h, B = -(d2 * i - f * g), C = d2 * h - e * g, det = a * A + b * B + c2 * C;
        return [A / det, -(b * i - c2 * h) / det, (b * f - c2 * e) / det, B / det, (a * i - c2 * g) / det, -(a * f - c2 * d2) / det, C / det, -(a * h - b * g) / det, (a * e - b * d2) / det]; };
      const mul = (m, n) => { const r = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let v = 0; for (let q = 0; q < 3; q++) v += m[i * 3 + q] * n[q * 3 + j]; r.push(v); } return r; };
      const M = mul(sq(dst), inv(sq(src)));
      const n = M.map(v => v / M[8]);
      // rows: [a c e; b d f; g h 1] -> n = [a, c, e, b, d, f, g, h, 1]
      return [n[0], n[3], 0, n[6], n[1], n[4], 0, n[7], 0, 0, 1, 0, n[2], n[5], 0, 1].map(v => +v.toFixed(8));
    }
  },
});
