// Print Dialog: a smoked-walnut print dialog with a live preview sets 1 copy, A3, matte; a cursor presses the
// vermilion Print button, the dialog folds into a printer slot and a matte A3 sheet of the shot slides out.
FX.def("cs_print-dialog", {
  name: "Print Dialog", cat: "ui",
  desc: "A smoked-walnut print dialog with a live preview of the shot springs up and sets 1 copy, A3, matte; a cursor presses the vermilion Print button, the dialog folds down into a printer slot and a matte A3 sheet of the frame slides out and settles.",
  use: "Making it real, 'ship it', publishing, printing or turning a moment into a keepsake: a tactile UI beat that ends on a physical print.",
  needs: [],
  params: { copies: 1, paper: "A3", finish: "Matte" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-pop", 0.0, -18, 0.3], ["pv-glass", 0.04, -24, 0.3], ["pv-tick", 0.22, -22, 0.3], ["pv-tick2", 0.32, -22, 0.3], ["mouse-click", 0.44, -18, 0.3], ["mouse-click", 0.7, -15, 0.3], ["pv-send", 0.78, -18, 0.2], ["paper", 0.84, -14, 0.2], ["pv-swipe", 1.3, -21, 0.2]],
  setup(L) {
    const P = this.params;
    const X = 524, Y = 384, Wd = 436;
    const dlg = el("div", "abs", L.OV);
    dlg.style.cssText = `left:${X}px;top:${Y}px;width:${Wd}px;border-radius:28px;overflow:hidden;transform-origin:50% 100%;
      background:linear-gradient(180deg,rgba(46,33,23,.82),rgba(28,20,13,.88));border:1px solid rgba(244,235,221,.18);
      backdrop-filter:blur(24px) saturate(1.2);-webkit-backdrop-filter:blur(24px) saturate(1.2);box-shadow:0 34px 80px rgba(24,12,4,.6),0 8px 24px rgba(24,12,4,.4),inset 0 1px 0 rgba(255,240,220,.12);`;
    const row = (lab, val, cls) => `<div style="display:flex;justify-content:space-between;align-items:center;height:62px;border-top:1px solid rgba(244,235,221,.1)">
        <span style="font:500 21px var(--mono);letter-spacing:.16em;color:var(--muted)">${lab}</span>${val}</div>`;
    dlg.innerHTML = `
      <div style="display:flex;align-items:center;gap:10px;padding:20px 26px 16px">
        <i style="width:12px;height:12px;border-radius:50%;background:rgba(244,235,221,.22)"></i><i style="width:12px;height:12px;border-radius:50%;background:rgba(244,235,221,.22)"></i><i style="width:12px;height:12px;border-radius:50%;background:rgba(244,235,221,.22)"></i>
        <span style="margin-left:auto;font:600 22px var(--sans);color:var(--cream);letter-spacing:.01em">Print</span><span style="margin-left:auto;width:56px"></span></div>
      <div style="display:flex;gap:20px;padding:6px 26px 18px;align-items:center">
        <div style="flex:none;width:116px;height:164px;background:#EFE6D6;border-radius:3px;box-shadow:0 8px 20px rgba(0,0,0,.45);position:relative">
          <div class="pv" style="position:absolute;left:8px;top:8px;width:100px;height:148px;background-size:cover;background-position:45% 45%;filter:saturate(.9) contrast(.95)"></div></div>
        <div style="flex:1">
          <div style="font:400 40px/1.05 var(--serif);color:var(--cream)">Studio <i>print</i></div>
          <div style="margin-top:10px;font:500 20px var(--mono);letter-spacing:.14em;color:var(--tan)" class="hd">A4 · GLOSS</div>
          <div style="margin-top:6px;font:500 20px var(--mono);letter-spacing:.14em;color:var(--faint)">READY</div></div></div>
      <div style="padding:0 26px">
        ${row("COPIES", `<span style="display:flex;align-items:center;gap:14px;font:600 26px var(--sans);color:var(--cream)"><b class="cp" style="font-weight:600;width:20px;text-align:center">0</b>
          <span style="display:flex;border:1px solid rgba(244,235,221,.2);border-radius:10px;overflow:hidden"><i style="width:34px;height:30px;display:flex;align-items:center;justify-content:center;font-style:normal;color:var(--muted)">−</i><i class="plus" style="width:34px;height:30px;display:flex;align-items:center;justify-content:center;font-style:normal;color:var(--cream);border-left:1px solid rgba(244,235,221,.2)">+</i></span></span>`)}
        ${row("PAPER", `<span style="display:flex;align-items:center;gap:10px;padding:6px 14px;border-radius:10px;background:rgba(244,235,221,.08);font:600 24px var(--sans);color:var(--cream)"><span class="pa" style="display:inline-block;width:40px;text-align:right">A4</span><span style="color:var(--muted);font-size:16px">▾</span></span>`)}
        ${row("FINISH", `<span class="seg" style="position:relative;display:flex;border-radius:12px;background:rgba(244,235,221,.08);padding:4px;font:600 22px var(--sans)">
          <span class="knob" style="position:absolute;left:4px;top:4px;width:96px;height:36px;border-radius:9px;background:linear-gradient(180deg,#F4EBDD,#E2D3BB);box-shadow:0 2px 6px rgba(0,0,0,.35)"></span>
          <span class="g" style="position:relative;width:96px;height:36px;display:flex;align-items:center;justify-content:center">Gloss</span><span class="m" style="position:relative;width:96px;height:36px;display:flex;align-items:center;justify-content:center">${P.finish}</span></span>`)}
      </div>
      <div style="display:flex;gap:14px;padding:18px 26px 24px">
        <div style="flex:1;height:58px;border-radius:999px;border:1px solid rgba(244,235,221,.22);display:flex;align-items:center;justify-content:center;font:600 22px var(--sans);color:var(--muted)">Cancel</div>
        <div class="btn" style="flex:1.3;height:58px;border-radius:999px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;font:700 23px var(--sans);color:#FFF4EA;
          background:linear-gradient(180deg,#EE6A43,#E4572E 55%,#C9461F);box-shadow:0 10px 24px rgba(228,87,46,.32),inset 0 1px 0 rgba(255,220,200,.45)">
          <span class="bl">Print</span><i class="bar" style="position:absolute;left:0;bottom:0;height:4px;width:100%;background:rgba(255,244,234,.8);transform-origin:0 50%;transform:scaleX(0)"></i></div></div>`;
    // printer slot + sheet
    const clip = el("div", "abs", L.OV); clip.style.cssText = `left:0;top:0;width:1080px;height:1920px;`;
    const sheet = el("div", "abs", clip);
    const SW = 380, SH = Math.round(SW * 1.414);
    sheet.style.cssText = `left:${X + (Wd - SW) / 2}px;top:0;width:${SW}px;height:${SH}px;border-radius:3px;transform-origin:50% 0;
      background:linear-gradient(170deg,#F5EDE0,#EBE0CD);box-shadow:0 26px 50px rgba(24,12,4,.5),0 4px 10px rgba(24,12,4,.3);`;
    sheet.innerHTML = `<div class="si" style="position:absolute;left:24px;top:24px;right:24px;bottom:70px;background-size:cover;background-position:45% 42%;filter:saturate(.88) contrast(.92) brightness(1.02)"></div>
      <div style="position:absolute;left:24px;right:24px;bottom:22px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(40,28,18,.6)"><span>A3 · MATTE</span><span>1 / 1</span></div>
      <div class="cu" style="position:absolute;left:0;right:0;bottom:0;height:60px;background:linear-gradient(180deg,rgba(40,22,8,0),rgba(40,22,8,.12))"></div>`;
    const slot = el("div", "abs", L.OV);
    slot.style.cssText = `left:${X + 10}px;top:0;width:${Wd - 20}px;height:44px;border-radius:22px;background:linear-gradient(180deg,#46331F,#241A12 60%,#1A120C);border:1px solid rgba(244,235,221,.16);
      box-shadow:0 14px 30px rgba(24,12,4,.55),inset 0 2px 0 rgba(227,192,138,.65),inset 0 -2px 0 rgba(0,0,0,.4);`;
    slot.innerHTML = `<div style="position:absolute;left:24px;right:24px;top:24px;height:5px;border-radius:3px;background:#0B0705;box-shadow:inset 0 1px 2px rgba(0,0,0,.8)"></div>
      <span style="position:absolute;right:18px;top:9px;width:9px;height:9px;border-radius:50%;background:#E3C08A;box-shadow:0 0 8px rgba(227,192,138,.7)"></span>`;
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:40px;height:52px;filter:drop-shadow(0 6px 8px rgba(24,12,4,.55));";
    cur.innerHTML = `<svg width="40" height="52" viewBox="0 0 40 52"><path d="M3 3 L3 40 L12 31 L18 46 L25 43 L19 28 L32 28 Z" fill="#F4EBDD" stroke="#17110C" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
    const q = (c) => dlg.querySelector(c);
    return { X, Y, Wd, SW, SH, dlg, cp: q(".cp"), pa: q(".pa"), knob: q(".knob"), g: q(".g"), m: q(".m"), btn: q(".btn"), bl: q(".bl"), bar: q(".bar"), pv: q(".pv"), hd: q(".hd"), plus: q(".plus"),
      slot, clip, sheet, si: sheet.querySelector(".si"), cur };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const DH = s.dlg.offsetHeight || 560;
    // phases
    const inP = spring(lt, 0.68, 15);
    const fold = ioCubic(clamp((lt - 0.8) / 0.22));            // dialog folds down into the slot
    const exit = iCubic(clamp((lt - (d - 0.4)) / 0.26));
    // dialog
    const dOp = clamp(lt / 0.08) * (1 - clamp((fold - 0.6) / 0.4));
    fx(s.dlg, dOp, (1 - clamp(inP)) * 8, `translateY(${((1 - inP) * 40).toFixed(1)}px) scale(${(0.94 + 0.06 * inP).toFixed(4)},${((0.94 + 0.06 * inP) * (1 - 0.95 * fold)).toFixed(4)})`);
    L.frameEl(s.pv); s.pv.style.backgroundSize = "cover";
    // values set
    txt(s.cp, lt > 0.24 ? String(P.copies) : "0");
    s.plus.style.background = lt > 0.22 && lt < 0.3 ? "rgba(244,235,221,.18)" : "transparent";
    const pr = clamp((lt - 0.3) / 0.12);
    txt(s.pa, pr > 0.5 ? P.paper : "A4");
    s.pa.style.transform = `translateY(${(Math.sin(Math.PI * pr) * -6).toFixed(1)}px)`; s.pa.style.opacity = (1 - 0.6 * Math.sin(Math.PI * pr)).toFixed(3);
    const kp = spring(lt - 0.44, 0.62, 18);
    s.knob.style.transform = `translateX(${(96 * clamp(kp, 0, 1.02)).toFixed(1)}px)`;
    txt(s.hd, `${pr > 0.5 ? P.paper : "A4"} · ${kp > 0.5 ? P.finish.toUpperCase() : "GLOSS"}`);
    s.g.style.color = kp > 0.5 ? "var(--muted)" : "var(--ink)"; s.m.style.color = kp > 0.5 ? "var(--ink)" : "var(--muted)";
    // print button press
    const press = Math.sin(Math.PI * clamp((lt - 0.68) / 0.12));
    s.btn.style.transform = `scale(${(1 - 0.05 * press).toFixed(4)})`;
    s.btn.style.filter = `brightness(${(1 - 0.12 * press).toFixed(3)})`;
    const bp = clamp((lt - 0.72) / 0.14);
    s.bar.style.transform = `scaleX(${oCubic(bp).toFixed(4)})`;
    txt(s.bl, lt > 0.72 ? "Printing…" : "Print");
    // cursor path: enters from lower right -> "+" (0.22) -> paper (0.32) -> Matte (0.44) -> Print (0.7) -> away
    const X = s.X, Y = s.Y;
    const pts = [[0.06, X + 520, Y + 700], [0.2, X + 410, Y + 306], [0.3, X + 340, Y + 368], [0.42, X + 352, Y + 432], [0.62, X + 290, Y + 512], [0.7, X + 286, Y + 516], [0.86, X + 520, Y + 640]];
    let cx = pts[0][1], cy = pts[0][2];
    for (let i = 0; i < pts.length - 1; i++) { const [t0, x0, y0] = pts[i], [t1, x1, y1] = pts[i + 1];
      if (lt >= t0 && lt <= t1) { const u = ioCubic((lt - t0) / (t1 - t0)); cx = lerp(x0, x1, u); cy = lerp(y0, y1, u); }
      else if (lt > t1) { cx = x1; cy = y1; } }
    const click = [0.22, 0.32, 0.44, 0.7].reduce((a, t) => Math.max(a, Math.sin(Math.PI * clamp((lt - t + 0.03) / 0.08))), 0);
    const ca = clamp((lt - 0.06) / 0.1) * (1 - clamp((lt - 0.78) / 0.1));
    fx(s.cur, ca, 0, `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) scale(${(1 - 0.12 * click).toFixed(3)})`);
    // slot appears where the dialog bottom folds to; the sheet feeds out of it
    const slotY = Y + DH * 0.98 - 20;
    const sa = clamp((fold - 0.5) / 0.3) * (1 - exit);
    fx(s.slot, sa * (1 - clamp(exit * 3)), 0, `translateY(${(slotY + exit * 40).toFixed(1)}px) scaleX(${(0.9 + 0.1 * clamp((fold - 0.5) / 0.5)).toFixed(3)})`);
    const feed = oCubic(clamp((lt - 0.9) / 0.34));
    const settle = Math.exp(-Math.max(0, lt - 1.2) * 8) * Math.sin(Math.max(0, lt - 1.2) * 18) * (lt > 1.2 ? 1 : 0);
    const sy = slotY + 26 - s.SH + s.SH * feed + exit * 1100;
    const on = feed > 0.001 && exit < 1;
    vis(s.clip, on);
    if (on) {
      s.clip.style.clipPath = `polygon(0 ${slotY + 26}px,1080px ${slotY + 26}px,1080px 1920px,0 1920px)`;
      if (exit > 0) s.clip.style.clipPath = "none";
      s.sheet.style.transform = `translateY(${sy.toFixed(1)}px) translateX(${(-exit * 120).toFixed(1)}px) rotate(${(settle * 1.4 - exit * 14).toFixed(2)}deg) perspective(900px) rotateX(${(-8 * (1 - feed) + 3 * settle).toFixed(2)}deg)`;
      s.sheet.style.opacity = "1";
      s.sheet.style.filter = exit > 0 ? `blur(${(Math.sin(Math.PI * exit) * 3).toFixed(1)}px)` : "none";
      // frozen frame of the shot at the moment of printing
      L.frameEl(s.si, Math.max(0, Math.min(359, Math.round((k.t0 + 0.7) * 24)))); s.si.style.backgroundSize = "cover";
    }
  },
});
