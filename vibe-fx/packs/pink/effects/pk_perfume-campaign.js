// Perfume Campaign: the shot warms into a fragrance ad: a faceted glass flacon racks into focus beside him, the
// atomiser fires a fine champagne mist across the frame and an "Eau de Vibe" lockup sets in letter-spaced serif.
FX.def("pk_perfume-campaign", {
  name: "Perfume Campaign", cat: "text",
  desc: "The shot warms into a fragrance campaign: a thick-glass flacon with a claret cap racks into focus beside him, the atomiser fires a fine champagne mist across the frame, and an 'Eau de Vibe' serif lockup tightens into place.",
  use: "Launches, signature-scent and 'this is the vibe' closers: turn any fit into a luxury ad in one beat.",
  needs: [],
  params: { top: "Maison Vibe · Paris", word: "Eau de Vibe", sub: "Eau de Parfum · 50 ml" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-pad", 0.0, -20], ["pv-whoosh", 0.04, -19, -0.6], ["pv-glass", 0.24, -18, -0.6], ["pv-shimmer", 0.3, -22], ["swish", 0.56, -16, -0.3], ["pv-glow", 0.62, -22, 0.3], ["pv-reverse", 1.34, -21]],
  setup(L) {
    const P = this.params;
    // daylight bloom from the top left
    const bloom = el("div", "abs", L.IF);
    bloom.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;" +
      "background:radial-gradient(70% 45% at 8% 6%,rgba(255,236,214,.55),rgba(255,236,214,0) 70%),radial-gradient(60% 40% at 100% 100%,rgba(110,26,49,0),rgba(110,26,49,0));";
    // the flacon
    const BX = 182, BY = 1080;   // body centre
    const bot = el("div", "abs", L.OV);
    bot.style.cssText = `left:${BX - 120}px;top:${BY - 250}px;width:240px;height:460px;`;
    bot.innerHTML = `<svg width="240" height="460" viewBox="0 0 240 460" style="position:absolute;inset:0;overflow:visible">
      <defs>
        <linearGradient id="pc-glass" x1="0" x2="1"><stop offset="0" stop-color="#F7DCD8" stop-opacity=".95"/><stop offset=".12" stop-color="#FFF8F4" stop-opacity=".9"/>
          <stop offset=".3" stop-color="#F4D2CC" stop-opacity=".55"/><stop offset=".75" stop-color="#E9B8B4" stop-opacity=".5"/><stop offset=".9" stop-color="#FFF4EE" stop-opacity=".85"/><stop offset="1" stop-color="#D99C9C" stop-opacity=".95"/></linearGradient>
        <linearGradient id="pc-liq" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F6CFA9"/><stop offset=".6" stop-color="#EDB08F"/><stop offset="1" stop-color="#D98A78"/></linearGradient>
        <linearGradient id="pc-liqx" x1="0" x2="1"><stop offset="0" stop-color="#8E2440" stop-opacity=".28"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".8" stop-color="#fff" stop-opacity=".0"/><stop offset="1" stop-color="#8E2440" stop-opacity=".3"/></linearGradient>
        <linearGradient id="pc-gold" x1="0" x2="1"><stop offset="0" stop-color="#9C7237"/><stop offset=".35" stop-color="#F3DDB0"/><stop offset=".55" stop-color="#D3AE72"/><stop offset="1" stop-color="#8E6631"/></linearGradient>
        <linearGradient id="pc-cap" x1="0" x2="1"><stop offset="0" stop-color="#4E1024"/><stop offset=".3" stop-color="#9A2C4A"/><stop offset=".45" stop-color="#C25A74"/><stop offset=".6" stop-color="#8E2440"/><stop offset="1" stop-color="#4E1024"/></linearGradient>
      </defs>
      <ellipse cx="120" cy="452" rx="104" ry="14" fill="#6E1A31" opacity=".28" filter="blur(8px)"/>
      <rect x="20" y="150" width="200" height="296" rx="26" fill="url(#pc-glass)"/>
      <rect x="36" y="196" width="168" height="214" rx="14" fill="url(#pc-liq)"/>
      <rect x="36" y="196" width="168" height="214" rx="14" fill="url(#pc-liqx)"/>
      <rect x="36" y="196" width="168" height="5" rx="2.5" fill="#FFF1DE" opacity=".8"/>
      <rect x="20" y="410" width="200" height="36" rx="16" fill="#FFF6F2" opacity=".45"/>
      <rect x="30" y="160" width="14" height="270" rx="7" fill="#fff" opacity=".55"/>
      <rect x="196" y="168" width="6" height="250" rx="3" fill="#fff" opacity=".4"/>
      <rect x="58" y="262" width="124" height="96" rx="4" fill="#FFF7F0"/>
      <rect x="64" y="268" width="112" height="84" rx="2" fill="none" stroke="#B8894A" stroke-width="1.2"/>
      <text x="120" y="318" text-anchor="middle" font-family="Serif" font-size="44" fill="#6E1A31" letter-spacing="2">VIBE</text>
      <text x="120" y="342" text-anchor="middle" font-family="Serif" font-style="italic" font-size="20" fill="#2A0B14" opacity=".7">Nº 08</text>
      <rect x="82" y="120" width="76" height="34" rx="4" fill="url(#pc-gold)"/>
      <rect x="92" y="104" width="56" height="18" rx="3" fill="url(#pc-gold)"/>
      <g class="act"><rect x="100" y="84" width="40" height="22" rx="4" fill="url(#pc-gold)"/><circle cx="140" cy="92" r="2.6" fill="#5A3A12"/></g>
      <g class="cap"><rect x="66" y="-6" width="108" height="92" rx="8" fill="url(#pc-cap)"/>
        <rect x="74" y="0" width="10" height="80" rx="5" fill="#fff" opacity=".22"/></g>
    </svg>`;
    const glint = el("div", "abs", bot);
    glint.style.cssText = "left:0;top:140px;width:240px;height:310px;overflow:hidden;border-radius:26px;";
    glint.innerHTML = `<div style="position:absolute;left:-120px;top:-40px;width:60px;height:420px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.65),rgba(255,255,255,0));transform:rotate(18deg)"></div>`;
    // lockup
    const lock = el("div", "abs", L.OV);
    lock.style.cssText = "left:0;width:1080px;top:1330px;text-align:center;color:var(--cream);white-space:nowrap;";
    const [w1, w2, w3] = P.word.split(" ");
    lock.innerHTML =
      `<div class="t" style="font:500 20px var(--mono);letter-spacing:.42em;text-transform:uppercase;text-shadow:0 2px 14px rgba(74,14,32,.45)">${P.top}</div>` +
      `<div class="w" style="margin-top:6px;font:400 150px/1.02 var(--serif);text-shadow:0 10px 40px rgba(74,14,32,.35)">${w1} <i>${w2}</i> ${w3}</div>` +
      `<div class="s" style="margin-top:12px;display:flex;align-items:center;justify-content:center;gap:18px;font:500 20px var(--mono);letter-spacing:.3em;text-transform:uppercase;text-shadow:0 2px 14px rgba(74,14,32,.45)">` +
      `<span class="r" style="display:inline-block;width:90px;height:1px;background:var(--gold-l);transform-origin:100% 50%"></span>` +
      `${P.sub.split("·")[0].trim()}<span style="width:9px;height:9px;border-radius:50%;background:var(--ember)"></span>${P.sub.split("·")[1].trim()}` +
      `<span class="r" style="display:inline-block;width:90px;height:1px;background:var(--gold-l);transform-origin:0 50%"></span></div>`;
    // mist sprite
    const sp = document.createElement("canvas"); sp.width = sp.height = 64;
    const g = sp.getContext("2d"), rg = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "rgba(255,246,234,1)"); rg.addColorStop(0.4, "rgba(255,240,224,.55)"); rg.addColorStop(1, "rgba(255,240,224,0)");
    g.fillStyle = rg; g.fillRect(0, 0, 64, 64);
    const r = rng(2026), parts = Array.from({ length: 460 }, (_, i) => ({ b: i % 3 === 2 ? 1 : 0, te: r() * 0.09, a: (r() - .5) * 0.62 + (r() - .5) * 0.2, v: 700 + r() * 1300,
      s: 4 + r() * 11, life: 0.55 + r() * 0.5, rise: 20 + r() * 70, big: r() < 0.08 }));
    return { bloom, bot, act: bot.querySelector(".act"), cap: bot.querySelector(".cap"), glint: glint.firstChild, lock, t: lock.querySelector(".t"), w: lock.querySelector(".w"),
      s: lock.querySelector(".s"), rules: [...lock.querySelectorAll(".r")], sp, parts, BX, BY };
  },
  frame(k, L, s) {
    const lt = k.lt, SPR = 0.56;
    const env = k.env(0.3, 0.24, ioCubic, ioCubic);
    const ex = k.out(0.24, iCubic);
    // warm campaign grade, back to clean on exit
    L.video({ filter: env > 0.001 ? `contrast(${(1 - 0.05 * env).toFixed(3)}) saturate(${(1 + 0.08 * env).toFixed(3)}) brightness(${(1 + 0.04 * env).toFixed(3)}) sepia(${(0.08 * env).toFixed(3)})` : "" });
    s.bloom.style.opacity = (env * 0.9).toFixed(3);
    // a slow push, like a slider move
    L.cam({ s: 1 + 0.035 * ioSine(clamp(lt / k.d)) * (1 - k.out(0.3, ioCubic)) });
    // flacon racks into focus while rising
    const up = spring(lt - 0.04, 0.74, 12);
    const foc = (1 - oCubic(clamp((lt - 0.04) / 0.4))) * 14 + ex * 10;
    s.bot.style.transform = `translate(0,${((1 - up) * 160 + ex * 60).toFixed(1)}px) rotate(${((1 - up) * -8).toFixed(2)}deg)`;
    s.bot.style.opacity = (clamp(up * 2.5) * (1 - ex)).toFixed(3);
    s.bot.style.filter = foc > 0.05 ? `blur(${foc.toFixed(2)}px)` : "none";
    // atomiser press
    const pr = clamp((lt - SPR + 0.05) / 0.16), pr2 = clamp((lt - SPR - 0.35) / 0.16);
    const press = Math.sin(Math.PI * pr) + Math.sin(Math.PI * pr2);
    // the cap lifts off and hovers above the flacon, campaign-style
    const cl = spring(lt - 0.3, 0.6, 12);
    s.cap.setAttribute("transform", `translate(${(cl * 14).toFixed(2)} ${(-cl * 92 + Math.sin(lt * 4) * 3 * cl).toFixed(2)}) rotate(${(cl * 9).toFixed(2)} 120 40)`);
    s.act.setAttribute("transform", `translate(0 ${(5 * press).toFixed(2)})`);
    s.glint.style.transform = `translateX(${(ioCubic(clamp((lt - 0.3) / 0.5)) * 420).toFixed(1)}px) rotate(18deg)`;
    // mist: particles leave the nozzle in a cone, drag to a stop, drift up and diffuse
    const c = L.cf, nx = s.BX + 22, ny = s.BY - 250 + 92;
    const bodyY = (1 - up) * 160 + ex * 60;
    c.save(); c.globalCompositeOperation = "source-over";
    for (const p of s.parts) {
      const t = lt - SPR - p.b * 0.4 - p.te;
      if (t <= 0 || t > p.life) continue;
      const kd = 4.2, dist = p.v / kd * (1 - Math.exp(-kd * t));
      const ang = -0.2 + p.a;
      const x = nx + Math.cos(ang) * dist, y = ny + bodyY + Math.sin(ang) * dist - p.rise * t;
      const q = t / p.life;
      const size = (p.big ? 60 : p.s) * (0.6 + 2.4 * q);
      c.globalAlpha = Math.max(0, (p.big ? 0.3 : 0.85) * (p.b ? 0.8 : 1) * Math.min(1, t / 0.04) * (1 - q) * (1 - ex));
      c.drawImage(s.sp, x - size / 2, y - size / 2, size, size);
    }
    c.restore(); c.globalAlpha = 1;
    // lockup: tracking tightens as it fades up, rules draw out, decisive fade/blur on exit
    const la = oCubic(clamp((lt - 0.18) / 0.5));
    s.w.style.letterSpacing = `${lerp(0.16, -0.01, oExpo(clamp((lt - 0.18) / 0.6))).toFixed(4)}em`;
    fx(s.w, la * (1 - ex), (1 - la) * 10 + ex * 8, `translateY(${((1 - la) * 24).toFixed(1)}px)`);
    const ta = oCubic(clamp((lt - 0.32) / 0.4));
    fx(s.t, ta * (1 - ex), 0, `translateY(${((1 - ta) * 12).toFixed(1)}px)`);
    fx(s.s, ta * (1 - ex), 0, `translateY(${((1 - ta) * -12).toFixed(1)}px)`);
    s.rules.forEach(r => { r.style.transform = `scaleX(${oExpo(clamp((lt - 0.4) / 0.5)).toFixed(4)})`; });
  },
});
