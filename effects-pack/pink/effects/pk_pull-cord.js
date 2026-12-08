// Pull Cord: a lacquered wine pendant lamp lowers into frame, the set dims, the bead cord is tugged and warm light snaps on over everything.
FX.def("pk_pull-cord", {
  name: "Pull Cord", cat: "camera",
  desc: "A glossy wine pendant lamp drops in on its wire as the set dims; its bead pull-cord is tugged, the bulb flickers on and the whole set warms to 2700K under a soft pool of light, then the lamp rises away and the grade eases back.",
  use: "Mood switches, 'lights on' reveals and ideas arriving: whenever the vibe should visibly change.",
  needs: [],
  params: { kelvin: "2700" },
  pre: 0.04, post: 0.14,
  sfx: [["pv-whoosh", 0.0, -21, 0.5], ["pv-click", 0.32, -12, 0.5], ["pv-glow", 0.34, -16], ["pv-tick2", 0.39, -22, 0.5], ["pv-pad", 0.36, -22], ["pv-reverse", 0.98, -22, 0.5]],
  setup(L) {
    const P = this.params;
    const LX = 870, LY = 470;     // shade rim centre
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // the pool of light (screen-blended over the whole world)
    const glow = el("div", "abs", L.OV);
    glow.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:soft-light;
      background:radial-gradient(70% 46% at ${LX - 140}px ${LY + 420}px, rgba(255,214,160,1) 0%, rgba(255,196,140,.7) 40%, rgba(255,190,140,0) 100%);`;
    const pool = el("div", "abs", L.OV);
    pool.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:multiply;
      background:radial-gradient(62% 40% at ${LX - 200}px ${LY + 480}px, rgba(255,255,255,0) 0%, rgba(255,255,255,0) 35%, rgba(150,62,74,.42) 100%);`;
    const glow2 = el("div", "abs", L.OV);
    glow2.style.cssText = `left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;
      background:radial-gradient(22% 13% at ${LX}px ${LY + 20}px, rgba(255,226,180,.85) 0%, rgba(255,210,160,.25) 45%, rgba(255,200,150,0) 100%),
                 linear-gradient(200deg, rgba(255,200,150,.12) 0%, rgba(255,200,150,0) 55%);`;
    const beam = el("div", "abs", L.OV);
    beam.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;transform-origin:870px 0px;";
    beam.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible"><defs>
      <linearGradient id="pc-bm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFE6C2" stop-opacity="1"/><stop offset=".45" stop-color="#FFD9AE" stop-opacity=".35"/><stop offset="1" stop-color="#FFD3A0" stop-opacity="0"/></linearGradient>
      <filter id="pc-bb" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="22"/></filter></defs>
      <polygon points="${LX - 128},${LY + 6} ${LX + 128},${LY + 6} ${LX + 300},${LY + 1150} ${LX - 640},${LY + 1150}" fill="url(#pc-bm)" filter="url(#pc-bb)"/></svg>`;
    const lamp = el("div", "abs", L.OV);
    lamp.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    lamp.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <defs>
        <linearGradient id="pc-sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3E0D1D"/><stop offset=".28" stop-color="#8E2440"/><stop offset=".42" stop-color="#C1566E"/><stop offset=".5" stop-color="#8E2440"/><stop offset="1" stop-color="#4A1024"/></linearGradient>
        <linearGradient id="pc-br" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8A5E2A"/><stop offset=".45" stop-color="#F1D9A6"/><stop offset="1" stop-color="#9C6F35"/></linearGradient>
        <radialGradient id="pc-in" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#FFF3DC"/><stop offset=".6" stop-color="#F6D7B4"/><stop offset="1" stop-color="#E6B79A"/></radialGradient>
        <radialGradient id="pc-bulb" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#FFF1D6"/><stop offset="1" stop-color="#F2CFA2"/></radialGradient>
      </defs>
      <line x1="${LX}" y1="-40" x2="${LX}" y2="${LY - 150}" stroke="#2A0B14" stroke-width="2.4"/>
      <rect x="${LX - 16}" y="${LY - 158}" width="32" height="36" rx="5" fill="url(#pc-br)"/>
      <path d="M${LX - 30} ${LY - 124} Q${LX} ${LY - 140} ${LX + 30} ${LY - 124} L${LX + 34} ${LY - 112} H${LX - 34} Z" fill="url(#pc-br)"/>
      <!-- the dome -->
      <path d="M${LX - 34} ${LY - 114} C${LX - 80} ${LY - 108} ${LX - 132} ${LY - 60} ${LX - 140} ${LY} H${LX + 140} C${LX + 132} ${LY - 60} ${LX + 80} ${LY - 108} ${LX + 34} ${LY - 114} Z" fill="url(#pc-sh)"/>
      <path d="M${LX - 96} ${LY - 70} C${LX - 76} ${LY - 92} ${LX - 52} ${LY - 104} ${LX - 30} ${LY - 108}" stroke="#FFFFFF" stroke-opacity=".55" stroke-width="5" stroke-linecap="round" fill="none"/>
      <ellipse cx="${LX}" cy="${LY}" rx="140" ry="16" fill="url(#pc-in)"/>
      <ellipse class="bulb" cx="${LX}" cy="${LY + 8}" rx="34" ry="26" fill="url(#pc-bulb)"/>
      <ellipse cx="${LX}" cy="${LY}" rx="140" ry="16" fill="none" stroke="#B8894A" stroke-width="2"/>
      <line class="cl" x1="${LX + 92}" y1="${LY + 6}" x2="${LX + 92}" y2="${LY + 300}" stroke="#B8894A" stroke-width="3" stroke-dasharray="3 5" stroke-linecap="round"/>
      <g class="cord"><path d="M${LX + 92} ${LY + 296} c-9 6 -12 20 -12 30 c0 14 6 26 12 34 c6 -8 12 -20 12 -34 c0 -10 -3 -24 -12 -30 z" fill="url(#pc-br)"/>
        <ellipse cx="${LX + 88}" cy="${LY + 318}" rx="3" ry="7" fill="#FFF7F0" opacity=".7"/></g>
    </svg>`;
    const chip = el("div", "abs pill", L.OV);
    chip.style.cssText += `;left:66px;top:1250px;font:600 22px var(--mono);letter-spacing:.16em;color:var(--wine);white-space:nowrap;padding:14px 22px;`;
    chip.innerHTML = `<span class="dot" style="width:10px;height:10px;box-shadow:0 0 10px rgba(255,90,31,.7)"></span><span><span class="kv">${P.kelvin}</span>K · WARM</span>`;
    return { pool, beam, cl: lamp.querySelector(".cl"), lamp, cord: lamp.querySelector(".cord"), bulb: lamp.querySelector(".bulb"), glow, glow2, chip, kv: chip.querySelector(".kv"), K: +P.kelvin };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.26, ioCubic);
    // lamp lowers on its wire, rises away at the end
    const dn = spring(lt, 0.6, 12);
    const ly = (1 - dn) * -880 + iCubic(clamp((lt - (k.d - 0.24)) / 0.24)) * -900;
    const sway = Math.sin(lt * 7.5) * 2.2 * Math.exp(-lt * 2.2);
    s.lamp.style.transform = `translateY(${ly.toFixed(1)}px) rotate(${sway.toFixed(3)}deg)`;
    s.lamp.style.transformOrigin = "870px 0px";
    s.beam.style.transform = s.lamp.style.transform;
    // tug: the cord stretches down and springs back
    const tg = lt < 0.26 ? 0 : lt < 0.32 ? ioCubic((lt - 0.26) / 0.06) : 1 - spring(lt - 0.32, 0.45, 22);
    s.cord.setAttribute("transform", `translate(0 ${(tg * 60).toFixed(1)})`);
    s.cl.setAttribute("y2", (470 + 300 + tg * 60).toFixed(1));
    // light: dims as the lamp arrives, snaps on with a short flicker
    const dim = oCubic(clamp(lt / 0.22));
    let on = lt < 0.33 ? 0 : lt < 0.36 ? 1 : lt < 0.39 ? 0.35 : oCubic(clamp((lt - 0.39) / 0.08));
    on *= 1 - ex;
    const d = dim * (1 - on) * (1 - ex);
    const br = 1 - 0.36 * d + 0.06 * on, sep = 0.14 * on, sat = 1 - 0.18 * d + 0.06 * on;
    L.video({ filter: `brightness(${br.toFixed(3)}) saturate(${sat.toFixed(3)}) sepia(${sep.toFixed(3)})` });
    s.glow.style.opacity = (on * 0.9).toFixed(3);
    s.glow2.style.opacity = (on * 0.75).toFixed(3);
    s.beam.style.opacity = on.toFixed(3);
    s.pool.style.opacity = (on * 0.85).toFixed(3);
    s.bulb.setAttribute("fill-opacity", (0.35 + 0.65 * on).toFixed(3));
    s.bulb.style.filter = on > 0.05 ? `drop-shadow(0 0 ${(18 * on).toFixed(1)}px rgba(255,214,160,.95))` : "none";
    // a tiny camera bump when the light hits
    const bump = Math.sin(clamp((lt - 0.33) / 0.18) * Math.PI) * (1 - ex);
    L.cam({ s: 1 + 0.012 * bump });
    // kelvin chip
    const cp = spring(lt - 0.42, 0.7, 16);
    txt(s.kv, String(Math.round(lerp(6500, s.K, oCubic(clamp((lt - 0.42) / 0.3))) / 10) * 10));
    fx(s.chip, clamp((lt - 0.42) / 0.06) * (1 - clamp(ex * 1.6)), 0, `translateY(${((1 - cp) * 26).toFixed(1)}px) scale(${(0.9 + 0.1 * cp).toFixed(3)})`);
  },
});
