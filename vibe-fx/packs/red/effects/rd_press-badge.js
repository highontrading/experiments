// Press Badge: an ivory press pass on an ink lanyard swings in round his neck like a pendulum, twists on its clip and
// settles on his chest; then it is lifted away. The pass carries his ID photo, a champagne foil seal and a barcode.
FX.def("rd_press-badge", {
  name: "Press Badge", cat: "ui",
  desc: "An ivory press pass on an ink lanyard swings in around his neck like a pendulum, twists on its metal clip and settles on his chest, complete with his ID photo, a champagne foil seal and a barcode.",
  use: "Behind-the-scenes, event and launch content, or any 'access granted' moment that introduces who someone is.",
  needs: ["head"],
  params: { role: "Press", name: "R. Noir", event: "Paris · SS27", id: "Nº 0427" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17, -0.4], ["pv-swipe", 0.24, -21, 0.3], ["pv-click", 0.3, -17], ["pv-tick2", 0.52, -23, -0.2], ["pv-pop", 0.62, -22], ["pv-whip", 1.0, -19]],
  setup(L) {
    const P = this.params;
    const svg = $(`<svg class="abs" width="1080" height="1920" style="left:0;top:0;overflow:visible">
      <path class="sl" fill="none" stroke="#0B0708" stroke-width="22" stroke-linecap="butt"/>
      <path class="sr" fill="none" stroke="#0B0708" stroke-width="22" stroke-linecap="butt"/>
      <path class="hl" fill="none" stroke="rgba(242,237,227,.22)" stroke-width="1.5" stroke-dasharray="6 5"/>
      <path class="hr" fill="none" stroke="rgba(242,237,227,.22)" stroke-width="1.5" stroke-dasharray="6 5"/></svg>`);
    L.IF.appendChild(svg);
    const BW = 300, BH = 430;
    const rig = el("div", "abs", L.IF);
    rig.style.cssText = `left:0;top:0;width:${BW}px;height:${BH + 60}px;transform-origin:${BW / 2}px 0px;`;
    // metal clip
    const clip = el("div", "abs", rig);
    clip.style.cssText = `left:${BW / 2 - 22}px;top:0;width:44px;height:64px;border-radius:10px;background:linear-gradient(90deg,#8E7A55,#E6CF9F 45%,#B89A63 60%,#6E5B3A);box-shadow:0 6px 12px rgba(20,0,4,.45);`;
    const card = el("div", "abs paper", rig);
    card.style.cssText += `left:0;top:46px;width:${BW}px;height:${BH}px;border-radius:18px;overflow:hidden;box-shadow:0 30px 60px rgba(20,0,4,.55), 0 8px 18px rgba(20,0,4,.35);`;
    card.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:0;height:74px;background:#0B0708;display:flex;align-items:center;justify-content:space-between;padding:0 22px;">
        <span style="font:700 18px var(--mono);letter-spacing:.28em;color:#F2EDE3">ACCESS</span>
        <span style="font:500 18px var(--mono);letter-spacing:.2em;color:#E6CF9F">ALL AREAS</span></div>
      <div style="position:absolute;left:${BW / 2 - 13}px;top:20px;width:26px;height:9px;border-radius:5px;background:#2A060B;box-shadow:inset 0 1px 2px rgba(0,0,0,.6)"></div>
      <div class="ph" style="position:absolute;left:22px;top:98px;width:118px;height:146px;border-radius:8px;background-color:#2A060B;"></div>
      <div style="position:absolute;left:156px;top:98px;right:20px;font:500 15px/1.5 var(--mono);letter-spacing:.16em;color:rgba(11,7,8,.55);text-transform:uppercase">
        Name<br><span style="font:400 30px/1.1 var(--serif);letter-spacing:0;color:#0B0708;text-transform:none">${P.name}</span><br>
        <span style="display:block;margin-top:12px">Event</span><span style="font:600 17px var(--sans);letter-spacing:.02em;color:#0B0708;text-transform:none">${P.event}</span></div>
      <div style="position:absolute;left:22px;top:250px;font:italic 400 112px/1 var(--serif);color:#0B0708;letter-spacing:-.02em">${P.role}</div>
      <div style="position:absolute;right:20px;top:276px;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%, #F6E7C4, #E6CF9F 45%, #B89A63 100%);box-shadow:inset 0 0 0 3px rgba(255,255,255,.35), 0 2px 6px rgba(20,0,4,.3);display:flex;align-items:center;justify-content:center;font:700 13px var(--mono);letter-spacing:.1em;color:#5A4426">VIP</div>
      <div style="position:absolute;left:22px;right:22px;top:372px;display:flex;justify-content:space-between;align-items:flex-end;">
        <div class="bc" style="display:flex;gap:2px;align-items:flex-end;height:36px"></div>
        <span style="font:500 15px var(--mono);letter-spacing:.18em;color:rgba(11,7,8,.6)">${P.id}</span></div>
      <div class="sheen" style="position:absolute;inset:0;background:linear-gradient(115deg, rgba(255,255,255,0) 35%, rgba(255,255,255,.55) 48%, rgba(255,255,255,0) 60%);mix-blend-mode:soft-light"></div>`;
    const bc = card.querySelector(".bc"), r = rng(905);
    for (let i = 0; i < 26; i++) { const b = el("i", "", bc); b.style.cssText = `display:block;width:${1 + Math.floor(r() * 3)}px;height:${24 + Math.floor(r() * 12)}px;background:#0B0708`; }
    return { svg, sl: svg.querySelector(".sl"), sr: svg.querySelector(".sr"), hl: svg.querySelector(".hl"), hr: svg.querySelector(".hr"),
      rig, card, ph: card.querySelector(".ph"), sheen: card.querySelector(".sheen"), BW, BH };
  },
  frame(k, L, s) {
    const lt = k.lt, [hx, ht, hw, chin] = k.head;
    // ID photo: a still of him facing camera, cropped to head and shoulders
    L.frameEl(s.ph, 0);
    const z = 118 / 230; s.ph.style.backgroundSize = `${(1080 * z).toFixed(1)}px ${(1920 * z).toFixed(1)}px`;
    s.ph.style.backgroundPosition = `${(-(538 - 115) * z).toFixed(1)}px ${(-(330) * z).toFixed(1)}px`;
    // pendulum from the neck: released high on the left, damped swing, settles
    const px = lerp(538, hx, 0.35), py = chin + 52, LEN = 170;
    const t = Math.max(0, lt);
    const th = -1.15 * Math.exp(-3.1 * t) * Math.cos(7.4 * t);
    const om = 1.15 * Math.exp(-3.1 * t) * (3.1 * Math.cos(7.4 * t) + 7.4 * Math.sin(7.4 * t));
    const twist = 34 * Math.exp(-3.6 * t) * Math.sin(9.5 * t + 0.6);
    // exit: lifted up and away
    const ex = k.out(0.2, iCubic), lift = -ex * 140;
    const cx = px + Math.sin(th) * LEN, cy = py + Math.cos(th) * LEN - lift;
    const a = clamp((lt + 0.02) / 0.08);
    // lanyard: from both sides of the collar down to the clip
    const nl = [px - 60, py - 22], nr = [px + 60, py - 22];
    const bend = (n, side) => `M${n[0].toFixed(1)},${(n[1] - lift * 0.0).toFixed(1)} Q${((n[0] + cx) / 2 + side * 8).toFixed(1)},${((n[1] + cy) / 2 + 26).toFixed(1)} ${cx.toFixed(1)},${(cy + 8).toFixed(1)}`;
    const dl = bend(nl, -1), dr = bend(nr, 1);
    s.sl.setAttribute("d", dl); s.sr.setAttribute("d", dr); s.hl.setAttribute("d", dl); s.hr.setAttribute("d", dr);
    s.svg.style.opacity = (a * (1 - ex)).toFixed(3);
    // the pass hangs from the clip and swings with it; slight twist on its own axis
    const blur = Math.min(6, Math.abs(om) * 0.55) * (1 - ex) + ex * 8;
    s.rig.style.left = (cx - s.BW / 2).toFixed(1) + "px"; s.rig.style.top = (cy - 4).toFixed(1) + "px";
    fx(s.rig, a * (1 - ex), blur, `perspective(1100px) rotate(${(-th * 57.3 * 0.92).toFixed(2)}deg) rotateY(${twist.toFixed(2)}deg)`);
    // foil sheen travels as the card turns
    s.sheen.style.backgroundPosition = `${(twist * 6).toFixed(1)}px 0`;
    s.sheen.style.opacity = (0.4 + Math.abs(twist) / 40).toFixed(3);
  },
});
