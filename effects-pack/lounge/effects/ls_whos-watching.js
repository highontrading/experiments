// Who's Watching: a streaming-style profile picker of round avatars, each a different moment of him; a focus ring
// hops to one, it's tapped, and that avatar zooms into the live shot (its circle grows until it IS the frame).
FX.def("ls_whos-watching", {
  name: "Who's Watching", cat: "ui",
  desc: "A 'Who's watching?' profile picker rises over the dimmed room with round avatars of him in different moods; a focus ring hops across, one is tapped, and that circle grows seamlessly into the live shot.",
  use: "Different sides of a person or audience types, 'which one are you?' moments, personas, or a playful re-entry into the talk.",
  needs: ["head"],
  params: { title: "Who's", em: "watching?", names: ["Calm", "Tonight", "Animated", "Unbothered"], pick: 1 },
  pre: 0.02, post: 0.06,
  sfx: [["pv-pad", 0.0, -22, 0], ["pv-pop", 0.08, -21, -0.3], ["pv-pop2", 0.14, -22, 0.3], ["pv-pop3", 0.2, -22, 0], ["pv-tick", 0.32, -21, -0.3], ["pv-tick2", 0.46, -21, 0], ["pv-click", 0.58, -15, 0], ["pv-whoosh", 0.68, -16, 0], ["pv-glow", 0.86, -21, 0]],
  setup(L) {
    const P = this.params;
    const bd = el("div", "abs", L.TOP);
    bd.style.cssText = "left:-60px;top:-60px;width:1200px;height:2040px;background-size:100% 100%;filter:blur(34px) brightness(.36) saturate(.8) sepia(.2);";
    const tint = el("div", "abs", L.TOP);
    tint.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:radial-gradient(80% 55% at 50% 48%,rgba(43,34,25,.35),rgba(18,13,9,.82));";
    const title = el("div", "abs", L.TOP);
    title.style.cssText = "left:0;top:500px;width:1080px;text-align:center;font:400 104px/1 var(--serif);color:#F6EEDF;letter-spacing:-.015em;";
    title.innerHTML = `${P.title} <i>${P.em}</i>`;
    const POS = [[250, 830], [540, 830], [830, 830], [395, 1150], [685, 1150]];
    const FR = [20, null, 110, 300];       // footage frames per avatar (null = live)
    const av = POS.map(([x, y], i) => {
      const w = el("div", "abs", L.TOP);
      w.style.cssText = `left:0;top:0;width:224px;height:224px;margin:-112px 0 0 -112px;border-radius:50%;overflow:hidden;
        box-shadow:0 22px 50px rgba(10,5,2,.55),inset 0 0 0 1px rgba(246,238,223,.2);background:#2B2219;`;
      let inner = null;
      if (i < 4) { inner = el("div", "abs", w); inner.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;background-size:100% 100%;"; }
      else w.innerHTML = `<div style="position:absolute;inset:0;border-radius:50%;border:2px dashed rgba(246,238,223,.35)"></div>
        <svg width="224" height="224" viewBox="0 0 224 224" style="position:absolute;left:0;top:0"><path d="M112 84V140M84 112H140" stroke="rgba(246,238,223,.7)" stroke-width="2.5" stroke-linecap="round"/></svg>`;
      const lab = el("div", "abs", L.TOP);
      lab.style.cssText = "left:0;top:0;width:300px;margin-left:-150px;text-align:center;font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(246,238,223,.7);";
      lab.textContent = i < 4 ? P.names[i] : "Add";
      return { w, inner, lab, x, y, f: FR[i] };
    });
    if (L.need) av.forEach(a => { if (a.f !== null && a.f !== undefined) L.need(L.srcUrl(a.f)); });
    const ring = el("div", "abs", L.TOP);
    ring.style.cssText = "left:0;top:0;width:252px;height:252px;margin:-126px 0 0 -126px;border-radius:50%;border:3px solid #F6EEDF;box-shadow:0 0 30px rgba(246,238,223,.25);";
    const manage = el("div", "abs", L.TOP);
    manage.style.cssText = "left:0;top:1370px;width:1080px;text-align:center;";
    manage.innerHTML = `<span style="display:inline-block;padding:16px 34px;border-radius:999px;border:1px solid rgba(246,238,223,.3);font:500 20px var(--mono);letter-spacing:.24em;color:rgba(246,238,223,.7)">MANAGE PROFILES</span>`;
    return { bd, tint, title, av, ring, manage };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const on = lt < 1.02;
    [s.bd, s.tint, s.title, s.ring, s.manage].forEach(e => vis(e, on));
    s.av.forEach(a => { vis(a.w, on); vis(a.lab, on); });
    if (!on) return;
    const f0 = clamp(Math.floor(k.t0 * 24), 0, 357);
    const zin = clamp((lt - 0.66) / 0.34), zE = ioCubic(zin) * 0.4 + oExpo(zin) * 0.6;
    L.hud(zE > 0.92 ? "full" : false);
    const bdA = oCubic(clamp(lt / 0.16)) * (1 - clamp((zE - 0.6) / 0.4));
    L.frameEl(s.bd, f0); s.bd.style.opacity = bdA.toFixed(3); s.tint.style.opacity = bdA.toFixed(3);
    const ui = (t0) => clamp((lt - t0) / 0.2);
    const fadeOut = 1 - clamp((lt - 0.66) / 0.14);
    const ta = oCubic(ui(0.03)) * fadeOut;
    s.title.style.opacity = ta.toFixed(3); s.title.style.transform = `translateY(${((1 - oExpo(ui(0.03))) * 30 - (1 - fadeOut) * 20).toFixed(1)}px)`;
    const ma = oCubic(ui(0.24)) * fadeOut; s.manage.style.opacity = (ma * 0.9).toFixed(3);
    // focus ring: appears on avatar 0, glides to the chosen one, flashes amber on the tap
    const pick = P.pick, A0 = s.av[0], A1 = s.av[pick];
    const mv = ioCubic(clamp((lt - 0.4) / 0.14));
    const rx = lerp(A0.x, A1.x, mv), ry = lerp(A0.y, A1.y, mv);
    const press = clamp((lt - 0.56) / 0.05) * (1 - clamp((lt - 0.63) / 0.07));
    const tapped = lt > 0.58;
    const ringA = clamp((lt - 0.3) / 0.06) * (1 - clamp((lt - 0.66) / 0.08));
    s.ring.style.opacity = ringA.toFixed(3);
    s.ring.style.borderColor = tapped ? "#FF9A3C" : "#F6EEDF";
    s.ring.style.boxShadow = tapped ? "0 0 36px rgba(255,154,60,.45)" : "0 0 30px rgba(246,238,223,.22)";
    s.ring.style.transform = `translate(${rx.toFixed(1)}px,${ry.toFixed(1)}px) scale(${(1.06 - 0.08 * press).toFixed(3)})`;
    // avatars
    const [hx, ht, , hc] = k.head, hy = (ht + hc) / 2 + 60;
    s.av.forEach((a, i) => {
      const pin = ui(0.06 + i * 0.035), sp = pin <= 0 ? 0 : spring(lt - 0.06 - i * 0.035, 0.55, 17);
      const hover = (i === 0 ? (1 - mv) : i === pick ? mv : 0) * ringA;
      let sc = sp * (1 + 0.06 * hover - 0.06 * (i === pick ? press : 0));
      let cx = a.x, cy = a.y, r = 112;
      let op = clamp(pin * 3);
      if (i === pick && zin > 0) {
        cx = lerp(a.x, hx, zE); cy = lerp(a.y, hy, zE); r = lerp(112 * sc, 1300, Math.pow(zE, 1.6)); sc = 1;
      } else if (zin > 0) { op *= fadeOut; sc *= 1 - 0.15 * (1 - fadeOut); }
      a.w.style.width = a.w.style.height = (2 * r).toFixed(1) + "px";
      a.w.style.margin = `${(-r).toFixed(1)}px 0 0 ${(-r).toFixed(1)}px`;
      a.w.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
      a.w.style.opacity = op.toFixed(3);
      a.w.style.zIndex = i === pick ? "5" : "1";
      if (i === pick && zin > 0) a.w.style.boxShadow = `0 22px 50px rgba(10,5,2,${(0.55 * (1 - zE)).toFixed(3)})`;
      if (a.inner) {
        const f = a.f === null ? k.ft : a.f;
        L.frameEl(a.inner, f);
        const tr = L.track(f).head, fx0 = tr[0], fy0 = (tr[1] + tr[3]) / 2 + 60;
        const S0 = 0.72;
        const ss = i === pick ? lerp(S0, 1, zE) : S0;
        const fx1 = i === pick ? lerp(fx0, hx, zE) : fx0, fy1 = i === pick ? lerp(fy0, hy, zE) : fy0;
        a.inner.style.transform = `translate(${(r - fx1 * ss).toFixed(2)}px,${(r - fy1 * ss).toFixed(2)}px) scale(${ss.toFixed(5)})`;
      }
      const la = clamp((lt - 0.14 - i * 0.035) / 0.18) * (zin > 0 ? fadeOut : 1);
      a.lab.style.opacity = la.toFixed(3);
      a.lab.style.color = i === pick && tapped ? "#F6EEDF" : "rgba(246,238,223,.66)";
      a.lab.style.transform = `translate(${a.x}px,${(a.y + 136 + (1 - oCubic(la)) * 10).toFixed(1)}px)`;
    });
  },
});
