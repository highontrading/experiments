// Poll: an Instagram-style poll sticker in dark glass; a tap votes and the result bars sweep to their percentages.
FX.def("poll", {
  name: "Poll", cat: "ui",
  desc: "A dark glass poll sticker springs up asking 'Sunglasses indoors?'; a fingertip taps 'Always' and both bars sweep to the live result as the percentages and vote count roll.",
  use: "Engagement beats and rhetorical questions: invite the viewer to pick a side, then reveal the crowd's answer.",
  needs: [],
  params: { question: "Sunglasses indoors?", a: "Always", b: "Never", pa: 78, votes: 12408 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -15], ["pv-click", 0.34, -13], ["pv-tick2", 0.42, -22], ["pv-tick", 0.52, -24], ["pv-tick2", 0.62, -24], ["pv-chime", 0.74, -18], ["pv-swipe", 1.0, -23]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const qw = String(P.question).split(" ");   // the last word of the question is set in italic
    const ques = qw.length > 1 ? `${esc(qw.slice(0, -1).join(" "))} <i>${esc(qw[qw.length - 1])}</i>` : `<i>${esc(P.question)}</i>`;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:150px;top:1110px;width:780px;padding:40px 40px 34px;border-radius:34px;background:rgba(14,14,16,.78);transform-origin:50% 100%;";
    const opt = (cls, label) => `
      <div class="${cls}" style="position:relative;height:96px;border-radius:999px;border:1.5px solid var(--hair);background:rgba(242,237,227,.04);overflow:hidden;margin-top:18px">
        <div class="fill" style="position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;border-radius:999px"></div>
        <div class="row lo" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 34px;font:700 36px var(--sans);color:var(--ivory)">
          <span style="display:flex;align-items:center;gap:16px"><span class="ck" style="width:30px;height:30px;border-radius:50%;border:2px solid var(--faint);display:flex;align-items:center;justify-content:center"></span><span class="lb" style="white-space:nowrap">${label}</span></span><span class="pc" style="font:500 32px var(--mono);letter-spacing:.04em"></span></div>
        <div class="row hi" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 34px;font:700 36px var(--sans);color:var(--ink)">
          <span style="display:flex;align-items:center;gap:16px"><span class="ck" style="width:30px;height:30px;border-radius:50%;background:var(--ember);display:flex;align-items:center;justify-content:center"><svg width="16" height="12" viewBox="0 0 16 12"><path d="M1.5 6.5 L6 10.5 L14.5 1.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="lb" style="white-space:nowrap">${label}</span></span><span class="pc" style="font:700 32px var(--mono);letter-spacing:.04em"></span></div>
      </div>`;
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center"><span class="label" style="font-size:20px">Poll · Live</span><span class="vt label" style="font-size:20px"></span></div>
      <div class="serif qq" style="font-size:76px;line-height:1.02;margin:14px 0 14px;color:var(--ivory);white-space:nowrap">${ques}</div>
      ${opt("oa", esc(P.a))}${opt("ob", esc(P.b))}`;
    const tap = el("div", "abs", L.OV);
    tap.innerHTML = `<div class="r1" style="position:absolute;left:-60px;top:-60px;width:120px;height:120px;border-radius:50%;border:2.5px solid var(--ivory)"></div>
      <div class="r0" style="position:absolute;left:-28px;top:-28px;width:56px;height:56px;border-radius:50%;background:rgba(242,237,227,.35);backdrop-filter:blur(6px);border:1.5px solid rgba(242,237,227,.6)"></div>`;
    const q = (c, r = card) => r.querySelector(c);
    const O = ["oa", "ob"].map(c => { const o = q("." + c); return { o, fill: q(".fill", o), lo: q(".lo", o), hi: q(".hi", o), pcs: [...o.querySelectorAll(".pc")], ckLo: q(".lo .ck", o) }; });
    return { card, O, vt: q(".vt"), tap, r1: q(".r1", tap), r0: q(".r0", tap), qq: q(".qq"), lbs: [...card.querySelectorAll(".lb")],
      pa: clamp(+P.pa, 0, 100), votes: +P.votes, fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (!s.fit && s.qq.offsetWidth) {   // long question / answers shrink to one line (measured once fonts are loaded); defaults untouched
      s.fit = 1;
      const w = s.qq.scrollWidth; if (w > 700) s.qq.style.fontSize = `${(76 * 700 / w).toFixed(1)}px`;
      s.lbs.forEach(e => { const lw = e.offsetWidth; if (lw > 470) e.style.fontSize = `${(36 * 470 / lw).toFixed(1)}px`; });
    }
    const ex = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.18));
    const sp = spring(lt, 0.6, 15);
    fx(s.card, Math.min(clamp(lt / 0.1), 1 - ex), (1 - clamp(lt / 0.14)) * 8 + ex * 10,
      `translateY(${((1 - sp) * 160 + ex * 40).toFixed(1)}px) rotate(${((1 - sp) * -6 - 1.5 * (1 - ex)).toFixed(3)}deg) scale(${((0.88 + 0.12 * sp) * (1 - 0.08 * ex)).toFixed(4)})`);
    // tap on "Always"
    const TAP = 0.34;
    const press = Math.sin(clamp((lt - TAP + 0.04) / 0.14) * Math.PI);
    s.O[0].o.style.transform = `scale(${(1 - 0.035 * press).toFixed(4)})`;
    const ta = clamp((lt - TAP + 0.12) / 0.12) * (1 - clamp((lt - TAP - 0.1) / 0.14));
    const rp = clamp((lt - TAP) / 0.36);
    const cr = s.card.getBoundingClientRect();
    s.tap.style.left = (cr.left + cr.width * 0.36).toFixed(1) + "px";
    s.tap.style.top = (cr.top + cr.height - 230).toFixed(1) + "px";
    s.r0.style.opacity = ta.toFixed(3); s.r0.style.transform = `scale(${(1 - 0.25 * press).toFixed(3)})`;
    s.r1.style.opacity = (rp > 0 && rp < 1 ? (1 - rp) * 0.9 : 0).toFixed(3); s.r1.style.transform = `scale(${(0.4 + oExpo(rp) * 1.2).toFixed(3)})`;
    // result bars
    const PA = s.pa, res = oExpo(clamp((lt - TAP - 0.04) / 0.5));
    [[PA, true], [100 - PA, false]].forEach(([pct, win], i) => {
      const O = s.O[i], w = pct / 100 * res;
      O.fill.style.transform = `scaleX(${Math.max(0.0001, w).toFixed(4)})`;
      O.fill.style.background = win ? "var(--ivory)" : "rgba(242,237,227,.13)";
      O.fill.style.opacity = res > 0 ? 1 : 0;
      const shown = Math.round(pct * res);
      O.pcs.forEach(p => { txt(p, res > 0 ? shown + "%" : ""); });
      // the winning row switches to ink text inside the ivory fill (clip both layers at the fill edge)
      if (win) { const cx = (w * 100).toFixed(2);
        O.hi.style.clipPath = `inset(0 ${(100 - w * 100).toFixed(2)}% 0 0)`; O.lo.style.clipPath = `inset(0 0 0 ${cx}%)`; }
      else { O.hi.style.display = "none"; }
    });
    s.O[1].ckLo.style.opacity = res > 0 ? 0.4 : 1;
    const votes = Math.round(s.votes * (0.94 + 0.06 * res) + (res > 0 ? Math.floor(lt * 37) : 0));
    txt(s.vt, `${fmt(votes)} votes`);
  },
});
