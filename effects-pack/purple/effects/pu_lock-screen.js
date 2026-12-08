// Lock Screen: the shot shrinks into a phone and becomes its lock-screen wallpaper, the big clock tucked behind his head, a notification landing.
FX.def("pu_lock-screen", {
  name: "Lock Screen", cat: "frame",
  desc: "The shot shrinks into a titanium-violet phone and becomes its lock-screen wallpaper: a huge serif clock rises behind his head with depth, the minute rolls over and a saffron-badged notification drops in.",
  use: "Phone-first moments, 'this is my wallpaper' and app or drop announcements: frame the speaker as the screen people wake up to.",
  needs: ["cut", "head"],
  params: { date: "Tuesday, 8 December", h: "9", m0: "41", m1: "42", app: "VIBE FX", msg: "Your new look just dropped." },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.3, -15], ["pv-glow", 0.2, -22], ["notification", 0.48, -17], ["pv-tick2", 0.72, -20], ["pv-whip", 0.94, -18]],
  setup(L) {
    const P = this.params;
    // clock lives in the world, behind him (depth effect)
    const clk = el("div", "abs", L.IB);
    clk.style.cssText = "left:0;width:1080px;top:236px;text-align:center;white-space:nowrap;font:400 340px var(--serif);line-height:1;letter-spacing:-.02em;color:#F5F1FA;";
    clk.innerHTML = `<span class="h" style="display:inline-block">${P.h}</span><span class="c" style="display:inline-block;margin:0 .02em">:</span><span class="m" style="display:inline-block;position:relative;overflow:hidden;vertical-align:top;height:1em"><span class="mm" style="display:block">${P.m0}<br>${P.m1}</span></span>`;
    // surround + bezel (screen space)
    const cv = el("canvas", "", L.OV); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    // phone UI in screen-local px (1080x1920), transformed with the phone
    const ui = el("div", "abs", L.OV); ui.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    ui.innerHTML = `
      <div style="position:absolute;left:0;top:0;width:1080px;height:640px;background:linear-gradient(180deg,rgba(13,10,28,.38),rgba(13,10,28,0))"></div>
      <div style="position:absolute;left:370px;top:34px;width:340px;height:100px;border-radius:50px;background:#06040F;box-shadow:inset 0 0 0 1px rgba(245,241,250,.06)"></div>
      <div class="sb" style="position:absolute;left:96px;right:96px;top:62px;display:flex;justify-content:space-between;align-items:center;font:600 38px var(--sans);color:var(--ivory)">
        <span>VIBE</span>
        <span style="display:flex;gap:14px;align-items:center">
          <svg width="44" height="30" viewBox="0 0 22 15"><rect x="0" y="10" width="4" height="5" rx="1" fill="#F5F1FA"/><rect x="6" y="7" width="4" height="8" rx="1" fill="#F5F1FA"/><rect x="12" y="4" width="4" height="11" rx="1" fill="#F5F1FA"/><rect x="18" y="0" width="4" height="15" rx="1" fill="#F5F1FA"/></svg>
          <svg width="60" height="30" viewBox="0 0 30 15"><rect x=".75" y=".75" width="24" height="13.5" rx="4" fill="none" stroke="rgba(245,241,250,.6)" stroke-width="1.5"/><rect x="3" y="3" width="17" height="9" rx="2" fill="#F5F1FA"/><rect x="26.5" y="5" width="2" height="5" rx="1" fill="rgba(245,241,250,.6)"/></svg></span></div>
      <svg class="lk" style="position:absolute;left:522px;top:148px" width="36" height="44" viewBox="0 0 22 27"><path d="M5 12 V8 a6 6 0 0 1 12 0 V12" fill="none" stroke="#F5F1FA" stroke-width="2.4"/><rect x="2" y="11" width="18" height="15" rx="4" fill="#F5F1FA"/></svg>
      <div class="dt" style="position:absolute;left:0;width:1080px;top:204px;text-align:center;font:600 42px var(--sans);letter-spacing:.005em;color:rgba(245,241,250,.92)">${P.date}</div>
      <div class="nt" style="position:absolute;left:56px;width:968px;top:1250px;height:184px;border-radius:44px;display:flex;align-items:center;gap:30px;padding:0 36px;
        background:rgba(34,27,69,.55);backdrop-filter:blur(30px) saturate(1.3);-webkit-backdrop-filter:blur(30px) saturate(1.3);border:1px solid rgba(245,241,250,.16);box-shadow:0 30px 60px rgba(8,4,28,.35)">
        <div style="width:104px;height:104px;border-radius:26px;background:linear-gradient(160deg,#FFC870,#FFB547 55%,#F0A032);display:flex;align-items:center;justify-content:center;flex:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.5)">
          <svg width="56" height="56" viewBox="0 0 28 28"><path d="M5 6 L14 23 L23 6" fill="none" stroke="#0D0A1C" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;justify-content:space-between;font:600 34px var(--sans);color:var(--ivory)"><span>${P.app}</span><span style="font-weight:500;color:rgba(245,241,250,.6);font-size:30px">now</span></div>
          <div style="font:500 36px var(--sans);color:rgba(245,241,250,.88);margin-top:6px;white-space:nowrap">${P.msg}</div></div></div>
      <div class="bt" style="position:absolute;left:96px;top:1690px;width:120px;height:120px;border-radius:50%;background:rgba(34,27,69,.5);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);display:flex;align-items:center;justify-content:center">
        <svg width="40" height="56" viewBox="0 0 20 28"><path d="M4 2 H16 V7 L13 12 V26 H7 V12 L4 7 Z" fill="none" stroke="#F5F1FA" stroke-width="2" stroke-linejoin="round"/><circle cx="10" cy="17" r="1.6" fill="#F5F1FA"/></svg></div>
      <div class="bt" style="position:absolute;left:864px;top:1690px;width:120px;height:120px;border-radius:50%;background:rgba(34,27,69,.5);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);display:flex;align-items:center;justify-content:center">
        <svg width="56" height="46" viewBox="0 0 28 23"><path d="M2 6 H8 L10 2 H18 L20 6 H26 V21 H2 Z" fill="none" stroke="#F5F1FA" stroke-width="2" stroke-linejoin="round"/><circle cx="14" cy="13" r="4.5" fill="none" stroke="#F5F1FA" stroke-width="2"/></svg></div>
      <div style="position:absolute;left:390px;top:1872px;width:300px;height:11px;border-radius:6px;background:rgba(245,241,250,.9)"></div>`;
    const q = (c) => ui.querySelector(c);
    return { clk, h: clk.querySelector(".h"), c: clk.querySelector(".c"), m: clk.querySelector(".m"), mm: clk.querySelector(".mm"),
      cv, g: cv.getContext("2d"), ui, sb: q(".sb"), lk: q(".lk"), dt: q(".dt"), nt: q(".nt"), bts: [...ui.querySelectorAll(".bt")] };
  },
  frame(k, L, s) {
    const lt = k.lt, D = k.d;
    const inP = ioQuint(clamp(lt / 0.34)), outP = ioCubic(clamp((lt - (D - 0.26)) / 0.26));
    const m = inP * (1 - outP);
    const S = lerp(1, 0.8, m), dy = 40 * m;
    L.cut(true);
    L.hud(m > 0.02 ? "min" : "full");
    L.cam({ s: S, ox: 540, oy: 960, y: dy });
    const x0 = 540 - 540 * S, y0 = 960 + dy - 960 * S, w = 1080 * S, h = 1920 * S, r = 118 * S * clamp(m * 1.4);
    // surround (violet studio sweep) with the screen punched out, then the bezel
    const g = s.g; g.clearRect(0, 0, 1080, 1920);
    if (m > 0.001) {
      const rr = (x, y, ww, hh, rad) => { g.beginPath(); g.moveTo(x + rad, y); g.arcTo(x + ww, y, x + ww, y + hh, rad); g.arcTo(x + ww, y + hh, x, y + hh, rad); g.arcTo(x, y + hh, x, y, rad); g.arcTo(x, y, x + ww, y, rad); g.closePath(); };
      const bg = g.createRadialGradient(540, 1000, 200, 540, 1000, 1200);
      bg.addColorStop(0, "#2C2366"); bg.addColorStop(0.6, "#1A1440"); bg.addColorStop(1, "#0D0A1C");
      g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920);
      // phone body shadow on the sweep
      g.save(); g.shadowColor = "rgba(8,4,28,.7)"; g.shadowBlur = 90; g.shadowOffsetY = 50; g.fillStyle = "#120E28";
      const bw = 22 * S; rr(x0 - bw, y0 - bw, w + 2 * bw, h + 2 * bw, r + bw); g.fill(); g.restore();
      // titanium-violet frame
      const fr = g.createLinearGradient(x0, y0, x0 + w, y0 + h);
      fr.addColorStop(0, "#5A4F9A"); fr.addColorStop(0.25, "#2A2256"); fr.addColorStop(0.6, "#3E347A"); fr.addColorStop(1, "#1C1640");
      g.fillStyle = fr; rr(x0 - bw, y0 - bw, w + 2 * bw, h + 2 * bw, r + bw); g.fill();
      g.strokeStyle = "rgba(245,241,250,.28)"; g.lineWidth = 1.5; rr(x0 - bw + 1, y0 - bw + 1, w + 2 * bw - 2, h + 2 * bw - 2, r + bw - 1); g.stroke();
      g.fillStyle = "#07050F"; rr(x0 - 6 * S, y0 - 6 * S, w + 12 * S, h + 12 * S, r + 6 * S); g.fill();   // black glass border
      // side buttons
      g.fillStyle = "#3A3172"; [[-1, 420, 120], [-1, 580, 120], [1, 520, 190]].forEach(([sd, yy, hh]) => {
        const bx = sd < 0 ? x0 - bw - 6 : x0 + w + bw; rr(bx, y0 + yy * S, 6, hh * S, 3); g.fill(); });
      g.globalCompositeOperation = "destination-out"; rr(x0, y0, w, h, r); g.fill(); g.globalCompositeOperation = "source-over";
    }
    s.cv.style.opacity = clamp(m * 4).toFixed(3);
    // phone UI
    s.ui.style.transform = `translate(${x0.toFixed(2)}px,${y0.toFixed(2)}px) scale(${S.toFixed(5)})`;
    const uo = clamp((m - 0.55) / 0.3) * (1 - clamp((lt - (D - 0.3)) / 0.1));
    s.ui.style.opacity = uo.toFixed(3);
    s.ui.style.clipPath = `inset(0 round ${(118 * clamp(m * 1.4)).toFixed(1)}px)`;
    fx(s.dt, clamp((lt - 0.22) / 0.2), 0, `translateY(${((1 - oCubic(clamp((lt - 0.22) / 0.25))) * 20).toFixed(1)}px)`);
    // notification drops in from the top of the stack
    const ns = spring(lt - 0.46, 0.66, 15);
    fx(s.nt, clamp(ns * 1.6), 0, `translateY(${((1 - ns) * -90).toFixed(1)}px) scale(${(0.92 + 0.08 * ns).toFixed(4)})`);
    // clock: digits rise in staggered behind him, minute rolls over
    const co = 1 - clamp((lt - (D - 0.3)) / 0.12);
    [s.h, s.c, s.m].forEach((e, i) => { const p = spring(lt - 0.16 - i * 0.05, 0.72, 15);
      e.style.opacity = (clamp(p * 1.5) * co).toFixed(3); e.style.transform = `translateY(${((1 - p) * 90).toFixed(1)}px)`;
      e.style.filter = p < 0.95 ? `blur(${((1 - clamp(p)) * 10).toFixed(2)}px)` : "none"; });
    const roll = oBack(clamp((lt - 0.72) / 0.22), 1.2);
    s.mm.style.transform = `translateY(${(-roll * 50).toFixed(2)}%)`;
  },
});
