// Calculator: a walnut desk calculator (bone keys, sage operators, one amber equals key) rises beside him, taps out a
// sum key by key, and the amber result lifts up out of its display, growing into a big serif number with a caption.
FX.def("ls_calculator", {
  name: "Calculator", cat: "ui",
  desc: "A walnut desk calculator with bone keys and an amber equals key rises beside him, taps out a sum key by key, and the result lifts out of its display into a big amber number with a caption.",
  use: "Quick maths he is talking about: savings, compounding habits, 'that's X a year', prices, totals and any number reveal.",
  needs: [],
  params: { keys: ["1", "2", "×", "3", "6", "5", "="], result: "4,380", caption: "ideas a year" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -21, -0.5], ["pv-click", 0.16, -20, -0.5], ["pv-click", 0.23, -21, -0.5], ["pv-tick2", 0.3, -20, -0.5], ["pv-click", 0.37, -21, -0.5], ["pv-click", 0.44, -21, -0.5],
    ["pv-click", 0.51, -21, -0.5], ["pv-thump", 0.59, -16, -0.4], ["pv-chime", 0.63, -17, -0.3], ["pv-whip", 0.98, -21, -0.3]],
  setup(L) {
    const P = this.params, KS = 56, G = 10;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:90px;top:1036px;width:302px;height:472px;transform-origin:50% 100%;";
    const layout = [["C", "±", "%", "÷"], ["7", "8", "9", "×"], ["4", "5", "6", "−"], ["1", "2", "3", "+"], ["0", "00", ".", "="]];
    const keys = {};
    let kh = "";
    layout.forEach((row, r) => row.forEach((c, i) => {
      const op = i === 3 || r === 0, eq = c === "=";
      const bg = eq ? "linear-gradient(180deg,#FFAA55,#EE8629)" : op ? "linear-gradient(180deg,#C3D0AC,#9CAD84)" : "linear-gradient(180deg,#F1E6D2,#DCCBAD)";
      kh += `<div class="k" data-c="${c}" style="position:absolute;left:${24 + i * (KS + G)}px;top:${130 + r * (KS + G)}px;width:${KS}px;height:${KS}px;border-radius:50%;background:${bg};
        box-shadow:0 4px 0 ${eq ? "#9A5212" : op ? "#5E6B4E" : "#9C8763"},0 7px 10px rgba(10,6,3,.5),inset 0 1px 0 rgba(255,255,255,.5);display:flex;align-items:center;justify-content:center;
        font:600 24px var(--sans);color:${eq ? "#2A1607" : "#2B2219"}">${c}</div>`; }));
    w.innerHTML = `<div style="position:absolute;inset:0;border-radius:36px;background:linear-gradient(160deg,#3A2D21,#211810 60%,#1A130D);
        box-shadow:0 30px 70px rgba(14,8,3,.6),0 10px 24px rgba(14,8,3,.4),inset 0 1px 0 rgba(255,240,215,.14),inset 0 0 0 1px rgba(246,238,223,.08)">
        <div style="position:absolute;inset:0;border-radius:36px;opacity:.5;background:repeating-linear-gradient(96deg,rgba(255,220,170,.04) 0 2px,transparent 2px 9px)"></div></div>
      <div style="position:absolute;left:24px;top:24px;right:24px;height:90px;border-radius:16px;background:linear-gradient(180deg,#0F0B08,#1A140F);box-shadow:inset 0 3px 8px rgba(0,0,0,.7),0 1px 0 rgba(255,240,215,.1)">
        <div class="ex" style="position:absolute;right:16px;top:12px;font:500 18px var(--mono);letter-spacing:.06em;color:rgba(246,238,223,.45)"></div>
        <div class="dp" style="position:absolute;right:16px;bottom:8px;font:700 40px/1 'SpaceMono',var(--mono);color:#F6EEDF;letter-spacing:.02em">0</div></div>
      ${kh}`;
    w.querySelectorAll(".k").forEach(e => { (keys[e.dataset.c] = keys[e.dataset.c] || []).push(e); });
    const out = el("div", "abs", L.OV);
    out.style.cssText = "left:76px;top:850px;width:520px;height:190px;text-align:left;transform-origin:30% 100%;";
    out.innerHTML = `<div style="position:absolute;left:-60px;top:-40px;width:520px;height:280px;background:radial-gradient(closest-side,rgba(18,11,6,.62),rgba(18,11,6,0));"></div>
      <div class="rn" style="position:relative;font:400 150px/1 var(--serif);color:var(--amber);letter-spacing:-.025em;text-shadow:0 0 40px rgba(255,154,60,.35),0 10px 30px rgba(20,10,3,.5)">${P.result}</div>
      <div class="cp" style="position:relative;margin:-4px 0 0 8px;font:italic 400 44px/1 var(--serif);color:var(--ivory);text-shadow:0 4px 18px rgba(20,10,3,.6)">${P.caption}</div>`;
    // display states after each key
    const states = []; let cur = "", lhs = "", op = "";
    P.keys.forEach((c) => {
      if (c === "=") { states.push([P.result, `${lhs} ${op} ${cur} =`]); return; }
      if ("×÷+−".includes(c)) { lhs = cur; op = c; cur = ""; states.push([lhs, `${lhs} ${op}`]); return; }
      cur += c; states.push([cur, op ? `${lhs} ${op}` : ""]); });
    const q = (c) => w.querySelector(c);
    return { w, keys, states, ex: q(".ex"), dp: q(".dp"), out, rn: out.querySelector(".rn"), cp: out.querySelector(".cp"), seq: P.keys, result: P.result };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.7, 15), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.w, clamp(lt / 0.08) * (1 - ex), ex * 6, `translateY(${((1 - pin) * 90 + ex * 60).toFixed(1)}px) rotate(${((1 - pin) * -4).toFixed(2)}deg)`);
    // key presses
    const T0 = 0.16, DT = 0.07;
    Object.values(s.keys).flat().forEach(e => { e.style.transform = "none"; e.style.filter = "none"; });
    let st = ["0", ""];
    s.seq.forEach((c, i) => {
      const t = lt - (T0 + i * DT);
      if (t >= 0) st = s.states[i];
      const ke = (s.keys[c] || [])[0];
      if (ke && t >= 0 && t < 0.1) { const p = Math.sin(Math.PI * t / 0.1); ke.style.transform = `translateY(${(p * 3).toFixed(2)}px) scale(${(1 - 0.06 * p).toFixed(3)})`; ke.style.filter = `brightness(${(1 - 0.18 * p).toFixed(3)})`; }
    });
    const [cur, expr] = st;
    txt(s.dp, cur); txt(s.ex, expr);
    // result lifts out of the display
    const rt = lt - (T0 + (s.seq.length - 1) * DT) - 0.03;
    const rs = spring(rt, 0.6, 14);
    vis(s.out, rt > 0);
    if (rt > 0) {
      const y = (1 - rs) * 200, sc = lerp(0.3, 1, Math.max(0, rs));
      fx(s.out, clamp(rt / 0.06) * (1 - ex), ex * 8, `translateY(${(y - ex * 30).toFixed(1)}px) scale(${sc.toFixed(4)})`);
      s.cp.style.opacity = clamp((rt - 0.12) / 0.15).toFixed(3);
      s.cp.style.transform = `translateY(${((1 - oCubic(clamp((rt - 0.12) / 0.25))) * 12).toFixed(1)}px)`;
    }
  },
});
