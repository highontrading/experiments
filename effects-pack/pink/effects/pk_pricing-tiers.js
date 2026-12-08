// Pricing Tiers: three plan cards rise in front of him; the wine "Pro" card lifts out of the row and an ember "Popular" badge stamps on.
FX.def("pk_pricing-tiers", {
  name: "Pricing Tiers", cat: "ui",
  desc: "Three letterpress plan cards spring up across his legs; the middle wine 'Pro' card lifts forward, its price counts up, an ember 'Most popular' badge stamps onto its top edge and a satin sheen slides across it.",
  use: "Offers, memberships and product launches: whenever you pitch a price or want one option to win.",
  needs: [],
  params: { tiers: "Essential $0 | Pro $19 | Atelier $49", badge: "MOST POPULAR" },
  pre: 0.04, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-pop", 0.08, -20, -0.4], ["pv-pop2", 0.14, -20, 0], ["pv-pop3", 0.2, -20, 0.4], ["pv-glow", 0.32, -18], ["pv-thump", 0.44, -14], ["pv-shimmer", 0.58, -22], ["pv-swipe", 1.02, -20]],
  setup(L) {
    const P = this.params;
    const check = (c) => `<svg width="22" height="22" viewBox="0 0 22 22" style="flex:none"><circle cx="11" cy="11" r="10" fill="none" stroke="${c}" stroke-opacity=".45" stroke-width="1.4"/><path d="M6.5 11.4l3 3 6-6.6" fill="none" stroke="${c}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const defs = [
      { x: 60, w: 280, name: "Essential", price: 0, per: "FREE FOREVER", feats: ["10 effects", "HD export", "Community"], btn: "Start free", dark: false },
      { x: 360, w: 300, name: "Pro", price: 19, per: "PER MONTH", feats: ["All 100 effects", "4K export", "Weekly drops"], btn: "Choose Pro", dark: true },
      { x: 680, w: 280, name: "Atelier", price: 49, per: "PER MONTH", feats: ["Everything in Pro", "Custom looks", "1:1 direction"], btn: "Book a call", dark: false },
    ];
    const Y = 1030, HH = 510;
    const cards = defs.map((d, i) => {
      const c = el("div", "abs", L.OV);
      c.style.cssText = `left:${d.x}px;top:${Y}px;width:${d.w}px;height:${HH}px;transform-origin:50% 100%;`;
      const sh = el("div", "abs", c);   // floating shadow, separate so it can deepen on lift
      sh.style.cssText = "left:18px;right:18px;top:40px;bottom:-14px;border-radius:30px;background:rgba(110,26,49,.42);filter:blur(26px);";
      const face = el("div", "abs " + (d.dark ? "card-wine" : "card"), c);
      face.style.cssText += `;inset:0;border-radius:28px;overflow:hidden;padding:30px 28px 0;box-shadow:none;` +
        (d.dark ? "background:linear-gradient(170deg,#82223D 0%,#6E1A31 45%,#53112A 100%);" : "background:linear-gradient(175deg,#FFFBF7 0%,#FBF1EA 60%,#F3E4DC 100%);");
      const ink = d.dark ? "var(--cream)" : "var(--ink)", sub = d.dark ? "rgba(255,247,240,.62)" : "var(--muted)", acc = d.dark ? "#E2C18A" : "#8E2440";
      face.innerHTML = `
        ${d.dark ? `<div style="position:absolute;inset:10px;border-radius:20px;border:1px solid rgba(226,193,138,.45)"></div>` : `<div style="position:absolute;inset:10px;border-radius:20px;border:1px solid rgba(42,11,20,.08)"></div>`}
        <div style="font:500 21px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:${d.dark ? "#E2C18A" : sub}">${d.name}</div>
        <div style="display:flex;align-items:flex-start;margin-top:14px;color:${ink}">
          <span style="font:400 54px/1 var(--serif);margin-top:16px;opacity:.8">$</span><span class="pr" style="font:400 118px/.95 var(--serif);letter-spacing:-.03em">${d.price}</span></div>
        <div style="font:500 20px var(--mono);letter-spacing:.16em;color:${sub};margin-top:8px">${d.per}</div>
        <div style="height:1px;background:${d.dark ? "rgba(255,247,240,.22)" : "rgba(42,11,20,.12)"};margin:22px 0 20px"></div>
        ${d.feats.map(f => `<div style="display:flex;align-items:center;gap:12px;font:500 24px/1 var(--sans);color:${ink};margin-bottom:16px;white-space:nowrap">${check(acc)}${f}</div>`).join("")}
        <div style="position:absolute;left:24px;right:24px;bottom:24px;height:64px;border-radius:999px;display:flex;align-items:center;justify-content:center;font:650 24px var(--sans);letter-spacing:.01em;
          ${d.dark ? "background:var(--cream);color:var(--wine);box-shadow:0 8px 18px rgba(30,4,12,.3)" : "border:1.5px solid rgba(42,11,20,.55);color:var(--ink)"}">${d.btn}</div>`;
      let sheen = null;
      if (d.dark) { sheen = el("div", "abs", face);
        sheen.style.cssText = "left:-200px;top:-100px;width:150px;height:700px;background:linear-gradient(90deg,rgba(255,240,230,0),rgba(255,240,230,.2) 45%,rgba(255,240,230,.04) 65%,rgba(255,240,230,0));"; }
      return { c, sh, face, sheen, pr: face.querySelector(".pr"), d };
    });
    const badge = el("div", "abs", L.OV);
    badge.style.cssText = `left:${360 + 150}px;top:${Y}px;transform-origin:50% 50%;`;
    badge.innerHTML = `<div style="position:absolute;left:0;top:0;transform:translate(-50%,-50%);white-space:nowrap;padding:12px 22px 12px 20px;border-radius:999px;background:linear-gradient(180deg,#FF6A30,#F04E14);color:#FFF7F0;font:700 20px var(--mono);letter-spacing:.18em;box-shadow:0 10px 22px rgba(180,40,10,.35), inset 0 1px 0 rgba(255,255,255,.35);display:flex;align-items:center;gap:10px">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 1l1.9 4.3 4.6.4-3.5 3 1.1 4.6L8 10.9 3.9 13.3 5 8.7 1.5 5.7l4.6-.4z" fill="#FFF7F0"/></svg>${P.badge}</div>`;
    return { cards, badge };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const lift = spring(lt - 0.3, 0.62, 13);
    s.cards.forEach((C, i) => {
      const a = spring(lt - 0.02 - i * 0.06, 0.72, 15);
      const o = clamp((k.out(0.22, iCubic) * 1.4) - Math.abs(i - 1) * 0.0 - i * 0.12);
      const vis0 = clamp((lt - i * 0.06 + 0.02) / 0.08);
      let y = (1 - a) * 560 + o * 620, sc = 1, op = vis0 * (1 - clamp(o * 1.6));
      if (i === 1) { y -= 64 * lift; sc = 1 + 0.06 * lift; }
      else { sc = 1 - 0.03 * lift; }
      const bl = (1 - clamp(a * 1.4)) * 10 + o * 8;
      C.c.style.transform = `translateY(${y.toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${((1 - a) * (i - 1) * 6).toFixed(2)}deg)`;
      C.c.style.opacity = op.toFixed(3);
      C.c.style.filter = bl > 0.05 ? `blur(${bl.toFixed(2)}px)` : "none";
      const l = i === 1 ? lift : 0;
      C.sh.style.transform = `translateY(${(l * 30).toFixed(1)}px)`;
      C.sh.style.opacity = (0.55 + 0.45 * l).toFixed(3);
      C.sh.style.filter = `blur(${(22 + 20 * l).toFixed(1)}px)`;
      if (i !== 1) C.face.style.filter = lift > 0.01 ? `saturate(${(1 - 0.15 * lift).toFixed(3)}) brightness(${(1 - 0.03 * lift).toFixed(3)})` : "none";
    });
    // price counts up on the Pro card
    const cp = oCubic(clamp((lt - 0.1) / 0.4));
    txt(s.cards[1].pr, String(Math.round(19 * cp)));
    txt(s.cards[2].pr, String(Math.round(49 * oCubic(clamp((lt - 0.14) / 0.4)))));
    // sheen across Pro
    const sp = ioCubic(clamp((lt - 0.58) / 0.42));
    s.cards[1].sheen.style.transform = `translateX(${(sp * 620).toFixed(1)}px) rotate(20deg)`;
    // badge stamps on top edge of the lifted card (follows the card)
    const b = spring(lt - 0.44, 0.48, 18);
    const o1 = clamp(k.out(0.22, iCubic) * 1.4 - 0.12);
    const yb = -64 * lift * 1.0 - 510 * 0.06 * lift + o1 * 620;
    const bs = lt < 0.44 ? 0 : lerp(2.2, 1, b);
    s.badge.style.transform = `translateY(${yb.toFixed(1)}px) scale(${bs.toFixed(3)}) rotate(${((1 - b) * -10).toFixed(2)}deg)`;
    s.badge.style.opacity = (lt < 0.44 ? 0 : clamp((lt - 0.44) / 0.05) * (1 - clamp(o1 * 1.6))).toFixed(3);
  },
});
