// Order Tracker: a glass delivery card rises in; a parcel marker rides the route through four stops and the
// status headline flips at each one until the last node turns saffron: Delivered.
FX.def("pu_order-tracker", {
  name: "Order Tracker", cat: "ui",
  desc: "A glass order card rises over his legs; a parcel marker rides the route through Placed, Shipped and Out for delivery while the headline flips at each stop, then the last node lands in saffron: Delivered.",
  use: "Launches, drops, 'it's on the way' or 'results delivered' beats: anything that moves through steps to done.",
  needs: [],
  params: { order: "VF-0927", item: "Oversized Tee · Ivory" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-tick2", 0.4, -20, -0.3], ["pv-tick2", 0.58, -20, 0], ["pv-chime", 0.8, -15, 0.3], ["pv-whoosh", 0.98, -24]],
  setup(L) {
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:110px;top:1190px;width:860px;height:330px;border-radius:34px;background:linear-gradient(180deg,rgba(34,27,69,.66),rgba(17,12,40,.72));overflow:hidden;";
    card.innerHTML = `
      <div class="th" style="position:absolute;left:34px;top:34px;width:104px;height:104px;border-radius:22px;overflow:hidden;border:1px solid var(--hair);box-shadow:0 10px 24px rgba(8,4,28,.45)">
        <div class="ti" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div></div>
      <div style="position:absolute;left:164px;top:38px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">ORDER #VF-0927 · TEE, IVORY</div>
      <div style="position:absolute;left:164px;top:68px;width:470px;height:70px;overflow:hidden">
        <div class="st" style="position:absolute;left:0;top:0;width:470px"></div></div>
      <div style="position:absolute;right:34px;top:38px;text-align:right;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">ETA</div>
      <div class="eta" style="position:absolute;right:34px;top:68px;text-align:right;font:600 40px var(--sans);letter-spacing:-.01em;color:var(--ivory);white-space:nowrap">14:32</div>
      <div style="position:absolute;left:34px;right:34px;top:168px;height:1px;background:var(--hair)"></div>
      <div class="rt" style="position:absolute;left:70px;top:236px;width:720px;height:4px;border-radius:2px;background:rgba(245,241,250,.14)">
        <div class="fill" style="position:absolute;left:0;top:0;height:4px;border-radius:2px;background:linear-gradient(90deg,var(--lilac),var(--ivory))"></div></div>
`;
    const status = ["Order placed", "Shipped", "Out for delivery", "<i>Delivered</i>"];
    const st = card.querySelector(".st");
    const lines = status.map(t => { const d = el("div", "", st, t);
      d.style.cssText = "position:absolute;left:0;top:0;height:70px;line-height:70px;font:400 58px var(--serif);letter-spacing:-.01em;color:var(--ivory);white-space:nowrap;"; return d; });
    const rt = card.querySelector(".rt");
    const names = ["PLACED", "SHIPPED", "OUT", "DELIVERED"];
    const nodes = names.map((n, i) => { const x = i / 3 * 720;
      const d = el("div", "abs", rt);
      d.style.cssText = `left:${x - 15}px;top:-13px;width:30px;height:30px;border-radius:50%;background:#1A1438;border:2px solid rgba(245,241,250,.35);display:flex;align-items:center;justify-content:center;`;
      d.innerHTML = `<svg width="16" height="16" viewBox="0 0 16 16"><path class="ck" d="M3.2 8.4 L6.6 11.6 L12.8 4.6" fill="none" stroke="#0D0A1C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="16" stroke-dashoffset="16"/></svg>`;
      const lb = el("div", "abs", rt, n);
      lb.style.cssText = `left:${x - 100}px;top:34px;width:200px;text-align:${i === 0 ? "left" : i === 3 ? "right" : "center"};${i === 0 ? "left:" + (x - 15) + "px;" : ""}${i === 3 ? "left:" + (x - 185) + "px;" : ""}font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted);`;
      return { d, lb, ck: d.querySelector(".ck") }; });
    // parcel marker
    const pk = el("div", "abs", rt);
    pk.style.cssText = "left:0;top:-31px;width:62px;height:62px;margin-left:-31px;border-radius:50%;background:var(--ivory);box-shadow:0 10px 26px rgba(8,4,28,.5), 0 0 0 6px rgba(245,241,250,.12);display:flex;align-items:center;justify-content:center;";
    pk.innerHTML = `<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0D0A1C" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
      <path d="M12 2.8 L20.5 7.2 V16.8 L12 21.2 L3.5 16.8 V7.2 Z"/><path d="M3.5 7.2 L12 11.6 L20.5 7.2"/><path d="M12 11.6 V21.2"/><path d="M7.7 5 L16.2 9.4 V12.6"/></svg>`;
    return { card, ti: card.querySelector(".ti"), lines, nodes, pk, fill: card.querySelector(".fill"), eta: card.querySelector(".eta") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // entry / exit
    const sp = spring(lt, 0.68, 15), out = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(lt / 0.1), 1 - out), (1 - clamp(sp * 1.3)) * 10 + out * 12,
      `translateY(${((1 - sp) * 150 + out * 110).toFixed(1)}px) scale(${(0.96 + 0.04 * sp - out * 0.04).toFixed(4)})`);
    // product thumb: live crop of his tee
    L.frameEl(s.ti);
    const z = 0.17, cx = k.head[0]; s.ti.style.transform = `translate(${(52 - cx * z).toFixed(1)}px,${(52 - 740 * z).toFixed(1)}px) scale(${z})`;
    // route: arrive at node i at times T[i]
    const T = [0.18, 0.4, 0.58, 0.8];
    let pos = 0;
    for (let i = 1; i < 4; i++) { const a = T[i - 1] + 0.02, b = T[i]; if (lt > a) pos = i - 1 + ioCubic(clamp((lt - a) / (b - a))); }
    const x = pos / 3 * 720;
    s.fill.style.width = x.toFixed(1) + "px";
    const bob = Math.sin(clamp((lt - 0.2) / 0.6) * Math.PI * 3) * 3 * (lt < 0.8 ? 1 : 0);
    const pin = oBack(clamp((lt - 0.08) / 0.2), 2.2);
    s.pk.style.left = x.toFixed(1) + "px";
    s.pk.style.transform = `translateY(${bob.toFixed(1)}px) scale(${(pin * (1 - 0.12 * Math.sin(clamp((lt - 0.8) / 0.12) * Math.PI))).toFixed(4)})`;
    s.pk.style.opacity = clamp((lt - 0.08) / 0.06) * (lt > 0.8 ? 1 - clamp((lt - 0.82) / 0.1) : 1);
    let cur = 0;
    s.nodes.forEach((n, i) => {
      const at = T[i], hit = lt >= at, last = i === 3;
      if (hit) cur = i;
      const pp = hit ? spring(lt - at, 0.5, 22) : 0;
      n.d.style.background = hit ? (last ? "var(--saffron)" : "var(--ivory)") : "#1A1438";
      n.d.style.borderColor = hit ? (last ? "var(--saffron)" : "var(--ivory)") : "rgba(245,241,250,.35)";
      n.d.style.boxShadow = hit && last ? "0 0 0 8px rgba(255,181,71,.16), 0 0 30px rgba(255,181,71,.45)" : "none";
      n.d.style.transform = `scale(${(last && hit ? 1 + 0.35 * pp : 0.85 + 0.15 * Math.max(pp, hit ? 1 : 0)).toFixed(4)})`;
      n.ck.setAttribute("stroke-dashoffset", (16 * (1 - oCubic(clamp((lt - at - 0.04) / 0.14)))).toFixed(2));
      n.lb.style.color = hit ? (last ? "var(--saffron)" : "var(--ivory)") : "var(--muted)";
    });
    // headline flips: old pushes up, new rises in
    s.lines.forEach((d, i) => {
      const a = i === 0 ? -1 : T[i], b = i < 3 ? T[i + 1] : 99;
      const pin = i === 0 ? 1 : oExpo(clamp((lt - a) / 0.22)), pout = oExpo(clamp((lt - b) / 0.22));
      d.style.transform = `translateY(${((1 - pin) * 70 - pout * 70).toFixed(1)}px)`;
      d.style.opacity = (lt >= a ? Math.min(pin * 1.3, 1 - pout) : 0).toFixed(3);
    });
    const eta = ["14:32", "14:32", "6 MIN", "NOW"][cur];
    txt(s.eta, eta);
    s.eta.style.color = cur === 3 ? "var(--saffron)" : "var(--ivory)";
  },
});
