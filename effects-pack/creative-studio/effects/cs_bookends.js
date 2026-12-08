// Bookends: two heavy brass bookends slide in from the sides and press the whole shot into a narrow cloth-bound
// book spine standing on a walnut shelf (gilt bands, title), give it a squeeze, then spring back and release the frame.
FX.def("cs_bookends", {
  name: "Bookends", cat: "frame",
  desc: "Two heavy art-deco brass bookends slide in from the sides and press the whole shot into a narrow cloth-bound book spine standing on a walnut shelf, gilt bands and title catching the light, then spring back and let the frame expand again.",
  use: "Chapter breaks, 'volume two', series intros, recaps or any bookish transition that compresses and then reveals.",
  needs: [],
  params: { title: "The <i>Studio</i>", vol: "VOL. IV" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-thump", 0.24, -12], ["impact", 0.25, -22], ["paper", 0.3, -22], ["pv-thump", 0.5, -20], ["pv-reverse", 0.74, -19], ["pv-whip", 0.86, -20]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV); root.style.cssText = "inset:0;overflow:hidden;";
    // the niche behind the book: dark walnut with a shelf board and top light
    const niche = el("div", "abs", root);
    niche.style.cssText = "inset:0;background:radial-gradient(60% 40% at 55% 30%,#3A281A,#1A110A 70%,#100A06);";
    niche.innerHTML = `<div style="position:absolute;left:0;right:0;top:1520px;height:60px;background:linear-gradient(180deg,#7A5434 0%,#5A3C24 18%,#3A2616 70%,#24170D);box-shadow:0 20px 40px rgba(0,0,0,.5)"></div>
      <div style="position:absolute;left:0;right:0;top:1520px;height:2px;background:rgba(255,226,180,.4)"></div>
      <div style="position:absolute;left:0;right:0;top:1580px;bottom:0;background:#120B06"></div>`;
    const img = el("div", "abs", root); img.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;transform-origin:540px 1920px;";
    const skin = el("div", "abs", img); skin.style.cssText = "inset:0;";
    skin.innerHTML = `
      <div style="position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(40,20,8,.10) 0 2px,rgba(255,240,220,.05) 2px 4px);mix-blend-mode:multiply"></div>
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,rgba(14,7,2,.85) 0%,rgba(14,7,2,.25) 18%,rgba(255,236,206,.10) 62%,rgba(255,236,206,.0) 78%,rgba(14,7,2,.75) 100%)"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:470px;background:rgba(30,16,8,.92)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:270px;background:rgba(30,16,8,.92)"></div>
      ${[300, 470, 1635, 1810].map(y => `<div style="position:absolute;left:0;right:0;top:${y}px;height:18px;background:linear-gradient(90deg,#8E6630,#F3D9A6 55%,#A97B42)"></div>`).join("")}
      <div style="position:absolute;inset:0;background:rgba(92,40,24,.38);mix-blend-mode:multiply"></div>
      <div style="position:absolute;left:0;right:0;top:640px;height:640px;background:linear-gradient(90deg,rgba(26,13,6,.96),rgba(48,24,12,.92) 60%,rgba(26,13,6,.96));box-shadow:inset 0 10px 0 -4px #C9A061, inset 0 -10px 0 -4px #C9A061"></div>
      <div style="position:absolute;left:540px;top:960px;transform:translate(-50%,-50%) rotate(-90deg) scaleY(3.2);white-space:nowrap;font:400 104px/1 var(--serif);color:#F0D49C;text-shadow:0 2px 0 rgba(60,30,8,.6)">${P.title}</div>
      <div style="position:absolute;left:540px;top:392px;transform:translate(-50%,-50%) scaleX(3.6);font:500 34px var(--mono);letter-spacing:.2em;color:#F0D49C">${P.vol.replace(/ /g, "&nbsp;")}</div>
      <div style="position:absolute;left:540px;top:1725px;transform:translate(-50%,-50%) scaleX(3.6);width:22px;height:22px;border-radius:50%;background:#E4572E"></div>`;
    const end = (side) => { const b = el("div", "abs", root); const L0 = side < 0;
      b.style.cssText = `top:0;width:420px;height:1920px;${L0 ? "left:0" : "left:0"};`;
      const g = L0 ? "linear-gradient(90deg,#6E4A20,#A97B42 30%,#E3C08A 62%,#FFF0D2 74%,#B88A47 90%)" : "linear-gradient(90deg,#B88A47,#FFF0D2 22%,#E3C08A 40%,#A97B42 70%,#5A3C18)";
      b.innerHTML = `
        <div style="position:absolute;${L0 ? "right:0" : "left:0"};top:${1520 - 40}px;width:400px;height:40px;border-radius:6px;background:${g};box-shadow:0 18px 30px rgba(10,5,1,.6), inset 0 2px 0 rgba(255,240,210,.5)"></div>
        <div style="position:absolute;${L0 ? "right:0" : "left:0"};top:${1520 - 860}px;width:96px;height:840px;border-radius:${L0 ? "48px 8px 0 0" : "8px 48px 0 0"};background:${g};box-shadow:${L0 ? "18px" : "-18px"} 0 40px rgba(10,5,1,.55), inset 0 2px 0 rgba(255,240,210,.5), inset ${L0 ? "-3px" : "3px"} 0 0 rgba(90,55,20,.5)">
          <div style="position:absolute;left:18px;right:18px;top:120px;height:3px;background:rgba(80,50,15,.45)"></div>
          <div style="position:absolute;left:18px;right:18px;top:132px;height:3px;background:rgba(80,50,15,.35)"></div>
          <div style="position:absolute;left:24px;right:24px;top:180px;bottom:60px;border-radius:30px;box-shadow:inset 0 0 0 2px rgba(90,60,20,.35), inset 0 0 0 4px rgba(255,236,200,.25)"></div></div>
        <div style="position:absolute;${L0 ? "right:20px" : "left:20px"};top:${1520 - 920}px;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at ${L0 ? "68%" : "62%"} 32%,#FFF6DE,#E3C08A 38%,#8E6630 85%);box-shadow:0 10px 20px rgba(10,5,1,.5)"></div>`;
      return b; };
    const bl = end(-1), br = end(1);
    return { root, niche, img, skin, bl, br };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d; vis(s.root, live);
    if (!live) return;
    L.frameEl(s.img);
    // press in (heavy, with a small impact rebound), squeeze pulse, spring release
    const pin = oQuint(clamp(lt / 0.26));
    const hit = lt > 0.24 ? Math.exp(-(lt - 0.24) * 16) * Math.sin((lt - 0.24) * 40) * 0.05 : 0;
    const squeeze = Math.sin(clamp((lt - 0.44) / 0.18) * Math.PI) * 0.06;
    const rel = lt < 0.74 ? 0 : spring(lt - 0.74, 0.62, 13);
    const q = clamp(pin * (1 - rel) + hit + squeeze * (1 - rel), -0.08, 1.1);
    const SPW = 270;
    const half = lerp(540, SPW / 2, q);                // half width of the frame/spine
    const sx = half / 540, sy = lerp(1, 0.68, clamp(q));
    s.img.style.transform = `translateY(${(-400 * clamp(q)).toFixed(1)}px) scale(${sx.toFixed(5)}, ${sy.toFixed(5)})`;
    fx(s.skin, clamp((q - 0.55) / 0.4));
    fx(s.niche, 1);
    // bookends ride on the frame edges (start just outside the frame)
    const off = (1 - clamp(pin * 1.4)) * 140 + rel * 160;
    s.bl.style.transform = `translateX(${(540 - half - 420 - off).toFixed(1)}px)`;
    s.br.style.transform = `translateX(${(540 + half + off).toFixed(1)}px)`;
    const ba = clamp(lt / 0.06) * (1 - clamp((lt - (d - 0.08)) / 0.08));
    fx(s.bl, ba); fx(s.br, ba);
  },
});
