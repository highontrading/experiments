// Camera Punch: beat-synced punch-ins on the footage. On each beat the frame pushes in towards the speaker with a
// soft ease and a tiny settle, holds, and eases back out; between beats it drifts so the shot never sits dead.
FX.def("cam-punch", {
  name: "Camera Punch", cat: "camera",
  desc: "Beat-synced punch-ins: on each beat the frame pushes in towards the speaker with a soft ease and a tiny settle, holds while the line lands, and eases back out, with a slow drift in between so the shot never sits dead.",
  use: "Under any edit, on the strong words: gives a locked-off shot the rhythm of a cut, without a cut.",
  needs: [],
  params: { beats: [[0.5, 1.12, 1.2]], drift: 0.02 },
  pre: 0, post: 0, dur: 10,
  sfx: [],
  setup() { return {}; },
  frame(k, L) {
    const p = this.params, t = k.lt;
    let sc = 1 + p.drift * ioSine(clamp(t / Math.max(1, k.t1 - k.t0)));
    for (const [b, s, hold] of p.beats) {
      const u = t - b; if (u < -0.01 || u > hold + 0.5) continue;
      const inn = u < 0 ? 0 : 1 - Math.exp(-u * 14) * Math.cos(u * 18) * 0.85 - 0.15 * Math.exp(-u * 30);
      const outp = ioCubic(seg(u, hold, hold + 0.45));
      sc *= 1 + (s - 1) * clamp(inn, 0, 1.06) * (1 - outp);
    }
    if (sc !== 1) L.cam({ s: sc });
  },
});
