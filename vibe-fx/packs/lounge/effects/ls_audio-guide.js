// Audio Guide: a museum audio-guide stop number appears on the wall beneath a gallery frame; a walnut handset
// keys in 1-2 and plays track 12 with a live waveform.
FX.def("ls_audio-guide", {
  name: "Audio Guide", cat: "ui",
  desc: "A brass museum audio-guide stop '12' appears on the wall beneath the big gallery print, and a walnut audio-guide handset rises beside him, keys in 1-2 and plays the track with a moving waveform and timecode.",
  use: "Explainers, walkthroughs, 'let me give you the tour' moments, or numbering a tip as if it were an exhibit.",
  needs: ["cut"],
  params: { stop: "12", title: "The Lounge, Evening", meta: "Untitled · 2026" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop2", 0.0, -19, -0.3], ["pv-swipe", 0.06, -21, -0.5], ["pv-click", 0.3, -18, -0.5], ["pv-click", 0.42, -18, -0.5], ["pv-tick", 0.54, -20, -0.5], ["pv-glow", 0.58, -23], ["pv-whip", 0.98, -20, -0.4]],
  setup(L) {
    const P = this.params;
    // wall placard under frame C (x255-475, bottom 695)
    const plq = el("div", "abs", L.IB);
    plq.style.cssText = "left:292px;top:712px;width:156px;height:68px;border-radius:4px;background:linear-gradient(180deg,#F7F0E2,#E9DEC8);transform-origin:50% 0;filter:blur(.35px);" +
      "box-shadow:6px 10px 14px rgba(20,10,3,.38),1px 2px 3px rgba(20,10,3,.3);display:flex;align-items:center;gap:10px;padding:0 10px;";
    plq.innerHTML = `<div style="width:48px;height:48px;border-radius:50%;flex:none;background:radial-gradient(circle at 35% 30%,#FFF0D2,#E3C48E 45%,#9C7440);display:flex;align-items:center;justify-content:center;box-shadow:inset 0 1px 1px rgba(255,255,255,.6),0 2px 3px rgba(20,10,3,.35)">
        <span style="font:400 30px/1 var(--serif);color:#2B2219">${P.stop}</span></div>
      <div style="line-height:1.1;color:#2B2219">
        <svg width="26" height="20" viewBox="0 0 26 20"><path d="M4 14 V11 A9 9 0 0 1 22 11 V14" fill="none" stroke="#2B2219" stroke-width="2"/><rect x="2" y="12" width="5" height="7" rx="1.5" fill="#2B2219"/><rect x="19" y="12" width="5" height="7" rx="1.5" fill="#2B2219"/></svg>
        <div style="font:500 11px var(--mono);letter-spacing:.16em">AUDIO STOP</div></div>`;
    // handset
    const hs = el("div", "abs", L.OV);
    hs.style.cssText = "left:78px;top:1060px;width:246px;height:430px;border-radius:44px;transform-origin:50% 100%;" +
      "background:linear-gradient(160deg,#3A2A1D 0%,#22170F 45%,#140D08 100%);border:1px solid rgba(246,238,223,.14);" +
      "box-shadow:0 34px 70px rgba(20,10,3,.6),0 10px 22px rgba(20,10,3,.4),inset 0 1px 0 rgba(255,236,205,.18),inset 0 -2px 6px rgba(0,0,0,.4);";
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "◀", "0", "▶"];
    hs.innerHTML = `
      <div style="position:absolute;left:93px;top:20px;width:60px;height:8px;border-radius:4px;background:repeating-linear-gradient(90deg,#0B0705 0 4px,transparent 4px 7px)"></div>
      <div class="scr" style="position:absolute;left:18px;top:42px;width:210px;height:150px;border-radius:20px;overflow:hidden;
        background:linear-gradient(180deg,#F4E9D3,#E6D6B8);box-shadow:inset 0 2px 6px rgba(20,10,3,.35);color:#2B2219">
        <div style="position:absolute;left:16px;top:14px;font:500 12px var(--mono);letter-spacing:.2em;color:rgba(43,34,25,.6)">STOP</div>
        <div style="position:absolute;right:14px;top:12px;display:flex;align-items:center;gap:6px;font:500 12px var(--mono);letter-spacing:.14em;color:rgba(43,34,25,.6)"><span class="pd" style="width:7px;height:7px;border-radius:50%;background:#FF9A3C"></span><span class="st">READY</span></div>
        <div class="num" style="position:absolute;left:14px;top:30px;font:400 64px/1 var(--serif);letter-spacing:-.01em">––</div>
        <div class="ttl" style="position:absolute;left:96px;top:44px;width:104px;font:400 19px/1.05 var(--serif);font-style:italic">${P.title}</div>
        <canvas class="wv" width="380" height="56" style="position:absolute;left:14px;top:98px;width:182px;height:28px"></canvas>
        <div style="position:absolute;left:16px;right:16px;top:132px;display:flex;justify-content:space-between;font:500 11px var(--mono);letter-spacing:.1em;color:rgba(43,34,25,.6)"><span class="tc">0:00</span><span>1:24</span></div>
      </div>
      <div style="position:absolute;left:22px;top:210px;width:202px;display:grid;grid-template-columns:repeat(3,1fr);gap:9px 12px">
        ${keys.map((k, i) => `<div class="ky" style="height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;
          background:linear-gradient(180deg,#2E2219,#1A120C);border:1px solid rgba(246,238,223,.12);box-shadow:0 3px 0 #0B0705,inset 0 1px 0 rgba(255,236,205,.12);
          font:${i > 8 && i !== 10 ? "400 15px" : "500 20px"} var(--mono);color:var(--bone)">${k}</div>`).join("")}
      </div>`;
    return { plq, hs, num: hs.querySelector(".num"), st: hs.querySelector(".st"), pd: hs.querySelector(".pd"), wv: hs.querySelector(".wv"),
      tc: hs.querySelector(".tc"), ky: [...hs.querySelectorAll(".ky")], ttl: hs.querySelector(".ttl") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    // placard swings in on its hanging point
    const pp = spring(lt, 0.5, 16);
    fx(s.plq, clamp(pp * 2) * (1 - exE), 0, `rotate(${((1 - pp) * 9).toFixed(2)}deg) scale(${(0.85 + 0.15 * pp - 0.1 * exE).toFixed(3)})`);
    // handset rises from below
    const hp = spring(lt - 0.05, 0.68, 14);
    fx(s.hs, clamp(hp * 1.6) * (1 - exE), exE * 5, `translateY(${((1 - hp) * 260 + exE * 120).toFixed(1)}px) rotate(${(-3 + (1 - hp) * -6).toFixed(2)}deg)`);
    // key presses: 1, 2, then play
    const press = (i, t0) => { const u = lt - t0; const a = u > 0 && u < 0.12 ? Math.sin(Math.PI * u / 0.12) : 0;
      const kk = s.ky[i]; kk.style.transform = `translateY(${(a * 3).toFixed(2)}px)`; kk.style.boxShadow = `0 ${(3 - a * 3).toFixed(1)}px 0 #0B0705,inset 0 1px 0 rgba(255,236,205,.12)`;
      return u > 0; };
    const k1 = press(0, 0.3), k2 = press(1, 0.42), kp = press(11, 0.54);
    s.ky[11].style.background = kp ? "linear-gradient(180deg,#FFB061,#E07F26)" : "linear-gradient(180deg,#2E2219,#1A120C)";
    s.ky[11].style.color = kp ? "#2B2219" : "var(--bone)";
    txt(s.num, k2 ? this.params.stop : k1 ? "1–" : "––");
    txt(s.st, kp ? "PLAYING" : "READY");
    s.pd.style.opacity = kp ? (0.55 + 0.45 * Math.sin(lt * 18)).toFixed(2) : "0.4";
    s.ttl.style.opacity = clamp((lt - 0.46) / 0.12).toFixed(3);
    // waveform: past part ink, future faint, playhead amber
    const c = s.wv.getContext("2d"); c.clearRect(0, 0, 380, 56);
    const N = 38, prog = kp ? clamp((lt - 0.54) / 1.1) + 0.02 : 0, r = rng(808);
    for (let i = 0; i < N; i++) { const base = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.7) * 0.6 + (r() - .5) * 0.8);
      const live = kp && i / N < prog + 0.08 ? 0.8 + 0.2 * Math.sin(lt * 20 + i) : 1;
      const h = Math.max(4, base * 50 * live), x = i * 10;
      c.fillStyle = i / N <= prog ? "rgba(43,34,25,.9)" : "rgba(43,34,25,.28)";
      c.beginPath(); c.roundRect ? c.roundRect(x, 28 - h / 2, 6, h, 3) : c.rect(x, 28 - h / 2, 6, h); c.fill(); }
    if (kp) { c.fillStyle = "#FF9A3C"; c.fillRect(prog * 380 - 1.5, 0, 3, 56); }
    const secs = kp ? Math.floor((lt - 0.54) * 30) : 0;
    txt(s.tc, `0:${String(Math.min(59, secs)).padStart(2, "0")}`);
  },
});
