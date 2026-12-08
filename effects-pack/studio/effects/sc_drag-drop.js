// Drag and Drop: a design-app selection box snaps around him and the chair, a cursor grabs them and drags the pair
// across the empty set (a translucent ghost holding their spot, a lifted shadow following), then a copper drop zone
// appears and the pair is dropped back into place with a small settle.
FX.def("sc_drag-drop", {
  name: "Drag and Drop", cat: "ui",
  desc: "A design-app selection box snaps around him and the chair, a cursor grabs the pair and drags them across the empty set while a translucent ghost holds their spot, then a copper drop zone lights up and they are dropped back into place with a soft settle.",
  use: "Editing, design-tool and 'move things around' moments, or a playful way to reposition the speaker before a point.",
  needs: ["cut", "plate"],
  params: { label: "Man + Chair", dx: -240 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, 0.4], ["pv-click", 0.12, -20, 0.2], ["mouse-click", 0.3, -16, 0], ["pv-swipe", 0.34, -18, -0.3], ["pv-tick", 0.72, -21, 0], ["pv-swipe", 0.84, -19, 0.2], ["pv-thump", 1.08, -14, 0], ["pv-click", 1.1, -19, 0]],
  setup(L) {
    const P = this.params;
    const shadow = el("div", "abs", L.IB);
    shadow.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    shadow.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><defs><filter id="scDdB" x="-50%" y="-300%" width="200%" height="700%"><feGaussianBlur stdDeviation="12"/></filter></defs>
      <g class="sg" filter="url(#scDdB)" fill="rgba(38,56,70,.4)"><ellipse cx="630" cy="1580" rx="230" ry="20"/><ellipse cx="290" cy="1612" rx="100" ry="12"/></g></svg>`;
    const zone = el("div", "abs", L.IB);
    zone.style.cssText = "left:118px;top:500px;width:744px;height:1100px;border-radius:26px;border:3px dashed var(--copper);background:rgba(184,112,63,.06);";
    zone.innerHTML = `<div style="position:absolute;left:0;top:-60px;white-space:nowrap" class="pill"><span style="font:600 22px var(--sans);color:var(--ink)">Drop here</span></div>`;
    const ghost = el("div", "person", L.IB);
    const pers = el("div", "person", L.IB);
    const sel = el("div", "abs", L.OV);
    sel.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const hd = (x, y) => `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" rx="3" fill="#F5F7F6" stroke="#121820" stroke-width="2"/>`;
    sel.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><g class="sb">
      <rect x="124" y="506" width="732" height="1080" fill="none" stroke="#F5F7F6" stroke-width="5" opacity=".7"/>
      <rect x="124" y="506" width="732" height="1080" fill="none" stroke="#121820" stroke-width="2"/>
      ${hd(124, 506)}${hd(856, 506)}${hd(124, 1586)}${hd(856, 1586)}${hd(490, 506)}${hd(490, 1586)}${hd(124, 1046)}${hd(856, 1046)}
      <g transform="translate(638 466)"><rect width="218" height="34" rx="8" fill="#121820"/><text x="14" y="23" font-family="Inter, sans-serif" font-weight="600" font-size="20" fill="#F5F7F6">${P.label}</text></g></g></svg>`;
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:60px;height:60px;";
    cur.innerHTML = `<svg width="60" height="60" viewBox="0 0 60 60" style="overflow:visible;filter:drop-shadow(0 6px 8px rgba(18,24,32,.35))">
      <path d="M 6 4 L 6 44 L 16 34 L 24 52 L 31 49 L 23 31 L 37 31 Z" fill="#121820" stroke="#F5F7F6" stroke-width="3.2" stroke-linejoin="round"/></svg>`;
    const tag = el("div", "abs pill", L.OV);
    tag.style.cssText += "left:0;top:0;padding:10px 18px;gap:10px;";
    tag.innerHTML = `<span style="font:500 20px var(--mono);letter-spacing:.08em;color:var(--ink)" class="dv">X −0</span>`;
    return { shadow, sg: shadow.querySelector(".sg"), zone, ghost, pers, sel, sb: sel.querySelector(".sb"), cur, tag, dv: tag.querySelector(".dv") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const GRAB = 0.3, DROP = 1.1;
    // drag offset: out, hover, back, drop settle
    const out = ioCubic(clamp((lt - 0.34) / 0.36)), back = ioCubic(clamp((lt - 0.84) / 0.26));
    const dx = P.dx * out * (1 - back);
    const lift = clamp((lt - GRAB) / 0.08) * (1 - clamp((lt - DROP) / 0.06));
    const settle = lt > DROP ? Math.sin((lt - DROP) * 34) * Math.exp(-(lt - DROP) * 14) * 6 : 0;
    const dy = -14 * lift + settle;
    const dragging = lt >= GRAB && lt < DROP + 0.14;
    const rel = clamp((lt - (DROP + 0.06)) / 0.12);                   // video returns after the drop
    if (dragging || (lt > GRAB && rel < 1)) {
      L.plate(true); L.video({ opacity: rel });
      vis(s.pers, true); vis(s.ghost, true); vis(s.shadow, true);
      L.person(s.pers); L.person(s.ghost);
      s.pers.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${(1 + 0.012 * lift).toFixed(4)})`;
      s.pers.style.transformOrigin = "490px 1580px";
      s.pers.style.filter = `drop-shadow(0 ${(18 * lift).toFixed(1)}px ${(30 * lift).toFixed(1)}px rgba(38,56,70,${(0.25 * lift).toFixed(3)}))`;
      s.ghost.style.opacity = (0.26 * clamp(Math.abs(dx) / 60) * (1 - rel)).toFixed(3);
      s.ghost.style.filter = "grayscale(1) brightness(1.2)";
      s.sg.setAttribute("transform", `translate(${dx.toFixed(1)} 0)`);
      s.sg.setAttribute("opacity", (1 - 0.45 * lift).toFixed(3));
    } else { vis(s.pers, false); vis(s.ghost, false); vis(s.shadow, false); }
    // drop zone (copper) appears on the way back
    const za = oQuint(clamp((lt - 0.72) / 0.18)) * (1 - clamp((lt - DROP) / 0.12));
    vis(s.zone, za > 0.01); s.zone.style.opacity = za.toFixed(3); s.zone.style.transform = `scale(${(1.03 - 0.03 * za).toFixed(4)})`;
    // selection box follows the pair
    const sa = oExpo(clamp((lt - 0.08) / 0.2)) * (1 - iCubic(clamp((lt - (d - 0.2)) / 0.16)));
    s.sel.style.opacity = sa.toFixed(3);
    s.sb.setAttribute("transform", `translate(${dx.toFixed(1)} ${dy.toFixed(1)}) translate(490 1046) scale(${(1.04 - 0.04 * oBack(clamp((lt - 0.08) / 0.24), 2)).toFixed(4)}) translate(-490 -1046)`);
    // cursor: flies in, presses, carries, releases, leaves
    const gx = 690, gy = 860;
    const cin = oQuint(clamp(lt / 0.26)), cout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const cx = lerp(1000, gx, cin) + dx + cout * 240, cy = lerp(1300, gy, cin) + dy + cout * 160;
    const press = (lt > GRAB - 0.02 && lt < DROP + 0.02) ? 0.88 : 1;
    s.cur.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${press})`;
    s.cur.style.opacity = (clamp(lt / 0.06) * (1 - cout)).toFixed(3);
    // live offset readout next to the cursor while dragging
    const ta = clamp((lt - GRAB) / 0.1) * (1 - clamp((lt - DROP) / 0.1));
    fx(s.tag, ta, 0, `translate(${(cx + 44).toFixed(1)}px,${(cy + 48).toFixed(1)}px)`);
    txt(s.dv, `X ${dx < -0.5 ? "−" : ""}${Math.abs(Math.round(dx))} PX`);
  },
});
