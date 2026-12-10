// Slide Mount: the live shot shrinks and drops into a 35 mm slide mount lying on a glowing lightbox, gets a saffron grease-pencil mark, then zooms back.
FX.def("pu_slide-mount", {
  name: "Slide Mount", cat: "frame",
  desc: "The live shot shrinks and drops into a pearl 35 mm slide mount on a glowing violet lightbox beside two other slides, a saffron grease pencil circles it as the keeper, then the camera dives back into the frame.",
  use: "Selects, favourites, 'this is the one', archive or film-photography moments, and portfolio beats.",
  needs: [],
  params: { stock: "VELVET 64", note: "keeper" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.3, -14], ["pv-click", 0.32, -20], ["paper", 0.46, -20], ["pv-reverse", 0.92, -16]],
  setup(L) {
    const P = this.params;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:radial-gradient(80% 60% at 50% 55%, #241C4C 0%, #130F2B 70%, #0D0A1C 100%);";
    // the lightbox: a glowing violet-pearl table panel
    const box = el("div", "abs", stage);
    box.style.cssText = "left:48px;top:388px;width:984px;height:1250px;border-radius:40px;background:radial-gradient(70% 55% at 50% 48%, #E8E1FA 0%, #C9BCF2 38%, #8F7DE0 78%, #6E5BD6 100%);box-shadow:0 0 0 10px rgba(22,16,52,.9), 0 0 0 11px rgba(245,241,250,.14), 0 40px 120px rgba(110,91,214,.35);overflow:hidden";
    box.innerHTML = `<div style="position:absolute;inset:0;background-image:linear-gradient(rgba(22,16,52,.07) 1px, transparent 1px),linear-gradient(90deg, rgba(22,16,52,.07) 1px, transparent 1px);background-size:82px 82px"></div>
      <div style="position:absolute;left:26px;top:22px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(22,16,52,.55)">LIGHTBOX · 5000K</div>
      <div style="position:absolute;right:26px;bottom:20px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(22,16,52,.45)">ROLL 07 / 36</div>`;
    const mountSVG = (w, h, B, Bt, Bb, id, label, num) => `<svg width="${w + 2 * B}" height="${h + Bt + Bb}" viewBox="0 0 ${w + 2 * B} ${h + Bt + Bb}" style="position:absolute;left:${-B}px;top:${-Bt}px;overflow:visible">
        <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBF9FE"/><stop offset=".55" stop-color="#EDE7F7"/><stop offset="1" stop-color="#D6CCEE"/></linearGradient></defs>
        <path fill-rule="evenodd" fill="url(#${id})" d="M${0.12 * B} 0 H${w + 2 * B - 0.12 * B} Q${w + 2 * B} 0 ${w + 2 * B} ${0.12 * B} V${h + Bt + Bb - 0.12 * B} Q${w + 2 * B} ${h + Bt + Bb} ${w + 2 * B - 0.12 * B} ${h + Bt + Bb} H${0.12 * B} Q0 ${h + Bt + Bb} 0 ${h + Bt + Bb - 0.12 * B} V${0.12 * B} Q0 0 ${0.12 * B} 0 Z
          M${B + 30} ${Bt} H${B + w - 30} Q${B + w} ${Bt} ${B + w} ${Bt + 30} V${Bt + h - 30} Q${B + w} ${Bt + h} ${B + w - 30} ${Bt + h} H${B + 30} Q${B} ${Bt + h} ${B} ${Bt + h - 30} V${Bt + 30} Q${B} ${Bt} ${B + 30} ${Bt} Z"/>
        <rect x="${B - 3}" y="${Bt - 3}" width="${w + 6}" height="${h + 6}" rx="32" fill="none" stroke="rgba(110,91,214,.35)" stroke-width="6"/>
        <text x="${B + w / 2}" y="${Bt * 0.62}" text-anchor="middle" font-family="Mono" font-weight="500" font-size="${Bt * 0.3}" letter-spacing="${Bt * 0.06}" fill="#3A2F78">${label}</text>
        <text x="${B * 0.5}" y="${Bt + h / 2}" text-anchor="middle" font-family="Mono" font-weight="700" font-size="${B * 0.3}" fill="#3A2F78" transform="rotate(-90 ${B * 0.5} ${Bt + h / 2})">▲ ${num}</text>
        <text x="${B + w / 2}" y="${Bt + h + Bb * 0.5}" text-anchor="middle" font-family="Serif" font-style="italic" font-size="${Bb * 0.36}" fill="#221B45">No. ${num}</text>
      </svg>`;
    // two neighbour slides on the table (other moments of the same shoot)
    const others = [[120, 880, -12, 120], [975, 1380, 10, 300]].map(([x, y, r, f], i) => {
      const g = el("div", "abs", stage);
      g.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;`;
      const win = el("div", "abs", g); win.style.cssText = "left:0;top:0;width:1080px;height:1920px;border-radius:28px;";
      g.insertAdjacentHTML("beforeend", mountSVG(1080, 1920, 170, 190, 300, `smO${i}`, P.stock, String(i ? 14 : 3).padStart(2, "0")));
      return { g, win, x, y, r, f };
    });
    // the hero slide = the live shot
    const hero = el("div", "abs", stage);
    hero.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;";
    const hshadow = el("div", "abs", hero);
    hshadow.style.cssText = "left:-170px;top:-190px;width:1420px;height:2410px;border-radius:40px;box-shadow:0 70px 120px rgba(8,4,28,.55), 0 20px 40px rgba(8,4,28,.35);";
    const win = el("div", "abs", hero); win.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const mount = el("div", "abs", hero); mount.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    mount.innerHTML = mountSVG(1080, 1920, 170, 190, 300, "smH", P.stock, "07");
    // saffron grease-pencil loop + note on the bottom border
    const mark = el("div", "abs", hero);
    mark.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    mark.innerHTML = `<svg width="1080" height="2300" viewBox="0 0 1080 2300" style="position:absolute;left:0;top:0;overflow:visible">
      <path class="loop" d="M800 2060 C 900 1990, 1150 1995, 1160 2070 C 1170 2150, 920 2170, 810 2120 C 750 2090, 770 2040, 860 2020" fill="none" stroke="#FFB547" stroke-width="16" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>
      <text class="note" x="980" y="2105" text-anchor="middle" font-family="Hand" font-size="96" fill="#FFB547" opacity="0">${P.note}</text></svg>`;
    return { stage, box, others, hero, hshadow, win, mount, loop: mark.querySelector(".loop"), note: mark.querySelector(".note") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const dp = clamp(lt / 0.34), ex = ioCubic(clamp((lt - 0.94) / (k.d - 0.94)));
    const S0 = 0.4;
    const drop = oExpo(dp);
    const bounce = spring(lt - 0.18, 0.45, 18);
    let sc = lerp(1, S0, drop) * (1 + 0.035 * (1 - clamp(bounce)) * (lt > 0.18 ? 1 : 0));
    sc *= 1 + 0.025 * clamp((lt - 0.34) / 0.6);           // slow push while it sits
    sc = lerp(sc, 1, ex);
    const rot = lerp(-3.2 * drop, 0, ex), ty = lerp(36 * drop, 0, ex);
    const done = lt >= k.d - 0.001;
    vis(s.stage, !done);
    if (done) return;
    L.frameEl(s.win, k.ft);
    s.hero.style.transform = `translate(0px, ${ty.toFixed(1)}px) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(5)})`;
    const shown = clamp((1 - sc) / (1 - S0));
    s.hshadow.style.opacity = shown.toFixed(3);
    // background + neighbours fade/slide in with the drop
    s.box.style.opacity = clamp(shown * 1.4).toFixed(3);
    s.box.style.transform = `scale(${(1.08 - 0.08 * shown).toFixed(4)})`;
    s.others.forEach((o, i) => {
      L.frameEl(o.win, Math.max(0, Math.min(357, o.f)));
      const a = clamp(shown * 1.3 - 0.15 * i);
      const z = 0.2 + 0.015 * a;
      o.g.style.transform = `translate(${(o.x - 540 * z + (1 - a) * (i ? 260 : -260)).toFixed(1)}px, ${(o.y - 960 * z).toFixed(1)}px) rotate(${o.r}deg) scale(${z.toFixed(4)})`;
      o.g.style.opacity = a.toFixed(3);
      o.g.style.filter = "brightness(.94) drop-shadow(0 110px 90px rgba(8,4,28,.5))";
    });
    // grease pencil
    const lp = ioSine(clamp((lt - 0.42) / 0.3)) * (1 - ex);
    s.loop.setAttribute("stroke-dashoffset", (1 - lp).toFixed(4));
    s.loop.style.opacity = (1 - ex).toFixed(3);
    s.note.setAttribute("opacity", (clamp((lt - 0.55) / 0.12) * (1 - ex)).toFixed(3));
  },
});
