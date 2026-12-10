// Crayon Redraw: a sheet of cream drawing paper sweeps across and he is redrawn on it as a child's wax-crayon drawing, in the
// style of the kids' drawings pinned on the wall: a wobbly dark outline, zig-zag scribble fill in waxy colours, a crayon floor
// line and a scrawled label; the drawing boils like hand animation, then the real him wipes back in.
FX.def("cs_crayon-redraw", {
  name: "Crayon Redraw", cat: "person",
  desc: "A sheet of cream drawing paper sweeps over the shot and he is redrawn on it as a child's wax-crayon picture, exactly like the kids' drawings on the wall: wobbly brown outline, zig-zag scribble fills in waxy colours, a crayon floor line and a scrawled vermilion label, boiling gently before the real him wipes back.",
  use: "Wholesome, nostalgic or funny beats: parenting, childhood, 'how my kid sees me', or anything that should feel innocent and hand-made.",
  needs: ["cut"],
  params: { label: "DAD" },
  pre: 0.0, post: 0.08,
  sfx: [["paper", 0.0, -15, -0.3], ["pv-typing", 0.12, -19], ["pv-pop2", 0.42, -21, 0.3], ["pv-shimmer", 0.5, -23], ["paper", 0.92, -17, 0.3]],
  setup(L) {
    const SW = 540, SH = 960;
    const svg = el("div", "abs", L.IF);
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <filter id="csCrWob" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse">
        <feTurbulence class="tb" type="fractalNoise" baseFrequency="0.014" numOctaves="2" seed="3" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="16" xChannelSelector="R" yChannelSelector="G"/>
      </filter></defs></svg>`;
    const tb = svg.querySelector(".tb");
    const paper = el("canvas", "", L.IF); paper.width = 1080; paper.height = 1920;
    { const g = paper.getContext("2d"); const pg = g.createLinearGradient(0, 0, 1080, 1920);
      pg.addColorStop(0, "#F1E7D3"); pg.addColorStop(1, "#E9DCC3"); g.fillStyle = pg; g.fillRect(0, 0, 1080, 1920); const r = rng(8);
      for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${r() < .5 ? "130,104,74" : "255,252,244"},${(0.04 + r() * 0.07).toFixed(3)})`; g.fillRect(r() * 1080, r() * 1920, 1 + r() * 3, 1 + r()); }
      const v = g.createRadialGradient(540, 900, 500, 540, 900, 1300); v.addColorStop(0, "rgba(120,90,60,0)"); v.addColorStop(1, "rgba(120,90,60,.22)"); g.fillStyle = v; g.fillRect(0, 0, 1080, 1920); }
    const draw = el("canvas", "", L.IF); draw.width = SW; draw.height = SH;
    draw.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;filter:url(#csCrWob);";
    const work = document.createElement("canvas"); work.width = SW; work.height = SH;
    const edgeCv = el("canvas", "", L.IF); edgeCv.width = 1080; edgeCv.height = 1920;
    // scribble textures: dense zig-zag crayon hatching, one per colour
    const scrib = (col, ang, gap, seed) => { const c = document.createElement("canvas"); c.width = SW; c.height = SH; const g = c.getContext("2d"), r = rng(seed);
      g.translate(SW / 2, SH / 2); g.rotate(ang); g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round";
      for (let y = -700; y < 700; y += gap) { g.lineWidth = 3 + r() * 1.5; g.globalAlpha = 0.75 + r() * 0.25; g.beginPath();
        for (let x = -700; x < 700; x += 14 + r() * 8) { g.lineTo(x, y + (r() - .5) * gap * 0.9); } g.stroke(); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "destination-out"; g.globalAlpha = 0.5;
      for (let i = 0; i < 9000; i++) g.fillRect(r() * SW, r() * SH, 1 + r() * 2, 1);
      return c; };
    const T = [null, scrib("#E39A74", 0.5, 10, 1), scrib("#E8C24A", -0.6, 13, 2), scrib("#C08A4E", 0.9, 11, 3), scrib("#3A2A22", -0.3, 8, 4), scrib("#6F95A8", 0.2, 8, 5)];
    const cache = {};
    const f0 = Math.floor((L.item.t0 - 0.05) * 24), f1 = Math.ceil((L.item.t1 + 0.15) * 24);
    for (let f = Math.max(0, f0); f <= Math.min(359, f1); f++) { const u = L.cutUrl(f); L.need(u); const im = new Image(); im.src = u; im.decode().catch(() => {}); cache[f] = im; }
    const lab = el("div", "abs", L.IF);
    lab.style.cssText = "left:120px;top:440px;font:400 150px/1 Hand;color:#D9532C;transform:rotate(-8deg);letter-spacing:.04em;text-shadow:1px 1px 0 rgba(160,50,20,.4);";
    lab.textContent = this.params.label;
    return { tb, paper, draw, dg: draw.getContext("2d", { willReadFrequently: true }), work, wg: work.getContext("2d", { willReadFrequently: true }), edgeCv, T, cache, lab, SW, SH,
      masks: [1, 2, 3, 4, 5].map(() => { const c = document.createElement("canvas"); c.width = SW; c.height = SH; return c; }) };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, SW = s.SW, SH = s.SH;
    const win = ioCubic(clamp(lt / 0.24)), wout = ioCubic(clamp((lt - (d - 0.24)) / 0.22));
    const on = win > 0 && wout < 1;
    [s.paper, s.draw, s.lab].forEach(e => e.style.display = on ? "block" : "none");
    if (!on) return;
    s.tb.setAttribute("seed", String(Math.floor(k.F / 3) % 7 + 1));
    // the visible band of paper: between the out-edge and the in-edge (diagonal, sweeping left to right)
    const ex = (w) => lerp(-500, 1580, w);
    const clip = `polygon(${ex(wout)}px 0, ${ex(win)}px 0, ${ex(win) - 420}px 1920px, ${ex(wout) - 420}px 1920px)`;
    [s.paper, s.draw, s.lab].forEach(e => e.style.clipPath = clip);
    const f = k.ft, ok = (m) => m && m.complete && m.naturalWidth > 0;
    let im = s.cache[f]; if (!ok(im)) for (let q = 1; q < 6 && !ok(im); q++) im = ok(s.cache[f - q]) ? s.cache[f - q] : s.cache[f + q];
    if (!ok(im)) return;
    // classify his pixels into crayon colours (skin, light tee, khaki, dark, cool)
    const w = s.wg; w.clearRect(0, 0, SW, SH); w.filter = "blur(3px)"; w.drawImage(im, 0, 0, SW, SH); w.filter = "none";
    const D = w.getImageData(0, 0, SW, SH).data;
    const ims = s.masks.map(c => c.getContext("2d").createImageData(SW, SH));
    for (let i = 0; i < D.length; i += 4) {
      if (D[i + 3] < 128) continue;
      const r = D[i], g = D[i + 1], b = D[i + 2], l = (r + g + b) / 3, sat = Math.max(r, g, b) - Math.min(r, g, b);
      let c;
      if (l < 46) c = 3;                        // dark: glasses, chair
      else if (l > 170 && sat < 40) c = 1;      // light: tee, mug
      else if (g / r < 0.67 && b / r > 0.3 && l < 190) c = 0;   // skin is redder than the khaki
      else c = 2;
      ims[c].data[i + 3] = 255;
    }
    s.masks.forEach((c, i) => c.getContext("2d").putImageData(ims[i], 0, 0));
    // draw-on progress: the outline races around first, then fills scribble in
    const fill = clamp((lt - 0.18) / 0.36);
    const dg = s.dg; dg.setTransform(1, 0, 0, 1, 0, 0); dg.globalCompositeOperation = "source-over"; dg.clearRect(0, 0, SW, SH);
    const order = [3, 0, 1, 2];        // dark, skin, light, khaki
    order.forEach((ci, j) => {
      const p = clamp(fill * 4 - j * 0.8); if (p <= 0) return;
      const tmp = s.work, tg = s.wg; tg.clearRect(0, 0, SW, SH);
      tg.globalCompositeOperation = "source-over"; tg.drawImage(s.masks[ci], 0, 0);
      tg.globalCompositeOperation = "source-in"; tg.drawImage(s.T[[1, 2, 3, 4][ci] === undefined ? 1 : [1, 2, 3, 4][ci]], 0, 0);
      // scribble sweeps in from the top of each region
      tg.globalCompositeOperation = "destination-in"; const gr = tg.createLinearGradient(0, 300, 0, 900);
      gr.addColorStop(0, "#000"); gr.addColorStop(clamp(p), "#000"); gr.addColorStop(Math.min(1, clamp(p) + 0.05), "rgba(0,0,0,0)"); tg.fillStyle = gr; tg.fillRect(0, 0, SW, SH);
      tg.globalCompositeOperation = "source-over";
      dg.drawImage(tmp, 0, 0);
    });
    // outline: silhouette edge (alpha dilate minus alpha), in dark brown wax
    const ol = clamp((lt - 0.08) / 0.2);
    const tg = s.wg; tg.clearRect(0, 0, SW, SH); tg.globalCompositeOperation = "source-over";
    for (let a = 0; a < 8; a++) tg.drawImage(im, Math.cos(a * 0.785) * 3, Math.sin(a * 0.785) * 3, SW, SH);
    tg.globalCompositeOperation = "destination-out"; tg.drawImage(im, 0, 0, SW, SH);
    tg.globalCompositeOperation = "source-in"; tg.fillStyle = "#4A2E1C"; tg.fillRect(0, 0, SW, SH);
    // reveal the outline top-down quickly (the child draws the head first)
    tg.globalCompositeOperation = "destination-in"; const og = tg.createLinearGradient(0, 300, 0, 900);
    og.addColorStop(0, "#000"); og.addColorStop(ol, "#000"); og.addColorStop(Math.min(1, ol + 0.03), "rgba(0,0,0,0)"); tg.fillStyle = og; tg.fillRect(0, 0, SW, SH);
    tg.globalCompositeOperation = "source-over";
    dg.drawImage(s.work, 0, 0);
    // crayon floor line + sunglasses re-stated as two dark scribbled lenses (kids always draw them)
    dg.strokeStyle = "#5C7A3E"; dg.lineWidth = 6; dg.lineCap = "round"; dg.globalAlpha = clamp((lt - 0.4) / 0.12);
    dg.beginPath(); for (let x = 0; x <= SW; x += 12) dg.lineTo(x, 815 + Math.sin(x * 0.05) * 4 - x * 0.06); dg.stroke();
    dg.globalAlpha = 1;
    // the things every kid draws: big black sunglasses, a smile, and a sun in the corner
    const [hx, ht, hw, hc] = k.head; const fa = clamp((lt - 0.4) / 0.14);
    if (fa > 0) { const X = hx / 2, Y = (ht + (hc - ht) * 0.47) / 2, R = hw / 2;
      dg.globalAlpha = fa; dg.fillStyle = "#1E1712"; dg.strokeStyle = "#1E1712"; dg.lineWidth = 3;
      dg.beginPath(); dg.ellipse(X - R * 0.38, Y, R * 0.34, R * 0.24, 0.1, 0, 7); dg.fill();
      dg.beginPath(); dg.ellipse(X + R * 0.42, Y - 1, R * 0.34, R * 0.24, -0.05, 0, 7); dg.fill();
      dg.beginPath(); dg.moveTo(X - R * 0.05, Y - 2); dg.lineTo(X + R * 0.1, Y - 3); dg.stroke();
      dg.strokeStyle = "#8E2F1C"; dg.lineWidth = 3.5; dg.beginPath(); dg.arc(X + 2, Y + R * 0.42, R * 0.4, 0.35, Math.PI - 0.35); dg.stroke();
      dg.globalAlpha = 1; }
    const sa = clamp((lt - 0.3) / 0.2);
    if (sa > 0) { const X = 440, Y = 235; dg.strokeStyle = "#E3A63A"; dg.lineWidth = 5; dg.lineCap = "round";
      dg.beginPath(); for (let a = 0; a <= sa * 6.6; a += 0.2) dg.lineTo(X + Math.cos(a - 2) * (34 + Math.sin(a * 3) * 2), Y + Math.sin(a - 2) * 34); dg.stroke();
      for (let i = 0; i < 10; i++) { const q = clamp(sa * 2 - 1 - i * 0.05); if (q <= 0) continue; const a = i / 10 * 6.28 + 0.3 + lt * 0.8;
        dg.beginPath(); dg.moveTo(X + Math.cos(a) * 46, Y + Math.sin(a) * 46); dg.lineTo(X + Math.cos(a) * (46 + 22 * q), Y + Math.sin(a) * (46 + 22 * q)); dg.stroke(); } }
    // label
    const la = clamp((lt - 0.46) / 0.18);
    s.lab.style.opacity = la.toFixed(3);
    s.lab.style.webkitMaskImage = s.lab.style.maskImage = `linear-gradient(90deg, #000 ${(la * 100).toFixed(1)}%, transparent ${(la * 100 + 8).toFixed(1)}%)`;
    // a soft paper shadow on the leading edges of the sheet
    const eg = s.edgeCv.getContext("2d"); eg.clearRect(0, 0, 1080, 1920);
    const shade = (x0, dir) => { eg.save(); eg.beginPath(); eg.moveTo(x0, 0); eg.lineTo(x0 - 420, 1920); eg.lineWidth = 26; eg.strokeStyle = "rgba(20,10,4,.35)"; eg.filter = "blur(14px)"; eg.translate(dir * 12, 0); eg.stroke(); eg.restore(); };
    if (win < 1) shade(ex(win), 1);
    if (wout > 0) shade(ex(wout), -1);
  },
});
