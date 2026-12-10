// Linocut: a rubber brayer rolls down the frame and leaves him printed as a carved linocut: bold espresso ink on
// cream paper, swelling carved lines that follow his form, gouge marks cut through the background; the printmaker
// pencils the edition and stamps a vermilion chop, then the sheet is peeled off the block to reveal the live shot.
FX.def("cs_linocut", {
  name: "Linocut", cat: "person",
  desc: "A rubber brayer rolls down the frame and prints him as a carved linocut: bold espresso ink on cream paper, carved lines swelling in the shadows and gouge marks cut through the room behind him; the edition is pencilled, a vermilion chop is stamped, and the sheet is peeled off the block to reveal the live shot.",
  use: "Handmade, craft, art-school, 'made by hand' or poster moments: turns the person into a printmaker's relief print for a beat.",
  needs: ["cut", "head"],
  params: { edition: "3/12", title: "Laughing Man" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["paper", 0.02, -19], ["pv-thump", 0.42, -17], ["pv-tick", 0.6, -22, -0.3], ["pv-pop2", 0.74, -18, 0.3], ["paper", 0.94, -15, 0.2], ["pv-whoosh", 0.98, -21, 0.3]],
  setup(L) {
    const P = this.params;
    const WW = 540, HH = 960;                       // processing resolution (upscaled crisp x2)
    const src = document.createElement("canvas"); src.width = WW; src.height = HH; const sg = src.getContext("2d", { willReadFrequently: true });
    const msk = document.createElement("canvas"); msk.width = WW; msk.height = HH; const mg = msk.getContext("2d", { willReadFrequently: true });
    const out = document.createElement("canvas"); out.width = WW; out.height = HH; const og = out.getContext("2d");
    const img = og.createImageData(WW, HH);
    // gouge field: deterministic short curved gouge strokes for the background (1 = carved away)
    const gf = document.createElement("canvas"); gf.width = WW; gf.height = HH; const gg = gf.getContext("2d", { willReadFrequently: true });
    const r = rng(2024); gg.fillStyle = "#000"; gg.fillRect(0, 0, WW, HH); gg.strokeStyle = "#fff"; gg.lineCap = "round";
    for (let i = 0; i < 1500; i++) { const x = r() * WW, y = r() * HH, a = -0.7 + Math.sin(x * 0.012 + y * 0.008) * 0.6 + (r() - 0.5) * 0.3, l = 6 + r() * 16;
      gg.lineWidth = 0.8 + r() * 1.6; gg.beginPath(); gg.moveTo(x, y); gg.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + 2, y + Math.sin(a) * l * 0.5 - 2, x + Math.cos(a) * l, y + Math.sin(a) * l); gg.stroke(); }
    const G = gg.getImageData(0, 0, WW, HH).data;
    const gouge = new Uint8Array(WW * HH); for (let i = 0; i < WW * HH; i++) gouge[i] = G[i * 4] > 100 ? 1 : 0;
    // paper fibre overlay
    const pc = document.createElement("canvas"); pc.width = 540; pc.height = 960; const pg = pc.getContext("2d"), r2 = rng(51);
    for (let i = 0; i < 14000; i++) { pg.fillStyle = `rgba(${r2() < 0.5 ? "120,90,50" : "255,250,240"},${(r2() * 0.08).toFixed(3)})`; pg.fillRect(r2() * 540, r2() * 960, 1 + r2() * 1.5, 1); }
    // layers
    const sheet = el("div", "abs", L.OV); sheet.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 0;";
    const cv = el("canvas", "", sheet); cv.width = WW; cv.height = HH; cv.style.cssText = "position:absolute;left:0;top:0;width:1080px;height:1920px;image-rendering:auto;";
    const fib = el("div", "abs", sheet); fib.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url(${pc.toDataURL()}) 0 0/100% 100%;mix-blend-mode:multiply;opacity:.9;`;
    const under = el("div", "abs", sheet); under.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,rgba(40,22,8,0),rgba(40,22,8,0));";
    const pm = el("div", "abs", sheet); pm.style.cssText = "left:44px;top:44px;width:992px;height:1388px;box-shadow:0 0 0 2px rgba(255,250,240,.5),0 0 0 3px rgba(120,90,50,.25),3px 4px 8px rgba(80,50,20,.18);";
    // margin marks: pencilled edition + title, vermilion chop
    const marg = el("div", "abs", sheet);
    marg.style.cssText = "left:60px;right:60px;top:1448px;display:flex;justify-content:space-between;align-items:flex-end;";
    marg.innerHTML = `<span class="ed" style="font:400 44px/1 Hand;color:rgba(50,36,24,.85)">${P.edition}</span>
      <span class="tt" style="font:400 44px/1 Hand;color:rgba(50,36,24,.85)">“${P.title}”</span>`;
    const chop = el("div", "abs", sheet);
    chop.style.cssText = `left:600px;top:1444px;width:56px;height:56px;border-radius:6px;background:#E4572E;mix-blend-mode:multiply;display:flex;align-items:center;justify-content:center;
      box-shadow:inset 0 0 0 4px #E4572E,inset 0 0 0 7px rgba(239,228,208,.9);font:italic 400 34px/1 var(--serif);color:#EFE4D0;`;
    chop.textContent = "v";
    // brayer (rubber roller + handle)
    const bray = el("canvas", "", L.OV); bray.width = 1160; bray.height = 220; bray.style.cssText = "position:absolute;left:-40px;top:0;";
    const b = bray.getContext("2d");
    const rg = b.createLinearGradient(0, 40, 0, 120); rg.addColorStop(0, "#5A4636"); rg.addColorStop(0.25, "#2A1E15"); rg.addColorStop(0.55, "#120C08"); rg.addColorStop(0.8, "#24190F"); rg.addColorStop(1, "#0C0805");
    b.fillStyle = rg; b.beginPath(); b.roundRect(20, 40, 1120, 80, 40); b.fill();
    b.fillStyle = "rgba(255,236,205,.28)"; b.fillRect(40, 52, 1080, 4);                                  // ink sheen
    b.fillStyle = "rgba(255,236,205,.08)"; b.fillRect(40, 62, 1080, 10);
    const fr = b.createLinearGradient(0, 0, 1160, 0); fr.addColorStop(0, "#6E665E"); fr.addColorStop(0.7, "#E9E2D6"); fr.addColorStop(1, "#8C847A");
    b.strokeStyle = fr; b.lineWidth = 8; b.beginPath(); b.moveTo(20, 80); b.lineTo(4, 80); b.lineTo(4, 150); b.moveTo(1140, 80); b.lineTo(1156, 80); b.lineTo(1156, 150); b.stroke();
    b.beginPath(); b.moveTo(4, 150); b.quadraticCurveTo(580, 175, 1156, 150); b.stroke();
    const hd = b.createLinearGradient(0, 160, 0, 215); hd.addColorStop(0, "#D2AC7C"); hd.addColorStop(0.5, "#A57A4E"); hd.addColorStop(1, "#6E4E30");
    b.fillStyle = hd; b.beginPath(); b.roundRect(480, 160, 200, 50, 25); b.fill();
    return { WW, HH, sg, mg, og, img, gouge, cv, cg: cv.getContext("2d"), sheet, marg, chop, bray, imgs: new Map() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, WW = s.WW, HH = s.HH;
    const roll = ioCubic(clamp((lt - 0.02) / 0.4));          // brayer pass
    const peel = clamp((lt - (d - 0.3)) / 0.3), pe = iCubic(peel);
    const rollY = lerp(-140, 1940, roll);
    // reveal clip under the brayer
    s.sheet.style.display = roll > 0 && peel < 1 ? "block" : "none";
    s.sheet.style.clipPath = roll < 1 ? `inset(0 0 ${(1920 - rollY - 40).toFixed(1)}px 0)` : "none";
    // peel: the sheet lifts from the bottom edge toward the camera and flies up
    s.sheet.style.transform = peel > 0 ? `perspective(1600px) translateY(${(-pe * 900).toFixed(1)}px) rotateX(${(-pe * 55).toFixed(2)}deg) rotateZ(${(pe * -6).toFixed(2)}deg)` : "none";
    s.sheet.style.boxShadow = peel > 0 ? `0 ${(60 * pe).toFixed(0)}px ${(120 * pe).toFixed(0)}px rgba(24,12,4,${(0.6 * Math.sin(Math.PI * Math.min(1, pe * 1.4))).toFixed(3)})` : "none";
    const ba = roll > 0 && roll < 1 ? 1 : 0;
    fx(s.bray, ba * Math.min(1, Math.sin(Math.PI * roll) * 4), 0, `translateY(${(rollY - 80).toFixed(1)}px)`);
    s.bray.style.filter = `drop-shadow(0 26px 24px rgba(24,12,4,.55)) blur(${(Math.sin(Math.PI * roll) * 1.6).toFixed(2)}px)`;
    // margin marks + chop
    const ep = clamp((lt - 0.5) / 0.22);
    s.marg.style.opacity = oCubic(ep).toFixed(3); s.marg.style.clipPath = `inset(0 ${((1 - ep) * 100).toFixed(1)}% 0 0)`;
    const cp = clamp((lt - 0.72) / 0.14);
    const cs = cp <= 0 ? 0 : 1 + 0.6 * (1 - oBack(cp, 2.4));
    fx(s.chop, cp > 0 ? clamp(cp * 3) * 0.92 : 0, 0, `scale(${cs.toFixed(3)}) rotate(${(-6 + 4 * cp).toFixed(2)}deg)`);
    if (roll <= 0) return;
    // ---- linocut render
    const fu = L.srcUrl(k.ft), cu = L.cutUrl(k.ft); L.need(fu); L.need(cu);
    const get = (u) => { let im = s.imgs.get(u); if (!im) { im = new Image(); im.src = u; s.imgs.set(u, im); if (s.imgs.size > 12) s.imgs.delete(s.imgs.keys().next().value); } return im; };
    const A = get(fu), B = get(cu), F = k.F; s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      const sg = s.sg, mg = s.mg;
      sg.filter = "blur(0.9px) contrast(1.15)"; sg.drawImage(A, 0, 0, WW, HH); sg.filter = "none";
      mg.clearRect(0, 0, WW, HH); mg.drawImage(B, 0, 0, WW, HH);
      const S = sg.getImageData(0, 0, WW, HH).data, M = mg.getImageData(0, 0, WW, HH).data, O = s.img.data, gouge = s.gouge;
      const ink = [31, 22, 16], pap = [239, 228, 208];
      const hx0 = (k.head[0] - k.head[2] * 1.3) / 2, hx1 = (k.head[0] + k.head[2] * 1.3) / 2, hy0 = k.head[1] / 2, hy1 = (k.head[3] + 10) / 2;
      const PX0 = 24, PY0 = 24, PX1 = WW - 24, PY1 = 712;          // plate area (processing px); paper margins outside
      for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++) {
        const i = y * WW + x, j = i * 4;
        let carved;
        if (x < PX0 || x >= PX1 || y < PY0 || y >= PY1) carved = true;
        else {
          let v = (0.3 * S[j] + 0.59 * S[j + 1] + 0.11 * S[j + 2]) / 255;
          const pm = M[j + 3] / 255;
          // edge detection on the matte: ink outline inside, carved halo outside
          const R = 3, a1 = M[(i + R) * 4 + 3] || 0, a2 = M[(i - R) * 4 + 3] || 0, a3 = M[(i + R * WW) * 4 + 3] || 0, a4 = M[(i - R * WW) * 4 + 3] || 0;
          const R2 = 6, b1 = M[(i + R2) * 4 + 3] || 0, b2 = M[(i - R2) * 4 + 3] || 0, b3 = M[(i + R2 * WW) * 4 + 3] || 0, b4 = M[(i - R2 * WW) * 4 + 3] || 0;
          const mn = Math.min(a1, a2, a3, a4), mxb = Math.max(b1, b2, b3, b4);
          if (pm > 0.5 && mn < 128) { carved = false; }
          else if (pm <= 0.5 && mxb > 128) { carved = true; }
          else if (pm > 0.5) {
            if (x > hx0 && x < hx1 && y > hy0 && y < hy1) v += 0.16;
            v = clamp((v - 0.16) * 2.1);
            const st = (x * 0.42 + y * 0.9 + Math.sin(y * 0.05 + x * 0.02) * 5) / 4.0;
            const tri = Math.abs((st - Math.floor(st)) * 2 - 1);
            carved = v > 0.66 || (v > 0.12 && tri < v * 1.15 - 0.05);
          } else {
            v = clamp((v - 0.02) * 1.75);
            const st = (x * 0.95 - y * 0.3 + Math.sin(x * 0.03) * 6) / 4.6;
            const tri = Math.abs((st - Math.floor(st)) * 2 - 1);
            carved = v > 0.62 || (v > 0.2 && tri < v * 1.25 - 0.1);
            if (gouge[i]) carved = v > 0.12 ? !carved || v > 0.4 : carved;
          }
        }
        const c = carved ? pap : ink;
        O[j] = c[0]; O[j + 1] = c[1]; O[j + 2] = c[2]; O[j + 3] = 255;
      }
      s.og.putImageData(s.img, 0, 0);
      const cg = s.cg; cg.imageSmoothingEnabled = true; cg.clearRect(0, 0, WW, HH); cg.drawImage(s.og.canvas, 0, 0);
    };
    const ready = (im) => im.complete && im.naturalWidth;
    if (ready(A) && ready(B)) draw(); else Promise.all([A.decode(), B.decode()]).then(draw).catch(() => {});
  },
});
