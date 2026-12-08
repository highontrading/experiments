// Pull to Refresh: the whole shot is dragged down like a feed with rubber-band resistance, revealing an espresso header
// where a ticked spinner fills tick by tick, spins while it 'updates', then the shot snaps back and a fresh headline lands.
FX.def("ls_pull-to-refresh", {
  name: "Pull to Refresh", cat: "ui",
  desc: "The whole frame is dragged down like a feed with rubber-band resistance, a ticked spinner fills in the espresso gap above and spins while it updates, then the shot snaps back and a fresh headline card drops in.",
  use: "Topic changes, 'new update', 'here's the latest', fresh takes or the start of a new segment.",
  needs: [],
  params: { kicker: "Just in · 20:42", head: "The lounge is", em: "open." },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.02, -19, 0], ["pv-tick", 0.18, -24, 0], ["pv-tick2", 0.3, -24, 0], ["pv-tick", 0.42, -23, 0], ["pv-typing", 0.5, -26, 0],
    ["pv-whip", 0.9, -17, 0], ["pv-thump", 0.98, -18, 0], ["pv-pop2", 1.06, -17, 0], ["pv-swipe", 1.4, -22, 0]],
  setup(L) {
    const P = this.params;
    const top = el("div", "abs", L.OV);
    top.style.cssText = "left:0;top:0;width:1080px;height:0;overflow:hidden;background:radial-gradient(80% 140% at 50% 100%,#2B2219,#120D09 70%);";
    top.innerHTML = `<div style="position:absolute;inset:0;background:repeating-linear-gradient(90deg,rgba(246,238,223,.025) 0 1px,transparent 1px 6px)"></div>
      <div class="sp" style="position:absolute;left:540px;top:0;width:0;height:0"></div>
      <div class="lb" style="position:absolute;left:0;width:1080px;text-align:center;font:500 20px var(--mono);letter-spacing:.28em;color:var(--muted)"></div>`;
    const sp = top.querySelector(".sp");
    const ticks = [...Array(12)].map((_, i) => { const t = el("div", "abs", sp);
      t.style.cssText = `left:-3px;top:-42px;width:6px;height:18px;border-radius:3px;background:var(--ivory);transform-origin:3px 42px;transform:rotate(${i * 30}deg)`; return t; });
    const edge = el("div", "abs", L.OV);
    edge.style.cssText = "left:0;top:0;width:1080px;height:60px;background:linear-gradient(180deg,rgba(18,9,3,.6),rgba(18,9,3,0));";
    const hl = el("div", "abs", L.OV);
    hl.style.cssText = "left:96px;top:384px;width:848px;height:200px;";
    hl.innerHTML = `<div class="glass" style="position:absolute;inset:0;border-radius:30px;background:linear-gradient(165deg,rgba(43,34,25,.82),rgba(20,14,10,.8))"></div>
      <div style="position:absolute;left:40px;top:34px;display:flex;align-items:center;gap:12px;font:500 20px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--muted)">
        <span style="width:10px;height:10px;border-radius:50%;background:var(--amber);box-shadow:0 0 14px rgba(255,154,60,.6)"></span>${P.kicker}</div>
      <div style="position:absolute;left:38px;top:74px;height:100px;overflow:hidden;width:780px">
        <div class="hd" style="font:400 92px/100px var(--serif);color:var(--ivory);letter-spacing:-.02em;white-space:nowrap">${P.head} <i>${P.em}</i></div></div>
      <div class="bar" style="position:absolute;left:40px;right:40px;bottom:0;height:2px;background:linear-gradient(90deg,rgba(246,238,223,.0),rgba(246,238,223,.5),rgba(246,238,223,0));transform-origin:0 50%"></div>`;
    return { top, sp, ticks, lb: top.querySelector(".lb"), edge, hl, hd: hl.querySelector(".hd"), bar: hl.querySelector(".bar") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const MAX = 300, P1 = 0.46, P2 = 0.9;
    // drag: resistance grows as it stretches (oQuart), a tiny over-pull, then held while it updates
    let y;
    if (lt < P1) y = MAX * oQuart(clamp(lt / P1)) * (1 + 0.04 * Math.sin(Math.PI * clamp(lt / P1)));
    else if (lt < P2) y = MAX - 22 * oCubic(clamp((lt - P1) / 0.2));
    else { const r = lt - P2; y = (MAX - 22) * (1 - spring(r, 0.62, 17)); }
    if (lt > P2 + 0.5) y = 0;
    const Y = Math.abs(y) < 0.3 ? 0 : y;
    L.cam({ y: Y });
    L.hud(Y > 2 ? false : "full");
    const gap = Math.max(0, Y);
    s.top.style.height = gap.toFixed(1) + "px";
    s.edge.style.transform = `translateY(${gap.toFixed(1)}px)`; s.edge.style.opacity = clamp(gap / 40).toFixed(3);
    const cy = Math.max(gap * 0.5 + 42, 0);
    s.sp.style.top = cy.toFixed(1) + "px";
    s.lb.style.top = (cy + 62).toFixed(1) + "px";
    // ticks fill with the pull, then the spinner rotates; the leading tick glows amber while updating
    const fill = clamp(gap / (MAX - 30)) * 12, loading = lt >= P1 && lt < P2 + 0.05;
    const head = Math.floor((lt - P1) * 22) % 12;
    s.ticks.forEach((t, i) => {
      let a = clamp(fill - i);
      if (loading) { const dd = (head - i + 12) % 12; a = 0.25 + 0.75 * Math.max(0, 1 - dd / 7); }
      t.style.opacity = (a * clamp(gap / 120)).toFixed(3);
      t.style.background = loading && i === head ? "var(--amber)" : "var(--ivory)";
    });
    s.sp.style.transform = `rotate(${(lt < P1 ? gap * 0.6 : MAX * 0.6).toFixed(1)}deg) scale(${(0.6 + 0.4 * clamp(gap / 200)).toFixed(3)})`;
    txt(s.lb, lt < P1 * 0.75 ? "PULL TO REFRESH" : lt < P1 ? "RELEASE TO REFRESH" : loading ? "UPDATING" : "UP TO DATE");
    s.lb.style.opacity = clamp((gap - 140) / 60).toFixed(3);
    // fresh headline drops in after the snap
    const ha = lt - (P2 + 0.12), hin = spring(ha, 0.7, 16), hex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    vis(s.hl, ha > 0);
    if (ha > 0) {
      fx(s.hl, clamp(ha / 0.08) * (1 - hex), hex * 6, `translateY(${((1 - hin) * -50 - hex * 30).toFixed(1)}px) scale(${(1 - hex * 0.04).toFixed(4)})`);
      s.hd.style.transform = `translateY(${((1 - oQuint(clamp((ha - 0.04) / 0.32))) * 100).toFixed(1)}px)`;
      s.bar.style.transform = `scaleX(${oExpo(clamp((ha - 0.1) / 0.4)).toFixed(4)})`;
    }
  },
});
