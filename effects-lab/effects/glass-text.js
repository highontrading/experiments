// Glass Text: giant letters made of frosted glass rise over the shot; the footage refracts through them and a light sweeps across.
FX.def("glass-text", {
  name: "Glass Text", cat: "text",
  desc: "Giant serif letters made of frosted glass rise out of a hairline over their chest: the shot blurs and refracts through each letter, edges catch the light and a specular sweep glides across.",
  use: "Premium title moments and single-word statements that should feel like an object in the scene rather than a caption.",
  needs: [],
  params: { word: "Glass" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.03, -14], ["pv-shimmer", 0.4, -19], ["pv-swipe", 1.0, -22]],
  setup(L) {
    const word = String(this.params.word);
    const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", 1080); svg.setAttribute("height", 1920);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    const font = `font-family="DMSerif" font-size="350"`;
    const L_ = [...word];
    const tx = (cls, extra = "") => L_.map((c, i) => `<text class="${cls}" data-i="${i}" ${font} ${extra}${c === " " ? ' xml:space="preserve"' : ""}>${esc(c)}</text>`).join("");
    svg.innerHTML = `
      <defs>
        <clipPath id="gt-reveal"><rect x="0" y="0" width="1080" height="1116"/></clipPath>
        <clipPath id="gt-letters">${tx("cl")}</clipPath>
        <filter id="gt-frost" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
          <feGaussianBlur class="fb" stdDeviation="16"/>
          <feColorMatrix type="saturate" values=".6"/>
          <feComponentTransfer><feFuncR type="linear" slope="1.06" intercept=".05"/><feFuncG type="linear" slope="1.06" intercept=".05"/><feFuncB type="linear" slope="1.06" intercept=".055"/></feComponentTransfer>
        </filter>
        <filter id="gt-shadow" x="-20%" y="-20%" width="140%" height="160%"><feGaussianBlur stdDeviation="22"/></filter>
        <linearGradient id="gt-edge" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stop-color="#F2EDE3" stop-opacity=".95"/><stop offset=".45" stop-color="#F2EDE3" stop-opacity=".28"/><stop offset="1" stop-color="#F2EDE3" stop-opacity=".6"/></linearGradient>
        <linearGradient id="gt-sweep" gradientUnits="userSpaceOnUse" x1="0" y1="1000" x2="280" y2="900">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      </defs>
      <g class="all">
        <g clip-path="url(#gt-reveal)">
          <g class="sh" filter="url(#gt-shadow)" opacity=".75">${tx("sl", 'fill="#000"')}</g>
          <g clip-path="url(#gt-letters)">
            <image class="im" x="0" y="0" width="1080" height="1920" preserveAspectRatio="none" filter="url(#gt-frost)"/>
            <rect class="tint" x="0" y="0" width="1080" height="1920" fill="#F2EDE3" opacity=".08"/>
            <rect class="sw" x="0" y="0" width="1080" height="1920" fill="url(#gt-sweep)"/>
            <g class="inner">${tx("il", 'fill="none" stroke="#FFFFFF" stroke-opacity=".26" stroke-width="12"')}</g>
          </g>
          <g class="edge">${tx("el", 'fill="none" stroke="url(#gt-edge)" stroke-width="2.6"')}</g>
        </g>
        <line class="hl" x1="140" y1="1116" x2="940" y2="1116" stroke="#F2EDE3" stroke-opacity=".5" stroke-width="2"/>
        <circle class="dt" cx="0" cy="1116" r="6" fill="#FF5A1F"/>
      </g>`;
    L.IF.appendChild(svg);
    const q = (c) => [...svg.querySelectorAll("." + c)];
    return { svg, word, sets: [q("cl"), q("sl"), q("il"), q("el")], im: svg.querySelector(".im"), sw: svg.querySelector(".sw"),
      tint: svg.querySelector(".tint"), all: svg.querySelector(".all"), hl: svg.querySelector(".hl"), dt: svg.querySelector(".dt"),
      fb: svg.querySelector(".fb"), adv: null };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // letter advances (measured once the fonts are ready; deterministic)
    if (!s.adv) {
      const c = document.createElement("canvas").getContext("2d"); c.font = "350px DMSerif";
      s.adv = [...s.word].map(ch => c.measureText(ch).width);
      s.total = c.measureText(s.word).width;
      // longer words shrink to fit (factor exactly 1 when no wider than the default)
      const lim = Math.max(980, c.measureText("Glass").width);
      if (s.total > lim) { const f = lim / s.total;
        s.adv = s.adv.map(a => a * f); s.total = lim;
        s.sets.forEach(set => set.forEach(e => e.setAttribute("font-size", (350 * f).toFixed(2)))); }
    }
    const base = 1090, x0 = 540 - s.total / 2;
    let x = x0;
    const ex = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.18));
    s.adv.forEach((a, i) => {
      const sp = spring(lt - 0.03 - i * 0.045, 0.62, 15);
      const y = base + (1 - sp) * 330 - ex * (40 + i * 10);
      const r = (1 - sp) * (i % 2 ? 4 : -4);
      const tf = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${r.toFixed(2)})`;
      s.sets.forEach((set, j) => { const e = set[i]; e.setAttribute("transform", j === 1 ? `translate(${(x + 6).toFixed(1)} ${(y + 34).toFixed(1)}) rotate(${r.toFixed(2)})` : tf); });
      x += a;
    });
    // footage seen through the glass (refracted: shifted and magnified a touch)
    const u = L.srcUrl(k.ft); L.need(u);
    if (s.im.dataset.u !== u) { s.im.setAttribute("href", u); s.im.dataset.u = u; }
    s.im.setAttribute("transform", `translate(540 ${base - 120}) scale(1.06) translate(-540 ${-(base - 120) - 22})`);
    const frost = 6 + 12 * oCubic(clamp((lt - 0.08) / 0.4));
    s.fb.setAttribute("stdDeviation", frost.toFixed(2));
    // specular sweep across the word during the hold
    const sw = ioCubic(clamp((lt - 0.36) / 0.5));
    s.grad = s.grad || s.svg.querySelector("#gt-sweep");
    s.grad.setAttribute("gradientTransform", `translate(${(x0 - 300 + sw * (s.total + 320)).toFixed(1)} 0)`);
    s.sw.setAttribute("opacity", Math.sin(sw * Math.PI).toFixed(3));
    // hairline the letters rise from: draws open, then retracts
    const hl = oExpo(clamp(lt / 0.32)) * (1 - iCubic(clamp((k.t - (k.t1 - 0.32)) / 0.2)));
    const hw = 420 * hl;
    s.hl.setAttribute("x1", (540 - hw).toFixed(1)); s.hl.setAttribute("x2", (540 + hw).toFixed(1));
    s.hl.setAttribute("stroke-opacity", (0.45 * hl).toFixed(3));
    s.dt.setAttribute("cx", (540 + hw + 14).toFixed(1)); s.dt.setAttribute("opacity", hl.toFixed(3));
    s.all.setAttribute("opacity", (1 - ex).toFixed(3));
    s.svg.style.filter = ex > 0.01 ? `blur(${(ex * 10).toFixed(2)}px)` : "none";
  },
});
