// Metronome: a walnut-and-brass pyramid metronome sets down on the piano top among the books, its pendulum swinging
// to 96 BPM with a sliding brass weight, a soft shadow swinging on the wall, the tempo reading clicking beside it.
FX.def("cs_metronome", {
  name: "Metronome", cat: "decor",
  desc: "A walnut pyramid metronome sets down on the piano top among the books and starts ticking, its brass-weighted pendulum swinging with a soft shadow on the wall while a small tempo card reads 96 BPM, each beat pulsing in time.",
  use: "Rhythm, routine, timing, discipline or 'keep the tempo' beats; music and practice content.",
  needs: ["cut"],
  params: { bpm: 96, mark: "Andante" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.08, -17, -0.6], ["tick", 0.2, -15, -0.6], ["tick", 0.825, -16, -0.6], ["pv-whoosh", 1.0, -22, -0.6]],
  setup(L) {
    const P = this.params;
    const m = el("div", "abs", L.IB);   // behind him (sits on the piano)
    m.style.cssText = "left:150px;top:358px;width:180px;height:300px;transform-origin:50% 100%;";
    m.innerHTML = `<svg width="180" height="300" viewBox="0 0 180 300" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <linearGradient id="csMtWood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2a1a0f"/><stop offset=".45" stop-color="#5a3a22"/><stop offset=".8" stop-color="#8a5c36"/><stop offset="1" stop-color="#b9875a"/></linearGradient>
        <linearGradient id="csMtFace" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cdb892"/><stop offset=".5" stop-color="#e9dcc4"/><stop offset="1" stop-color="#fbf3e6"/></linearGradient>
        <linearGradient id="csMtBrass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a5630"/><stop offset=".5" stop-color="#E3C08A"/><stop offset=".7" stop-color="#FFF0D2"/><stop offset="1" stop-color="#A97B42"/></linearGradient>
        <filter id="csMtSh" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="csMtSh2" x="-100%" y="-50%" width="300%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
        <linearGradient id="csMtGrain" x1="0" y1="0" x2="1" y2=".15" spreadMethod="repeat"><stop offset="0" stop-color="#2a1a0f" stop-opacity="0"/><stop offset=".08" stop-color="#2a1a0f" stop-opacity=".7"/><stop offset=".12" stop-color="#2a1a0f" stop-opacity="0"/><stop offset=".5" stop-color="#2a1a0f" stop-opacity="0"/><stop offset=".55" stop-color="#2a1a0f" stop-opacity=".5"/><stop offset=".6" stop-color="#2a1a0f" stop-opacity="0"/></linearGradient>
      </defs>
      <ellipse cx="86" cy="296" rx="100" ry="10" fill="rgba(18,10,4,.6)" filter="url(#csMtSh)"/>
      <g class="wsh" opacity=".28" filter="url(#csMtSh2)"><line x1="40" y1="262" x2="40" y2="40" stroke="#120a04" stroke-width="9"/><path d="M28 140 h24 l-3 22 h-18 z" fill="#120a04"/></g>
      <path d="M48 30 L62 30 L18 292 L2 286 Z" fill="#24160c"/>
      <path d="M62 30 L118 30 L162 292 L18 292 Z" fill="url(#csMtWood)"/>
      <path d="M62 30 L118 30 L162 292 L18 292 Z" fill="url(#csMtGrain)" opacity=".5"/>
      <path d="M48 30 L118 30 L121 40 L46 40 Z" fill="#3a2414"/>
      <path d="M70 50 L110 50 L136 250 L44 250 Z" fill="#7a5630"/>
      <path d="M72 53 L108 53 L132 247 L48 247 Z" fill="url(#csMtFace)"/>
      <g fill="#6b4c2c">${Array.from({ length: 11 }, (_, i) => `<rect x="${84 + (i % 2 ? 8 : 0)}" y="${70 + i * 16}" width="${i % 2 ? 4 : 12}" height="1.6"/>`).join("")}</g>
      <text x="104" y="139" font-family="Mono" font-size="9" fill="#6b4c2c">96</text>
      <path d="M2 286 L18 292 L162 292 L162 284 L18 284 Z" fill="#1e130b"/>
      <path d="M118 30 L162 292 L155 292 L113 34 Z" fill="rgba(255,226,180,.55)"/>
      <g class="ghost" opacity="0"><line x1="90" y1="262" x2="90" y2="34" stroke="#cfc7bb" stroke-width="3"/></g>
      <g class="ghost2" opacity="0"><line x1="90" y1="262" x2="90" y2="34" stroke="#cfc7bb" stroke-width="3"/></g>
      <g class="pend"><line x1="90" y1="262" x2="90" y2="34" stroke="#a9a196" stroke-width="4" stroke-linecap="round"/><line x1="91.2" y1="258" x2="91.2" y2="38" stroke="#fffaf0" stroke-width="1.2"/>
        <g class="wt"><path d="M76 0 L104 0 L100 26 L80 26 Z" fill="url(#csMtBrass)"/><path d="M98 1 L103 1 L99 25 L96 25 Z" fill="rgba(255,250,235,.8)"/><rect x="76" y="11" width="28" height="3" fill="#E4572E"/></g></g>
      <circle cx="90" cy="262" r="7" fill="url(#csMtBrass)"/>
      <rect x="44" y="262" width="92" height="16" rx="2" fill="#24170e"/><text x="90" y="274" text-anchor="middle" font-family="Serif" font-style="italic" font-size="13" fill="#E3C08A">Maelzel</text>
    </svg>`;
    const card = el("div", "abs", L.IB);
    card.style.cssText = "left:66px;top:752px;width:230px;padding:16px 20px 18px;border-radius:6px;background:#F4EBDD;color:#33261B;box-shadow:0 18px 34px rgba(24,12,4,.5),0 4px 8px rgba(24,12,4,.3);transform-origin:50% 0;";
    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;font:500 20px var(--mono);letter-spacing:.2em"><span>TEMPO</span><span class="bt" style="width:12px;height:12px;border-radius:50%;background:#E4572E"></span></div>
      <div style="display:flex;align-items:baseline;gap:10px;margin-top:6px"><span class="n" style="font:400 84px var(--serif);line-height:1">0</span><span style="font:700 20px var(--mono);letter-spacing:.18em">BPM</span></div>
      <div style="font:italic 400 30px var(--serif);color:#8C6A48;margin-top:2px">${P.mark}</div>`;
    return { gh: m.querySelector(".ghost"), gh2: m.querySelector(".ghost2"), m, pend: m.querySelector(".pend"), wt: m.querySelector(".wt"), wsh: m.querySelector(".wsh"), card, n: card.querySelector(".n"), bt: card.querySelector(".bt") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, bpm = +this.params.bpm;
    L.cut(true);
    const drop = clamp(lt / 0.1), land = spring(lt - 0.1, 0.45, 26);
    const out = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    vis(s.m, lt >= 0 && out < 1); vis(s.card, lt >= 0.14 && out < 1);
    const y = lt < 0.1 ? -160 * (1 - drop * drop) : 0;
    const sq = lt < 0.1 ? 1 : 1 - 0.05 * Math.sin(Math.PI * clamp((lt - 0.1) / 0.12));
    s.m.style.transform = `translateY(${(y - out * 30).toFixed(1)}px) scale(${(1.18 * (2 - sq)).toFixed(4)},${(1.18 * sq).toFixed(4)})`;
    s.m.style.opacity = (clamp(lt / 0.05) * (1 - out)).toFixed(3);
    // pendulum: starts at rest after landing, swings at bpm (one beat per side), slight overshoot on release
    const st = lt - 0.2, beat = 60 / bpm;
    const amp = 26 * clamp(st / 0.12 + 0.6) * (st > 0 ? 1 : 0);
    const ang = st > 0 ? amp * Math.sin(Math.PI * st / beat - Math.PI / 2 + Math.PI / 2) : (lt > 0.1 ? -20 * oCubic(clamp((lt - 0.1) / 0.1)) : 0);
    const AMP = 30, a = st > 0 ? -AMP * Math.cos(Math.PI * st / beat) : (lt > 0.1 ? -AMP * oCubic(clamp((lt - 0.1) / 0.1)) : 0);
    const vel = st > 0 ? Math.abs(Math.sin(Math.PI * st / beat)) : 0, dir = st > 0 ? Math.sign(Math.sin(Math.PI * st / beat)) : 0;
    [[s.gh, 5], [s.gh2, 10]].forEach(([e, lag]) => { e.setAttribute("opacity", (0.28 * vel * (lag === 5 ? 1 : 0.6)).toFixed(3)); e.setAttribute("transform", `rotate(${(a - dir * lag * vel).toFixed(2)} 90 262)`); });
    s.pend.setAttribute("transform", `rotate(${a.toFixed(2)} 90 262)`);
    s.wt.setAttribute("transform", `translate(0 ${(118).toFixed(0)})`);
    s.wsh.setAttribute("transform", `translate(-30 4) rotate(${(a * 1.25).toFixed(2)} 40 262)`);
    const ci = spring(lt - 0.14, 0.7, 16);
    s.card.style.opacity = (clamp((lt - 0.14) / 0.06) * (1 - out)).toFixed(3);
    s.card.style.transform = `translateY(${((1 - Math.min(ci, 1.05)) * 30).toFixed(1)}px) rotate(${(-2 + (1 - Math.min(ci, 1)) * 5).toFixed(2)}deg)`;
    txt(s.n, String(Math.round(bpm * oCubic(clamp((lt - 0.16) / 0.3)))));
    const ph = st > 0 ? (st / beat) % 1 : 1;
    const pulse = st > 0 ? Math.exp(-ph * 7) : 0;
    s.bt.style.opacity = (0.45 + 0.55 * pulse).toFixed(3); s.bt.style.transform = `scale(${(1 + 0.45 * pulse).toFixed(3)})`;
    s.n.style.transform = `scale(${(1 + 0.05 * pulse).toFixed(3)})`; s.n.style.display = "inline-block"; s.n.style.transformOrigin = "0 80%";
    s.bt.style.boxShadow = `0 0 ${(st > 0 ? 14 * Math.exp(-ph * 6) : 0).toFixed(1)}px #E4572E`;
  },
});
