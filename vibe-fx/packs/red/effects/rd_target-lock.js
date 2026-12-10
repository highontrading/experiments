// Target Lock: a fine ivory reticle hunts across the frame in three decisive hops, finds his face and locks:
// the brackets snap tight and turn champagne, a ring flashes out, and the shot pushes in on the lock.
FX.def("rd_target-lock", {
  name: "Target Lock", cat: "camera",
  desc: "A fine ivory reticle hunts across the frame in three quick hops with a live coordinate readout, finds his face and locks: the brackets snap tight in champagne, a ring flashes out and the camera pushes in.",
  use: "Calling someone out, 'you're next', focus and targeting lines, or any beat where the edit picks its subject.",
  needs: ["head"],
  params: { label: "Locked", subject: "Subject 01", conf: "0.98" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-whip", 0.0, -19, 0.3], ["pv-tick2", 0.2, -19, -0.3], ["pv-tick2", 0.38, -19, 0.2], ["pv-click", 0.6, -13], ["pv-glass", 0.62, -17], ["pv-reverse", 1.04, -24]],
  setup(L) {
    const P = this.params;
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const vig = el("div", "abs", L.OV);
    vig.style.cssText = "inset:0;";
    L.OV.insertBefore(vig, cv);
    const read = el("div", "abs", L.OV);
    read.style.cssText = "left:0;top:0;font:500 20px/1 var(--mono);letter-spacing:.16em;color:rgba(242,237,227,.75);white-space:nowrap;";
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:0;top:0;font:500 21px/1.75 var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--muted);white-space:nowrap;";
    tag.innerHTML = `<div style="color:var(--champagne);font-weight:700;letter-spacing:.26em">${P.label}</div><div style="color:var(--ivory)">${P.subject}</div><div>Conf ${P.conf}</div>`;
    return { cv, ctx: cv.getContext("2d"), vig, read, tag };
  },
  frame(k, L, s) {
    const lt = k.lt, c = s.ctx;
    c.clearRect(0, 0, 1080, 1920);
    const ex = k.out(0.18, iCubic);
    const hx = k.head[0] + 6, hy = (k.head[1] + k.head[3]) / 2 + 8;
    // hunt keyframes: [time, x, y, size]
    const K = [[0.0, 250, 1240, 460], [0.2, 800, 900, 360], [0.38, 330, 700, 300], [0.58, hx, hy, 300]];
    let x = K[0][1], y = K[0][2], S = K[0][3];
    for (let i = 1; i < K.length; i++) {
      const [t0] = K[i - 1], [t1, x1, y1, s1] = K[i];
      const u = clamp((lt - t0) / (t1 - t0));
      if (u <= 0) break;
      const e = oBack(oCubic(u), 1.1) ;
      x = lerp(K[i - 1][1], x1, e); y = lerp(K[i - 1][2], y1, e); S = lerp(K[i - 1][3], s1, e);
    }
    // lock: brackets snap tight on a spring
    const lockT = 0.6, lk = lt >= lockT ? spring(lt - lockT, 0.45, 26) : 0, locked = lt >= lockT;
    S = S - 52 * lk;
    S *= 1 + 0.14 * ex;
    const ent = k.inn(0.14, oCubic);
    const A = ent * (1 - ex);
    // focus vignette that follows the reticle
    const va = 0.55 * Math.min(k.inn(0.3), 1) * (1 - ex);
    s.vig.style.background = `radial-gradient(${(S * 1.6).toFixed(0)}px ${(S * 1.9).toFixed(0)}px at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(20,0,4,0) 40%, rgba(20,0,4,${va.toFixed(3)}) 100%)`;
    // ---- reticle
    const col = locked ? "#E6CF9F" : "#F2EDE3";
    c.save();
    c.globalAlpha = A; c.lineCap = "square";
    const h = S / 2, hh = S / 2 * 1.08, arm = Math.max(26, S * 0.16);
    c.strokeStyle = col; c.lineWidth = locked ? 4 : 3;
    c.shadowColor = "rgba(20,0,4,.5)"; c.shadowBlur = 8; c.shadowOffsetY = 2;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sy]) => {
      const cx = x + sx * h, cy = y + sy * hh;
      c.beginPath(); c.moveTo(cx, cy - sy * arm); c.lineTo(cx, cy); c.lineTo(cx - sx * arm, cy); c.stroke();
    });
    c.shadowColor = "transparent"; c.shadowBlur = 0;
    // centre ring with outside ticks (nothing crosses the face)
    const R = S * 0.36;
    c.lineWidth = 1.5; c.strokeStyle = "#F2EDE3"; c.globalAlpha = A * 0.7;
    c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke();
    c.globalAlpha = A * 0.9; c.lineWidth = 2;
    [0, 1, 2, 3].forEach(q => { const a = q * Math.PI / 2;
      c.beginPath(); c.moveTo(x + Math.cos(a) * (R + 4), y + Math.sin(a) * (R + 4)); c.lineTo(x + Math.cos(a) * (R + 18), y + Math.sin(a) * (R + 18)); c.stroke(); });
    // rotating dashed outer ring: spins fast while hunting, settles on the lock
    const spin = lt * 220 * (1 - 0.8 * clamp(lk)) * Math.PI / 180;
    c.globalAlpha = A * 0.45; c.lineWidth = 1.5; c.setLineDash([10, 14]); c.lineDashOffset = 0;
    c.beginPath(); c.arc(x, y, S * 0.66, spin, spin + Math.PI * 2); c.stroke(); c.setLineDash([]);
    // lock flash: a champagne ring blooming out
    if (locked) {
      const q = clamp((lt - lockT) / 0.42);
      if (q < 1) { c.globalAlpha = (1 - q) * 0.9 * (1 - ex); c.strokeStyle = "#E6CF9F"; c.lineWidth = 3 * (1 - q) + 1;
        c.beginPath(); c.arc(x, y, S * (0.5 + 0.42 * oCubic(q)), 0, 7); c.stroke(); }
    }
    c.restore();
    // ---- live coordinate readout under the reticle (hunting) -> lock tag beside it
    txt(s.read, `X ${String(Math.round(x)).padStart(4, "0")}  Y ${String(Math.round(y)).padStart(4, "0")}`);
    const ra = A * (1 - clamp((lt - lockT) / 0.12));
    fx(s.read, ra, 0, `translate(${(x - h).toFixed(1)}px, ${(y + hh + 22).toFixed(1)}px)`);
    const ta = oExpo(clamp((lt - lockT - 0.04) / 0.3)) * (1 - ex);
    fx(s.tag, ta, (1 - ta) * 5, `translate(${(x + h + 30 + (1 - ta) * -16).toFixed(1)}px, ${(y - hh + 4).toFixed(1)}px)`);
    // camera: a short push on the lock, settled by t1
    const push = ioSine(clamp((lt - lockT) / 0.24)) * (1 - ioCubic(clamp((lt - (k.d - 0.3)) / 0.3)));
    L.cam({ s: 1 + 0.06 * push });
  },
});
