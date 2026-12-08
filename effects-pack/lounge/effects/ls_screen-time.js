// Screen Time: a weekly summary card; last week's bars ghost in as hairline outlines, this week's bars build day by day
// below them, the daily average counts down and an amber 'down 38%' delta lands.
FX.def("ls_screen-time", {
  name: "Screen Time", cat: "ui",
  desc: "A weekly Screen Time card builds its bars day by day under the hairline ghosts of last week's taller bars, the daily average counts down and an amber 'down 38%' delta pill lands.",
  use: "Habits, digital detox, productivity, before/after progress or any weekly stat that went the right way.",
  needs: [],
  params: { avgFrom: 261, avgTo: 162, delta: "38%", days: [3.4, 2.9, 3.1, 2.2, 1.9, 2.6, 1.3], last: [4.6, 4.2, 4.9, 3.8, 4.1, 5.2, 4.4] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -20, 0], ["pv-tick", 0.16, -24, -0.3], ["pv-tick2", 0.26, -24, -0.15], ["pv-tick", 0.36, -24, 0], ["pv-tick2", 0.46, -24, 0.15], ["pv-tick", 0.56, -24, 0.3],
    ["pv-pop2", 0.7, -16, 0.2], ["pv-whip", 0.98, -21, 0]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:96px;top:1100px;width:848px;height:400px;transform-origin:50% 100%;";
    w.innerHTML = `<div class="glass" style="position:absolute;inset:0;border-radius:32px;background:linear-gradient(165deg,rgba(43,34,25,.82),rgba(20,14,10,.8))"></div>
      <div style="position:absolute;left:40px;top:34px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.24em;color:var(--muted)">
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="#E4D5BC" stroke-width="2" stroke-linecap="round"><path d="M11 2.5 V5 M11 17 V19.5 M2.5 11 H5 M17 11 H19.5"/><circle cx="11" cy="11" r="6"/><path d="M11 8 V11 L13 12.5"/></svg>SCREEN TIME</div>
      <div style="position:absolute;left:40px;top:70px;font:400 48px var(--serif);color:var(--ivory)">This <i>week</i></div>
      <div style="position:absolute;right:40px;top:30px;text-align:right">
        <div style="font:500 18px var(--mono);letter-spacing:.2em;color:var(--faint)">DAILY AVERAGE</div>
        <div class="avg" style="font:400 76px/1.05 var(--serif);color:var(--ivory);letter-spacing:-.02em">4h 21m</div></div>
      <div class="dl" style="position:absolute;right:40px;top:140px;height:44px;padding:0 18px;border-radius:999px;background:rgba(255,154,60,.14);border:1.5px solid rgba(255,154,60,.7);
          display:flex;align-items:center;gap:8px;font:700 21px var(--sans);color:var(--amber);transform-origin:100% 50%">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#FF9A3C" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2 V13 M3.5 8.5 L8 13 L12.5 8.5"/></svg>
        ${P.delta} from last week</div>
      <div class="ch" style="position:absolute;left:40px;top:196px;width:768px;height:170px"></div>`;
    const ch = w.querySelector(".ch"), MAXH = 5.4, H = 140;
    const avgY = H - (P.avgTo / 60) / MAXH * H;
    const avl = el("div", "abs", ch);
    avl.style.cssText = `left:0;top:${avgY}px;width:768px;height:0;border-top:1.5px dashed rgba(180,194,156,.55);transform-origin:0 50%`;
    const avt = el("div", "abs", ch, "AVG");
    avt.style.cssText = `right:0;top:${avgY - 24}px;font:500 15px var(--mono);letter-spacing:.2em;color:var(--sage)`;
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    const bars = P.days.map((v, i) => {
      const x = 20 + i * 104;
      const gh = el("div", "abs", ch);
      gh.style.cssText = `left:${x}px;top:${H - P.last[i] / MAXH * H}px;width:62px;height:${P.last[i] / MAXH * H}px;border-radius:12px 12px 4px 4px;border:1.5px solid rgba(228,213,188,.28);border-bottom:none;transform-origin:50% 100%`;
      const b = el("div", "abs", ch);
      b.style.cssText = `left:${x}px;top:${H - v / MAXH * H}px;width:62px;height:${v / MAXH * H}px;border-radius:12px 12px 4px 4px;transform-origin:50% 100%;
        background:${i === 6 ? "linear-gradient(180deg,#F6EEDF,#E4D5BC)" : "linear-gradient(180deg,#C3D0AC,#8FA078)"};box-shadow:inset 0 1px 0 rgba(255,255,255,.35)`;
      const lb = el("div", "abs", ch, days[i]);
      lb.style.cssText = `left:${x}px;top:${H + 10}px;width:62px;text-align:center;font:600 18px var(--mono);color:${i === 6 ? "var(--ivory)" : "var(--faint)"}`;
      return { gh, b, lb };
    });
    return { w, avg: w.querySelector(".avg"), dl: w.querySelector(".dl"), bars, avl, avt, from: P.avgFrom, to: P.avgTo };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = spring(lt, 0.72, 15), ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    fx(s.w, clamp(lt / 0.08) * (1 - ex), ex * 6, `translateY(${((1 - pin) * 60 + ex * 40).toFixed(1)}px) scale(${(lerp(0.96, 1, clamp(pin)) - ex * 0.04).toFixed(4)})`);
    s.bars.forEach((o, i) => {
      const ga = oCubic(clamp((lt - 0.06 - i * 0.02) / 0.25));
      o.gh.style.opacity = (ga * 0.9).toFixed(3); o.gh.style.transform = `scaleY(${ga.toFixed(4)})`;
      const bs = spring(lt - 0.14 - i * 0.07, 0.62, 18);
      o.b.style.transform = `scaleY(${Math.max(0, bs).toFixed(4)})`;
      o.b.style.opacity = (lt > 0.14 + i * 0.07 ? 1 : 0).toFixed(2);
      o.lb.style.opacity = clamp((lt - 0.1 - i * 0.03) / 0.15).toFixed(3);
    });
    const av = oExpo(clamp((lt - 0.62) / 0.3));
    s.avl.style.transform = `scaleX(${av.toFixed(4)})`; s.avt.style.opacity = av.toFixed(3);
    const m = Math.round(lerp(s.from, s.to, ioCubic(clamp((lt - 0.14) / 0.56))));
    txt(s.avg, `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`);
    const dp = spring(lt - 0.7, 0.55, 18);
    s.dl.style.opacity = (lt > 0.7 ? clamp((lt - 0.7) / 0.06) : 0).toFixed(3);
    s.dl.style.transform = `scale(${Math.max(0, lerp(0.6, 1, dp)).toFixed(4)})`;
  },
});
