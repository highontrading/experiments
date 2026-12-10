// Business Card: a claret card with a gold-foil monogram is flicked in, skids to a stop, then flips over to show
// his name letterpressed into cream cotton stock.
FX.def("pk_business-card", {
  name: "Business Card", cat: "decor",
  desc: "A claret business card with a champagne-foil monogram is flicked into frame, spins to a stop under him, then flips over to reveal his name letterpressed into thick cream cotton stock.",
  use: "Introductions, name drops and 'who is this?' openers: a quiet, expensive way to say who he is.",
  needs: [],
  params: { name: "Milo Ardent", role: "Creative Director", handle: "@vibe.fx", mono: "MA" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -16, 0.6], ["paper", 0.16, -16, 0.1], ["pv-swipe", 0.44, -19], ["pv-click", 0.66, -16], ["pv-shimmer", 0.72, -24], ["pv-whoosh", 1.0, -20, -0.5]],
  setup(L) {
    const P = this.params, CW = 620, CH = 354, CX = 540, CY = 1352;
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = `left:${CX - CW / 2}px;top:${CY - CH / 2}px;width:${CW}px;height:${CH}px;perspective:1600px;`;
    const shadow = el("div", "abs", stage);
    shadow.style.cssText = "left:24px;right:24px;top:36px;bottom:-18px;border-radius:14px;background:rgba(110,26,49,.42);";
    const card = el("div", "abs", stage);
    card.style.cssText = "inset:0;transform-style:preserve-3d;";
    const face = (back) => { const f = el("div", "abs", card);
      f.style.cssText = `inset:0;border-radius:12px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;${back ? "transform:rotateY(180deg);" : ""}`;
      return f; };
    const front = face(false), back = face(true);
    // front: claret stock, gold-foil monogram, foil hairline frame
    front.style.background = "radial-gradient(120% 140% at 30% 0%,#8A2643 0%,#6E1A31 50%,#55122A 100%)";
    front.innerHTML =
      `<div style="position:absolute;inset:18px;border:1px solid rgba(226,193,138,.55);border-radius:6px"></div>` +
      `<div class="mono" style="position:absolute;left:0;right:0;top:92px;text-align:center;font:400 150px/1 var(--serif);letter-spacing:-.02em;` +
      `background:linear-gradient(115deg,#9C7237 0%,#E2C18A 30%,#FFF1D2 46%,#C99B5A 60%,#E2C18A 78%,#9C7237 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent">${P.mono}</div>` +
      `<div style="position:absolute;left:0;right:0;bottom:40px;text-align:center;font:500 20px var(--mono);letter-spacing:.34em;color:rgba(226,193,138,.85)">MAISON · MMXXVI</div>`;
    // back: cream cotton, letterpress name
    back.style.background = "linear-gradient(165deg,#FFFCF8 0%,#FBF1EA 60%,#F4E6DD 100%)";
    back.innerHTML =
      `<svg width="${CW}" height="${CH}" style="position:absolute;inset:0;opacity:.55;mix-blend-mode:multiply"><filter id="bc-fib"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="7"/>` +
      `<feColorMatrix values="0 0 0 0 .6  0 0 0 0 .45  0 0 0 0 .45  0 0 0 .2 0"/></filter><rect width="100%" height="100%" filter="url(#bc-fib)"/></svg>` +
      `<div style="position:absolute;left:46px;top:58px;font:400 84px/1 var(--serif);letter-spacing:-.015em;color:#3A0F1E;` +
      `text-shadow:0 1.5px 0 rgba(255,255,255,.95), 0 -1px 0 rgba(110,26,49,.35)">${P.name.split(" ")[0]} <i style="color:var(--wine)">${P.name.split(" ").slice(1).join(" ")}</i></div>` +
      `<div style="position:absolute;left:48px;top:172px;display:flex;align-items:center;gap:14px;font:500 21px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--wine)">` +
      `<span style="width:10px;height:10px;border-radius:50%;background:var(--ember)"></span>${P.role}</div>` +
      `<div style="position:absolute;left:48px;right:48px;bottom:84px;height:1px;background:rgba(110,26,49,.16)"></div>` +
      `<div style="position:absolute;left:48px;right:48px;bottom:40px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.18em;color:var(--muted)">` +
      `<span>${P.handle}</span><span>PARIS · MILANO</span></div>` +
      `<div style="position:absolute;right:46px;top:50px;width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;` +
      `background:radial-gradient(circle at 35% 30%,#FFF1D2 0%,#E2C18A 35%,#B8894A 75%,#8E6631 100%);box-shadow:inset 0 0 0 3px rgba(255,241,210,.5), inset 0 -4px 8px rgba(110,70,30,.35), 0 3px 8px rgba(110,26,49,.18);` +
      `font:400 40px/1 var(--serif);color:#7A5426;text-shadow:0 1px 0 rgba(255,241,210,.7)">${P.mono}</div>`;
    const glint = el("div", "abs", front);
    glint.style.cssText = "left:-200px;top:-60px;width:140px;height:480px;background:linear-gradient(90deg,rgba(255,241,210,0),rgba(255,241,210,.28),rgba(255,241,210,0));";
    const glintB = el("div", "abs", back);
    glintB.style.cssText = glint.style.cssText.replace(/255,241,210,\.28/, "255,255,255,.6");
    return { stage, shadow, card, glint, glintB, monoEl: front.querySelector(".mono") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // flick in from the right: travels on an exponential skid, spinning down to rest
    const a = oExpo(clamp(lt / 0.36)), sp = spring(lt - 0.02, 0.6, 13);
    const ex = k.out(0.22, iCubic);
    const tx = (1 - a) * 820 - iCubic(ex) * 900;
    const ty = (1 - a) * -120 + ex * 60;
    const rz = (1 - sp) * 38 - 2 * sp - ex * 22;
    // flip
    const fp = ioCubic(clamp((lt - 0.42) / 0.3));
    const lift = Math.sin(Math.PI * fp);
    const ry = fp * 180 + (1 - sp) * -16;
    const rx = 10 * lift + (1 - sp) * 8;
    const sc = 1 + 0.08 * lift;
    s.card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
    s.stage.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${rz.toFixed(2)}deg)`;
    s.stage.style.opacity = (clamp(lt / 0.06) * (1 - clamp((ex - 0.5) * 2))).toFixed(3);
    s.stage.style.filter = (1 - a) * 6 + ex * 8 > 0.05 ? `blur(${((1 - a) * 6 + ex * 8).toFixed(2)}px)` : "none";
    // shadow tightens as it lands, lifts with the flip
    s.shadow.style.transform = `translate(${(16 + 30 * lift).toFixed(1)}px,${(26 + 50 * lift).toFixed(1)}px) scale(${(1 - 0.1 * lift).toFixed(3)},1)`;
    s.shadow.style.filter = `blur(${(20 + 26 * lift).toFixed(1)}px)`;
    s.shadow.style.opacity = (0.8 - 0.35 * lift).toFixed(3);
    // foil catches the light as it slides in; a soft glint crosses the cream side after the flip
    s.monoEl.style.backgroundPosition = `${(100 - a * 100 + fp * 40).toFixed(1)}% 0`;
    const g1 = ioCubic(clamp((lt - 0.12) / 0.4));
    s.glint.style.transform = `translateX(${(g1 * 1000).toFixed(1)}px) rotate(20deg)`;
    const g2 = ioCubic(clamp((lt - 0.74) / 0.36));
    s.glintB.style.transform = `translateX(${(g2 * 1000).toFixed(1)}px) rotate(20deg)`;
  },
});
