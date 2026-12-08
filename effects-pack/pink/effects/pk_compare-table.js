// Compare Table: a wine glass comparison card rises over his torso; rows rule in, the "Them" column collects hairline
// crosses while a lifted cream "Us" column draws wine ticks, the last one in ember.
FX.def("pk_compare-table", {
  name: "Compare Table", cat: "data",
  desc: "A wine glass comparison card rises over the torso: hairline rows rule in, the 'Them' column collects fine crosses while a lifted cream 'Us' column draws wine ticks one by one, the last landing in ember.",
  use: "Before/after, them vs us, old way vs new way: any quick side-by-side where your side should obviously win.",
  needs: [],
  params: { them: "Templates", us: "Vibe FX", rows: ["Custom motion", "On-palette colour", "Frame-exact timing", "Looks expensive"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-glass", 0.1, -22], ["pv-tick", 0.32, -23, -0.2], ["pv-tick2", 0.36, -22, 0.25], ["pv-tick", 0.44, -23, -0.2],
    ["pv-tick2", 0.48, -22, 0.25], ["pv-tick", 0.56, -23, -0.2], ["pv-tick2", 0.6, -22, 0.25], ["pv-tick", 0.68, -23, -0.2], ["pv-pop2", 0.74, -16, 0.25], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const CX = 124, CW = 832, CY = 912, RH = 100, HH = 104;
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${CX}px;top:${CY}px;width:${CW}px;height:${HH + RH * 4 + 34}px;transform-origin:50% 100%;`;
    const card = el("div", "abs glass-wine", root);
    card.style.cssText += ";inset:0;border-radius:34px;background:linear-gradient(170deg,rgba(122,31,56,.9),rgba(74,14,32,.9));";
    const UX = 586, UW = 210, TX = 390, TW = 170;   // column geometry inside the card
    const col = el("div", "abs", root);
    col.style.cssText = `left:${UX}px;top:-26px;width:${UW}px;bottom:-26px;border-radius:28px;background:linear-gradient(180deg,#FFFBF7,#F8EAE2);box-shadow:0 30px 60px rgba(60,10,24,.38), 0 8px 18px rgba(60,10,24,.22), inset 0 1px 0 #fff;transform-origin:50% 50%;`;
    const glint = el("div", "abs", col);
    glint.style.cssText = "inset:0;border-radius:28px;overflow:hidden;";
    glint.innerHTML = `<div class="gs" style="position:absolute;top:-20%;left:-60%;width:40%;height:140%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.9),transparent);transform:rotate(12deg)"></div>`;
    // headers
    const hd = el("div", "abs", root);
    hd.style.cssText = `left:0;top:0;width:${CW}px;height:${HH}px;`;
    hd.innerHTML = `<div style="position:absolute;left:44px;top:42px;font:500 21px var(--mono);letter-spacing:.24em;color:rgba(255,247,240,.6)">THE CHECK</div>
      <div style="position:absolute;left:${TX}px;width:${TW}px;top:42px;text-align:center;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(255,247,240,.6);text-transform:uppercase">${P.them}</div>
      <div style="position:absolute;left:${UX}px;width:${UW}px;top:20px;text-align:center;font:italic 400 52px/1 var(--serif);color:var(--wine);white-space:nowrap">${P.us}</div>`;
    const rows = P.rows.map((t, i) => {
      const y = HH + i * RH;
      const line = el("div", "abs", root);
      line.style.cssText = `left:36px;width:${CW - 72}px;top:${y}px;height:1px;background:rgba(255,247,240,.2);transform-origin:0 50%;`;
      const lab = el("div", "abs", root);
      lab.style.cssText = `left:44px;top:${y + 26}px;font:600 34px/48px var(--sans);color:#FFF7F0;letter-spacing:-.01em;white-space:nowrap;`;
      lab.textContent = t;
      const last = i === P.rows.length - 1;
      const x = el("div", "abs", root);
      x.style.cssText = `left:${TX + TW / 2 - 22}px;top:${y + 28}px;width:44px;height:44px;`;
      x.innerHTML = `<svg width="44" height="44" viewBox="0 0 44 44"><path d="M12 12 L32 32 M32 12 L12 32" fill="none" stroke="rgba(255,247,240,.55)" stroke-width="3" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></svg>`;
      const v = el("div", "abs", root);
      v.style.cssText = `left:${UX + UW / 2 - 30}px;top:${y + 20}px;width:60px;height:60px;transform-origin:50% 50%;`;
      v.innerHTML = `<svg width="60" height="60" viewBox="0 0 60 60">${last ? `<circle cx="30" cy="30" r="27" fill="#FF5A1F"/>` : `<circle cx="30" cy="30" r="27" fill="none" stroke="rgba(110,26,49,.22)" stroke-width="2"/>`}
        <path d="M18 31 L26 39 L43 21" fill="none" stroke="${last ? "#FFF7F0" : "#6E1A31"}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1"/></svg>`;
      return { line, lab, x, xp: x.querySelector("path"), v, vp: v.querySelector("path"), vc: v.querySelector("circle"), last };
    });
    return { root, col, gs: glint.querySelector(".gs"), hd, rows };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ein = spring(lt, 0.78, 14), ex = k.out(0.2, iCubic);
    fx(s.root, clamp(lt / 0.08) * (1 - ex), (1 - clamp(ein * 1.3)) * 8 + ex * 8,
      `translateY(${((1 - ein) * 120 + ex * 140).toFixed(1)}px) scale(${(0.96 + 0.04 * ein - ex * 0.04).toFixed(4)})`);
    // lifted column rises a beat later
    const cp = spring(lt - 0.08, 0.6, 15);
    s.col.style.transform = `translateY(${((1 - cp) * 60).toFixed(1)}px)`;
    s.col.style.opacity = clamp((lt - 0.08) / 0.08).toFixed(3);
    s.hd.style.opacity = clamp((lt - 0.1) / 0.15).toFixed(3);
    s.rows.forEach((r, i) => {
      const a = clamp((lt - 0.1 - i * 0.05) / 0.3);
      r.line.style.transform = `scaleX(${oExpo(a).toFixed(4)})`;
      fx(r.lab, oCubic(a), (1 - oCubic(a)) * 4, `translateX(${((1 - oExpo(a)) * -24).toFixed(1)}px)`);
      const tx = clamp((lt - 0.3 - i * 0.12) / 0.12), tv = clamp((lt - 0.34 - i * 0.12) / 0.14);
      r.xp.setAttribute("stroke-dashoffset", (1 - oCubic(tx)).toFixed(4));
      r.x.style.opacity = tx > 0 ? 1 : 0;
      r.vp.setAttribute("stroke-dashoffset", (1 - oCubic(tv)).toFixed(4));
      const pop = spring(lt - 0.34 - i * 0.12, r.last ? 0.4 : 0.6, 20);
      r.v.style.transform = `scale(${(r.last ? 0.4 + 0.6 * pop : 0.7 + 0.3 * pop).toFixed(4)})`;
      r.v.style.opacity = tv > 0 ? 1 : 0;
    });
    // champagne sheen sweeps the winning column after the last tick
    const gp = ioSine(clamp((lt - 0.76) / 0.34));
    s.gs.style.transform = `translateX(${(gp * 600).toFixed(1)}px) rotate(12deg)`;
    s.gs.style.opacity = (gp > 0 && gp < 1 ? 0.7 : 0).toString();
  },
});
