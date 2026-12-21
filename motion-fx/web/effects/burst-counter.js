// Burst Counter: a glowing accent pill hangs in front of a giant outlined counter that spins up at speed,
// while bursts of speed lines blow outward on the beat; the counter locks with one last burst.
FX.def("burst-counter", {
  name: "Burst Counter", cat: "data",
  desc: "A glowing accent pill tilts into frame in front of a giant outlined number that spins up odometer-style with vertical motion blur, while bursts of white speed lines blow out radially on the beat and the pill kicks on each one; the number locks on its final value with a last big burst.",
  use: "Sign-ups, sales, views, people registered: a big growing number with energy ('408 registered').",
  needs: [],
  params: { label: "register", to: 408, accent: "1E9BFF" },
  pre: 0.04, post: 0.12, dur: 3.6,
  sfx: [["mfx-pop", 0.0, -14, 0], ["mfx-burst", 0.05, -14, 0], ["mfx-roll", 0.12, -15, -0.15], ["mfx-burst", 0.62, -17, 0.2],
        ["mfx-roll", 0.8, -16, 0.15], ["mfx-burst", 1.18, -16, -0.2], ["mfx-lock", 1.52, -11, 0], ["mfx-burst", 1.52, -12, 0], ["mfx-sub-kick", 1.52, -15, 0],
        ["mfx-swish", 3.3, -20, 0]],
  setup(L) {
    const A = "#" + this.params.accent;
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const halo = el("div", "abs", root);
    halo.style.cssText = `width:900px;height:700px;border-radius:50%;background:radial-gradient(closest-side, ${rgba(A, .35)}, transparent);mix-blend-mode:screen`;
    const num = el("div", "abs", root);
    num.style.cssText = "width:1080px;left:0;height:400px;overflow:hidden;display:flex;justify-content:center";
    const digits = String(Math.round(this.params.to)).length;
    const cols = [...Array(digits)].map(() => {
      const c = el("div", "", num); c.style.cssText = "position:relative;width:200px;height:400px";
      const strip = el("div", "abs", c); strip.style.cssText = "left:0;top:0;width:200px";
      strip.innerHTML = [...Array(12)].map((_, i) => `<div style="height:400px;line-height:400px;text-align:center;font-family:var(--grot);font-weight:500;font-size:400px;color:transparent;-webkit-text-stroke:5px ${rgba(lighten(A, .25), .75)}">${i % 10}</div>`).join("");
      return { c, strip };
    });
    const svg = MK.svg(root);
    const r = rng(31), lines = [];
    for (let b = 0; b < 4; b++) for (let i = 0; i < 16; i++) {
      const ln = document.createElementNS("http://www.w3.org/2000/svg", "line");
      ln.setAttribute("stroke", "#FFFFFF"); ln.setAttribute("stroke-linecap", "round");
      svg.appendChild(ln);
      lines.push({ ln, b, a: (i / 16) * Math.PI * 2 + (r() - .5) * 0.35, r0: 190 + r() * 60, len: 90 + r() * 170, w: 4 + r() * 5, sp: 0.8 + r() * 0.5 });
    }
    const pill = el("div", "abs mg-pill", root);
    pill.style.cssText += `;height:120px;padding:0 64px;font-family:var(--sans);font-weight:700;font-size:62px;letter-spacing:-.02em;color:#04121F;
      background:linear-gradient(180deg, ${lighten(A, .45)}, ${A} 70%);box-shadow:0 0 0 3px ${rgba(lighten(A, .7), .9)}, 0 0 40px ${rgba(A, .9)}, 0 0 110px ${rgba(A, .55)}, inset 0 2px 0 rgba(255,255,255,.7)`;
    pill.textContent = this.params.label;
    return { root, halo, num, cols, lines, pill, A };
  },
  frame(k, L, s) {
    const C = (k.head[1] + k.head[3]) / 2 - 70, cy = C - 120, py = C + 210, out = k.out(0.3, iCubic), p = this.params;   // number above, pill below
    const BEATS = [0.05, 0.62, 1.18, 1.52];
    // counter value: eased spin from 0 to `to`, locking at 1.52 s
    const u = seg(k.lt, 0.1, 1.52), val = p.to * (1 - Math.pow(1 - u, 2.4));
    const vel = p.to * 2.4 * Math.pow(1 - u, 1.4) / 1.42;          // units per second
    const str = String(Math.round(p.to));
    s.num.style.top = `${cy - 200}px`;
    s.cols.forEach((c, i) => {
      const place = Math.pow(10, str.length - 1 - i);
      // a real odometer: a column only turns while the column to its right rolls over from 9 to 0
      const whole = Math.floor(val / place + 1e-9), frac = (val - whole * place) / place;
      const carry = place === 1 ? frac : clamp((frac - 0.9) / 0.1);
      const colV = (whole % 10) + carry, stepV = place === 1 ? vel : (carry > 0 && carry < 1 ? vel * 10 / place : 0);
      const yy = -(colV) * 400;
      c.strip.style.transform = `translateY(${yy.toFixed(1)}px)`;
      mblur(c.strip, 0, Math.min(stepV * 400 / 30 * 0.35, 46) + out * 10);
    });
    s.num.style.opacity = (oCubic(seg(k.lt, 0, 0.25)) * (1 - out)).toFixed(3);
    // bursts: each beat throws its set of lines outward
    s.lines.forEach((q) => {
      const tb = k.lt - BEATS[q.b], big = q.b === 3 ? 1.35 : 1;
      if (tb < 0 || tb > 0.5) { q.ln.style.display = "none"; return; }
      q.ln.style.display = "block";
      const e = oExpo(clamp(tb / 0.45)) * q.sp * big;
      const r0 = q.r0 + e * 260, r1 = r0 + q.len * (1 - 0.6 * tb / 0.5);
      const ca = Math.cos(q.a), sa = Math.sin(q.a);
      q.ln.setAttribute("x1", (540 + ca * r0 * 1.25).toFixed(1)); q.ln.setAttribute("y1", (cy + sa * r0).toFixed(1));
      q.ln.setAttribute("x2", (540 + ca * r1 * 1.25).toFixed(1)); q.ln.setAttribute("y2", (cy + sa * r1).toFixed(1));
      q.ln.setAttribute("stroke-width", (q.w * (1 - tb / 0.5)).toFixed(2));
      q.ln.setAttribute("stroke-opacity", (clamp(tb / 0.04) * (1 - Math.pow(tb / 0.5, 2)) * (1 - out)).toFixed(3));
    });
    // pill: springs in tilted, kicks on every beat
    let kick = 0; BEATS.forEach((b, i) => { const t = k.lt - b; if (t > 0) kick += Math.exp(-t * 14) * Math.sin(t * 40) * (i === 3 ? 0.09 : 0.05); });
    const o = spring(k.lt, 0.5, 15);
    s.pill.style.left = `${540 - s.pill.offsetWidth / 2}px`; s.pill.style.top = `${py - 60}px`;
    s.pill.style.transform = `rotate(${(-5 + 3 * Math.sin(k.lt * 3)).toFixed(2)}deg) scale(${(o * (1 + kick)).toFixed(4)})`;
    s.pill.style.opacity = (clamp(k.lt / 0.06) * (1 - out)).toFixed(3);
    s.pill.style.filter = out > 0.01 ? `blur(${(out * 10).toFixed(1)}px)` : "none";
    s.halo.style.left = "90px"; s.halo.style.top = `${cy - 330}px`;
    s.halo.style.opacity = ((0.6 + 0.4 * Math.max(0, kick * 10)) * oCubic(seg(k.lt, 0, 0.3)) * (1 - out)).toFixed(3);
  },
});
