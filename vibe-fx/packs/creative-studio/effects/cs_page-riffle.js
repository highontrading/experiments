// Page Riffle: a gust from the window riffles the pages of an open book lying on the piano's book stack (leaves arc
// over in sequence, a vermilion ribbon flicks), while the children's drawings pinned on the wall lift and flutter on
// their pins, then settle back.
FX.def("cs_page-riffle", {
  name: "Page Riffle", cat: "decor",
  desc: "A gust from the window riffles the pages of an open book on the piano's book stack, leaves arcing over one after another with a flicking vermilion ribbon, while the children's drawings pinned on the wall lift off on their pins, flutter and settle back.",
  use: "Fast-forward, 'time flies', skimming, a change of chapter or simply a breezy, playful beat in a room full of paper.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, 0.6], ["paper", 0.08, -16, -0.5], ["paper", 0.26, -18, -0.6], ["paper", 0.44, -19, -0.5], ["paper", 0.6, -20, -0.6], ["pv-swipe", 0.12, -24, -0.7], ["pv-tick", 0.92, -23, -0.6]],
  setup(L) {
    // page texture (front/back): printed text block
    const mkPage = (seed, side) => { const c = document.createElement("canvas"); c.width = 140; c.height = 190; const g = c.getContext("2d"), r = rng(seed);
      const bg = g.createLinearGradient(side ? 140 : 0, 0, side ? 0 : 140, 0); bg.addColorStop(0, "#E6D8C0"); bg.addColorStop(0.12, "#F3EADB"); bg.addColorStop(1, "#F6EEE1");
      g.fillStyle = bg; g.fillRect(0, 0, 140, 190);
      g.fillStyle = "rgba(42,30,21,.42)";
      for (let y = 22; y < 172; y += 7) { if (r() < 0.06) continue; const w = y > 160 || r() < 0.12 ? 40 + r() * 50 : 104; g.fillRect(18, y, w, 2.2); }
      g.fillStyle = "rgba(42,30,21,.5)"; g.font = "500 7px Mono"; g.fillText(String(100 + seed), side ? 18 : 112, 184);
      return c.toDataURL("image/jpeg", 0.9); };
    const PW = 140, PH = 190;
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // contact shadow on the stack
    const csh = el("div", "abs", wrap);
    csh.style.cssText = "left:16px;top:586px;width:360px;height:36px;border-radius:50%;background:radial-gradient(closest-side,rgba(24,12,4,.55),rgba(24,12,4,0));";
    const scene = el("div", "abs", wrap);
    scene.style.cssText = "left:52px;top:378px;width:290px;height:200px;perspective:900px;perspective-origin:145px 40px;";
    const plane = el("div", "abs", scene);
    plane.style.cssText = `left:5px;top:5px;width:${PW * 2}px;height:${PH}px;transform-style:preserve-3d;transform-origin:50% 100%;transform:scale(1.2) rotateX(70deg) rotateZ(-4deg);`;
    // cover boards + page block edges
    const cov = el("div", "abs", plane);
    cov.style.cssText = `left:-8px;top:-8px;width:${PW * 2 + 16}px;height:${PH + 16}px;border-radius:4px;background:linear-gradient(90deg,#5A3A26,#3E2819 50%,#5E3D28);box-shadow:0 0 0 1px rgba(20,10,4,.5);transform:translateZ(-6px);`;
    const pl = el("div", "abs", plane); pl.style.cssText = `left:0;top:0;width:${PW}px;height:${PH}px;background:url(${mkPage(11, 1)}) 0 0/100% 100%;transform:translateZ(-1px);box-shadow:inset -10px 0 14px rgba(60,35,15,.25);`;
    const pr = el("div", "abs", plane); pr.style.cssText = `left:${PW}px;top:0;width:${PW}px;height:${PH}px;background:url(${mkPage(30, 0)}) 0 0/100% 100%;transform:translateZ(-1px);box-shadow:inset 10px 0 14px rgba(60,35,15,.25);`;
    // ribbon bookmark (vermilion) from the spine
    const rib = el("div", "abs", plane);
    rib.style.cssText = `left:${PW - 4}px;top:${PH - 6}px;width:8px;height:70px;transform-origin:50% 0;background:linear-gradient(90deg,#B8401F,#E4572E 50%,#C9492A);clip-path:polygon(0 0,100% 0,100% 100%,50% 88%,0 100%);transform:translateZ(1px);`;
    // leaves: two hinged segments each, front and back faces
    const N = 9, leaves = [];
    for (let i = 0; i < N; i++) {
      const lf = el("div", "abs", plane); lf.style.cssText = `left:${PW}px;top:0;width:${PW / 2}px;height:${PH}px;transform-style:preserve-3d;transform-origin:0 50%;`;
      const tex = mkPage(31 + i, 0), back = mkPage(12 + i, 1);
      const face = (par, w, pos, url, flip) => { const f = el("div", "abs", par);
        f.style.cssText = `left:0;top:0;width:${w}px;height:${PH}px;background:url(${url}) ${pos}/${PW}px ${PH}px;backface-visibility:hidden;${flip ? "transform:rotateY(180deg);" : ""}`;
        const sh = el("div", "abs", f); sh.style.cssText = "left:0;top:0;width:100%;height:100%;"; return sh; };
      const s1f = face(lf, PW / 2, "0 0", tex, false), s1b = face(lf, PW / 2, `-${PW / 2}px 0`, back, true);
      const seg2 = el("div", "abs", lf); seg2.style.cssText = `left:${PW / 2}px;top:0;width:${PW / 2}px;height:${PH}px;transform-style:preserve-3d;transform-origin:0 50%;`;
      const s2f = face(seg2, PW / 2, `-${PW / 2}px 0`, tex, false), s2b = face(seg2, PW / 2, "0 0", back, true);
      leaves.push({ lf, seg2, sh: [s1f, s1b, s2f, s2b] });
    }
    // the drawings on the wall: lifted copies of the real paper (pinned at the top)
    const D = [[72, 192, 90, 188, -18], [66, 380, 116, 140, 14], [176, 336, 78, 168, 22]];
    const draws = D.map(([x, y, w, h, rz], i) => {
      const patch = el("div", "abs", L.IB);
      patch.style.cssText = `left:${x - 2}px;top:${y + 6}px;width:${w + 4}px;height:${h - 4}px;background:linear-gradient(180deg,#D5C9B4,#CDBFA8);filter:blur(1.2px);`;
      const box = el("div", "abs", L.IB); box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;perspective:700px;perspective-origin:50% 30%;`;
      const p = el("div", "abs", box); p.style.cssText = `left:0;top:0;width:${w}px;height:${h}px;transform-origin:50% 0;background-size:1080px 1920px;background-position:${-x}px ${-y}px;
        box-shadow:0 2px 3px rgba(24,12,4,.2);`;
      const ps = el("div", "abs", p); ps.style.cssText = "left:0;top:0;width:100%;height:100%;";
      const shadow = el("div", "abs", L.IB); shadow.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;transform-origin:50% 0;background:rgba(24,12,4,.6);filter:blur(8px);border-radius:3px;`;
      const pin = el("div", "abs", L.IB); pin.style.cssText = `left:${x + w / 2 - 6}px;top:${y + 4}px;width:12px;height:12px;border-radius:50%;background:radial-gradient(circle at 65% 35%,#FFF0D2,#E3C08A 45%,#8A6234);box-shadow:-2px 3px 3px rgba(24,12,4,.45);`;
      return { x, y, w, h, rz, patch, box, p, ps, shadow, pin, i };
    });
    // a few airborne motes riding the gust
    const motes = el("canvas", "", L.IF); motes.width = 1080; motes.height = 900; motes.style.cssText = "position:absolute;left:0;top:200px;";
    return { wrap, scene, plane, rib, leaves, draws, csh, motes, mg: motes.getContext("2d"), N };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const inA = oCubic(clamp(lt / 0.12)), outP = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.wrap, inA * (1 - outP), 0, `translateY(${((1 - inA) * -10 + outP * 6).toFixed(1)}px)`);
    // gust envelope
    const gust = Math.sin(Math.PI * clamp((lt - 0.02) / 0.9));
    // leaves riffle right -> left
    s.leaves.forEach((L2, i) => {
      const t0 = 0.08 + i * 0.058, p = clamp((lt - t0) / 0.34);
      const a = 180 * (p < 1 ? (1 - Math.cos(Math.PI * p)) / 2 : 1);
      const bend = Math.sin(Math.PI * p) * (34 + 8 * Math.sin(i * 1.7)) * (p < 0.5 ? 1 : 0.6);
      L2.lf.style.transform = `translateZ(${(0.3 + i * 0.12).toFixed(2)}px) rotateY(${(-a).toFixed(2)}deg)`;
      L2.seg2.style.transform = `rotateY(${(bend).toFixed(2)}deg)`;
      // light: pages rising toward the window catch light; past vertical they fall into shade
      const up = Math.sin(a * Math.PI / 180);
      const lit = a < 90 ? 0.12 * up : 0;
      const dark = a < 90 ? 0.0 : 0.22 * up;
      const fr = `linear-gradient(90deg, rgba(60,35,15,${(0.18 * up + 0.04).toFixed(3)}), rgba(255,244,226,${lit.toFixed(3)}) 70%, rgba(255,244,226,${(lit * 0.6).toFixed(3)}))`;
      const bk = `linear-gradient(270deg, rgba(60,35,15,${(dark + 0.06).toFixed(3)}), rgba(60,35,15,${(dark * 0.4).toFixed(3)}))`;
      L2.sh[0].style.background = fr; L2.sh[2].style.background = fr; L2.sh[1].style.background = bk; L2.sh[3].style.background = bk;
      const v = Math.sin(Math.PI * p); L2.lf.style.filter = v > 0.5 ? `blur(${((v - 0.5) * 2.4).toFixed(2)}px)` : "none";
    });
    s.rib.style.transform = `translateZ(1px) rotateZ(${(18 * gust * Math.sin(lt * 21) + 30 * gust).toFixed(2)}deg) rotateX(${(-50 * gust).toFixed(2)}deg)`;
    // drawings lift on their pins and settle
    const url = L.srcUrl(k.ft); L.need(url);
    s.draws.forEach((D) => {
      const t0 = 0.06 + (2 - D.i) * 0.08;
      const e = clamp((lt - t0) / 0.75);
      const lift = Math.sin(Math.PI * e) * (1 - 0.25 * D.i) * (1 - outP);
      const flut = Math.sin((lt - t0) * (17 + D.i * 3)) * 0.22 * Math.sin(Math.PI * e);
      const ax = 40 * lift * (1 + flut), az = D.rz * lift + 5 * flut;
      if (D.p.dataset.u !== url) { D.p.style.backgroundImage = `url("${url}")`; D.p.dataset.u = url; }
      const on = lift > 0.004;
      [D.patch, D.box, D.shadow, D.pin].forEach(e2 => vis(e2, on));
      if (!on) return;
      D.p.style.transform = `rotateZ(${az.toFixed(2)}deg) rotateX(${ax.toFixed(2)}deg)`;
      D.ps.style.background = `linear-gradient(180deg, rgba(40,22,8,${(0.1 * lift).toFixed(3)}), rgba(255,244,226,${(0.3 * lift).toFixed(3)}) 85%, rgba(255,250,240,${(0.6 * lift).toFixed(3)}))`;
      D.shadow.style.transform = `translate(${(-34 * lift).toFixed(1)}px,${(26 * lift).toFixed(1)}px) rotateZ(${(az * 0.7).toFixed(2)}deg)`; D.shadow.style.filter = `blur(${(6 + 10 * lift).toFixed(1)}px)`;
      D.shadow.style.opacity = clamp(1.4 * lift).toFixed(3);
      D.patch.style.opacity = clamp(lift * 4).toFixed(3);
    });
    // motes streaming left in the gust
    const g = s.mg; g.clearRect(0, 0, 1080, 900);
    if (gust > 0.01) { const r = rng(77);
      for (let i = 0; i < 22; i++) { const y0 = 140 + r() * 640, sp = 260 + r() * 320, ph = r(), rad = 1.6 + r() * 2.6;
        const x = 1060 - ((lt * sp + ph * 900) % 1000), y = y0 + Math.sin(lt * 3 + i) * 14 + lt * 30;
        const lit = 0.3 + 0.7 * clamp((x - 300) / 700);
        const a = gust * lit * (0.35 + r() * 0.4);
        const gg = g.createRadialGradient(x, y, 0, x, y, rad * 2); gg.addColorStop(0, `rgba(255,236,205,${a.toFixed(3)})`); gg.addColorStop(1, "rgba(255,236,205,0)");
        g.fillStyle = gg; g.beginPath(); g.arc(x, y, rad * 2, 0, 6.283); g.fill(); }
    }
  },
});
