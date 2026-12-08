// Before After: a vertical comparison slider sweeps across him; left of the handle is the flat LOG capture, right is the grade.
FX.def("pu_before-after", {
  name: "Before After", cat: "ui",
  desc: "A comparison slider glides across the frame: left of the pearl handle the shot is a flat, washed-out log capture, right of it the rich final grade, with BEFORE / AFTER tags riding the line.",
  use: "Colour, retouch or styling reveals: any 'look at the difference' moment.",
  needs: [],
  params: { before: "Before", after: "After", beforeMeta: "LOG · S-GAMUT", afterMeta: "VELVET GRADE" },
  pre: 0.0, post: 0.12,
  sfx: [["pv-swipe", 0.02, -15, -0.4], ["pv-click", 0.2, -18], ["pv-whip", 0.46, -19, 0.2], ["pv-tick2", 0.74, -22], ["pv-reverse", 0.95, -20, -0.3]],
  setup(L) {
    const P = this.params;
    // the "before" copy of the frame, clipped to the left of the handle
    const bef = el("div", "person", L.IF);
    const wash = el("div", "abs", bef);
    wash.style.cssText = "inset:0;background:linear-gradient(180deg,rgba(196,186,232,.10),rgba(160,148,210,.06));mix-blend-mode:screen;";
    // handle
    const line = el("div", "abs", L.OV);
    line.style.cssText = "left:0;top:0;width:0;height:1920px;";
    line.innerHTML = `
      <div style="position:absolute;left:-1.5px;top:0;width:3px;height:1920px;background:linear-gradient(180deg,rgba(245,241,250,0) 0%,rgba(245,241,250,.95) 12%,rgba(245,241,250,.95) 88%,rgba(245,241,250,0) 100%);box-shadow:0 0 24px rgba(8,4,28,.55),0 0 2px rgba(8,4,28,.6)"></div>
      <div class="knob" style="position:absolute;left:-52px;top:908px;width:104px;height:104px;border-radius:50%;
        background:radial-gradient(120% 120% at 30% 25%,rgba(255,255,255,.34),rgba(245,241,250,.10) 55%,rgba(110,91,214,.12));
        border:1.5px solid rgba(245,241,250,.75);backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);
        box-shadow:0 18px 44px rgba(8,4,28,.5),inset 0 1px 0 rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;gap:14px">
        <svg width="16" height="26" viewBox="0 0 16 26"><path d="M13 3 L3 13 L13 23" fill="none" stroke="#F5F1FA" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <svg width="16" height="26" viewBox="0 0 16 26"><path d="M3 3 L13 13 L3 23" fill="none" stroke="#F5F1FA" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </div>`;
    const tag = (txt0, meta, right) => {
      const t = el("div", "abs", line);
      t.style.cssText = `top:1236px;${right ? "left:30px" : "right:30px"};display:flex;flex-direction:column;align-items:${right ? "flex-start" : "flex-end"};gap:10px;white-space:nowrap;`;
      t.innerHTML = `<div style="display:flex;align-items:center;gap:14px;padding:14px 26px 15px;border-radius:999px;
          background:${right ? "rgba(245,241,250,.92)" : "rgba(22,16,52,.55)"};color:${right ? "var(--ink)" : "var(--ivory)"};
          border:1px solid ${right ? "rgba(255,255,255,.9)" : "var(--hair)"};backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);
          box-shadow:0 14px 36px rgba(8,4,28,.42);font:400 46px var(--serif);letter-spacing:-.01em">
          ${right ? `<span style="width:12px;height:12px;border-radius:50%;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.8)"></span><i>${txt0}</i>` : txt0}</div>
        <div style="font:500 20px var(--mono);letter-spacing:.2em;color:${right ? "var(--ivory)" : "rgba(245,241,250,.72)"};text-shadow:0 2px 10px rgba(8,4,28,.6)">${meta}</div>`;
      return t;
    };
    const tb = tag(P.before, P.beforeMeta, false), ta = tag(P.after, P.afterMeta, true);
    return { bef, line, knob: line.querySelector(".knob"), tb, ta };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // handle path: enters from the right edge, overshoots left, settles slightly right of centre, exits off the left
    const a = spring(lt - 0.02, 0.62, 11);                 // -100 -> 790
    const b = ioCubic(clamp((lt - 0.46) / 0.34));          // 790 -> 470
    const ex = k.out(0.28, ioCubic);                        // -> off the left
    let x = lerp(-100, 790, a);
    x = lerp(x, 470, b);
    x = lerp(x, -100, ex);
    const g = 1 - clamp((k.t - k.t1) / 0.12);              // the after-grade relaxes in the post roll
    const gi = k.inn(0.1);
    const gr = Math.min(gi, g);
    // "after" look on the whole frame: deeper, richer, a touch warm on skin
    L.video({ filter: `contrast(${(1 + 0.12 * gr).toFixed(3)}) saturate(${(1 + 0.24 * gr).toFixed(3)}) brightness(${(1 - 0.02 * gr).toFixed(3)})` });
    // "before" copy: flat log
    const on = x > 0 && lt < k.d + 0.001;
    vis(s.bef, on);
    if (on) {
      L.frameEl(s.bef);
      s.bef.style.filter = "saturate(.6) contrast(.72) brightness(1.07)";
      s.bef.style.clipPath = `inset(0 ${Math.max(0, 1080 - x).toFixed(1)}px 0 0)`;
    }
    const ui = Math.min(k.inn(0.12), 1 - k.out(0.1, iQuad));
    s.line.style.transform = `translateX(${x.toFixed(1)}px)`;
    s.line.style.opacity = ui.toFixed(3);
    // knob squeezes while being dragged fast
    const v = Math.abs(lerp(-100, 790, spring(lt + 0.017, 0.62, 11)) - lerp(-100, 790, spring(lt - 0.017, 0.62, 11)));
    const sq = 1 - clamp(v / 900) * 0.12 + 0.06 * Math.sin(clamp((lt - 0.2) / 0.14) * Math.PI);
    s.knob.style.transform = `scale(${sq.toFixed(3)})`;
    // tags ride with the line, fading in after the first sweep
    const tp = spring(lt - 0.16, 0.7, 13) * (1 - clamp(ex * 2.5));
    fx(s.tb, clamp(tp * 1.5) * (x > 330 ? 1 : clamp((x - 150) / 180)), 0, `translateY(${((1 - tp) * 26).toFixed(1)}px)`);
    fx(s.ta, clamp(tp * 1.5) * (x < 720 ? 1 : clamp((900 - x) / 180)), 0, `translateY(${((1 - tp) * 26).toFixed(1)}px)`);
  },
});
