// Prize Rosette: a pleated claret satin prize rosette "BEST DRESSED" spins in and pins to his tee, ribbon tails swinging.
FX.def("pk_prize-rosette", {
  name: "Prize Rosette", cat: "decor",
  desc: "A pleated claret satin prize rosette with a blush inner ruffle, champagne-gold rim and a cream 'Best Dressed Nº1' centre spins in from the corner, pins itself to his chest with a squash and a gold glint, and its V-cut ribbon tails swing to rest as satin light travels round the pleats.",
  use: "Wins, awards, 'best dressed', first place and compliments: whenever someone deserves a ribbon.",
  needs: ["head"],
  params: { top: "BEST", bottom: "DRESSED" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-whip", 0.12, -20, 0.3], ["pv-thump", 0.36, -12], ["pv-click", 0.37, -18], ["pv-shimmer", 0.44, -20], ["pv-chime", 0.6, -21], ["pv-reverse", 1.3, -22]],
  setup(L) {
    const P = this.params;
    const scal = (n, r0, r1, steps = 6) => {   // scalloped circle as a clip-path polygon (centred in a 2*r1 box)
      const pts = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < steps; j++) {
        const t = (i + j / steps) / n, a = t * Math.PI * 2, r = r0 + (r1 - r0) * Math.sin((j / steps) * Math.PI);
        pts.push(`${(r1 + Math.cos(a) * r).toFixed(1)}px ${(r1 + Math.sin(a) * r).toFixed(1)}px`);
      }
      return `polygon(${pts.join(",")})`;
    };
    const root = el("div", "abs", L.IF);
    root.style.cssText = "left:0;top:0;width:0;height:0;";
    const body = el("div", "abs", root);   // everything that spins
    body.style.cssText = "left:0;top:0;width:0;height:0;filter:drop-shadow(0 18px 18px rgba(110,26,49,.38)) drop-shadow(0 4px 5px rgba(110,26,49,.25));";
    // ribbon tails (behind the rosette)
    const tail = (rot) => { const t = el("div", "abs", body);
      t.style.cssText = `left:-40px;top:0;width:80px;height:330px;transform-origin:40px 0;clip-path:polygon(0 0,100% 0,100% 100%,50% 86%,0 100%);
        background:linear-gradient(90deg,#E2C18A 0 3px,transparent 3px calc(100% - 3px),#E2C18A calc(100% - 3px)),
          linear-gradient(90deg,#4E0F22 0%,#8E2440 26%,#C2506B 46%,#9E2A48 62%,#5A1227 100%);`;
      const fold = el("div", "abs", t); fold.style.cssText = "left:0;top:0;width:100%;height:100%;background:linear-gradient(180deg,rgba(42,11,20,.35),rgba(42,11,20,0) 30%,rgba(255,220,210,.12) 60%,rgba(42,11,20,.18));";
      t.dataset.r = rot; return t; };
    const tails = [tail(-17), tail(15)];
    const R1 = 172, R2 = 118;
    const ring = el("div", "abs", body);
    ring.style.cssText = `left:${-R1}px;top:${-R1}px;width:${R1 * 2}px;height:${R1 * 2}px;clip-path:${scal(30, R1 - 12, R1)};
      background:radial-gradient(circle at 50% 50%, rgba(42,11,20,.55) 0 ${R2 - 10}px, rgba(42,11,20,0) ${R2 + 26}px, rgba(255,230,225,.10) ${R1 - 18}px, rgba(42,11,20,.25) ${R1}px),
        repeating-conic-gradient(from 0deg,#6E1A31 0deg,#A3324F 3.4deg,#C24F6A 5.2deg,#8E2440 8.4deg,#6E1A31 12deg);`;
    const sheen = el("div", "abs", body);
    sheen.style.cssText = `left:${-R1}px;top:${-R1}px;width:${R1 * 2}px;height:${R1 * 2}px;clip-path:${scal(30, R1 - 12, R1)};mix-blend-mode:screen;`;
    const ruff = el("div", "abs", body);
    ruff.style.cssText = `left:${-R2}px;top:${-R2}px;width:${R2 * 2}px;height:${R2 * 2}px;clip-path:${scal(22, R2 - 9, R2)};
      background:radial-gradient(circle, rgba(110,26,49,.35) 0 70px, rgba(110,26,49,0) 92px, rgba(110,26,49,.18) ${R2}px),
        repeating-conic-gradient(from 4deg,#E6A3AC 0deg,#FBE3E4 4.5deg,#F3C2C8 9deg,#E6A3AC 16.36deg);`;
    const rim = el("div", "abs", body);
    rim.style.cssText = "left:-84px;top:-84px;width:168px;height:168px;border-radius:50%;background:conic-gradient(from 210deg,#B8894A,#F2DDB0,#C99A57,#E2C18A,#9C7038,#F2DDB0,#B8894A);box-shadow:0 3px 8px rgba(110,26,49,.35);";
    const face = el("div", "abs", body);
    face.style.cssText = "left:-74px;top:-74px;width:148px;height:148px;border-radius:50%;background:radial-gradient(circle at 40% 32%,#FFFDF9,#FBEFE6 70%,#F1DCD0);box-shadow:inset 0 2px 6px rgba(110,26,49,.25);";
    face.innerHTML = `<svg width="148" height="148" viewBox="-74 -74 148 148" style="position:absolute;inset:0">
        <circle r="66" fill="none" stroke="rgba(110,26,49,.3)" stroke-width="1"/>
        <text y="-25" text-anchor="middle" font-family="Mono" font-weight="700" font-size="23" letter-spacing="4" fill="#6E1A31">${P.top}</text>
        <text y="20" text-anchor="middle" font-family="Serif" font-style="italic" font-size="52" fill="#2A0B14">N<tspan font-size="28" dy="-17">º</tspan><tspan dy="17" fill="#FF5A1F">1</tspan></text>
        <text y="46" text-anchor="middle" font-family="Mono" font-weight="700" font-size="22" letter-spacing="1" fill="#6E1A31">${P.bottom}</text></svg>`;
    // gold pin glint
    const glint = el("div", "abs", root);
    glint.style.cssText = "left:-70px;top:-70px;width:140px;height:140px;mix-blend-mode:screen;";
    glint.innerHTML = `<svg width="140" height="140" viewBox="-70 -70 140 140"><g fill="#FFF1D6">
      <path d="M0,-64 L4,-4 L64,0 L4,4 L0,64 L-4,4 L-64,0 L-4,-4Z"/><circle r="9" fill="#FFFFFF"/></g></svg>`;
    return { root, body, tails, sheen, glint };
  },
  frame(k, L, s) {
    const lt = k.lt, [hx, ht] = k.head;
    // pin point on his chest (left side of his chest, camera-right), follows his upper body
    const px = 636 + (hx - 538) * 0.85, py = 772 + (ht - 353);
    // flight: spins in from the top-right on a curved path, lands at 0.36 s
    const D = 0.36, fp = clamp(lt / D), fe = ioCubic(fp), land = oQuint(fp);
    const x0 = 1180, y0 = 560;
    const cx = lerp(x0, px, land) + Math.sin(fe * Math.PI) * -60, cy = lerp(y0, py, fe) - Math.sin(fe * Math.PI) * 40;
    const spin = (1 - land) * 540;
    const sc0 = lerp(1.7, 1, oCubic(fp));
    // pin impact: squash and settle
    const it = lt - D, sq = it > 0 ? Math.exp(-it * 9) * Math.sin(it * 34) : 0;
    const ex = k.out(0.22, iCubic);
    const BS = 0.76;   // rosette size on his chest
    const sx = BS * sc0 * (1 + 0.07 * sq) * (1 - 0.6 * ex), sy = BS * sc0 * (1 - 0.07 * sq) * (1 - 0.6 * ex);
    s.root.style.transform = `translate(${(cx + ex * 40).toFixed(1)}px,${(cy + ex * 120).toFixed(1)}px)`;
    s.root.style.opacity = (clamp(lt / 0.06) * (1 - ex)).toFixed(3);
    const bl = (1 - oCubic(clamp(fp * 1.2))) * 7 + ex * 6;
    s.body.style.transform = `rotate(${(spin + ex * -70 + Math.sin(lt * 2.4) * 1.2).toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)})`;
    s.body.style.filter = `drop-shadow(0 ${(18 + (sc0 - 1) * 60).toFixed(1)}px ${(18 + (sc0 - 1) * 40).toFixed(1)}px rgba(110,26,49,.38)) drop-shadow(0 4px 5px rgba(110,26,49,.25))` + (bl > 0.05 ? ` blur(${bl.toFixed(2)}px)` : "");
    // tails: damped pendulum after the pin, counter-rotating against the spin
    s.tails.forEach((t, i) => {
      const base = +t.dataset.r;
      const sw = it > 0 ? 16 * Math.exp(-it * 3.2) * Math.sin(it * 9 + i * 0.9) : 0;
      t.style.transform = `rotate(${(base - spin + sw + Math.sin(lt * 2.4 + i) * 1.5).toFixed(2)}deg)`;
    });
    // satin light travelling round the pleats
    const sa = 40 + lt * 150;
    s.sheen.style.background = `conic-gradient(from ${sa.toFixed(1)}deg, rgba(255,236,228,0) 0deg, rgba(255,236,228,.32) 26deg, rgba(255,236,228,0) 62deg, rgba(255,236,228,0) 180deg, rgba(255,236,228,.18) 210deg, rgba(255,236,228,0) 240deg)`;
    // gold glint on landing
    const gp = clamp((lt - D) / 0.32);
    s.glint.style.opacity = (gp > 0 && gp < 1 ? Math.sin(gp * Math.PI) : 0).toFixed(3);
    s.glint.style.transform = `translate(38px,-44px) rotate(${(gp * 90).toFixed(1)}deg) scale(${(0.3 + 0.8 * Math.sin(gp * Math.PI)).toFixed(3)})`;
  },
});
