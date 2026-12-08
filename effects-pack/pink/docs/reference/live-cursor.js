// Live Cursor: a named AI cursor flies in, lassos the speaker with a live-measured selection box, then drags the frame.
FX.def("live-cursor", {
  name: "Live Cursor", cat: "ui",
  desc: "A labelled AI cursor glides in, draws a measured selection box around the speaker and drags the shot into a punch-in.",
  use: "Openers and 'watch this' moments, or anywhere you want the edit to feel operated live by an AI.",
  needs: ["head"],
  pre: 0.0, post: 0.06,
  sfx: [["pv-swipe", 0.02, -16, 0.3], ["mouse-click", 0.3, -12, 0.1], ["pv-tick2", 0.46, -20], ["pv-whip", 0.62, -17, -0.1], ["mouse-click", 0.6, -14]],
  setup(L) {
    const box = el("div", "abs", L.OV);
    box.style.cssText = "border:2px solid var(--ivory);border-radius:4px;box-shadow:0 0 0 1px rgba(0,0,0,.25), 0 0 40px rgba(242,237,227,.08);";
    const fill = el("div", "abs", box); fill.style.cssText = "inset:0;background:rgba(242,237,227,.06);";
    const handles = [0, 1, 2, 3, 4, 5, 6, 7].map(() => { const h = el("div", "abs", box);
      h.style.cssText = "width:16px;height:16px;background:var(--ink);border:2px solid var(--ivory);border-radius:3px;margin:-8px 0 0 -8px;"; return h; });
    const tag = el("div", "abs", box);
    tag.style.cssText = "left:0;top:-58px;font:500 22px var(--mono);letter-spacing:.06em;color:var(--ink);background:var(--ivory);padding:7px 12px;border-radius:6px;white-space:nowrap;";
    const cur = el("div", "abs", L.OV);
    cur.innerHTML = `<svg width="54" height="62" viewBox="0 0 27 31" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))">
      <path d="M2 2 L2 24 L8 18.5 L12.2 28 L16.2 26.3 L12.1 17 L20 17 Z" fill="#0A0A0B" stroke="#F2EDE3" stroke-width="1.6" stroke-linejoin="round"/></svg>
      <div style="position:absolute;left:40px;top:44px;display:flex;align-items:center;gap:10px;padding:9px 16px 9px 12px;border-radius:999px;background:var(--ember);color:#fff;font:600 24px var(--sans);letter-spacing:.01em;white-space:nowrap;box-shadow:0 10px 30px rgba(255,90,31,.35)">
      <span style="width:10px;height:10px;border-radius:50%;background:#fff"></span>Claude</div>`;
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;border:2px solid var(--ember);";
    return { box, handles, tag, cur, ring };
  },
  frame(k, L, s) {
    L.hud("min");   // the selection box uses the title area
    const [hx, ht, hw] = k.head;
    // target box: head + shoulders
    const bx0 = hx - hw * 2.4, by0 = ht - 40, bx1 = hx + hw * 2.4, by1 = ht + hw * 4.9;
    const start = [980, 1500], corner = [bx0, by0];
    const a = k.inn(0.3, oExpo);                    // fly to first corner
    const drag = ioCubic(clamp((k.lt - 0.32) / 0.26)); // drag out the box
    const mv = ioCubic(clamp((k.lt - 0.62) / 0.32));  // drag the frame (punch-in)
    const ex = k.out(0.16, iCubic);
    // cursor path: slight arc
    let cx = lerp(start[0], corner[0], a) + Math.sin(a * Math.PI) * -60, cy = lerp(start[1], corner[1], a) - Math.sin(a * Math.PI) * 90;
    if (k.lt > 0.32) { cx = lerp(bx0, bx1, drag); cy = lerp(by0, by1, drag); }
    if (k.lt > 0.62) { cx = bx1 + mv * 40; cy = by1 + mv * 70; }
    cx += ex * 260; cy += ex * 220;
    s.cur.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${(1 - 0.08 * Math.sin(clamp((k.lt - 0.3) / 0.08) * Math.PI)).toFixed(3)})`;
    s.cur.style.opacity = (Math.min(k.inn(0.08), 1 - ex)).toFixed(3);
    // click ring at press
    const rp = clamp((k.lt - 0.3) / 0.28);
    vis(s.ring, rp > 0 && rp < 1);
    s.ring.style.transform = `translate(${bx0}px,${by0}px) scale(${(0.3 + oExpo(rp) * 1.1).toFixed(3)})`; s.ring.style.opacity = (1 - rp).toFixed(3);
    // box
    const on = k.lt > 0.32;
    vis(s.box, on);
    if (on) {
      const w = (bx1 - bx0) * drag, h = (by1 - by0) * drag;
      const z = 1 + 0.13 * mv * (1 - ex);                 // the box punches in with the camera
      const ox = hx, oy = (ht + by1) / 2;
      const X = ox + (bx0 - ox) * z, Y = oy + (by0 - oy) * z;
      s.box.style.left = X.toFixed(1) + "px"; s.box.style.top = Y.toFixed(1) + "px";
      s.box.style.width = Math.max(2, w * z).toFixed(1) + "px"; s.box.style.height = Math.max(2, h * z).toFixed(1) + "px";
      s.box.style.opacity = (1 - k.out(0.2, iQuad)).toFixed(3);
      const W2 = w * z, H2 = h * z;
      [[0, 0], [.5, 0], [1, 0], [1, .5], [1, 1], [.5, 1], [0, 1], [0, .5]].forEach(([u, v], i) => {
        s.handles[i].style.left = (u * W2).toFixed(1) + "px"; s.handles[i].style.top = (v * H2).toFixed(1) + "px";
        s.handles[i].style.borderColor = mv > 0 ? "var(--ember)" : "var(--ivory)"; });
      txt(s.tag, mv > 0.02 ? `ZOOM ${Math.round(100 + 13 * mv)}%` : `${Math.round(w * 2)} × ${Math.round(h * 2)}`);
      L.cam({ s: 1 + 0.13 * mv * (1 - ex), ox, oy });
    }
  },
});
