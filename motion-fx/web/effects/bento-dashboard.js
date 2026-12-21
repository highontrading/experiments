// Bento Dashboard: a full-frame interlude. Six glass widgets pop into a bento grid one after another, each running
// its own live motion (a revenue counter with a sparkline, a progress ring, growing bars, toggles switching on, a
// live activity feed, a status pulse), then the grid closes through a circular iris back onto the footage.
FX.def("bento-dashboard", {
  name: "Bento Dashboard", cat: "transition",
  desc: "A full-frame interlude: six frosted widgets pop into a bento grid one after another, each running its own live motion (a revenue counter drawing a sparkline, a progress ring, bars growing, toggles switching on, a live activity feed, a pulsing status), then the grid closes through a circular iris back onto the shot.",
  use: "Showing a whole system at once ('everything running while you sleep'): the dense, impressive product beat.",
  needs: [],
  params: { bg: "07090F", accent: "7FA8FF", title: "Running while you sleep", revenue: 48210, ring: 0.76, ringLabel: "Automated",
            toggles: ["Follow-ups", "Invoices", "Reports"], feed: ["New lead · Maya L.", "Invoice #318 paid", "Call booked · Fri"] },
  pre: 0.02, post: 0.06, dur: 3.6,
  sfx: [["mfxu-glass", 0.05, -18, 0], ["mfxu-tap", 0.18, -19, -0.3], ["mfxu-tap", 0.3, -19, 0.3], ["mfxu-tap", 0.42, -19, -0.3], ["mfxu-tap", 0.54, -19, 0.3],
        ["mfxu-tap", 0.66, -19, -0.2], ["mfxu-count", 0.5, -21, 0], ["mfxu-toggle", 1.1, -18, 0.3], ["mfxu-toggle", 1.35, -18, 0.3], ["mfxu-toggle", 1.6, -18, 0.3],
        ["mfxu-notify", 1.25, -20, -0.3], ["mfxu-settle", 1.5, -17, 0], ["mfxu-chime-4", 1.55, -21, 0], ["mfxu-tap", 3.3, -20, 0]],
  setup(L) {
    const p = this.params, A = "#" + p.accent, ink = "#F4F5F7", NS = "http://www.w3.org/2000/svg";
    const root = el("div", "abs", L.TOP); root.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:radial-gradient(80% 60% at 50% 40%, ${lighten("#" + p.bg, .08)}, #${p.bg})`;
    const title = el("div", "abs", root, p.title); title.style.cssText = `left:80px;top:250px;white-space:pre;font-family:var(--serif);font-style:italic;font-size:86px;color:${ink}`;
    const kick = el("div", "abs", root, "LIVE · ALL SYSTEMS"); kick.style.cssText = `left:84px;top:196px;font-family:var(--mono);font-size:34px;letter-spacing:.1em;color:${ink};opacity:.6`;
    // grid: [x, y, w, h]
    const G = [[80, 420, 920, 330], [80, 780, 445, 445], [555, 780, 445, 445], [80, 1255, 445, 380], [555, 1255, 445, 380], [80, 1665, 920, 150]];
    const tiles = G.map(([x, y, w, h]) => { const d = el("div", "abs mc-glass-d", root); d.style.cssText += `;left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:40px;overflow:hidden;transform-origin:50% 50%`; return d; });
    // 0: revenue + sparkline
    tiles[0].innerHTML = `<div style="position:absolute;left:40px;top:34px;font-family:var(--sans);font-weight:500;font-size:38px;opacity:.6;color:${ink}">Revenue</div>
      <div class="rv" style="position:absolute;left:36px;top:70px;font-family:var(--sans);font-weight:700;font-size:110px;letter-spacing:-.05em;color:${ink}"></div>`;
    const sp = MK.svg(tiles[0], 920, 330); sp.innerHTML = `<path class="sl" fill="none" stroke="${A}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle class="sd" r="9" fill="#fff" stroke="${A}" stroke-width="4"/>`;
    // 1: ring
    tiles[1].innerHTML = `<div style="position:absolute;left:0;top:352px;width:445px;text-align:center;font-family:var(--sans);font-weight:500;font-size:38px;letter-spacing:-.01em;opacity:.65;color:${ink}">${p.ringLabel}</div>
      <div class="rp" style="position:absolute;left:0;top:141px;width:445px;text-align:center;font-family:var(--sans);font-weight:600;font-size:80px;letter-spacing:-.04em;color:${ink}"></div>`;
    const rs = MK.svg(tiles[1], 445, 445); rs.innerHTML = `<circle cx="222" cy="190" r="128" fill="none" stroke="${ink}" stroke-opacity=".14" stroke-width="12"/><circle class="ra" cx="222" cy="190" r="128" fill="none" stroke="${A}" stroke-width="12" stroke-linecap="round" transform="rotate(-90 222 190)"/>`;
    // 2: bars
    tiles[2].innerHTML = `<div style="position:absolute;left:36px;top:34px;font-family:var(--sans);font-weight:500;font-size:38px;opacity:.65;color:${ink}">This week</div>`;
    const bars = [0.35, 0.5, 0.42, 0.66, 0.58, 0.8, 0.95].map((v, i) => { const b = el("div", "abs", tiles[2]);
      b.style.cssText = `left:${44 + i * 54}px;bottom:44px;width:34px;border-radius:10px;background:${i === 6 ? A : rgba(ink, .28)}`; return { b, v }; });
    // 3: toggles
    const tg = p.toggles.map((lab, i) => { const r = el("div", "abs", tiles[3]);
      r.style.cssText = `left:36px;right:36px;top:${46 + i * 108}px;height:80px;display:flex;justify-content:space-between;align-items:center;font-family:var(--sans);font-weight:500;font-size:42px;color:${ink}`;
      r.innerHTML = `<span>${lab}</span><i class="sw" style="position:relative;display:block;width:96px;height:56px;border-radius:30px;background:${rgba(ink, .2)}"><b style="position:absolute;top:6px;left:6px;width:44px;height:44px;border-radius:50%;background:#fff"></b></i>`; return r; });
    // 4: feed
    const fd = p.feed.map((lab, i) => { const r = el("div", "abs", tiles[4]);
      r.style.cssText = `left:36px;right:36px;top:${40 + i * 108}px;height:86px;border-radius:24px;background:${rgba(ink, .06)};display:flex;align-items:center;gap:14px;padding:0 18px;font-family:var(--sans);font-weight:500;font-size:32px;letter-spacing:-.02em;color:${ink};white-space:nowrap`;
      r.innerHTML = `<i style="display:block;flex:none;width:12px;height:12px;border-radius:50%;background:${A}"></i>${lab}`; return r; });
    // 5: status strip
    tiles[5].innerHTML = `<div style="position:absolute;left:44px;top:0;height:150px;display:flex;align-items:center;gap:20px;font-family:var(--sans);font-weight:600;font-size:38px;color:${ink}">
      <i class="pl" style="display:block;width:20px;height:20px;border-radius:50%;background:#3BE38A"></i>All systems normal</div>
      <div style="position:absolute;right:44px;top:0;height:150px;display:flex;align-items:center;font-family:var(--mono);font-size:34px;letter-spacing:.02em;opacity:.6;color:${ink}">99.98% UPTIME</div>`;
    return { root, title, kick, tiles, rv: tiles[0].querySelector(".rv"), sl: sp.querySelector(".sl"), sd: sp.querySelector(".sd"), ra: rs.querySelector(".ra"), rp: tiles[1].querySelector(".rp"), bars, tg, fd, pl: tiles[5].querySelector(".pl") };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt, D = k.t1 - k.t0;
    const irisIn = oQuint(seg(t, 0, 0.35)), irisOut = 1 - iCubic(seg(t, D - 0.4, D));
    s.root.style.transform = `scale(${(1 + .045 * seg(k.t, k.t0, k.t1)).toFixed(5)})`;
    s.root.style.clipPath = `circle(${(2300 * Math.min(irisIn, irisOut)).toFixed(1)}px at 540px 960px)`;
    const ta = oQuint(seg(t, 0.1, 0.55));
    s.title.style.opacity = ta.toFixed(3); s.title.style.transform = `translateY(${((1 - ta) * 30).toFixed(1)}px)`; s.title.style.filter = `blur(${((1 - ta) * 8).toFixed(1)}px)`;
    s.kick.style.opacity = (0.6 * ta).toFixed(3);
    s.tiles.forEach((d, i) => { const a = spring(t - 0.15 - i * 0.12, 0.62, 13);
      d.style.transform = `scale(${(0.86 + 0.14 * clamp(a, 0, 1.05)).toFixed(4)})`; d.style.opacity = clamp((t - 0.15 - i * 0.12) / 0.1).toFixed(3);
      d.style.filter = `blur(${((1 - clamp(a)) * 8).toFixed(2)}px)`; });
    // revenue + sparkline
    const u = oCubic(seg(t, 0.5, 1.5)); txt(s.rv, "$" + Math.round(p.revenue * u).toLocaleString("en-US"));
    const pts = [0.2, 0.3, 0.26, 0.42, 0.38, 0.55, 0.5, 0.68, 0.74, 0.9];
    let d = ""; const n = Math.max(1, Math.floor(u * (pts.length - 1) * 8));
    let lx = 40, ly = 300;
    for (let j = 0; j <= n; j++) { const f = j / 8, i = Math.min(pts.length - 2, Math.floor(f)), fr = f - i;
      const v = lerp(pts[i], pts[i + 1], fr * fr * (3 - 2 * fr)); lx = 470 + (420 * f / (pts.length - 1)); ly = 300 - v * 220;
      d += `${j ? "L" : "M"} ${lx.toFixed(1)} ${ly.toFixed(1)} `; }
    s.sl.setAttribute("d", d); s.sd.setAttribute("cx", lx.toFixed(1)); s.sd.setAttribute("cy", ly.toFixed(1));
    // ring
    const rp = ioCubic(seg(t, 0.6, 1.5)) * p.ring, C = 2 * Math.PI * 128;
    s.ra.setAttribute("stroke-dasharray", `${(C * rp).toFixed(1)} ${C}`); txt(s.rp, `${Math.round(rp * 100)}%`);
    // bars
    s.bars.forEach((q, i) => { q.b.style.height = `${(300 * q.v * oBack(seg(t, 0.7 + i * 0.06, 1.1 + i * 0.06), 1.4)).toFixed(1)}px`; });
    // toggles switch on in turn
    s.tg.forEach((r, i) => { const on = oBack(seg(t, 1.1 + i * 0.25, 1.3 + i * 0.25), 1.6), sw = r.querySelector(".sw");
      sw.style.background = mixHex("#3A3D45", "#" + p.accent, clamp(on)); sw.firstChild.style.transform = `translateX(${(40 * on).toFixed(1)}px)`; });
    // feed rows slide in from the right, newest on top
    s.fd.forEach((r, i) => { const a = oQuint(seg(t, 1.2 + i * 0.3, 1.6 + i * 0.3)); r.style.opacity = a.toFixed(3); r.style.transform = `translateX(${((1 - a) * 80).toFixed(1)}px)`; });
    s.pl.style.boxShadow = `0 0 0 ${(10 * ((t * 1.4) % 1)).toFixed(1)}px rgba(59,227,138,${(0.5 * (1 - (t * 1.4) % 1)).toFixed(3)})`;
  },
});
