// Velvet Curtain: wine velvet theatre curtains fall closed with an "Act I" title card, then part (the hems trail the
// rod, the folds gather tighter) to reveal him in a stage spot; the curtain then flies out.
FX.def("rd_velvet-curtain", {
  name: "Velvet Curtain", cat: "frame",
  desc: "Deep wine velvet theatre curtains drop closed over an 'Act I' title, then part with heavy, trailing hems and gathering folds to reveal him in a warm stage spotlight before the drape flies out.",
  use: "Openers, reveals and 'the moment you've been waiting for' beats: a premiere feel in one second.",
  needs: ["head"],
  params: { kicker: "Rouge Noir · Act I", title: "The <i>reveal</i>" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.17, -16], ["pv-swipe", 0.38, -17], ["pv-shimmer", 0.5, -21], ["pv-whip", 1.02, -21]],
  setup(L) {
    const P = this.params;
    const spot = el("div", "abs", L.IF);
    spot.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:0;width:1080px;top:820px;text-align:center;white-space:nowrap;";
    card.innerHTML = `<div class="k" style="font:500 22px var(--mono);letter-spacing:.42em;text-transform:uppercase;color:var(--champagne);margin-left:.42em">${P.kicker}</div>
      <div class="ln" style="width:64px;height:1px;background:rgba(242,237,227,.5);margin:30px auto 26px"></div>
      <div class="t" style="font:400 150px/1 var(--serif);letter-spacing:-.01em;color:var(--ivory)">${P.title}</div>`;
    return { cv, ctx: cv.getContext("2d"), card, spot };
  },
  frame(k, L, s) {
    const c = s.ctx, lt = k.lt;
    c.clearRect(0, 0, 1080, 1920);
    // timeline
    const drop = 1 - spring(lt + 0.02, 0.82, 13);               // 1 = flown out above, 0 = hanging
    const part = (lag) => ioCubic(clamp((lt - 0.4 - lag) / 0.46));
    const fly = iCubic(clamp((lt - (k.d - 0.22)) / 0.22));       // exit: the whole drape flies out
    const lift = drop * 2000 + fly * 2050;                       // y offset of the drape
    const gather = 175;                                          // width of each gathered panel when open
    const PEL = 118;                                             // pelmet height
    // draws one panel; inner(y) gives the inner edge x for a given y (before lift)
    const panel = (left, innerAt, folds) => {
      const outer = left ? -30 : 1110, NU = 120, NY = 14;
      for (let i = 0; i < NU; i++) {
        const u0 = i / NU, u1 = (i + 1.15) / NU;
        // cylindrical folds: soft highlight ridge, deep valley, velvet sheen near the ridge edge
        const um = u0 + 0.5 / NU, ph = (um + 0.035 * Math.sin(um * 9.1 + (left ? 0 : 2)) + 0.02 * Math.sin(um * 23.7)) * folds * Math.PI * 2;
        const cyl = 0.5 + 0.5 * Math.cos(ph);
        const sheen = Math.pow(Math.max(0, Math.cos(ph - 0.9)), 10);
        const v = Math.pow(cyl, 1.6) * 0.8 + sheen * 0.35;
        const r = Math.round(lerp(16, 150, v)), g = Math.round(lerp(2, 26, v)), b = Math.round(lerp(6, 38, v));
        c.fillStyle = `rgb(${r},${g},${b})`;
        c.beginPath();
        for (let j = 0; j <= NY; j++) { const y = -40 + j * (2000 / NY), ix = innerAt(y); c.lineTo(lerp(outer, ix, u0), y - lift); }
        for (let j = NY; j >= 0; j--) { const y = -40 + j * (2000 / NY), ix = innerAt(y); c.lineTo(lerp(outer, ix, u1), y - lift); }
        c.closePath(); c.fill();
      }
      // inner-edge trim: a single champagne hairline
      c.strokeStyle = "rgba(230,207,159,.55)"; c.lineWidth = 2; c.beginPath();
      for (let j = 0; j <= NY; j++) { const y = -40 + j * (2000 / NY); c.lineTo(innerAt(y) + (left ? -2 : 2), y - lift); }
      c.stroke();
    };
    const visible = lift < 1990;
    if (visible) {
      // hems trail the rod: lower parts of the edge lag behind
      const edge = (left) => (y) => { const lag = clamp((y - PEL) / 1800) * 0.14, o = part(lag);
        const sway = Math.sin(clamp((lt - 0.4) / 0.7) * Math.PI) * 18 * clamp(y / 1920) * (1 - o);
        return left ? lerp(548, gather, o) - sway : lerp(532, 1080 - gather, o) + sway; };
      const fl = lerp(7, 9, part(0));
      panel(false, edge(false), fl);
      panel(true, edge(true), fl);
      // depth: top shadow under the pelmet, floor bounce at the hem, and a soft vertical falloff
      const gr = c.createLinearGradient(0, -lift, 0, 1920 - lift);
      gr.addColorStop(0, "rgba(10,1,3,.75)"); gr.addColorStop(0.16, "rgba(10,1,3,.15)"); gr.addColorStop(0.55, "rgba(10,1,3,0)");
      gr.addColorStop(0.92, "rgba(10,1,3,.25)"); gr.addColorStop(1, "rgba(10,1,3,.55)");
      c.globalCompositeOperation = "source-atop"; c.fillStyle = gr; c.fillRect(0, -lift, 1080, 1960);
      c.globalCompositeOperation = "source-over";
      // pelmet: a scalloped velvet valance with a champagne braid
      const py = -lift;
      const pg = c.createLinearGradient(0, py, 0, py + PEL + 40);
      pg.addColorStop(0, "#140306"); pg.addColorStop(0.7, "#4A0A13"); pg.addColorStop(1, "#2A060B");
      c.fillStyle = pg; c.beginPath(); c.moveTo(0, py - 60); c.lineTo(1080, py - 60);
      const sc = 6, sw = 1080 / sc;
      for (let i = sc; i >= 0; i--) { const x = i * sw; c.lineTo(x, py + PEL);
        if (i > 0) c.quadraticCurveTo(x - sw / 2, py + PEL + 44, x - sw, py + PEL); }
      c.closePath(); c.fill();
      c.strokeStyle = "rgba(230,207,159,.8)"; c.lineWidth = 2.5; c.beginPath();
      for (let i = 0; i < sc; i++) { const x = i * sw; c.moveTo(x, py + PEL - 8); c.quadraticCurveTo(x + sw / 2, py + PEL + 36, x + sw, py + PEL - 8); }
      c.stroke();
      // soft contact shadow the drape throws on the stage when it is open
      if (part(0) > 0) {
        const sh = c.createLinearGradient(0, 0, 260, 0); const a = 0.45 * part(0) * (1 - fly);
        sh.addColorStop(0, `rgba(20,0,4,${a})`); sh.addColorStop(1, "rgba(20,0,4,0)");
        c.globalCompositeOperation = "destination-over";
        c.fillStyle = sh; c.fillRect(gather - 10, -lift, 260, 1920);
        const sh2 = c.createLinearGradient(1080, 0, 820, 0); sh2.addColorStop(0, `rgba(20,0,4,${a})`); sh2.addColorStop(1, "rgba(20,0,4,0)");
        c.fillStyle = sh2; c.fillRect(820 - gather + 10, -lift, 260, 1920);
        c.globalCompositeOperation = "source-over";
      }
    }
    // title card on the closed curtain: rises with the drop, fades out as it parts
    const ta = clamp((lt - 0.12) / 0.16) * (1 - clamp((lt - 0.4) / 0.14));
    fx(s.card, oCubic(ta), (1 - ta) * 6, `translateY(${(-lift + (1 - oCubic(clamp((lt - 0.12) / 0.3))) * 26).toFixed(1)}px)`);
    s.card.querySelector(".ln").style.transform = `scaleX(${oExpo(clamp((lt - 0.16) / 0.3)).toFixed(3)})`;
    // stage spot on him while the curtain is open
    const [hx, ht, hw, chin] = k.head;
    const sp = part(0) * (1 - k.out(0.3, ioCubic));
    s.spot.style.background = `radial-gradient(520px 1100px at ${hx}px ${ht + 620}px, rgba(255,240,225,.10) 0%, rgba(255,240,225,0) 45%, rgba(18,0,4,.5) 100%)`;
    s.spot.style.opacity = sp.toFixed(3);
    L.cam({ s: 1 + 0.04 * (1 - ioCubic(clamp((lt - 0.4) / 0.8))) * (lt > 0.4 ? 1 : 0) });
  },
});
