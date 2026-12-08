// Tiny Me: a 1:6 scale copy of him drops onto a floating pearl plinth beside him, gets measured, then pops away.
FX.def("pu_tiny-me", {
  name: "Tiny Me", cat: "person",
  desc: "A 1:6 scale copy of him drops onto a floating pearl plinth beside him, squashes on landing, gets measured with a live dimension line, then pops away in a ring of light.",
  use: "Playful 'mini me', collectible or 'pocket version' beats, or to introduce a smaller spin-off of the main idea.",
  needs: ["cut", "head"],
  params: { title: "Mini me", scale: 6, heightCm: 186 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19, -0.5], ["pv-pop2", 0.29, -14, -0.5], ["pv-tick2", 0.44, -22, -0.5], ["pv-tick", 0.62, -24, -0.5], ["pv-pop", 0.97, -14, -0.5]],
  setup(L) {
    const P = { cx: 176, top: 958 };              // plinth centre / top surface
    // soft shadow the floating ledge throws on the paper
    const sh = el("div", "abs", L.IB);
    sh.style.cssText = `left:${P.cx - 110}px;top:${P.top + 150}px;width:220px;height:46px;border-radius:50%;
      background:radial-gradient(closest-side,rgba(8,4,28,.55),rgba(8,4,28,0));filter:blur(10px);`;
    // a soft studio spot on the paper behind the ledge
    const spot = el("div", "abs", L.IB);
    spot.style.cssText = `left:${P.cx - 230}px;top:${P.top - 400}px;width:460px;height:520px;border-radius:50%;
      background:radial-gradient(closest-side,rgba(185,168,242,.30),rgba(185,168,242,.10) 55%,rgba(185,168,242,0));`;
    // the plinth (pearl cylinder)
    const pl = el("div", "abs", L.OV);
    pl.style.cssText = `left:${P.cx - 88}px;top:${P.top - 22}px;width:176px;height:96px;`;
    pl.innerHTML = `
      <div style="position:absolute;left:0;top:22px;width:176px;height:44px;border-radius:0 0 88px 88px / 0 0 22px 22px;
        background:linear-gradient(90deg,#2A2160 0%,#5A4BB8 22%,#B9A8F2 46%,#8C7BE0 62%,#3A2F7E 86%,#1D1640 100%);
        box-shadow:0 26px 40px rgba(8,4,28,.45),0 8px 14px rgba(8,4,28,.35)"></div>
      <div style="position:absolute;left:0;top:0;width:176px;height:44px;border-radius:50%;
        background:radial-gradient(120% 140% at 42% 30%,#FFFFFF 0%,#F5F1FA 34%,#DCD3F0 70%,#B9A8F2 100%);
        box-shadow:inset 0 -2px 0 rgba(110,91,214,.35),inset 0 1px 0 rgba(255,255,255,.9)"></div>
      <div class="cs" style="position:absolute;left:52px;top:12px;width:72px;height:18px;border-radius:50%;
        background:radial-gradient(closest-side,rgba(22,16,52,.55),rgba(22,16,52,0));"></div>`;
    // the tiny him
    const me = el("div", "person", L.OV);
    // dimension line beside him
    const dim = el("div", "abs", L.OV);
    dim.style.cssText = `left:${P.cx + 64}px;top:0;width:2px;height:0;`;
    dim.innerHTML = `<div class="ln" style="position:absolute;left:0;top:0;width:1.5px;height:100%;background:rgba(245,241,250,.75)"></div>
      <div style="position:absolute;left:-7px;top:0;width:16px;height:1.5px;background:rgba(245,241,250,.85)"></div>
      <div style="position:absolute;left:-7px;bottom:0;width:16px;height:1.5px;background:rgba(245,241,250,.85)"></div>`;
    // label under the plinth
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = `left:${P.cx - 120}px;top:${P.top + 92}px;width:240px;text-align:center;`;
    lab.innerHTML = `<div class="serif" style="font-size:60px;line-height:1;font-style:italic;color:var(--ivory);letter-spacing:-.01em">Mini me</div>
      <div class="label" style="margin-top:12px;font-size:20px;letter-spacing:.2em;color:var(--lilac);white-space:nowrap">
        <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--saffron);box-shadow:0 0 10px rgba(255,181,71,.7);vertical-align:3px;margin-right:10px"></span><span class="sc">1:6</span> · <span class="cm" style="color:var(--ivory)">0</span> CM</div>`;
    // pop ring
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "width:160px;height:160px;margin:-80px 0 0 -80px;border-radius:50%;border:2px solid rgba(245,241,250,.9);";
    return { P, spot, sh, pl, cs: pl.querySelector(".cs"), me, dim, lab, cm: lab.querySelector(".cm"), ring };
  },
  frame(k, L, s) {
    const P = s.P, lt = k.lt, d = k.d;
    const sc = 1 / 6;
    // ---- plinth: rises in on a spring, sinks out at the end
    const ps = spring(lt, 0.66, 15);
    const pout = clamp((lt - (d - 0.17)) / 0.17);
    const pe = iCubic(pout);
    const py = (1 - ps) * 90 + pe * 60;
    const pop = Math.min(clamp(lt / 0.12), 1 - pe);
    // landing dip
    const land = 0.29, aL = lt - land;
    const dip = aL > 0 ? Math.exp(-aL * 10) * Math.sin(aL * 26) * 9 : 0;
    fx(s.pl, pop, (1 - clamp(lt / 0.14)) * 6 + pe * 4, `translateY(${(py + dip).toFixed(1)}px) scale(${(0.92 + 0.08 * Math.min(ps, 1.04)).toFixed(4)})`);
    fx(s.spot, pop * clamp((lt - 0.05) / 0.3), 0, `scale(${(0.85 + 0.15 * oCubic(clamp(lt / 0.4))).toFixed(3)})`);
    fx(s.sh, pop * 0.9, 0, `translateY(${(py * 0.4).toFixed(1)}px) scale(${(0.8 + 0.2 * clamp(ps)).toFixed(3)})`);
    // ---- tiny him: falls (accelerating), squashes on landing, settles
    const fp = clamp((lt - 0.08) / (land - 0.08));
    const fallY = -360 * (1 - fp * fp);
    let sqY = 1, sqX = 1;
    if (aL > 0) { const q = Math.exp(-aL * 8.5) * Math.sin(aL * 24 + 0.0); sqY = 1 - 0.12 * q; sqX = 1 + 0.08 * q; }
    else { sqY = 1 + 0.08 * fp; sqX = 1 - 0.04 * fp; }        // stretch while falling
    // pop away
    const tp = clamp((lt - (d - 0.27)) / 0.12);
    const popS = tp < 0.35 ? 1 + 0.16 * oCubic(tp / 0.35) : 1.16 * (1 - iCubic((tp - 0.35) / 0.65));
    const fx0 = k.body ? (k.body[0] + k.body[2]) / 2 : 559, fy0 = 1858;
    const X = P.cx, Y = P.top + 4 + py + dip;
    const S = sc * popS;
    s.me.style.transformOrigin = `${fx0}px ${fy0}px`;
    s.me.style.transform = `translate(${(X - fx0).toFixed(1)}px,${(Y + fallY - fy0).toFixed(1)}px) scale(${(S * sqX).toFixed(4)},${(S * sqY).toFixed(4)})`;
    const meOp = lt < 0.08 ? 0 : clamp((lt - 0.08) / 0.07) * (tp >= 1 ? 0 : 1);
    s.me.style.opacity = meOp.toFixed(3);
    s.me.style.filter = `drop-shadow(0 6px 6px rgba(8,4,28,.35)) blur(${(fp < 1 && fp > 0 ? 1.4 * fp : 0).toFixed(2)}px)`;
    L.person(s.me);
    // contact shadow appears as he nears the plinth
    s.cs.style.opacity = (clamp(fp * fp) * (1 - clamp(tp * 1.5))).toFixed(3);
    // ---- dimension line: grows from feet to head, counter runs
    const hgt = 1515 * sc;                     // ~253 px
    const dm = ioCubic(clamp((lt - 0.38) / 0.36));
    const dOut = clamp((lt - (d - 0.26)) / 0.12);
    s.dim.style.top = (Y - hgt * dm).toFixed(1) + "px";
    s.dim.style.height = Math.max(0, hgt * dm).toFixed(1) + "px";
    s.dim.style.opacity = (clamp((lt - 0.38) / 0.06) * (1 - dOut)).toFixed(3);
    txt(s.cm, String(Math.round(31 * dm)));
    // ---- label
    const la = spring(lt - 0.34, 0.8, 16);
    fx(s.lab, clamp((lt - 0.34) / 0.12) * (1 - pe), (1 - clamp((lt - 0.34) / 0.16)) * 5,
      `translateY(${((1 - la) * 26 + py).toFixed(1)}px)`);
    // ---- pop ring
    const rp = clamp((lt - (d - 0.2)) / 0.2);
    vis(s.ring, rp > 0 && rp < 1);
    if (rp > 0) {
      s.ring.style.left = X + "px"; s.ring.style.top = (Y - hgt * 0.5) + "px";
      s.ring.style.transform = `scale(${(0.25 + oExpo(rp) * 1.0).toFixed(3)})`;
      s.ring.style.opacity = ((1 - rp) * 0.9).toFixed(3);
      s.ring.style.borderWidth = (3 * (1 - rp) + 0.6).toFixed(2) + "px";
    }
  },
});
