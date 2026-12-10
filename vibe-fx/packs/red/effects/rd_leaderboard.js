// Leaderboard: an oxblood glass ranking card; his row lifts off the table and climbs past three rivals to Nº 1,
// the score counting up as it goes, then a champagne crown lands on it.
FX.def("rd_leaderboard", {
  name: "Leaderboard", cat: "data",
  desc: "A dark glass ranking table settles over the floor; his row lifts off the table and climbs past three rivals to Nº 1 while his score counts up, then a champagne crown lands on it.",
  use: "Wins, rankings, 'top of the charts' and comeback beats: any moment that says he just took first place.",
  needs: ["head"],
  params: { title: "Weekly ranking", me: "@rouge.noir", rivals: "@maison.vale|@noir.atelier|@studio.lune|@vanta.club" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-tick2", 0.38, -21, 0.1], ["pv-tick2", 0.52, -20, 0.1], ["pv-tick2", 0.66, -19, 0.1], ["pv-chime", 0.78, -15], ["pv-whoosh", 1.02, -22]],
  setup(L) {
    const P = this.params, riv = P.rivals.split("|");
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:84px;top:1036px;width:872px;height:516px;border-radius:30px;overflow:hidden;";
    card.innerHTML = `<div style="position:absolute;left:40px;right:40px;top:34px;display:flex;justify-content:space-between;align-items:center">
        <div style="font:500 22px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory)">${P.title}</div>
        <div style="font:500 20px var(--mono);letter-spacing:.22em;color:var(--muted);display:flex;align-items:center;gap:12px">
          <span style="width:9px;height:9px;border-radius:50%;background:var(--champagne);display:inline-block"></span>LIVE · WK 49</div></div>
      <div style="position:absolute;left:40px;right:40px;top:86px;height:1px;background:var(--hair)"></div>`;
    const rowsBox = el("div", "abs", card);
    rowsBox.style.cssText = "left:24px;top:104px;width:824px;height:390px;";
    const data = [
      { h: riv[0], sc: 98420 }, { h: riv[1], sc: 96115 }, { h: riv[2], sc: 91870 }, { h: P.me, sc: 88260, me: true }, { h: riv[3], sc: 84905 }];
    const RH = 78;
    const rows = data.map((d, i) => {
      const r = el("div", "abs", rowsBox);
      r.style.cssText = `left:0;top:0;width:824px;height:${RH - 8}px;border-radius:18px;display:flex;align-items:center;padding:0 24px 0 16px;gap:22px;transform-origin:50% 50%;`;
      const ini = d.h.replace("@", "").slice(0, 2).toUpperCase();
      r.innerHTML = `<div class="rk" style="width:62px;font:500 26px var(--mono);letter-spacing:.06em;color:var(--muted);text-align:center"></div>
        <div class="av" style="width:48px;height:48px;border-radius:50%;flex:none;${d.me ? "background-color:#2A060B;" : "background:linear-gradient(160deg,#6E101B,#2A060B);"}display:flex;align-items:center;justify-content:center;font:600 17px var(--sans);color:var(--bone);letter-spacing:.04em;box-shadow:inset 0 0 0 1px rgba(242,237,227,.18)">${d.me ? "" : ini}</div>
        <div class="hn" style="flex:1;font:600 30px var(--sans);letter-spacing:-.005em;color:var(--ivory);white-space:nowrap">${d.h}${d.me ? `<span class="you" style="margin-left:14px;font:500 18px var(--mono);letter-spacing:.2em;padding:6px 10px;border-radius:8px;vertical-align:4px;background:var(--ink);color:var(--ivory)">YOU</span>` : ""}</div>
        <div class="cr" style="width:40px;height:30px;opacity:0"></div>
        <div class="sc" style="font:500 28px var(--mono);letter-spacing:.04em;color:var(--ivory);min-width:150px;text-align:right">${fmt(d.sc)}</div>`;
      return { r, d, rk: r.querySelector(".rk"), sc: r.querySelector(".sc"), av: r.querySelector(".av"), cr: r.querySelector(".cr"), hn: r.querySelector(".hn") };
    });
    const me = rows[3];
    me.cr.innerHTML = `<svg width="40" height="30" viewBox="0 0 34 26"><defs><linearGradient id="rdLbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6CF9F"/><stop offset="1" stop-color="#A9803F"/></linearGradient></defs><path d="M2 8 L9 16 L17 3 L25 16 L32 8 L29 23 H5 Z" fill="url(#rdLbG)" stroke="#7A5A26" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
    // his row sits on ivory paper while it climbs
    me.r.style.background = "var(--ivory)"; me.r.style.boxShadow = "0 18px 40px rgba(20,0,4,.45)";
    me.hn.style.color = "var(--ink)"; me.sc.style.color = "var(--ink)"; me.rk.style.color = "var(--ink)";
    const sheen = el("div", "abs", me.r);
    sheen.style.cssText = "left:0;top:0;width:180px;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.65),transparent);opacity:0;";
    me.r.style.overflow = "hidden";
    // stacking: his row on top
    rows.forEach((o, i) => o.r.style.zIndex = o.d.me ? 5 : 1);
    return { card, rows, me, sheen, RH };
  },
  frame(k, L, s) {
    const lt = k.lt, RH = s.RH;
    // card entrance / exit
    const a = spring(lt + 0.02, 0.78, 13), ex = k.out(0.2, iCubic);
    fx(s.card, clamp(a * 1.4) * (1 - ex), ex * 10, `translateY(${((1 - a) * 120 + ex * 80).toFixed(1)}px) scale(${(0.97 + 0.03 * a).toFixed(4)})`);
    // the climb: three swaps, each eased; c is his position (3 -> 0)
    const st = [0.32, 0.46, 0.6], dur = 0.2;
    const sw = st.map(t0 => ioCubic(clamp((lt - t0) / dur)));
    const c = 3 - sw[0] - sw[1] - sw[2];
    const lift = Math.min(1, clamp((lt - 0.24) / 0.1)) * (1 - clamp((lt - 0.84) / 0.16));
    s.rows.forEach((o, i) => {
      let pos = i;
      if (o.d.me) pos = c;
      else if (i < 3) pos = i + sw[2 - i];           // rival i is passed by swap (2 - i)
      const ein = oQuint(clamp((lt - 0.06 - i * 0.035) / 0.3));
      const y = pos * RH + (1 - ein) * 30;
      const sc = o.d.me ? 1 + 0.035 * lift : 1;
      const xo = o.d.me ? -6 * lift : 0;
      fx(o.r, ein, 0, `translate(${xo.toFixed(1)}px,${y.toFixed(2)}px) scale(${sc.toFixed(4)})`);
      const rank = Math.round(pos) + 1;
      txt(o.rk, String(rank).padStart(2, "0"));
      if (!o.d.me) o.r.style.background = "transparent";
    });
    // his score counts up as he climbs
    const sp = ioCubic(clamp((lt - 0.3) / 0.52));
    txt(s.me.sc, fmt(Math.round(lerp(88260, 99140, sp))));
    // crown lands at Nº 1
    const cr = spring(lt - 0.8, 0.5, 18);
    s.me.cr.style.opacity = clamp((lt - 0.8) / 0.06).toFixed(3);
    s.me.cr.style.transform = `translateY(${((1 - cr) * -26).toFixed(1)}px) scale(${(0.6 + 0.4 * cr).toFixed(3)})`;
    s.me.rk.style.color = lt > 0.8 ? "#9A7434" : "var(--ink)";
    // sheen sweeps the row on arrival
    const sh = clamp((lt - 0.8) / 0.32);
    s.sheen.style.opacity = (Math.sin(sh * Math.PI) * 0.9).toFixed(3);
    s.sheen.style.transform = `translateX(${lerp(-200, 860, ioCubic(sh)).toFixed(1)}px)`;
    // his face in the avatar
    const [hx, ht, hw, chin] = k.head, z = 0.3, cx = hx, cy = (ht + chin) / 2 + 4;
    L.frameEl(s.me.av);
    s.me.av.style.backgroundSize = `${(1080 * z).toFixed(1)}px ${(1920 * z).toFixed(1)}px`;
    s.me.av.style.backgroundPosition = `${(24 - cx * z).toFixed(1)}px ${(24 - cy * z).toFixed(1)}px`;
  },
});
