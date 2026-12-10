// Seat Shift: he glides from his seat to the empty end of the sofa (cut-out over the empty plate, with a warm
// motion trail), sinks into the velvet there, then glides back. The cushion he leaves keeps a soft dent that relaxes.
FX.def("ls_seat-shift", {
  name: "Seat Shift", cat: "person",
  desc: "He glides sideways along the sofa to the empty end, trailing a soft motion smear, settles into the velvet with a little sink, then slides back to his seat while the dent he left in the cushion slowly relaxes.",
  use: "Changing perspective, 'on the other hand' moments, switching roles in a dialogue, or a playful beat between two ideas.",
  needs: ["cut", "plate"],
  params: { shift: 250 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.06, -17, -0.4], ["pv-thump", 0.36, -16, -0.5], ["pv-whoosh", 0.7, -19, 0.3], ["pv-thump", 0.98, -18, 0.1]],
  setup(L) {
    // motion-trail ghosts behind the main cut-out (inside IB, which sits under the cut layer)
    const ghosts = [];
    for (let i = 0; i < 5; i++) { const g = el("div", "person", L.IB); ghosts.push(g); }
    // feather the right edge of every cut-out: his crossed leg is cut by the frame edge, so fade it when he moves left
    const fade = "linear-gradient(90deg,#000 0,#000 1010px,rgba(0,0,0,0) 1076px)";
    ghosts.forEach(g => { g.style.webkitMaskImage = fade; g.style.maskImage = fade; });
    // the AI matte has holes in the dark shorts on these frames: a patch of the raw frame, masked to the body's inner
    // area (baked from the matte, frames 0-30), rides under the cut-out so nothing of the empty sofa shows through him
    const PATCH = "data:image/png;base64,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"; L.need(PATCH);
    const patch = el("div", "abs", L.IF);
    patch.style.cssText = `left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;-webkit-mask-image:url("${PATCH}");mask-image:url("${PATCH}");-webkit-mask-size:1080px 1920px;mask-size:1080px 1920px;`;
    const front = el("div", "person", L.IF);
    front.style.webkitMaskImage = fade; front.style.maskImage = fade;
    return { ghosts, front, patch, PATCH };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, S = this.params.shift;
    // position curve: glide out (anticipation + overshoot), sit, glide back, settle
    const go = lt < 0.08 ? -0.03 * Math.sin(Math.PI * lt / 0.08) : spring(lt - 0.08, 0.72, 13);
    const back = lt < 0.66 ? 0 : spring(lt - 0.66, 0.78, 13.5);
    const u = go * (1 - back);                  // 0 at seat, 1 at the far end
    const x = -S * u;
    // velocity for the smear (finite difference of the same pure curve)
    const at = (t) => { const g = t < 0.08 ? -0.03 * Math.sin(Math.PI * t / 0.08) : spring(t - 0.08, 0.72, 13);
      const b = t < 0.66 ? 0 : spring(t - 0.66, 0.78, 13.5); return -S * g * (1 - b); };
    const vel = (at(lt + 1 / 60) - at(lt - 1 / 60)) * 30;   // px per second
    // sink into the cushion when he lands at either end
    const sink = Math.max(0, Math.sin(clamp((lt - 0.3) / 0.3) * Math.PI)) * 14 + Math.max(0, Math.sin(clamp((lt - 0.92) / 0.24) * Math.PI)) * 8;
    const fin = clamp((lt - (d - 0.13)) / 0.13);   // final crossfade back to the real footage
    L.plate(true); L.video({ opacity: ioCubic(fin) });
    const tf = `translate(${x.toFixed(2)}px,${sink.toFixed(2)}px)`;
    // the main body: the front copy keeps the leg feather; standard cut is off
    L.person(s.front);
    s.front.style.transform = tf;
    s.front.style.opacity = "1";
    s.front.style.filter = Math.abs(vel) > 300 ? `blur(${Math.min(2.2, Math.abs(vel) / 900).toFixed(2)}px)` : "none";
    vis(s.front, fin < 1);
    vis(s.patch, fin < 1); L.need(s.PATCH); L.frameEl(s.patch); s.patch.style.transform = tf;
    // trail ghosts: earlier positions, warm-tinted, fading
    s.ghosts.forEach((g, i) => {
      const lag = (i + 1) * 0.022, gx = at(lt - lag);
      const a = clamp(Math.abs(vel) / 1500) * (0.34 - i * 0.06);
      if (a < 0.01 || fin >= 1) { g.style.display = "none"; return; }
      g.style.display = "block"; L.person(g);
      g.style.transform = `translate(${gx.toFixed(2)}px,${sink.toFixed(2)}px)`;
      g.style.opacity = a.toFixed(3);
      g.style.filter = `blur(${(3 + i * 2.5).toFixed(1)}px) sepia(.35) brightness(1.05)`;
    });
    // velvet: dent where he sat (relaxes as he leaves) and a compression shadow where he lands
    const c = L.cb;
    if (fin < 1) {
      const leftSeat = clamp(u * 1.4) * (1 - back * 0.9);
      const relax = clamp((lt - 0.3) / 0.5);
      const dentA = leftSeat * (0.42 - 0.22 * relax);
      // seat dent (his usual spot on the plate's seat, under where his hips were)
      [[560, 1520, 260, 70, dentA], [520, 1330, 200, 150, dentA * 0.55]].forEach(([cx, cy, rx, ry, a]) => {
        if (a <= 0.01) return;
        c.save(); c.translate(cx, cy); c.scale(1, ry / rx);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
        g.addColorStop(0, `rgba(22,26,14,${a.toFixed(3)})`); g.addColorStop(0.6, `rgba(22,26,14,${(a * 0.45).toFixed(3)})`); g.addColorStop(1, "rgba(22,26,14,0)");
        c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore();
        // the lifted velvet rim catches lamp light on the upper edge
        c.save(); c.translate(cx, cy - ry * 0.55); c.scale(1, 0.18);
        const h = c.createRadialGradient(0, 0, 0, 0, 0, rx * 0.9);
        h.addColorStop(0, `rgba(246,232,200,${(a * 0.22).toFixed(3)})`); h.addColorStop(1, "rgba(246,232,200,0)");
        c.fillStyle = h; c.beginPath(); c.arc(0, 0, rx * 0.9, 0, Math.PI * 2); c.fill(); c.restore();
      });
      // contact shadow travelling with him
      const sx = 600 + x, sa = (0.4 * clamp(lt / 0.1) * (1 - fin)).toFixed(3);
      c.save(); c.translate(sx, 1590 + sink * 0.5); c.scale(1, 0.16);
      const g2 = c.createRadialGradient(0, 0, 0, 0, 0, 380);
      g2.addColorStop(0, `rgba(16,12,6,${sa})`); g2.addColorStop(1, "rgba(16,12,6,0)");
      c.fillStyle = g2; c.beginPath(); c.arc(0, 0, 380, 0, Math.PI * 2); c.fill(); c.restore();
    }
    if (fin >= 1) { L.plate(false); L.video({ opacity: 1 }); }
  },
});
