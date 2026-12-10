// Wi-Fi Card: a framed guest Wi-Fi card (network, password, QR) stands on the sideboard like a printed house card;
// the camera leans in, the QR is scanned and an amber tick confirms.
FX.def("ls_wifi-card", {
  name: "Wi-Fi Card", cat: "ui",
  desc: "A walnut-framed, letterpressed guest Wi-Fi card pops up on the sideboard like a printed house card; the camera leans in, scan brackets lock onto its QR code, a light sweeps across it and an amber 'Connected' tick lands.",
  use: "Links, resources, 'scan this', join-my-community or 'get access' moments, and any call to action that should feel hospitable.",
  needs: ["cut"],
  params: { network: "LampHour_Guest", password: "slowevenings" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop2", 0.0, -19, -0.3], ["pv-thump", 0.08, -22, -0.3], ["pv-whoosh", 0.12, -24], ["pv-tick", 0.44, -21, -0.3], ["pv-shimmer", 0.5, -22, -0.3], ["pv-chime", 0.74, -19, -0.3], ["pv-whip", 1.0, -21]],
  CX: 380, BOT: 924, W: 196, H: 262,
  setup(L) {
    const P = this.params, { CX, BOT, W, H } = this;
    // pseudo QR (21x21 with finder patterns)
    const N = 21, r = rng(2121); let cells = "";
    const finder = (x, y) => (x < 7 && y < 7) || (x >= N - 7 && y < 7) || (x < 7 && y >= N - 7);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      let on;
      if (finder(x, y)) { const fx_ = x >= N - 7 ? x - (N - 7) : x, fy = y >= N - 7 ? y - (N - 7) : y;
        on = fx_ === 0 || fy === 0 || fx_ === 6 || fy === 6 || (fx_ >= 2 && fx_ <= 4 && fy >= 2 && fy <= 4); }
      else if ((x === 7 || y === 7) && (x < 8 || y < 8 || x > N - 9)) on = false;
      else on = r() < 0.48;
      if (on) cells += `<rect x="${x}" y="${y}" width="1.02" height="1.02"/>`; }
    const w = el("div", "abs", L.IB);
    w.style.cssText = `left:${CX - W / 2}px;top:${BOT - H}px;width:${W}px;height:${H}px;transform-origin:50% 100%;`;
    w.innerHTML = `
      <div style="position:absolute;left:10px;right:-6px;bottom:-8px;height:16px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,10,3,.6),rgba(20,10,3,0))"></div>
      <div style="position:absolute;inset:0;border-radius:5px;background:linear-gradient(135deg,#6A4329,#3E2618 55%,#2A190F);
        box-shadow:10px 8px 16px rgba(20,10,3,.45),inset 0 1px 0 rgba(255,220,180,.3),inset 0 0 0 1px rgba(0,0,0,.35)"></div>
      <div class="cd" style="position:absolute;left:11px;top:11px;right:11px;bottom:11px;border-radius:2px;color:#2B2219;overflow:hidden;
        background:linear-gradient(160deg,#FBF5E8,#F0E5CF);box-shadow:inset 0 1px 4px rgba(60,30,10,.3)">
        <div style="position:absolute;left:0;right:0;top:12px;text-align:center;font:500 9px var(--mono);letter-spacing:.32em;color:rgba(43,34,25,.6)">WELCOME HOME</div>
        <div style="position:absolute;left:0;right:0;top:24px;text-align:center;font:400 34px/1 var(--serif);font-style:italic">Wi‑Fi</div>
        <div style="position:absolute;left:24px;right:24px;top:62px;height:1px;background:rgba(43,34,25,.25)"></div>
        <div style="position:absolute;left:14px;top:70px;font:500 8px var(--mono);letter-spacing:.2em;color:rgba(43,34,25,.55)">NETWORK</div>
        <div style="position:absolute;left:14px;top:81px;font:700 12px var(--mono);letter-spacing:.02em">${P.network}</div>
        <div style="position:absolute;left:14px;top:100px;font:500 8px var(--mono);letter-spacing:.2em;color:rgba(43,34,25,.55)">PASSWORD</div>
        <div style="position:absolute;left:14px;top:111px;font:700 12px var(--mono);letter-spacing:.02em">${P.password}</div>
        <svg class="qr" width="84" height="84" viewBox="-1 -1 23 23" style="position:absolute;left:46px;top:134px" fill="#2B2219" shape-rendering="crispEdges">${cells}</svg>
        <div class="sw" style="position:absolute;left:46px;top:134px;width:84px;height:6px;background:linear-gradient(180deg,rgba(255,154,60,0),rgba(255,154,60,.9),rgba(255,154,60,0));opacity:0"></div>
        <div style="position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,rgba(255,170,90,.16),rgba(255,170,90,0) 45%,rgba(40,20,8,.16))"></div>
        <div style="position:absolute;left:0;right:0;bottom:8px;text-align:center;font:500 7.5px var(--mono);letter-spacing:.28em;color:rgba(43,34,25,.5)">SCAN TO JOIN</div>
      </div>
      <svg class="br" width="120" height="120" viewBox="0 0 120 120" style="position:absolute;left:39px;top:136px;overflow:visible" fill="none" stroke="#F6EEDF" stroke-width="3" stroke-linecap="round">
        <path d="M2 22 V2 H22"/><path d="M98 2 H118 V22"/><path d="M118 98 V118 H98"/><path d="M22 118 H2 V98"/></svg>
      <div class="ok" style="position:absolute;left:50%;top:-58px;transform:translateX(-50%);display:flex;align-items:center;gap:8px;padding:8px 14px 8px 8px;border-radius:999px;white-space:nowrap;
        background:rgba(26,19,13,.78);border:1px solid rgba(246,238,223,.2);box-shadow:0 10px 24px rgba(20,10,3,.45);font:600 14px var(--sans);color:var(--ivory)">
        <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#FF9A3C"/><path class="tk" d="M7 12.5 L10.5 16 L17 9" fill="none" stroke="#2B2219" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="16" stroke-dashoffset="16"/></svg>Connected</div>`;
    return { w, br: w.querySelector(".br"), sw: w.querySelector(".sw"), ok: w.querySelector(".ok"), tk: w.querySelector(".tk") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const ex = clamp((lt - (d - 0.18)) / 0.18), exE = iCubic(ex);
    // card pops up on the sideboard (hinged at its foot)
    const pin = spring(lt, 0.55, 15);
    fx(s.w, clamp(pin * 2) * (1 - exE), 0, `perspective(900px) rotateX(${((1 - pin) * 70 + exE * 70).toFixed(2)}deg) rotate(-1.5deg)`);
    // camera leans in to read it, and back
    const cp = Math.min(ioCubic(clamp((lt - 0.06) / 0.36)), 1 - ioCubic(clamp((lt - (d - 0.3)) / 0.3)));
    L.cam({ s: 1 + 0.42 * cp, ox: 380, oy: 790, x: 100 * cp, y: 120 * cp });
    // scan brackets lock on
    const bp = oExpo(clamp((lt - 0.4) / 0.2));
    s.br.style.opacity = (bp * (1 - clamp((lt - 0.86) / 0.1))).toFixed(3);
    s.br.style.transformOrigin = "60px 60px"; s.br.style.transform = `scale(${(1.5 - 0.5 * bp).toFixed(3)})`;
    const sw = clamp((lt - 0.48) / 0.26);
    s.sw.style.opacity = (Math.sin(Math.PI * sw)).toFixed(3); s.sw.style.transform = `translateY(${(sw * 78).toFixed(1)}px)`;
    const op = spring(lt - 0.74, 0.55, 18);
    s.ok.style.opacity = clamp(op * 2).toFixed(3);
    s.ok.style.transform = `translateX(-50%) translateY(${((1 - op) * 14).toFixed(1)}px) scale(${(0.8 + 0.2 * op).toFixed(3)})`;
    s.tk.setAttribute("stroke-dashoffset", (16 * (1 - oCubic(clamp((lt - 0.78) / 0.14)))).toFixed(1));
  },
});
