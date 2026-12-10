// Face Unlock: Face ID brackets fly in and lock onto his face, a ring of ticks fills, a champagne check confirms, the lock opens.
FX.def("rd_face-unlock", {
  name: "Face Unlock", cat: "ui",
  desc: "Face ID corner brackets fly in and lock onto his face while a ring of fine ticks fills around it, then a champagne check lands and a glass pill flips from Face ID to Unlocked as the padlock opens.",
  use: "Access, 'you're in', exclusives, VIP and identity reveals: any moment that should feel like a door unlocking.",
  needs: ["head"],
  params: { label: "Face ID", done: "Unlocked" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20], ["pv-glass", 0.18, -19], ["pv-typing", 0.26, -27], ["pv-chime", 0.66, -14], ["pv-click", 0.72, -18], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const box = el("div", "abs", L.IF);
    box.style.cssText = "left:0;top:0;width:0;height:0;";
    // ring of ticks
    const N = 60, R0 = 122, R1 = 135;
    let ticks = "";
    for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 - Math.PI / 2;
      ticks += `<line x1="${(200 + Math.cos(a) * R0).toFixed(2)}" y1="${(200 + Math.sin(a) * R0).toFixed(2)}" x2="${(200 + Math.cos(a) * R1).toFixed(2)}" y2="${(200 + Math.sin(a) * R1).toFixed(2)}"/>`; }
    const ring = el("div", "abs", box);
    ring.style.cssText = "left:-200px;top:-200px;width:400px;height:400px;";
    ring.innerHTML = `<svg width="400" height="400" viewBox="0 0 400 400"><g stroke="#F2EDE3" stroke-width="3.2" stroke-linecap="round">${ticks}</g></svg>`;
    // brackets (one per corner)
    const br = [0, 1, 2, 3].map(i => { const d = el("div", "abs", box);
      d.style.cssText = "left:0;top:0;width:64px;height:64px;";
      d.innerHTML = `<svg width="64" height="64" viewBox="0 0 64 64" style="overflow:visible"><path d="M3 56 V22 Q3 3 22 3 H56" fill="none" stroke="#F2EDE3" stroke-width="5.5" stroke-linecap="round"/></svg>`;
      return d; });
    // check badge
    const badge = el("div", "abs", box);
    badge.style.cssText = "left:-38px;top:-38px;width:76px;height:76px;border-radius:50%;background:#0B0708;box-shadow:0 14px 34px rgba(20,0,4,.55),0 0 0 1.5px rgba(230,207,159,.6);display:flex;align-items:center;justify-content:center";
    badge.innerHTML = `<svg width="40" height="40" viewBox="0 0 40 40"><path class="ck" d="M9 21 L17 29 L32 12" fill="none" stroke="#E6CF9F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40" stroke-dashoffset="40"/></svg>`;
    // status pill on the wall
    const pill = el("div", "abs glass", L.OV);
    pill.style.cssText += ";left:72px;top:474px;height:84px;border-radius:999px;display:flex;align-items:center;gap:18px;padding:0 30px 0 20px;white-space:nowrap";
    pill.innerHTML = `<div style="width:44px;height:44px;border-radius:50%;background:rgba(242,237,227,.08);display:flex;align-items:center;justify-content:center">
        <svg width="24" height="30" viewBox="0 0 24 30" style="overflow:visible"><path class="sh" d="M6 13 V8.5 a6 6 0 0 1 12 0 V13" fill="none" stroke="#F2EDE3" stroke-width="2.4" stroke-linecap="round"/><rect x="2.5" y="13" width="19" height="14" rx="3.5" fill="#F2EDE3"/></svg></div>
      <div style="position:relative;height:34px;width:150px;overflow:hidden"><div class="t1" style="position:absolute;left:0;top:0;font:600 28px/34px var(--sans);color:var(--ivory)">${P.label}</div>
      <div class="t2" style="position:absolute;left:0;top:0;font:600 28px/34px var(--sans);color:var(--champagne)">${P.done}</div></div>`;
    return { box, ring, lines: [...ring.querySelectorAll("line")], br, brp: br.map(b => b.querySelector("path")), badge, ck: badge.querySelector(".ck"),
      pill, sh: pill.querySelector(".sh"), t1: pill.querySelector(".t1"), t2: pill.querySelector(".t2") };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head;
    const cx = hx, cy = (ht + chin) / 2 + 22;
    const lockT = 0.64;
    const ex = k.out(0.2, iCubic);
    s.box.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
    // brackets: fly in from wide, then snap a touch tighter on lock
    const fly = spring(k.lt - 0.02, 0.62, 13);
    const snap = spring(k.lt - lockT, 0.45, 22);
    const hwB = 100 * (1 + (1 - fly) * 0.9) * (1 - 0.06 * snap) * (1 + ex * 0.25);
    const hhB = 116 * (1 + (1 - fly) * 0.9) * (1 - 0.06 * snap) * (1 + ex * 0.25);
    const ba = clamp(fly * 1.6) * (1 - ex);
    const locked = k.lt >= lockT;
    s.br.forEach((b, i) => {
      const sx = i === 1 || i === 2 ? 1 : -1, sy = i >= 2 ? 1 : -1;
      const rot = [0, 90, 180, 270][i];
      // the svg corner is drawn as a top-left corner; rotate it about its own corner point
      b.style.transform = `translate(${(sx * hwB).toFixed(1)}px, ${(sy * hhB).toFixed(1)}px) rotate(${rot}deg)`;
      b.style.transformOrigin = "0 0";
      fx(b, ba, (1 - fly) * 6 + ex * 6);
      s.brp[i].setAttribute("stroke", locked ? "#E6CF9F" : "#F2EDE3");
    });
    // ticks fill clockwise while scanning
    const fill = ioCubic(clamp((k.lt - 0.2) / 0.42));
    const ra = k.env(0.24, 0.18) * (1 - 0.5 * clamp((k.lt - lockT) / 0.2));
    s.ring.style.opacity = ra.toFixed(3);
    s.ring.style.transform = `scale(${(0.92 + 0.08 * oCubic(k.inn(0.3)) + 0.05 * snap * 0 + ex * 0.12).toFixed(4)}) rotate(${(k.lt * 14).toFixed(2)}deg)`;
    const n = s.lines.length;
    s.lines.forEach((ln, i) => {
      const on = clamp(fill * n - i);
      ln.setAttribute("stroke-opacity", (0.22 + 0.78 * on).toFixed(3));
      ln.setAttribute("stroke", on > 0.99 && locked ? "#E6CF9F" : "#F2EDE3");
    });
    // check badge on the top-right corner
    const bs = spring(k.lt - (lockT + 0.04), 0.5, 18);
    s.badge.style.transform = `translate(${(hwB * 0.98).toFixed(1)}px, ${(-hhB * 0.98).toFixed(1)}px) scale(${(bs * (1 - ex)).toFixed(3)})`;
    s.badge.style.opacity = clamp(bs * 2 * (1 - ex)).toFixed(3);
    s.ck.setAttribute("stroke-dashoffset", (40 * (1 - oCubic(clamp((k.lt - lockT - 0.1) / 0.18)))).toFixed(2));
    // status pill
    const pa = k.env(0.3, 0.18, oExpo);
    fx(s.pill, pa, 0, `translateX(${((1 - pa) * -30).toFixed(1)}px)`);
    const sw = ioCubic(clamp((k.lt - lockT) / 0.18));
    s.t1.style.transform = `translateY(${(-sw * 34).toFixed(1)}px)`; s.t1.style.opacity = (1 - sw).toFixed(3);
    s.t2.style.transform = `translateY(${((1 - sw) * 34).toFixed(1)}px)`; s.t2.style.opacity = sw.toFixed(3);
    const op = spring(k.lt - lockT - 0.06, 0.5, 18);
    s.sh.style.transform = `translate(${(op * 7).toFixed(2)}px, ${(-op * 5).toFixed(2)}px) rotate(${(op * 18).toFixed(2)}deg)`;
    s.sh.style.transformOrigin = "18px 13px";
    // the room dims a touch while scanning, and the camera eases toward the face
    const dim = k.env(0.24, 0.2);
    L.video({ filter: `brightness(${(1 - 0.14 * dim + 0.06 * Math.exp(-Math.max(0, k.lt - lockT) * 8) * (locked ? 1 : 0)).toFixed(3)})` });
    // push in and lower the face so the scan has room under the HUD
    const pz = ioSine(dim);
    L.cam({ s: 1 + 0.15 * pz, y: 60 * pz });
  },
});
