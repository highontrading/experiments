// Gate Jump: the film slips in the projector gate: the picture judders, then rolls up through one whole frame so the
// black frame line and the rounded corners of the next frame sweep across, with vertical smear and lamp flicker,
// then it catches the claw and locks back with a damped gate-weave settle.
FX.def("cs_gate-jump", {
  name: "Gate Jump", cat: "camera",
  desc: "The film slips in the projector gate: the picture judders, then rolls up through a whole frame so the black frame line and the rounded corners of the next frame sweep across with vertical smear and lamp flicker, before the claw catches and it locks back with a damped gate-weave settle.",
  use: "Glitch-free analogue transitions, 'wait, what?' beats, rewinds of thought, or a film-flavoured reset between ideas.",
  needs: [],
  pre: 0.0, post: 0.08,
  sfx: [["pv-tick2", 0.0, -20], ["pv-reverse", 0.1, -19], ["pv-whoosh", 0.18, -18], ["pv-click", 0.78, -14], ["pv-thump", 0.8, -16], ["pv-tick", 0.9, -24]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg"); svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<filter id="csGateBlur" x="0" y="-5%" width="100%" height="110%"><feGaussianBlur class="gb" stdDeviation="0 0"/></filter>`;
    L.OV.appendChild(svg);
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;overflow:hidden;background:#0E0907;";
    const strip = el("div", "abs", root); strip.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const FL = 120;
    const imgs = [], lines = [];
    for (let i = -1; i <= 1; i++) {
      const im = el("div", "abs", strip); im.style.cssText = `left:0;top:${i * (1920 + FL)}px;width:1080px;height:1920px;border-radius:26px;overflow:hidden;`;
      const pic = el("div", "abs", im); pic.style.cssText = "inset:0;";
      imgs.push(pic);
      // frame line: film base between frames, with faint scratches and a hint of edge print
      const ln = el("div", "abs", strip);
      ln.style.cssText = `left:0;top:${i * (1920 + FL) + 1920}px;width:1080px;height:${FL}px;background:linear-gradient(180deg,#120C09,#1C130E 50%,#120C09);`;
      ln.innerHTML = `<div style="position:absolute;left:0;right:0;top:${FL / 2 - 1}px;height:1px;background:rgba(255,214,170,.06)"></div>
        <div style="position:absolute;left:90px;top:${FL / 2 - 12}px;font:500 20px var(--mono);letter-spacing:.3em;color:rgba(228,87,46,.55)">▸ 24  ·  KD 7219</div>`;
      lines.push(ln);
    }
    // projector gate: soft aperture edge + warm lamp hot-spot
    const gate = el("div", "abs", root);
    gate.style.cssText = "inset:0;background:radial-gradient(75% 60% at 50% 48%,rgba(255,226,180,.10),rgba(255,226,180,0) 60%),radial-gradient(120% 90% at 50% 50%,rgba(0,0,0,0) 58%,rgba(14,8,4,.6) 100%);";
    const flick = el("div", "abs", root); flick.style.cssText = "inset:0;background:#120A05;";
    return { root, strip, imgs, lines, gate, flick, gb: svg.querySelector(".gb"), FL };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d - 0.06;
    vis(s.root, live); if (!live) return;
    const P = 1920 + s.FL;
    // judder (0..0.2) -> roll one full frame (0.2..0.62) -> damped settle -> a second, smaller slip (0.84..0.98)
    // that the claw catches and pulls back into register -> visible gate weave decaying to rest by the end
    const r = rng(k.F * 7 + 3);
    const jud = lt < 0.2 ? (Math.sin(lt * 80) * 9 + (r() - 0.5) * 8) * clamp(lt / 0.05) : 0;
    const rp = clamp((lt - 0.2) / 0.42);
    const roll = ioCubic(rp) * P;
    const T2 = 0.84, slip = lt < T2 ? 0 : lt < T2 + 0.14 ? iCubic(clamp((lt - T2) / 0.14)) * 0.34 * P
      : 0.34 * P * Math.exp(-(lt - T2 - 0.14) * 14) * Math.cos((lt - T2 - 0.14) * 18);
    const vel = Math.max(Math.abs(ioCubic(clamp(rp + 0.02)) - ioCubic(clamp(rp - 0.02))) / 0.04 * P / 0.42,
      lt > T2 && lt < T2 + 0.3 ? Math.abs(slip - (lt < T2 + 0.14 ? iCubic(clamp((lt - 0.02 - T2) / 0.14)) * 0.34 * P : 0.34 * P * Math.exp(-(lt - 0.02 - T2 - 0.14) * 14) * Math.cos((lt - 0.02 - T2 - 0.14) * 18))) / 0.02 : 0);
    const ta = lt - 0.62, tb = lt - (T2 + 0.14);
    const weaveY = (ta > 0 ? Math.sin(ta * 30) * Math.exp(-ta * 6) * 14 : 0) + (tb > 0 ? Math.sin(tb * 26) * Math.exp(-tb * 5) * 10 : 0);
    const weaveX = (lt > 0.2 ? (r() - 0.5) * 3 : 0) * (1 - clamp((lt - (d - 0.2)) / 0.14));
    const off = (((roll + jud + weaveY + slip) % P) + P) % P;
    const offS = off > P / 2 ? off - P : off;
    s.strip.style.transform = `translate(${weaveX.toFixed(2)}px,${(-offS).toFixed(2)}px)`;
    s.imgs.forEach(pic => L.frameEl(pic));
    const blur = Math.min(11, vel / 420);
    s.gb.setAttribute("stdDeviation", `0 ${blur.toFixed(2)}`);
    s.imgs.forEach(pic => pic.style.filter = blur > 0.3 ? "url(#csGateBlur)" : "none");
    // lamp flicker: strongest while slipping, decays after the lock
    const pulse = Math.abs(weaveY) / 14;
    const fl = ((lt < 0.62 || (lt > T2 && lt < T2 + 0.14)) ? 0.12 + 0.18 * r() : (0.06 + 0.16 * pulse) * r() + 0.1 * pulse) * clamp(lt / 0.06) * (1 - clamp((lt - (d - 0.16)) / 0.1));
    s.flick.style.opacity = fl.toFixed(3);
    const gA = clamp(lt / 0.1) * (1 - clamp((lt - (d - 0.32)) / 0.24));
    s.gate.style.opacity = gA.toFixed(3);
    s.imgs.forEach(pic => pic.parentNode.style.borderRadius = (26 * gA).toFixed(1) + "px");
  },
});
