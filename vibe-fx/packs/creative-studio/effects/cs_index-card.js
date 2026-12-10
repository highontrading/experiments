// Index Card: a ruled 3x5 index card flies in and is pinned to the wall among the children's drawings with a brass
// push-pin; a typed note clacks onto its lines, the last word gets a hand-drawn underline, then the card is unpinned.
FX.def("cs_index-card", {
  name: "Index Card", cat: "text",
  desc: "A ruled 3x5 index card with a vermilion header rule flies in and is pinned to the wall among the children's drawings with a brass push-pin; a typed note clacks onto its lines letter by letter and the key word gets a pencil underline before the card is pulled away.",
  use: "Notes to self, reminders, key takeaways, quotes or tips: a small, human, analogue text card that lives in the room.",
  needs: ["cut"],
  params: { lines: ["NOTE TO SELF —", "keep it simple.", "ship it today."] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, -0.6], ["paper", 0.1, -16, -0.6], ["pv-click", 0.18, -15, -0.6], ["pv-typing", 0.26, -19, -0.5], ["pv-tick", 0.8, -22, -0.5], ["paper", 1.0, -19, -0.6]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IB); wrap.style.cssText = "left:36px;top:376px;width:350px;height:214px;transform-origin:311px 22px;";
    const sh = el("div", "abs", wrap); sh.style.cssText = "left:0;top:0;width:350px;height:214px;background:rgba(24,12,4,.55);filter:blur(12px);border-radius:3px;";
    const card = el("div", "abs", wrap);
    const tc = document.createElement("canvas"); tc.width = 350; tc.height = 214; const g = tc.getContext("2d"), r = rng(5150);
    const bg = g.createLinearGradient(0, 0, 350, 214); bg.addColorStop(0, "#FAF4E9"); bg.addColorStop(1, "#EFE5D3"); g.fillStyle = bg; g.fillRect(0, 0, 350, 214);
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "120,90,50" : "255,255,250"},${(r() * 0.05).toFixed(3)})`; g.fillRect(r() * 350, r() * 214, 1 + r(), 1); }
    g.fillStyle = "rgba(228,87,46,.85)"; g.fillRect(0, 48, 350, 2);                      // vermilion header rule
    g.fillStyle = "rgba(47,91,94,.28)"; for (let y = 84; y < 214; y += 34) g.fillRect(0, y, 350, 1.4);   // faint teal ruling
    card.style.cssText = `left:0;top:0;width:350px;height:214px;border-radius:3px;background:url(${tc.toDataURL("image/jpeg", 0.92)}) 0 0/100% 100%;color:#241A12;overflow:hidden;`;
    const L0 = el("div", "abs", card); L0.style.cssText = "left:22px;top:14px;font:700 22px SpaceMono;letter-spacing:.08em;color:#2A1E15;white-space:pre;";
    const L1 = el("div", "abs", card); L1.style.cssText = "left:22px;top:56px;font:400 26px SpaceMono;color:#241A12;white-space:pre;";
    const L2 = el("div", "abs", card); L2.style.cssText = "left:22px;top:90px;font:400 26px SpaceMono;color:#241A12;white-space:pre;";
    const ul = el("div", "abs", card); ul.innerHTML = `<svg width="90" height="20" style="overflow:visible"><path class="u" d="M0 10 C 24 6, 54 14, 86 6" fill="none" stroke="#3A2A1C" stroke-width="3" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="100"/></svg>`;
    ul.style.cssText = "left:110px;top:120px;opacity:.8;";
    const curve = el("div", "abs", card); curve.style.cssText = "left:0;top:0;width:100%;height:100%;background:linear-gradient(180deg,rgba(255,250,240,.0),rgba(60,35,15,.06) 85%,rgba(60,35,15,.14)),linear-gradient(90deg,rgba(60,35,15,.06),rgba(255,244,226,0) 30%,rgba(255,244,226,.12));";
    const caret = el("div", "abs", card); caret.style.cssText = "left:0;top:0;width:14px;height:3px;background:#2A1E15;";
    const pin = el("div", "abs", wrap);
    pin.style.cssText = "left:296px;top:8px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 62% 34%,#FFF0D2,#E3C08A 38%,#A97B42 72%,#6E4E2A);box-shadow:-5px 7px 6px rgba(24,12,4,.5),inset 0 -2px 3px rgba(60,35,12,.4);";
    return { wrap, sh, card, L0, L1, L2, ul, u: ul.querySelector(".u"), caret, pin, lines: P.lines };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    // fly in (from lower-left, slightly toward camera) and slap onto the wall
    const fly = oCubic(clamp(lt / 0.18));
    const slap = lt > 0.18 ? Math.exp(-(lt - 0.18) * 14) * Math.sin((lt - 0.18) * 40) : 0;
    const out = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    const z = (1 - fly) * 0.5 + out * 0.25;                         // "toward camera" scale
    const tx = (1 - fly) * -260 - out * 420, ty = (1 - fly) * 220 - out * 60;
    const rot = -3 + (1 - fly) * -14 + slap * 2 - out * 12;
    s.wrap.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(1 + z + slap * 0.015).toFixed(4)})`;
    s.wrap.style.opacity = clamp(lt / 0.05).toFixed(3);
    // shadow: far & soft in flight, tight once pinned
    const lift = (1 - fly) + out;
    s.sh.style.transform = `translate(${(-8 - 30 * lift).toFixed(1)}px,${(10 + 40 * lift).toFixed(1)}px)`;
    s.sh.style.filter = `blur(${(8 + 18 * lift).toFixed(1)}px)`; s.sh.style.opacity = (0.75 - 0.35 * lift).toFixed(3);
    // pin pushes in
    const pp = clamp((lt - 0.16) / 0.08);
    const pinOn = pp > 0 && out < 0.2;
    s.pin.style.display = pinOn ? "block" : "none";
    s.pin.style.transform = `translate(${((1 - oCubic(pp)) * 30).toFixed(1)}px,${((1 - oCubic(pp)) * -40).toFixed(1)}px) scale(${(1 + (1 - pp) * 0.6).toFixed(3)})`;
    // typing: chars at a steady clack with tiny irregularity
    const all = s.lines.join("\n"), T0 = 0.22, CPS = 84;
    const n = Math.max(0, Math.floor((lt - T0) * CPS));
    let rem = n; const parts = s.lines.map(l => { const t = l.slice(0, Math.max(0, rem)); rem -= l.length + 1; return t; });
    txt(s.L0, parts[0]); txt(s.L1, parts[1]); txt(s.L2, parts[2]);
    // caret follows the current line
    const li = parts[2].length ? 2 : parts[1].length ? 1 : 0, cw = li === 0 ? 14.6 : 15.6;
    const tops = [40, 86, 120];
    const typing = n > 0 && n < all.length;
    s.caret.style.display = typing ? "block" : "none";
    s.caret.style.transform = `translate(${(22 + parts[li].length * cw).toFixed(1)}px,${tops[li]}px)`;
    // each keystroke nudges the card a hair (strike impact)
    const strike = typing ? Math.max(0, 1 - ((lt - T0) * CPS - n) * 3) : 0;
    s.card.style.transform = `translateY(${(strike * 0.8).toFixed(2)}px)`;
    // underline under "today"
    const up = clamp((lt - 0.8) / 0.12);
    s.u.setAttribute("stroke-dashoffset", (100 * (1 - oCubic(up))).toFixed(1));
    s.ul.style.left = "146px"; s.ul.style.top = "120px";
  },
});
