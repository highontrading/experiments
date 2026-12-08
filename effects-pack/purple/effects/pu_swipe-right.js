// Swipe Right: the shot shrinks into a dating-app profile card, the heart is tapped, the card tilts and swipes right, "It's a match" lands.
FX.def("pu_swipe-right", {
  name: "Swipe Right", cat: "ui",
  desc: "The shot shrinks into a live profile card with his name and tags; the heart is tapped, a LIKE stamp tilts in and the card swipes off to the right, revealing an 'It's a match' badge before the shot snaps back sharp.",
  use: "Dating, 'would you?' and approval moments, or any time the audience should vote yes on a look or an idea.",
  needs: [],
  params: { name: "Noah", age: "27", meta: "Stylist  ·  2 km away", tags: ["Streetwear", "Film", "Vinyl"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-pop", 0.2, -20, 0.2], ["pv-click", 0.36, -14, 0.2], ["heart-pop", 0.38, -17, 0.2], ["pv-swipe", 0.46, -14, 0.6], ["pv-chime", 0.7, -16], ["pv-reverse", 0.98, -22]],
  setup(L) {
    const P = this.params;
    const CW = 640, PH = 960, SC = CW / 760;   // photo window shows world x 160..920, y 300..1440
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:220px;top:372px;width:${CW}px;height:${PH}px;border-radius:44px;overflow:hidden;box-shadow:0 50px 110px rgba(8,4,28,.6),0 14px 34px rgba(8,4,28,.4);transform-origin:50% 120%;`;
    const ph = el("div", "abs", card);
    ph.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;transform:scale(${SC}) translate(-160px,-300px);`;
    card.insertAdjacentHTML("beforeend", `
      <div class="ui" style="position:absolute;inset:0">
        <div style="position:absolute;left:0;right:0;bottom:0;height:420px;background:linear-gradient(180deg,rgba(13,10,28,0),rgba(13,10,28,.55) 45%,rgba(13,10,28,.88))"></div>
        <div style="position:absolute;left:24px;right:24px;top:20px;display:flex;gap:8px">${[0, 1, 2, 3].map(i => `<div style="flex:1;height:5px;border-radius:3px;background:${i === 0 ? "rgba(245,241,250,.95)" : "rgba(245,241,250,.3)"}"></div>`).join("")}</div>
        <div style="position:absolute;left:40px;bottom:150px;display:flex;align-items:baseline;gap:16px;color:var(--ivory)">
          <span style="font:800 64px var(--sans);letter-spacing:-.02em">${P.name}</span><span style="font:500 52px var(--sans);color:var(--bone)">${P.age}</span>
          <svg width="30" height="30" viewBox="0 0 24 24" style="align-self:center"><circle cx="12" cy="12" r="11" fill="#B9A8F2"/><path d="M7 12.5 L10.5 16 L17 8.5" fill="none" stroke="#0D0A1C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        <div style="position:absolute;left:42px;bottom:108px;font:500 21px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--lilac)">${P.meta}</div>
        <div style="position:absolute;left:40px;bottom:40px;display:flex;gap:10px">${P.tags.map(t => `<div style="padding:10px 18px;border-radius:999px;background:rgba(245,241,250,.12);border:1px solid rgba(245,241,250,.2);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:600 22px var(--sans);color:var(--ivory)">${t}</div>`).join("")}</div>
      </div>
      <div style="position:absolute;inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(245,241,250,.22),inset 0 1px 0 rgba(255,255,255,.18)"></div>
      <div class="lk" style="position:absolute;left:44px;top:74px;padding:10px 22px;border:5px solid var(--saffron);border-radius:16px;font:800 64px var(--sans);letter-spacing:.06em;color:var(--saffron);transform:rotate(-14deg);opacity:0">LIKE</div>`);
    const btn = (x, svg) => { const b = el("div", "abs", L.OV);
      b.style.cssText = `left:${x - 56}px;top:1384px;width:112px;height:112px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(22,16,52,.66);border:1px solid rgba(245,241,250,.2);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 20px 44px rgba(8,4,28,.5),inset 0 1px 0 rgba(255,255,255,.08)`;
      b.innerHTML = svg; return b; };
    const bx = btn(420, `<svg width="40" height="40" viewBox="0 0 24 24"><path d="M6 6 L18 18 M18 6 L6 18" stroke="#DCD3F0" stroke-width="2.4" stroke-linecap="round"/></svg>`);
    const bh = btn(660, `<svg width="48" height="44" viewBox="0 0 24 22"><path class="hp" d="M12 20.5s-8.3-5.1-10.2-10.3C.8 6.8 2.9 3 6.6 3c2.3 0 3.8 1.3 5.4 3.3C13.6 4.3 15.1 3 17.4 3c3.7 0 5.8 3.8 4.8 7.2C20.3 15.4 12 20.5 12 20.5z" fill="none" stroke="#FFB547" stroke-width="2"/></svg>`);
    const mt = el("div", "abs", L.OV);
    mt.style.cssText = "left:0;top:800px;width:1080px;text-align:center;";
    mt.innerHTML = `<div class="serif" style="font-size:150px;line-height:1;color:var(--ivory);letter-spacing:-.02em">It’s a <i>match</i></div>
      <div style="margin-top:22px;display:inline-flex;align-items:center;gap:14px;padding:14px 26px;border-radius:999px;background:rgba(22,16,52,.6);border:1px solid rgba(245,241,250,.18);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font:500 22px var(--mono);letter-spacing:.2em;color:var(--bone)">
      <svg width="24" height="22" viewBox="0 0 24 22"><path d="M12 20.5s-8.3-5.1-10.2-10.3C.8 6.8 2.9 3 6.6 3c2.3 0 3.8 1.3 5.4 3.3C13.6 4.3 15.1 3 17.4 3c3.7 0 5.8 3.8 4.8 7.2C20.3 15.4 12 20.5 12 20.5z" fill="#FFB547"/></svg>YOU AND ${P.name.toUpperCase()} LIKED EACH OTHER</div>`;
    return { card, ph, ui: card.querySelector(".ui"), lk: card.querySelector(".lk"), bx, bh, hp: bh.querySelector(".hp"), mt, SC };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // shrink from the full frame into the card (the photo window starts exactly on the world)
    const shr = oExpo(clamp(lt / 0.34));
    const bigS = 1 / s.SC;                      // card scale at which the photo maps 1:1 onto the frame
    // card origin is 50% 120%: compute the translate that aligns photo (0,0) with world (160,300) at bigS
    const ox = 220 + 320, oy = 372 + 960 * 1.2;
    const tx0 = 160 - (ox + (220 - ox) * bigS), ty0 = 300 - (oy + (372 - oy) * bigS);
    const cs = lerp(bigS, 1, shr), ctx = lerp(tx0, 0, shr), cty = lerp(ty0, 0, shr);
    // swipe
    const sw = clamp((lt - 0.44) / 0.34), swE = iCubic(sw) * 0.6 + ioCubic(sw) * 0.4;
    const pre = Math.sin(Math.PI * clamp((lt - 0.3) / 0.16)) * 0.3;   // small lean before the throw
    const rot = (pre * 6 + swE * 24), sx = swE * 1050 + pre * 24, sy = swE * -60;
    s.card.style.borderRadius = `${lerp(0, 44, shr).toFixed(1)}px`;
    s.card.style.transform = `translate(${(ctx + sx).toFixed(1)}px,${(cty + sy).toFixed(1)}px) scale(${cs.toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
    s.card.style.display = sw >= 1 ? "none" : "block";
    L.frameEl(s.ph);
    s.ui.style.opacity = clamp((lt - 0.12) / 0.16).toFixed(3);
    const lkA = clamp((lt - 0.4) / 0.1);
    s.lk.style.opacity = lkA.toFixed(3);
    s.lk.style.transform = `rotate(-14deg) scale(${(1.4 - 0.4 * oBack(lkA)).toFixed(3)})`;
    // background: the live shot behind the card goes soft and dark while the card is up
    const bgA = Math.min(oCubic(clamp(lt / 0.3)), 1 - ioCubic(clamp((lt - (d - 0.24)) / 0.22)));
    if (bgA > 0.002) L.video({ blur: 26 * bgA, filter: `brightness(${(1 - 0.45 * bgA).toFixed(3)}) saturate(${(1 - 0.1 * bgA).toFixed(3)})` });
    // buttons
    const bin = (i) => spring(lt - 0.16 - i * 0.05, 0.6, 16);
    const bout = iCubic(clamp((lt - 0.62) / 0.16));
    [s.bx, s.bh].forEach((b, i) => {
      const a = bin(i), press = i === 1 ? Math.sin(Math.PI * clamp((lt - 0.36) / 0.14)) : 0;
      fx(b, clamp(a * 1.5) * (1 - bout), 0, `translateY(${((1 - a) * 80 + bout * 60).toFixed(1)}px) scale(${(1 - 0.14 * press + (i === 1 && lt > 0.42 ? 0.04 : 0)).toFixed(3)})`);
    });
    const lit = lt > 0.38;
    s.hp.setAttribute("fill", lit ? "#FFB547" : "none");
    s.bh.style.boxShadow = lit ? "0 0 0 2px rgba(255,181,71,.55),0 20px 50px rgba(255,181,71,.25)" : "0 20px 44px rgba(8,4,28,.5),inset 0 1px 0 rgba(255,255,255,.08)";
    // match title
    const m = spring(lt - 0.68, 0.62, 15), mo = ioCubic(clamp((lt - (d - 0.2)) / 0.18));
    fx(s.mt, clamp((lt - 0.68) / 0.1) * (1 - mo), mo * 8, `translateY(${((1 - m) * 60 - mo * 30).toFixed(1)}px) scale(${(0.9 + 0.1 * m - mo * 0.05 + 0.04 * clamp((lt - 0.68) / 0.45)).toFixed(4)})`);
  },
});
