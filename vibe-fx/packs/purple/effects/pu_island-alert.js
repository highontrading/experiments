// Island Alert: a small pill at the top of the screen springs open into a rich live-activity card (now playing:
// album art cut from the live shot, title, dancing waveform, saffron scrubber), then folds back into the pill.
FX.def("pu_island-alert", {
  name: "Island Alert", cat: "ui",
  desc: "A small ink pill at the top of the screen springs open into a rich live-activity card: album art cut from the live shot, a serif title, a dancing waveform and a saffron scrubber, then folds back into the pill and vanishes.",
  use: "Announcements, 'now playing', drops and live moments: anything that should feel like a system-level alert.",
  needs: [],
  params: { title: "Velvet Hour", sub: "Studio Session · Vol. 09" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -18], ["pv-glass", 0.16, -16], ["pv-glow", 0.2, -22], ["pv-reverse", 0.86, -21], ["pv-pop3", 1.04, -22]],
  setup(L) {
    const shade = el("div", "abs", L.TOP);
    shade.style.cssText = "left:0;top:0;width:1080px;height:560px;background:linear-gradient(180deg,rgba(8,4,28,.62),rgba(8,4,28,.25) 55%,rgba(8,4,28,0));";
    const isl = el("div", "abs", L.TOP);
    isl.style.cssText = "top:30px;overflow:hidden;background:linear-gradient(180deg,#17123A 0%,#0F0B24 60%,#0D0A1C 100%);box-shadow:0 30px 80px rgba(8,4,28,.6), 0 8px 24px rgba(8,4,28,.4), inset 0 0 0 1px rgba(185,168,242,.16), inset 0 1px 0 rgba(255,255,255,.08);";
    // compact content
    const cpt = el("div", "abs", isl);
    cpt.style.cssText = "left:0;top:0;width:260px;height:76px;";
    cpt.innerHTML = `<div class="ca" style="position:absolute;left:14px;top:14px;width:48px;height:48px;border-radius:50%;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(245,241,250,.2)"><div class="cai" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div></div>` +
      [0, 1, 2, 3].map(i => `<div class="cb" style="position:absolute;left:${196 + i * 11}px;top:38px;width:5px;height:20px;margin-top:-10px;border-radius:3px;background:var(--lilac)"></div>`).join("");
    // expanded content (fixed 900 x 300 canvas, revealed by the growing shape)
    const big = el("div", "abs", isl);
    big.style.cssText = "left:0;top:0;width:900px;height:300px;";
    big.innerHTML = `
      <div style="position:absolute;left:34px;top:34px;width:150px;height:150px;border-radius:28px;overflow:hidden;box-shadow:0 14px 30px rgba(0,0,0,.35), inset 0 0 0 1px rgba(245,241,250,.16)">
        <div class="ai" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(160deg,rgba(110,91,214,.0),rgba(13,10,28,.35))"></div></div>
      <div style="position:absolute;left:216px;top:40px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.22em;color:var(--lilac);white-space:nowrap"><span style="width:8px;height:8px;border-radius:50%;background:var(--lilac)"></span>NOW PLAYING</div>
      <div style="position:absolute;left:214px;top:72px;font:400 64px/1 var(--serif);letter-spacing:-.01em;color:var(--ivory);white-space:nowrap">Velvet <i>Hour</i></div>
      <div style="position:absolute;left:216px;top:146px;font:600 28px var(--sans);color:var(--muted);white-space:nowrap">Studio Session · Vol. 09</div>
      <div class="wv" style="position:absolute;right:40px;top:62px;width:120px;height:90px"></div>
      <div style="position:absolute;left:34px;right:34px;top:224px;height:6px;border-radius:3px;background:rgba(245,241,250,.14)"></div>
      <div class="pf" style="position:absolute;left:34px;top:224px;height:6px;border-radius:3px;background:var(--saffron)"></div>
      <div class="kn" style="position:absolute;top:217px;width:20px;height:20px;margin-left:-10px;border-radius:50%;background:var(--ivory);box-shadow:0 0 0 4px rgba(255,181,71,.25), 0 4px 10px rgba(0,0,0,.4)"></div>
      <div class="t0" style="position:absolute;left:34px;top:246px;font:500 20px var(--mono);letter-spacing:.1em;color:var(--muted)">1:24</div>
      <div class="t1" style="position:absolute;right:34px;top:246px;font:500 20px var(--mono);letter-spacing:.1em;color:var(--muted)">−1:38</div>`;
    const wv = big.querySelector(".wv");
    const bars = [0, 1, 2, 3, 4, 5].map(i => { const b = el("div", "abs", wv);
      b.style.cssText = `left:${i * 21}px;top:45px;width:9px;border-radius:5px;background:${i % 2 ? "var(--lilac)" : "var(--ivory)"};`; return b; });
    return { shade, isl, cpt, big, bars, cbars: [...cpt.querySelectorAll(".cb")], cai: cpt.querySelector(".cai"), ai: big.querySelector(".ai"),
      pf: big.querySelector(".pf"), kn: big.querySelector(".kn"), t0: big.querySelector(".t0"), t1: big.querySelector(".t1") };
  },
  frame(k, L, s) {
    if (k.lt < k.d) L.hud(false);
    const lt = k.lt;
    // shape keyframes: dot -> pill -> card -> pill -> dot
    const appear = spring(lt, 0.6, 20);
    const ex = lt < 0.14 ? 0 : spring(lt - 0.14, 0.62, 13);
    const col = ioCubic(clamp((lt - 0.84) / 0.2));
    const gone = iCubic(clamp((lt - (k.d - 0.12)) / 0.12));
    const e = ex * (1 - col);                       // 0 pill .. 1 expanded (overshoots a little)
    const pw = 260 * (0.3 + 0.7 * appear), ph = 76 * (0.6 + 0.4 * appear);
    let w = lerp(pw, 900, e), h = lerp(ph, 300, e), r = lerp(38, 62, clamp(e));
    w *= 1 - 0.75 * gone; h *= 1 - 0.4 * gone;
    s.isl.style.width = w.toFixed(1) + "px"; s.isl.style.height = h.toFixed(1) + "px";
    s.isl.style.left = (540 - w / 2).toFixed(1) + "px"; s.isl.style.borderRadius = Math.min(r, h / 2).toFixed(1) + "px";
    s.isl.style.opacity = (Math.min(clamp(lt / 0.05), 1 - gone)).toFixed(3);
    // contents
    const ce = clamp(e), bigA = clamp((ce - 0.55) / 0.35), cptA = clamp(1 - ce / 0.3) * clamp((lt - 0.04) / 0.08);
    s.big.style.left = ((w - 900) / 2).toFixed(1) + "px";
    s.big.style.top = ((h - 300) / 2 * 0.0).toFixed(1) + "px";
    fx(s.big, bigA, (1 - bigA) * 6, `scale(${(0.94 + 0.06 * bigA).toFixed(4)})`);
    s.big.style.transformOrigin = "50% 0";
    s.cpt.style.left = ((w - 260) / 2).toFixed(1) + "px";
    fx(s.cpt, cptA * (1 - gone));
    // art: live crop of his head
    const [hx, ht, hw, chin] = k.head;
    const hy = (ht + chin) / 2;
    L.frameEl(s.ai); L.frameEl(s.cai);
    const za = 150 / 330; s.ai.style.transform = `translate(${(75 - hx * za).toFixed(1)}px,${(75 - (hy + 60) * za).toFixed(1)}px) scale(${za.toFixed(4)})`;
    const zc = 48 / 210; s.cai.style.transform = `translate(${(24 - hx * zc).toFixed(1)}px,${(24 - hy * zc).toFixed(1)}px) scale(${zc.toFixed(4)})`;
    // waveforms (pure functions of time)
    s.bars.forEach((b, i) => { const v = 0.28 + 0.72 * Math.abs(Math.sin(lt * (7 + i * 1.3) + i * 1.9)) * (0.6 + 0.4 * Math.sin(lt * 3 + i));
      const hh = 14 + 72 * v; b.style.height = hh.toFixed(1) + "px"; b.style.top = (45 - hh / 2).toFixed(1) + "px"; });
    s.cbars.forEach((b, i) => { const v = 0.35 + 0.65 * Math.abs(Math.sin(lt * (8 + i * 1.7) + i * 1.3));
      b.style.height = (8 + 26 * v).toFixed(1) + "px"; b.style.marginTop = (-(8 + 26 * v) / 2).toFixed(1) + "px"; });
    // scrubber runs
    const sec = 84 + lt * 6, tot = 182, fr = sec / tot;
    const bw = 832 * fr;
    s.pf.style.width = bw.toFixed(1) + "px"; s.kn.style.left = (34 + bw).toFixed(1) + "px";
    const f2 = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
    txt(s.t0, f2(sec)); txt(s.t1, "−" + f2(tot - sec));
    // top shade sits the island into the frame
    fx(s.shade, clamp(e) * (1 - gone) * 0.95);
  },
});
