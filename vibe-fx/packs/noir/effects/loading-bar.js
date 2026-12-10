// Loading Bar: a glass export panel. A big serif percentage runs with a realistic rhythm (rush, stall, jump, crawl),
// the hairline bar fills behind an ember head, the status line steps through stages and lands on a drawn check.
FX.def("loading-bar", {
  name: "Loading Bar", cat: "ui",
  desc: "A glass export panel slides up; a big serif percentage races, stalls and finishes as a hairline bar fills behind a glowing ember head, the status steps through its stages and lands on a drawn check.",
  use: "Build-ups, 'loading…' jokes, glow-ups and transformations, or any 'wait for it' beat before a reveal.",
  needs: [],
  params: { file: "VIBE_FX_V10.MOV", stages: ["Grading footage", "Rendering frames", "Encoding", "Ready"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-tick", 0.14, -24], ["pv-tick", 0.3, -24], ["pv-tick2", 0.62, -22], ["pv-tick", 0.74, -24], ["pv-chime", 0.9, -15]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:72px;top:1212px;width:876px;height:318px;padding:32px 40px;background:rgba(14,14,16,.74);border-radius:30px;";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font:500 21px var(--mono);letter-spacing:.18em;color:var(--muted)">
        <span style="display:flex;align-items:center;gap:12px"><span class="dt" style="width:10px;height:10px;border-radius:50%;background:var(--ivory)"></span>EXPORTING · ${P.file}</span>
        <span class="eta">ETA 00:04</span></div>
      <div style="display:flex;align-items:flex-end;justify-content:space-between;margin-top:14px;height:150px">
        <div style="display:flex;align-items:flex-start">
          <div class="num" style="display:flex;font:400 168px/1 var(--serif);color:var(--ivory);margin-left:-6px"></div>
          <div style="font:italic 400 64px/1 var(--serif);color:var(--muted);margin:22px 0 0 8px">%</div></div>
        <div style="position:relative;height:60px;width:420px;overflow:hidden;margin-bottom:22px">
          ${P.stages.map((s, i) => `<div class="st" style="position:absolute;right:0;top:0;height:60px;display:flex;align-items:center;gap:14px;font:600 34px var(--sans);color:var(--ivory);white-space:nowrap;letter-spacing:-.005em">${i === P.stages.length - 1
            ? `<svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="none" stroke="#FF5A1F" stroke-width="2.5"/><path class="ck" d="M12 20.5 L18 26.5 L29 14" fill="none" stroke="#FF5A1F" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="26 26"/></svg>` : ""}${s}${i < P.stages.length - 1 ? `<span style="color:var(--faint)">…</span>` : ""}</div>`).join("")}
        </div></div>
      <div style="position:relative;margin-top:26px;height:20px">
        <div style="position:absolute;left:0;right:0;top:8px;height:4px;border-radius:4px;background:rgba(242,237,227,.12)"></div>
        <div class="fill" style="position:absolute;left:0;top:8px;height:4px;width:796px;border-radius:4px;background:linear-gradient(90deg,rgba(242,237,227,.55),#F2EDE3);transform-origin:0 50%;overflow:hidden">
          <div class="sheen" style="position:absolute;top:0;left:0;width:160px;height:4px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95),transparent)"></div></div>
        <div class="head" style="position:absolute;top:2px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:var(--ember);box-shadow:0 0 0 4px rgba(255,90,31,.18),0 0 22px rgba(255,90,31,.9)"></div>
        ${[25, 50, 75].map(v => `<div style="position:absolute;left:${v * 7.96}px;top:24px;font:500 17px var(--mono);letter-spacing:.1em;color:var(--faint);transform:translateX(-50%)">${v}</div>`).join("")}
      </div>`;
    return { card, num: card.querySelector(".num"), eta: card.querySelector(".eta"), st: [...card.querySelectorAll(".st")], ck: card.querySelector(".ck"),
      fill: card.querySelector(".fill"), sheen: card.querySelector(".sheen"), head: card.querySelector(".head"), dt: card.querySelector(".dt") };
  },
  frame(k, L, s) {
    const sp = spring(k.lt, 0.74, 15), ex = k.out(0.18, iCubic);
    const done = k.lt > 0.9;
    const bump = Math.sin(clamp((k.lt - 0.9) / 0.16) * Math.PI) * 0.018;
    fx(s.card, clamp(k.lt / 0.1) * (1 - ex), (1 - clamp(sp * 1.4)) * 10 + ex * 8,
      `translateY(${((1 - sp) * 140 + ex * 80).toFixed(1)}px) scale(${(0.96 + 0.04 * sp + bump - 0.03 * ex).toFixed(4)})`);
    // progress with a believable rhythm: rush, stall, jump, crawl
    const K = [[0.1, 0], [0.32, 41], [0.56, 58], [0.68, 91], [0.88, 100]];
    let v = 0;
    for (let i = 0; i < K.length - 1; i++) { const [a, va] = K[i], [b, vb] = K[i + 1];
      if (k.lt >= a) v = lerp(va, vb, (i === 1 ? ioSine : oCubic)(clamp((k.lt - a) / (b - a)))); }
    const p = v / 100;
    // fixed-width digit cells so the numerals never jitter as they change
    const ns = String(Math.floor(v + 1e-6));
    if (s.num.dataset.v !== ns) { s.num.dataset.v = ns; s.num.innerHTML = [...ns].map(c => `<span style="display:inline-block;width:84px;text-align:center">${c}</span>`).join(""); }
    s.fill.style.transform = `scaleX(${Math.max(0.0001, p).toFixed(4)})`;
    s.sheen.style.transform = `translateX(${(((k.lt * 900) % 1100) - 160).toFixed(1)}px) scaleX(${(1 / Math.max(p, 0.05)).toFixed(3)})`;
    s.sheen.style.transformOrigin = "0 0";
    s.head.style.left = (796 * p).toFixed(1) + "px";
    const hb = done ? 1 + 0.5 * Math.sin(clamp((k.lt - 0.9) / 0.18) * Math.PI) : 1;
    s.head.style.transform = `scale(${hb.toFixed(3)})`;
    s.dt.style.opacity = done ? 1 : (Math.floor(k.lt * 6) % 2 ? 0.35 : 1);
    s.dt.style.background = done ? "var(--ember)" : "var(--ivory)";
    txt(s.eta, done ? "DONE · 00:00" : `ETA 00:0${Math.max(1, Math.ceil(4 * (1 - p)))}`);
    // stages roll up like a ticker
    const si = v >= 100 ? 3 : v >= 82 ? 2 : v >= 40 ? 1 : 0;
    const sw = [0.32, 0.64, 0.88];
    s.st.forEach((e, i) => {
      // position of stage i relative to the current: rolling with a quick ease when switching
      let y = (i - si) * 60;
      const tsw = sw[si - 1];
      if (si > 0 && i >= si - 1 && i <= si) { const q = oExpo(clamp((k.lt - tsw) / 0.22)); y = (i - si + 1 - q) * 60; }
      e.style.transform = `translateY(${y.toFixed(1)}px)`;
      e.style.opacity = Math.abs(y) < 59 ? (1 - Math.abs(y) / 60).toFixed(3) : 0;
    });
    const cp = oCubic(clamp((k.lt - 0.92) / 0.16));
    s.ck.setAttribute("stroke-dashoffset", ((1 - cp) * 26).toFixed(1));
  },
});
