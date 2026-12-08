// Lower Third: a broadcast lower third (name + role) builds on a plum glass plate with a hairline rule and a saffron tick.
FX.def("pu_lower-third", {
  name: "Lower Third", cat: "text",
  desc: "A broadcast-grade lower third: a plum glass plate wipes in, a hairline rule draws from a saffron tick, his name rises out of the rule in serif and the role types in beneath it in mono, then it all folds away.",
  use: "Introduce the speaker or a guest in the first seconds of an interview, podcast clip or fashion piece.",
  needs: [],
  params: { first: "Noah", last: "Vale", role: "Creative Director  ·  Studio Velvet", index: "N°01" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-tick", 0.12, -20, -0.5], ["pv-pop2", 0.2, -19, -0.2], ["pv-typing", 0.32, -22, -0.1], ["pv-glass", 0.62, -22, 0.1], ["pv-whip", 0.95, -19, 0.3]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:76px;top:1244px;width:760px;height:236px;";
    w.innerHTML = `
      <div class="pl" style="position:absolute;inset:0;border-radius:26px;background:linear-gradient(100deg,rgba(24,17,56,.84) 0%,rgba(30,22,68,.66) 55%,rgba(30,22,68,.38) 100%);
        border:1px solid rgba(245,241,250,.16);backdrop-filter:blur(22px) saturate(1.3);-webkit-backdrop-filter:blur(22px) saturate(1.3);
        box-shadow:0 34px 80px rgba(8,4,28,.5),0 10px 26px rgba(8,4,28,.32),inset 0 1px 0 rgba(255,255,255,.09);overflow:hidden">
        <div class="sh" style="position:absolute;top:-40px;bottom:-40px;width:180px;background:linear-gradient(90deg,transparent,rgba(245,241,250,.09),transparent);transform:skewX(-18deg)"></div>
      </div>
      <div class="ix" style="position:absolute;right:30px;top:26px;font:500 20px var(--mono);letter-spacing:.24em;color:var(--faint)">${P.index}</div>
      <div style="position:absolute;left:44px;top:22px;height:122px;overflow:hidden;width:680px">
        <div class="nm serif" style="font-size:108px;line-height:122px;color:var(--ivory);white-space:nowrap;letter-spacing:-.015em">${P.first} <i style="color:var(--bone)">${P.last}</i></div>
      </div>
      <div class="ru" style="position:absolute;left:44px;top:150px;width:672px;height:2px;background:linear-gradient(90deg,rgba(245,241,250,.75),rgba(245,241,250,.15));transform-origin:0 50%"></div>
      <div class="tk" style="position:absolute;left:44px;top:143px;width:16px;height:16px;border-radius:3px;background:var(--saffron);box-shadow:0 0 22px rgba(255,181,71,.55)"></div>
      <div class="ro" style="position:absolute;left:44px;top:176px;font:500 23px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--lilac);white-space:pre"></div>`;
    const ro = w.querySelector(".ro"), chars = splitChars(ro, P.role.toUpperCase());
    return { w, pl: w.querySelector(".pl"), sh: w.querySelector(".sh"), nm: w.querySelector(".nm"), ru: w.querySelector(".ru"),
      tk: w.querySelector(".tk"), ix: w.querySelector(".ix"), chars };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.22, iCubic);
    // plate wipes in from the left, out to the right
    const pin = oExpo(clamp(lt / 0.34)), pout = ioCubic(clamp((lt - (k.d - 0.2)) / 0.2));
    s.pl.style.clipPath = `inset(0 ${((1 - pin) * 100).toFixed(2)}% 0 ${(pout * 100).toFixed(2)}% round 26px)`;
    s.pl.style.opacity = (1 - pout * 0.3).toFixed(3);
    s.w.style.transform = `translate(${(lt * 7).toFixed(2)}px,${((1 - oQuint(clamp(lt / 0.3))) * 26).toFixed(1)}px)`;
    // saffron tick lands first, the rule draws out of it
    const tk = spring(lt - 0.06, 0.5, 20);
    s.tk.style.transform = `translateX(${(pout * 680).toFixed(1)}px) scale(${(tk * (1 - ex)).toFixed(3)}) rotate(${((1 - tk) * 90).toFixed(1)}deg)`;
    const rin = oExpo(clamp((lt - 0.1) / 0.4));
    s.ru.style.transformOrigin = pout > 0 ? "100% 50%" : "0 50%";
    s.ru.style.transform = `scaleX(${(pout > 0 ? 1 - pout : rin).toFixed(4)})`;
    // name rises out of the rule (masked), drops back on exit
    const nin = oQuint(clamp((lt - 0.14) / 0.42));
    const ny = (1 - nin) * 124 + iCubic(clamp((lt - (k.d - 0.24)) / 0.16)) * 124;
    s.nm.style.transform = `translateY(${ny.toFixed(1)}px)`;
    // role types in character by character with a soft fade
    s.chars.forEach((c, i) => {
      const a = clamp((lt - 0.28 - i * 0.008) / 0.08), b = clamp((lt - (k.d - 0.26) - i * 0.002) / 0.08);
      c.style.opacity = (oCubic(a) * (1 - b)).toFixed(3);
      c.style.transform = `translateY(${((1 - oCubic(a)) * 10).toFixed(1)}px)`;
    });
    s.ix.style.opacity = (0.9 * clamp((lt - 0.4) / 0.2) * (1 - ex)).toFixed(3);
    // glass sheen sweeps once the build settles
    const shp = ioCubic(clamp((lt - 0.5) / 0.45));
    s.sh.style.left = lerp(-260, 860, shp).toFixed(1) + "px";
    s.sh.style.opacity = (Math.sin(Math.PI * shp)).toFixed(3);
  },
});
