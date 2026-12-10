// Waveform Print: the camera eases into the big frame left of him; its art turns into a fresh museum print of his
// voice: a mirrored waveform that draws itself bar by bar with an amber playhead while he speaks, then the camera
// eases back and the original art returns.
FX.def("ls_waveform-print", {
  name: "Waveform Print", cat: "data",
  desc: "The camera eases into the big gallery frame beside him and its art becomes a museum print of his voice: a fine mirrored waveform inks itself bar by bar behind the glass, an amber playhead riding the edge.",
  use: "Podcasts, voice notes, quotes worth framing, music talk, or any line you want to present as 'this one is a keeper'.",
  needs: [],
  params: { title: "his voice", no: "Nº 05", caption: "VOICE STUDY · 0:04" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, -0.3], ["pv-glass", 0.16, -21, -0.4], ["pv-typing", 0.26, -26, -0.3], ["pv-tick2", 0.84, -22, -0.3], ["pv-reverse", 0.92, -21, -0.2]],
  setup(L) {
    const P = this.params;
    // frame C inner mat (world px): TL (266,408) TR (461,418) BL (267,683); the wall sits slightly skewed
    const box = el("div", "abs", L.IB);
    const wdt = 195, hgt = 275, sk = Math.atan2(10, 195) * 180 / Math.PI;
    box.style.cssText = `left:266px;top:408px;width:${wdt}px;height:${hgt}px;transform-origin:0 0;transform:skewY(${sk.toFixed(3)}deg);overflow:hidden;filter:blur(.35px);`;
    const N = 46, bw = 1.9, gap = 1.25, x0 = (wdt - 2 * 26) / 2 + 26 - (N * (bw + gap) - gap) / 2, cy = 128;
    const r = rng(4242), amps = [];
    for (let i = 0; i < N; i++) { const u = i / (N - 1);
      const env = 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * u), 0.6) * (0.55 + 0.45 * Math.sin(u * 19 + 1.3) ** 2);
      amps.push(clamp(env * (0.45 + 0.55 * r()), 0.06, 1)); }
    let bars = "";
    for (let i = 0; i < N; i++) bars += `<rect x="${(x0 + i * (bw + gap)).toFixed(2)}" y="0" width="${bw}" height="1" rx=".9" fill="#1E1610"/>`;
    box.innerHTML = `
      <div style="position:absolute;inset:0;background:radial-gradient(120% 90% at 0% 100%, #F7EBD5 0%, #EDE2CC 45%, #DCCDB2 100%)"></div>
      <div style="position:absolute;left:26px;right:26px;top:30px;bottom:62px;background:linear-gradient(180deg,#FBF5EA,#F3EADA);
        box-shadow:inset 1px 1px 0 rgba(120,90,60,.35), inset -1px -1px 0 rgba(255,255,255,.7), 0 0 0 1.5px rgba(255,250,240,.9)"></div>
      <div style="position:absolute;left:38px;top:42px;font:500 8.5px var(--mono);letter-spacing:.24em;color:rgba(30,22,16,.6)">${P.no}</div>
      <div style="position:absolute;right:38px;top:42px;width:4px;height:4px;border-radius:50%;background:#1E1610;opacity:.5"></div>
      <div class="ti" style="position:absolute;left:0;right:0;top:56px;text-align:center;font:italic 400 21px var(--serif);color:#1E1610;letter-spacing:-.01em">${P.title}</div>
      <svg class="wv" width="${wdt}" height="${hgt}" style="position:absolute;left:0;top:0">
        <line x1="${(x0 - 4).toFixed(1)}" x2="${(wdt - x0 + 4).toFixed(1)}" y1="${cy}" y2="${cy}" stroke="rgba(30,22,16,.25)" stroke-width=".6"/>
        <g class="bars">${bars}</g>
        <circle class="ph" r="2.6" cy="${cy}" fill="#FF9A3C"/>
      </svg>
      <div style="position:absolute;left:38px;right:38px;top:186px;display:flex;justify-content:space-between;font:500 6.5px var(--mono);letter-spacing:.2em;color:rgba(30,22,16,.5)"><span>0:00</span><span class="tc">0:00</span></div>
      <div style="position:absolute;left:0;right:0;bottom:24px;text-align:center;font:500 7.5px var(--mono);letter-spacing:.26em;color:rgba(30,22,16,.55)">${P.caption}</div>
      <div class="gl" style="position:absolute;top:-60px;bottom:-60px;width:90px;background:linear-gradient(90deg,rgba(255,250,240,0),rgba(255,250,240,.35),rgba(255,250,240,0));transform:skewX(-20deg)"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(160deg,rgba(255,255,255,.08) 0%,rgba(255,255,255,0) 40%,rgba(20,10,3,.12) 100%)"></div>`;
    return { box, bars: [...box.querySelectorAll(".bars rect")], ph: box.querySelector(".ph"), gl: box.querySelector(".gl"), tc: box.querySelector(".tc"),
      ti: box.querySelector(".ti"), amps, N, x0, bw, gap, cy };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // camera: ease into frame C, drift, ease back out by t1
    const cin = oExpo(clamp(lt / 0.34)), cout = ioCubic(clamp((lt - (d - 0.32)) / 0.32));
    const z = cin * (1 - cout);
    L.cam({ s: 1 + 0.5 * z + 0.02 * z * clamp(lt / d), ox: 363, oy: 546, x: 150 * z, y: 120 * z });
    // print in: fade + glint; out at the end
    const pin = oCubic(clamp((lt - 0.08) / 0.16)), pout = ioCubic(clamp((lt - (d - 0.22)) / 0.16));
    fx(s.box, pin * (1 - pout));
    const gp = clamp((lt - 0.1) / 0.4);
    s.gl.style.left = lerp(-120, 240, ioCubic(gp)).toFixed(1) + "px";
    s.gl.style.opacity = Math.sin(Math.PI * gp).toFixed(3);
    // waveform inks bar by bar
    const wp = clamp((lt - 0.24) / 0.6);
    const head = wp * s.N;
    s.bars.forEach((b, i) => {
      const q = clamp(head - i);
      const g = q <= 0 ? 0 : spring(q * 0.12, 0.55, 22);
      const h = Math.max(0.5, s.amps[i] * 46 * g);
      b.setAttribute("y", (s.cy - h).toFixed(2)); b.setAttribute("height", (2 * h).toFixed(2));
      b.style.opacity = q > 0 ? 1 : 0;
    });
    const phx = s.x0 + Math.min(head, s.N - 0.4) * (s.bw + s.gap);
    s.ph.setAttribute("cx", phx.toFixed(2));
    s.ph.style.opacity = (wp > 0 ? 1 : 0) * (1 - clamp((wp - 0.98) / 0.02) * 0.0);
    txt(s.tc, `0:0${Math.min(4, Math.floor(wp * 4.7))}`);
  },
});
