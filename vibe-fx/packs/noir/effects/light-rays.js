// Light Rays: a hidden source ignites behind his shoulders and volumetric god-rays fan out through haze,
// slowly rotating and breathing, with dust motes drifting in the beams. He stays in front (cut-out on top).
FX.def("light-rays", {
  name: "Light Rays", cat: "decor",
  desc: "A light ignites behind the speaker and volumetric god-rays fan out through haze around their silhouette, slowly turning and breathing, with dust drifting in the beams.",
  use: "Reveals, 'the moment' beats, product or person hero shots: it turns a plain wall into a lit stage.",
  needs: ["cut", "head"],
  params: { warmth: 0.5 },   // colour of the light, 0 (neutral daylight) .. 1 (deep tungsten); also drives the Kelvin readout
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -22], ["pv-glow", 0.06, -16], ["pv-shimmer", 0.3, -21], ["pv-pad", 0.1, -24]],
  setup(L) {
    const off = document.createElement("canvas"); off.width = 540; off.height = 960;   // half-res ray buffer
    const r = rng(9137);
    // beams fan mostly upward and sideways (light pours up through haze), mixing broad soft shafts and thin crisp ones
    const rays = [...Array(30)].map((_, i) => { const broad = i % 3 === 0;
      const u = r(), a = -Math.PI / 2 + (u - 0.5) * 2 * (Math.PI * 0.46) * (0.35 + 0.65 * Math.abs(u - 0.5) * 2);
      return { a, w: broad ? 0.05 + r() * 0.06 : 0.006 + r() * 0.018, k: broad ? 0.32 + r() * 0.2 : 0.4 + r() * 0.6,
        f: 1.2 + r() * 3, ph: r() * 6.28, len: 0.55 + r() * 0.45 }; });
    const motes = [...Array(70)].map(() => ({ x: r(), y: r(), s: 1 + r() * 2.4, v: 0.02 + r() * 0.06, ph: r() * 6.28, k: 0.3 + r() * 0.7 }));
    const lab = el("div", "abs label", L.OV);
    lab.style.cssText += ";left:72px;top:1480px;white-space:nowrap;";
    lab.innerHTML = `<span class="dot" style="margin-right:14px;vertical-align:2px"></span>KEY · BACKLIGHT <span class="v" style="color:var(--ivory)"></span>`;
    const W = clamp(+this.params.warmth, 0, 1);
    // tint an "r,g,b" colour: saturation around its luminance scaled by warmth / 0.5 (exactly unchanged at the default)
    const tc = (c) => { if (W === 0.5) return c; const v = c.split(",").map(Number), y = 0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2];
      return v.map(ch => Math.round(clamp(y + (ch - y) * W / 0.5, 0, 255))).join(","); };
    const C = Object.fromEntries(["255,242,222", "255,236,210", "255,230,200", "255,240,220", "255,232,205"].map(c => [c, tc(c)]));
    return { off, ox: off.getContext("2d"), rays, motes, lab, v: lab.querySelector(".v"), C, mote: W === 0.5 ? "#FFF4E6" : `rgb(${tc("255,244,230")})`,
      kEnd: 5600 + (0.5 - W) * 4000 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const [hx, ht, hw, chin] = k.head;
    const ign = oExpo(clamp(lt / 0.32));                       // beams shoot out
    const flash = Math.exp(-Math.max(0, lt - 0.05) * 7) * clamp(lt / 0.05);
    const out = iCubic(clamp((lt - (d - 0.22)) / 0.22));
    const I = ign * (1 - out);
    const g = L.cb;
    // 1) darken the room behind him a little so the light has somewhere to go
    g.globalAlpha = 0.5 * I; g.fillStyle = "#040405"; g.fillRect(0, 0, 1080, 1920); g.globalAlpha = 1;
    // 2) rays into a half-res buffer, then blurred onto the canvas behind the person
    const o = s.ox, C = s.C, SX = hx / 2, SY = (ht + 170) / 2;
    o.setTransform(1, 0, 0, 1, 0, 0); o.clearRect(0, 0, 540, 960); o.globalCompositeOperation = "lighter";
    const rot = 0.1 * ioSine(clamp(lt / d)) - 0.05;
    for (const ry of s.rays) {
      const br = (0.55 + 0.45 * Math.sin(lt * ry.f + ry.ph)) * ry.k;
      const len = 1250 * ry.len * ign;
      const a = ry.a + rot, w = ry.w * (0.8 + 0.4 * Math.sin(lt * 2 + ry.ph));
      const grd = o.createRadialGradient(SX, SY, 0, SX, SY, len);
      grd.addColorStop(0, `rgba(${C["255,242,222"]},${(0.7 * br).toFixed(3)})`);
      grd.addColorStop(0.4, `rgba(${C["255,236,210"]},${(0.26 * br).toFixed(3)})`);
      grd.addColorStop(1, `rgba(${C["255,230,200"]},0)`);
      o.fillStyle = grd;
      o.beginPath(); o.moveTo(SX, SY);
      o.lineTo(SX + Math.cos(a - w) * len, SY + Math.sin(a - w) * len);
      o.lineTo(SX + Math.cos(a + w) * len, SY + Math.sin(a + w) * len);
      o.closePath(); o.fill();
    }
    // haze core
    const hz = o.createRadialGradient(SX, SY, 0, SX, SY, 300);
    hz.addColorStop(0, `rgba(${C["255,240,220"]},${(0.5 + 0.4 * flash).toFixed(3)})`); hz.addColorStop(0.3, `rgba(${C["255,232,205"]},.1)`); hz.addColorStop(1, `rgba(${C["255,230,200"]},0)`);
    o.fillStyle = hz; o.fillRect(0, 0, 540, 960);
    // broad soft wash on the wall so the beams sit inside a lit volume (no hard edges)
    o.save(); o.translate(SX, SY); o.scale(1, 1.5);
    const wash = o.createRadialGradient(0, 0, 0, 0, 0, 330);
    wash.addColorStop(0, `rgba(${C["255,236,210"]},.16)`); wash.addColorStop(1, `rgba(${C["255,236,210"]},0)`);
    o.fillStyle = wash; o.fillRect(-540, -700, 1080, 1400); o.restore();
    o.globalCompositeOperation = "source-over";
    g.save();
    g.globalCompositeOperation = "lighter";
    g.globalAlpha = I;
    g.filter = "blur(9px)";
    g.drawImage(s.off, 0, 0, 1080, 1920);
    g.filter = "none";
    // 3) dust motes drifting in the beams
    for (const m of s.motes) {
      const x = m.x * 1080 + Math.sin(lt * 1.3 + m.ph) * 14, y = ((m.y - lt * m.v) % 1 + 1) % 1 * 1500 + 150;
      const dd = Math.hypot(x - hx, y - (ht + 150)) / 900;
      const al = clamp(1 - dd) * m.k * 0.8 * I;
      if (al < 0.02) continue;
      g.globalAlpha = al; g.fillStyle = s.mote;
      g.beginPath(); g.arc(x, y, m.s, 0, Math.PI * 2); g.fill();
    }
    g.restore();
    g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    // a touch of rim / spill on him: the cut-out lifts a hair
    L.cut(true, { filter: `brightness(${(1 + 0.08 * I).toFixed(3)}) contrast(${(1 + 0.05 * I).toFixed(3)})` });
    L.cam({ s: 1 + 0.025 * Math.min(oCubic(clamp(lt / 0.6)), 1 - ioCubic(clamp((lt - (d - 0.25)) / 0.25))) });
    const lp = k.env(0.3, 0.2);
    txt(s.v, `· ${Math.round(3200 + (s.kEnd - 3200) * ign)}K`);
    fx(s.lab, lp * 0.95, 0, `translateY(${((1 - lp) * 14).toFixed(1)}px)`);
  },
});
