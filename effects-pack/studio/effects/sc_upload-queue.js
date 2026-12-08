// Upload Queue: a light glass upload panel stacks four file rows beside him; their progress bars fill at different
// speeds (with live % and MB/s), rows tick to done one by one and the last one completes in copper.
FX.def("sc_upload-queue", {
  name: "Upload Queue", cat: "ui",
  desc: "A light glass upload panel stacks four file rows beside him; progress bars race at different speeds with live percentages, each row ticks to done, and the final reel file completes in copper as the header counter reaches 4 of 4.",
  use: "Publishing, shipping or 'files are going out' moments: launches, deliveries, backups, behind-the-scenes of posting.",
  needs: [],
  params: { files: [["MOV", "chair_wide.mov", "2.4 GB"], ["MOV", "portrait_cu.mov", "860 MB"], ["ZIP", "bts_stills.zip", "312 MB"], ["MP4", "reel_final.mp4", "96 MB"]] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18, -0.4], ["pv-swipe", 0.06, -22, -0.4], ["pv-send", 0.18, -20, -0.3], ["pv-tick", 0.52, -21, -0.4], ["pv-tick", 0.64, -21, -0.4], ["pv-tick2", 0.74, -21, -0.4], ["pv-chime", 0.84, -17, -0.4], ["pv-whip", 1.0, -20, -0.4]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs glass", L.OV);
    w.style.cssText += "left:58px;top:418px;width:410px;border-radius:30px;padding:26px 26px 18px;";
    w.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center">
        <div class="label" style="font-size:20px;color:rgba(18,24,32,.68)">Uploading</div>
        <div style="font:500 20px var(--mono);letter-spacing:.1em;color:rgba(18,24,32,.68)"><b class="n" style="color:var(--ink)">0</b> / 4 DONE</div></div>
      <div class="serif" style="font-size:50px;line-height:56px;margin:4px 0 6px;color:var(--ink)">To the <i>cloud</i></div>
      ${P.files.map((f, i) => `<div class="row" style="padding:12px 0;border-top:1px solid var(--hair);display:flex;gap:16px;align-items:center">
        <div style="position:relative;width:58px;height:62px;flex:none;border-radius:10px;background:#F5F7F6;box-shadow:inset 0 0 0 1.5px rgba(18,24,32,.16)">
          <div style="position:absolute;left:0;right:0;bottom:7px;text-align:center;font:700 20px var(--mono);letter-spacing:0;color:rgba(18,24,32,.7)">${f[0]}</div>
          <div style="position:absolute;right:0;top:0;width:14px;height:14px;border-bottom-left-radius:6px;background:rgba(18,24,32,.12)"></div></div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;justify-content:space-between;align-items:baseline">
            <div style="font:600 23px var(--sans);color:var(--ink);letter-spacing:-.01em;white-space:nowrap">${f[1]}</div>
            <div class="pc" style="font:600 22px var(--mono);color:var(--ink)">0%</div></div>
          <div style="font:500 22px var(--mono);color:rgba(18,24,32,.72);margin:3px 0 8px;white-space:nowrap" class="mt">${f[2]}</div>
          <div style="height:6px;border-radius:3px;background:rgba(18,24,32,.1);overflow:hidden"><div class="bar" style="height:100%;width:100%;border-radius:3px;background:var(--ink);transform-origin:0 50%;transform:scaleX(0)"></div></div></div>
        <div class="ok" style="flex:none;width:34px;height:34px;border-radius:50%;background:${i === 3 ? "var(--copper)" : "var(--ink)"};display:flex;align-items:center;justify-content:center">
          <svg width="18" height="18" viewBox="0 0 18 18"><path d="M4 9.5 L7.5 13 L14 5.5" fill="none" stroke="#F5F7F6" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div></div>`).join("")}`;
    const rows = [...w.querySelectorAll(".row")].map(r => ({ r, bar: r.querySelector(".bar"), pc: r.querySelector(".pc"), ok: r.querySelector(".ok"), mt: r.querySelector(".mt") }));
    return { w, rows, n: w.querySelector(".n") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const pin = spring(lt, 0.72, 15), pout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.w, clamp(lt / 0.1) * (1 - pout), pout * 8, `translateY(${((1 - pin) * 60 + pout * 40).toFixed(1)}px) scale(${(0.96 + 0.04 * pin).toFixed(4)})`);
    // each file: start, end (different speeds), with a slight stall/surge in the curve
    const T = [[0.16, 0.52], [0.2, 0.64], [0.14, 0.74], [0.3, 0.84]];
    const speeds = ["48 MB/s", "31 MB/s", "22 MB/s", "12 MB/s"];
    let done = 0;
    s.rows.forEach((R, i) => {
      const [a, b] = T[i], u = clamp((lt - a) / (b - a));
      const p = clamp(0.55 * ioSine(u) + 0.45 * u + 0.04 * Math.sin(u * 9) * u * (1 - u) * 4);
      R.bar.style.transform = `scaleX(${p.toFixed(4)})`;
      const fin = lt >= b;
      if (fin) done++;
      txt(R.pc, fin ? "Done" : `${Math.round(p * 100)}%`);
      R.pc.style.color = fin && i === 3 ? "var(--walnut)" : "var(--ink)";
      if (i === 3) R.bar.style.background = fin ? "var(--copper)" : "var(--ink)";
      txt(R.mt, `${P.files[i][2]} · ${fin ? "uploaded" : u > 0 ? speeds[i] : "queued"}`);
      const ok = oBack(clamp((lt - b) / 0.18), 2.6);
      R.ok.style.transform = `scale(${Math.max(0, ok).toFixed(3)})`;
      R.r.style.opacity = clamp((lt - 0.06 - i * 0.04) / 0.12).toFixed(3);
      R.r.style.transform = `translateY(${((1 - oCubic(clamp((lt - 0.06 - i * 0.04) / 0.2))) * 16).toFixed(1)}px)`;
    });
    txt(s.n, String(done));
  },
});
