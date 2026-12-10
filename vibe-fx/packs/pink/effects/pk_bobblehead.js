// Bobblehead: his head swells to collectible-toy proportions and bobbles on a spring, while a lacquered display plaque rises beneath him.
FX.def("pk_bobblehead", {
  name: "Bobblehead", cat: "person",
  desc: "His head swells to collectible-toy size and bobbles on a damped spring (tapped once more mid-way), casting a soft claret shadow on his shoulders, while a lacquered claret plaque engraved in gold rises beneath him like a limited-edition figure.",
  use: "Playful, self-aware and 'main character' beats: a wink of humour that still looks collectible.",
  needs: ["cut", "head"],
  params: { title: "Collector's Edition", edition: "No. 07 / 100" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -22], ["pv-pop", 0.06, -14], ["boing", 0.1, -26], ["pv-tick2", 0.52, -18], ["pv-reverse", 0.98, -20]],
  setup(L) {
    // a patch of the empty set that erases his real head under the swollen one (no ghost jaw or glasses)
    const patch = el("div", "person", L.IF);
    patch.style.backgroundImage = `url("${L.plateUrl}")`;
    const sh = el("div", "abs", L.IF);
    sh.style.cssText = "inset:0;filter:drop-shadow(0 14px 18px rgba(110,26,49,.26));";
    const head = el("div", "person", sh);
    const plq = el("div", "abs", L.OV);
    plq.style.cssText = "left:240px;top:1430px;width:600px;height:124px;border-radius:16px;background:linear-gradient(180deg,#8E2440,#6E1A31 55%,#561327);" +
      "box-shadow:inset 0 2px 0 rgba(255,214,222,.35), inset 0 0 0 1.5px rgba(226,193,138,.55), 0 26px 50px rgba(110,26,49,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;";
    const gold = "background:linear-gradient(100deg,#B8894A,#F4DDAE 45%,#C9A266 60%,#9C7438);-webkit-background-clip:text;background-clip:text;color:transparent;";
    plq.innerHTML = `<div style="position:absolute;left:14px;right:14px;top:12px;bottom:12px;border-radius:10px;border:1px solid rgba(226,193,138,.35)"></div>
      <div style="font:400 50px/1 var(--serif);${gold}">The <i>Collector's</i> Edition</div>
      <div style="font:500 20px var(--mono);letter-spacing:.3em;color:rgba(255,247,240,.72)"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:#FF5A1F;margin-right:12px;vertical-align:1px"></span>NO. 07 / 100 · BLUSH</div>`;
    return { sh, head, plq, patch };
  },
  frame(k, L, s) {
    const lt = k.lt, [cx, top, hw, chin] = k.head;
    L.person(s.head); L.need(L.plateUrl);
    // ellipse around the head (incl. ears and a little neck), scaled about the neck
    const rx = hw * 1.3, bot = top + 240;
    s.head.style.clipPath = `inset(${(top - 40).toFixed(1)}px ${(1080 - cx - rx).toFixed(1)}px ${(1920 - bot).toFixed(1)}px ${(cx - rx).toFixed(1)}px round ${rx.toFixed(0)}px ${rx.toFixed(0)}px 30px 30px)`;
    // soft fade under the chin so the swollen head melts onto his collar instead of showing a cut line
    const m = `linear-gradient(180deg, #000 0px, #000 ${(top + 204).toFixed(0)}px, rgba(0,0,0,0) ${(top + 222).toFixed(0)}px)`;
    s.head.style.webkitMaskImage = m; s.head.style.maskImage = m;
    const ox = cx, oy = top + 218;   // scale about the collar so the neck stays planted in the tee
    const ex = k.out(0.24, ioCubic);
    const grow = spring(lt - 0.04, 0.5, 15) * (1 - ex);
    const S = 1 + 0.55 * grow, dy = 0;
    if (S > 1.04) L.hud("min");   // the swollen crown rises into the title band
    // bobble: damped wobble, with a second tap mid-way
    const w1 = lt - 0.1, w2 = lt - 0.52;
    let ang = w1 > 0 ? 13 * Math.exp(-3.2 * w1) * Math.sin(15 * w1) : 0;
    ang += w2 > 0 ? -11 * Math.exp(-3.6 * w2) * Math.sin(16 * w2) : 0;
    let bob = w1 > 0 ? -14 * Math.exp(-4 * w1) * Math.abs(Math.sin(19 * w1)) : 0;
    bob += w2 > 0 ? -10 * Math.exp(-4.5 * w2) * Math.abs(Math.sin(19 * w2)) : 0;
    ang *= (1 - ex); bob *= (1 - ex);
    s.head.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
    s.head.style.transform = `translateY(${(dy + bob).toFixed(2)}px) rotate(${ang.toFixed(3)}deg) scale(${S.toFixed(4)})`;
    s.sh.style.opacity = clamp(lt / 0.04).toFixed(3);
    const pr = hw * 1.25;
    s.patch.style.clipPath = `inset(${(top - 14).toFixed(1)}px ${(1080 - cx - pr).toFixed(1)}px ${(1920 - top - 214).toFixed(1)}px ${(cx - pr).toFixed(1)}px round ${pr.toFixed(0)}px)`;
    s.patch.style.display = S > 1.08 ? "block" : "none";
    s.sh.style.display = S > 1.002 || Math.abs(ang) > 0.05 ? "block" : "none";
    // plaque
    const pp = spring(lt - 0.08, 0.72, 14), po = k.out(0.18, iCubic);
    fx(s.plq, Math.min(clamp((lt - 0.08) / 0.08), 1 - po), 0, `translateY(${((1 - pp) * 120 + po * 60).toFixed(1)}px)`);
  },
});
