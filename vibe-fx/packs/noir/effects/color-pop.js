// Color Pop: a circular wipe drains the room to rich black-and-white while he stays in full colour, with an ember gel light on the wall.
FX.def("color-pop", {
  name: "Color Pop", cat: "person",
  desc: "A hairline ring expands from their chest and drains the room into rich black-and-white while they stay in warm full colour, lit by a soft ember gel on the wall behind them.",
  use: "Make the subject the only thing that matters: hero moments, product-on-person shots, 'this is the one'.",
  needs: ["cut", "plate", "head"],
  pre: 0.02, post: 0.08,
  sfx: [["pv-glass", 0.02, -16], ["pv-pad", 0.06, -22], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const bw = el("div", "abs", L.BG);
    bw.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const img = el("div", "abs", bw);
    img.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/100% 100% no-repeat;filter:grayscale(1) contrast(1.18) brightness(.78);`;
    const gel = el("div", "abs", bw);
    gel.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    const shade = el("div", "abs", bw);
    shade.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const ring = el("div", "abs", L.IB);
    ring.style.cssText = "left:0;top:0;width:0;height:0;border-radius:50%;border:2px solid rgba(242,237,227,.85);box-shadow:0 0 30px rgba(242,237,227,.25), inset 0 0 30px rgba(242,237,227,.12);";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1470px;font:500 22px var(--mono);letter-spacing:.22em;color:var(--muted);white-space:nowrap;";
    lab.innerHTML = `<span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ember);box-shadow:0 0 12px var(--ember);margin-right:14px;vertical-align:2px"></span>ISOLATE · SUBJECT <span class="v" style="color:var(--ivory)">100</span>% · WORLD <span class="w" style="color:var(--ivory)">0</span>%`;
    return { bw, img, gel, shade, ring, lab, v: lab.querySelector(".v"), w: lab.querySelector(".w") };
  },
  frame(k, L, s) {
    L.need(L.plateUrl);
    const lt = k.lt, d = k.d;
    const [hx, ht, hw, ch] = k.head;
    const cx = hx, cy = 900;
    const grow = oQuint(clamp((lt - 0.02) / 0.42));
    const shrink = ioCubic(clamp((lt - (d - 0.24)) / 0.24));
    const R = 1350 * grow * (1 - shrink);
    const on = lt < d && R > 0.5;
    if (on || lt < d) {
      L.video({ hide: true }); L.plate(true);
      // he stays in colour, gently warmed so the skin pops against the grey world
      const amt = Math.min(grow, 1 - shrink);
      L.cut(true, { filter: `saturate(${(1 + 0.28 * amt).toFixed(3)}) contrast(${(1 + 0.05 * amt).toFixed(3)}) brightness(${(1 + 0.03 * amt).toFixed(3)})` });
      s.bw.style.clipPath = `circle(${R.toFixed(1)}px at ${cx.toFixed(1)}px ${cy}px)`;
      vis(s.bw, R > 0.5);
      // ember gel on the wall: breathes and drifts during the hold
      const br = 0.85 + 0.15 * Math.sin(lt * 5.5);
      const gx = hx + 60 + 40 * Math.sin(lt * 2.2), gy = ht + 140;
      s.gel.style.background = `radial-gradient(520px 640px at ${gx.toFixed(0)}px ${gy.toFixed(0)}px, rgba(255,90,31,${(0.26 * br * amt).toFixed(3)}), rgba(255,90,31,${(0.08 * br * amt).toFixed(3)}) 45%, transparent 72%)`;
      // the world sinks a little further as the hold goes on
      const sink = ioSine(clamp((lt - 0.3) / 0.7)) * amt;
      s.shade.style.background = `radial-gradient(70% 55% at ${cx.toFixed(0)}px 820px, transparent 40%, rgba(0,0,0,${(0.35 * sink).toFixed(3)}) 100%)`;
      L.cam({ s: 1 + 0.035 * ioSine(clamp(lt / 0.9)) * (1 - shrink), ox: cx, oy: 900 });
      // wipe edge ring
      const rv = R > 2 && R < 1340;
      vis(s.ring, rv);
      if (rv) {
        s.ring.style.left = (cx - R).toFixed(1) + "px"; s.ring.style.top = (cy - R).toFixed(1) + "px";
        s.ring.style.width = s.ring.style.height = (2 * R).toFixed(1) + "px";
        s.ring.style.opacity = (shrink > 0 ? 0.8 : clamp(1.1 - grow)).toFixed(3);
      }
      const la = Math.min(oCubic(clamp((lt - 0.16) / 0.3)), 1 - k.out(0.2));
      fx(s.lab, la, 0, `translateY(${((1 - la) * 12).toFixed(1)}px)`);
      txt(s.w, String(Math.round(100 * (1 - amt))));
    } else { vis(s.bw, false); vis(s.ring, false); fx(s.lab, 0); }
  },
});
