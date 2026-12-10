// Network Graph: nodes spring out from a portrait node ringed around his head and link up into a living network across the wall.
FX.def("ls_network-graph", {
  name: "Network Graph", cat: "data",
  desc: "A portrait ring locks around his head and labelled nodes spring out of it across the gallery wall, linking up into a living network graph with light pulsing along the threads and a node count ticking up.",
  use: "Networking, community, 'everything connects' or audience-growth lines, and any point about relationships between ideas.",
  needs: ["cut", "head"],
  params: { hubs: ["Ideas", "Craft", "Taste", "Time", "People", "Reach"], count: 128 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18], ["pv-pop2", 0.12, -20, -0.4], ["pv-pop3", 0.2, -21, 0.4], ["pv-shimmer", 0.3, -22], ["pv-tick2", 0.5, -24, -0.2], ["pv-whip", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const HUBS = [[205, 478], [372, 640], [778, 462], [598, 420], [918, 690], [176, 1205]];
    const r = rng(4242);
    const hubs = HUBS.map(([x, y], i) => ({ x, y, name: P.hubs[i] || "", amber: i === 0, delay: 0.04 + i * 0.045, sub: [] }));
    const subs = [];
    hubs.forEach((h, hi) => { let tries = 0, made = 0;
      while (made < 3 && tries++ < 40) { const a = r() * Math.PI * 2, dd = 75 + r() * 70; const x = h.x + Math.cos(a) * dd, y = h.y + Math.sin(a) * dd;
        if (x < 70 || x > 1010 || y < 370 || y > 1480) continue;
        if (Math.hypot(x - 551, (y - 840) * 0.8) < 175) continue;   // keep clear of his face
        if (x > 285 && y > 960) continue;                            // keep off his body
        const s = { x, y, hub: hi, delay: h.delay + 0.08 + made * 0.04, ph: r() * 6 }; subs.push(s); h.sub.push(s); made++; } });
    const cross = []; for (let i = 0; i < subs.length; i++) { const a = subs[i]; let best = null, bd = 1e9;
      subs.forEach((b, j) => { if (b.hub === a.hub || j <= i) return; const dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd < bd) { bd = dd; best = b; } });
      if (best && bd < 260) cross.push([a, best]); }
    // hub nodes + labels (DOM, behind him)
    const lay = el("div", "abs", L.IB); lay.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    hubs.forEach((h, i) => {
      const n = el("div", "abs", lay);
      n.style.cssText = `left:0;top:0;width:0;height:0;`;
      const left = h.x > 860;
      n.innerHTML = `<div style="position:absolute;left:-17px;top:-17px;width:34px;height:34px;border-radius:50%;
          background:${h.amber ? "radial-gradient(circle at 40% 35%,#FFC488,#FF9A3C 60%,#C66A1C)" : "radial-gradient(circle at 40% 35%,#FFFFFF,#F6EEDF 55%,#CDBB9C)"};
          box-shadow:0 0 0 6px ${h.amber ? "rgba(255,154,60,.22)" : "rgba(246,238,223,.14)"},0 0 ${h.amber ? 30 : 16}px ${h.amber ? "rgba(255,154,60,.7)" : "rgba(246,238,223,.35)"},0 8px 18px rgba(20,10,3,.5)"></div>
        <div class="lb" style="position:absolute;${left ? "right:30px" : "left:30px"};top:-21px;height:42px;padding:0 18px;border-radius:21px;display:flex;align-items:center;gap:10px;
          background:rgba(26,19,13,.66);border:1px solid rgba(246,238,223,.18);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);
          font:500 20px/1 var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;box-shadow:0 10px 24px rgba(20,10,3,.4)">${h.name}</div>`;
      h.el = n; h.lb = n.querySelector(".lb");
    });
    // portrait ring (in front of him)
    const ring = el("div", "abs", L.IF); ring.style.cssText = "left:0;top:0;width:0;height:0;";
    ring.innerHTML = `<svg width="300" height="300" viewBox="-150 -150 300 300" style="position:absolute;left:-150px;top:-150px;overflow:visible">
        <circle class="c1" r="132" fill="none" stroke="#F6EEDF" stroke-width="2.5" stroke-dasharray="830" stroke-dashoffset="830" transform="rotate(-90)"/>
        <circle class="c2" r="146" fill="none" stroke="rgba(246,238,223,.28)" stroke-width="1" stroke-dasharray="3 7"/>
        <circle class="c3" cx="0" cy="-132" r="7" fill="#FF9A3C" style="filter:drop-shadow(0 0 8px rgba(255,154,60,.9))"/></svg>
      <div class="yt" style="position:absolute;left:-60px;top:150px;width:120px;text-align:center;font:500 20px/1 var(--mono);letter-spacing:.24em;color:var(--bone);text-shadow:0 2px 10px rgba(20,10,3,.7)">YOU</div>`;
    const cnt = el("div", "abs", L.OV);
    cnt.style.cssText = "left:78px;top:1398px;display:flex;align-items:baseline;gap:16px;white-space:nowrap;text-shadow:0 2px 14px rgba(20,10,3,.6)";
    cnt.innerHTML = `<span class="n" style="font:400 86px/1 var(--serif);color:var(--ivory)">0</span><span style="font:500 21px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--sage)">connections</span>`;
    return { hubs, subs, cross, lay, ring, c1: ring.querySelector(".c1"), c2: ring.querySelector(".c2"), c3: ring.querySelector(".c3"), yt: ring.querySelector(".yt"), cnt, n: cnt.querySelector(".n") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = L.cb;
    L.cut(true);
    const [hx, ht, hw, chin] = k.head, hy = (ht + chin) / 2 - 6;
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    // ring
    const rp = oExpo(clamp(lt / 0.32));
    s.ring.style.transform = `translate(${hx.toFixed(1)}px,${hy.toFixed(1)}px) scale(${(0.86 + 0.14 * spring(lt, 0.55, 16) - 0.1 * exE).toFixed(3)})`;
    s.ring.style.opacity = (1 - exE).toFixed(3);
    s.c1.setAttribute("stroke-dashoffset", (830 * (1 - rp)).toFixed(1));
    s.c2.style.transform = `rotate(${(lt * 30).toFixed(1)}deg)`; s.c2.style.opacity = rp.toFixed(3);
    s.c3.style.transform = `rotate(${(lt * 90 + rp * 270).toFixed(1)}deg)`;
    s.yt.style.opacity = clamp((lt - 0.2) / 0.15).toFixed(3);
    // node positions: spring out of the head, float gently, get pulled back in on exit
    const pos = (n, i) => { const sp = spring(lt - n.delay, 0.58, 15);
      const back = iCubic(clamp((lt - (d - 0.22) + i * 0.006) / 0.2));
      const f = clamp(sp) * 0 + sp; const fx_ = Math.sin(lt * 2.2 + i) * 4, fy = Math.cos(lt * 1.9 + i * 1.3) * 4;
      const pp = f * (1 - back);
      return [lerp(hx, n.x + fx_, pp), lerp(hy, n.y + fy, pp), clamp(sp * 3) * (1 - back)]; };
    const HP = s.hubs.map((h, i) => pos(h, i)), SP = s.subs.map((n, i) => pos(n, i + 7));
    g.save(); g.lineCap = "round";
    // cross links (sage, faint) appear once both ends have landed
    s.cross.forEach(([a, b], i) => { const A = SP[s.subs.indexOf(a)], B = SP[s.subs.indexOf(b)];
      const al = clamp((lt - Math.max(a.delay, b.delay) - 0.22) / 0.15) * Math.min(A[2], B[2]);
      if (al <= 0) return; g.strokeStyle = `rgba(180,194,156,${(0.45 * al).toFixed(3)})`; g.lineWidth = 1.2;
      g.setLineDash([4, 6]); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.setLineDash([]); });
    // hub -> sub
    s.subs.forEach((n, i) => { const A = HP[n.hub], B = SP[i]; const al = B[2]; if (al <= 0) return;
      g.strokeStyle = `rgba(246,238,223,${(0.4 * al).toFixed(3)})`; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
      g.fillStyle = `rgba(180,194,156,${al.toFixed(3)})`; g.beginPath(); g.arc(B[0], B[1], 6.5, 0, Math.PI * 2); g.fill();
      g.strokeStyle = `rgba(20,10,3,${(0.5 * al).toFixed(3)})`; g.lineWidth = 1; g.stroke(); });
    // head -> hubs: curved threads with travelling light pulses
    s.hubs.forEach((h, i) => { const B = HP[i], al = B[2]; if (al <= 0) return;
      const mx = (hx + B[0]) / 2 + (B[1] - hy) * 0.12, my = (hy + B[1]) / 2 - (B[0] - hx) * 0.12;
      g.strokeStyle = h.amber ? `rgba(255,154,60,${(0.85 * al).toFixed(3)})` : `rgba(246,238,223,${(0.7 * al).toFixed(3)})`;
      g.lineWidth = h.amber ? 2.6 : 2; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(mx, my, B[0], B[1]); g.stroke();
      const u = ((lt - h.delay) * 1.6 + i * 0.17) % 1; if (lt - h.delay > 0.15) {
        const q = 1 - u, px = q * q * hx + 2 * q * u * mx + u * u * B[0], py = q * q * hy + 2 * q * u * my + u * u * B[1];
        const gr = g.createRadialGradient(px, py, 0, px, py, 14); gr.addColorStop(0, `rgba(255,236,205,${(0.95 * al).toFixed(3)})`); gr.addColorStop(1, "rgba(255,236,205,0)");
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, 14, 0, Math.PI * 2); g.fill(); } });
    g.restore();
    s.hubs.forEach((h, i) => { const B = HP[i];
      h.el.style.transform = `translate(${B[0].toFixed(1)}px,${B[1].toFixed(1)}px) scale(${(0.4 + 0.6 * clamp(B[2])).toFixed(3)})`;
      h.el.style.opacity = clamp(B[2]).toFixed(3);
      const la = clamp((lt - h.delay - 0.14) / 0.16);
      h.lb.style.opacity = (oCubic(la) * clamp(B[2])).toFixed(3);
      h.lb.style.transform = `translateX(${((1 - oCubic(la)) * (h.x > 860 ? 14 : -14)).toFixed(1)}px)`; });
    // counter
    const cp = oCubic(clamp((lt - 0.1) / 0.7));
    txt(s.n, String(Math.round(cp * this.params.count)));
    const ca = k.env(0.25, 0.18);
    fx(s.cnt, ca, 0, `translateY(${((1 - k.inn(0.35, oExpo)) * 20).toFixed(1)}px)`);
  },
});
