// Versus: a hairline seam splits him in two (monochrome vs colour), stat cards slide in from both sides and a glass VS badge lands on the seam.
FX.def("versus", {
  name: "Versus", cat: "data",
  desc: "A glowing hairline splits the frame down their centre (one half drained to monochrome), stat cards glide in from each side with counters and bars racing, and a glass 'vs' badge lands on the seam before the winner lights up in ember.",
  use: "This-or-that comparisons, before/after claims and myth-vs-fact beats where two options need a clear winner.",
  needs: [],
  params: { left: "Loud", leftVal: 24, right: "Quiet", rightVal: 76, metric: "RE-WEAR RATE" },   // values are percentages (0..100); the higher one wins
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -15], ["pv-swipe", 0.06, -20, -0.4], ["pv-swipe", 0.1, -20, 0.4], ["pv-thump", 0.2, -12], ["pv-tick2", 0.4, -22], ["pv-tick2", 0.55, -22], ["pv-chime", 0.8, -16, 0.3]],
  setup(L) {
    const PP = this.params;
    const P = { left: String(PP.left), right: String(PP.right), metric: String(PP.metric),
      leftVal: clamp(+PP.leftVal || 0, 0, 100), rightVal: clamp(+PP.rightVal || 0, 0, 100) };
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const mono = el("div", "", L.IF);
    mono.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;filter:grayscale(1) contrast(1.12) brightness(.82);";
    const seam = el("canvas", "", L.IF); seam.width = W; seam.height = H;
    const card = (side, tag, name, sub) => {
      const c = el("div", "abs glass", L.OV);
      c.style.cssText += `;top:1190px;width:400px;height:330px;padding:30px 32px;background:rgba(12,12,14,.66);${side === "L" ? "left:96px;" : "left:566px;"}`;
      c.innerHTML = `<div style="display:flex;justify-content:space-between;font:500 21px var(--mono);letter-spacing:.2em;color:var(--muted)"><span>${tag}</span><span class="w" style="color:var(--ember);opacity:0">WINNER</span></div>
        <div class="serif nm" style="font-size:76px;line-height:1;margin-top:18px;color:var(--ivory);white-space:nowrap"><i>${esc(name)}</i></div>
        <div class="mt" style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--faint);margin-top:12px;white-space:nowrap">${esc(sub)}</div>
        <div style="display:flex;align-items:baseline;gap:6px;margin-top:20px"><span class="n" style="font:700 72px var(--sans);letter-spacing:-.02em;color:var(--ivory);font-variant-numeric:tabular-nums">0</span><span style="font:600 34px var(--sans);color:var(--muted)">%</span></div>
        <div style="position:absolute;left:32px;right:32px;bottom:30px;height:6px;border-radius:3px;background:rgba(242,237,227,.1);overflow:hidden"><div class="b" style="position:absolute;inset:0;transform-origin:0 50%;border-radius:3px;background:var(--ivory)"></div></div>`;
      return { c, n: c.querySelector(".n"), b: c.querySelector(".b"), w: c.querySelector(".w"), nm: c.querySelector(".nm"), mt: c.querySelector(".mt"), name };
    };
    const A = card("L", "A", P.left, P.metric), B = card("R", "B", P.right, P.metric);
    const badge = el("div", "abs", L.OV);
    badge.style.cssText = "left:-82px;top:-82px;width:164px;height:164px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(14,14,16,.72);border:1px solid rgba(242,237,227,.3);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:var(--shadow), inset 0 1px 0 rgba(255,255,255,.08);";
    badge.innerHTML = `<div style="position:absolute;inset:10px;border-radius:50%;border:1px solid var(--hair)"></div><span class="serif" style="font-size:96px;line-height:1;font-style:italic;color:var(--ivory);margin-top:-10px">vs</span>`;
    // long names / metric shrink to the card's 336 px text width (measured on the first frame, once the web fonts are
    // loaded; the default copy is untouched)
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d");
      [A, B].forEach(C => {
        g.font = 'italic 400 76px "Serif"'; const wn = g.measureText(C.name).width * 0.99;   // .serif tracks at -.01em
        if (wn > 336) C.nm.style.fontSize = (76 * 336 / wn).toFixed(1) + "px";
        g.font = '500 20px "Mono"'; const wm = g.measureText(P.metric).width + 3.2 * P.metric.length;
        if (wm > 336) C.mt.style.fontSize = (20 * 336 / wm).toFixed(1) + "px";
      });
    };
    return { fit, mono, seam: seam.getContext("2d"), A, B, badge, P };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt;
    const ex = k.out(0.2, iCubic);
    // seam geometry: a slight diagonal through his centre
    const cx = 534, top = [cx + 40, 0], bot = [cx - 40, H];
    const xAt = (y) => lerp(top[0], bot[0], y / H);
    const draw = oExpo(clamp(lt / 0.3));                        // seam runs top -> bottom
    const ret = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.2));     // and retracts bottom -> top... from the top
    const y0 = ret * H, y1 = draw * H;
    // monochrome half (same footage frame, clipped left of the seam)
    L.frameEl(s.mono);
    const on = y1 - y0 > 1;
    vis(s.mono, on);
    if (on) s.mono.style.clipPath = `polygon(0px ${y0.toFixed(1)}px, ${xAt(y0).toFixed(1)}px ${y0.toFixed(1)}px, ${xAt(y1).toFixed(1)}px ${y1.toFixed(1)}px, 0px ${y1.toFixed(1)}px)`;
    // seam line with a soft glow
    const g = s.seam; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (on) {
      g.lineCap = "round";
      g.strokeStyle = "rgba(242,237,227,.18)"; g.lineWidth = 14; g.filter = "blur(8px)";
      g.beginPath(); g.moveTo(xAt(y0), y0); g.lineTo(xAt(y1), y1); g.stroke();
      g.filter = "none"; g.strokeStyle = "rgba(242,237,227,.95)"; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(xAt(y0), y0); g.lineTo(xAt(y1), y1); g.stroke();
      // bright leading tip while drawing
      if (draw < 0.995) { g.fillStyle = "#F2EDE3"; g.shadowColor = "rgba(242,237,227,.9)"; g.shadowBlur = 24;
        g.beginPath(); g.arc(xAt(y1), y1, 5, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0; }
    }
    // right half warms a touch, camera leans in
    const ea = k.env(0.22, 0.2);
    L.video({ filter: `saturate(${(1 + 0.12 * ea).toFixed(3)}) contrast(${(1 + 0.04 * ea).toFixed(3)})` });
    L.cam({ s: 1 + 0.025 * ea });
    // cards glide in from the sides
    [[s.A, -1, 0.04], [s.B, 1, 0.08]].forEach(([C, d, dl]) => {
      const sp = spring(lt - dl, 0.72, 14);
      fx(C.c, Math.min(clamp(sp * 1.8), 1 - ex), (1 - clamp(sp * 1.4)) * 8 + ex * 8,
        `translateX(${(d * ((1 - sp) * 260 + ex * 200)).toFixed(1)}px)`);
    });
    // counters + bars race, the winner lights up
    const cp = ioCubic(clamp((lt - 0.26) / 0.5));
    const va = s.P.leftVal * cp, vb = s.P.rightVal * cp;
    txt(s.A.n, String(Math.round(va))); txt(s.B.n, String(Math.round(vb)));
    s.A.b.style.transform = `scaleX(${(va / 100).toFixed(4)})`; s.B.b.style.transform = `scaleX(${(vb / 100).toFixed(4)})`;
    const win = clamp((lt - 0.78) / 0.12);
    const [Wn, Ls, lsDl] = s.P.leftVal > s.P.rightVal ? [s.A, s.B, 0.08] : [s.B, s.A, 0.04];   // the higher value wins
    Wn.b.style.background = win > 0 ? "var(--ember)" : "var(--ivory)";
    Wn.w.style.opacity = win.toFixed(3);
    Wn.c.style.borderColor = win > 0 ? `rgba(255,90,31,${(0.55 * win).toFixed(3)})` : "";
    Ls.c.style.opacity = (Math.min(clamp(spring(lt - lsDl, 0.72, 14) * 1.8), 1 - ex) * (1 - 0.35 * win)).toFixed(3);
    // VS badge lands on the seam
    const bs = spring(lt - 0.18, 0.5, 16), by = 1010;
    fx(s.badge, Math.min(clamp(bs * 3), 1 - ex), 0,
      `translate(${xAt(by).toFixed(1)}px, ${by}px) rotate(${((1 - bs) * -30).toFixed(2)}deg) scale(${(Math.max(0, bs) * (1 - 0.4 * ex)).toFixed(4)})`);
  },
});
