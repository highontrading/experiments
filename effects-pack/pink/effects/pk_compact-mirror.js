// Compact Mirror: a claret-lacquer powder compact springs in, its lid swings open on a gold hinge and the round mirror
// inside frames his face (a live, mirrored reflection), a glint crosses the glass, then it snaps shut and drops away.
FX.def("pk_compact-mirror", {
  name: "Compact Mirror", cat: "person",
  desc: "A claret-lacquer powder compact with a gold VF monogram springs up in front of him, the lid swings open on its hinge in real 3D and the round mirror inside frames his face as a live reflection over a pressed-blush powder pan, a glint crosses the glass, then it snaps shut and drops away.",
  use: "Beauty, grooming, 'check yourself' and confidence beats; anything about self-image or a close look at the face.",
  needs: ["head"],
  params: { monogram: "VF", zoom: 1.28 },
  pre: 0.04, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-pop", 0.12, -20], ["pv-click", 0.24, -14], ["pv-glass", 0.42, -18], ["pv-shimmer", 0.6, -22], ["snap", 0.96, -16], ["pv-whip", 1.06, -22]],
  setup(L) {
    const P = this.params;
    const tr = L.track(Math.min(359, Math.floor((L.item.t0 + 0.5) * 24)));
    const fx0 = tr.head[0], fy0 = (tr.head[1] + tr.head[3]) / 2 + 6;
    const R = 172, GAP = 6, hingeY = fy0 + R + GAP / 2, bcy = hingeY + GAP / 2 + R;
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:0;top:0;width:1080px;height:1920px;perspective:1700px;perspective-origin:${fx0}px ${hingeY}px;transform-origin:${fx0}px ${bcy}px;transform-style:preserve-3d;`;
    // soft focus scrim around the face
    const scrim = el("div", "abs", L.OV);
    scrim.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:radial-gradient(520px 700px at ${fx0}px ${hingeY}px, rgba(74,14,32,0) 40%, rgba(74,14,32,.28) 100%);`;
    L.OV.insertBefore(scrim, root);
    const D = 2 * R;
    const goldRing = (w) => `background:conic-gradient(from 200deg,#8F6A36,#F4DDAE,#B8894A,#7A5A2E,#E9CB92,#B8894A,#8F6A36);padding:${w}px;border-radius:50%;`;
    // contact shadow under the whole compact
    const shad = el("div", "abs", root);
    shad.style.cssText = `left:${fx0 - R}px;top:${bcy - R}px;width:${D}px;height:${D}px;border-radius:50%;background:rgba(110,26,49,.45);filter:blur(26px);transform:translate(14px,30px);`;
    // base: powder pan
    const base = el("div", "abs", root);
    base.style.cssText = `left:${fx0 - R}px;top:${bcy - R}px;width:${D}px;height:${D}px;${goldRing(14)}box-shadow:0 30px 60px rgba(110,26,49,.35);`;
    base.innerHTML = `<div style="width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 50% 40%,#5A132A,#3A0C1C);padding:12px;box-shadow:inset 0 3px 8px rgba(0,0,0,.3)">
      <div style="position:relative;width:100%;height:100%;border-radius:50%;overflow:hidden;background:radial-gradient(120% 120% at 35% 28%,#F6C9CB 0%,#E7A7AF 45%,#CC8190 100%);box-shadow:inset 0 6px 14px rgba(110,26,49,.35), inset 0 -4px 10px rgba(255,255,255,.35)">
        <div style="position:absolute;inset:0;background:repeating-conic-gradient(from 0deg,rgba(255,255,255,.10) 0 3deg,rgba(110,26,49,.06) 3deg 6deg);mix-blend-mode:soft-light"></div>
        <div style="position:absolute;inset:26%;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(255,255,255,.28), 0 0 0 1px rgba(110,26,49,.12)"></div>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:italic 400 92px/1 DMSerif;color:rgba(160,64,84,.5);text-shadow:0 1px 0 rgba(255,255,255,.45),0 -1px 0 rgba(110,26,49,.25)">${P.monogram}</div>
        <div style="position:absolute;left:12%;top:8%;width:46%;height:30%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.35),rgba(255,255,255,0));"></div>
      </div></div>`;
    // lid (rotates on the hinge = its top edge)
    const lid = el("div", "abs", root);
    lid.style.cssText = `left:${fx0 - R}px;top:${hingeY + GAP / 2}px;width:${D}px;height:${D}px;transform-origin:50% ${-GAP / 2}px;transform-style:preserve-3d;`;
    const outer = el("div", "abs", lid);
    outer.style.cssText = `left:0;top:0;width:${D}px;height:${D}px;backface-visibility:hidden;-webkit-backface-visibility:hidden;${goldRing(14)}box-shadow:0 30px 60px rgba(110,26,49,.32);`;
    outer.innerHTML = `<div style="position:relative;width:100%;height:100%;border-radius:50%;overflow:hidden;background:radial-gradient(110% 110% at 32% 24%,#B33A5A 0%,#8E2440 38%,#5A132A 100%);box-shadow:inset 0 -10px 24px rgba(42,11,20,.45)">
        <div style="position:absolute;inset:22px;border-radius:50%;box-shadow:inset 0 0 0 2px rgba(226,193,138,.7)"></div>
        <div style="position:absolute;inset:32px;border-radius:50%;box-shadow:inset 0 0 0 1px rgba(226,193,138,.4)"></div>
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:italic 400 132px/1 DMSerif;background:linear-gradient(160deg,#F7E3B5,#C99B57 45%,#F2D59C 60%,#A57C43);-webkit-background-clip:text;background-clip:text;color:transparent">${P.monogram}</div>
        <div style="position:absolute;left:8%;top:4%;width:60%;height:34%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,255,.42),rgba(255,255,255,0));transform:rotate(-18deg)"></div>
      </div>
      <div style="position:absolute;left:${R - 15}px;bottom:-8px;width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFB08A,#FF5A1F 55%,#C23A0C);box-shadow:0 0 0 4px #D9B77A, 0 4px 8px rgba(110,26,49,.35)"></div>`;
    const inner = el("div", "abs", lid);
    inner.style.cssText = `left:0;top:0;width:${D}px;height:${D}px;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateX(180deg);${goldRing(14)}`;
    inner.innerHTML = `<div style="position:relative;width:100%;height:100%;border-radius:50%;background:#3A0C1C;padding:8px">
      <div class="glass" style="position:relative;width:100%;height:100%;border-radius:50%;overflow:hidden;background:#E6A3AC;border:0;box-shadow:none;backdrop-filter:none;-webkit-backdrop-filter:none">
        <div class="ph" style="position:absolute;left:0;top:0;width:1080px;height:1920px;"></div>
        <div style="position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 3px rgba(255,255,255,.5), inset 0 0 26px rgba(90,19,42,.45)"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(150deg,rgba(255,255,255,.22),rgba(255,255,255,0) 40%,rgba(255,240,245,.08) 70%,rgba(255,255,255,.16))"></div>
        <div class="gl" style="position:absolute;left:-60%;top:-20%;width:34%;height:140%;background:linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.55),rgba(255,255,255,0));transform:rotate(24deg)"></div>
        <div class="fog" style="position:absolute;inset:0;background:radial-gradient(circle,rgba(255,247,240,.85),rgba(248,218,221,.9))"></div>
      </div></div>`;
    lid.querySelector(".glass").className = "";
    const ph = inner.querySelector(".ph"), mR = R - 22;
    const fyr = fy0 + 16;
    ph.style.transformOrigin = `${fx0}px ${fyr}px`;
    ph.style.transform = `translate(${(mR - fx0).toFixed(1)}px,${(mR - fyr).toFixed(1)}px) scale(${-P.zoom},${P.zoom})`;
    // hinge barrel
    const hinge = el("div", "abs", root);
    hinge.style.cssText = `left:${fx0 - 40}px;top:${hingeY - 9}px;width:80px;height:18px;border-radius:9px;background:linear-gradient(180deg,#F4DDAE,#B8894A 55%,#7A5A2E);box-shadow:0 3px 6px rgba(110,26,49,.3);transform:translateZ(2px);`;
    return { root, scrim, shad, base, lid, outer, inner, ph, gl: inner.querySelector(".gl"), fog: inner.querySelector(".fog"), hinge, fx0, bcy };
  },
  frame(k, L, s) {
    const lt = k.lt;
    L.hud("min");
    L.frameEl(s.ph);
    // pop in
    const sp = spring(lt, 0.6, 14);
    const close = ioCubic(clamp((lt - 0.92) / 0.12));
    const drop = iCubic(clamp((lt - 1.03) / 0.17));
    const sc = lerp(0.55, 1, sp) * (1 - 0.25 * drop);
    s.root.style.transform = `translateY(${((1 - sp) * 260 + drop * 900).toFixed(1)}px) scale(${sc.toFixed(4)}) rotate(${((1 - sp) * -10 + drop * 12).toFixed(2)}deg)`;
    s.root.style.opacity = (clamp(lt / 0.06) * (1 - clamp((drop - 0.5) / 0.5))).toFixed(3);
    s.root.style.filter = (1 - clamp(sp * 1.3)) * 6 + drop * 8 > 0.05 ? `blur(${((1 - clamp(sp * 1.3)) * 6 + drop * 8).toFixed(2)}px)` : "none";
    // the lid: opens toward camera with a slight overshoot, snaps shut at the end
    const op = spring(lt - 0.22, 0.55, 11);
    const ang = 180 * op * (1 - close);
    s.lid.style.transform = `translateZ(1px) rotateX(${ang.toFixed(2)}deg)`;
    s.hinge.style.opacity = clamp((ang - 20) / 40).toFixed(3);
    // shadow follows the open lid upward a little
    s.shad.style.opacity = (0.9 * clamp(lt / 0.1)).toFixed(3);
    // mirror: fog clears, glint
    s.fog.style.opacity = (1 - oCubic(clamp((lt - 0.38) / 0.3))).toFixed(3);
    s.gl.style.transform = `translateX(${(ioCubic(clamp((lt - 0.55) / 0.42)) * 620).toFixed(1)}px) rotate(24deg)`;
    s.scrim.style.opacity = (k.env(0.3, 0.2) * clamp((ang - 30) / 120 + 0.2)).toFixed(3);
  },
});
