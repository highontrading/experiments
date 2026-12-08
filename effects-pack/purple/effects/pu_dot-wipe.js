// Dot Wipe: a halftone grid of lilac-then-ink dots swells across the frame, a single saffron dot holds the beat, and the dots ripple back out from it.
FX.def("pu_dot-wipe", {
  name: "Dot Wipe", cat: "frame",
  desc: "A halftone grid of dots swells diagonally across the frame in two inks, lilac leading and aubergine closing, until the shot is gone; one saffron dot holds the beat and the grid ripples back out from it to reveal clean footage.",
  use: "Section breaks, the end of a list or the cut before a call to action: a graphic wipe that leaves and returns to the same shot.",
  needs: [],
  params: { label: "10 / 10" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-swipe", 0.0, -16, -0.4], ["pv-shimmer", 0.12, -22], ["pv-pop", 0.24, -15], ["pv-glow", 0.28, -22], ["pv-whoosh", 0.4, -18], ["pv-reverse", 0.45, -22]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const lab = el("div", "abs", L.OV, this.params.label);
    lab.style.cssText = "left:0;width:1080px;top:1012px;text-align:center;font:500 22px var(--mono);letter-spacing:.32em;color:rgba(245,241,250,.75);";
    return { cv, g: cv.getContext("2d"), lab };
  },
  frame(k, L, s) {
    const g = s.g, lt = k.lt;
    g.clearRect(0, 0, 1080, 1920);
    const SP = 54, RM = 41, CX = 540, CY = 960, MAXD = Math.hypot(560, 980);
    const OUT0 = 0.4;
    const half = 0.15;                      // grow / shrink time per dot
    let any = false;
    const lil = [], ink = [];
    for (let j = 0; j < 37; j++) for (let i = 0; i < 21; i++) {
      const x = i * SP + (j % 2 ? SP / 2 : 0) - 6, y = j * SP + 6;
      // in: diagonal from bottom-left; out: radial from the centre dot
      const v = (x / 1080) * 0.42 + ((1920 - y) / 1920) * 0.58;
      const dn = Math.hypot(x - CX, y - CY) / MAXD;
      const inL = oCubic(clamp((lt - v * 0.22) / half)), inI = oCubic(clamp((lt - 0.05 - v * 0.22) / half));
      const ouI = ioCubic(clamp((lt - OUT0 - dn * 0.28) / half)), ouL = ioCubic(clamp((lt - OUT0 - 0.05 - dn * 0.28) / half));
      const rl = RM * inL * (1 - ouL), ri = RM * inI * (1 - ouI);
      if (rl > 0.3) { lil.push([x, y, rl]); any = true; }
      if (ri > 0.3) ink.push([x, y, ri]);
    }
    if (any) {
      g.fillStyle = "#B9A8F2"; g.beginPath(); for (const [x, y, r] of lil) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fill();
      const ig = g.createRadialGradient(CX, CY, 100, CX, CY, 1100); ig.addColorStop(0, "#1E1742"); ig.addColorStop(1, "#0D0A1C");
      g.fillStyle = ig; g.beginPath(); for (const [x, y, r] of ink) { g.moveTo(x + r, y); g.arc(x, y, r, 0, Math.PI * 2); } g.fill();
    }
    // the saffron dot: lands, rings once, then shrinks away as the grid ripples out from it
    const sd = spring(lt - 0.22, 0.48, 17) * (1 - iCubic(clamp((lt - OUT0 - 0.04) / 0.14)));
    if (sd > 0.01) {
      g.save(); g.shadowColor = "rgba(255,181,71,.8)"; g.shadowBlur = 34; g.fillStyle = "#FFB547";
      g.beginPath(); g.arc(CX, CY, 20 * sd, 0, Math.PI * 2); g.fill(); g.restore();
      const rp = clamp((lt - 0.24) / 0.3);
      if (rp > 0 && rp < 1) { g.strokeStyle = `rgba(245,241,250,${(0.7 * (1 - rp)).toFixed(3)})`; g.lineWidth = 2;
        g.beginPath(); g.arc(CX, CY, 26 + oCubic(rp) * 70, 0, Math.PI * 2); g.stroke(); }
    }
    const la = clamp((lt - 0.25) / 0.1) * (1 - clamp((lt - OUT0) / 0.08));
    fx(s.lab, la, 0, `translateY(${((1 - oCubic(clamp((lt - 0.25) / 0.2))) * 12).toFixed(1)}px)`);
    // a gentle push on the footage under the wipe, released on the way out
    const push = oCubic(clamp(lt / 0.5)) * (1 - ioCubic(clamp((lt - OUT0) / 0.45)));
    L.cam({ s: 1 + 0.05 * push, ox: 540, oy: 960 });
  },
});
