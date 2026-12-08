// Pairing Card: an earbuds pairing sheet springs up from the bottom, battery rings fill, Connect is tapped.
FX.def("pu_pairing-card", {
  name: "Pairing Card", cat: "ui",
  desc: "A violet glass pairing sheet springs up from the bottom with a hand-drawn pair of pearl earbuds and their case, three battery rings count up, and the Connect button is tapped into a saffron-checked Connected.",
  use: "Gear and tech mentions, 'we're synced', collabs or any 'connected' moment; swap the product name.",
  needs: [],
  params: { product: "Vibe Buds", edition: "Pro · Velvet edition", levels: [86, 84, 62] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-pop", 0.2, -20, -0.2], ["pv-tick", 0.3, -24], ["pv-tick2", 0.42, -24], ["pv-tick", 0.54, -24], ["pv-click", 0.66, -15], ["pv-chime", 0.72, -16], ["pv-whoosh", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:90px;top:1080px;width:900px;height:490px;border-radius:56px;background:linear-gradient(180deg,rgba(40,31,86,.78),rgba(20,15,48,.86));border:1px solid rgba(245,241,250,.16);backdrop-filter:blur(30px) saturate(1.3);-webkit-backdrop-filter:blur(30px) saturate(1.3);box-shadow:0 40px 90px rgba(8,4,28,.6),0 10px 28px rgba(8,4,28,.4),inset 0 1px 0 rgba(255,255,255,.1);overflow:hidden;";
    const ringSvg = (i) => `<div class="rg" style="position:relative;width:118px;height:118px">
      <svg width="118" height="118" viewBox="0 0 118 118" style="position:absolute;left:0;top:0;transform:rotate(-90deg)">
        <circle cx="59" cy="59" r="50" fill="none" stroke="rgba(185,168,242,.16)" stroke-width="8"/>
        <circle class="arc" cx="59" cy="59" r="50" fill="none" stroke="${i === 2 ? "#DCD3F0" : "#B9A8F2"}" stroke-width="8" stroke-linecap="round" stroke-dasharray="314.16" stroke-dashoffset="314.16"/></svg>
      <div class="pc" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 30px var(--sans);color:var(--ivory);letter-spacing:-.01em">0%</div></div>
      <div style="margin-top:12px;text-align:center;font:500 20px var(--mono);letter-spacing:.2em;color:var(--muted)">${["LEFT", "RIGHT", "CASE"][i]}</div>`;
    card.innerHTML = `
      <div style="position:absolute;left:-120px;top:-180px;width:560px;height:460px;border-radius:50%;background:radial-gradient(closest-side,rgba(185,168,242,.22),rgba(185,168,242,0))"></div>
      <div style="position:absolute;left:44px;top:36px;display:flex;align-items:center;gap:14px;font:500 21px var(--mono);letter-spacing:.22em;color:var(--muted)">
        <svg width="18" height="26" viewBox="0 0 18 26"><path d="M2 7 L15 19 L9 24 V2 L15 7 L2 19" fill="none" stroke="#DCD3F0" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>NEARBY · PAIRING</div>
      <div style="position:absolute;right:36px;top:28px;width:52px;height:52px;border-radius:50%;background:rgba(245,241,250,.08);display:flex;align-items:center;justify-content:center">
        <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 3 L15 15 M15 3 L3 15" stroke="#DCD3F0" stroke-width="2.4" stroke-linecap="round"/></svg></div>
      <div class="art" style="position:absolute;left:30px;top:92px;width:310px;height:250px">
        <svg width="310" height="250" viewBox="0 0 310 250">
          <defs>
            <linearGradient id="pcPearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#E9E3F6"/><stop offset="1" stop-color="#B7ABD9"/></linearGradient>
            <linearGradient id="pcCase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF9FE"/><stop offset=".6" stop-color="#E4DDF3"/><stop offset="1" stop-color="#BDB0DE"/></linearGradient>
            <radialGradient id="pcShadow"><stop offset="0" stop-color="#08041C" stop-opacity=".55"/><stop offset="1" stop-color="#08041C" stop-opacity="0"/></radialGradient>
          </defs>
          <ellipse cx="155" cy="226" rx="120" ry="14" fill="url(#pcShadow)"/>
          <g class="case">
            <rect x="85" y="118" width="140" height="102" rx="40" fill="url(#pcCase)"/>
            <path d="M88 150 H222" stroke="rgba(110,91,214,.35)" stroke-width="1.6"/>
            <rect x="148" y="160" width="14" height="5" rx="2.5" fill="#FFB547"/>
            <path d="M100 126 Q155 116 210 126" stroke="#FFFFFF" stroke-opacity=".9" stroke-width="2" fill="none"/>
          </g>
          <g class="budL">
            <rect x="-11" y="0" width="22" height="78" rx="11" fill="url(#pcPearl)"/>
            <ellipse cx="0" cy="-6" rx="27" ry="31" fill="url(#pcPearl)"/>
            <ellipse cx="-9" cy="-12" rx="11" ry="13" fill="#2A2160" opacity=".85"/>
            <ellipse cx="8" cy="-18" rx="7" ry="5" fill="#FFFFFF" opacity=".9"/>
          </g>
          <g class="budR">
            <rect x="-11" y="0" width="22" height="78" rx="11" fill="url(#pcPearl)"/>
            <ellipse cx="0" cy="-6" rx="27" ry="31" fill="url(#pcPearl)"/>
            <ellipse cx="9" cy="-12" rx="11" ry="13" fill="#2A2160" opacity=".85"/>
            <ellipse cx="-8" cy="-18" rx="7" ry="5" fill="#FFFFFF" opacity=".9"/>
          </g>
        </svg></div>
      <div style="position:absolute;left:360px;top:88px;font:400 66px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em">${P.product.split(" ")[0]} <i>${P.product.split(" ").slice(1).join(" ")}</i></div>
      <div style="position:absolute;left:362px;top:162px;font:500 25px var(--sans);color:var(--muted)">${P.edition}</div>
      <div class="rings" style="position:absolute;left:356px;top:212px;display:flex;gap:34px">
        <div>${ringSvg(0)}</div><div>${ringSvg(1)}</div><div>${ringSvg(2)}</div></div>
      <div class="btn" style="position:absolute;left:40px;right:40px;top:376px;height:84px;border-radius:999px;background:#F5F1FA;display:flex;align-items:center;justify-content:center;gap:16px;font:700 30px var(--sans);color:#161130;box-shadow:0 12px 30px rgba(8,4,28,.35)">
        <span class="chk" style="display:none;width:34px;height:34px;border-radius:50%;background:#FFB547;align-items:center;justify-content:center">
          <svg width="18" height="14" viewBox="0 0 18 14"><path class="ck" d="M2 7.5 L7 12 L16 2" fill="none" stroke="#161130" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="22" stroke-dashoffset="22"/></svg></span>
        <span class="bt">Connect</span></div>`;
    const q = (c) => card.querySelector(c);
    return { card, art: q(".art"), budL: q(".budL"), budR: q(".budR"), cas: q(".case"),
      arcs: [...card.querySelectorAll(".arc")], pcs: [...card.querySelectorAll(".pc")], rgs: [...card.querySelectorAll(".rings > div")],
      btn: q(".btn"), bt: q(".bt"), chk: q(".chk"), ck: q(".ck") };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const sp = spring(lt, 0.72, 13);
    const ex = k.out(0.2, iCubic);
    const y = (1 - sp) * 620 + ex * 640;
    fx(s.card, clamp(lt / 0.06) * (1 - iQuad(ex)), ex * 6, `translateY(${y.toFixed(1)}px) scale(${(0.96 + 0.04 * Math.min(sp, 1.02)).toFixed(4)})`);
    s.card.style.transformOrigin = "450px 490px";
    // art: buds float out of the case
    const ap = spring(lt - 0.12, 0.55, 14);
    const fl = Math.sin(lt * 5.2);
    s.budL.setAttribute("transform", `translate(${(155 - 62 * ap).toFixed(1)},${(150 - 70 * ap + 4 * fl).toFixed(1)}) rotate(${(-22 * ap).toFixed(1)})`);
    s.budR.setAttribute("transform", `translate(${(155 + 62 * ap).toFixed(1)},${(150 - 70 * ap - 4 * fl).toFixed(1)}) rotate(${(22 * ap).toFixed(1)})`);
    s.budL.style.opacity = s.budR.style.opacity = clamp(ap * 3).toFixed(3);
    s.cas.setAttribute("transform", `translate(0,${(3 * Math.sin(lt * 4)).toFixed(1)})`);
    // battery rings fill in a stagger, with counters
    P.levels.forEach((lv, i) => {
      const rp = oQuint(clamp((lt - 0.24 - i * 0.08) / 0.4));
      const v = lv * rp;
      s.arcs[i].setAttribute("stroke-dashoffset", (314.16 * (1 - v / 100)).toFixed(2));
      txt(s.pcs[i], `${Math.round(v)}%`);
      const ri = spring(lt - 0.18 - i * 0.05, 0.6, 16);
      fx(s.rgs[i], clamp(ri * 2), 0, `translateY(${((1 - ri) * 30).toFixed(1)}px)`);
    });
    // button press -> connected
    const press = Math.sin(clamp((lt - 0.64) / 0.12) * Math.PI);
    const done = lt > 0.7;
    s.btn.style.transform = `scale(${(1 - 0.05 * press).toFixed(4)})`;
    txt(s.bt, done ? "Connected" : "Connect");
    vis(s.chk, done, "flex");
    if (done) { const cp = oCubic(clamp((lt - 0.7) / 0.18)); s.ck.setAttribute("stroke-dashoffset", (22 * (1 - cp)).toFixed(2));
      s.chk.style.transform = `scale(${(0.5 + 0.5 * spring(lt - 0.7, 0.5, 18)).toFixed(3)})`; }
    s.btn.style.background = done ? "rgba(245,241,250,.94)" : "#F5F1FA";
  },
});
