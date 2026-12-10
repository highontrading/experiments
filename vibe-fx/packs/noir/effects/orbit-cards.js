// Orbit Cards: reel thumbnails spin in on a tilted orbit around him, passing behind his body and in front of it
// with depth (scale, focus, light), a hairline orbit ring and one ember satellite, then fling out.
FX.def("orbit-cards", {
  name: "Orbit Cards", cat: "person",
  desc: "Vertical thumbnail cards spin in on a tilted 3D orbit around the speaker, passing behind their body and sweeping in front with real depth of field, then fling out.",
  use: "Portfolios, 'my work', series or content-library moments: anything that orbits around the person.",
  needs: ["cut", "head"],
  params: { cards: 6 },   // number of thumbnail cards on the orbit (1-12)
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -16, -0.3], ["pv-shimmer", 0.1, -21, 0.3], ["pv-swipe", 0.45, -21, -0.4], ["pv-whip", 0.92, -17, 0.3]],
  setup(L) {
    const F6 = [20, 80, 140, 200, 250, 320], Z6 = [1, 2.2, 1.35, 2.8, 1.1, 1.7];
    const N = clamp(Math.round(+this.params.cards) || 6, 1, 12);
    const frames = [...Array(N)].map((_, i) => (F6[i % 6] + Math.floor(i / 6) * 27) % 360);   // footage moment shown on each card
    const mk = (parent, f, i) => { const c = el("div", "abs", parent);
      c.style.cssText = "left:-80px;top:-142px;width:160px;height:284px;border-radius:18px;overflow:hidden;border:1px solid rgba(242,237,227,.35);box-shadow:0 24px 50px rgba(0,0,0,.55),0 6px 14px rgba(0,0,0,.4);background:#111;";
      const img = el("div", "abs", c); const zm = Z6[i % 6];
      img.style.cssText = `left:0;top:0;width:160px;height:284px;transform-origin:50% 22%;transform:scale(${zm});`;
      const sh = el("div", "abs", c); sh.style.cssText = "left:0;right:0;bottom:0;height:90px;background:linear-gradient(0deg,rgba(0,0,0,.7),transparent);";
      const t = el("div", "abs", c); t.style.cssText = "left:14px;bottom:12px;font:500 20px var(--mono);letter-spacing:.08em;color:var(--ivory);";
      t.innerHTML = i === 2 ? `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--ember);margin-right:8px;vertical-align:2px"></span>LIVE` : `${Math.floor((5 + i * 7) / 60)}:${String((5 + i * 7) % 60).padStart(2, "0")}`;
      const gl = el("div", "abs", c); gl.style.cssText = "left:-160px;top:0;width:480px;height:284px;background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.14) 50%,transparent 60%);";
      return { c, img, gl, f }; };
    // own stacking contexts, so card z-order never escapes above the person cut-out
    L.IB.style.isolation = "isolate"; L.IF.style.isolation = "isolate";
    const cards = frames.map((f, i) => ({ back: mk(L.IB, f, i), front: mk(L.IF, f, i), i, f }));
    return { cards };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const [hx, ht] = k.head;
    const cx = hx, cy = ht + 430, RX = 420, RY = 175;
    const rin = spring(lt, 0.7, 11);
    const out = iCubic(clamp((lt - (d - 0.22)) / 0.22));
    const R = lerp(0.25, 1, rin) + out * 0.9;
    // fast spin-in that settles into a cruise
    const spin = 1.9 * lt + 2.6 * oExpo(clamp(lt / 0.7)) + 1.4 * out;
    const n = s.cards.length;
    // orbit ring: back half on the canvas behind him, front half in front
    const ringA = clamp(lt / 0.25) * (1 - out) * 0.55;
    const ring = (g, front) => { g.save(); g.strokeStyle = `rgba(242,237,227,${((front ? 0.6 : 0.3) * ringA).toFixed(3)})`; g.lineWidth = 2;
      g.beginPath(); g.ellipse(cx, cy, RX * R, RY * R, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); g.stroke(); g.restore(); };
    ring(L.cb, false); ring(L.cf, true);
    s.cards.forEach(({ back, front, i, f }) => {
      const a = (i / n) * Math.PI * 2 + spin;
      const z = Math.sin(a);                         // +1 = nearest the camera
      const x = cx + Math.cos(a) * RX * R, y = cy + z * RY * R - 60;
      const sc = (0.74 + 0.3 * (z + 1) / 2) * lerp(0.6, 1, rin);
      const ry = -Math.cos(a) * 38;                 // face turns along the orbit
      const isFront = z > 0;
      const on = isFront ? front : back, off = isFront ? back : front;
      vis(off.c, false); vis(on.c, true);
      L.frameEl(on.img, f);
      const op = clamp(lt / 0.12 - i * 0.15 + 0.3) * (1 - clamp(out * 1.4));
      const blur = (isFront ? 0 : (1 - (z + 1)) * 2.4) + out * 6;
      on.c.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) perspective(900px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      on.c.style.opacity = op.toFixed(3);
      on.c.style.filter = `brightness(${(0.55 + 0.45 * (z + 1) / 2).toFixed(3)})` + (blur > 0.05 ? ` blur(${blur.toFixed(2)}px)` : "");
      on.c.style.zIndex = String(Math.round((z + 1) * 100));
      on.gl.style.transform = `translateX(${(-ry * 5).toFixed(1)}px)`;
    });
  },
});
