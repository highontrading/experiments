// Lookbook Number: an editorial "Look 07" lockup. The numeral rolls up like an odometer behind his shoulder,
// a champagne rule draws, and the outfit credits list slides in down the left column.
FX.def("pk_lookbook-number", {
  name: "Lookbook Number", cat: "text",
  desc: "An editorial lookbook lockup slides in down the left column: a giant claret serif numeral rolls up to 07 behind his shoulder, a champagne rule draws under it and the outfit credits list in mono and serif.",
  use: "Outfit reveals, fit checks and drops: label the look like a printed lookbook page and credit each piece.",
  needs: ["cut"],
  params: { look: "07", season: "SS / 27 · LOOKBOOK", credits: "TEE|Ivory jersey;TROUSER|Wide black wool;CHAIN|Sterling curb;SHADES|Smoke acetate" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17, -0.4], ["pv-tick2", 0.12, -23, -0.4], ["pv-tick2", 0.2, -23, -0.4], ["pv-tick2", 0.28, -23, -0.4], ["pv-thump", 0.4, -16, -0.3],
        ["pv-tick", 0.46, -24, -0.5], ["pv-tick", 0.54, -24, -0.5], ["pv-tick", 0.62, -24, -0.5], ["pv-tick", 0.7, -24, -0.5], ["pv-swipe", 1.06, -21, -0.4]],
  setup(L) {
    const P = this.params;
    // ---- behind him: the giant numeral, masked so digits roll up from a baseline
    const big = el("div", "abs", L.IB);
    big.style.cssText = "left:58px;top:476px;width:520px;height:360px;overflow:hidden;";
    const inner = el("div", "abs", big); inner.style.cssText = "left:0;top:0;width:520px;height:360px;";
    const digit = (x, chars) => { const col = el("div", "abs", inner); col.style.cssText = `left:${x}px;top:0;width:220px;`;
      chars.forEach(c => { const d = el("div", "", col, c);
        d.style.cssText = "height:360px;font:400 420px/360px var(--serif);letter-spacing:-.03em;color:transparent;background:linear-gradient(180deg,#8E2440 0%,#6E1A31 55%,#4E1024 100%);-webkit-background-clip:text;background-clip:text;"; });
      return col; };
    const tens = digit(0, ["0"]);
    const ones = digit(196, ["1", "2", "3", "4", "5", "6", "7"]);
    // ---- front: label, italic "Look", rule, credits
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:74px;top:372px;font:500 21px/1 var(--mono);letter-spacing:.24em;color:var(--wine);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ember);margin-right:12px;vertical-align:2px"></span>${P.season}`;
    const look = el("div", "abs", L.IB);
    look.style.cssText = "left:72px;top:404px;font:italic 400 92px/1 var(--serif);color:var(--ink);letter-spacing:-.01em;";
    look.textContent = "Look";
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:74px;top:858px;width:214px;height:2px;background:linear-gradient(90deg,#B8894A,#E2C18A 60%,rgba(226,193,138,.2));transform-origin:0 50%;";
    const nb = el("div", "abs", L.OV);
    nb.style.cssText = "left:74px;top:880px;font:500 20px/1 var(--mono);letter-spacing:.22em;color:var(--muted);white-space:nowrap;";
    nb.textContent = "CREDITS";
    const rows = P.credits.split(";").map((r, i) => { const [a, b] = r.split("|");
      const d = el("div", "abs", L.OV);
      d.style.cssText = `left:74px;top:${922 + i * 80}px;width:230px;white-space:nowrap;`;
      d.innerHTML = `<div style="font:500 20px/1 var(--mono);letter-spacing:.2em;color:var(--wine)">${String(i + 1).padStart(2, "0")} — ${a}</div>
        <div style="font:400 36px/1.05 var(--serif);color:var(--ink);margin-top:8px;letter-spacing:-.005em">${b}</div>`;
      const hr = el("div", "abs", d); hr.style.cssText = "left:0;top:72px;width:214px;height:1px;background:var(--hair);transform-origin:0 50%";
      return { d, hr }; });
    return { big, inner, tens, ones, lab, look, rule, nb, rows };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, ex = k.out(0.2, iCubic);
    // numeral: rises from the mask, ones digit rolls 1 -> 7 and lands on a soft spring
    const rise = spring(lt - 0.02, 0.78, 16);
    const roll = oExpo(clamp((lt - 0.04) / 0.42));
    const step = roll * 6;                        // 0 -> 6 (index of "7")
    const vel = 6 * (1 - roll);                   // decelerating: motion blur while it spins
    const exY = ex * 380;
    s.inner.style.transform = `translateY(${((1 - rise) * 360 + exY).toFixed(1)}px)`;
    s.ones.style.transform = `translateY(${(-step * 360).toFixed(1)}px)`;
    s.ones.style.filter = vel > 0.25 ? `blur(${Math.min(5, vel * 1.1).toFixed(2)}px)` : "none";
    s.big.style.opacity = (clamp(lt / 0.08) * (1 - clamp((ex - 0.6) / 0.4))).toFixed(3);
    // slight breathing scale during the hold
    const hold = ioSine(clamp(lt / k.d));
    s.big.style.transformOrigin = "0 100%";
    s.big.style.transform = `scale(${(1 + 0.02 * hold).toFixed(4)})`;
    // italic "Look" and label slide in from the left edge
    const a1 = oExpo(clamp((lt - 0.0) / 0.4)), a2 = oExpo(clamp((lt - 0.06) / 0.4));
    fx(s.lab, clamp(lt / 0.14) * (1 - ex), (1 - a1) * 6 + ex * 6, `translateX(${((1 - a1) * -60 - ex * 80).toFixed(1)}px)`);
    fx(s.look, clamp((lt - 0.06) / 0.16) * (1 - ex), (1 - a2) * 8 + ex * 8, `translateX(${((1 - a2) * -90 - ex * 120).toFixed(1)}px)`);
    // champagne rule draws, then the credits list stagger in
    s.rule.style.transform = `scaleX(${(oExpo(clamp((lt - 0.3) / 0.4)) * (1 - ex)).toFixed(4)})`;
    fx(s.nb, clamp((lt - 0.36) / 0.16) * (1 - ex), 0, `translateX(${(-ex * 60).toFixed(1)}px)`);
    s.rows.forEach((r, i) => {
      const a = oExpo(clamp((lt - 0.42 - i * 0.08) / 0.4));
      const e = clamp((ex * 1.25) - (3 - i) * 0.06);
      fx(r.d, clamp((lt - 0.42 - i * 0.08) / 0.12) * (1 - e), (1 - a) * 7 + e * 6, `translateX(${((1 - a) * -70 - e * 90).toFixed(1)}px)`);
      r.hr.style.transform = `scaleX(${oCubic(clamp((lt - 0.5 - i * 0.08) / 0.4)).toFixed(4)})`;
    });
  },
});
