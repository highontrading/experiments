// Vortex: a controlled per-pixel twirl inside a disc centred on his chest. The centre turns rigidly and the twist eases
// to exactly zero at the disc edge (smoothstep falloff), so his face and the outer frame stay clean and readable. Each pixel
// is sampled along its own arc over half a frame of motion (rotational motion blur). A fine ivory dial marks the disc and a
// champagne needle reads the live twist angle. The twist winds in, drifts, then unwinds to land exactly at rest.
// The warp is computed on a canvas from the raw footage frame; the decode/draw promise is registered with the runtime's
// loader so the screenshot waits for it (keeps the effect a pure function of time).
FX.def("rd_vortex", {
  name: "Vortex", cat: "frame",
  desc: "His torso winds into a smooth whirlpool inside a fine ivory dial centred on his chest, with real rotational motion blur and a champagne needle reading the twist, while his face and the frame around stay clean, then it unwinds and lands exactly at rest.",
  use: "Hypnotic transitions, 'down the rabbit hole' moments, dizzy or mind-bending beats, and closers that should spin out.",
  needs: ["head"],
  params: { degrees: 260, radius: 350 },
  pre: 0.0, post: 0.06,
  sfx: [["pv-riser", 0.0, -20], ["pv-whoosh", 0.05, -17, -0.3], ["pv-pad", 0.3, -22], ["pv-tick", 0.5, -24], ["pv-reverse", 0.86, -18, 0.3], ["pv-thump", 1.4, -16]],
  setup(L) {
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const dial = el("canvas", "", L.OV); dial.width = 1080; dial.height = 1920;
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1452px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;";
    tag.innerHTML = `<div style="width:56px;height:1px;background:var(--champagne);margin-bottom:18px"></div>Twist <span class="v">0°</span><br><span style="color:var(--muted)">Centre · Chest</span>`;
    const src = document.createElement("canvas"); src.width = 1080; src.height = 1920;
    return { cv, ctx: cv.getContext("2d"), dial, dctx: dial.getContext("2d"), src, sctx: src.getContext("2d", { willReadFrequently: true }), tag, tv: tag.querySelector(".v") };
  },
  // twist angle (radians) at local time lt: wind in, slow drift, unwind; exactly 0 outside [0, 1.4]
  ang(lt) {
    const AM = this.params.degrees * Math.PI / 180;
    if (lt <= 0 || lt >= 1.4) return 0;
    const up = ioCubic(clamp(lt / 0.5));
    const drift = 0.12 * ioSine(clamp((lt - 0.5) / 0.4));
    const dn = ioCubic(clamp((lt - 0.9) / 0.5));
    return AM * (up + drift) * (1 - dn);
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, AM = P.degrees * Math.PI / 180;
    const A = this.ang(lt), Ap = this.ang(lt - 0.5 / 30);   // half-frame shutter
    const cx = Math.round(k.head[0]), cy = Math.round(k.head[3] + 360), R = P.radius;
    const str = Math.abs(A) / AM;
    const on = Math.abs(A) > 0.002;
    s.tv.textContent = `${Math.round(A * 57.2958)}°`;
    const ta = Math.min(oExpo(clamp((lt - 0.12) / 0.3)), 1 - k.out(0.2, iCubic));
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 22).toFixed(1)}px)`);

    // ---- dial: hairline ring with ticks, champagne needle at the live angle (drawn synchronously)
    const g = s.dctx; g.clearRect(0, 0, 1080, 1920);
    const da = Math.min(oCubic(clamp(lt / 0.25)), 1 - iCubic(clamp((lt - 1.3) / 0.22)));
    if (da > 0.005) {
      const rr = R + 22 + (1 - da) * 30;
      g.save(); g.translate(cx, cy);
      // the ring opens at the top (a gap around his neck/face), zero sits at the bottom
      const GAP = 0.5, top = -Math.PI / 2;
      const inGap = (a) => { let d = Math.atan2(Math.sin(a - top), Math.cos(a - top)); return clamp((Math.abs(d) - GAP) / 0.12); };
      g.globalAlpha = 0.5 * da; g.strokeStyle = "#F2EDE3"; g.lineWidth = 1.2;
      g.beginPath(); g.arc(0, 0, rr, top + GAP, top + Math.PI * 2 - GAP); g.stroke();
      // ticks: every 10 deg, longer every 30; they slowly ride with the twist
      const rot = Math.PI / 2 + A * 0.12;
      for (let i = 0; i < 36; i++) {
        const a = rot + i * Math.PI / 18, big = i % 3 === 0, L1 = big ? 16 : 8, gv = inGap(a);
        if (gv <= 0) continue;
        g.globalAlpha = (big ? 0.75 : 0.4) * da * gv; g.lineWidth = big ? 1.5 : 1.1;
        g.beginPath(); g.moveTo(Math.cos(a) * (rr + 6), Math.sin(a) * (rr + 6));
        g.lineTo(Math.cos(a) * (rr + 6 + L1), Math.sin(a) * (rr + 6 + L1)); g.stroke();
      }
      // swept arc showing the twist (from zero at the bottom), then the champagne needle
      const a0 = Math.PI / 2, a1 = a0 + A;
      g.globalAlpha = 0.85 * da; g.strokeStyle = "#E6CF9F"; g.lineWidth = 2; g.lineCap = "round";
      if (Math.abs(A) > 0.01) {
        const lo = Math.min(a0, a1), hi = Math.max(a0, a1), gs = top + Math.PI * 2 - GAP, ge = top + Math.PI * 2 + GAP;
        g.beginPath(); g.arc(0, 0, rr, lo, Math.min(hi, gs)); g.stroke();
        if (hi > ge) { g.beginPath(); g.arc(0, 0, rr, ge, hi); g.stroke(); }
      }
      const nv = inGap(a1);
      g.globalAlpha = da * nv; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(Math.cos(a1) * (rr - 14), Math.sin(a1) * (rr - 14)); g.lineTo(Math.cos(a1) * (rr + 30), Math.sin(a1) * (rr + 30)); g.stroke();
      g.fillStyle = "#E6CF9F"; g.beginPath(); g.arc(Math.cos(a1) * (rr + 30), Math.sin(a1) * (rr + 30), 4, 0, Math.PI * 2); g.fill();
      // centre crosshair, very fine
      g.globalAlpha = 0.55 * da * (0.4 + 0.6 * str); g.strokeStyle = "#F2EDE3"; g.lineWidth = 1;
      g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.moveTo(0, -14); g.lineTo(0, 14); g.stroke();
      g.restore();
    }

    vis(s.cv, on);
    if (!on) return;
    const url = L.srcUrl(k.ft), key = `vortex2:${k.F}:${A.toFixed(5)}:${cx},${cy}`;
    const draw = () => {
      const W = 1080, H = 1920;
      const x0 = Math.max(0, cx - R), y0 = Math.max(0, cy - R), x1 = Math.min(W, cx + R), y1 = Math.min(H, cy + R);
      const bw = x1 - x0, bh = y1 - y0;
      const sd = s.sctx.getImageData(0, 0, W, H).data, out = s.ctx.createImageData(bw, bh), od = out.data;
      const dA = A - Ap, NT = Math.min(9, 1 + Math.ceil(Math.abs(dA) * R * 0.25));   // taps scale with angular speed
      const R2 = R * R;
      for (let y = y0; y < y1; y++) {
        const dy = y - cy;
        for (let x = x0; x < x1; x++) {
          const dx = x - cx, r2 = dx * dx + dy * dy, o = ((y - y0) * bw + (x - x0)) * 4;
          if (r2 >= R2) { od[o + 3] = 0; continue; }
          const q = Math.sqrt(r2) / R, w = 1 - q * q * (3 - 2 * q);        // smoothstep falloff: 1 at centre, 0 at edge
          const taps = Math.max(1, Math.round(NT * w));
          let rS = 0, gS = 0, bS = 0;
          for (let j = 0; j < taps; j++) {
            const a = -(A - dA * (taps > 1 ? j / (taps - 1) : 0)) * w, ca = Math.cos(a), sa = Math.sin(a);
            let sx = cx + dx * ca - dy * sa, sy = cy + dx * sa + dy * ca;
            if (sx < 0) sx = 0; else if (sx > W - 1.001) sx = W - 1.001;
            if (sy < 0) sy = 0; else if (sy > H - 1.001) sy = H - 1.001;
            const xi = sx | 0, yi = sy | 0, fx1 = sx - xi, fy1 = sy - yi;
            const i00 = (yi * W + xi) * 4, i10 = i00 + 4, i01 = i00 + W * 4, i11 = i01 + 4;
            const w00 = (1 - fx1) * (1 - fy1), w10 = fx1 * (1 - fy1), w01 = (1 - fx1) * fy1, w11 = fx1 * fy1;
            rS += sd[i00] * w00 + sd[i10] * w10 + sd[i01] * w01 + sd[i11] * w11;
            gS += sd[i00 + 1] * w00 + sd[i10 + 1] * w10 + sd[i01 + 1] * w01 + sd[i11 + 1] * w11;
            bS += sd[i00 + 2] * w00 + sd[i10 + 2] * w10 + sd[i01 + 2] * w01 + sd[i11 + 2] * w11;
          }
          // a whisper of warm depth towards the eye of the vortex
          const sh = 1 - 0.16 * w * str;
          od[o] = rS / taps * sh; od[o + 1] = gS / taps * sh * 0.97; od[o + 2] = bS / taps * sh * 0.97;
          // feather the last 2% so the disc edge never shows a seam
          od[o + 3] = 255 * clamp((1 - q) / 0.02);
        }
      }
      s.ctx.clearRect(0, 0, W, H);
      s.ctx.putImageData(out, x0, y0);
    };
    if (typeof loaded !== "undefined" && !loaded.has(key)) {
      const im = new Image(); im.src = url;
      loaded.set(key, im.decode().then(() => { s.sctx.drawImage(im, 0, 0, 1080, 1920); draw(); }).catch(e => console.error("vortex", e)));
    }
    L.need(key);
  },
});
