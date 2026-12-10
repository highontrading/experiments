// Add to Bag: a shop hotspot pins his tee, a cream product card springs in beside him, a touch picks size L and taps
// "Add to bag": the button confirms and the bag counter pops from 0 to 1 in ember.
FX.def("pk_add-to-bag", {
  name: "Add to Bag", cat: "ui",
  desc: "A shop hotspot pins his tee and a cream product card springs in beside him with a live crop of the tee, a touch selects size L and taps 'Add to bag', the button confirms and the bag counter pops from 0 to 1 in ember.",
  use: "Outfit links, merch drops, 'shop the look' and affiliate moments: whenever what he is wearing is for sale.",
  needs: ["head"],
  params: { title: "Boxy Tee", colour: "Ivory", price: "€ 85" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -17, 0.4], ["pv-pop2", 0.08, -22, -0.2], ["pv-tick", 0.36, -19, 0.3], ["pv-click", 0.62, -16, 0.3], ["pv-pop", 0.72, -15, 0.5], ["pv-chime", 0.76, -22, 0.5], ["pv-whoosh", 1.0, -22, 0.6]],
  setup(L) {
    const P = this.params;
    // hotspot on the tee
    const hot = el("div", "abs", L.IF);
    hot.style.cssText = "left:-23px;top:-23px;width:46px;height:46px;";
    hot.innerHTML = `<div class="r" style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(110,26,49,.55)"></div>
      <div style="position:absolute;inset:11px;border-radius:50%;background:var(--wine);box-shadow:0 6px 16px rgba(110,26,49,.35),inset 0 0 0 3px #FFF7F0"></div>`;
    const lead = el("div", "abs", L.IF);
    lead.style.cssText = "left:0;top:0;height:1.5px;background:linear-gradient(90deg,rgba(110,26,49,.65),rgba(110,26,49,.25));transform-origin:0 50%;";
    // the product card
    const card = el("div", "abs card", L.OV);
    card.style.cssText += ";left:592px;top:1130px;width:376px;padding:22px;border-radius:30px;transform-origin:100% 50%;";
    card.innerHTML = `
      <div style="display:flex;gap:18px;align-items:stretch">
        <div class="th" style="position:relative;width:128px;height:150px;border-radius:18px;overflow:hidden;background:#E6A3AC;flex:none;box-shadow:inset 0 0 0 1px rgba(42,11,20,.06)">
          <div class="ph" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div></div>
        <div style="flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:4px 0 2px">
          <div style="display:flex;justify-content:space-between;align-items:center">
            <span style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)">NEW IN</span>
            <span class="bag" style="position:relative;width:40px;height:40px;display:inline-block">
              <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="#2A0B14" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
                <path d="M9 14 H31 L29.5 34 H10.5 Z"/><path d="M14.5 17 V11.5 a5.5 5.5 0 0 1 11 0 V17"/></svg>
              <b class="cnt" style="position:absolute;right:-10px;top:-8px;min-width:26px;height:26px;border-radius:13px;display:flex;align-items:center;justify-content:center;font:700 16px/1 var(--sans);color:#FFF7F0;background:#8E2440;box-shadow:0 0 0 3px #FFF9F4">0</b></span></div>
          <div style="font:400 44px/1 var(--serif);color:var(--ink);letter-spacing:-.01em">${P.title}<br><i style="color:var(--wine)">in ${P.colour}</i></div>
          <div style="font:600 26px var(--sans);color:var(--ink);letter-spacing:-.01em">${P.price}</div></div></div>
      <div style="margin:20px 0 12px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)"><span>SIZE</span><span class="sz">—</span></div>
      <div class="chips" style="display:flex;gap:10px">${["S", "M", "L", "XL"].map(z => `<div class="chip" style="position:relative;flex:1;height:58px;border-radius:16px;border:1.5px solid rgba(42,11,20,.16);display:flex;align-items:center;justify-content:center;font:600 24px var(--sans);color:var(--ink);overflow:hidden"><i style="position:absolute;inset:0;background:linear-gradient(180deg,#7A1F38,#5A132A);border-radius:14px;transform:scale(0)"></i><span style="position:relative">${z}</span></div>`).join("")}</div>
      <div class="btn" style="position:relative;margin-top:16px;height:76px;border-radius:999px;background:linear-gradient(180deg,#7A1F38,#5A132A);box-shadow:0 14px 28px rgba(110,26,49,.3),inset 0 1px 0 rgba(255,255,255,.18);overflow:hidden;color:#FFF7F0;font:600 26px var(--sans);letter-spacing:-.005em">
        <div class="rip" style="position:absolute;left:50%;top:50%;width:400px;height:400px;margin:-200px 0 0 -200px;border-radius:50%;background:rgba(255,247,240,.22);transform:scale(0)"></div>
        <div class="l1" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:12px">Add to bag</div>
        <div class="l2" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:12px">
          <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#FFF7F0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path class="ck" d="M5 13.5 L10.5 19 L21 7.5" stroke-dasharray="26" stroke-dashoffset="26"/></svg>Added</div></div>`;
    // touch indicator
    const touch = el("div", "abs", L.OV);
    touch.style.cssText = "left:-34px;top:-34px;width:68px;height:68px;border-radius:50%;background:rgba(255,247,240,.42);border:2px solid rgba(255,247,240,.95);box-shadow:0 10px 26px rgba(110,26,49,.3);backdrop-filter:blur(6px);";
    const q = (c) => card.querySelector(c);
    return { hot, ring: hot.querySelector(".r"), lead, card, ph: q(".ph"), chips: [...card.querySelectorAll(".chip")], sz: q(".sz"),
      btn: q(".btn"), rip: q(".rip"), l1: q(".l1"), l2: q(".l2"), ck: q(".ck"), cnt: q(".cnt"), touch };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.2, iCubic);
    // product crop: the tee, live
    L.frameEl(s.ph);
    const sc = 0.27; s.ph.style.transform = `translate(${(-292 * sc).toFixed(1)}px,${(-560 * sc).toFixed(1)}px) scale(${sc})`;
    // hotspot on his chest (follows the head track)
    const [hx, ht, , chin] = k.head;
    const px = hx + 70, py = chin + 210;
    const hi = spring(lt - 0.02, 0.5, 16);
    fx(s.hot, clamp(hi * 2) * (1 - ex), 0, `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) scale(${Math.max(0, hi).toFixed(3)})`);
    const rp = (lt * 1.6) % 1;
    s.ring.style.transform = `scale(${(1 + rp * 0.9).toFixed(3)})`; s.ring.style.opacity = (1 - rp).toFixed(3);
    // leader line from the hotspot to the card's edge
    const ca = spring(lt - 0.06, 0.72, 14);
    const tx = 592 + 2, ty = 1190;
    const dx = tx - px, dy = ty - py, len = Math.hypot(dx, dy), ang = Math.atan2(dy, dx) * 180 / Math.PI;
    const lp = oCubic(clamp((lt - 0.1) / 0.3));
    fx(s.lead, (1 - ex) * clamp(lp * 3), 0, `translate(${px.toFixed(1)}px,${py.toFixed(1)}px) rotate(${ang.toFixed(2)}deg) scaleX(${(len * lp).toFixed(1)})`);
    s.lead.style.width = "1px";
    // card: springs in from the right, leaves right
    fx(s.card, clamp(ca * 2) * (1 - clamp(ex * 1.3)), (1 - clamp(ca * 1.4)) * 10 + ex * 10,
      `translate(${((1 - ca) * 220 + ex * 260).toFixed(1)}px,${((1 - ca) * 30).toFixed(1)}px) rotate(${((1 - ca) * 4).toFixed(2)}deg) scale(${(0.94 + 0.06 * ca).toFixed(4)})`);
    // touch path: rest -> chip L -> button
    const chipL = [592 + 22 + 3 * (332 - 30) / 4 * 0 + (332 - 30) / 4 * 2 + 20 + (332 - 30) / 8, 1130 + 22 + 150 + 20 + 26 + 12 + 29];
    const btnP = [592 + 188 + 40, 1130 + 22 + 150 + 20 + 26 + 12 + 58 + 16 + 38];
    const m1 = ioCubic(clamp((lt - 0.16) / 0.18)), m2 = ioCubic(clamp((lt - 0.4) / 0.2));
    const start = [900, 1640];
    const tp = [lerp(lerp(start[0], chipL[0], m1), btnP[0], m2), lerp(lerp(start[1], chipL[1], m1), btnP[1], m2)];
    const press = (t0) => Math.sin(Math.PI * clamp((lt - t0) / 0.12));
    const pr = Math.max(press(0.33), press(0.6));
    const ta = clamp((lt - 0.14) / 0.08) * (1 - clamp((lt - 0.78) / 0.12));
    fx(s.touch, ta * (1 - ex), 0, `translate(${tp[0].toFixed(1)}px,${tp[1].toFixed(1)}px) scale(${(1 - 0.22 * pr).toFixed(3)})`);
    // size L selected
    const sel = spring(lt - 0.36, 0.62, 20);
    s.chips.forEach((c, i) => {
      const f = c.firstElementChild, t = c.lastElementChild;
      const on = i === 2;
      f.style.transform = `scale(${on ? clamp(sel, 0, 1.2).toFixed(3) : 0})`;
      t.style.color = on && sel > 0.5 ? "#FFF7F0" : "var(--ink)";
      c.style.borderColor = on && sel > 0.5 ? "transparent" : "rgba(42,11,20,.16)";
    });
    txt(s.sz, sel > 0.5 ? "L · IN STOCK" : "—");
    // button tap: press, ripple, label swap, tick draw
    const tap = lt - 0.62;
    const bs = 1 - 0.04 * press(0.6);
    s.btn.style.transform = `scale(${bs.toFixed(4)})`;
    const rr = oCubic(clamp(tap / 0.4));
    s.rip.style.transform = `scale(${(rr * 1.3).toFixed(3)})`; s.rip.style.opacity = (tap > 0 ? 1 - rr : 0).toFixed(3);
    const sw = oCubic(clamp((tap - 0.06) / 0.18));
    fx(s.l1, 1 - sw, 0, `translateY(${(-26 * sw).toFixed(1)}px)`);
    fx(s.l2, sw, 0, `translateY(${(26 * (1 - sw)).toFixed(1)}px)`);
    s.ck.setAttribute("stroke-dashoffset", (26 * (1 - oCubic(clamp((tap - 0.12) / 0.2)))).toFixed(2));
    // bag counter 0 -> 1 in ember
    const bp = spring(lt - 0.72, 0.42, 22);
    const added = lt >= 0.72;
    txt(s.cnt, added ? "1" : "0");
    s.cnt.style.background = added ? "#FF5A1F" : "#C9A3AA";
    s.cnt.style.transform = `scale(${added ? (0.4 + 0.6 * bp).toFixed(3) : 1})`;
  },
});
