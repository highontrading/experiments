// Step Out: a translucent pearl copy of him steps forward out of his own body toward the lens, trailing two echoes, and dissolves.
FX.def("pu_step-out", {
  name: "Step Out", cat: "person",
  desc: "A luminous, translucent copy of him peels out of his own body and walks toward the lens, trailing soft echoes and racking out of focus as a depth gauge counts the distance down.",
  use: "Openers, 'the real me' or 'step forward' beats: any moment that should feel like an out-of-body reveal.",
  needs: ["cut", "head"],
  pre: 0.0, post: 0.12,
  sfx: [["pv-whoosh", 0.02, -15, 0.1], ["pv-shimmer", 0.12, -21, 0.25], ["pv-glow", 0.46, -20, 0.3], ["pv-reverse", 0.86, -22, 0.2]],
  setup(L) {
    // echoes first (furthest back), the lead ghost last so it sits on top
    const ghosts = [2, 1, 0].map(n => { const d = el("div", "person", L.IF); d.dataset.n = n; return d; });
    // a halo that travels with the lead ghost (pearl rim light)
    const pool = el("div", "abs", L.IB);
    pool.style.cssText = "left:0;top:0;width:520px;height:120px;margin:-60px 0 0 -260px;border-radius:50%;" +
      "background:radial-gradient(closest-side, rgba(245,241,250,.38), rgba(185,168,242,.14) 55%, transparent);";
    // depth gauge on the left
    const g = el("div", "abs", L.OV);
    g.style.cssText = "left:96px;top:760px;width:220px;height:640px;";
    let ticks = "";
    for (let i = 0; i <= 24; i++) {
      const y = i * 25, big = i % 6 === 0;
      ticks += `<div style="position:absolute;left:${big ? 0 : 6}px;top:${y}px;width:${big ? 26 : 14}px;height:2px;background:${big ? "rgba(245,241,250,.72)" : "rgba(245,241,250,.32)"}"></div>`;
    }
    g.innerHTML = `<div style="position:absolute;left:0;top:-58px;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(245,241,250,.62)">DEPTH</div>
      <div style="position:absolute;left:0;top:0;width:2px;height:602px;background:linear-gradient(180deg,rgba(245,241,250,.5),rgba(185,168,242,.2))"></div>
      ${ticks}
      <div style="position:absolute;left:40px;top:-12px;font:500 20px var(--mono);letter-spacing:.12em;color:rgba(245,241,250,.5)">3.0</div>
      <div style="position:absolute;left:40px;top:588px;font:500 20px var(--mono);letter-spacing:.12em;color:rgba(245,241,250,.5)">0.4</div>
      <div class="mk" style="position:absolute;left:-7px;top:0;width:16px;height:16px;margin-top:-7px;border-radius:50%;background:var(--saffron);box-shadow:0 0 0 5px rgba(255,181,71,.18),0 0 22px rgba(255,181,71,.55)"></div>
      <div class="rd" style="position:absolute;left:40px;top:0;margin-top:-30px;white-space:nowrap;font:400 54px var(--serif);color:var(--ivory);letter-spacing:-.01em"></div>`;
    return { ghosts, pool, g, mk: g.querySelector(".mk"), rd: g.querySelector(".rd") };
  },
  frame(k, L, s) {
    const [hx] = k.head;
    const ex = k.out(0.2, iCubic);
    // lead progress: a step = ease-in-out push toward camera
    const P = (lag) => ioCubic(clamp((k.lt - 0.04 - lag) / 0.98));
    // origin near the lens' principal point so the copy grows like it is approaching (feet drop, head lifts)
    const ox = 560, oy = 700;
    s.ghosts.forEach(d => {
      const n = +d.dataset.n, lag = n * 0.075, p = P(lag);
      const sc = 1 + 0.72 * p, dx = 230 * ioCubic(clamp(p * 1.25));
      const born = clamp((k.lt - 0.03 - lag) / 0.16);
      // fade in quickly, hold, then dissolve as it "passes" the lens
      const a = oCubic(born) * (1 - iCubic(clamp((p - 0.6) / 0.4)));
      const op = a * [0.7, 0.24, 0.12][n] * (1 - ex);
      vis(d, op > 0.003);
      if (op <= 0.003) return;
      d.style.transformOrigin = `${ox}px ${oy}px`;
      d.style.transform = `translate(${dx.toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
      d.style.opacity = op.toFixed(3);
      // closer to the lens = out of focus; the ghost is lifted toward pearl
      const bl = 0.3 + 13 * iQuint(p) + n * 1.2;
      d.style.filter = `brightness(${(1.32 + 0.1 * n).toFixed(2)}) saturate(.55) contrast(.9) blur(${bl.toFixed(2)}px) drop-shadow(0 0 18px rgba(185,168,242,.55))`;
      d.style.mixBlendMode = "screen";
      L.person(d, clamp(k.ft + 3 + n * -2, 0, 357));
    });
    // the source body dims a touch as its double leaves it
    const lead = P(0);
    const dim = Math.sin(clamp(k.lt / 1.1) * Math.PI) * (1 - ex);
    L.video({ filter: `brightness(${(1 - 0.12 * dim).toFixed(3)}) saturate(${(1 - 0.1 * dim).toFixed(3)})` });
    // light pool on the floor under the ghost's feet
    const fy = 700 + (1860 - 700) * (1 + 0.72 * lead), fxp = 560 + (hx - 560) * (1 + 0.72 * lead) + 230 * ioCubic(clamp(lead * 1.25));
    s.pool.style.transform = `translate(${fxp.toFixed(1)}px,${Math.min(fy, 1990).toFixed(1)}px) scale(${(1 + 0.8 * lead).toFixed(3)},${(1 + 0.4 * lead).toFixed(3)})`;
    s.pool.style.opacity = (oCubic(clamp(k.lt / 0.2)) * (1 - iCubic(clamp((lead - 0.5) / 0.5))) * 0.9).toFixed(3);
    // depth gauge
    const ge = k.env(0.24, 0.2, oExpo, iCubic);
    fx(s.g, ge, (1 - ge) * 6, `translateX(${((1 - ge) * -40).toFixed(1)}px)`);
    const m = ioCubic(clamp((k.lt - 0.04) / 0.98));
    const yy = 600 * m;
    s.mk.style.top = yy.toFixed(1) + "px"; s.rd.style.top = yy.toFixed(1) + "px";
    txt(s.rd, `${(3.0 - 2.6 * m).toFixed(1)} m`);
  },
});
