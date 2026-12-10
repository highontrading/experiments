// Pop Quiz: a quiz card with A/B/C options appears; a choice is tapped and the correct answer lights amber with a tick.
FX.def("ls_pop-quiz", {
  name: "Pop Quiz", cat: "ui",
  desc: "A smoked-glass pop-quiz card slides up with a serif question and three A/B/C answers; a tap ripples on the right one, it fills lamp amber with a tick while the other answers dim and reveal their vote shares.",
  use: "Engagement hooks, myth-busting, 'guess before I tell you' moments and any question you want viewers to answer in the comments.",
  needs: [],
  params: { q: "What makes a reel feel <i>premium?</i>", options: ["More effects", "Restraint", "Louder music"], correct: 1, votes: [18, 71, 11] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19], ["pv-pop", 0.16, -23], ["pv-pop2", 0.21, -23], ["pv-pop3", 0.26, -23], ["pv-tick", 0.4, -22], ["pv-click", 0.5, -16], ["success", 0.56, -21], ["pv-whip", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:110px;top:1068px;width:850px;height:420px;";
    w.innerHTML = `
      <div class="glass" style="position:absolute;inset:0;border-radius:32px;background:rgba(26,19,13,.66)"></div>
      <div style="position:absolute;left:40px;top:34px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--sage)">POP QUIZ <span style="color:var(--faint)">·</span> <span style="color:var(--muted)">01 / 03</span></div>
      <svg class="tm" width="44" height="44" viewBox="0 0 44 44" style="position:absolute;right:36px;top:24px"><circle cx="22" cy="22" r="18" fill="none" stroke="rgba(246,238,223,.18)" stroke-width="3"/>
        <circle class="tr" cx="22" cy="22" r="18" fill="none" stroke="#F6EEDF" stroke-width="3" stroke-linecap="round" stroke-dasharray="113.1" stroke-dashoffset="0" transform="rotate(-90 22 22)"/></svg>
      <div style="position:absolute;left:40px;top:70px;font:400 52px/1.1 var(--serif);color:var(--ivory);white-space:nowrap">${P.q}</div>
      <div class="ops"></div>
      <div class="rp" style="position:absolute;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;border:2px solid rgba(246,238,223,.9);opacity:0"></div>`;
    const host = w.querySelector(".ops");
    const ops = P.options.map((t, i) => { const o = el("div", "abs", host);
      o.style.cssText = `left:40px;top:${158 + i * 84}px;width:770px;height:70px;border-radius:35px;overflow:hidden;border:1px solid rgba(246,238,223,.2);background:rgba(246,238,223,.06);`;
      o.innerHTML = `<div class="fl" style="position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(246,238,223,.10)"></div>
        <div class="am" style="position:absolute;inset:0;background:linear-gradient(90deg,#FFB061,#FF9A3C);opacity:0"></div>
        <div class="ky" style="position:absolute;left:12px;top:11px;width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:500 20px var(--mono);
          border:1px solid rgba(246,238,223,.3);color:var(--ivory)">${"ABC"[i]}</div>
        <div class="tx" style="position:absolute;left:80px;top:0;height:70px;display:flex;align-items:center;font:600 28px var(--sans);color:var(--ivory)">${t}</div>
        <div class="pc" style="position:absolute;right:26px;top:0;height:70px;display:flex;align-items:center;font:500 22px var(--mono);letter-spacing:.08em;color:var(--muted);opacity:0">0%</div>
        <svg class="ck" width="30" height="30" viewBox="0 0 30 30" style="position:absolute;right:92px;top:20px;opacity:0"><path d="M6 15.5 L12.5 22 L24 9" fill="none" stroke="#2B2219" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="28" stroke-dashoffset="28"/></svg>`;
      return { o, fl: o.querySelector(".fl"), am: o.querySelector(".am"), ky: o.querySelector(".ky"), tx: o.querySelector(".tx"), pc: o.querySelector(".pc"), ck: o.querySelector(".ck"), ckp: o.querySelector(".ck path") }; });
    return { w, ops, rp: w.querySelector(".rp"), tr: w.querySelector(".tr") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ex = clamp((lt - (d - 0.2)) / 0.2), exE = iCubic(ex);
    const cin = spring(lt, 0.72, 14);
    fx(s.w, clamp(cin * 1.5) * (1 - exE), exE * 6, `translateY(${((1 - cin) * 120 + exE * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * cin).toFixed(3)})`);
    s.tr.setAttribute("stroke-dashoffset", (113.1 * clamp(lt / 0.5)).toFixed(1));
    const tap = 0.5, ut = lt - tap;
    s.ops.forEach((o, i) => {
      const a = spring(lt - 0.14 - i * 0.05, 0.7, 16);
      o.o.style.opacity = clamp(a * 1.6).toFixed(3); o.o.style.transform = `translateY(${((1 - a) * 24).toFixed(1)}px)`;
      const right = i === P.correct;
      const press = ut > 0 && ut < 0.14 && right ? Math.sin(Math.PI * ut / 0.14) : 0;
      o.o.style.transform += ` scale(${(1 - 0.025 * press).toFixed(4)})`;
      const lit = right ? oCubic(clamp((ut - 0.04) / 0.18)) : 0;
      o.am.style.opacity = lit.toFixed(3);
      o.tx.style.color = lit > 0.5 ? "#2B2219" : "var(--ivory)";
      o.ky.style.color = lit > 0.5 ? "#2B2219" : "var(--ivory)"; o.ky.style.borderColor = lit > 0.5 ? "rgba(43,34,25,.4)" : "rgba(246,238,223,.3)";
      const dim = !right ? clamp((ut - 0.06) / 0.2) : 0;
      o.o.style.opacity = (clamp(a * 1.6) * (1 - 0.4 * dim)).toFixed(3);
      // vote shares
      const vp = oCubic(clamp((ut - 0.1) / 0.4));
      o.fl.style.width = (P.votes[i] * vp) + "%";
      o.pc.style.opacity = clamp((ut - 0.1) / 0.15).toFixed(3); txt(o.pc, Math.round(P.votes[i] * vp) + "%");
      o.pc.style.color = lit > 0.5 ? "#2B2219" : "var(--muted)";
      o.ck.style.opacity = right && ut > 0.14 ? "1" : "0";
      o.ckp.setAttribute("stroke-dashoffset", (28 * (1 - oCubic(clamp((ut - 0.14) / 0.16)))).toFixed(1));
    });
    // tap ripple on the right answer
    const rp = clamp(ut / 0.35);
    s.rp.style.left = "560px"; s.rp.style.top = `${158 + P.correct * 84 + 35}px`;
    s.rp.style.opacity = ut > 0 ? (0.9 * (1 - rp)).toFixed(3) : "0";
    s.rp.style.transform = `scale(${(0.5 + rp * 3).toFixed(3)})`;
  },
});
