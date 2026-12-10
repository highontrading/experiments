// Passport: a pearl passport data page (guilloche, live portrait, ghost photo, MRZ lines, saffron foil seal) tilts up
// into frame, then a violet entry stamp slams down onto it with a jolt.
FX.def("pu_passport", {
  name: "Passport", cat: "frame",
  desc: "A pearl passport data page with guilloche engraving, his live portrait, a ghost photo, MRZ lines and a saffron foil seal tilts up into frame, then a distressed violet ENTRY stamp slams down on it with a jolt.",
  use: "Travel, 'new chapter', 'welcome to…' or membership/approval moments: anything about being admitted or arriving.",
  needs: ["head"],
  params: { surname: "STUDIO", given: "Velvet Hour", date: "08 DEC 2026" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["paper", 0.06, -20], ["pv-whoosh", 0.42, -24], ["pv-thump", 0.55, -11], ["impact", 0.55, -22], ["pv-whoosh", 0.96, -24]],
  setup(L) {
    const PW = 860, PH = 580;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = `left:110px;top:958px;width:${PW}px;height:${PH}px;perspective:1600px;`;
    const shadow = el("div", "abs", stage);
    shadow.style.cssText = `left:30px;top:40px;width:${PW - 60}px;height:${PH - 20}px;border-radius:20px;background:rgba(8,4,28,.6);filter:blur(34px);`;
    const page = el("div", "abs", stage);
    page.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;border-radius:18px;overflow:hidden;transform-origin:50% 100%;
      background:linear-gradient(165deg,#F6F2FB 0%,#ECE5F6 55%,#E2D9F1 100%);box-shadow:0 1px 0 rgba(255,255,255,.8) inset, 0 0 0 1px rgba(110,91,214,.25);color:#221B45;`;
    // guilloche engraving (static)
    const gc = document.createElement("canvas"); gc.width = PW; gc.height = PH; gc.style.cssText = "position:absolute;left:0;top:0;";
    page.appendChild(gc);
    const g = gc.getContext("2d");
    g.lineWidth = 1;
    for (let j = 0; j < 22; j++) {
      g.strokeStyle = j % 3 ? "rgba(110,91,214,.10)" : "rgba(185,168,242,.22)";
      g.beginPath();
      for (let x = 0; x <= PW; x += 4) { const y = 70 + j * 22 + Math.sin(x / 38 + j * 0.55) * 14 + Math.sin(x / 11 + j) * 3;
        x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
    for (let j = 0; j < 40; j++) { g.strokeStyle = "rgba(110,91,214,.08)"; g.beginPath();
      for (let a = 0; a <= Math.PI * 2 + .01; a += 0.02) { const r = 120 + 26 * Math.sin(a * 9 + j * 0.16);
        const x = 650 + Math.cos(a + j * 0.04) * r, y = 300 + Math.sin(a + j * 0.04) * r * 0.8; a ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); }
    const lab = (t) => `<div style="font:500 20px var(--mono);letter-spacing:.16em;color:rgba(34,27,69,.55);white-space:nowrap">${t}</div>`;
    const val = (t, st = "") => `<div style="font:700 32px var(--sans);letter-spacing:.02em;color:#1A1438;white-space:nowrap;margin-top:2px;${st}">${t}</div>`;
    const body = el("div", "abs", page);
    body.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;`;
    body.innerHTML = `
      <div style="position:absolute;left:36px;top:24px;right:36px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.22em;color:rgba(34,27,69,.7)">
        <span><b style="color:#1A1438">PASSPORT</b> · PASSEPORT</span><span>P · VBX · V09274518</span></div>
      <div style="position:absolute;left:36px;right:36px;top:64px;height:1px;background:rgba(110,91,214,.3)"></div>
      <div style="position:absolute;left:36px;top:88px;width:220px;height:284px;border-radius:10px;overflow:hidden;background:#CFC4E8;box-shadow:0 0 0 1px rgba(34,27,69,.2)">
        <div class="ph" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;filter:grayscale(1) contrast(1.12) brightness(1.06)"></div>
        <div style="position:absolute;inset:0;background:rgba(110,91,214,.28);mix-blend-mode:multiply"></div></div>
      <div style="position:absolute;left:292px;top:90px">${lab("SURNAME / NOM")}${val("STUDIO")}</div>
      <div style="position:absolute;left:292px;top:170px">${lab("GIVEN NAMES / PRÉNOMS")}<div style="font:italic 400 50px/1.05 var(--serif);color:#1A1438;white-space:nowrap">Velvet Hour</div></div>
      <div style="position:absolute;left:292px;top:262px">${lab("NATIONALITY · SEX")}${val("VIOLET · M")}</div>
      <div style="position:absolute;left:292px;top:340px">${lab("DATE OF ISSUE")}${val("08 DEC 2026")}</div>
      <div style="position:absolute;left:724px;top:176px;width:96px;height:124px;border-radius:6px;overflow:hidden;opacity:.13">
        <div class="gh" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;filter:grayscale(1) contrast(1.3)"></div></div>
      <div class="seal" style="position:absolute;overflow:hidden;left:740px;top:84px;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFE3B0,#FFB547 45%,#D98A22 100%);box-shadow:0 2px 6px rgba(120,70,0,.35), inset 0 0 0 4px rgba(255,255,255,.25)">
        <div style="position:absolute;inset:12px;border-radius:50%;border:1.5px dashed rgba(90,50,0,.45)"></div>
        <div class="sh" style="position:absolute;inset:0;border-radius:50%;background:linear-gradient(110deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.85) 50%,rgba(255,255,255,0) 70%)"></div></div>
      <div style="position:absolute;left:0;right:0;top:420px;height:160px;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.55))"></div>
      <div style="position:absolute;left:36px;top:448px;font:500 28px/1.6 var(--mono);letter-spacing:.115em;color:#1A1438;white-space:nowrap">P&lt;VBXSTUDIO&lt;&lt;VELVET&lt;HOUR&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;<br>V092745180VBX2612086M3112089&lt;&lt;&lt;&lt;&lt;04</div>`;
    // the stamp
    const st = el("div", "abs", page);
    st.style.cssText = "left:548px;top:150px;width:300px;height:300px;transform-origin:150px 150px;";
    st.innerHTML = `<svg width="300" height="300" viewBox="0 0 300 300">
      <defs>
        <filter id="pp-rough" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed="7" result="n"/>
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.6 2.05" result="m"/>
          <feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
        <path id="pp-arc" d="M150 150 m-108 0 a108 108 0 1 1 216 0 a108 108 0 1 1 -216 0"/></defs>
      <g filter="url(#pp-rough)" fill="none" stroke="#3E2F9E" opacity=".9">
        <circle cx="150" cy="150" r="138" stroke-width="7"/><circle cx="150" cy="150" r="126" stroke-width="2.5"/>
        <circle cx="150" cy="150" r="88" stroke-width="2.5"/>
        <text fill="#3E2F9E" stroke="none" font-family="Mono" font-weight="700" font-size="21" letter-spacing="5"><textPath href="#pp-arc">VIBE FX · ADMITTED · VOL 09 · ADMITTED ·</textPath></text>
        <text x="150" y="128" fill="#3E2F9E" stroke="none" font-family="Mono" font-weight="700" font-size="20" letter-spacing="6" text-anchor="middle">ENTRY</text>
        <text x="150" y="170" fill="#3E2F9E" stroke="none" font-family="Condensed" font-size="44" letter-spacing="2" text-anchor="middle">08·12·26</text>
        <path d="M108 186 H192" stroke-width="2.5"/>
        <text x="150" y="208" fill="#3E2F9E" stroke="none" font-family="Mono" font-weight="700" font-size="17" letter-spacing="4" text-anchor="middle">PURPLE</text>
      </g></svg>`;
    const sts = el("div", "abs", page);   // approaching stamp shadow
    sts.style.cssText = "left:548px;top:150px;width:300px;height:300px;border-radius:50%;background:radial-gradient(closest-side,rgba(34,27,69,.35),rgba(34,27,69,0));transform-origin:150px 150px;";
    return { stage, shadow, page, st, sts, ph: body.querySelector(".ph"), gh: body.querySelector(".gh"), sh: body.querySelector(".sh") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const sp = spring(lt, 0.72, 13), out = k.out(0.22, iCubic);
    // tilt-up entry, drop-away exit
    const rx = (1 - sp) * 38 - out * 24, ty = (1 - sp) * 520 + out * 420, rz = -2.2 + (1 - sp) * -5 + out * 6;
    // impact jolt
    const hit = 0.55, ji = lt > hit ? Math.exp(-(lt - hit) * 22) * Math.sin((lt - hit) * 70) : 0;
    s.page.style.transform = `translateY(${(ty + ji * 6).toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotate(${rz.toFixed(2)}deg) scale(${(1 - ji * 0.006).toFixed(4)})`;
    s.page.style.opacity = Math.min(clamp(lt / 0.08), 1 - out).toFixed(3);
    fx(s.shadow, Math.min(clamp(sp), 1 - out) * 0.9, 0, `translateY(${(ty * 0.9 + 10).toFixed(1)}px) rotate(${rz.toFixed(2)}deg)`);
    s.shadow.style.filter = "blur(34px)";
    L.cam({ y: ji * 5 });
    L.video({ filter: `brightness(${(1 - 0.16 * k.env(0.3, 0.2)).toFixed(3)})` });
    // live portrait + ghost
    const [hx, ht, hw, chin] = k.head; const cy = (ht + chin) / 2 + 40;
    L.frameEl(s.ph); L.frameEl(s.gh);
    const z = 220 / 330; s.ph.style.transform = `translate(${(110 - hx * z).toFixed(1)}px,${(142 - cy * z).toFixed(1)}px) scale(${z.toFixed(4)})`;
    const zg = 96 / 330; s.gh.style.transform = `translate(${(48 - hx * zg).toFixed(1)}px,${(62 - cy * zg).toFixed(1)}px) scale(${zg.toFixed(4)})`;
    // foil seal shine sweep
    s.sh.style.transform = `translateX(${lerp(-70, 70, ioCubic(clamp((lt - 0.62) / 0.36))).toFixed(1)}px)`;
    // stamp: descends from above the lens, slams at `hit`
    const d = clamp((lt - (hit - 0.12)) / 0.12);         // 0..1 descent
    const fall = iCubic(d);
    const sc = lt < hit ? lerp(2.4, 1, fall) : 1 + 0.035 * Math.exp(-(lt - hit) * 16);
    const on = lt >= hit - 0.12;
    vis(s.st, on); vis(s.sts, on && lt < hit + 0.08);
    s.st.style.transform = `rotate(-14deg) scale(${sc.toFixed(4)})`;
    s.st.style.opacity = (lt < hit ? 0.0 + 0.25 * fall : 1).toFixed(3);
    s.st.style.filter = lt < hit ? `blur(${((1 - fall) * 8).toFixed(1)}px)` : "none";
    s.sts.style.transform = `scale(${lerp(1.6, 0.95, fall).toFixed(4)})`;
    s.sts.style.opacity = (lt < hit ? fall * 0.8 : 0.8 * (1 - (lt - hit) / 0.08)).toFixed(3);
  },
});
