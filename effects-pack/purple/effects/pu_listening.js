// Listening: a liquid music-recognition orb pulses with rings and live bars, then morphs into the matched track's cover card.
FX.def("pu_listening", {
  name: "Listening", cat: "ui",
  desc: "A glassy violet orb with a swirling liquid core listens, throwing out pearl pulse rings and a live ring of level bars, then condenses into the cover art of a track card that names the song.",
  use: "Music moments, 'what's this song?', soundtrack credits, or any beat where the video 'recognises' something.",
  needs: [],
  params: { title: "Velvet Hour", artist: "Nocturne Avenue", meta: "MATCH 98% · 3:42" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -16], ["pv-pad", 0.05, -24], ["pv-tick", 0.22, -24], ["pv-tick2", 0.44, -24], ["pv-chime", 0.6, -14], ["pv-pop", 0.66, -20]],
  setup(L) {
    const OX = 540, OY = 1250;
    const halo = el("div", "abs", L.OV);
    halo.style.cssText = `left:${OX - 300}px;top:${OY - 300}px;width:600px;height:600px;border-radius:50%;background:radial-gradient(closest-side, rgba(185,168,242,.42), rgba(110,91,214,.16) 55%, transparent);`;
    const rings = [0, 1, 2].map(() => { const r = el("div", "abs", L.OV);
      r.style.cssText = `left:${OX - 150}px;top:${OY - 150}px;width:300px;height:300px;border-radius:50%;border:2px solid rgba(245,241,250,.7);`; return r; });
    const bars = el("canvas", "", L.OV); bars.width = 640; bars.height = 640;
    bars.style.cssText = `left:${OX - 320}px;top:${OY - 320}px;width:640px;height:640px;`;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:90px;top:1192px;width:860px;height:216px;border-radius:32px;background:linear-gradient(180deg, rgba(36,28,76,.7), rgba(18,13,42,.78));border:1px solid var(--hair);backdrop-filter:blur(26px) saturate(1.25);-webkit-backdrop-filter:blur(26px) saturate(1.25);box-shadow:0 30px 80px rgba(8,4,28,.55), 0 8px 24px rgba(8,4,28,.35), inset 0 1px 0 rgba(255,255,255,.09);transform-origin:0 50%;";
    const info = el("div", "abs", card);
    info.style.cssText = "left:212px;top:34px;right:30px;";
    info.innerHTML = `<div class="m" style="font:500 20px var(--mono);letter-spacing:.22em;color:var(--lilac);text-transform:uppercase;white-space:nowrap">Now identified</div>
      <div class="t" style="font:400 64px/1.05 var(--serif);color:var(--ivory);margin-top:8px;white-space:nowrap">Velvet <i>Hour</i></div>
      <div class="a" style="font:600 27px var(--sans);color:var(--muted);margin-top:8px;white-space:nowrap;display:flex;gap:18px;align-items:center">Nocturne Avenue<span style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)">MATCH 98% · 3:42</span></div>`;
    const eq = el("div", "abs", card);
    eq.style.cssText = "right:44px;top:78px;width:74px;height:60px;display:flex;gap:9px;align-items:flex-end;";
    const eqb = [0, 1, 2, 3, 4].map(() => { const b = el("div", "", eq); b.style.cssText = "width:9px;border-radius:5px;background:var(--lilac);"; return b; });
    // the orb (becomes the cover art)
    const orb = el("div", "abs", L.OV);
    orb.style.cssText = "overflow:hidden;box-shadow:0 30px 70px rgba(8,4,28,.55), 0 0 0 1px rgba(245,241,250,.22) inset;";
    const base = el("div", "abs", orb);
    base.style.cssText = "inset:0;background:radial-gradient(80% 80% at 35% 28%, #8E7BEA 0%, #5A47C4 38%, #2A1F6B 78%, #1A1340 100%);";
    const blobs = [["#F5F1FA", .85], ["#B9A8F2", .95], ["#7A66E6", .9], ["#2A1F6B", 1]].map(([c, a]) => { const b = el("div", "abs", orb);
      b.style.cssText = `width:62%;height:62%;border-radius:50%;background:radial-gradient(closest-side, ${c}, transparent);opacity:${a};filter:blur(10px);mix-blend-mode:screen;`; return b; });
    const spec = el("div", "abs", orb);
    spec.style.cssText = "inset:0;background:radial-gradient(40% 26% at 36% 20%, rgba(255,255,255,.55), transparent 70%), radial-gradient(90% 90% at 50% 50%, transparent 62%, rgba(13,10,28,.45) 100%);";
    const wave = el("div", "abs", orb);
    wave.style.cssText = "left:50%;top:50%;width:120px;height:80px;margin:-40px 0 0 -60px;display:flex;gap:12px;align-items:center;justify-content:center;";
    const wb = [0, 1, 2, 3, 4].map(() => { const b = el("div", "", wave); b.style.cssText = "width:11px;height:40px;border-radius:6px;background:var(--ivory);box-shadow:0 0 18px rgba(245,241,250,.5);"; return b; });
    // cover art (custom): aubergine field, saffron sun, pearl horizon lines
    const art = el("div", "abs", orb);
    art.style.cssText = "inset:0;background:linear-gradient(180deg, #2A2068 0%, #161130 100%);";
    art.innerHTML = `<svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="none" style="position:absolute;inset:0">
      <defs><radialGradient id="puLsun" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFD48A"/><stop offset=".7" stop-color="#FFB547"/><stop offset="1" stop-color="#E8902A"/></radialGradient></defs>
      <circle cx="50" cy="56" r="22" fill="url(#puLsun)"/>
      <rect x="0" y="62" width="100" height="38" fill="#161130"/>
      <g stroke="#B9A8F2" stroke-width="1.1" opacity=".75"><line x1="14" y1="68" x2="86" y2="68"/><line x1="22" y1="74" x2="78" y2="74" opacity=".7"/><line x1="30" y1="80" x2="70" y2="80" opacity=".5"/><line x1="38" y1="86" x2="62" y2="86" opacity=".3"/></g>
      <text x="10" y="18" font-family="Serif" font-style="italic" font-size="13" fill="#F5F1FA">VH</text></svg>`;
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = `left:0;width:1080px;top:${OY + 196}px;text-align:center;font:600 38px var(--sans);color:var(--ivory);letter-spacing:-.01em;white-space:nowrap;`;
    lab.innerHTML = `Listening<span class="d" style="display:inline-block;width:40px;text-align:left"></span>`;
    return { OX, OY, halo, rings, bars, bx: bars.getContext("2d"), card, info, orb, blobs, wave, wb, art, lab, dots: lab.querySelector(".d"),
      parts: [...info.children], eq, eqb };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d, OX = s.OX, OY = s.OY;
    const ex = k.out(0.18, iCubic);
    const grow = spring(lt, 0.62, 15);
    const MT = 0.56;                                    // match found
    const m = ioQuint(clamp((lt - MT) / 0.2));          // orb -> cover morph
    const listening = lt < MT + 0.04;
    // orb geometry: circle (r 125) -> rounded square cover in the card
    const R0 = 125 * clamp(grow, 0, 1.15) * (1 + 0.035 * Math.sin(lt * 18) * (1 - m));
    const cx = lerp(OX, 90 + 30 + 76, m), cy = lerp(OY, 1192 + 108, m) + ex * 30;
    const sz = lerp(R0 * 2, 152, m), rad = lerp(sz / 2, 22, m);
    Object.assign(s.orb.style, { left: (cx - sz / 2).toFixed(1) + "px", top: (cy - sz / 2).toFixed(1) + "px",
      width: sz.toFixed(1) + "px", height: sz.toFixed(1) + "px", borderRadius: rad.toFixed(1) + "px" });
    s.orb.style.opacity = (clamp(grow * 3) * (1 - ex)).toFixed(3);
    s.orb.style.filter = ex > 0.01 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    s.halo.style.opacity = (clamp(grow) * (1 - clamp(m * 1.6)) * (0.85 + 0.15 * Math.sin(lt * 14))).toFixed(3);
    s.halo.style.transform = `scale(${(0.6 + 0.4 * clamp(grow, 0, 1.1)).toFixed(3)})`;
    // liquid core: blobs orbit at different speeds
    s.blobs.forEach((b, i) => {
      const a = lt * (2.2 + i * 0.9) * (i % 2 ? -1 : 1) + i * 1.7, rr = 18 + i * 4;
      b.style.left = (19 + Math.cos(a) * rr).toFixed(2) + "%"; b.style.top = (19 + Math.sin(a) * rr).toFixed(2) + "%";
    });
    // waveform mark in the orb
    s.wb.forEach((b, i) => {
      const h = 18 + 52 * Math.abs(Math.sin(lt * 11 + i * 1.3) * Math.sin(lt * 4.3 + i * 0.7));
      b.style.height = (h * (1 - m)).toFixed(1) + "px";
    });
    s.wave.style.opacity = (1 - clamp(m * 2.5)).toFixed(3);
    s.art.style.opacity = clamp((m - 0.35) / 0.4).toFixed(3);
    // pulse rings
    s.rings.forEach((r, i) => {
      const ph = (lt - 0.08 - i * 0.17);
      const p = ph > 0 && lt < MT + 0.2 ? clamp(ph / 0.55) : 0;
      const on = ph > 0 && p < 1 && lt < MT + 0.25;
      vis(r, on);
      if (on) { const sc = (R0 / 150) + oCubic(p) * 1.5; r.style.transform = `scale(${sc.toFixed(4)})`;
        r.style.opacity = ((1 - p) * 0.75 * (1 - m)).toFixed(3); r.style.borderWidth = (2 / sc * 1.4).toFixed(2) + "px"; }
    });
    // level bars around the orb
    const g = s.bx; g.clearRect(0, 0, 640, 640);
    const ba = clamp((lt - 0.1) / 0.15) * (1 - clamp(m * 2));
    if (ba > 0) {
      g.save(); g.translate(320, 320); g.lineCap = "round";
      for (let i = 0; i < 64; i++) {
        const a = i / 64 * Math.PI * 2 - Math.PI / 2;
        const v = Math.abs(Math.sin(lt * 9 + i * 0.55) * Math.sin(lt * 5.1 + i * 1.9)) * 0.8 + 0.2 * Math.abs(Math.sin(i * 2.3));
        const r0 = R0 + 22, r1 = r0 + 8 + v * 46;
        g.strokeStyle = `rgba(185,168,242,${(0.35 + 0.55 * v) * ba})`; g.lineWidth = 4;
        g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
      }
      g.restore();
    }
    // label
    const la = clamp((lt - 0.12) / 0.14) * (1 - clamp((lt - MT) / 0.1));
    vis(s.lab, la > 0);
    txt(s.dots, ".".repeat(1 + Math.floor(lt * 7) % 3));
    fx(s.lab, la, (1 - la) * 6, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
    // result card unfolds from the cover
    const cp = clamp(spring(lt - MT - 0.06, 0.78, 15), 0, 1.05);
    vis(s.card, cp > 0.001);
    s.card.style.transform = `translateY(${(ex * 30).toFixed(1)}px) scaleX(${(0.2 + 0.8 * cp).toFixed(4)})`;
    s.card.style.opacity = (clamp(cp * 3) * (1 - ex)).toFixed(3);
    s.card.style.filter = ex > 0.01 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    s.parts.forEach((p, i) => {
      const a = oQuint(clamp((lt - MT - 0.14 - i * 0.05) / 0.18));
      p.style.opacity = a.toFixed(3);
      p.style.transform = `translateY(${((1 - a) * 18).toFixed(1)}px) scaleX(${(1 / (0.2 + 0.8 * cp)).toFixed(4)})`;
      p.style.transformOrigin = "0 50%";
    });
    s.eqb.forEach((b, i) => { b.style.height = (12 + 46 * Math.abs(Math.sin(lt * 10 + i * 1.7) * Math.cos(lt * 3.3 + i))).toFixed(1) + "px"; });
    const ea = oQuint(clamp((lt - MT - 0.3) / 0.16));
    s.eq.style.opacity = ea.toFixed(3); s.eq.style.transform = `scaleX(${(1 / (0.2 + 0.8 * cp)).toFixed(4)})`;
    void listening; void D;
  },
});
