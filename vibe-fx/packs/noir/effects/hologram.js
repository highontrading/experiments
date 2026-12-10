// Hologram: a scan beam rises from a floor emitter and re-renders him as a warm ivory light projection
// (scanlines, flicker, chromatic rim, slice glitches), then sweeps back down to restore him.
FX.def("hologram", {
  name: "Hologram", cat: "person",
  desc: "A scan beam rises from a glass floor emitter and turns them into a warm ivory light projection with scanlines, an ember chromatic rim and flicker, then sweeps back down to flesh.",
  use: "Future, tech, AI or 'digital twin' beats, or any moment where the speaker should feel transmitted rather than present.",
  needs: ["cut", "plate", "head"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-riser", 0.0, -22], ["pv-shimmer", 0.04, -17], ["pv-glow", 0.3, -18], ["glitch", 0.56, -26, 0.2], ["pv-reverse", 1.0, -20]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("width", "0"); svg.setAttribute("height", "0"); svg.style.position = "absolute";
    svg.innerHTML = `<defs>
      <filter id="holoF" x="0" y="0" width="1080" height="1920" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
        <feColorMatrix in="SourceGraphic" type="matrix" result="lum" values="
          0.36 0.70 0.14 0 0.05
          0.34 0.67 0.13 0 0.045
          0.30 0.60 0.12 0 0.04
          0    0    0    1 0"/>
        <feComponentTransfer in="lum" result="lumc">
          <feFuncR type="gamma" amplitude="1.12" exponent="1.05" offset="0"/>
          <feFuncG type="gamma" amplitude="1.06" exponent="1.08" offset="0"/>
          <feFuncB type="gamma" amplitude="0.98" exponent="1.12" offset="0"/>
        </feComponentTransfer>
        <feFlood flood-color="#000" flood-opacity="0" x="0" y="0" width="1080" height="6" result="gap"/>
        <feFlood class="ln" flood-color="#000" flood-opacity="0.62" x="0" y="0" width="1080" height="2" result="ln"/>
        <feMerge x="0" y="0" width="1080" height="6" result="tile"><feMergeNode in="gap"/><feMergeNode in="ln"/></feMerge>
        <feTile in="tile" x="0" y="0" width="1080" height="1920" result="lines"/>
        <feComposite in="lumc" in2="lines" operator="out" result="scan"/>
        <feMorphology in="SourceAlpha" operator="erode" radius="2.5" result="er"/>
        <feComposite in="SourceAlpha" in2="er" operator="out" result="rim"/>
        <feFlood flood-color="#FF5A1F" flood-opacity="0.9" result="emc"/>
        <feComposite in="emc" in2="rim" operator="in" result="rimE0"/>
        <feOffset class="oe" in="rimE0" dx="7" dy="0" result="rimE"/>
        <feFlood flood-color="#F2EDE3" flood-opacity="1" result="ivc"/>
        <feComposite in="ivc" in2="rim" operator="in" result="rimI0"/>
        <feOffset class="oi" in="rimI0" dx="-3" dy="0" result="rimI"/>
        <feGaussianBlur in="scan" stdDeviation="14" result="glow"/>
        <feMerge><feMergeNode in="glow"/><feMergeNode in="rimE"/><feMergeNode in="scan"/><feMergeNode in="rimI"/></feMerge>
      </filter></defs>`;
    L.IB.appendChild(svg);
    // wall spill light behind him
    const spill = el("div", "abs", L.IB);
    spill.style.cssText = "left:140px;top:420px;width:800px;height:1300px;border-radius:50%;background:radial-gradient(closest-side,rgba(242,226,200,.20),rgba(242,226,200,.06) 55%,transparent);mix-blend-mode:screen;";
    // light cone from the emitter
    const cone = el("div", "abs", L.IB);
    cone.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;filter:blur(10px);";
    const coneIn = el("div", "abs", cone);
    coneIn.style.cssText = "left:0;top:0;width:1080px;height:1920px;" +
      "background:linear-gradient(0deg,rgba(255,236,214,.36) 22%,rgba(255,236,214,.14) 40%,rgba(242,230,210,.05) 70%),repeating-linear-gradient(90deg,rgba(255,240,224,.045) 0 3px,transparent 3px 22px);" +
      "-webkit-mask-image:linear-gradient(0deg,#000 20%,rgba(0,0,0,.45) 45%,transparent 82%);mask-image:linear-gradient(0deg,#000 20%,rgba(0,0,0,.45) 45%,transparent 82%);";
    // the person, real (above the beam) and as a hologram (below it)
    const real = el("div", "person", L.IB);
    const holo = el("div", "person", L.IB);
    holo.style.filter = "url(#holoF)"; holo.style.mixBlendMode = "screen";
    holo.style.webkitMaskImage = holo.style.maskImage = "linear-gradient(180deg,#000 0,#000 1250px,rgba(0,0,0,.25) 1420px,transparent 1500px)";
    // slice glitch copies
    const slices = [0, 1].map(() => { const d = el("div", "person", L.IB); d.style.filter = "url(#holoF)"; d.style.mixBlendMode = "screen"; return d; });
    // emitter disc
    const disc = el("div", "abs", L.IF);
    disc.innerHTML = `
      <div style="position:absolute;left:-230px;top:-46px;width:460px;height:92px;border-radius:50%;
        background:radial-gradient(closest-side,#1d1d20,#111113);border:1px solid rgba(242,237,227,.28);
        box-shadow:0 30px 60px rgba(0,0,0,.6), inset 0 2px 0 rgba(255,255,255,.08)"></div>
      <div style="position:absolute;left:-230px;top:-36px;width:460px;height:92px;border-radius:50%;background:#070708;border:1px solid rgba(242,237,227,.10)"></div>
      <div style="position:absolute;left:-170px;top:-30px;width:340px;height:60px;border-radius:50%;border:1px solid rgba(242,237,227,.35)"></div>
      <div class="core" style="position:absolute;left:-120px;top:-18px;width:240px;height:36px;border-radius:50%;
        background:radial-gradient(closest-side,#FFF6EA,rgba(255,170,120,.85) 40%,rgba(255,90,31,.25) 75%,transparent);filter:blur(2px)"></div>
      <div class="lab" style="position:absolute;left:-230px;top:74px;width:460px;text-align:center;font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted);white-space:nowrap">
        <span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--ember);margin-right:14px;vertical-align:2px;box-shadow:0 0 12px var(--ember)"></span>PROJECTION · <span class="pct">100</span>%</div>`;
    // the scan beam
    const beam = el("div", "abs", L.IF);
    beam.style.cssText = "left:0;width:1080px;height:160px;margin-top:-80px;mix-blend-mode:screen;" +
      "background:linear-gradient(180deg,transparent,rgba(242,232,214,.10) 42%,rgba(255,250,240,.9) 49.5%,rgba(255,250,240,.9) 50.5%,rgba(242,232,214,.14) 58%,transparent);" +
      "-webkit-mask-image:linear-gradient(90deg,transparent 8%,#000 30%,#000 70%,transparent 92%);mask-image:linear-gradient(90deg,transparent 8%,#000 30%,#000 70%,transparent 92%);";
    return { coneIn, svg, ln: svg.querySelector(".ln"), oe: svg.querySelector(".oe"), oi: svg.querySelector(".oi"), spill, cone, real, holo, slices,
      disc, core: disc.querySelector(".core"), lab: disc.querySelector(".lab"), pct: disc.querySelector(".pct"), beam };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // beam: rises 0 -> 0.32 s, holds above the head, descends over the last 0.22 s
    const up = ioCubic(clamp(lt / 0.32)), down = ioCubic(clamp((lt - (d - 0.24)) / 0.24));
    const top = 300, bot = 1940;
    const y = down > 0 ? lerp(top, bot, down) : lerp(bot, top, up);
    const on = lt < d + 0.0001 && !(down >= 1);
    const amt = Math.min(up, 1 - down);    // how "hologram" the shot is overall
    // deterministic flicker
    const r = rng(k.F * 31 + 5); r();
    const flick = 0.9 + 0.1 * Math.sin(lt * 47) * Math.sin(lt * 13 + 1) - (r() < 0.12 ? 0.18 : 0);
    if (on) {
      L.video({ hide: true });
      L.plate(true, `brightness(${(1 - 0.32 * amt).toFixed(3)})`);
      vis(s.real, true); vis(s.holo, true); L.person(s.real); L.person(s.holo);
      s.real.style.clipPath = `inset(0 0 ${Math.max(0, 1920 - y).toFixed(1)}px 0)`;
      s.holo.style.clipPath = `inset(${Math.max(0, y).toFixed(1)}px 0 0 0)`;
      s.holo.style.opacity = (flick).toFixed(3);
      // scanlines drift upward
      s.ln.setAttribute("y", ((-lt * 40) % 6 + 6).toFixed(2));
      const ab = 7 + 3 * Math.sin(lt * 9);
      s.oe.setAttribute("dx", ab.toFixed(2)); s.oi.setAttribute("dx", (-ab * 0.45).toFixed(2));
      // slice glitches at two beats
      const g1 = clamp((lt - 0.56) / 0.1), g2 = clamp((lt - 0.8) / 0.08);
      const bands = [[g1 > 0 && g1 < 1, 640, 70, 26 * Math.sin(g1 * Math.PI)], [g2 > 0 && g2 < 1, 980, 46, -34 * Math.sin(g2 * Math.PI)]];
      bands.forEach(([act, by, bh, dx], i) => {
        const sl = s.slices[i]; vis(sl, act && by > y);
        if (act) { L.person(sl); sl.style.clipPath = `inset(${by}px 0 ${1920 - by - bh}px 0)`; sl.style.transform = `translateX(${dx.toFixed(1)}px)`; sl.style.opacity = (0.55 * flick).toFixed(3); }
      });
      fx(s.spill, amt * 0.9 * flick); fx(s.cone, amt * 0.85);
      const cx = k.head[0];
      s.coneIn.style.clipPath = `polygon(${cx - 190}px 1520px, ${cx + 190}px 1520px, ${cx + 400}px 330px, ${cx - 400}px 330px)`;
      // beam
      const bOn = (up > 0 && up < 1) || down > 0;
      vis(s.beam, bOn); s.beam.style.top = y.toFixed(1) + "px";
      s.beam.style.opacity = (Math.min(1, Math.sin(Math.min(up < 1 ? up : 1 - down, 1) * Math.PI) * 3 + (up < 1 && up > 0.0 ? 0.4 : 0))).toFixed(3);
      // emitter disc
      const de = Math.min(oExpo(clamp(lt / 0.22)), 1 - iCubic(clamp((lt - (d - 0.26)) / 0.2)));
      fx(s.disc, de, 0, `translate(${k.body ? (k.head[0]).toFixed(1) : 540}px,1520px) scale(${(0.7 + 0.3 * de).toFixed(3)})`);
      s.core.style.opacity = (0.55 + 0.45 * amt * flick).toFixed(3);
      txt(s.pct, String(Math.round(up * 100 * (1 - down))).padStart(3, "0"));
    } else {
      [s.real, s.holo, ...s.slices, s.beam].forEach(e => vis(e, false));
      fx(s.disc, 0); fx(s.spill, 0); fx(s.cone, 0);
    }
  },
});
