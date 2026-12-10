// Shop Window: the shot becomes a boutique window: lacquered claret frame, striped awning edge, gilded lettering on the glass and drifting reflections.
FX.def("pk_shop-window", {
  name: "Shop Window", cat: "frame",
  desc: "The camera settles back to find him standing in a boutique window: a lacquered claret frame, a striped scalloped awning, gold-leaf lettering that catches the light on the glass, soft street reflections and a little 'Open' tag swinging on its string.",
  use: "Fashion, product and 'now in store' beats: when the look should feel like a display you'd stop for.",
  needs: [],
  params: { shop: "Maison Blush", line: "Prêt-à-porter · No. 06" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-glass", 0.0, -16], ["pv-whoosh", 0.02, -22], ["paper", 0.16, -20, 0.6], ["pv-shimmer", 0.34, -20], ["pv-chime", 0.5, -22, 0.6], ["pv-whip", 1.0, -20]],
  setup(L) {
    // glass: faint tint + reflections (in front of everything in the world)
    const glass = el("div", "abs", L.IF);
    glass.style.cssText = "inset:0;background:linear-gradient(180deg, rgba(255,240,236,.10), rgba(255,240,236,.02) 40%, rgba(255,240,236,.08));";
    const refl = el("div", "abs", L.IF);
    refl.style.cssText = "left:-600px;top:-200px;width:2300px;height:2400px;mix-blend-mode:screen;opacity:.9;" +
      "background:linear-gradient(105deg, rgba(255,255,255,0) 30%, rgba(255,248,244,.30) 36%, rgba(255,248,244,.08) 40%, rgba(255,255,255,0) 44%, rgba(255,255,255,0) 52%, rgba(255,248,244,.2) 55%, rgba(255,255,255,0) 60%);";
    // street reflection: soft verticals of a facade opposite
    const street = el("div", "abs", L.IF);
    street.style.cssText = "inset:0;mix-blend-mode:screen;opacity:.5;filter:blur(10px);background:" +
      "linear-gradient(90deg, rgba(255,250,246,.10) 0 4%, transparent 4% 16%, rgba(255,250,246,.08) 16% 18%, transparent 18% 82%, rgba(255,250,246,.08) 82% 84%, transparent 84% 96%, rgba(255,250,246,.10) 96%);";
    // gold-leaf lettering on the glass
    const sign = el("div", "abs", L.IF);
    sign.style.cssText = "left:0;width:1080px;top:1150px;text-align:center;";
    const goldBg = "linear-gradient(100deg, #8A6430 0%, #C9A266 22%, #F4DDAE 34%, #B8894A 46%, #8A6430 60%, #D9B77D 78%, #9C7438 100%)";
    sign.innerHTML = `<div class="g1" style="display:inline-block;font:italic 400 168px/1.05 var(--serif);letter-spacing:-.01em;padding:0 20px;
        background:${goldBg};background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;
        -webkit-text-stroke:1.5px rgba(110,26,49,.55);filter:drop-shadow(0 3px 0 rgba(90,19,42,.35))">Maison Blush</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:22px;margin-top:14px">
        <div style="width:120px;height:2px;background:linear-gradient(90deg, rgba(226,193,138,0), #E2C18A)"></div>
        <div class="g2" style="font:700 27px var(--mono);letter-spacing:.34em;-webkit-text-stroke:.6px rgba(90,19,42,.45);text-transform:uppercase;background:${goldBg};background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent">Prêt-à-porter · No. 06</div>
        <div style="width:120px;height:2px;background:linear-gradient(90deg, #E2C18A, rgba(226,193,138,0))"></div></div>`;
    // window frame (stays put, over the world)
    const frame = el("div", "abs", L.OV);
    frame.style.cssText = "inset:0;";
    const lac = "linear-gradient(90deg, #4E1024, #7A1F38 40%, #92304C 52%, #6E1A31 70%, #4E1024)";
    frame.innerHTML = `
      <div style="position:absolute;left:0;top:0;bottom:0;width:44px;background:${lac};box-shadow:inset -2px 0 0 rgba(226,193,138,.65), 10px 0 30px rgba(110,26,49,.28)"></div>
      <div style="position:absolute;right:0;top:0;bottom:0;width:44px;background:${lac};box-shadow:inset 2px 0 0 rgba(226,193,138,.65), -10px 0 30px rgba(110,26,49,.28)"></div>
      <div style="position:absolute;left:0;right:0;top:1560px;height:360px;background:linear-gradient(180deg, #7A1F38, #5A132A 18%, #4E1024);box-shadow:0 -2px 0 rgba(226,193,138,.7), 0 -14px 34px rgba(110,26,49,.3)">
        <div style="position:absolute;left:0;right:0;top:0;height:26px;background:linear-gradient(180deg, #F6E9E0, #E7D3C8);box-shadow:0 8px 18px rgba(42,11,20,.35)"></div>
        <div style="position:absolute;left:84px;top:70px;font:500 22px var(--mono);letter-spacing:.3em;color:rgba(226,193,138,.85)">RUE DU BLUSH · 06</div></div>`;
    // awning edge: stripes + scallops
    const awn = el("div", "abs", L.OV);
    awn.style.cssText = "left:-20px;top:0;width:1120px;height:124px;transform-origin:50% 0;";
    let sc = ""; for (let i = 0; i < 14; i++) sc += `<path d="M${i * 80} 92 a40 34 0 0 0 80 0 Z" fill="${i % 2 ? "#FFF7F0" : "#8E2440"}"/>`;
    awn.innerHTML = `<svg width="1120" height="134" viewBox="0 0 1120 134" style="overflow:visible;filter:drop-shadow(0 16px 18px rgba(110,26,49,.3))">
      <defs><pattern id="sw-st" width="80" height="100" patternUnits="userSpaceOnUse"><rect width="40" height="100" fill="#8E2440"/><rect x="40" width="40" height="100" fill="#FFF7F0"/></pattern>
      <linearGradient id="sw-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A0B14" stop-opacity=".25"/><stop offset=".6" stop-color="#2A0B14" stop-opacity="0"/><stop offset="1" stop-color="#2A0B14" stop-opacity=".12"/></linearGradient></defs>
      <rect width="1120" height="93" fill="url(#sw-st)"/>${sc}<rect width="1120" height="93" fill="url(#sw-sh)"/></svg>`;
    // hanging OPEN tag
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:868px;top:560px;width:0;height:0;";
    tag.innerHTML = `<div class="sw" style="position:absolute;left:0;top:0;transform-origin:0 0">
      <svg width="4" height="120" style="position:absolute;left:-1px;top:0"><path d="M2 0 L2 120" stroke="#B8894A" stroke-width="2"/></svg><div style="position:absolute;left:-11px;top:-11px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 35%, #F4DDAE, #B8894A 60%, #7A5526);box-shadow:0 4px 10px rgba(110,26,49,.35)"></div>
      <div style="position:absolute;left:-74px;top:112px;width:148px;height:92px;border-radius:12px;background:linear-gradient(180deg,#FFFBF7,#F4E6DE);box-shadow:var(--shadow-sm);
        display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px">
        <div style="position:absolute;left:66px;top:-8px;width:16px;height:16px;border-radius:50%;border:2.5px solid #B8894A;background:#F4E6DE"></div>
        <div style="font:italic 400 44px/1 var(--serif);color:var(--wine)">Open</div>
        <div style="font:500 16px var(--mono);letter-spacing:.24em;color:var(--muted)"><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#FF5A1F;margin-right:8px;vertical-align:1px"></span>10—19</div></div></div>`;
    return { glass, refl, street, sign, g1: sign.querySelector(".g1"), g2: sign.querySelector(".g2"), frame, awn, tag, sw: tag.querySelector(".sw") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ea = k.env(0.2, 0.18, oCubic, iCubic);
    const sp = spring(lt, 0.8, 12), ex = k.out(0.2, iCubic);
    // dolly back into position, then push in through the glass on exit
    const zs = lerp(1.18, 1, sp) + ex * 0.35;
    fx(s.frame, Math.min(clamp(lt / 0.1), 1 - ex), ex * 6, `scale(${zs.toFixed(4)})`);
    s.frame.style.transformOrigin = "540px 900px";
    L.cam({ s: 1 + 0.03 * (1 - sp) + ex * 0.12 });
    L.video({ filter: `contrast(${(1 - 0.04 * ea).toFixed(3)}) brightness(${(1 + 0.02 * ea).toFixed(3)})` });
    // awning drops in on a spring
    const aw = spring(lt - 0.06, 0.55, 14);
    fx(s.awn, Math.min(clamp((lt - 0.06) / 0.06), 1 - ex), 0, `translateY(${((1 - aw) * -140 - ex * 80).toFixed(1)}px)`);
    // glass & reflections drift across during the hold
    fx(s.glass, ea, 0); fx(s.street, ea * 0.55, 10);
    const rd = ioSine(clamp(lt / k.d));
    fx(s.refl, ea, 0, `translateX(${lerp(-260, 420, rd).toFixed(1)}px)`);
    // gilding: lettering wipes on, then a light catches across the leaf
    const gp = oQuint(clamp((lt - 0.12) / 0.3));
    s.sign.style.clipPath = `inset(0 ${((1 - gp) * 100).toFixed(2)}% 0 0)`;
    fx(s.sign, ea, 0, `translateY(${((1 - gp) * 14).toFixed(1)}px)`);
    const sh = ioCubic(clamp((lt - 0.36) / 0.6));
    const pos = `${lerp(100, 0, sh).toFixed(2)}% 0`;
    s.g1.style.backgroundPosition = pos; s.g2.style.backgroundPosition = pos;
    // tag swings on its string
    const tl = lt - 0.14;
    const ang = tl < 0 ? -40 : -40 * Math.exp(-3.2 * tl) * Math.cos(9 * tl);
    s.sw.style.transform = `rotate(${ang.toFixed(2)}deg)`;
    fx(s.tag, Math.min(clamp(tl / 0.08), 1 - ex), 0, `translateY(${(tl < 0 ? -40 : 0)}px)`);
  },
});
