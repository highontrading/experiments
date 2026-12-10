// Tall Stretch: he dips, then stretches up like pulled taffy (neck and torso lengthen and thin, feet stay planted),
// holds at full height against an ivory height ruler whose champagne marker counts up, then snaps back with a squash.
// Done with a ~150-slice mesh warp of the cut-out over the empty set.
FX.def("rd_tall-stretch", {
  name: "Tall Stretch", cat: "person",
  desc: "He dips, then stretches up like pulled taffy, his neck and torso lengthening and thinning while his feet stay planted; an ivory height ruler's champagne marker races from 1.85 m to over 2.2 m, wobbles at full height, and he snaps back down with a rubbery squash.",
  use: "Comedy beats, 'level up' moments and growth or height jokes: elastic cartoon physics on real footage.",
  needs: ["cut", "plate", "head"],
  params: { amount: 0.3, base: 185 },
  pre: 0.0, post: 0.08,
  sfx: [["pv-pop3", 0.0, -20], ["pv-riser", 0.02, -19], ["pv-swipe", 0.06, -16], ["pv-tick2", 0.2, -22], ["pv-tick", 0.3, -24],
    ["pv-reverse", 0.74, -19], ["pv-thump", 0.86, -12], ["pv-pop", 0.9, -18]],
  setup(L) {
    // variable slices: fine (7 px) through head, neck and torso where the warp is strongest, coarser at the legs
    const cuts = []; for (let y = 300; y < 1200; y += 7) cuts.push(y); for (let y = 1200; y < 1920; y += 24) cuts.push(y); cuts.push(1920);
    const sl = cuts.slice(0, -1).map((a, i) => { const b = cuts[i + 1], d = el("div", "person", L.IF);
      d.style.clipPath = `inset(${i === 0 ? 0 : (a - 0.6).toFixed(1)}px 0 ${(1920 - b - 0.6).toFixed(1)}px 0)`;
      return { d, a, b }; });
    // height ruler on the left wall
    const RX = 84, RT = 70, RB = 1540;                     // ruler x, top, bottom (px)
    const ppc = (1920 - 357) / this.params.base;          // px per cm (head top 357 = base height, feet at 1920)
    const ruler = el("div", "abs", L.OV);
    ruler.style.cssText = `left:${RX}px;top:${RT}px;width:150px;height:${RB - RT}px;`;
    let ticks = `<div style="position:absolute;left:0;top:0;width:2px;height:100%;background:rgba(242,237,227,.85)"></div>`;
    for (let cm = 0; cm <= 260; cm += 5) {
      const y = 1920 - cm * ppc - RT; if (y < 0 || y > RB - RT) continue;
      const major = cm % 25 === 0, mid = cm % 10 === 0;
      ticks += `<div style="position:absolute;left:2px;top:${y.toFixed(1)}px;width:${major ? 34 : mid ? 20 : 11}px;height:${major ? 2 : 1.5}px;background:rgba(242,237,227,${major ? .9 : .55})"></div>`;
      if (major) ticks += `<div style="position:absolute;left:44px;top:${(y - 10).toFixed(1)}px;font:500 20px/1 var(--mono);letter-spacing:.12em;color:rgba(242,237,227,.72)">${cm}</div>`;
    }
    ruler.innerHTML = ticks;
    // base mark (his real height) as a faint dashed line
    const base = el("div", "abs", L.OV);
    base.style.cssText = `left:${RX}px;top:357px;width:380px;height:0;border-top:1.5px dashed rgba(242,237,227,.45);`;
    base.innerHTML = `<div style="position:absolute;left:44px;top:8px;font:500 18px/1 var(--mono);letter-spacing:.22em;color:rgba(242,237,227,.6);white-space:nowrap">${(this.params.base / 100).toFixed(2)} M</div>`;
    // champagne marker riding on his head height
    const mk = el("div", "abs", L.OV);
    mk.style.cssText = `left:${RX - 12}px;top:0;width:420px;height:0;`;
    mk.innerHTML = `<div style="position:absolute;left:0;top:-7px;width:0;height:0;border-top:7px solid transparent;border-bottom:7px solid transparent;border-left:12px solid var(--champagne)"></div>
      <div class="ln" style="position:absolute;left:12px;top:-1px;height:2px;width:360px;background:linear-gradient(90deg,var(--champagne),rgba(230,207,159,.0))"></div>
      <div style="position:absolute;left:58px;top:16px;display:flex;align-items:baseline;gap:8px;white-space:nowrap">
        <span class="v" style="font:400 76px/1 var(--serif);color:var(--ivory);letter-spacing:-.01em;font-variant-numeric:tabular-nums">1.85</span>
        <span style="font:italic 400 34px/1 var(--serif);color:var(--champagne)">m</span></div>`;
    return { sl, ruler, base, mk, v: mk.querySelector(".v"), ppc, RT, RB };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt;
    L.plate(true); L.video({ hide: true }); L.hud(false);
    const cx = k.head[0], headTop = k.head[1];
    // stretch amount over time: quick anticipation dip, overshooting stretch peaking ~0.2 s, taffy wobble, snap back with a squash
    const dip = -0.07 * Math.sin(Math.PI * clamp(lt / 0.09));
    const up = lt > 0.06 ? spring(lt - 0.06, 0.56, 17) : 0;
    const wob = lt > 0.3 ? 0.035 * Math.sin((lt - 0.3) * 17) * Math.exp(-(lt - 0.3) * 4) : 0;
    const back = lt > 0.76 ? spring(lt - 0.76, 0.34, 26) : 0;
    let A = (P.amount * up + wob) * (1 - back) + dip;
    A *= 1 - clamp((lt - 1.06) / 0.1);
    // weight of each height band: most stretch in the neck, then the torso, a little in the hips, none at the feet
    const hy = k.head[3] + 40;   // neck, just under the chin
    const w = (y) => Math.exp(-Math.pow((y - hy) / 120, 2)) * 1.6 + Math.exp(-Math.pow((y - hy - 260) / 300, 2)) * 0.6 + Math.exp(-Math.pow((y - 1150) / 250, 2)) * 0.25;
    let bottom = 1920, newTop = headTop;
    for (let i = s.sl.length - 1; i >= 0; i--) {
      const S = s.sl[i], ym = (S.a + S.b) / 2;
      const f = Math.max(0.6, 1 + A * w(ym));
      const sx = 1 / Math.pow(Math.max(0.7, 1 + A * 0.9 * Math.exp(-Math.pow((ym - 760) / 420, 2))), 0.6);   // thinning varies slowly: no stair-steps on the silhouette
      const hh = (S.b - S.a) * f, top = bottom - hh;
      if (headTop >= S.a && headTop < S.b) newTop = top + (headTop - S.a) * f;
      L.person(S.d);
      S.d.style.transformOrigin = `${cx.toFixed(1)}px ${S.a.toFixed(1)}px`;
      S.d.style.transform = `translateY(${(top - S.a).toFixed(2)}px) scale(${sx.toFixed(4)}, ${f.toFixed(4)})`;
      bottom = top;
    }
    // ruler: draws up from the floor on entry, fades out at the end
    const rin = oExpo(clamp(lt / 0.22)), ex = k.out(0.16, iCubic);
    s.ruler.style.clipPath = `inset(${((1 - rin) * (s.RB - s.RT)).toFixed(1)}px 0 0 0)`;
    fx(s.ruler, 1 - ex, 0);
    fx(s.base, clamp(lt / 0.15) * (1 - ex), 0);
    // marker: follows his (warped) head top, value counts in cm
    const ma = oExpo(clamp((lt - 0.03) / 0.18)) * (1 - ex);
    const my = Math.max(s.RT + 4, newTop);
    fx(s.mk, ma, 0, `translateY(${my.toFixed(1)}px)`);
    const cm = P.base + (headTop - newTop) / s.ppc;
    txt(s.v, (cm / 100).toFixed(2));
  },
});
