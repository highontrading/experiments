// Thirds Snap: a hairline rule-of-thirds grid draws over the frame, the camera drifts off-grid, then snaps (spring) so his
// eyes land exactly on the upper third line / right intersection, a copper ring confirms the lock, then everything releases.
FX.def("sc_thirds-snap", {
  name: "Thirds Snap", cat: "camera",
  desc: "A hairline rule-of-thirds grid draws across the frame, the shot drifts off-balance, then snaps with a spring so his eyes sit exactly on the upper third line while a copper ring locks onto the intersection.",
  use: "Intros, framing tips, photography and filmmaking content, or any beat that should feel deliberately composed.",
  needs: ["head"],
  params: { label: "Eyes on the upper third" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-tick", 0.0, -21, -0.2], ["pv-whoosh", 0.06, -21, -0.3], ["pv-thump", 0.3, -13, 0.2], ["pv-click", 0.32, -17, 0.25], ["pv-chime", 0.42, -22, 0.25], ["pv-reverse", 0.92, -21, 0]],
  setup(L) {
    const P = this.params;
    const g = el("div", "abs", L.OV);
    g.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const mk = (v, pos) => {
      const ln = el("div", "abs", g);
      ln.style.cssText = v
        ? `left:${pos - 1}px;top:0;width:2px;height:1920px;background:rgba(250,252,252,.92);box-shadow:1px 0 0 rgba(18,24,32,.22),-1px 0 0 rgba(18,24,32,.12),0 0 8px rgba(18,24,32,.16);transform-origin:50% 0;`
        : `left:0;top:${pos - 1}px;width:1080px;height:2px;background:rgba(250,252,252,.92);box-shadow:0 1px 0 rgba(18,24,32,.22),0 -1px 0 rgba(18,24,32,.12),0 0 8px rgba(18,24,32,.16);transform-origin:0 50%;`;
      return ln;
    };
    const lines = [mk(true, 360), mk(true, 720), mk(false, 640), mk(false, 1280)];
    // intersection crosses
    const X = [[360, 640], [720, 640], [360, 1280], [720, 1280]].map(([x, y]) => {
      const c = el("div", "abs", g);
      c.style.cssText = `left:${x - 14}px;top:${y - 14}px;width:28px;height:28px;`;
      c.innerHTML = `<div style="position:absolute;left:13px;top:0;width:2px;height:28px;background:var(--ink);opacity:.7"></div>
        <div style="position:absolute;left:0;top:13px;width:28px;height:2px;background:var(--ink);opacity:.7"></div>`;
      return c;
    });
    // copper lock ring on the eye intersection
    const ring = el("div", "abs", g);
    ring.style.cssText = "left:672px;top:592px;width:96px;height:96px;border-radius:50%;border:3px solid var(--copper);box-shadow:0 0 0 1px rgba(255,255,255,.55),0 6px 18px rgba(38,56,70,.25);";
    const ping = el("div", "abs", g);
    ping.style.cssText = "left:672px;top:592px;width:96px;height:96px;border-radius:50%;border:2px solid rgba(250,252,252,.9);";
    // label chip (left of the face, in the free backdrop)
    const chip = el("div", "abs", g);
    chip.style.cssText = "left:150px;top:540px;height:62px;display:flex;align-items:center;gap:14px;padding:0 26px;border-radius:999px;background:rgba(247,249,250,.82);border:1px solid rgba(255,255,255,.9);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:0 14px 34px rgba(38,56,70,.22);font:500 21px var(--mono);letter-spacing:.16em;text-transform:uppercase;color:var(--ink);white-space:nowrap;transform-origin:100% 50%;";
    chip.innerHTML = `<span style="font-weight:700">1/3</span><span style="width:1px;height:24px;background:var(--hair)"></span><span>${P.label}</span>`;
    // frame-corner readout
    const rd = el("div", "abs", g);
    rd.style.cssText = "left:146px;width:200px;text-align:right;top:658px;font:500 21px var(--mono);letter-spacing:.18em;color:var(--ink);opacity:.8;white-space:nowrap;";
    rd.textContent = "GRID 3×3";
    return { g, lines, X, ring, ping, chip, rd };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const rel = ioCubic(clamp((lt - (d - 0.3)) / 0.3));      // release
    const gOut = clamp((lt - (d - 0.16)) / 0.16);
    // grid draws in, staggered
    s.lines.forEach((ln, i) => {
      const p = oExpo(clamp((lt - i * 0.04) / 0.3));
      ln.style.transform = i < 2 ? `scaleY(${p.toFixed(4)})` : `scaleX(${p.toFixed(4)})`;
      ln.style.opacity = ((i === 2 ? 1 : 0.9) * (1 - iCubic(gOut))).toFixed(3);
    });
    s.X.forEach((c, i) => {
      const p = spring(lt - 0.12 - i * 0.03, 0.6, 22);
      fx(c, clamp(p) * (1 - iCubic(gOut)) * (i === 1 ? 0 : 1), 0, `scale(${p.toFixed(3)}) rotate(${((1 - p) * 90).toFixed(1)}deg)`);
    });
    // eye position at rest (world)
    const [hx, ht, , chin] = k.head, ex = hx, ey = ht + (chin - ht) * 0.47;
    // phase 1: drift off-grid (eyes low-left); phase 2: snap so eyes land on (720, 640)
    const dr = ioCubic(clamp(lt / 0.26));
    const sn = spring(lt - 0.28, 0.55, 20);
    const offX = 560 - ex, offY = 760 - ey, onX = 720 - ex, onY = 640 - ey;
    let cx = lerp(0, offX, dr), cy = lerp(0, offY, dr), cs = lerp(1, 1.2, dr);
    if (lt > 0.28) { cx = lerp(offX, onX, sn); cy = lerp(offY, onY, sn); cs = lerp(1.2, 1.32, sn); }
    cx *= 1 - rel; cy *= 1 - rel; cs = lerp(cs, 1, rel);
    // never reveal the frame edge
    cx = clamp(cx, 1080 - ((1080 - ex) * cs + ex), -((0 - ex) * cs + ex));
    cy = clamp(cy, 1920 - ((1920 - ey) * cs + ey), -((0 - ey) * cs + ey));
    // a whisper of motion blur on the snap
    const mb = lt > 0.28 ? Math.max(0, 1 - (lt - 0.28) / 0.1) * 2.2 : 0;
    L.cam({ s: cs, ox: ex, oy: ey, x: cx, y: cy, blur: mb });
    // lock ring
    const rp = spring(lt - 0.32, 0.5, 18);
    fx(s.ring, clamp(rp * 2) * (1 - iCubic(gOut)), 0, `scale(${(0.4 + rp * 0.6 + rel * 0.2).toFixed(3)})`);
    const pp = clamp((lt - 0.34) / 0.45);
    fx(s.ping, (1 - pp) * 0.9 * (pp > 0 ? 1 : 0), 0, `scale(${(1 + oCubic(pp) * 1.4).toFixed(3)})`);
    // chip
    const cp = spring(lt - 0.38, 0.72, 16);
    const co = clamp(cp * 1.6) * (1 - iCubic(clamp((lt - (d - 0.2)) / 0.14)));
    fx(s.chip, co, 0, `translateX(${((1 - cp) * 40).toFixed(1)}px) scale(${(0.92 + 0.08 * cp).toFixed(3)})`);
    fx(s.rd, 0.8 * oCubic(clamp((lt - 0.12) / 0.2)) * (1 - gOut), 0);
  },
});
