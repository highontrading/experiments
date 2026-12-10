// Verified: a cream profile chip floats above his head and an ember verified seal stamps onto it with a shockwave, glints and a satin shine.
FX.def("pk_verified", {
  name: "Verified", cat: "ui",
  desc: "A frosted cream name chip with his live face as the avatar settles above his head; a scalloped ember verified seal drops in from the lens and stamps beside the name with a claret shockwave and champagne glints, then a satin shine sweeps the chip.",
  use: "Credibility beats, intros and 'the real one' moments: when a name or brand should feel official.",
  needs: ["head"],
  params: { name: "vibe.fx", sub: "OFFICIAL ACCOUNT" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-pop", 0.02, -18], ["pv-whoosh", 0.3, -21], ["pv-thump", 0.44, -12], ["pv-chime", 0.47, -17], ["pv-shimmer", 0.5, -22], ["pv-tick2", 0.62, -24], ["pv-reverse", 1.3, -22]],
  setup(L) {
    const P = this.params;
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:0;top:0;width:0;height:0;";
    const chip = el("div", "abs", box);
    chip.style.cssText = `left:-230px;top:-104px;width:460px;height:104px;border-radius:999px;display:flex;align-items:center;gap:20px;padding:0 26px 0 16px;overflow:hidden;
      background:linear-gradient(180deg,rgba(255,251,247,.96),rgba(250,238,231,.92));border:1px solid rgba(255,255,255,.9);
      box-shadow:0 24px 50px rgba(110,26,49,.24),0 6px 14px rgba(110,26,49,.14),inset 0 1px 0 #fff;`;
    chip.innerHTML = `<div class="av" style="position:relative;width:76px;height:76px;border-radius:50%;overflow:hidden;flex:none;box-shadow:0 0 0 3px #FFF7F0,0 0 0 4.5px rgba(184,137,74,.9)">
        <div class="face" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;background-size:100% 100%"></div></div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;align-items:center;gap:12px;font:700 42px/1 var(--sans);letter-spacing:-.01em;color:var(--ink)">${P.name}<span class="slot" style="display:inline-block;width:46px;height:46px"></span></div>
        <div class="sub" style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted);margin-top:8px">${P.sub}</div>
      </div>`;
    const sheen = el("div", "abs", chip);
    sheen.style.cssText = "left:-160px;top:-40px;width:110px;height:200px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.85),rgba(255,255,255,0));";
    const ptr = el("div", "abs", box);
    ptr.style.cssText = "left:-11px;top:-6px;width:22px;height:22px;transform:rotate(45deg);background:#FAEEE7;border-radius:3px;box-shadow:6px 6px 12px rgba(110,26,49,.12);";
    box.insertBefore(ptr, chip);
    // scalloped seal
    let d = ""; const N = 24;
    for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 20.5 : 23.5;
      d += `${i ? "L" : "M"}${(24 + Math.cos(a) * r).toFixed(2)} ${(24 + Math.sin(a) * r).toFixed(2)}`; }
    const seal = el("div", "abs", box);
    seal.style.cssText = "left:0;top:0;width:48px;height:48px;transform-origin:24px 24px;";
    seal.innerHTML = `<svg width="48" height="48" viewBox="0 0 48 48" style="overflow:visible">
      <defs><radialGradient id="vf-g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FF8A55"/><stop offset=".55" stop-color="#FF5A1F"/><stop offset="1" stop-color="#E0440F"/></radialGradient></defs>
      <path d="${d}Z" fill="url(#vf-g)" stroke="#FF5A1F" stroke-width="3" stroke-linejoin="round"/>
      <path class="tk" d="M15.5 24.5l6 6 11-12.5" fill="none" stroke="#FFF7F0" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg>`;
    const ring = el("div", "abs", box);
    ring.style.cssText = "left:0;top:0;width:48px;height:48px;margin:0;border-radius:50%;border:2.5px solid #8E2440;";
    const glints = [0, 1, 2, 3, 4].map(i => { const g = el("div", "abs", box);
      g.innerHTML = `<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 0C12 8 14 10 22 11C14 12 12 14 11 22C10 14 8 12 0 11C8 10 10 8 11 0Z" fill="${i % 2 ? "#E2C18A" : "#B8894A"}"/></svg>`;
      g.style.cssText = "left:-11px;top:-11px;width:22px;height:22px;"; return g; });
    return { box, chip, face: chip.querySelector(".face"), slot: chip.querySelector(".slot"), sub: chip.querySelector(".sub"), sheen, seal, tk: seal.querySelector(".tk"), ring, glints };
  },
  frame(k, L, s) {
    L.hud("min");
    const lt = k.lt;
    const [hx, ht, hw, chin] = k.head;
    const ex = k.out(0.22, iCubic);
    // chip floats above the head (follows him a little, clamped to the safe zone)
    const cx = clamp(lerp(540, hx, 0.6), 300, 760), cy = 336;
    const a = spring(lt, 0.66, 15);
    const y = (1 - a) * 40 - ex * 50 + Math.sin(lt * 3) * 2;
    s.box.style.transform = `translate(${cx.toFixed(1)}px,${(cy + y).toFixed(1)}px) scale(${(0.86 + 0.14 * a).toFixed(4)})`;
    const op = clamp(lt / 0.08) * (1 - ex);
    s.box.style.opacity = op.toFixed(3);
    const bl = (1 - clamp(a * 1.4)) * 8 + ex * 10;
    s.box.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
    // live avatar: his face from the current frame
    L.frameEl(s.face);
    const fs = 76 / (hw * 2.5), fcy = (ht + chin) / 2 + 6;
    s.face.style.transform = `translate(${(38 - hx * fs).toFixed(2)}px,${(38 - fcy * fs).toFixed(2)}px) scale(${fs.toFixed(4)})`;
    // seal: drops from the lens and stamps into the slot beside the name
    const sr = s.slot.getBoundingClientRect(), br = s.box.getBoundingClientRect();
    const sc0 = 0.86 + 0.14 * a;
    const lx = (sr.left - br.left) / sc0 - 1, ly = (sr.top - br.top) / sc0 - 1;
    const T = 0.3, land = 0.44;
    const fall = clamp((lt - T) / (land - T));
    const st = lt < land ? lerp(3.4, 1, iCubic(fall)) : 1 + 0.16 * Math.sin(clamp((lt - land) / 0.16) * Math.PI) * Math.exp(-(lt - land) * 6);
    const rot = lt < land ? lerp(-38, 0, oCubic(fall)) : 0;
    s.seal.style.transform = `translate(${lx.toFixed(1)}px,${(ly - (1 - iCubic(fall)) * 30).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${st.toFixed(4)})`;
    s.seal.style.opacity = (lt < T ? 0 : clamp((lt - T) / 0.06)).toFixed(3);
    const sb = lt < land ? (1 - fall) * 6 : 0;
    s.seal.style.filter = sb > 0.05 ? `blur(${sb.toFixed(2)}px)` : "none";
    s.tk.setAttribute("stroke-dashoffset", (1 - oCubic(clamp((lt - land - 0.03) / 0.16))).toFixed(4));
    // shockwave + glints
    const sw = clamp((lt - land) / 0.42);
    s.ring.style.transform = `translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px) scale(${(1 + 2.6 * oCubic(sw)).toFixed(3)})`;
    s.ring.style.opacity = (lt < land ? 0 : (1 - sw) * 0.8).toFixed(3);
    s.glints.forEach((g, i) => {
      const gp = clamp((lt - land - i * 0.025) / 0.5), ang = -Math.PI / 2 + (i - 2) * 0.62;
      const r = 30 + 62 * oCubic(gp), gx = lx + 24 + Math.cos(ang) * r, gy = ly + 24 + Math.sin(ang) * r;
      g.style.transform = `translate(${gx.toFixed(1)}px,${gy.toFixed(1)}px) rotate(${(gp * 90).toFixed(1)}deg) scale(${(Math.sin(gp * Math.PI) * (i % 2 ? 0.8 : 1.1)).toFixed(3)})`;
      g.style.opacity = (lt < land ? 0 : 1).toString();
    });
    // sub line + sheen
    const sa = clamp((lt - 0.56) / 0.2);
    s.sub.style.opacity = (0.25 + 0.75 * oCubic(sa)).toFixed(3);
    const shp = ioCubic(clamp((lt - 0.72) / 0.5));
    s.sheen.style.transform = `translateX(${(shp * 700).toFixed(1)}px) rotate(20deg)`;
  },
});
