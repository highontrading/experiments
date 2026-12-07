// Title Card Dive: black bars close into a cinematic title card whose letters are windows onto the shot; the camera dives through the I.
FX.def("title-card-dive", {
  name: "Title Card Dive", cat: "text",
  desc: "Black bars slam shut into a cinematic title card where the huge serif letters are cut-out windows onto the live shot; the camera then dives straight through one letter and lands back in the scene.",
  use: "Chapter openers, new sections, or the big reveal of a topic or product name.",
  needs: [],
  params: { word: "EDIT", over: "CHAPTER 11", under: "a film made in code" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.05, -13], ["pv-shimmer", 0.16, -22], ["pv-riser", 0.36, -20], ["pv-whoosh", 0.6, -14], ["impact", 0.9, -20]],
  setup(L) {
    const P = this.params;
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "1080"); svg.setAttribute("height", "1920"); svg.setAttribute("viewBox", "0 0 1080 1920");
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    svg.innerHTML = `<defs><mask id="tcd-m" maskUnits="userSpaceOnUse" x="-100000" y="-100000" width="200000" height="200000">
        <rect x="-100000" y="-100000" width="200000" height="200000" fill="#fff"/>
        <g class="mg"><text class="mt" x="540" y="1060" text-anchor="middle" fill="#000" style="font-family:DMSerif;font-size:330px;letter-spacing:6px">${P.word}</text></g></mask>
        <linearGradient id="tcd-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient></defs>
      <g class="bars"><rect class="b1" x="-10" y="0" width="1100" height="960" fill="#0A0A0B" mask="url(#tcd-m)"/>
        <rect class="b2" x="-10" y="960" width="1100" height="960" fill="#0A0A0B" mask="url(#tcd-m)"/></g>
      <g class="og"><text x="540" y="1060" text-anchor="middle" fill="none" stroke="rgba(242,237,227,.55)" stroke-width="1.4" vector-effect="non-scaling-stroke" style="font-family:DMSerif;font-size:330px;letter-spacing:6px">${P.word}</text></g>
      <text class="meas" x="540" y="1060" text-anchor="middle" fill="none" style="font-family:DMSerif;font-size:330px;letter-spacing:6px">${P.word}</text>
      <g class="hl" fill="none" stroke="rgba(242,237,227,.22)" stroke-width="1.2"><line x1="160" x2="920" y1="708" y2="708"/><line x1="160" x2="920" y1="1180" y2="1180"/></g>`;
    L.OV.appendChild(svg);
    const over = el("div", "abs", L.OV);
    over.style.cssText = "left:0;width:1080px;top:740px;text-align:center;font:500 24px var(--mono);letter-spacing:.42em;color:var(--ember);white-space:nowrap";
    over.textContent = P.over;
    const under = el("div", "abs serif", L.OV);
    under.style.cssText += ";left:0;width:1080px;top:1100px;text-align:center;font-size:58px;font-style:italic;color:var(--ivory);white-space:nowrap";
    under.textContent = P.under;
    const q = (c) => svg.querySelector(c);
    return { svg, over, under, og: q(".og"), ot: q(".og text"), mg: q(".mg"), mt: q(".mt"), meas: q(".meas"), b1: q(".b1"), b2: q(".b2"), hl: q(".hl"), P };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // 1) bars slam shut (letters already cut out of them)
    const shut = oExpo(clamp(lt / 0.2));
    // 2) dive: exponential zoom through the I, footage counter-zooms out of a push
    const dp = clamp((lt - 0.62) / 0.36);
    const S = Math.exp(Math.log(90) * Math.pow(dp, 2.2));
    const done = dp >= 1;
    vis(s.svg, !done); vis(s.over, !done); vis(s.under, !done);
    if (!done) {
      L.hud(lt < 0.6 ? "min" : "full");
      s.b1.setAttribute("y", (-960 * (1 - shut)).toFixed(1));
      s.b2.setAttribute("y", (960 + 960 * (1 - shut)).toFixed(1));
      // letters: tracking tightens as the card settles, slow push during the hold
      const tr = oQuint(clamp((lt - 0.06) / 0.5));
      const ls = lerp(60, 6, tr);
      s.mt.style.letterSpacing = ls.toFixed(2) + "px"; s.ot.style.letterSpacing = ls.toFixed(2) + "px"; s.meas.style.letterSpacing = ls.toFixed(2) + "px";
      const hold = 1 + 0.05 * ioSine(clamp((lt - 0.1) / 0.55));
      // dive point: centre of the I stem
      let cx = 540, cy = 960;
      try { const b = s.meas.getExtentOfChar(s.P.word.indexOf("I")); cx = b.x + b.width / 2; cy = b.y + b.height * 0.58; } catch (e) {}
      const sc = hold * S;
      s.mg.setAttribute("transform", `translate(${cx.toFixed(2)} ${cy.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${(-cx).toFixed(2)} ${(-cy).toFixed(2)})`);
      s.og.setAttribute("transform", s.mg.getAttribute("transform"));
      s.og.style.opacity = (shut * (1 - clamp(dp * 4))).toFixed(3);
      // labels and hairlines: in with the card, out as the dive starts
      const la = clamp((lt - 0.16) / 0.22) * (1 - clamp((lt - 0.58) / 0.08));
      fx(s.over, la, 0, `translateY(${((1 - la) * -12).toFixed(1)}px)`);
      fx(s.under, la, (1 - la) * 6, `translateY(${((1 - la) * 14).toFixed(1)}px)`);
      s.hl.style.opacity = la.toFixed(3);
      s.hl.setAttribute("transform", `translate(540 0) scale(${(0.4 + 0.6 * oExpo(clamp((lt - 0.12) / 0.4))).toFixed(4)} 1) translate(-540 0)`);
    }
    // footage: pushed in and darkened behind the letters, released as we fly through
    const push = 1 - ioCubic(dp);
    const pre = oCubic(clamp(lt / 0.3));
    L.cam({ s: 1 + 0.22 * push * pre, blur: 5 * Math.sin(Math.PI * dp) });
    L.video({ filter: `brightness(${(1 + 0.35 * push * pre).toFixed(3)}) contrast(${(1 + 0.06 * push * pre).toFixed(3)})` });
  },
});
