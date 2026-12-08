// Spirit Lift: a pale translucent copy of him rises out of his seated body, hovers with a soft bob, then sinks back in.
FX.def("sc_spirit-lift", {
  name: "Spirit Lift", cat: "person",
  desc: "A pale, translucent copy of him lifts up out of his seated body, trailing soft echoes, hovers weightlessly above the chair and then sinks back down into him with a gentle pulse of light.",
  use: "Out-of-body, daydream, 'my mind left the room' or calm-reflection moments in a talking-head reel.",
  needs: ["cut", "head"],
  params: { lift: 150 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-riser", 0.0, -22], ["pv-shimmer", 0.06, -18, -0.1], ["pv-pad", 0.3, -23], ["pv-reverse", 0.74, -20, 0.1], ["pv-glass", 1.06, -18]],
  setup(L) {
    const mk = () => { const d = el("div", "person", L.IF);
      d.style.webkitMaskImage = d.style.maskImage = "linear-gradient(180deg,#000 0px,#000 640px,rgba(0,0,0,.6) 860px,rgba(0,0,0,0) 1150px)";
      return d; };
    const echoes = [mk(), mk()];
    const ghost = mk();
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:96px;top:520px;white-space:nowrap;";
    tag.innerHTML = `<div style="display:flex;align-items:center;gap:12px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--ink);opacity:.72">
        <span class="dot"></span>OUT OF BODY</div>
      <div class="v" style="font:400 120px/1 var(--serif);color:var(--ink);margin-top:14px;letter-spacing:-.02em">+<span class="n">0</span><i style="font-size:64px;color:var(--slate)"> cm</i></div>`;
    const rule = el("div", "abs", L.OV);
    rule.style.cssText = "left:96px;top:700px;width:300px;height:2px;background:linear-gradient(90deg,rgba(18,24,32,.6),rgba(18,24,32,0));transform-origin:0 50%";
    return { ghost, echoes, tag, n: tag.querySelector(".n"), rule };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, Hh = this.params.lift;
    if (lt >= d + 0.1) return;
    const rise = ioCubic(clamp((lt - 0.03) / 0.5));
    const sink = ioCubic(clamp((lt - (d - 0.4)) / 0.34));
    const bob = Math.sin((lt - 0.4) * 8) * 7 * clamp((lt - 0.45) / 0.2) * (1 - sink);
    const up = Hh * rise * (1 - sink) + bob;
    const u = clamp(up / Hh);
    const vis0 = clamp(lt / 0.12) * (1 - clamp((lt - (d - 0.08)) / 0.08));
    // ghost: brightened, desaturated, cool-tinted copy
    L.person(s.ghost);
    const gF = "grayscale(1) brightness(1.45) contrast(.72)";
    s.ghost.style.filter = gF + ` blur(${(0.6 + 1.6 * (1 - u)).toFixed(2)}px) drop-shadow(0 0 30px rgba(255,255,255,.65))`;
    s.ghost.style.opacity = (vis0 * (0.3 + 0.7 * u)).toFixed(3); s.ghost.style.mixBlendMode = 'screen';
    s.ghost.style.transform = `translate(${(-u * 14).toFixed(1)}px,${(-up).toFixed(1)}px) scale(${(1 + 0.02 * u).toFixed(4)})`;
    s.ghost.style.transformOrigin = "650px 900px";
    s.echoes.forEach((e, i) => {
      L.person(e);
      const f = 0.42 + i * 0.24;
      e.style.filter = gF + ` blur(${(3 + i * 3).toFixed(1)}px)`;
      e.style.mixBlendMode = 'screen'; e.style.opacity = (vis0 * u * (0.45 - i * 0.15) * (0.6 + 0.4 * Math.abs(Math.sin(lt * 3)))).toFixed(3);
      e.style.transform = `translate(${(-u * 14 * f).toFixed(1)}px,${(-up * f).toFixed(1)}px)`;
    });
    // gentle cool lift light behind him on the backdrop
    const c = L.cb, [hx, ht] = k.head;
    if (u > 0.01) {
      const g = c.createRadialGradient(hx, ht + 80 - up, 0, hx, ht + 80 - up, 420);
      g.addColorStop(0, `rgba(250,252,253,${(0.4 * u * vis0).toFixed(3)})`); g.addColorStop(1, "rgba(250,252,253,0)");
      c.fillStyle = g; c.fillRect(hx - 420, ht - 340 - up, 840, 840);
    }
    // readout
    const tin = oExpo(clamp(lt / 0.3)), tout = iCubic(clamp((lt - (d - 0.2)) / 0.16));
    fx(s.tag, tin * (1 - tout), tout * 6, `translateY(${((1 - tin) * 30 - tout * 20).toFixed(1)}px)`);
    txt(s.n, String(Math.round(Math.max(0, up) * 0.34)));
    s.rule.style.transform = `scaleX(${(oExpo(clamp((lt - 0.08) / 0.4)) * (1 - tout)).toFixed(4)})`;
  },
});
