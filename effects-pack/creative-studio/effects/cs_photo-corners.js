// Photo Corners: the live shot shrinks into a bordered print and sinks onto a cream photo-album page; four espresso
// paper photo corners slide on and press over its corners, a handwritten caption writes itself underneath, then the
// print lifts back out of the album to fill the frame.
FX.def("cs_photo-corners", {
  name: "Photo Corners", cat: "frame",
  desc: "The live shot shrinks into a bordered print and sinks onto a cream photo-album page; four glossy espresso photo corners slide on and press over its corners, a handwritten caption writes itself underneath, then the print lifts back out of the album to fill the frame.",
  use: "Memories, throwbacks, 'remember this', endings and nostalgic or family moments.",
  needs: [],
  params: { caption: "studio days, december" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["paper", 0.26, -17], ["pv-tick", 0.3, -21, -0.4], ["pv-tick2", 0.36, -21, 0.4], ["pv-tick", 0.42, -21, -0.4], ["pv-tick2", 0.48, -21, 0.4], ["pv-typing", 0.55, -26], ["pv-reverse", 1.1, -19], ["pv-whip", 1.26, -17]],
  setup(L) {
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;overflow:hidden;";
    const page = el("div", "abs", root);
    page.style.cssText = "inset:0;background:radial-gradient(90% 70% at 85% 30%,#F6EEE0 0%,#EADFCB 55%,#D9CBB2 100%);";
    page.innerHTML = `
      <div style="position:absolute;inset:0;opacity:.5;background:repeating-linear-gradient(17deg,rgba(140,106,72,.05) 0 1px,rgba(0,0,0,0) 1px 4px),repeating-linear-gradient(-71deg,rgba(255,255,255,.08) 0 1px,rgba(0,0,0,0) 1px 5px)"></div>
      <div style="position:absolute;left:0;top:0;width:120px;height:1920px;background:linear-gradient(90deg,rgba(60,40,20,.45),rgba(60,40,20,.12) 50%,rgba(60,40,20,0))"></div>
      <div style="position:absolute;left:42px;top:0;width:2px;height:1920px;background:repeating-linear-gradient(180deg,rgba(60,40,20,.35) 0 10px,rgba(0,0,0,0) 10px 26px)"></div>`;
    const cap = el("div", "abs", page);
    cap.style.cssText = "left:0;right:60px;top:1462px;text-align:center;font:400 66px/1 Hand;color:#5A3E26;white-space:nowrap;";
    const capIn = el("span", "", cap); capIn.style.cssText = "display:inline-block;";
    const stamp = el("div", "abs", page);
    stamp.style.cssText = "left:850px;top:1470px;font:500 20px var(--mono);letter-spacing:.2em;color:#E4572E;border:2px solid #E4572E;border-radius:4px;padding:6px 10px;transform:rotate(-8deg);opacity:.85;";
    stamp.textContent = "12·26";
    // the print (in full-frame coordinates, plus a border)
    const B = 44;
    const shadow = el("div", "abs", root);
    shadow.style.cssText = `left:${-B}px;top:${-B}px;width:${1080 + 2 * B}px;height:${1920 + 2 * B}px;background:rgba(40,22,8,.6);filter:blur(34px);transform-origin:540px 960px;`;
    const print = el("div", "abs", root);
    print.style.cssText = `left:${-B}px;top:${-B}px;width:${1080 + 2 * B}px;height:${1920 + 2 * B}px;background:linear-gradient(160deg,#FBF6EC,#EFE6D6);transform-origin:${540 + B}px ${960 + B}px;
      box-shadow:inset 0 0 0 1px rgba(140,106,72,.2);`;
    const img = el("div", "abs", print); img.style.cssText = `left:${B}px;top:${B}px;width:1080px;height:1920px;`;
    const sheen = el("div", "abs", print); sheen.style.cssText = `left:${B}px;top:${B}px;width:1080px;height:1920px;background:linear-gradient(115deg,rgba(255,250,240,0) 45%,rgba(255,250,240,.16) 60%,rgba(255,250,240,0) 72%);`;
    // corners (in print space)
    const C = 190;
    const corners = [[0, 0, 0], [1, 0, 90], [1, 1, 180], [0, 1, 270]].map(([u, v, r]) => {
      const w = el("div", "abs", print);
      w.style.cssText = `left:${u ? 1080 + 2 * B - C + 30 : -30}px;top:${v ? 1920 + 2 * B - C + 30 : -30}px;width:${C}px;height:${C}px;`;
      w.innerHTML = `<div style="position:absolute;inset:0;transform:rotate(${r}deg)">
        <div style="position:absolute;inset:0;clip-path:polygon(0 0,100% 0,0 100%);background:rgba(24,12,4,.5);filter:blur(8px);transform:translate(-4px,10px)"></div>
        <div style="position:absolute;inset:0;clip-path:polygon(0 0,100% 0,0 100%);background:linear-gradient(135deg,#3A2C20 0%,#1E1610 45%,#120C08 100%)"></div>
        <div style="position:absolute;inset:0;clip-path:polygon(0 0,100% 0,0 100%);background:linear-gradient(45deg,rgba(255,240,215,0) 44%,rgba(255,240,215,.28) 49%,rgba(255,240,215,0) 53%)"></div></div>`;
      return { w, u, v };
    });
    return { root, page, cap, capIn, stamp, shadow, print, img, corners, B };
  },
  frame(k, L, s) {
    const CAP = (k.params && k.params.caption) || "studio days, december";
    const lt = k.lt, d = k.d;
    const live = lt < d;
    vis(s.root, live); if (!live) return;
    L.hud("min");
    // sink in (0..0.32) with a little settle, lift out (last 0.3 s)
    const pin = ioCubic(clamp(lt / 0.32)), pout = ioQuint(clamp((lt - (d - 0.3)) / 0.3));
    const p = pin * (1 - pout);
    const settle = lt > 0.32 ? Math.sin((lt - 0.32) * 18) * Math.exp(-(lt - 0.32) * 8) * 0.006 : 0;
    const drift = 0.012 * ioSine(clamp((lt - 0.3) / (d - 0.6)));
    const S = lerp(1, 0.56, p) * (1 + settle + drift * p), R = lerp(0, -2.2, p), TY = lerp(0, -96, p);
    s.print.style.transform = `translateY(${TY.toFixed(1)}px) rotate(${R.toFixed(3)}deg) scale(${S.toFixed(4)})`;
    // shadow: wide and soft while lifted, tight once it lies on the page
    const lifted = 1 - clamp((lt - 0.2) / 0.14) + pout;
    s.shadow.style.transform = `translate(${(-14 - 26 * lifted).toFixed(1)}px,${(TY + 18 + 40 * lifted).toFixed(1)}px) rotate(${R.toFixed(3)}deg) scale(${(S * 0.99).toFixed(4)})`;
    s.shadow.style.opacity = (0.95 * p).toFixed(3);
    s.shadow.style.filter = `blur(${(18 + 30 * lifted).toFixed(1)}px)`;
    s.page.style.opacity = clamp(p * 1.6).toFixed(3);
    L.frameEl(s.img);
    // corners slide on diagonally and press down
    s.corners.forEach((cn, i) => {
      const a = lt - (0.3 + i * 0.06);
      const q = spring(a, 0.62, 22), off = (1 - clamp(q)) * 90;
      const gone = clamp((lt - (d - 0.34)) / 0.1);
      cn.w.style.opacity = (a > 0 ? clamp(a / 0.05) * (1 - gone) : 0).toFixed(3);
      cn.w.style.transform = `translate(${((cn.u ? 1 : -1) * (off + gone * 40)).toFixed(1)}px,${((cn.v ? 1 : -1) * (off + gone * 40)).toFixed(1)}px) scale(${(1 + 0.08 * Math.max(0, 1 - q)).toFixed(3)})`;
    });
    // caption writes on (left-to-right reveal) and the date stamp thumps
    txt(s.capIn, CAP);
    const cw = clamp((lt - 0.5) / 0.4);
    s.capIn.style.clipPath = `inset(-20px ${((1 - cw) * 100).toFixed(1)}% -20px -10px)`;
    s.cap.style.opacity = (1 - clamp((lt - (d - 0.34)) / 0.12)).toFixed(3);
    const st = spring(lt - 0.86, 0.45, 26);
    s.stamp.style.opacity = (lt > 0.86 ? 0.85 * clamp((lt - 0.86) / 0.04) * (1 - clamp((lt - (d - 0.34)) / 0.12)) : 0).toFixed(3);
    s.stamp.style.transform = `rotate(-8deg) scale(${(1.4 - 0.4 * clamp(st)).toFixed(3)})`;
    L.video({ opacity: p > 0.002 ? 0 : 1 });
  },
});
