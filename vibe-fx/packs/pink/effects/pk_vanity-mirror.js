// Vanity Mirror: a claret-lacquer Hollywood dressing-room mirror closes around him; the warm globe bulbs light up one
// by one up both sides and across the top, the glass warms, then the lights cut and the mirror lifts away.
FX.def("pk_vanity-mirror", {
  name: "Vanity Mirror", cat: "frame",
  desc: "A claret-lacquer Hollywood dressing-room mirror frames him while the set outside dims; warm globe bulbs light up one by one up both sides and across the top, the glass warms and glints, then the lights cut and the mirror lifts away.",
  use: "Getting-ready, glam, backstage and 'mirror check' beats: the moment before the outfit goes out.",
  needs: [],
  params: { plaque: "DRESSING ROOM · Nº 2" },
  pre: 0.04, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-glass", 0.16, -20], ["pv-tick", 0.24, -22, -0.4], ["pv-tick2", 0.32, -22, 0.4], ["pv-tick", 0.4, -22, -0.3], ["pv-tick2", 0.48, -22, 0.3], ["pv-tick", 0.56, -22, -0.1], ["pv-tick2", 0.64, -22, 0.1], ["pv-glow", 0.66, -18], ["click", 1.02, -16]],
  geo: { x0: 196, x1: 884, y0: 296, y1: 1540, b: 58, ri: 30 },
  setup(L) {
    const G = this.geo, X0 = G.x0 - G.b, X1 = G.x1 + G.b, Y0 = G.y0 - G.b, Y1 = G.y1 + G.b;
    // mirror window: the live frame, clipped (behind nothing: it IS the shot)
    const win = el("div", "abs", L.IB); win.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const shot = el("div", "abs", win); shot.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const warm = el("div", "abs", win);
    warm.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(70% 60% at 50% 38%, rgba(255,214,170,.32), rgba(255,190,150,.08) 70%, rgba(255,190,150,0));mix-blend-mode:screen;";
    const sheen = el("div", "abs", win);
    sheen.style.cssText = "left:-400px;top:0;width:520px;height:1920px;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,250,244,.2) 45%,rgba(255,250,244,.06) 60%,rgba(255,255,255,0));transform-origin:50% 50%;mix-blend-mode:screen;";
    // frame (in front)
    const fr = el("div", "abs", L.IF); fr.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 920px;";
    const rr = (x0, y0, x1, y1, r) => `M${x0 + r} ${y0}H${x1 - r}A${r} ${r} 0 0 1 ${x1} ${y0 + r}V${y1 - r}A${r} ${r} 0 0 1 ${x1 - r} ${y1}H${x0 + r}A${r} ${r} 0 0 1 ${x0} ${y1 - r}V${y0 + r}A${r} ${r} 0 0 1 ${x0 + r} ${y0}Z`;
    fr.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <linearGradient id="vm-lq" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9A2C4B"/><stop offset=".35" stop-color="#6E1A31"/><stop offset=".7" stop-color="#5A1328"/><stop offset="1" stop-color="#7A1F38"/></linearGradient>
        <linearGradient id="vm-hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF7F0" stop-opacity=".35"/><stop offset=".08" stop-color="#FFF7F0" stop-opacity="0"/></linearGradient>
        <filter id="vm-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="30" stdDeviation="30" flood-color="#6E1A31" flood-opacity=".35"/></filter>
      </defs>
      <path d="${rr(X0, Y0, X1, Y1, 56)} ${rr(G.x0, G.y0, G.x1, G.y1, G.ri)}" fill="url(#vm-lq)" fill-rule="evenodd" filter="url(#vm-sh)"/>
      <path d="${rr(X0, Y0, X1, Y1, 56)} ${rr(G.x0, G.y0, G.x1, G.y1, G.ri)}" fill="url(#vm-hi)" fill-rule="evenodd"/>
      <path d="${rr(X0 + 6, Y0 + 6, X1 - 6, Y1 - 6, 50)}" fill="none" stroke="#E2C18A" stroke-opacity=".55" stroke-width="1.5"/>
      <path d="${rr(G.x0 - 7, G.y0 - 7, G.x1 + 7, G.y1 + 7, G.ri + 7)}" fill="none" stroke="#E2C18A" stroke-width="3"/>
      <path d="${rr(G.x0, G.y0, G.x1, G.y1, G.ri)}" fill="none" stroke="#2A0B14" stroke-opacity=".35" stroke-width="2"/>
    </svg>`;
    // plaque on the bottom rail
    const plq = el("div", "abs", fr);
    plq.style.cssText = `left:340px;width:400px;top:${G.y1 + 10}px;height:38px;border-radius:6px;display:flex;align-items:center;justify-content:center;gap:12px;
      background:linear-gradient(180deg,#F1D9A6,#C99A5A 55%,#A87A3E);box-shadow:0 3px 8px rgba(42,11,20,.35), inset 0 1px 0 rgba(255,255,255,.5);font:700 20px var(--mono);letter-spacing:.2em;color:#4A0E20;`;
    plq.innerHTML = `<span class="lamp" style="width:12px;height:12px;border-radius:50%;background:#7A2A20"></span>${this.params.plaque}`;
    // bulbs: up both sides, then across the top from the corners inward
    const bulbs = [];
    const mk = (x, y, step) => {
      const b = el("div", "abs", fr);
      b.style.cssText = `left:${x - 70}px;top:${y - 70}px;width:140px;height:140px;`;
      b.innerHTML = `<div class="gl" style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,rgba(255,236,200,.95) 0%,rgba(255,214,160,.5) 24%,rgba(255,190,140,.12) 44%,rgba(255,190,150,0) 62%);opacity:0"></div>
        <div style="position:absolute;left:46px;top:46px;width:48px;height:48px;border-radius:50%;background:radial-gradient(circle at 50% 50%,#E9C892 0 58%,#8A6230 60% 64%,#5A1328 66%)"></div>
        <div class="gb" style="position:absolute;left:51px;top:51px;width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 38% 34%,#F4E6DE 0%,#CDB3AA 50%,#9E7F7A 100%);box-shadow:inset 0 -3px 6px rgba(110,26,49,.3)"></div>
        <div class="on" style="position:absolute;left:51px;top:51px;width:38px;height:38px;border-radius:50%;background:radial-gradient(circle at 42% 38%,#FFFFFF 0%,#FFF6E2 45%,#FFD9A0 100%);opacity:0"></div>`;
      bulbs.push({ b, gl: b.querySelector(".gl"), on: b.querySelector(".on"), step });
    };
    const lx = G.x0 - G.b / 2, rx = G.x1 + G.b / 2, ty = G.y0 - G.b / 2;
    const NS = 8;
    for (let i = 0; i < NS; i++) { const y = G.y1 - 40 - i * ((G.y1 - G.y0 - 40) / (NS - 1)) + 10; mk(lx, y, i); mk(rx, y, i); }
    const tops = [1, 2, 3, 4, 5].map(j => lx + (rx - lx) * j / 6);
    tops.forEach((x) => mk(x, ty, NS + Math.min(Math.abs(x - lx), Math.abs(rx - x)) / 124 - 0.6));
    return { win, shot, warm, sheen, fr, bulbs, lamp: plq.querySelector(".lamp") };
  },
  frame(k, L, s) {
    const G = this.geo, lt = k.lt;
    L.hud("min");
    const ent = oExpo(clamp(lt / 0.32)), ex = k.out(0.2, iCubic);
    const close = ent * (1 - ex);   // 0 = full frame, 1 = mirror window
    // outside the mirror: the empty set, softly dimmed; inside: the live shot, warmed
    L.video({ hide: true });
    L.plate(true, `brightness(${(1 - 0.08 * close).toFixed(3)}) saturate(${(1 + 0.05 * close).toFixed(3)}) blur(${(2 * close).toFixed(2)}px)`);
    L.frameEl(s.shot);
    const t = G.y0 * close, b = (1920 - G.y1) * close, l = G.x0 * close, r = (1080 - G.x1) * close;
    s.win.style.clipPath = `inset(${t.toFixed(1)}px ${r.toFixed(1)}px ${b.toFixed(1)}px ${l.toFixed(1)}px round ${(G.ri * close).toFixed(1)}px)`;
    // frame lands: scale 1.08 -> 1, lifts off on exit
    const fsp = spring(lt, 0.78, 14);
    s.fr.style.transform = `translateY(${(-ex * 120).toFixed(1)}px) scale(${(1.08 - 0.08 * fsp + ex * 0.06).toFixed(4)})`;
    s.fr.style.opacity = (clamp(lt / 0.1) * (1 - clamp((ex - 0.3) / 0.7))).toFixed(3);
    s.fr.style.filter = ex > 0.02 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    // bulbs light in sequence (step every 45 ms), lights cut together before the exit
    const cut = clamp((lt - (k.d - 0.22)) / 0.05);
    let lit = 0;
    s.bulbs.forEach((o) => {
      const a = lt - (0.22 + o.step * 0.045);
      const on = a > 0 ? clamp(a / 0.05) : 0;
      const flick = a > 0 && a < 0.12 ? 1 + 0.35 * Math.sin(a / 0.12 * Math.PI) : 1;
      const v = on * (1 - cut);
      o.on.style.opacity = v.toFixed(3);
      o.gl.style.opacity = (v * flick * 0.95).toFixed(3);
      lit += v;
    });
    const wl = lit / s.bulbs.length;
    s.warm.style.opacity = (wl * 0.9).toFixed(3);
    s.shot.style.filter = `brightness(${(1 + 0.05 * wl).toFixed(3)}) saturate(${(1 + 0.04 * wl).toFixed(3)})`;
    s.lamp.style.background = wl > 0.98 ? "#FF5A1F" : "#7A2A20";
    s.lamp.style.boxShadow = wl > 0.98 ? "0 0 10px rgba(255,90,31,.7)" : "none";
    // glass glint sweeps once during the hold
    const gp = ioCubic(clamp((lt - 0.55) / 0.5));
    s.sheen.style.transform = `translateX(${(gp * 1500).toFixed(1)}px) rotate(14deg)`;
    s.sheen.style.opacity = (Math.sin(gp * Math.PI) * close).toFixed(3);
  },
});
