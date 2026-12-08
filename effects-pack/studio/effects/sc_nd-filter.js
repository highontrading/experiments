// ND Filter: a square smoked-glass ND filter slides across the lens; the exposure drops in third-stop clicks to -2 EV with a
// camera-style meter (copper needle) and a big stop counter, then the glass slides away and the exposure returns.
FX.def("sc_nd-filter", {
  name: "ND Filter", cat: "camera",
  desc: "A square smoked-glass ND filter glides across the lens, the whole shot darkens in third-stop clicks to minus two stops while a camera meter and a big stop counter follow it, then the glass slides off and the light comes back.",
  use: "Filmmaking tips, moody beats, 'turn it down' moments or any time you want to dim the scene with real-camera flavour.",
  needs: [],
  params: { stops: 2, label: "ND 0.6" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0.5], ["pv-glass", 0.14, -19, 0.2], ["pv-tick", 0.39, -21, -0.2], ["pv-tick2", 0.48, -21, -0.2], ["pv-click", 0.57, -16, -0.1], ["pv-whip", 0.9, -18, -0.4]],
  setup(L) {
    const P = this.params;
    // the glass plate (TOP: it sits on the lens, over everything)
    const plate = el("div", "abs", L.TOP);
    plate.style.cssText = "left:0;top:-160px;width:1420px;height:2240px;transform-origin:50% 50%;";
    plate.innerHTML = `
      <div class="gl" style="position:absolute;inset:0;border-radius:18px;background:linear-gradient(115deg,rgba(26,32,40,.10),rgba(26,32,40,.04) 40%,rgba(26,32,40,.12));"></div>
      <div class="sh" style="position:absolute;inset:0;border-radius:18px;background:linear-gradient(118deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.10) 38%,rgba(255,255,255,0) 46%,rgba(255,255,255,0) 62%,rgba(255,255,255,.06) 66%,rgba(255,255,255,0) 70%);"></div>
      <div style="position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,rgba(255,255,255,.2),rgba(255,255,255,.85) 45%,rgba(255,255,255,.3));box-shadow:0 0 18px rgba(255,255,255,.35)"></div>
      <div style="position:absolute;left:4px;top:0;bottom:0;width:40px;background:linear-gradient(90deg,rgba(255,255,255,.14),rgba(255,255,255,0))"></div>
      <div style="position:absolute;right:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,rgba(255,255,255,.3),rgba(255,255,255,.75) 55%,rgba(255,255,255,.2))"></div>
      <div style="position:absolute;right:4px;top:0;bottom:0;width:40px;background:linear-gradient(270deg,rgba(255,255,255,.12),rgba(255,255,255,0))"></div>
      <div style="position:absolute;left:46px;top:1640px;transform:rotate(-90deg);transform-origin:0 0;font:700 22px var(--mono);letter-spacing:.3em;color:rgba(245,247,246,.7);white-space:nowrap">${P.label} · ${P.stops} STOP · NEUTRAL DENSITY</div>`;
    // readout (top-left free area)
    const rd = el("div", "abs", L.TOP);
    rd.style.cssText = "left:72px;top:400px;width:560px;color:var(--ivory);";
    const ticks = [-3, -2, -1, 0, 1, 2, 3].map((v, i) => `<div style="position:absolute;left:${i * 80}px;top:0;width:2px;height:${v === 0 ? 30 : 22}px;background:rgba(245,247,246,${v === 0 ? .95 : .6})"></div>
      <div style="position:absolute;left:${i * 80 - 30}px;top:40px;width:62px;text-align:center;font:500 20px var(--mono);color:rgba(245,247,246,.72)">${v > 0 ? "+" + v : v < 0 ? "−" + (-v) : "0"}</div>`).join("");
    const minor = [...Array(19)].map((_, i) => `<div style="position:absolute;left:${i * 80 / 3 + 0.5}px;top:6px;width:1px;height:10px;background:rgba(245,247,246,.4)"></div>`).join("");
    rd.innerHTML = `
      <div class="lb" style="display:flex;align-items:center;gap:14px;font:500 21px var(--mono);letter-spacing:.2em;color:rgba(245,247,246,.82)">
        <span style="width:9px;height:9px;border-radius:50%;background:var(--ivory)"></span>FILTER IN · ${P.label}</div>
      <div style="display:flex;align-items:baseline;gap:18px;margin-top:6px">
        <div class="v serif" style="font-size:190px;line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--ivory)">0.0</div>
        <div class="serif" style="font-size:64px;font-style:italic;color:rgba(245,247,246,.85)">stops</div></div>
      <div class="sc" style="position:relative;margin-top:22px;height:70px;width:482px">${minor}${ticks}
        <div class="nd" style="position:absolute;left:239px;top:-14px;width:4px;height:44px;border-radius:2px;background:var(--copper);box-shadow:0 0 0 2px rgba(18,24,32,.35)"></div></div>
      <div style="margin-top:10px;font:500 20px var(--mono);letter-spacing:.18em;color:rgba(245,247,246,.66)">F/2.8 · 1/50 · ISO 100</div>`;
    return { plate, sh: plate.querySelector(".sh"), rd, v: rd.querySelector(".v"), nd: rd.querySelector(".nd"), lb: rd.querySelector(".lb") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, st = this.params.stops;
    // plate travel: right -> covering -> off left
    const pin = oQuint(clamp(lt / 0.34)), pout = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    const x = lerp(1110, -170, pin) + lerp(0, -1700, pout) + Math.sin(clamp(lt / 0.5) * Math.PI) * 6;
    const cover = clamp(pin * 1.06) * (1 - pout);
    // exposure under the glass: one stop as it arrives, then third-stop clicks to the full value once it seats
    let pev = -(st / 2);
    for (let i = 1; i <= 3; i++) pev -= (st / 2) / 3 * oCubic(clamp((lt - (0.3 + i * 0.09)) / 0.04));
    const b = Math.pow(2, pev * 0.85);   // perceptual: keep the shadows readable
    s.plate.style.backdropFilter = s.plate.style.webkitBackdropFilter = `brightness(${b.toFixed(3)}) contrast(1.06) saturate(.92)`;
    const ev = pev * clamp(pin * 1.15) * (1 - pout), shown = Math.round(ev * 3) / 3;
    s.plate.style.transform = `translateX(${x.toFixed(1)}px) rotate(-2.5deg)`;
    s.plate.style.display = (lt < -0.001 || pout >= 1) ? "none" : "block";
    s.sh.style.transform = `translateX(${(lt * 60).toFixed(1)}px)`;
    if (cover > 0.5) L.wm(true);
    // readout
    const ra = clamp((lt - 0.16) / 0.18), rex = clamp((lt - (d - 0.3)) / 0.12);
    fx(s.rd, oCubic(ra) * (1 - iCubic(rex)), 0, `translateY(${((1 - oExpo(ra)) * 24 - iCubic(rex) * 20).toFixed(1)}px)`);
    const val = Math.abs(shown) < 0.01 ? "0.0" : "−" + Math.abs(shown).toFixed(1);
    txt(s.v, val);
    // copper needle eases to the value (80px per stop)
    let nv = -(st / 2) * clamp(pin * 1.15);
    for (let i = 1; i <= 3; i++) nv -= (st / 2) / 3 * oBack(clamp((lt - (0.3 + i * 0.09)) / 0.07), 2.4);
    nv *= 1 - pout;
    const needle = nv;
    s.nd.style.transform = `translateX(${(needle * 80).toFixed(1)}px)`;
  },
});
