// Gift Box: a tall cream gift box with a claret satin ribbon drops over him, the lid and bow pop off,
// the front panel falls open and he is revealed standing inside a claret-lined box.
FX.def("pk_gift-box", {
  name: "Gift Box", cat: "frame",
  desc: "A tall cream gift box tied with a claret satin ribbon and bow drops over him and lands with a squash; the lid pops off, the front panel falls forward and he is revealed standing inside a claret-lined box.",
  use: "Reveals, drops, launches, 'a gift for you' and unboxing beats: when the person is the present.",
  needs: ["cut"],
  params: { tag: "for you" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.2, -12], ["paper", 0.21, -18], ["pv-pop", 0.34, -15, 0.2], ["swish", 0.36, -20, 0.3], ["pv-thump", 0.7, -16], ["pv-shimmer", 0.72, -22], ["pv-reverse", 1.02, -20]],
  setup(L) {
    const X0 = 170, X1 = 910, Y0 = 300, Y1 = 1850, BX0 = 244, BX1 = 836, BY0 = 384, BY1 = 1776;
    // interior (behind him)
    const inner = el("div", "abs", L.IB); inner.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 1850px;";
    inner.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0">
      <defs>
        <linearGradient id="gb-back" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E1429"/><stop offset=".45" stop-color="#8A2341"/><stop offset=".62" stop-color="#93294A"/><stop offset="1" stop-color="#5A1328"/></linearGradient>
        <radialGradient id="gb-light" cx=".5" cy=".28" r=".75"><stop offset="0" stop-color="#FFE7DE" stop-opacity=".22"/><stop offset="1" stop-color="#FFE7DE" stop-opacity="0"/></radialGradient>
        <linearGradient id="gb-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E0B1B"/><stop offset="1" stop-color="#6B1932"/></linearGradient>
        <linearGradient id="gb-r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#3A0A19"/><stop offset="1" stop-color="#641730"/></linearGradient>
        <linearGradient id="gb-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7C2039"/><stop offset="1" stop-color="#A3405A"/></linearGradient>
        <pattern id="gb-pin" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9L9 0" stroke="#FFF7F0" stroke-opacity=".05" stroke-width="1"/></pattern>
      </defs>
      <rect x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" fill="url(#gb-back)"/>
      <rect x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" fill="url(#gb-pin)"/>
      <rect x="${BX0}" y="${BY0}" width="${BX1 - BX0}" height="${BY1 - BY0}" fill="url(#gb-light)"/>
      <polygon points="${X0},${Y0} ${BX0},${BY0} ${BX0},${BY1} ${X0},${Y1}" fill="url(#gb-l)"/>
      <polygon points="${X1},${Y0} ${BX1},${BY0} ${BX1},${BY1} ${X1},${Y1}" fill="url(#gb-r)"/>
      <polygon points="${X0},${Y1} ${BX0},${BY1} ${BX1},${BY1} ${X1},${Y1}" fill="url(#gb-f)"/>
      <line x1="${BX0}" y1="${BY0}" x2="${BX1}" y2="${BY0}" stroke="#E2C18A" stroke-opacity=".55" stroke-width="2"/>
      <radialGradient id="gb-sh" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#2A0B14" stop-opacity=".42"/><stop offset="1" stop-color="#2A0B14" stop-opacity="0"/></radialGradient>
      <ellipse cx="575" cy="1000" rx="300" ry="620" fill="url(#gb-sh)" opacity=".55" transform="translate(28 18)"/>
      <ellipse cx="545" cy="1818" rx="250" ry="34" fill="url(#gb-sh)"/>
      <line x1="${BX0}" y1="${BY1}" x2="${BX1}" y2="${BY1}" stroke="#2A0B14" stroke-opacity=".35" stroke-width="3"/>
      <rect x="${X0 - 12}" y="${Y0 - 4}" width="14" height="${Y1 - Y0 + 4}" fill="#F6E9DF"/>
      <rect x="${X1 - 2}" y="${Y0 - 4}" width="14" height="${Y1 - Y0 + 4}" fill="#EAD8CC"/>
      <rect x="${X0 - 12}" y="${Y1 - 2}" width="${X1 - X0 + 24}" height="12" fill="#F3E4DC"/>
      <line x1="${X0 + 2}" y1="${Y0}" x2="${X0 + 2}" y2="${Y1}" stroke="#E2C18A" stroke-opacity=".7" stroke-width="1.5"/>
      <line x1="${X1 - 2}" y1="${Y0}" x2="${X1 - 2}" y2="${Y1}" stroke="#E2C18A" stroke-opacity=".7" stroke-width="1.5"/>
    </svg>`;
    // closed box front + lid (in front of him)
    const front = el("div", "abs", L.IF);
    front.style.cssText = `left:0;top:0;width:1080px;height:1920px;perspective:1600px;perspective-origin:540px 900px;`;
    const panel = el("div", "abs", front);
    panel.style.cssText = `left:${X0 - 12}px;top:${Y0}px;width:${X1 - X0 + 24}px;height:${Y1 - Y0}px;transform-origin:50% 100%;border-radius:4px;
      background:linear-gradient(90deg,#EFE0D6 0%,#FFF8F2 18%,#FFFBF7 50%,#F7EBE3 86%,#E8D6CB 100%);box-shadow:var(--shadow);overflow:hidden;`;
    panel.innerHTML = `
      <svg width="100%" height="100%" style="position:absolute;inset:0;opacity:.5;mix-blend-mode:multiply"><filter id="gb-fib"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 .62 0 0 0 0 .5 0 0 0 0 .48 0 0 0 .22 0"/></filter><rect width="100%" height="100%" filter="url(#gb-fib)"/></svg>
      <div style="position:absolute;left:50%;margin-left:-48px;top:0;bottom:0;width:96px;background:linear-gradient(90deg,#5E1429,#9C2C4B 30%,#C2516D 46%,#8E2440 62%,#5A1328);box-shadow:0 0 0 1px rgba(42,11,20,.15)"></div>
      <div style="position:absolute;top:640px;left:0;right:0;height:96px;background:linear-gradient(180deg,#5E1429,#9C2C4B 30%,#C2516D 46%,#8E2440 62%,#5A1328);box-shadow:0 0 0 1px rgba(42,11,20,.15)"></div>
      <div style="position:absolute;left:50%;margin-left:-62px;top:626px;width:124px;height:124px;border-radius:14px;background:radial-gradient(circle at 40% 35%,#C2516D,#7A1F38 70%)"></div>
      <div style="position:absolute;left:520px;top:760px;width:190px;height:96px;transform:rotate(8deg);transform-origin:0 50%;">
        <div style="position:absolute;left:-30px;top:44px;width:40px;height:2px;background:#B8894A"></div>
        <div style="position:absolute;left:8px;top:0;width:182px;height:96px;background:linear-gradient(180deg,#FFFCF8,#F4E6DC);clip-path:polygon(16% 0,100% 0,100% 100%,16% 100%,0 50%);box-shadow:0 8px 18px rgba(110,26,49,.25);display:flex;align-items:center;justify-content:center;padding-left:26px;">
          <span style="font:400 50px Hand;color:#6E1A31">${this.params.tag}</span></div>
        <div style="position:absolute;left:30px;top:41px;width:14px;height:14px;border-radius:50%;background:#FF5A1F;box-shadow:inset 0 -2px 3px rgba(0,0,0,.18)"></div>
      </div>
      <div class="shade" style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(42,11,20,0),rgba(42,11,20,.55));opacity:0"></div>`;
    const lid = el("div", "abs", L.IF);
    lid.style.cssText = `left:${X0 - 30}px;top:${Y0 - 66}px;width:${X1 - X0 + 60}px;height:120px;transform-origin:50% 100%;`;
    lid.innerHTML = `
      <div style="position:absolute;inset:0;border-radius:6px;background:linear-gradient(180deg,#FFFCF9,#F3E4DA);box-shadow:0 18px 30px rgba(110,26,49,.28), inset 0 -2px 0 rgba(110,26,49,.08)"></div>
      <div style="position:absolute;left:50%;margin-left:-48px;top:0;bottom:0;width:96px;background:linear-gradient(90deg,#5E1429,#9C2C4B 30%,#C2516D 46%,#8E2440 62%,#5A1328)"></div>
      <svg width="420" height="230" viewBox="0 0 420 230" style="position:absolute;left:${(X1 - X0 + 60) / 2 - 210}px;top:-170px;overflow:visible">
        <defs><linearGradient id="gb-bow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B23C5A"/><stop offset=".55" stop-color="#8E2440"/><stop offset="1" stop-color="#5A1328"/></linearGradient></defs>
        <path d="M206 176 C160 120 40 60 52 128 C60 176 150 182 206 176Z" fill="url(#gb-bow)"/>
        <path d="M214 176 C260 120 380 60 368 128 C360 176 270 182 214 176Z" fill="url(#gb-bow)"/>
        <path d="M86 112 C120 100 170 140 196 168" stroke="#E7889D" stroke-opacity=".55" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M334 112 C300 100 250 140 224 168" stroke="#E7889D" stroke-opacity=".45" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M196 182 L150 236 L176 232 L186 252 L206 190Z" fill="#7A1F38"/>
        <path d="M224 182 L270 236 L244 232 L234 252 L214 190Z" fill="#6E1A31"/>
        <ellipse cx="210" cy="178" rx="28" ry="24" fill="#8E2440"/><ellipse cx="204" cy="171" rx="12" ry="8" fill="#C2516D" opacity=".7"/>
      </svg>`;
    return { inner, panel, shade: panel.querySelector(".shade"), lid };
  },
  frame(k, L, s) {
    const lt = k.lt;
    L.cut(true);
    L.hud("min");
    // landing: whole box drops from above on a heavy spring, squash on impact
    const dr = spring(lt, 0.78, 15), dy = (1 - dr) * -1800;
    const imp = lt > 0.16 ? Math.exp(-(lt - 0.16) * 14) * Math.sin((lt - 0.16) * 30) : 0;
    const sq = `translateY(${dy.toFixed(1)}px) scale(${(1 + 0.025 * imp).toFixed(4)},${(1 - 0.03 * imp).toFixed(4)})`;
    const ex = k.out(0.2, iCubic);
    // interior: appears with the box, leaves on exit (folds down into the floor)
    s.inner.style.transform = `${sq} scaleY(${(1 - ex).toFixed(4)})`;
    s.inner.style.opacity = (clamp(lt / 0.05) * (1 - clamp(ex * 1.4))).toFixed(3);
    L.cut(true, { opacity: 1 });
    // lid pops off up and to the right
    const lp = clamp((lt - 0.3) / 0.62);
    const pop = oBack(clamp(lp / 0.25), 2.2), fly = iCubic(clamp((lp - 0.18) / 0.82));
    const ly = -pop * 110 - fly * 1500, lx = fly * 560, lr = pop * -4 + fly * 26, la = fly;
    s.lid.style.transformOrigin = "50% 100%";
    s.lid.style.transform = `${sq} translate(${lx.toFixed(1)}px,${ly.toFixed(1)}px) rotate(${lr.toFixed(2)}deg)`;
    s.lid.style.opacity = (lt < 0 ? 0 : 1 - clamp((lp - 0.7) / 0.3)).toFixed(3);
    s.lid.style.filter = lp > 0 && lp < 1 ? `blur(${(Math.sin(lp * Math.PI) * 3).toFixed(2)}px)` : "none";
    // front panel falls forward on its bottom hinge (gravity: accelerating)
    const fp = clamp((lt - 0.46) / 0.3), fa = iCubic(fp) * 96;
    s.panel.style.transform = `${sq} rotateX(${(-fa).toFixed(2)}deg)`;
    s.panel.style.opacity = (lt < 0 ? 0 : 1 - clamp((fp - 0.82) / 0.18)).toFixed(3);
    s.shade.style.opacity = clamp(fp * 1.2).toFixed(3);
    // tiny settle of the box when the panel slaps the floor
  },
});
