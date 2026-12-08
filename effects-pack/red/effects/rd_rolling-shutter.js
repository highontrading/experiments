// Rolling Shutter: the camera shakes and, because each row of the sensor is read a moment later than the one above,
// the whole image skews and wobbles like jelly: verticals lean and his body bends in an S, then it all settles.
FX.def("rd_rolling-shutter", {
  name: "Rolling Shutter", cat: "camera",
  desc: "A hand-held shake hits a rolling-shutter sensor: the image is read out row by row, so verticals lean and his figure bends into a jelly-like S-wave, with a faint readout line rolling down, then the frame settles back to rest.",
  use: "Chaotic, 'wait, what?' or bass-hit moments, and for a raw phone-camera texture inside a polished edit.",
  needs: [],
  params: { label: "CMOS · Rolling · 1/48" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-whip", 0.0, -15], ["glitch", 0.06, -24], ["pv-thump", 0.08, -16], ["pv-whip", 0.42, -19, 0.3], ["pv-reverse", 0.86, -21]],
  N: 160,
  setup(L) {
    const strips = [];
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#0B0708;";
    const fill = el("div", "abs", box);   // blurred copy of the frame fills any edge the skew exposes
    fill.style.cssText = "left:-60px;top:-60px;width:1200px;height:2040px;filter:blur(24px);";
    const h = 1920 / this.N;
    for (let i = 0; i < this.N; i++) {
      const d = el("div", "abs", box);
      d.style.cssText = `left:0;top:${(i * h).toFixed(2)}px;width:1080px;height:${(h + 1).toFixed(2)}px;background-repeat:no-repeat;`;
      strips.push(d);
    }
    const scan = el("div", "abs", L.OV);
    scan.style.cssText = "left:0;width:1080px;top:0;height:120px;margin-top:-120px;background:linear-gradient(180deg,rgba(242,237,227,0),rgba(242,237,227,.04) 85%,rgba(242,237,227,.16) 100%);mix-blend-mode:screen;";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1430px;font:500 22px/1.7 var(--mono);letter-spacing:.22em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:16px"></div>${this.params.label}<br><span style="color:var(--muted)">Skew <span class="v"></span></span>`;
    const rec = el("div", "abs", L.OV);
    rec.style.cssText = "right:136px;top:1452px;font:500 22px var(--mono);letter-spacing:.22em;color:var(--ivory);display:flex;align-items:center;gap:14px;";
    rec.innerHTML = `<span style="width:12px;height:12px;border-radius:50%;background:var(--champagne)"></span>REC`;
    return { box, fill, strips, scan, lab, v: lab.querySelector(".v"), rec, h };
  },
  frame(k, L, s) {
    const lt = k.lt, N = this.N;
    const amp = Math.min(oExpo(clamp(lt / 0.12)), 1 - ioCubic(clamp((k.t - (k.t1 - 0.34)) / 0.3)));
    // camera shake: a couple of decaying bursts, x dominant
    const X = (t) => {
      const b1 = Math.exp(-Math.max(0, t - 0.0) * 1.6), b2 = t > 0.42 ? Math.exp(-(t - 0.42) * 3) : 0;
      return 170 * (b1 * Math.sin(t * 2 * Math.PI * 3.2) + 0.6 * b2 * Math.sin((t - 0.42) * 2 * Math.PI * 4.4));
    };
    const Y = (t) => 10 * Math.sin(t * 2 * Math.PI * 3.1 + 1.2) * Math.exp(-t * 1.5);
    const R = 0.13;                                // sensor readout time, top row -> bottom row
    const SC = 1 + 0.05 * amp, bw = 1080 * SC, bh = 1920 * SC, ox = (bw - 1080) / 2, oy = (bh - 1920) / 2;
    const on = amp > 0.001;
    vis(s.box, on);
    if (on) {
      L.video({ hide: true });
      L.frameEl(s.fill);
      s.strips.forEach((d, i) => {
        L.frameEl(d);
        d.style.backgroundSize = `${bw.toFixed(1)}px ${bh.toFixed(1)}px`;
        // each row is read a little later than the one above, so it sees a later camera offset
        const yy = i * s.h, tr = lt + (yy / 1920) * R;
        const dx = X(tr) * amp, dy = Y(tr) * amp;
        d.style.backgroundPosition = `${(-ox + dx).toFixed(2)}px ${(-oy - yy + dy).toFixed(2)}px`;
      });
    }
    // readout line rolling down the frame (one pass per readout, slowed down to read)
    const sp = (lt * 2.4) % 1;
    s.scan.style.transform = `translateY(${(sp * 2040).toFixed(1)}px)`;
    s.scan.style.opacity = (amp * 0.9).toFixed(3);
    const la = k.env(0.26, 0.22, oExpo);
    const lc = clamp((lt - 0.12) / 0.3);
    fx(s.lab, oCubic(lc) * la, 0, `translateY(${((1 - oExpo(lc)) * 14).toFixed(1)}px)`);
    fx(s.rec, oCubic(lc) * la * (Math.sin(lt * 9) > -0.4 ? 1 : 0.35), 0);
    const skew = (X(lt + R) - X(lt)) * amp / 1920 * 180 / Math.PI * 1920 / 1080;
    txt(s.v, `${skew >= 0 ? "+" : "−"}${Math.abs(skew).toFixed(1)}°`);
  },
});
