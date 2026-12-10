// Press Front: a full newspaper front page spins in off the press and slams full-screen, with the speaker live as the lead photo.
FX.def("press-front", {
  name: "Press Front", cat: "text",
  desc: "A full broadsheet front page spins in off the press and slams full-screen: masthead, rules, a giant serif headline, columns of copy and the speaker moving live in the halftone lead photo, before it whips away.",
  use: "Announcements, 'breaking' news, launches and big claims: whenever the moment deserves a headline.",
  needs: [],
  params: { paper: "The Vibe Times", headline: "Quiet Man|Breaks The|Internet", kicker: "EXCLUSIVE",
    deck: "Witnesses say he did not move for fifteen seconds. The feed has not recovered." },
  pre: 0.02, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -14], ["pv-riser", 0.0, -24], ["pv-thump", 0.31, -9], ["paper", 0.3, -13], ["pv-tick", 0.6, -24], ["pv-whip", 0.96, -16]],
  setup(L) {
    const P = this.params;
    const pg = el("div", "abs", L.TOP);
    pg.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 760px;";
    const copy = "The studio was silent when the first frame rolled. He stood in an off-white tee, sunglasses on, wallet chain catching the only light in the room, and simply did not move. By the time the clip was posted, the comments had outrun the views. Editors called it restraint; others called it the loudest fifteen seconds of the year. Sources close to the set confirm the effects were built entirely in code. ";
    const col = (n) => `<div style="font:400 21px/1.42 Fraunces;color:#1A1814;text-align:justify;hyphens:auto">${copy.repeat(n)}</div>`;
    const [h1, h2, h3] = P.headline.split("|");
    pg.innerHTML = `
      <div class="sheet" style="position:absolute;inset:0;background:#ECE6D8;overflow:hidden;box-shadow:0 40px 120px rgba(0,0,0,.7)">
        <svg width="1080" height="1920" style="position:absolute;inset:0;opacity:.55;mix-blend-mode:multiply">
          <filter id="pf-np"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="21"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .41  0 0 0 0 .34  0 0 0 .28 0"/></filter>
          <rect width="100%" height="100%" filter="url(#pf-np)"/></svg>
        <div style="position:absolute;left:56px;right:56px;top:64px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.16em;color:#1A1814">
          <span>VOL. 01 — No. 11</span><span>MONDAY, DECEMBER 7, 2026</span><span>LATE EDITION</span></div>
        <div style="position:absolute;left:0;right:0;top:104px;text-align:center;font:400 138px/1 DMSerif;color:#0E0D0B;letter-spacing:-.01em">${P.paper}</div>
        <div style="position:absolute;left:56px;right:56px;top:262px;height:4px;background:#0E0D0B"></div>
        <div style="position:absolute;left:56px;right:56px;top:270px;height:1px;background:#0E0D0B"></div>
        <div style="position:absolute;left:56px;right:56px;top:284px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:#1A1814">
          <span>“ALL THE EFFECTS FIT TO PRINT”</span><span><span style="color:#FF5A1F">●</span> PRICE: ONE FOLLOW</span></div>
        <div style="position:absolute;left:56px;right:56px;top:322px;height:1px;background:#0E0D0B"></div>
        <div class="hl" style="position:absolute;left:56px;right:56px;top:350px;">
          <div style="display:inline-block;font:700 22px var(--mono);letter-spacing:.24em;color:#ECE6D8;background:#FF5A1F;padding:8px 14px 7px 16px;margin-bottom:16px">${P.kicker}</div>
          <div style="font:400 152px/.9 Serif;color:#0E0D0B;letter-spacing:-.02em;text-transform:none">${h1}<br>${h2} <i>${h3}</i></div>
        </div>
        <div style="position:absolute;left:56px;right:56px;top:836px;font:italic 400 38px/1.25 Serif;color:#2A2620">${P.deck}</div>
        <div style="position:absolute;left:56px;right:56px;top:950px;height:1px;background:#0E0D0B"></div>
        <div style="position:absolute;left:56px;top:976px;width:610px;height:680px;overflow:hidden;background:#222">
          <div class="ph" style="position:absolute;left:-235px;top:-330px;width:1080px;height:1920px;transform-origin:0 0;transform:scale(1)"></div>
          <div style="position:absolute;inset:0;background:radial-gradient(circle, rgba(20,18,15,.55) 1.1px, transparent 1.6px) 0 0/6px 6px;mix-blend-mode:multiply;opacity:.55"></div>
        </div>
        <div style="position:absolute;left:56px;top:1668px;width:610px;font:italic 400 22px/1.35 Fraunces;color:#2A2620">Seen here, not moving. Photograph: the studio.</div>
        <div style="position:absolute;left:696px;top:976px;width:328px;height:910px;overflow:hidden">
          <div style="font:400 32px/1.1 DMSerif;color:#0E0D0B;margin-bottom:12px">Fifteen seconds that stopped the scroll</div>${col(3)}</div>
        <div style="position:absolute;left:681px;top:976px;width:1px;height:910px;background:rgba(14,13,11,.35)"></div>
        <div class="fold" style="position:absolute;left:0;right:0;top:1250px;height:60px;background:linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.08) 48%, rgba(255,255,255,.22) 52%, rgba(255,255,255,0));"></div>
        <div style="position:absolute;inset:0;background:radial-gradient(130% 90% at 50% 45%, rgba(0,0,0,0) 60%, rgba(40,30,15,.22) 100%)"></div>
      </div>`;
    return { pg, ph: pg.querySelector(".ph"), hl: pg.querySelector(".hl") };
  },
  frame(k, L, s) {
    L.hud(false);
    const lt = k.lt, SL = 0.3;
    // live speaker in the lead photo (newsprint: mono, punchy)
    L.frameEl(s.ph);
    s.ph.style.filter = "grayscale(1) contrast(1.35) brightness(1.08)";
    // spin in off the press, slam, hold with a slow push, whip away
    const sp = clamp(lt / SL);
    const ang = -540 * Math.pow(1 - oCubic(sp), 1.2);
    let sc = lt < SL ? lerp(0.06, 1.04, oQuart(sp)) : 1 + 0.04 * Math.exp(-(lt - SL) * 22) * Math.cos((lt - SL) * 30);
    const push = ioSine(clamp((lt - SL) / (k.d - SL)));
    sc *= 1 + 0.045 * push;
    const h = lt - SL, shake = h > 0 ? Math.exp(-h * 14) : 0;
    const ex = k.out(0.15, iExpo);
    const tx = shake * 10 * Math.sin(h * 75), ty = shake * 8 * Math.cos(h * 61) - ex * 2100 + push * 8;
    const vel = lt < SL ? Math.abs(540 * 1.2 * 3 * Math.pow(1 - sp, 2) / SL) : 0;   // rough angular speed (deg/s)
    const blur = Math.min(14, vel / 260) + ex * 18;
    s.pg.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) rotate(${(ang + shake * 0.6 * Math.sin(h * 50)).toFixed(3)}deg) scale(${sc.toFixed(4)})`;
    s.pg.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
    s.pg.style.opacity = clamp(lt / 0.04).toFixed(3);
    // the footage behind darkens while the page is in the air; camera jolts on the slam
    const bd = k.env(0.12, 0.12);
    L.video({ filter: `brightness(${(1 - 0.5 * bd).toFixed(3)})` });
    L.cam({ s: 1 + 0.03 * shake, x: tx * 0.6, y: shake * 6 * Math.cos(h * 61) });
  },
});
