// Beam Lock: a crackling accent energy beam shoots from the corner of the frame to a word; on contact the word
// punches in and a sketchy hand-drawn ring scribbles itself around it.
FX.def("beam-lock", {
  name: "Beam Lock", cat: "decor",
  desc: "A crackling accent energy beam, white-hot at its core with jittering arcs around it, shoots in from the corner and strikes a word, which punches in on contact while a sketchy hand-drawn ring scribbles itself around it; the beam flickers out and leaves the circled word.",
  use: "The answer or the reveal ('just AI agents', 'the secret is...'): pointing at one word with energy.",
  needs: [],
  params: { small: "just", word: "AI agents.", accent: "F2122F", theme: "light" },
  pre: 0.02, post: 0.12, dur: 3.4,
  sfx: [["mfx-zap", 0.0, -12, -0.5], ["mfx-beam", 0.02, -17, -0.3], ["mfx-crackle", 0.05, -15, -0.2], ["mfx-sub-kick", 0.24, -12, 0.15],
        ["mfx-pop", 0.26, -16, 0.15], ["mfx-swish", 0.34, -19, 0.2], ["mfx-key", 0.46, -21, 0.25], ["mfx-swish", 3.12, -21, 0]],
  setup(L) {
    const A = "#" + this.params.accent, NS = "http://www.w3.org/2000/svg";
    const ink = this.params.theme === "light" ? "#0E0F12" : "#F4F5F7";
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const svg = MK.svg(root);
    svg.innerHTML = `<defs><filter id="bl-g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9"/></filter></defs>`;
    const mk = (stroke, w, op, f) => { const p = document.createElementNS(NS, "path"); p.setAttribute("fill", "none"); p.setAttribute("stroke", stroke);
      p.setAttribute("stroke-width", w); p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-linejoin", "round"); p.setAttribute("stroke-opacity", op);
      if (f) p.setAttribute("filter", f); svg.appendChild(p); return p; };
    const glowP = mk(A, 46, 0.85, "url(#bl-g)"), arcs = [mk(A, 7, 0.95), mk(lighten(A, .3), 4, 0.9), mk(A, 3.5, 0.8)], core = mk("#FFFFFF", 7, 1);
    const ring = mk(A, 6, 0.95);
    const box = el("div", "abs", root);
    box.style.cssText = `white-space:pre;text-align:left;color:${ink};line-height:.9`;
    box.innerHTML = `<div style="font-family:var(--sans);font-weight:600;font-size:40px;letter-spacing:-.01em;margin-left:6px">${this.params.small}</div><div class="w" style="font-family:var(--sans);font-weight:800;font-size:124px;letter-spacing:-.05em">${this.params.word}</div>`;
    return { root, glowP, arcs, core, ring, box, A, bw: null };
  },
  frame(k, L, s) {
    if (this.params.theme === "light") MK.light();
    const t = k.lt, F = k.F;
    if (!s.bw) { s.bw = s.box.offsetWidth; s.bh = s.box.offsetHeight; }
    const tx = 600, ty = this.params.y ?? (k.head[1] - 40);                         // target: centre of the word block
    const sx = 70, sy = ty - 420;                               // source: upper-left
    // beam: shoots out (0..0.24), holds crackling, flickers out (0.7..1.0)
    const reach = oExpo(seg(t, 0, 0.24)), fade = seg(t, 0.62, 0.95);
    const flick = (Math.floor(F / 2) % 3 === 0 && fade > 0) ? 0.25 : 1;
    const alive = (1 - fade) * flick * (t > 0 ? 1 : 0);
    const ex = tx - s.bw * 0.6, ey = ty - s.bh * 0.15;           // beam strikes the ring, just left of the word
    const hx = lerp(sx, ex, reach), hy = lerp(sy, ey, reach);
    const jag = (amp, n, seed) => { const r = rng(seed); let d = `M ${sx} ${sy}`;
      for (let i = 1; i <= n; i++) { const u = i / n; if (u > reach + 1e-6) break;
        const px = lerp(sx, ex, u), py = lerp(sy, ey, u), nx = -(ey - sy), ny = (ex - sx), nl = Math.hypot(nx, ny);
        const j = i === n ? 0 : (r() - 0.5) * 2 * amp * Math.sin(u * Math.PI);
        d += ` L ${(px + nx / nl * j).toFixed(1)} ${(py + ny / nl * j).toFixed(1)}`; }
      return d + ` L ${hx.toFixed(1)} ${hy.toFixed(1)}`; };
    const seed = Math.floor(F / 2) * 31;
    s.core.setAttribute("d", jag(6, 22, seed)); s.glowP.setAttribute("d", jag(8, 14, seed + 1));
    s.arcs.forEach((a, i) => a.setAttribute("d", jag(22 + i * 14, 18 + i * 4, seed + 7 + i * 13)));
    [s.core, s.glowP, ...s.arcs].forEach((p, i) => p.style.opacity = (alive * (i < 2 ? 1 : 0.85)).toFixed(3));
    // word punches in on contact
    const hit = spring(t - 0.22, 0.42, 17), out = iCubic(seg(k.t, k.t1 - 0.28, k.t1));
    s.box.style.left = `${tx - s.bw / 2}px`; s.box.style.top = `${ty - s.bh / 2}px`;
    s.box.style.transform = `scale(${Math.max(0, hit * (1 - 0.15 * out)).toFixed(4)})`;
    s.box.style.opacity = (clamp((t - 0.22) / 0.04) * (1 - out)).toFixed(3);
    mblur(s.box, 0, out * 12);
    // scribble ring: ~1.6 loose loops drawn on, boiling every 3 frames
    const draw = ioCubic(seg(t, 0.3, 0.75)), boil = Math.floor(F / 3);
    const r = rng(boil * 101 + 5), N = 120, loops = 1.65, rx = s.bw * 0.62, ry = s.bh * 0.78;
    let d = "";
    const m = Math.max(2, Math.round(N * draw));
    for (let i = 0; i < m; i++) { const u = i / N, a = -2.4 + u * loops * Math.PI * 2;
      const wob = 1 + 0.05 * Math.sin(u * 17 + boil) + 0.03 * (r() - 0.5) + 0.08 * u;
      d += `${i ? "L" : "M"} ${(tx + Math.cos(a) * rx * wob).toFixed(1)} ${(ty + Math.sin(a) * ry * wob * (1 + 0.06 * Math.sin(a * 2))).toFixed(1)} `; }
    s.ring.setAttribute("d", draw > 0.005 ? d : "");
    s.ring.style.opacity = (1 - out).toFixed(3);
  },
});
