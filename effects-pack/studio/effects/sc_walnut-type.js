// Walnut Type: a big word set in letters cut from walnut veneer (procedural grain, dark cut edge, warm edge highlight) is
// mounted on the backdrop BEHIND him; letters rise in one by one, a soft light sweeps the grain, then they drop away.
FX.def("sc_walnut-type", {
  name: "Walnut Type", cat: "text",
  desc: "A big word appears behind him in letters cut from walnut veneer that matches the chair, each letter rising onto the backdrop with visible grain, a dark cut edge and a warm highlight, while a soft light glides across the wood.",
  use: "Titles about craft, design, furniture, handmade work or slow living; any single word that should feel tactile and expensive.",
  needs: ["cut"],
  params: { word: "Craft", caption: "Black walnut veneer" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.02, -16, -0.3], ["pv-tick", 0.08, -22, -0.3], ["pv-tick2", 0.14, -22, -0.1], ["pv-tick", 0.2, -22, 0.1], ["pv-tick2", 0.26, -22, 0.3], ["pv-shimmer", 0.42, -23, 0], ["paper", 0.6, -24, 0], ["pv-reverse", 0.95, -20, 0]],
  setup(L) {
    const P = this.params;
    // ---- procedural walnut grain (horizontal figure, cathedral arcs, pores)
    const c = document.createElement("canvas"); c.width = 1100; c.height = 420;
    const g = c.getContext("2d"), r = rng(4417);
    const bg = g.createLinearGradient(0, 0, 0, 420);
    bg.addColorStop(0, "#7A4A2C"); bg.addColorStop(0.45, "#8E5A36"); bg.addColorStop(0.7, "#6C3F24"); bg.addColorStop(1, "#80502F");
    g.fillStyle = bg; g.fillRect(0, 0, 1100, 420);
    for (let i = 0; i < 220; i++) {
      const y0 = r() * 460 - 20, a1 = 4 + r() * 14, f1 = 0.002 + r() * 0.006, p1 = r() * 6, a2 = r() * 4, f2 = 0.02 + r() * 0.03;
      const dark = r() < 0.62;
      g.strokeStyle = dark ? `rgba(48,26,14,${(0.08 + r() * 0.3).toFixed(3)})` : `rgba(196,140,96,${(0.05 + r() * 0.16).toFixed(3)})`;
      g.lineWidth = 0.5 + r() * (dark ? 3.2 : 2);
      g.beginPath();
      for (let x = -10; x <= 1110; x += 8) { const y = y0 + a1 * Math.sin(x * f1 + p1) + a2 * Math.sin(x * f2 + p1 * 2); x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
    }
    // cathedral figure (nested arcs)
    for (const [cx, cy] of [[260, 300], [760, 140]]) for (let j = 0; j < 9; j++) {
      g.strokeStyle = `rgba(44,24,12,${(0.12 + 0.03 * j).toFixed(3)})`; g.lineWidth = 1 + (j % 3);
      g.beginPath(); g.ellipse(cx, cy + j * 9, 70 + j * 26, 30 + j * 10, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    }
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(36,18,8,${(0.15 + r() * 0.3).toFixed(3)})`; g.fillRect(r() * 1100, r() * 420, 2 + r() * 7, 1); }
    const url = c.toDataURL("image/jpeg", 0.92); L.need(url);
    // ---- the word
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:66px;top:372px;width:960px;height:330px;filter:drop-shadow(14px 18px 16px rgba(38,56,70,.34)) drop-shadow(3px 4px 3px rgba(38,56,70,.22));";
    const row = el("div", "abs", wrap);
    row.style.cssText = "left:0;top:0;white-space:nowrap;font:400 318px/1 DMSerif;letter-spacing:-.01em;";
    let ox = 0;
    const letters = [...P.word].map((ch, i) => {
      const sp = el("span", "", row);
      sp.style.cssText = "position:relative;display:inline-block;transform-origin:50% 100%;";
      const lay = (st) => `<span style="position:absolute;left:0;top:0;${st}">${ch}</span>`;
      sp.innerHTML = lay("color:#3A2215;transform:translate(4px,5px)") + lay("color:#4A2C1A;transform:translate(2px,2.5px)")
        + `<span class="face" style="position:relative;color:transparent;background-image:url('${url}');background-size:1100px 420px;-webkit-background-clip:text;background-clip:text;">${ch}</span>`
        + lay("color:transparent;-webkit-text-stroke:1.4px rgba(255,214,170,.55);transform:translate(-.8px,-.8px);clip-path:inset(0 30% 40% 0)")
        + `<span class="sh" style="position:absolute;left:0;top:0;color:transparent;background-image:linear-gradient(105deg,rgba(255,236,210,0) 35%,rgba(255,236,210,.42) 50%,rgba(255,236,210,0) 65%);background-size:900px 100%;background-repeat:no-repeat;-webkit-background-clip:text;background-clip:text;">${ch}</span>`;
      return sp;
    });
    // caption under the word (ink, mono) with the one copper dot
    const cap = el("div", "abs", L.IB);
    cap.style.cssText = "left:76px;top:720px;display:flex;align-items:center;gap:14px;font:500 21px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(18,24,32,.82);white-space:nowrap;";
    cap.innerHTML = `<span class="dot"></span><span>${P.caption}</span>`;
    return { wrap, letters, cap, url, faces: letters.map(l => l.querySelector(".face")), shs: letters.map(l => l.querySelector(".sh")) };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true); L.need(s.url);
    // align the grain across letters (continuous sheet of veneer)
    let x = 0;
    s.letters.forEach((sp, i) => {
      const w = sp.offsetWidth;
      s.faces[i].style.backgroundPosition = `${(-x - 20).toFixed(0)}px -40px`;
      const sweep = lerp(-500, 1300, ioCubic(clamp((lt - 0.36) / 0.6)));
      s.shs[i].style.backgroundPosition = `${(sweep - x - 450).toFixed(1)}px 0`;
      x += w;
      const p = spring(lt - 0.02 - i * 0.06, 0.62, 15);
      const q = iCubic(clamp((lt - (d - 0.2) - i * 0.025) / 0.14));
      fx(sp, clamp(p * 2.2) * (1 - q), 0, `translateY(${((1 - p) * 120 + q * 60).toFixed(1)}px) rotate(${((1 - p) * (i % 2 ? 6 : -6)).toFixed(2)}deg)`);
    });
    const cp = oCubic(clamp((lt - 0.3) / 0.25)), cq = clamp((lt - (d - 0.22)) / 0.12);
    fx(s.cap, cp * (1 - cq), 0, `translateY(${((1 - cp) * 14).toFixed(1)}px)`);
  },
});
