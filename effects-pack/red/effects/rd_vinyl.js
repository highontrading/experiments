// Vinyl: a black record with a lacquer-red label printed with his face rises in, the tonearm drops and it spins up.
FX.def("rd_vinyl", {
  name: "Vinyl", cat: "ui",
  desc: "A glossy black record rises into frame with a lacquer-red label printed with his face, the champagne tonearm swings onto the grooves and the disc spins up while the light stays fixed on the grooves.",
  use: "Music drops, playlists, 'on repeat' and new release moments: turns him into the record everyone is playing.",
  needs: ["head"],
  params: { ring: "ROUGE NOIR  ·  SIDE A  ·  33⅓ RPM  ·  STEREO  ·  ", title: "Side A" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-thump", 0.2, -14], ["pv-click", 0.5, -17, 0.4], ["record-stop", 0.56, -26], ["pv-riser", 0.6, -24], ["pv-reverse", 1.3, -21]],
  setup(L) {
    const P = this.params, D = 820, LD = 300;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = `left:${540 - D / 2}px;top:${1135 - D / 2}px;width:${D}px;height:${D}px;`;
    const shadow = el("div", "abs", wrap);
    shadow.style.cssText = `left:0;top:0;width:${D}px;height:${D}px;border-radius:50%;box-shadow:0 50px 90px rgba(20,0,4,.6),0 12px 30px rgba(20,0,4,.45)`;
    const disc = el("div", "abs", wrap);
    disc.style.cssText = `left:0;top:0;width:${D}px;height:${D}px;border-radius:50%;
      background:radial-gradient(circle,transparent 0 ${LD / 2 + 10}px,#100B0C ${LD / 2 + 11}px ${LD / 2 + 22}px,transparent ${LD / 2 + 23}px),
      repeating-radial-gradient(circle,#0E0A0B 0px,#0E0A0B 2.2px,#1A1315 2.6px,#0E0A0B 3.6px),#0E0A0B;
      box-shadow:inset 0 0 0 2px #241A1C,inset 0 0 0 16px #0C0809,inset 0 0 0 17px #2A1F21;`;
    const label = el("div", "abs", disc);
    label.style.cssText = `left:${(D - LD) / 2}px;top:${(D - LD) / 2}px;width:${LD}px;height:${LD}px;border-radius:50%;overflow:hidden;
      background:radial-gradient(circle at 40% 35%,#9E1C2A,#6E101B 60%,#4A0A12);box-shadow:inset 0 0 0 1px rgba(242,237,227,.18)`;
    const face = el("div", "abs", label);
    face.style.cssText = "left:65px;top:65px;width:170px;height:170px;border-radius:50%;background-repeat:no-repeat;mix-blend-mode:luminosity;opacity:.92;box-shadow:0 0 0 1.5px rgba(230,207,159,.7)";
    const tint = el("div", "abs", label);
    tint.style.cssText = "left:65px;top:65px;width:170px;height:170px;border-radius:50%;background:#7A1420;mix-blend-mode:multiply;opacity:.35";
    const txtSvg = el("div", "abs", label);
    txtSvg.style.cssText = `left:0;top:0;width:${LD}px;height:${LD}px`;
    txtSvg.innerHTML = `<svg width="${LD}" height="${LD}" viewBox="0 0 300 300"><defs><path id="vr" d="M150,150 m-128,0 a128,128 0 1,1 256,0 a128,128 0 1,1 -256,0"/></defs>
      <text font-family="Mono" font-weight="500" font-size="19.5" letter-spacing="3.1" fill="#F2EDE3"><textPath href="#vr">${P.ring}${P.ring}</textPath></text></svg>`;
    const hole = el("div", "abs", label);
    hole.style.cssText = "left:143px;top:143px;width:14px;height:14px;border-radius:50%;background:#0B0708;box-shadow:0 0 0 2px #E6CF9F";
    // fixed specular light on the grooves (does not rotate: that is what sells the spin)
    const sheen = el("div", "abs", wrap);
    sheen.style.cssText = `left:0;top:0;width:${D}px;height:${D}px;border-radius:50%;pointer-events:none;mix-blend-mode:screen;
      background:conic-gradient(from 0deg,transparent 0deg,rgba(250,236,226,.0) 18deg,rgba(250,236,226,.20) 38deg,rgba(250,236,226,.0) 62deg,transparent 180deg,rgba(250,236,226,.0) 198deg,rgba(250,236,226,.14) 218deg,rgba(250,236,226,0) 242deg,transparent 360deg);
      -webkit-mask-image:radial-gradient(circle,transparent ${LD / 2 + 22}px,#000 ${LD / 2 + 30}px);mask-image:radial-gradient(circle,transparent ${LD / 2 + 22}px,#000 ${LD / 2 + 30}px)`;
    // tonearm
    const arm = el("div", "abs", L.OV);
    arm.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    arm.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs><linearGradient id="vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3E3BE"/><stop offset=".5" stop-color="#C9A46A"/><stop offset="1" stop-color="#E6CF9F"/></linearGradient></defs>
      <g class="ag" style="transform-origin:948px 800px">
        <circle cx="948" cy="800" r="40" fill="#0B0708" stroke="#3A2A2C" stroke-width="2"/>
        <circle cx="948" cy="800" r="16" fill="url(#vg)"/>
        <rect x="934" y="728" width="28" height="44" rx="6" fill="#1A1214" stroke="#3A2A2C" stroke-width="1.5"/>
        <path d="M948 800 L948 1180 L905 1290" fill="none" stroke="url(#vg)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="878" y="1278" width="44" height="62" rx="6" fill="url(#vg)" transform="rotate(25 900 1309)"/>
      </g></svg>`;
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:72px;top:640px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap";
    cap.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:18px"></div>Now spinning<br><span class="rpm" style="color:var(--muted)">0 RPM</span>`;
    return { wrap, disc, label, face, sheen, arm, ag: arm.querySelector(".ag"), cap, rpm: cap.querySelector(".rpm"), D };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head;
    // the face on the label: the live frame, cropped around his head
    const sc = 0.95, fcx = hx, fcy = (ht + chin) / 2 + 12;
    L.frameEl(s.face); s.face.style.backgroundSize = `${(1080 * sc).toFixed(1)}px ${(1920 * sc).toFixed(1)}px`;
    s.face.style.backgroundPosition = `${(85 - fcx * sc).toFixed(1)}px ${(85 - fcy * sc).toFixed(1)}px`;
    s.face.style.filter = "grayscale(1) contrast(1.25) brightness(1.08)";
    // rise in, settle, drop out
    const rise = spring(k.lt - 0.02, 0.7, 11);
    const outP = iCubic(clamp((k.lt - (k.d - 0.3)) / 0.26));
    const y = (1 - rise) * 980 + outP * 900;
    const scl = (0.9 + 0.1 * clamp(rise)) * (1 - 0.06 * outP);
    s.wrap.style.transform = `translateY(${y.toFixed(1)}px) scale(${scl.toFixed(4)})`;
    s.wrap.style.opacity = (clamp(rise * 3) * (1 - clamp((outP - 0.6) / 0.4))).toFixed(3);
    s.wrap.style.filter = outP > 0.01 ? `blur(${(outP * 8).toFixed(2)}px)` : "none";
    // spin: angular speed ramps up once the needle lands (integrated so the angle is smooth)
    const w = (t) => 30 + 250 * oCubic(clamp((t - 0.5) / 0.5));      // deg / s
    let ang = 0; const N = 40, T = Math.max(0, k.lt);
    for (let i = 0; i < N; i++) ang += w((i + 0.5) / N * T) * T / N;
    const wNow = w(k.lt);
    s.disc.style.transform = `rotate(${(-18 + ang).toFixed(2)}deg)`;
    s.label.style.filter = wNow > 200 ? `blur(${((wNow - 200) / 160).toFixed(2)}px)` : "none";
    // tonearm swings from rest onto the outer grooves, lifts away on exit
    const sw = spring(k.lt - 0.3, 0.75, 12);
    const armA = lerp(-26, 0, clamp(sw, 0, 1.2)) - outP * 30;
    s.ag.style.transform = `rotate(${armA.toFixed(2)}deg)`;
    const armIn = oCubic(clamp((k.lt - 0.12) / 0.2)) * (1 - outP);
    s.arm.style.opacity = armIn.toFixed(3);
    s.arm.style.transform = `translateX(${((1 - armIn) * 60).toFixed(1)}px)`;
    // caption with a live RPM readout
    const ca = k.env(0.34, 0.2, oExpo);
    fx(s.cap, ca, 0, `translateY(${((1 - ca) * 22).toFixed(1)}px)`);
    txt(s.rpm, k.lt < 0.5 ? "Cueing…" : `${(Math.min(33.3, wNow / 280 * 33.3 + 0.1)).toFixed(1)} RPM`);
    s.rpm.style.color = k.lt >= 0.95 ? "var(--champagne)" : "var(--muted)";
    L.video({ filter: `brightness(${(1 - 0.12 * k.env(0.3, 0.24)).toFixed(3)})` });
  },
});
