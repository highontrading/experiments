// Auction Lot: an ivory catalogue lot card slides in, the bid climbs paddle by paddle, and a gavel strikes SOLD.
FX.def("rd_auction-lot", {
  name: "Auction Lot", cat: "ui",
  desc: "An ivory auction-catalogue lot card slides in beside him, the current bid climbs paddle by paddle, then an ink-and-brass gavel strikes and SOLD is stamped across the card.",
  use: "Drops, pricing reveals, 'this sold out' moments and anything that should feel rare and fought over.",
  needs: [],
  params: { lot: "27", title: "The Ecru Tee", sub: "Heavyweight cotton, ecru", bids: [1200, 1800, 2600, 3400, 4800], cur: "€" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["paper", 0.04, -23, -0.4], ["pv-tick", 0.3, -20, -0.3], ["pv-tick", 0.42, -20, -0.3], ["pv-tick", 0.52, -19, -0.3], ["pv-tick2", 0.61, -18, -0.3],
    ["pv-whoosh", 0.66, -24, 0.1], ["pv-thump", 0.78, -10, 0], ["impact", 0.78, -20, 0], ["pv-pop2", 0.82, -20], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs paper", L.OV);
    card.style.cssText += "left:72px;top:1040px;width:500px;height:470px;padding:34px 36px;border-radius:10px;transform-origin:0 100%;overflow:hidden;";
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;font:700 21px var(--mono);letter-spacing:.24em;color:var(--ink)">
        <span>LOT ${P.lot}</span><span style="font-weight:500;color:rgba(11,7,8,.5)">SALE 0412</span></div>
      <div style="height:1px;background:rgba(11,7,8,.18);margin:22px 0 22px"></div>
      <div style="font:italic 400 60px/1 var(--serif);color:var(--ink);letter-spacing:-.01em">${P.title}</div>
      <div style="font:500 20px var(--mono);letter-spacing:.1em;color:rgba(11,7,8,.55);margin-top:14px;text-transform:uppercase">${P.sub}</div>
      <div style="height:1px;background:rgba(11,7,8,.18);margin:26px 0 20px"></div>
      <div style="display:flex;justify-content:space-between;align-items:baseline;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(11,7,8,.55)">
        <span style="white-space:nowrap">CURRENT BID</span><span class="pad" style="white-space:nowrap">PADDLE 112</span></div>
      <div class="num" style="position:relative;height:110px;overflow:hidden;margin-top:6px"></div>
      <div style="display:flex;gap:8px;margin-top:8px" class="pips"></div>`;
    const num = card.querySelector(".num"), pad = card.querySelector(".pad"), pips = card.querySelector(".pips");
    const rows = P.bids.map(b => { const d = el("div", "abs", num, `<span style="font-size:52px;vertical-align:14px;margin-right:10px;color:#6E101B">${P.cur}</span>${fmt(b)}`);
      d.style.cssText = "left:0;top:0;font:400 104px/110px var(--serif);color:var(--ink);letter-spacing:-.02em;white-space:nowrap"; return d; });
    const pipEls = P.bids.map(() => { const i = el("i", "", pips); i.style.cssText = "display:block;height:4px;flex:1;border-radius:2px;background:rgba(11,7,8,.12)"; return i; });
    // SOLD stamp (tonal lacquer ink, double rule, slight rotation)
    const stamp = el("div", "abs", card);
    stamp.style.cssText = "left:268px;top:282px;padding:10px 22px 6px;border:4px solid #6E101B;outline:2px solid #6E101B;outline-offset:5px;border-radius:6px;font:400 92px/1 Condensed;letter-spacing:.08em;color:#6E101B;mix-blend-mode:multiply;";
    stamp.textContent = "SOLD";
    // gavel: ink mallet with brass bands, pivoting from the handle end
    const gavel = el("div", "abs", L.OV);
    gavel.style.cssText = "left:225px;top:1134px;width:320px;height:220px;transform-origin:20px 146px;";
    gavel.innerHTML = `<svg width="320" height="200" viewBox="0 0 320 200" style="overflow:visible;filter:drop-shadow(0 18px 22px rgba(20,0,4,.55))">
      <defs><linearGradient id="rdgw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3A1A1C"/><stop offset=".45" stop-color="#1A0B0D"/><stop offset="1" stop-color="#0B0708"/></linearGradient>
      <linearGradient id="rdgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3E3BE"/><stop offset=".5" stop-color="#C9A46A"/><stop offset="1" stop-color="#7E5C30"/></linearGradient></defs>
      <rect x="14" y="138" width="214" height="16" rx="8" fill="url(#rdgw)"/><circle cx="20" cy="146" r="11" fill="url(#rdgw)"/>
      <rect x="204" y="86" width="96" height="120" rx="18" fill="url(#rdgw)"/>
      <rect x="204" y="100" width="96" height="10" fill="url(#rdgb)"/><rect x="204" y="182" width="96" height="10" fill="url(#rdgb)"/>
      <rect x="204" y="86" width="96" height="120" rx="18" fill="none" stroke="rgba(242,237,227,.18)" stroke-width="1.5"/></svg>`;
    // strike block: a round sound block on the card edge
    const block = el("div", "abs", L.OV);
    block.style.cssText = "display:none;left:430px;top:1010px;width:130px;height:34px;border-radius:50%;background:radial-gradient(60% 60% at 50% 35%,#3A1A1C,#0B0708);box-shadow:0 14px 26px rgba(20,0,4,.5), inset 0 1px 0 rgba(242,237,227,.15);";
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:477px;top:1345px;width:220px;height:70px;margin:-35px 0 0 -110px;border-radius:50%;border:2px solid var(--ember);";
    return { card, num, rows, pad, pipEls, stamp, gavel, block, ring };
  },
  frame(k, L, s) {
    const P = this.params;
    const ex = k.out(0.2, iCubic);
    const a = spring(k.lt, 0.78, 15);
    const impact = 0.78;
    const hit = k.lt >= impact ? Math.exp(-(k.lt - impact) * 18) * Math.cos((k.lt - impact) * 60) : 0;
    fx(s.card, clamp(k.lt / 0.1) * (1 - ex), (1 - clamp(a * 1.3)) * 8 + ex * 6,
      `translate(${((1 - a) * -160 - ex * 120).toFixed(1)}px, ${(hit * 6).toFixed(2)}px) rotate(${((1 - a) * -4).toFixed(2)}deg)`);
    // bid climbs: one paddle every ~0.11 s, each number rolls up into place
    const times = [0.12, 0.3, 0.42, 0.52, 0.61];
    let cur = 0; times.forEach((t, i) => { if (k.lt >= t) cur = i; });
    s.rows.forEach((r, i) => {
      const pin = clamp((k.lt - times[i]) / 0.12), next = i + 1 < times.length ? clamp((k.lt - times[i + 1]) / 0.12) : 0;
      const y = (1 - oExpo(pin)) * 110 - oExpo(next) * 110;
      const on = i === 0 ? next < 1 : pin > 0 && next < 1;
      r.style.display = on ? "block" : "none";
      r.style.transform = `translateY(${(i === 0 ? -oExpo(next) * 110 : y).toFixed(1)}px)`;
    });
    txt(s.pad, ["PADDLE 112", "ONLINE · PARIS", "PADDLE 048", "ROOM · FLOOR", "PADDLE 007"][cur]);
    s.pipEls.forEach((p, i) => { p.style.background = i <= cur ? (k.lt >= impact && i === cur ? "#6E101B" : "var(--ink)") : "rgba(11,7,8,.12)"; });
    // gavel: rises in, winds up, strikes at `impact`, rebounds a touch
    const gin = oExpo(clamp((k.lt - 0.42) / 0.24));
    let rot, ty;
    if (k.lt < impact - 0.13) { rot = lerp(-70, -42, gin); ty = -190; }
    else if (k.lt < impact) { const q = iCubic(clamp((k.lt - (impact - 0.13)) / 0.13)); rot = lerp(-42, 3, q); ty = lerp(-190, 0, q); }
    else { const q = oCubic(clamp((k.lt - impact) / 0.28)); rot = 3 - 38 * q + 3 * hit; ty = -170 * q; }
    fx(s.gavel, clamp((k.lt - 0.42) / 0.1) * (1 - ex), 0, `translate(${((1 - gin) * -120 - ex * 140).toFixed(1)}px, ${(ty + (1 - gin) * -60).toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`);
    const ba = oCubic(clamp((k.lt - 0.08) / 0.25));
    fx(s.block, 0, 0, `translate(${((1 - ba) * 60 - ex * 120).toFixed(1)}px, ${(hit * 4).toFixed(2)}px)`);
    // impact ring + stamp
    const rp = clamp((k.lt - impact) / 0.35);
    vis(s.ring, rp > 0 && rp < 1);
    s.ring.style.transform = `scale(${(0.4 + oExpo(rp) * 1.1).toFixed(3)})`; s.ring.style.opacity = ((1 - rp) * 0.9).toFixed(3);
    const st = spring(k.lt - impact - 0.03, 0.55, 20);
    vis(s.stamp, k.lt > impact + 0.03);
    s.stamp.style.transform = `rotate(-9deg) scale(${(1 + (1 - st) * 0.8).toFixed(3)})`;
    s.stamp.style.opacity = clamp((k.lt - impact - 0.03) / 0.05).toFixed(3);
    // the shot recoils with the strike
    L.cam({ s: 1 + 0.012 * Math.max(0, hit), y: hit * 5 });
  },
});
