// Weather Widget: an oxblood glass weather card rises in; a champagne sun turns behind a drifting ivory cloud while the temperature rolls up like an odometer.
FX.def("rd_weather-widget", {
  name: "Weather Widget", cat: "ui",
  desc: "A smoked-oxblood glass weather card rises in: a champagne sun turns its rays behind a drifting ivory cloud, the serif temperature rolls up digit by digit and the evening forecast ticks in beneath.",
  use: "Location, mood and 'today in…' beats, travel vlogs, or any line about the weather, the season or the vibe.",
  needs: [],
  params: { city: "Paris", from: 12, to: 24, cond: "Clear", sub: "golden hour", hi: 26, lo: 14 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glass", 0.0, -16], ["pv-glow", 0.1, -21], ["pv-tick", 0.2, -24], ["pv-tick2", 0.3, -24], ["pv-tick", 0.4, -24], ["pv-tick2", 0.5, -24], ["pv-chime", 0.62, -20], ["pv-whoosh", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const X = 72, Y = 1070, W = 620, H = 452;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += `;left:${X}px;top:${Y}px;width:${W}px;height:${H}px;border-radius:34px;background:linear-gradient(160deg,rgba(52,10,16,.66),rgba(18,3,6,.72));overflow:hidden;`;
    const col = (id) => `<span class="col" data-c="${id}" style="display:inline-block;height:176px;overflow:hidden;vertical-align:top"><span class="strip" style="display:block">${[0,1,2,3,4,5,6,7,8,9,0].map(n => `<span style="display:block;height:176px">${n}</span>`).join("")}</span></span>`;
    const sun = `<svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="4.2" fill="#F2EDE3"/>${[...Array(8)].map((_, i) => { const a = i * Math.PI / 4;
      return `<line x1="${10 + Math.cos(a) * 6.6}" y1="${10 + Math.sin(a) * 6.6}" x2="${10 + Math.cos(a) * 8.8}" y2="${10 + Math.sin(a) * 8.8}" stroke="#F2EDE3" stroke-width="1.4" stroke-linecap="round"/>`; }).join("")}</svg>`;
    const moon = `<svg width="20" height="20" viewBox="0 0 20 20"><path d="M13.5 3.2A7 7 0 1 0 16.8 14 5.6 5.6 0 0 1 13.5 3.2z" fill="#F2EDE3"/></svg>`;
    const hours = [["Now", sun, P.to], ["19h", sun, P.to - 1], ["20h", moon, P.to - 3], ["21h", moon, P.to - 5], ["22h", moon, P.to - 7]];
    const big = (svg) => svg.replace('width="20" height="20"', 'width="26" height="26"');
    card.innerHTML = `
      <div style="position:absolute;left:40px;top:34px;display:flex;align-items:center;gap:12px;font:600 21px var(--mono);letter-spacing:.26em;color:var(--ivory);text-transform:uppercase">
        <svg width="16" height="22" viewBox="0 0 16 22"><path d="M8 1a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7z" fill="none" stroke="#F2EDE3" stroke-width="1.6"/><circle cx="8" cy="8" r="2.4" fill="#F2EDE3"/></svg>${P.city}</div>
      <div style="position:absolute;right:40px;top:36px;font:500 20px var(--mono);letter-spacing:.22em;color:rgba(242,237,227,.55);text-transform:uppercase">Tue · 18:42</div>
      <div class="temp" style="position:absolute;left:30px;top:74px;height:176px;font:400 176px/176px var(--serif);letter-spacing:-.03em;color:var(--ivory);white-space:nowrap;font-variant-numeric:tabular-nums">${col("t")}${col("u")}<span style="display:inline-block;vertical-align:top">°</span></div>
      <div style="position:absolute;left:40px;top:252px;font:400 40px var(--serif);color:var(--ivory)">${P.cond} · <i>${P.sub}</i></div>
      <div style="position:absolute;right:40px;top:262px;font:500 20px var(--mono);letter-spacing:.18em;color:rgba(242,237,227,.6)">H ${P.hi}°&nbsp;&nbsp;L ${P.lo}°</div>
      <div style="position:absolute;left:40px;right:40px;top:312px;height:1px;background:rgba(242,237,227,.14)"></div>
      <div class="hrs" style="position:absolute;left:40px;right:40px;top:330px;display:flex;justify-content:space-between">
        ${hours.map(([h, ic, t]) => `<div class="hr" style="width:84px;display:flex;flex-direction:column;align-items:center;gap:10px;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(242,237,227,.55)"><span style="text-transform:uppercase">${h}</span>${big(ic)}<span style="font:600 26px 'Inter Display',Inter,var(--sans);letter-spacing:0;color:var(--ivory)">${t}°</span></div>`).join("")}</div>`;
    // the glyph: a champagne sun with turning rays, an ivory cloud drifting across it
    const gl = el("div", "abs", card);
    gl.style.cssText = "left:372px;top:70px;width:210px;height:180px;";
    gl.innerHTML = `<svg width="210" height="180" viewBox="0 0 210 180" style="overflow:visible">
      <defs><radialGradient id="wwSun" cx="40%" cy="38%" r="70%"><stop offset="0" stop-color="#F7EBCD"/><stop offset=".6" stop-color="#E6CF9F"/><stop offset="1" stop-color="#C9A46A"/></radialGradient>
      <radialGradient id="wwHalo"><stop offset="0" stop-color="rgba(230,207,159,.45)"/><stop offset="1" stop-color="rgba(230,207,159,0)"/></radialGradient>
      <linearGradient id="wwCloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF8F1"/><stop offset="1" stop-color="#E3DCCD"/></linearGradient></defs>
      <circle cx="120" cy="74" r="74" fill="url(#wwHalo)"/>
      <g class="rays" style="transform-origin:120px 74px">${[...Array(12)].map((_, i) => { const a = i * Math.PI / 6;
        return `<line x1="${120 + Math.cos(a) * 52}" y1="${74 + Math.sin(a) * 52}" x2="${120 + Math.cos(a) * 66}" y2="${74 + Math.sin(a) * 66}" stroke="#E6CF9F" stroke-width="4" stroke-linecap="round"/>`; }).join("")}</g>
      <circle class="disc" cx="120" cy="74" r="38" fill="url(#wwSun)" style="transform-origin:120px 74px"/>
      <g class="cloud" style="filter:drop-shadow(0 12px 16px rgba(20,0,4,.45))"><path d="M48 150 h108 a30 30 0 0 0 0-60 a40 40 0 0 0-74-12 a28 28 0 0 0-34 34 a19 19 0 0 0 0 38z" fill="url(#wwCloud)"/></g></svg>`;
    return { card, gl, rays: gl.querySelector(".rays"), disc: gl.querySelector(".disc"), cloud: gl.querySelector(".cloud"),
      cols: [...card.querySelectorAll(".strip")], hrs: [...card.querySelectorAll(".hr")] };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    const a = spring(lt, 0.72, 14), ex = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(lt / 0.1), 1 - ex), (1 - clamp(lt / 0.16)) * 10 + ex * 8,
      `translateY(${((1 - a) * 150 + ex * 60).toFixed(1)}px) scale(${(0.95 + 0.05 * a).toFixed(4)})`);
    // odometer roll: units spin continuously, tens turn over only as units pass 9 -> 0
    const v = lerp(P.from, P.to, ioCubic(clamp((lt - 0.12) / 0.56)));
    const u = v % 10, tns = Math.floor(v / 10) + clamp((u - 9));
    s.cols[1].style.transform = `translateY(${(-u * 176).toFixed(1)}px)`;
    s.cols[0].style.transform = `translateY(${(-(tns % 10) * 176).toFixed(1)}px)`;
    // glyph
    const sa = spring(lt - 0.06, 0.55, 13);
    s.disc.style.transform = `scale(${(0.4 + 0.6 * sa).toFixed(4)})`;
    s.rays.style.transform = `rotate(${(lt * 40 + (1 - sa) * -90).toFixed(2)}deg) scale(${(0.6 + 0.4 * sa).toFixed(4)})`;
    s.rays.style.opacity = clamp(sa).toFixed(3);
    const cd = oCubic(clamp((lt - 0.1) / 0.5));
    s.cloud.setAttribute("transform", `translate(${((1 - cd) * 120 - lt * 14).toFixed(1)} 0)`);
    s.cloud.style.opacity = clamp(cd * 1.6).toFixed(3);
    // forecast row ticks in
    s.hrs.forEach((h, i) => { const q = clamp((lt - 0.36 - i * 0.05) / 0.22);
      fx(h, oCubic(q), 0, `translateY(${((1 - oExpo(q)) * 14).toFixed(1)}px)`); });
  },
});
