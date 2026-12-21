// Swatch Orbit: a glossy colour disc blooms in the centre of a hairline orbit; three dark-glass hex-code pills swing
// in along the orbit one after another, each one landing with a pitched ping and pouring its colour into the disc;
// the palette's name sets underneath and the whole frame takes the palette's glow.
FX.def("swatch-orbit", {
  name: "Swatch Orbit", cat: "ui",
  desc: "A glossy colour disc blooms inside a hairline orbit and three dark-glass pills swing in along the orbit one after another, motion-blurred on the swing; as each lands with a rising ping its colour pours into the disc, the palette's name sets underneath and the frame warms to the palette.",
  use: "Colour talk, grading, brand palettes, 'the three colours I always use': any list of three that should feel designed.",
  needs: [],
  params: { colors: ["EB8858", "EDBF1E", "FFC000"], script: "Golden", name: "Hour" },
  pre: 0.04, post: 0.1, dur: 3.4,
  sfx: [["mfx-bloom", 0.0, -18, 0], ["mfx-swish", 0.12, -16, -0.5], ["mfx-ping-1", 0.42, -13, -0.35], ["mfx-swish", 0.24, -18, -0.2],
        ["mfx-ping-2", 0.54, -13, 0], ["mfx-swish", 0.36, -18, 0.2], ["mfx-ping-3", 0.66, -12, 0.35], ["mfx-glass", 0.86, -16, 0],
        ["mfx-shimmer", 1.0, -22, 0], ["mfx-whoosh", 3.0, -21, 0.3]],
  setup(L) {
    const cols = this.params.colors.map(c => "#" + String(c).replace("#", ""));
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const wash = el("div", "abs", root);
    wash.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen";
    const svg = MK.svg(root);
    const NS = "http://www.w3.org/2000/svg";
    const ring = document.createElementNS(NS, "circle"); ring.setAttribute("fill", "none"); ring.setAttribute("stroke", "#FFFFFF"); ring.setAttribute("stroke-width", "2");
    const ring2 = ring.cloneNode(); svg.appendChild(ring); svg.appendChild(ring2);
    const disc = el("div", "abs", root); disc.style.cssText = "border-radius:50%";
    const discs = cols.map(c => { const d = el("div", "abs", disc);
      d.style.cssText = `left:0;top:0;width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 34% 28%, ${lighten(c, .45)}, ${c} 48%, ${darken(c, .35)} 100%)`; return d; });
    const gloss = el("div", "abs", disc); gloss.style.cssText = "left:12%;top:7%;width:52%;height:34%;border-radius:50%;background:radial-gradient(closest-side, rgba(255,255,255,.55), transparent);filter:blur(4px)";
    const pills = cols.map((c, i) => {
      const arm = el("div", "abs", root); arm.style.cssText = "left:0;top:0;width:0;height:0";
      const halo = el("div", "abs", arm);
      halo.style.cssText = `left:-150px;width:300px;height:420px;border-radius:50%;background:radial-gradient(closest-side, ${rgba(c, .55)}, transparent);mix-blend-mode:screen`;
      const p = el("div", "abs mg-glass", arm);
      p.style.cssText += `;left:-56px;width:112px;height:300px;border-radius:56px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:14px`;
      p.innerHTML = `<div style="writing-mode:vertical-rl;transform:rotate(180deg);font-family:var(--grot);font-weight:600;font-size:40px;letter-spacing:.06em;color:#F4F5F7;margin-bottom:18px">${String(this.params.colors[i]).replace("#", "").toUpperCase()}</div>
        <div style="width:76px;height:76px;border-radius:50%;background:radial-gradient(circle at 35% 30%, ${lighten(c, .35)}, ${c} 55%, ${darken(c, .25)});box-shadow:inset 0 0 0 4px rgba(255,255,255,.85), 0 6px 18px rgba(0,0,0,.4)"></div>`;
      return { arm, p, halo, c };
    });
    const title = el("div", "abs", root);
    title.style.cssText = "left:0;width:1080px;text-align:center;color:#F4F5F7;line-height:1";
    title.innerHTML = `<span class="s" style="display:inline-block;font-family:var(--script);font-size:96px;margin-right:18px">${this.params.script}</span><span class="n" style="display:inline-block;font-family:var(--sans);font-weight:900;font-size:120px;letter-spacing:-.04em">${this.params.name}</span>`;
    return { root, wash, ring, ring2, disc, discs, pills, title, ts: title.querySelector(".s"), tn: title.querySelector(".n"), cols };
  },
  frame(k, L, s) {
    const t = k.lt, cx = 540, cy = (k.head[1] + k.head[3]) / 2 - 20, R = 330;
    const out = k.out(0.36, iCubic);
    // landing times of the three pills -> the disc takes each colour in turn
    const LAND = [0.42, 0.54, 0.66];
    let ci = 0; LAND.forEach((a, i) => { if (t >= a) ci = i; });
    s.discs.forEach((d, i) => { const on = i === 0 ? 1 : oCubic(seg(t, LAND[i], LAND[i] + 0.16)); d.style.opacity = (i <= ci ? on : 0).toFixed(3); });
    const cur = s.cols[ci];
    s.wash.style.background = `radial-gradient(55% 38% at 50% ${((cy / 1920) * 100).toFixed(1)}%, ${rgba(cur, .30)}, transparent)`;
    s.wash.style.opacity = (oCubic(seg(t, 0.1, 0.7)) * (1 - out)).toFixed(3);
    // disc blooms open, kicks on every landing, breathes while it holds
    const dr = 168 * Math.max(0, spring(t - 0.02, 0.55, 12)) * (1 - 0.25 * out);
    let kick = 0; LAND.forEach(a => { const u = t - a; if (u > 0) kick += Math.exp(-u * 10) * Math.sin(u * 30) * 0.06; });
    const r = dr * (1 + kick + 0.012 * Math.sin(t * 3));
    s.disc.style.cssText = `left:${(cx - r).toFixed(1)}px;top:${(cy - r).toFixed(1)}px;width:${(2 * r).toFixed(1)}px;height:${(2 * r).toFixed(1)}px;border-radius:50%;
      box-shadow:0 0 0 3px rgba(255,255,255,.16), 0 30px 90px rgba(0,0,0,.5), 0 0 ${(120 * oCubic(seg(t, 0.2, 0.8))).toFixed(0)}px ${rgba(cur, .55)};opacity:${(clamp(t / 0.06) * (1 - out)).toFixed(3)}`;
    // hairline orbits draw on, then retract
    const dw = oExpo(seg(t, 0, 0.55)) * (1 - out);
    [[s.ring, R, 0.42, -232], [s.ring2, R * 0.8, 0.2, -40]].forEach(([el_, rad, op, rot]) => {
      const c = 2 * Math.PI * rad;
      el_.setAttribute("cx", cx); el_.setAttribute("cy", cy); el_.setAttribute("r", rad.toFixed(1));
      el_.setAttribute("stroke-dasharray", `${(c * 0.66 * dw).toFixed(1)} ${c}`);
      el_.setAttribute("transform", `rotate(${(rot + t * 8).toFixed(2)} ${cx} ${cy})`);
      el_.setAttribute("stroke-opacity", (op * dw).toFixed(3));
    });
    // pills swing in along the orbit (from far left, overshoot, settle), then continue round and out
    const A = [-30, 0, 30];
    s.pills.forEach((q, i) => {
      const tt = t - 0.12 - i * 0.12;
      const sp = spring(tt, 0.62, 11), sp2 = spring(tt + 1 / 30, 0.62, 11);
      const ex = iCubic(seg(k.t, k.t1 - 0.36 + i * 0.04, k.t1 - 0.04 + i * 0.03));
      const ang = A[i] - (1 - sp) * 130 + ex * 95;
      const on = tt > -0.02 && ex < 0.999;
      q.arm.style.display = on ? "block" : "none"; if (!on) return;
      const v = Math.abs((sp2 - sp) * 130 * 30 / 30 + (ex > 0 ? 6 : 0)) * R * Math.PI / 180;
      q.arm.style.transform = `translate(${cx}px, ${cy}px) rotate(${ang.toFixed(2)}deg)`;
      q.p.style.top = `${(-R - 300 + 60).toFixed(1)}px`; q.halo.style.top = `${(-R - 300).toFixed(1)}px`;
      mblur(q.p, Math.min(v * 0.35, 40), 0);
      q.p.style.opacity = (clamp(tt / 0.08) * (1 - ex)).toFixed(3);
      q.halo.style.opacity = ((i === ci ? 0.9 : 0.25) * oCubic(seg(tt, 0.3, 0.55)) * (1 - ex)).toFixed(3);
    });
    // the palette's name sets underneath
    s.title.style.top = `${(cy + R + 90).toFixed(1)}px`;
    const a = spring(t - 0.82, 0.6, 13), b = spring(t - 0.94, 0.6, 13);
    s.ts.style.transform = `translateY(${((1 - a) * 40).toFixed(1)}px) rotate(-6deg)`; s.ts.style.opacity = (clamp((t - 0.82) / 0.1) * (1 - out)).toFixed(3);
    s.tn.style.transform = `translateY(${((1 - b) * 60).toFixed(1)}px)`; s.tn.style.opacity = (clamp((t - 0.94) / 0.1) * (1 - out)).toFixed(3);
    s.tn.style.color = mixHex("#F4F5F7", lighten(cur, .25), 0.55); s.tn.style.filter = glow(cur, 0.35);
    mblur(s.title, 0, out * 14);
  },
});
