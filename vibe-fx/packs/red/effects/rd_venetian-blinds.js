// Venetian Blinds: lacquered oxblood slats tilt shut across the frame, carry a "Look Nº 02" title, then tilt open on the next look.
FX.def("rd_venetian-blinds", {
  name: "Venetian Blinds", cat: "frame",
  desc: "Lacquered oxblood blinds tilt shut across the whole frame slat by slat, carry an ivory 'Look Nº 02' title for a beat, then tilt open on a tighter, richer second look.",
  use: "Outfit changes, chapter breaks and 'next look' moments in fashion edits: a transition that feels like a showroom, not a wipe.",
  needs: ["head"],
  params: { title: "Look", num: "02", kicker: "The next look", foot: "Rouge Noir · AW 27" },
  pre: 0.0, post: 0.04,
  sfx: [["pv-swipe", 0.0, -17, -0.2], ["pv-tick", 0.2, -22], ["pv-thump", 0.3, -15], ["pv-swipe", 0.6, -18, 0.2], ["pv-shimmer", 0.82, -22]],
  setup(L) {
    const P = this.params, N = 16, h = 1920 / N;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // the title printed across the closed slats (each slat shows its own slice)
    const art = `<div style="position:absolute;left:0;top:0;width:1080px;height:1920px;">
      <div style="position:absolute;left:0;width:1080px;top:792px;text-align:center;font:500 24px var(--mono);letter-spacing:.42em;text-transform:uppercase;color:rgba(242,237,227,.62)">${P.kicker}</div>
      <div style="position:absolute;left:0;width:1080px;top:836px;text-align:center;font:400 250px/1 var(--serif);letter-spacing:-.02em;color:#F2EDE3;white-space:nowrap">${P.title} <i style="color:#E6CF9F">Nº&thinsp;${P.num}</i></div>
      <div style="position:absolute;left:390px;width:300px;top:1128px;height:1px;background:rgba(242,237,227,.35)"></div>
      <div style="position:absolute;left:0;width:1080px;top:1152px;text-align:center;font:500 22px var(--mono);letter-spacing:.32em;text-transform:uppercase;color:rgba(242,237,227,.5)">${P.foot}</div></div>`;
    const slats = [];
    for (let i = 0; i < N; i++) {
      const s = el("div", "abs", root);
      s.style.cssText = `left:-20px;top:${(i * h).toFixed(2)}px;width:1120px;height:${(h + 0.6).toFixed(2)}px;overflow:hidden;transform-origin:50% 50%;backface-visibility:visible;`;
      const face = el("div", "abs", s);
      face.style.cssText = "inset:0;background:linear-gradient(180deg,#4A0D16 0%,#36080F 46%,#26050A 100%);";
      const t = el("div", "abs", s); t.style.cssText = `left:20px;top:${(-i * h).toFixed(2)}px;width:1080px;height:1920px;`; t.innerHTML = art;
      const hi = el("div", "abs", s); hi.style.cssText = "left:0;right:0;top:0;height:2px;background:linear-gradient(90deg,rgba(242,237,227,.05),rgba(242,237,227,.26) 50%,rgba(242,237,227,.05));";
      const lo = el("div", "abs", s); lo.style.cssText = "left:0;right:0;bottom:0;height:3px;background:rgba(12,0,3,.75);";
      const sh = el("div", "abs", s); sh.style.cssText = "inset:0;background:#0E0204;";
      slats.push({ s, sh, hi });
    }
    // ladder cords
    const cords = [214, 866].map(x => { const c = el("div", "abs", root);
      c.style.cssText = `left:${x}px;top:0;width:2px;height:1920px;background:linear-gradient(180deg,rgba(242,237,227,.0),rgba(242,237,227,.28) 12%,rgba(242,237,227,.28) 88%,rgba(242,237,227,0));`; return c; });
    // editorial tag for the new look
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:420px;font:500 22px/1.75 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--ivory);white-space:nowrap;";
    tag.innerHTML = `<div style="width:56px;height:1px;background:var(--champagne);margin-bottom:18px"></div>Look Nº&thinsp;${P.num}<br><span style="color:rgba(242,237,227,.6)">Ivory · Ink</span>`;
    return { root, slats, cords, tag, N };
  },
  frame(k, L, s) {
    const lt = k.lt, N = s.N, end = lt >= k.d;
    // phase timings
    const T_CLOSE = 0.02, T_OPEN = 0.6, STG = 0.012, DUR = 0.3;
    let anyVis = false;
    s.slats.forEach((o, i) => {
      const ci = clamp((lt - T_CLOSE - i * STG) / DUR), oi = clamp((lt - T_OPEN - i * STG) / DUR);
      // closing: 86deg (edge on) -> 0 ; opening: 0 -> -86deg
      const ang = oi > 0 ? -86 * ioCubic(oi) : 86 * (1 - oCubic(ci));
      const visible = !end && lt >= T_CLOSE + i * STG - 0.02 && oi < 1;
      vis(o.s, visible);
      if (!visible) return;
      anyVis = true;
      const rad = Math.abs(ang) * Math.PI / 180;
      o.s.style.transform = `perspective(1600px) rotateX(${ang.toFixed(2)}deg)`;
      o.s.style.opacity = clamp(ci * 6).toFixed(3);
      // light from above: tilted slats fall into shade
      o.sh.style.opacity = (0.05 + 0.66 * Math.sin(rad)).toFixed(3);
      o.hi.style.opacity = (1 - Math.sin(rad) * 0.7).toFixed(3);
    });
    const cordA = Math.min(clamp(lt / 0.12), 1 - clamp((lt - T_OPEN - 0.18) / 0.2));
    s.cords.forEach(c => { c.style.opacity = (end ? 0 : cordA).toFixed(3); });
    // the next look: revealed behind the opening slats, a tighter framing and a richer grade; hard cut back at t1
    const look = lt > T_OPEN - 0.05 && !end;
    if (look) {
      const drift = ioSine(clamp((lt - T_OPEN) / (k.d - T_OPEN)));
      const [hx, ht, , hc] = k.head;
      L.cam({ s: 1.42 + 0.04 * drift, ox: hx, oy: ht + 200, y: 90 });
      L.video({ filter: "contrast(1.1) saturate(1.12) brightness(0.96)" });
    }
    const ta = clamp((lt - 0.86) / 0.22);
    fx(s.tag, end ? 0 : oCubic(ta), (1 - oCubic(ta)) * 6, `translateY(${((1 - oExpo(ta)) * 20).toFixed(1)}px)`);
  },
});
