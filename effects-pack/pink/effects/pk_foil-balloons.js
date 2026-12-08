// Foil Balloons: puffy rose-gold foil letter balloons float up on curling ribbons and bob in front of his legs, spelling a
// word; real lighting on the inflated foil, crinkles and a travelling glint.
FX.def("pk_foil-balloons", {
  name: "Foil Balloons", cat: "text",
  desc: "Puffy rose-gold foil letter balloons float up on curling cream ribbons and bob in a loose row in front of him, spelling a word, with inflated-foil lighting, fine crinkles and a glint that travels across the metal; one ribbon is tied in ember.",
  use: "Celebrations, launches, milestones and birthdays: any word that deserves a party without going cheap.",
  needs: [],
  params: { word: "ICON" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-pop", 0.08, -20, -0.5], ["pv-pop2", 0.14, -20, -0.15], ["pv-pop3", 0.2, -20, 0.15], ["pv-pop", 0.26, -20, 0.5], ["pv-shimmer", 0.42, -20], ["swoosh-up", 1.0, -20]],
  setup(L) {
    const P = this.params, word = [...P.word];
    const SW = 300, SH = 340;
    const defs = el("div", "abs", L.OV);
    defs.style.cssText = "left:0;top:0;width:0;height:0;";
    defs.innerHTML = `<svg width="0" height="0" style="position:absolute"><defs>
      <linearGradient id="fb-rg" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#F7D6C7"/><stop offset=".34" stop-color="#E2A28E"/><stop offset=".52" stop-color="#A3564C"/><stop offset=".68" stop-color="#C97E6B"/><stop offset="1" stop-color="#F1C6B4"/></linearGradient>
      <filter id="fb-puff" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="13" result="b"/>
        <feTurbulence type="fractalNoise" baseFrequency=".03 .06" numOctaves="2" seed="8" result="n"/>
        <feComposite in="b" in2="n" operator="arithmetic" k1="0" k2="1" k3=".13" k4="0" result="h"/>
        <feDiffuseLighting in="h" surfaceScale="10" diffuseConstant="1.05" lighting-color="#FFFFFF" result="diff"><feDistantLight azimuth="235" elevation="48"/></feDiffuseLighting>
        <feComposite in="diff" in2="SourceGraphic" operator="arithmetic" k1="1.18" k2="0" k3="0" k4="0" result="lit"/>
        <feSpecularLighting in="h" surfaceScale="10" specularConstant="1.35" specularExponent="26" lighting-color="#FFF6EC" result="spec"><fePointLight class="fl" x="40" y="-120" z="260"/></feSpecularLighting>
        <feComposite in="spec" in2="SourceAlpha" operator="in" result="specIn"/>
        <feComposite in="lit" in2="SourceAlpha" operator="in" result="litIn"/>
        <feComposite in="specIn" in2="litIn" operator="arithmetic" k1="0" k2="1" k3="1" k4="0"/>
      </filter></defs></svg>`;
    const light = defs.querySelector(".fl");
    // ribbons, drawn in one full-frame svg behind the balloons
    const rib = el("div", "abs", L.OV);
    rib.style.cssText = "inset:0;";
    rib.innerHTML = `<svg width="1080" height="1920" style="position:absolute;inset:0;overflow:visible">${word.map((c, i) =>
      `<path class="r${i}" fill="none" stroke="${i === 2 ? "#FF5A1F" : "rgba(255,247,240,.92)"}" stroke-width="${i === 2 ? 3.2 : 2.6}" stroke-linecap="round"/>`).join("")}</svg>`;
    const ribs = word.map((c, i) => rib.querySelector(".r" + i));
    const X = [228, 396, 610, 822], Y = [1198, 1246, 1226, 1192], R = [-7, 4, -3, 6];
    const balloons = word.map((c, i) => {
      const b = el("div", "abs", L.OV);
      b.style.cssText = `left:${X[i] - SW / 2}px;top:${Y[i] - SH / 2}px;width:${SW}px;height:${SH}px;transform-origin:50% 90%;`;
      b.innerHTML = `<svg width="${SW}" height="${SH}" viewBox="0 0 ${SW} ${SH}" style="overflow:visible;filter:drop-shadow(0 24px 26px rgba(110,26,49,.28))">
        <text x="${SW / 2}" y="${SH - 66}" text-anchor="middle" font-family="'Inter Display', Inter, sans-serif" font-weight="800" font-size="262"
          fill="url(#fb-rg)" stroke="url(#fb-rg)" stroke-width="34" stroke-linejoin="round" paint-order="stroke" filter="url(#fb-puff)">${c}</text>
        <circle cx="${SW / 2}" cy="${SH - 30}" r="5" fill="#C07462"/></svg>`;
      return b;
    });
    return { balloons, ribs, light, X, Y, R, SH };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.26, ioCubic);
    s.balloons.forEach((b, i) => {
      const sp = spring(lt - 0.02 - i * 0.05, 0.66, 12.5);
      const bob = Math.sin(lt * 3.1 + i * 1.7) * 12 * clamp(sp), sway = Math.sin(lt * 2.3 + i * 2.1) * 3 * clamp(sp);
      const y = (1 - sp) * 980 + bob - ex * (760 + i * 60);
      const x = Math.sin(lt * 1.9 + i) * 6;
      const rot = s.R[i] * clamp(sp) + sway + (1 - clamp(sp)) * (i % 2 ? 10 : -10);
      const on = lt > 0.02 + i * 0.05;
      b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
      b.style.opacity = (on ? 1 - clamp((ex - 0.3) / 0.6) : 0).toFixed(3);
      b.style.filter = ex > 0.02 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
      // ribbon from the knot down out of frame, a lazy curl that follows the sway
      const kx = s.X[i] + x + Math.sin(rot * Math.PI / 180) * -150 * 0 , ky = s.Y[i] + s.SH / 2 - 26 + y;
      const kx2 = kx - Math.sin(rot * Math.PI / 180) * 0;
      const c = Math.sin(lt * 2.6 + i * 1.3);
      const d = `M ${kx2.toFixed(1)} ${ky.toFixed(1)} C ${(kx2 + 30 * c).toFixed(1)} ${(ky + 140).toFixed(1)}, ${(kx2 - 46 * c).toFixed(1)} ${(ky + 260).toFixed(1)}, ${(kx2 + 10 * c).toFixed(1)} ${(ky + 380).toFixed(1)} S ${(kx2 + 30 * c).toFixed(1)} ${(ky + 620).toFixed(1)}, ${(kx2 - 10).toFixed(1)} ${(ky + 900).toFixed(1)}`;
      s.ribs[i].setAttribute("d", d);
      s.ribs[i].style.opacity = b.style.opacity;
    });
    // the glint travels across the foil during the hold
    const gp = ioSine(clamp((lt - 0.2) / 0.9));
    s.light.setAttribute("x", (lerp(-120, 420, gp)).toFixed(1));
    s.light.setAttribute("y", (lerp(-140, -40, gp)).toFixed(1));
  },
});
