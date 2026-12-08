// Ex Libris: an engraved bookplate (ornate double border, 'Ex Libris', an engraved mushroom-lamp emblem printed in amber
// ink, his name) is stamped onto the wall beside him like a plate pasted into a book, lit from the lamp below.
FX.def("ls_ex-libris", {
  name: "Ex Libris", cat: "text",
  desc: "An engraved Ex Libris bookplate with an ornate double border, an amber-inked lamp emblem and his name stamps onto the gallery wall beside him, as if pasted into the room like a plate into a book, then lifts away.",
  use: "Sign a take as his own: name cards, 'from my library' recommendations, book or reading content, personal-brand intros.",
  needs: [],
  params: { name: "Theo Hart", line: "Nº 214 · The Lounge Library" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, -0.5], ["pv-thump", 0.13, -13, -0.5], ["paper", 0.16, -20, -0.5], ["pv-shimmer", 0.42, -24, -0.4], ["pv-swipe", 0.98, -21, -0.4]],
  setup(L) {
    const P = this.params;
    // fine paper grain, once
    const c = document.createElement("canvas"); c.width = c.height = 160; const g = c.getContext("2d"), r = rng(5150);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? "90,60,30" : "255,250,240"},${(0.03 + r() * 0.06).toFixed(3)})`; g.fillRect(r() * 160, r() * 160, 1 + r() * 1.5, 1); }
    const grain = c.toDataURL(); L.need(grain);
    const w = el("div", "abs", L.IB);
    w.style.cssText = "left:98px;top:366px;width:304px;height:352px;transform-origin:50% 50%;";
    const ink = "#2B2219";
    const corner = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="${ink}" stroke-width="1.4">
        <path d="M0 22 C0 9 9 0 22 0"/><path d="M6 22 C6 12 12 6 22 6"/><circle cx="11" cy="11" r="2.2" fill="${ink}"/>
        <path d="M22 0 C30 4 34 2 40 -1 M0 22 C4 30 2 34 -1 40" stroke-width="1"/></g>`;
    // engraved lamp: hatched stem/base, amber-inked dome
    const hatch = [...Array(13)].map((_, i) => `<line x1="${-38 + i * 6.3}" y1="-2" x2="${-26 + i * 6.3}" y2="-44" />`).join("");
    w.innerHTML = `<div class="pp" style="position:absolute;inset:0;border-radius:3px;background:url(${grain}),radial-gradient(130% 90% at 30% 85%,#F9EEDA,#EADBBF 70%,#DCC8A6);
        box-shadow:0 1px 0 rgba(255,255,255,.4) inset,0 0 0 1px rgba(80,55,30,.18)"></div>
      <svg class="sv" width="304" height="352" viewBox="0 0 304 352" style="position:absolute;left:0;top:0">
        <defs><clipPath id="lsElDome"><path d="M-44 -2 C-44 -30 -24 -42 0 -42 C24 -42 44 -30 44 -2 Z"/></clipPath>
          <linearGradient id="lsElNm" x1="0" x2="1"><stop class="n0" offset="0" stop-color="#fff"/><stop class="n1" offset="0" stop-color="#000"/></linearGradient>
          <mask id="lsElNmM" maskUnits="userSpaceOnUse" x="0" y="0" width="304" height="352"><rect x="0" y="0" width="304" height="352" fill="url(#lsElNm)"/></mask></defs>
        <g class="brd" fill="none" stroke="${ink}">
          <rect x="12" y="12" width="280" height="328" stroke-width="2.2"/>
          <rect x="19" y="19" width="266" height="314" stroke-width="0.9"/>
          <rect x="26" y="26" width="252" height="300" stroke-width="0.6" stroke-dasharray="1.5 3"/></g>
        ${corner(26, 26, 1, 1)}${corner(278, 26, -1, 1)}${corner(26, 326, 1, -1)}${corner(278, 326, -1, -1)}
        <g class="em" transform="translate(152 112)">
          <circle r="54" fill="none" stroke="${ink}" stroke-width="1" stroke-dasharray="0.8 3.2"/>
          <path d="M-44 -2 C-44 -30 -24 -42 0 -42 C24 -42 44 -30 44 -2 Z" fill="#F08A2C" opacity=".92"/>
          <g clip-path="url(#lsElDome)" stroke="#B85E14" stroke-width="1.1" opacity=".75">${hatch}</g>
          <path d="M-44 -2 C-44 -30 -24 -42 0 -42 C24 -42 44 -30 44 -2 Z" fill="none" stroke="${ink}" stroke-width="1.6"/>
          <path d="M-7 -2 L-5 26 M7 -2 L5 26" stroke="${ink}" stroke-width="1.4"/>
          <g stroke="${ink}" stroke-width="0.8">${[...Array(5)].map((_, i) => `<line x1="-4" y1="${3 + i * 5}" x2="4" y2="${1 + i * 5}"/>`).join("")}</g>
          <path d="M-20 34 C-20 27 -10 25 0 25 C10 25 20 27 20 34 Z" fill="none" stroke="${ink}" stroke-width="1.5"/>
          <line x1="-36" y1="36" x2="36" y2="36" stroke="${ink}" stroke-width="1.2"/></g>
        <text x="152" y="200" text-anchor="middle" font-family="Fraunces" font-size="25" letter-spacing="8" fill="${ink}">EX LIBRIS</text>
        <g class="orn" stroke="${ink}" stroke-width="1" fill="none"><line x1="62" y1="218" x2="140" y2="218"/><line x1="164" y1="218" x2="242" y2="218"/>
          <path d="M152 212 L158 218 L152 224 L146 218 Z" fill="${ink}"/></g>
        <g mask="url(#lsElNmM)"><text x="152" y="270" text-anchor="middle" font-family="Serif" font-style="italic" font-size="52" fill="${ink}">${P.name}</text></g>
        <text x="152" y="306" text-anchor="middle" font-family="Mono" font-size="10.5" letter-spacing="1.4" fill="rgba(43,34,25,.62)">${P.line.toUpperCase()}</text>
      </svg>
      <div class="gl" style="position:absolute;inset:0;background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.28) 50%,transparent 65%);background-size:300% 100%;mix-blend-mode:soft-light"></div>`;
    const q = (s) => w.querySelector(s);
    return { w, grain, sv: q(".sv"), n0: q(".n0"), n1: q(".n1"), gl: q(".gl"), brd: q(".brd"), em: q(".em") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.need(s.grain);
    // stamp: flies at the wall (accelerating), impacts at 0.13 s with a tiny squash, then sits flat
    const T = 0.13, a = clamp(lt / T), ip = lt - T;
    let sc = lerp(1.2, 1, iQuad(a)), rot = lerp(-8, -2.4, oCubic(a));
    if (ip > 0) sc = 1 - 0.022 * Math.exp(-ip * 18) * Math.cos(ip * 50);
    const ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const lift = 1 - Math.min(1, ip > 0 ? 1 : a);   // shadow is long while in the air
    const sh = lerp(7, 34, lift + ex), so = lerp(0.55, 0.3, lift + ex);
    s.w.style.filter = `drop-shadow(${(5 + 10 * (lift + ex)).toFixed(1)}px ${(-8 - 14 * (lift + ex)).toFixed(1)}px ${sh.toFixed(1)}px rgba(20,10,3,${so.toFixed(3)})) drop-shadow(0 1px 1px rgba(20,10,3,.35))`;
    s.w.style.opacity = (clamp(lt / 0.05) * (1 - ex)).toFixed(3);
    s.w.style.transform = `translate(${(ex * 18).toFixed(1)}px,${(ex * -40).toFixed(1)}px) rotate(${(rot + ex * 6).toFixed(2)}deg) scale(${(sc + ex * 0.06).toFixed(4)})`;
    // ink: the impression darkens on impact
    s.sv.style.opacity = (ip > 0 ? lerp(0.82, 1, oCubic(clamp(ip / 0.12))) : 0.82).toFixed(3);
    // his name is engraved in, left to right
    const nw = ioCubic(clamp((lt - 0.24) / 0.42));
    s.n0.setAttribute("offset", nw.toFixed(4)); s.n1.setAttribute("offset", Math.min(1, nw + 0.08).toFixed(4));
    // a paste-glaze sheen slides across once it lands
    const gp = ioCubic(clamp((lt - 0.2) / 0.6));
    s.gl.style.backgroundPosition = `${lerp(120, -20, gp).toFixed(1)}% 0`;
    s.gl.style.opacity = Math.sin(Math.PI * gp).toFixed(3);
  },
});
