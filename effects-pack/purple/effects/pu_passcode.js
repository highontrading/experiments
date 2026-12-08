// Passcode: the frame frosts over into a phone passcode screen, six dots fill as keys are tapped, the lock opens and the glass melts away.
FX.def("pu_passcode", {
  name: "Passcode", cat: "ui",
  desc: "The shot frosts over into a violet-glass passcode screen; keys light up as six dots fill, the padlock springs open in saffron and the glass melts away to reveal him sharp.",
  use: "Reveals, 'unlock the secret' and exclusive-access moments: anything that should feel earned before it is shown.",
  needs: [],
  params: { code: "102497", title: "Enter Passcode" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-glass", 0.0, -17], ["pv-tick", 0.2, -19, -0.3], ["pv-tick2", 0.275, -20, 0.0], ["pv-tick", 0.35, -19, 0.3],
        ["pv-tick2", 0.425, -20, -0.3], ["pv-tick", 0.5, -19, 0.0], ["pv-tick2", 0.575, -20, 0.3], ["pv-chime", 0.64, -15], ["pv-whoosh", 0.7, -19]],
  setup(L) {
    const P = this.params;
    const frost = el("div", "abs", L.OV);
    frost.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const ui = el("div", "abs", L.OV); ui.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 900px;";
    const lock = el("div", "abs", ui); lock.style.cssText = "left:504px;top:392px;width:72px;height:84px;";
    lock.innerHTML = `<svg width="72" height="84" viewBox="0 0 36 42" style="overflow:visible">
      <path class="sh" d="M9 19 V12 a9 9 0 0 1 18 0 V19" fill="none" stroke="#F5F1FA" stroke-width="3.2" stroke-linecap="round"/>
      <rect class="bd" x="3" y="18" width="30" height="22" rx="6" fill="#F5F1FA"/>
      <circle cx="18" cy="28" r="2.6" fill="#221B45"/><rect x="16.9" y="28" width="2.2" height="6" rx="1.1" fill="#221B45"/></svg>`;
    const title = el("div", "abs", ui, P.title);
    title.style.cssText = "left:0;width:1080px;top:508px;text-align:center;font:600 42px var(--sans);letter-spacing:-.005em;color:var(--ivory);";
    const dotsW = el("div", "abs", ui); dotsW.style.cssText = "left:0;width:1080px;top:588px;display:flex;justify-content:center;gap:34px;";
    const dots = [...Array(6)].map(() => { const d = el("div", "", dotsW);
      d.style.cssText = "width:28px;height:28px;border-radius:50%;border:2.5px solid rgba(245,241,250,.9);"; return d; });
    const keys = {};
    const lay = [["1", ""], ["2", "ABC"], ["3", "DEF"], ["4", "GHI"], ["5", "JKL"], ["6", "MNO"], ["7", "PQRS"], ["8", "TUV"], ["9", "WXYZ"], ["", ""], ["0", ""], ["", ""]];
    lay.forEach(([n, l], i) => {
      if (!n) return;
      const c = i % 3, r = Math.floor(i / 3);
      const kd = el("div", "abs", ui);
      kd.style.cssText = `left:${300 + c * 240 - 82}px;top:${720 + r * 196}px;width:164px;height:164px;border-radius:50%;
        display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
        background:rgba(245,241,250,.10);border:1px solid rgba(245,241,250,.16);
        box-shadow:inset 0 1px 0 rgba(255,255,255,.14), 0 18px 40px rgba(8,4,28,.22);`;
      kd.innerHTML = `<div style="font:300 76px var(--sans);line-height:.9;color:var(--ivory);letter-spacing:-.02em;font-family:'Inter Display','Inter',sans-serif">${n}</div>
        <div style="font:500 20px var(--mono);letter-spacing:.28em;margin-left:.28em;color:rgba(245,241,250,.72);height:22px">${l}</div>`;
      kd.dataset.r = r; kd.dataset.c = c;
      keys[n] = kd;
    });
    const sides = ["Emergency", "Cancel"].map((t, i) => { const d = el("div", "abs", ui, t);
      d.style.cssText = `left:${i ? 780 - 82 : 300 - 82}px;width:164px;top:${720 + 3 * 196 + 62}px;text-align:center;font:500 32px var(--sans);color:rgba(245,241,250,.86);`; return d; });
    return { frost, ui, lock, sh: lock.querySelector(".sh"), bd: lock.querySelector(".bd"), title, dots, keys, sides, code: P.code };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const fin = k.inn(0.2, oCubic);
    const unlock = clamp((lt - 0.64) / 0.32);           // glass melts after the lock opens
    const um = ioCubic(unlock);
    const fz = fin * (1 - um);
    // frosted violet glass over the whole shot
    const b = 30 * fz;
    s.frost.style.backdropFilter = s.frost.style.webkitBackdropFilter = b > 0.1 ? `blur(${b.toFixed(2)}px) saturate(1.25) brightness(${(1 - 0.18 * fz).toFixed(3)})` : "none";
    s.frost.style.background = `radial-gradient(90% 60% at 50% 38%, rgba(110,91,214,${(0.16 * fz).toFixed(3)}), rgba(22,16,52,${(0.42 * fz).toFixed(3)}) 100%)`;
    // the shot behind leans in slightly while locked, settles when revealed
    L.cam({ s: 1 + 0.05 * fz, oy: 960, ox: 540 });
    // lock-screen UI: springs in, then zooms through on unlock
    const zoom = 1 + 0.16 * oCubic(unlock), uo = 1 - clamp(unlock * 1.8);
    s.ui.style.transform = `scale(${zoom.toFixed(4)})`;
    s.ui.style.opacity = uo.toFixed(3);
    s.ui.style.filter = unlock > 0.02 ? `blur(${(unlock * 10).toFixed(2)}px)` : "none";
    const hsp = spring(lt - 0.02, 0.75, 16);
    fx(s.lock, clamp(hsp * 1.5), 0, `translateY(${((1 - hsp) * 30).toFixed(1)}px)`);
    fx(s.title, clamp(spring(lt - 0.04, 0.75, 16) * 1.5), 0, `translateY(${((1 - spring(lt - 0.04, 0.75, 16)) * 30).toFixed(1)}px)`);
    Object.values(s.keys).forEach(kd => {
      const d = 0.05 + (+kd.dataset.r) * 0.03 + Math.abs(+kd.dataset.c - 1) * 0.015;
      const sp = spring(lt - d, 0.7, 17);
      kd.style.opacity = clamp(sp * 1.4).toFixed(3);
      kd.style.transform = `translateY(${((1 - sp) * 60).toFixed(1)}px) scale(${(0.86 + 0.14 * sp).toFixed(4)})`;
      kd.style.background = "rgba(245,241,250,.10)";
    });
    s.sides.forEach((d, i) => { const sp = spring(lt - 0.15, 0.7, 17); fx(d, clamp(sp * 1.4), 0, `translateY(${((1 - sp) * 40).toFixed(1)}px)`); });
    // key presses
    const tp = (i) => 0.2 + i * 0.075;
    [...s.code].forEach((n, i) => {
      const kd = s.keys[n]; if (!kd) return;
      const a = lt - tp(i);
      if (a >= 0 && a < 0.22) {
        const h = a < 0.03 ? 1 : 1 - oCubic((a - 0.03) / 0.19);
        kd.style.background = `rgba(245,241,250,${(0.10 + 0.5 * h).toFixed(3)})`;
        kd.style.transform = `scale(${(1 - 0.05 * h).toFixed(4)})`;
      }
    });
    s.dots.forEach((d, i) => {
      const a = lt - tp(i);
      const on = a >= 0;
      d.style.background = on ? "#F5F1FA" : "transparent";
      d.style.transform = `scale(${on ? (1 + 0.35 * Math.sin(clamp(a / 0.12) * Math.PI)).toFixed(3) : 1})`;
      // dots ripple in sequence once the code is accepted
      const ok = lt - 0.62 - i * 0.012;
      if (ok > 0) d.style.transform = `translateY(${(-10 * Math.sin(clamp(ok / 0.16) * Math.PI)).toFixed(1)}px)`;
    });
    // the padlock springs open in saffron (the accent)
    const op = spring(lt - 0.62, 0.45, 18);
    const open = lt > 0.62;
    s.sh.setAttribute("stroke", open ? "#FFB547" : "#F5F1FA");
    s.bd.setAttribute("fill", open ? "#FFB547" : "#F5F1FA");
    s.sh.setAttribute("transform", open ? `translate(${(op * 0).toFixed(2)} ${(-op * 5).toFixed(2)}) rotate(${(-op * 28).toFixed(2)} 27 19)` : "");
    s.lock.style.filter = open ? `drop-shadow(0 0 ${(16 * op).toFixed(1)}px rgba(255,181,71,.55))` : "none";
  },
});
