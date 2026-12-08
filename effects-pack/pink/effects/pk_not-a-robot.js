// Not a Robot: a cream verification card rises; a cursor ticks the box, it spins, and an ember tick confirms "human".
FX.def("pk_not-a-robot", {
  name: "Not a Robot", cat: "ui",
  desc: "A cream verification card rises over the frame, a cursor glides in and clicks the checkbox, the box turns into a claret spinner and resolves into a hand-drawn ember tick, then a wine 'Verified human' chip slides out.",
  use: "Jokes about being 'too real', authenticity, proof or human-made content; any 'verified / approved' beat.",
  needs: [],
  params: { label: "I’m not a robot", chip: "Verified human", brand: "VIBE CHECK" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-pop2", 0.06, -20], ["pv-swipe", 0.16, -24, 0.4], ["mouse-click", 0.44, -14, -0.2], ["pv-tick", 0.56, -24], ["pv-tick", 0.66, -24], ["pv-chime", 0.8, -15], ["pv-pop", 0.9, -20, 0.2]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:150px;top:1188px;width:780px;height:204px;";
    const card = el("div", "abs card", wrap);
    card.style.cssText += ";inset:0;border-radius:30px;display:flex;align-items:center;padding:0 40px 0 46px;gap:34px;background:linear-gradient(180deg,#FFFBF7 0%,#FAEEE7 100%);";
    card.innerHTML = `
      <div class="bx" style="position:relative;width:88px;height:88px;flex:none">
        <div class="sq" style="position:absolute;inset:0;border-radius:16px;background:#FFFFFF;border:3px solid rgba(42,11,20,.28);box-shadow:inset 0 2px 6px rgba(110,26,49,.10)"></div>
        <svg class="sp" width="88" height="88" viewBox="0 0 88 88" style="position:absolute;inset:0;overflow:visible">
          <circle cx="44" cy="44" r="34" fill="none" stroke="rgba(142,36,64,.14)" stroke-width="7"/>
          <circle class="arc" cx="44" cy="44" r="34" fill="none" stroke="#8E2440" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="30 100"/>
        </svg>
        <svg class="tk" width="120" height="110" viewBox="0 0 120 110" style="position:absolute;left:-6px;top:-22px;overflow:visible">
          <path class="tp" d="M14 62 L44 92 L108 14" fill="none" stroke="#FF5A1F" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="0 1"/>
        </svg>
      </div>
      <div style="flex:1;font:600 48px/1.1 var(--sans);letter-spacing:-.01em;color:var(--ink);white-space:nowrap">${P.label}</div>
      <div style="width:2px;align-self:stretch;margin:40px 0;background:var(--hair)"></div>
      <div style="width:150px;flex:none;display:flex;flex-direction:column;align-items:center;gap:12px">
        <svg class="em" width="74" height="74" viewBox="0 0 74 74">
          <defs><linearGradient id="pkNrG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B23A5A"/><stop offset="1" stop-color="#6E1A31"/></linearGradient></defs>
          <path d="M37 9 A28 28 0 0 1 64 30" fill="none" stroke="url(#pkNrG)" stroke-width="7" stroke-linecap="round"/>
          <path d="M65 44 A28 28 0 0 1 30 64" fill="none" stroke="#C9707F" stroke-width="7" stroke-linecap="round"/>
          <path d="M16 56 A28 28 0 0 1 14 26" fill="none" stroke="#B8894A" stroke-width="7" stroke-linecap="round"/>
          <path d="M57 19 l9 12 l-14 2 z" fill="#6E1A31"/>
          <circle cx="37" cy="37" r="7" fill="#2A0B14"/>
        </svg>
        <div style="font:700 20px var(--mono);letter-spacing:.16em;color:var(--wine);white-space:nowrap">${P.brand}</div>
      </div>`;
    const tag = el("div", "abs label", wrap);
    tag.style.cssText += ";display:none;";
    tag.innerHTML = "SECURITY CHECK · STEP 1 / 1";
    const chip = el("div", "abs", wrap);
    chip.style.cssText = "left:0;top:226px;height:74px;padding:0 32px 0 26px;border-radius:999px;display:flex;align-items:center;gap:16px;background:linear-gradient(180deg,#7A1F38,#5A132A);color:var(--cream);box-shadow:var(--shadow-sm);font:600 30px var(--sans);white-space:nowrap;";
    chip.innerHTML = `<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="13" fill="none" stroke="rgba(255,247,240,.55)" stroke-width="2"/><path d="M9 15.5 l4 4 l8-9" fill="none" stroke="#FFF7F0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>${P.chip}<span style="font:500 22px var(--mono);letter-spacing:.12em;color:rgba(255,247,240,.6);margin-left:6px">0.42 S</span>`;
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:60px;height:76px;transform-origin:8px 6px;";
    cur.innerHTML = `<svg width="60" height="76" viewBox="0 0 60 76" style="overflow:visible;filter:drop-shadow(0 10px 14px rgba(110,26,49,.35))">
      <path d="M6 4 L6 60 L20 47 L30 70 L40 66 L30 43 L50 43 Z" fill="#2A0B14" stroke="#FFF7F0" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:0;top:0;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:3px solid rgba(110,26,49,.5);";
    const q = (c) => card.querySelector(c);
    return { wrap, card, tag, chip, cur, ring, sq: q(".sq"), sp: q(".sp"), arc: q(".arc"), tp: q(".tp"), bx: q(".bx"), em: q(".em") };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    // card rises on a spring
    const sp = spring(lt, 0.72, 15);
    const cy = (1 - sp) * 140 + ex * 120;
    fx(s.wrap, clamp(lt / 0.12) * (1 - ex), (1 - clamp(sp * 1.4)) * 8 + ex * 6, `translateY(${cy.toFixed(1)}px) scale(${(0.96 + 0.04 * sp).toFixed(4)})`);
    fx(s.tag, oCubic(clamp((lt - 0.14) / 0.25)), 0, `translateX(${((1 - oExpo(clamp((lt - 0.14) / 0.3))) * -20).toFixed(1)}px)`);
    // emblem idles: slow rotation during the spin phase
    s.em.style.transform = `rotate(${(ioCubic(clamp((lt - 0.46) / 0.4)) * 360).toFixed(1)}deg)`;
    // cursor: enters from lower right, glides to the box, clicks, then drifts off
    const bx = 150 + 46 + 44, by = 1188 + 102;       // checkbox centre (world px)
    const cp = oQuint(clamp((lt - 0.1) / 0.32));
    const x0 = 900, y0 = 1650;
    const cx = lerp(x0, bx + 6, cp) + Math.sin(cp * Math.PI) * 60;
    const cyy = lerp(y0, by + 4, cp) - Math.sin(cp * Math.PI) * 40;
    const leave = ioCubic(clamp((lt - 0.62) / 0.4));
    const press = Math.sin(clamp((lt - 0.42) / 0.1) * Math.PI);
    fx(s.cur, clamp((lt - 0.1) / 0.08) * (1 - leave) * (1 - ex), 0,
      `translate(${(cx + leave * 120 - 6).toFixed(1)}px,${(cyy + leave * 90 - 6).toFixed(1)}px) scale(${(1 - 0.14 * press).toFixed(3)})`);
    // click ripple
    const rp = clamp((lt - 0.44) / 0.32);
    fx(s.ring, rp > 0 && rp < 1 ? (1 - rp) * 0.9 : 0, 0, `translate(${bx}px,${by}px) scale(${(0.4 + oCubic(rp) * 0.9).toFixed(3)})`);
    // checkbox -> spinner -> tick
    const spin = clamp((lt - 0.46) / 0.06) * (1 - clamp((lt - 0.76) / 0.06));
    const sqOn = 1 - clamp((lt - 0.45) / 0.06);
    s.sq.style.opacity = sqOn.toFixed(3);
    s.sq.style.transform = `scale(${(1 - 0.1 * press).toFixed(3)})`;
    s.sp.style.opacity = spin.toFixed(3);
    const st = Math.max(0, lt - 0.46);
    s.sp.style.transform = `rotate(${(st * 620 - 90).toFixed(1)}deg) scale(${(0.8 + 0.2 * spin).toFixed(3)})`;
    s.arc.setAttribute("stroke-dasharray", `${(22 + 30 * (0.5 + 0.5 * Math.sin(st * 14))).toFixed(1)} 100`);
    const tk = oCubic(clamp((lt - 0.78) / 0.14));
    s.tp.setAttribute("stroke-dasharray", `${tk.toFixed(4)} 1`);
    const pop = spring(lt - 0.78, 0.45, 20);
    s.bx.style.transform = `scale(${(lt > 0.78 ? 0.85 + 0.15 * pop : 1).toFixed(4)})`;
    // verified chip
    const cpp = spring(lt - 0.88, 0.7, 16);
    fx(s.chip, clamp((lt - 0.88) / 0.08), (1 - clamp(cpp * 1.5)) * 6, `translateY(${((1 - cpp) * -40).toFixed(1)}px)`);
  },
});
