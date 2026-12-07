// Follower Counter: a glass profile card rises and its odometer digits spin (with real directional motion blur) up to a 1,000,000 milestone.
FX.def("follower-counter", {
  name: "Follower Counter", cat: "ui",
  desc: "A dark-glass profile card rises with avatar, handle and verified mark; its odometer digits spin up with directional motion blur, carry over column by column and lock on 1,000,000 as an ember milestone bar completes.",
  use: "Growth and milestone moments: follower counts, subscribers, sales or views ticking past a big round number.",
  needs: [],
  params: { handle: "vibe.fx", from: 986400, to: 1000000 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop2", 0.02, -16], ["pv-typing", 0.14, -24], ["pv-tick", 0.3, -24], ["pv-tick", 0.45, -23], ["pv-tick", 0.6, -22], ["pv-chime", 0.74, -14], ["pv-whoosh", 1.02, -22]],
  setup(L) {
    const P = { handle: "vibe.fx", from: 986400, to: 1000000 };
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:100px;top:1150px;width:860px;height:390px;padding:32px 40px;background:rgba(12,12,14,.7);";
    const NC = String(P.to).length;   // 7 digits
    const filt = [...Array(NC)].map((_, i) => `<filter id="fcB${i}" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur class="fb" stdDeviation="0 0"/></filter>`).join("");
    card.innerHTML = `<svg width="0" height="0" style="position:absolute">${filt}</svg>
      <div style="display:flex;align-items:center;gap:18px">
        <div style="width:68px;height:68px;border-radius:50%;padding:3px;background:linear-gradient(140deg,rgba(242,237,227,.7),rgba(242,237,227,.15))">
          <div style="width:100%;height:100%;border-radius:50%;background:linear-gradient(140deg,#2B2B2F,#151517);display:flex;align-items:center;justify-content:center;font:italic 400 36px var(--serif);color:var(--ivory)">v</div></div>
        <div style="font:600 32px var(--sans);color:var(--ivory)">${P.handle}</div>
        <svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 1.8l2.4 1.9 3-.3.9 2.9 2.6 1.6-1 2.9 1 2.9-2.6 1.6-.9 2.9-3-.3L12 22.2l-2.4-1.9-3 .3-.9-2.9-2.6-1.6 1-2.9-1-2.9 2.6-1.6.9-2.9 3 .3z" fill="#F2EDE3"/><path d="M7.8 12.3l2.8 2.8 5.6-5.8" fill="none" stroke="#0A0A0B" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div style="flex:1"></div>
        <div class="ms" style="font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted)">FOLLOWERS</div></div>
      <div class="odo" style="position:relative;margin-top:22px;height:150px;display:flex;align-items:flex-start;font:700 140px/150px var(--sans);letter-spacing:-.02em;color:var(--ivory);
        -webkit-mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent);mask-image:linear-gradient(180deg,transparent,#000 22%,#000 78%,transparent)"></div>
      <div style="position:absolute;left:40px;right:40px;bottom:40px">
        <div style="display:flex;justify-content:space-between;font:500 21px var(--mono);letter-spacing:.18em;color:var(--muted)"><span class="dl">+0 THIS WEEK</span><span>1M</span></div>
        <div style="margin-top:14px;height:4px;border-radius:2px;background:rgba(242,237,227,.1);overflow:hidden"><div class="bar" style="height:100%;transform-origin:0 50%;background:var(--ivory)"></div></div></div>`;
    const odo = card.querySelector(".odo");
    // build columns: most significant first, with comma separators
    const cols = [];
    for (let i = NC - 1; i >= 0; i--) {
      const c = el("div", "", odo); c.style.cssText = `position:relative;width:.6em;height:150px;overflow:hidden;filter:url(#fcB${i})`;
      const strip = el("div", "", c); strip.style.cssText = "position:absolute;left:0;top:0;width:100%;text-align:center;font-variant-numeric:tabular-nums";
      // the leading column shows nothing for 0 (no leading zeros), so the "1" rolls in from blank
      strip.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d, j) => `<div style="height:150px">${i === NC - 1 && (j === 0 || j === 10) ? "&nbsp;" : d}</div>`).join("");
      const col = { i, c, strip, lead: i === NC - 1 };
      cols.push(col);
      if (i > 0 && i % 3 === 0) { const cm = el("div", "", odo); cm.textContent = ","; cm.style.cssText = "width:.26em;text-align:center;color:var(--muted)"; col.comma = cm; }
    }
    const fb = [...card.querySelectorAll(".fb")];
    return { card, cols, fb, bar: card.querySelector(".bar"), dl: card.querySelector(".dl"), ms: card.querySelector(".ms"), odo, P };
  },
  frame(k, L, s) {
    const lt = k.lt, P = s.P;
    const V = (u) => lerp(P.from, P.to, oQuart(clamp((u - 0.12) / 0.62)));
    // odometer column position (0..10) with classic carry behaviour
    const pos = (v, i) => {
      if (i === 0) return v % 10;
      const p = Math.pow(10, i), low = v % p;
      return (Math.floor(v / p) % 10) + clamp(low - (p - 1));
    };
    const v = V(lt), v2 = V(lt + 1 / 30);
    s.cols.forEach(({ i, c, strip }) => {
      const a = pos(v, i), b = pos(v2, i);
      let sp = b - a; if (sp < -5) sp += 10;      // wrapped
      strip.style.transform = `translateY(${(-a * 150).toFixed(2)}px)`;
      if (c.parentNode && i === s.cols[0].i) {
        // leading digit column + its comma collapse while blank, so the number stays left-aligned
        const show = clamp(a);
        c.style.width = (0.6 * show).toFixed(3) + "em";
        const cm = s.cols[0].comma; if (cm) { cm.style.width = (0.26 * show).toFixed(3) + "em"; cm.style.opacity = show.toFixed(3); }
      }
      s.fb[i].setAttribute("stdDeviation", `0 ${Math.min(14, Math.abs(sp) * 150 * 0.1).toFixed(2)}`);
    });
    // entry / exit
    const sp = spring(lt - 0.02, 0.68, 14), ex = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(sp * 2), 1 - ex), ex * 10, `translateY(${((1 - sp) * 220 + ex * 120).toFixed(1)}px) scale(${(0.95 + 0.05 * sp).toFixed(4)})`);
    // milestone
    const done = lt >= 0.74;
    const prog = (v - P.from) / (P.to - P.from);
    s.bar.style.transform = `scaleX(${(0.62 + 0.38 * prog).toFixed(4)})`;
    s.bar.style.background = done ? "var(--ember)" : "var(--ivory)";
    txt(s.dl, `+${fmt(Math.round(v - P.from + 41200))} THIS WEEK`);
    txt(s.ms, done ? "MILESTONE" : "FOLLOWERS");
    s.ms.style.color = done ? "var(--ivory)" : "var(--muted)";
    const pulse = Math.sin(clamp((lt - 0.74) / 0.22) * Math.PI);
    s.odo.style.transform = `scale(${(1 + 0.035 * pulse).toFixed(4)})`;
    s.odo.style.transformOrigin = "0 50%";
    L.cam({ s: 1 + 0.02 * k.env(0.3, 0.2) });
  },
});
