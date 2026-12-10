// Key Glow: the camera leans in on the old upright; its real keys go down one by one in a rising arpeggio, each
// lighting from inside with a warm amber glow that spills over the key slip and reflects in the lacquered fallboard.
FX.def("cs_key-glow", {
  name: "Key Glow", cat: "decor",
  desc: "The camera leans in on the old upright piano and its real keys press down one by one in a rising arpeggio, each lighting from within with a warm amber glow that spills over the walnut and reflects in the lacquered fallboard, ending on a glowing chord.",
  use: "Music, rhythm, 'step by step' builds, sequences and any moment that wants a musical lift.",
  needs: ["cut"],
  pre: 0.0, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -20, -0.4], ["pv-tick2", 0.2, -21, -0.5], ["pv-tick", 0.27, -22, -0.5], ["pv-tick2", 0.34, -21, -0.45], ["pv-tick", 0.41, -22, -0.45],
    ["pv-tick2", 0.48, -21, -0.4], ["pv-tick", 0.55, -22, -0.4], ["pv-chime", 0.66, -17, -0.4], ["pv-glow", 0.68, -19, -0.3], ["pv-reverse", 0.92, -24, 0]],
  setup(L) {
    const cv = el("canvas", "", L.IB); cv.width = 1080; cv.height = 1920;
    const top = el("canvas", "", L.IF); top.width = 1080; top.height = 1920; top.style.mixBlendMode = "screen";
    return { cv, ctx: cv.getContext("2d"), top, tctx: top.getContext("2d") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // camera: lean in on the keyboard, keep his face in the upper right, then return
    const zin = ioCubic(clamp(lt / 0.32)), zout = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    const z = zin * (1 - zout);
    const KX = 220, KY = 1030;
    const S = 1 + 1.05 * z + 0.04 * z * ioSine(clamp(lt / d));
    L.cam({ s: S, ox: KX, oy: KY, x: (330 - KX) * z, y: (1150 - KY) * z });
    L.cut(true);
    // the room dims a touch so the light inside the keys reads
    const dim = z;
    L.video({ filter: `brightness(${(1 - 0.26 * dim).toFixed(3)}) saturate(${(1 - 0.08 * dim).toFixed(3)})` });
    const c = s.ctx, t = s.tctx;
    c.clearRect(0, 0, 1080, 1920); t.clearRect(0, 0, 1080, 1920);
    // keyboard geometry (front edge of the white keys runs from (162,1030) to (281,1012); chair hides the rest)
    const A = [162, 1031], B = [281, 1013];
    const NK = 13, kw = (B[0] - A[0]) / NK, slope = (B[1] - A[1]) / (B[0] - A[0]);
    const keyQuad = (i, dip) => { // top surface + front face of white key i
      const x0 = A[0] + i * kw + 0.6, x1 = x0 + kw - 1.2, y0 = A[1] + (x0 - A[0]) * slope, y1 = A[1] + (x1 - A[0]) * slope;
      return { x0, x1, y0: y0 + dip, y1: y1 + dip, top: 9, front: 17 };
    };
    // the arpeggio: key index, start time; then a chord
    const SEQ = [[1, 0.2], [3, 0.27], [5, 0.34], [6, 0.41], [8, 0.48], [10, 0.55], [12, 0.62], [3, 0.68], [6, 0.68], [10, 0.68]];
    const fade = 1 - oCubic(clamp((lt - (d - 0.22)) / 0.22));
    let swell = 0;
    SEQ.forEach(([i, ts], n) => {
      const a = lt - ts; if (a < 0) return;
      const chord = n >= 7;
      const press = a < 0.05 ? oCubic(a / 0.05) : chord ? 1 : Math.max(0, 1 - (a - 0.05) / 0.16);
      const glow = (a < 0.04 ? oCubic(a / 0.04) : Math.exp(-(a - 0.04) * (chord ? 1.2 : 3.2))) * fade;
      if (chord) swell = Math.max(swell, glow);
      const q = keyQuad(i, 1.6 * press);
      const cx = (q.x0 + q.x1) / 2, cy = (q.y0 + q.y1) / 2;
      // pressed key: shadow sliver where it dips below its neighbours
      if (press > 0.02) {
        c.fillStyle = `rgba(20,12,6,${(0.55 * press).toFixed(3)})`;
        c.beginPath(); c.moveTo(q.x0, q.y0 - q.top); c.lineTo(q.x1, q.y1 - q.top); c.lineTo(q.x1, q.y1 - q.top + 2.2 * press); c.lineTo(q.x0, q.y0 - q.top + 2.2 * press); c.fill();
      }
      if (glow < 0.01) return;
      // the key itself lit from inside (amber -> cream core)
      const kg = c.createLinearGradient(0, cy - q.top, 0, cy + q.front);
      kg.addColorStop(0, `rgba(255,236,196,${(0.95 * glow).toFixed(3)})`); kg.addColorStop(0.45, `rgba(255,196,120,${(0.9 * glow).toFixed(3)})`); kg.addColorStop(1, `rgba(232,128,58,${(0.75 * glow).toFixed(3)})`);
      c.fillStyle = kg;
      c.beginPath(); c.moveTo(q.x0, q.y0 - q.top); c.lineTo(q.x1, q.y1 - q.top); c.lineTo(q.x1, q.y1 + q.front); c.lineTo(q.x0, q.y0 + q.front); c.closePath(); c.fill();
      // bloom + spill (screen layer, in front so it also warms the chair edge)
      t.save();
      const R = 48 + 14 * glow;
      let g = t.createRadialGradient(cx, cy, 0, cx, cy, R);
      g.addColorStop(0, `rgba(255,190,110,${(0.75 * glow).toFixed(3)})`); g.addColorStop(0.4, `rgba(240,140,70,${(0.32 * glow).toFixed(3)})`); g.addColorStop(1, "rgba(200,90,40,0)");
      t.fillStyle = g; t.fillRect(cx - R, cy - R, R * 2, R * 2);
      // light falling down the key slip and the lower panel
      t.translate(cx, cy + q.front); t.scale(1, 3.2);
      g = t.createRadialGradient(0, 0, 0, 0, 0, 26);
      g.addColorStop(0, `rgba(250,160,80,${(0.55 * glow).toFixed(3)})`); g.addColorStop(1, "rgba(250,160,80,0)");
      t.fillStyle = g; t.beginPath(); t.arc(0, 0, 26, 0, 7); t.fill();
      t.restore();
      // reflection in the lacquered fallboard just above the keys
      t.save(); t.filter = "blur(3px)";
      const ry = cy - q.top - 16;
      g = t.createLinearGradient(0, ry - 16, 0, ry + 6);
      g.addColorStop(0, "rgba(255,190,120,0)"); g.addColorStop(1, `rgba(255,200,130,${(0.45 * glow).toFixed(3)})`);
      t.fillStyle = g; t.fillRect(q.x0, ry - 16 + (cx - A[0]) * 0, kw - 1, 22);
      t.restore();
    });
    // the final chord: a soft swell of warm light over the whole piano front and the music sheets
    if (swell > 0.01) {
      t.save();
      const g = t.createRadialGradient(222, 1022, 0, 222, 1022, 300);
      g.addColorStop(0, `rgba(255,170,96,${(0.48 * swell).toFixed(3)})`); g.addColorStop(0.5, `rgba(230,120,60,${(0.14 * swell).toFixed(3)})`); g.addColorStop(1, "rgba(200,90,40,0)");
      t.fillStyle = g; t.fillRect(0, 720, 530, 600);
      t.restore();
    }
  },
});
