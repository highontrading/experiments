// Locket: a heart-shaped champagne-gold locket swings in on its chain and opens on a side hinge, revealing his live photo inside.
FX.def("pk_locket", {
  name: "Locket", cat: "frame",
  desc: "A polished champagne-gold heart locket swings in on a fine chain, its engraved lid opens on a side hinge to reveal his live portrait inside, a light glint runs over the metal and the inner lid reads 'always' in script.",
  use: "Sentimental beats, favourites and 'keep this one close' moments: anniversaries, best looks, people you love.",
  needs: [],
  params: { monogram: "V", inscription: "always" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-chime", 0.16, -22], ["pv-click", 0.3, -15], ["pv-glass", 0.36, -22], ["pv-shimmer", 0.5, -22], ["pv-reverse", 0.98, -21]],
  setup(L) {
    const P = this.params;
    const HP = "M200 360 C 120 300 20 230 20 130 C 20 65 70 20 130 20 C 165 20 190 40 200 65 C 210 40 235 20 270 20 C 330 20 380 65 380 130 C 380 230 280 300 200 360 Z";
    const sc = (f) => HP.replace(/(-?\d+\.?\d*) (-?\d+\.?\d*)/g, (m, x, y) => `${(200 + (x - 200) * f).toFixed(1)} ${(194 + (y - 194) * f).toFixed(1)}`);
    const goldStops = `<stop offset="0" stop-color="#F6E3B8"/><stop offset=".22" stop-color="#E2C18A"/><stop offset=".48" stop-color="#B8894A"/><stop offset=".7" stop-color="#EBCF97"/><stop offset="1" stop-color="#8C6534"/>`;
    const veil = el("div", "abs", L.OV);
    veil.style.cssText = "inset:0;background:radial-gradient(70% 45% at 55% 60%, rgba(110,26,49,.10), rgba(110,26,49,.32));";
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:340px;top:960px;width:400px;height:380px;transform-origin:200px -300px;";
    // chain: fine links fading upward
    let links = "";
    for (let i = 0; i < 24; i++) { const y = 16 - i * 13; const v = i % 2 === 0;
      links += `<ellipse cx="200" cy="${y}" rx="${v ? 4.2 : 1.6}" ry="7.5" fill="none" stroke="url(#lk-cg)" stroke-width="2.4" opacity="${(1 - i / 26).toFixed(2)}"/>`; }
    const chain = el("div", "abs", wrap);
    chain.style.cssText = "left:0;top:-330px;width:400px;height:360px;";
    chain.innerHTML = `<svg width="400" height="360" viewBox="0 -320 400 360" style="overflow:visible"><defs><linearGradient id="lk-cg" x1="0" y1="0" x2="1" y2="0">${goldStops}</linearGradient></defs>${links}
      <circle cx="200" cy="22" r="11" fill="none" stroke="url(#lk-cg)" stroke-width="5"/></svg>`;
    // claret shadow
    const shadow = el("div", "abs", wrap);
    shadow.style.cssText = "left:0;top:0;width:400px;height:380px;";
    shadow.innerHTML = `<svg width="400" height="380" style="overflow:visible"><path d="${HP}" fill="rgba(110,26,49,.5)" transform="translate(18 34)" style="filter:blur(18px)"/></svg>`;
    // base half: gold shell with a recessed bed
    const base = el("div", "abs", wrap);
    base.style.cssText = "left:0;top:0;width:400px;height:380px;";
    base.innerHTML = `<svg width="400" height="380"><defs>
      <linearGradient id="lk-g1" x1="0" y1="0" x2="1" y2="1">${goldStops}</linearGradient>
      <linearGradient id="lk-g2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7A5A2C"/><stop offset=".5" stop-color="#B8894A"/><stop offset="1" stop-color="#5E3F1C"/></linearGradient></defs>
      <path d="${HP}" fill="url(#lk-g1)"/><path d="${HP}" fill="none" stroke="#7A5A2C" stroke-width="2" opacity=".6"/>
      <path d="${sc(0.9)}" fill="none" stroke="#FFF1CF" stroke-width="2" opacity=".75"/>
      <path d="${sc(0.86)}" fill="url(#lk-g2)"/><path d="${HP}" fill="url(#lk-dome)"/></svg>`;
    // the photo inside, clipped to the bed
    const photo = el("div", "abs", wrap);
    photo.style.cssText = `left:0;top:0;width:400px;height:380px;overflow:hidden;clip-path:path('${sc(0.82)}');`;
    const pimg = el("div", "abs", photo);
    // crop on his head and shoulders
    const S = 0.62;
    pimg.style.cssText = `left:${(200 - 538 * S).toFixed(1)}px;top:${(186 - 520 * S).toFixed(1)}px;width:${1080 * S}px;height:${1920 * S}px;background-size:100% 100%;filter:sepia(.22) saturate(.92) contrast(1.04) brightness(1.03);`;
    const pin = el("div", "abs", photo);
    pin.style.cssText = "inset:0;";
    pin.innerHTML = `<svg width="400" height="380"><path d="${sc(0.82)}" fill="none" stroke="rgba(60,30,10,.55)" stroke-width="22" style="filter:blur(9px)"/>
      <path d="${sc(0.82)}" fill="none" stroke="rgba(255,240,210,.18)" stroke-width="2"/></svg>`;
    const glass = el("div", "abs", photo);   // glass over the photo
    glass.style.cssText = "left:-200px;top:-100px;width:160px;height:700px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.35),rgba(255,255,255,0));mix-blend-mode:screen;";
    // lid: front (engraved) and inside (inscription), hinged on the left
    const persp = el("div", "abs", wrap);
    persp.style.cssText = "left:0;top:0;width:400px;height:380px;perspective:1300px;";
    const lid = el("div", "abs", persp);
    lid.style.cssText = "left:0;top:0;width:400px;height:380px;transform-style:preserve-3d;transform-origin:22px 150px;";
    const front = el("div", "abs", lid);
    front.style.cssText = "left:0;top:0;width:400px;height:380px;backface-visibility:hidden;-webkit-backface-visibility:hidden;";
    let beads = ""; const pth = document.createElementNS("http://www.w3.org/2000/svg", "path"); pth.setAttribute("d", sc(0.84));
    const svgTmp = document.createElementNS("http://www.w3.org/2000/svg", "svg"); svgTmp.appendChild(pth); document.body.appendChild(svgTmp);
    const len = pth.getTotalLength();
    for (let i = 0; i < 64; i++) { const p = pth.getPointAtLength(len * i / 64); beads += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3" fill="url(#lk-bd)"/>`; }
    svgTmp.remove();
    front.innerHTML = `<svg width="400" height="380"><defs>
      <linearGradient id="lk-f1" x1="0" y1="0" x2="1" y2="1">${goldStops}</linearGradient>
      <radialGradient id="lk-bd" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#FFF4D6"/><stop offset="1" stop-color="#8C6534"/></radialGradient>
      <radialGradient id="lk-gem" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#FFB08A"/><stop offset=".45" stop-color="#FF5A1F"/><stop offset="1" stop-color="#9E2A10"/></radialGradient>
      <radialGradient id="lk-dome" cx="38%" cy="28%" r="80%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <path d="${HP}" fill="url(#lk-f1)"/>
      <path d="${HP}" fill="url(#lk-dome)"/>
      <path d="${HP}" fill="none" stroke="#7A5A2C" stroke-width="2" opacity=".55"/>
      <path d="${sc(0.92)}" fill="none" stroke="#FFF1CF" stroke-width="1.5" opacity=".7"/>
      ${beads}
      <path d="${sc(0.72)}" fill="none" stroke="#8C6534" stroke-width="1.4" opacity=".55"/>
      <text x="203" y="232" text-anchor="middle" font-family="Serif" font-style="italic" font-size="170" fill="#FFF1CF" opacity=".55">${P.monogram}</text>
      <text x="200" y="228" text-anchor="middle" font-family="Serif" font-style="italic" font-size="170" fill="#8C6534" opacity=".85">${P.monogram}</text>
      <circle cx="200" cy="292" r="10" fill="url(#lk-gem)" stroke="#E2C18A" stroke-width="3"/>
      <circle cx="197" cy="288" r="3" fill="#fff" opacity=".8"/></svg>`;
    const inner = el("div", "abs", lid);
    inner.style.cssText = "left:0;top:0;width:400px;height:380px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);";
    inner.innerHTML = `<svg width="400" height="380"><defs><linearGradient id="lk-i1" x1="1" y1="0" x2="0" y2="1">${goldStops}</linearGradient></defs>
      <g transform="translate(400 0) scale(-1 1)"><path d="${HP}" fill="url(#lk-i1)"/><path d="${HP}" fill="url(#lk-dome)"/><path d="${HP}" fill="none" stroke="#7A5A2C" stroke-width="2" opacity=".55"/><path d="${sc(0.86)}" fill="none" stroke="#8C6534" stroke-width="2" opacity=".5"/></g>
      <text x="200" y="200" text-anchor="middle" font-family="Hand" font-size="92" fill="#7A5A2C" opacity=".85" transform="rotate(-8 200 200)">${P.inscription}</text></svg>`;
    // hinge knuckle
    const hinge = el("div", "abs", wrap);
    hinge.style.cssText = "left:12px;top:112px;width:20px;height:80px;border-radius:10px;background:linear-gradient(90deg,#8C6534,#F6E3B8 45%,#B8894A);box-shadow:0 4px 8px rgba(110,26,49,.3);";
    // glint across the closed lid
    const glint = el("div", "abs", front);
    glint.style.cssText = `left:0;top:0;width:400px;height:380px;overflow:hidden;clip-path:path('${HP}');`;
    const gb = el("div", "abs", glint);
    gb.style.cssText = "left:-180px;top:-200px;width:120px;height:800px;background:linear-gradient(90deg,rgba(255,250,235,0),rgba(255,250,235,.85),rgba(255,250,235,0));mix-blend-mode:screen;";
    return { veil, wrap, lid, pimg, glass, gb, shadow, chain };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.2, iCubic);
    // background softens so the gold reads
    const bg = k.env(0.2, 0.2, oCubic, ioCubic);
    L.video({ blur: 7 * bg });
    fx(s.veil, bg);
    // swing in on the chain: drops from above, pendulum settles
    const dr = spring(lt, 0.72, 13);
    const sw = 9 * Math.exp(-lt * 3.2) * Math.sin(lt * 9.5 + 0.4) + 1.2 * Math.sin(lt * 4.4);
    // open: slides right so the open pair is centred
    const op = clamp((lt - 0.3) / 0.36);
    const oe = spring(Math.max(0, lt - 0.3), 0.66, 12);
    const ang = -150 * oe;
    const shiftX = 165 * ioCubic(op);
    const y = (1 - dr) * -200 + ex * 260;
    fx(s.wrap, clamp(lt / 0.1) * (1 - ex), (1 - clamp(dr * 1.4)) * 8 + ex * 10,
      `translate(${shiftX.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(sw * (1 - ex)).toFixed(2)}deg) scale(${(lerp(0.86, 1, dr) * (1 - 0.1 * ex)).toFixed(3)})`);
    s.lid.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
    // live portrait inside
    L.frameEl(s.pimg);
    // glints
    const gp = ioCubic(clamp((lt - 0.05) / 0.32));
    s.gb.style.transform = `translateX(${(gp * 760).toFixed(1)}px) rotate(20deg)`;
    const gl = ioCubic(clamp((lt - 0.55) / 0.5));
    s.glass.style.transform = `translateX(${(gl * 820).toFixed(1)}px) rotate(18deg)`;
  },
});
