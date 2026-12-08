// Floating Shelf: a walnut floating shelf glides onto the backdrop beside him with a soft wall shadow, then books, a ceramic
// vase and a small copper sphere drop onto it one after another with weight, bounce and contact shadows.
FX.def("sc_floating-shelf", {
  name: "Floating Shelf", cat: "decor",
  desc: "A walnut floating shelf glides onto the wall beside him, casting a soft shadow, and books, a bone ceramic vase and a little copper sphere drop onto it one by one with a satisfying bounce.",
  use: "Interiors, 'things on my shelf', favourite books or products, home and lifestyle content, or a calm decorative opener.",
  needs: [],
  params: { books: ["SLOW", "FORM", "LIGHT"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["pv-thump", 0.2, -16, -0.4], ["pv-tick", 0.36, -18, -0.5], ["pv-tick2", 0.42, -18, -0.4], ["pv-tick", 0.48, -18, -0.4], ["pv-pop", 0.58, -18, -0.3], ["pv-pop3", 0.68, -17, -0.2], ["pv-whip", 0.98, -19, -0.5]],
  setup(L) {
    const P = this.params;
    const c = document.createElement("canvas"); c.width = 520; c.height = 60;
    const g = c.getContext("2d"), r = rng(9011);
    const bg = g.createLinearGradient(0, 0, 0, 60); bg.addColorStop(0, "#8A5634"); bg.addColorStop(1, "#5E3720");
    g.fillStyle = bg; g.fillRect(0, 0, 520, 60);
    for (let i = 0; i < 70; i++) { const y0 = r() * 64 - 2, a = 1 + r() * 4, f = 0.004 + r() * 0.01, ph = r() * 6, dark = r() < 0.6;
      g.strokeStyle = dark ? `rgba(40,20,10,${(0.12 + r() * 0.3).toFixed(3)})` : `rgba(200,140,96,${(0.06 + r() * 0.14).toFixed(3)})`; g.lineWidth = 0.5 + r() * 1.6;
      g.beginPath(); for (let x = 0; x <= 520; x += 8) { const y = y0 + a * Math.sin(x * f + ph); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    const url = c.toDataURL("image/jpeg", 0.92); L.need(url);
    const X = 76, Y = 860, SW = 470;   // shelf: top edge at Y
    const root = el("div", "abs", L.IB);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const shelf = el("div", "abs", root);
    shelf.style.cssText = `left:${X}px;top:${Y}px;width:${SW}px;height:46px;`;
    shelf.innerHTML = `
      <div style="position:absolute;left:18px;right:-30px;top:40px;height:70px;border-radius:50%;background:rgba(38,56,70,.32);filter:blur(22px)"></div>
      <div style="position:absolute;left:0;right:0;top:0;height:38px;border-radius:3px;background:url('${url}') 0 0/520px 60px;box-shadow:inset 0 1px 0 rgba(255,214,176,.45),inset 0 -1px 0 rgba(30,15,8,.4)"></div>
      <div style="position:absolute;left:0;right:0;top:38px;height:8px;border-radius:0 0 3px 3px;background:linear-gradient(180deg,#3E2414,#2C190E)"></div>
      <div style="position:absolute;left:0;top:0;width:6px;height:46px;background:linear-gradient(90deg,rgba(255,214,176,.25),transparent)"></div>`;
    const items = [];
    const add = (html, x, w, h, rot = 0) => { const it = el("div", "abs", root); it.style.cssText = `left:${x}px;top:${Y - h}px;width:${w}px;height:${h}px;transform-origin:50% 100%;`;
      it.innerHTML = html; const sh = el("div", "abs", root);
      sh.style.cssText = `left:${x - 6}px;top:${Y - 7}px;width:${w + 12}px;height:12px;border-radius:50%;background:rgba(30,20,14,.45);filter:blur(4px);`;
      items.push({ it, sh, rot }); return it; };
    const book = (t, bgc, fg, w, h) => `<div style="position:absolute;inset:0;border-radius:3px 3px 1px 1px;background:linear-gradient(90deg,rgba(255,255,255,.18),rgba(255,255,255,0) 30%,rgba(0,0,0,.14)),${bgc};box-shadow:inset 0 0 0 1px rgba(18,24,32,.12)">
      <div style="position:absolute;left:0;right:0;top:12px;height:2px;background:${fg};opacity:.5"></div><div style="position:absolute;left:0;right:0;bottom:12px;height:2px;background:${fg};opacity:.5"></div>
      <div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-90deg);font:700 20px var(--mono);letter-spacing:.24em;color:${fg};white-space:nowrap">${t}</div></div>`;
    add(book(P.books[0], "#3C4B57", "#F5F7F6", 44, 186), X + 34, 44, 186);
    add(book(P.books[1], "#E3E9EC", "#121820", 38, 168), X + 80, 38, 168);
    add(book(P.books[2], "#6F8492", "#F5F7F6", 40, 176), X + 132, 40, 176, -8).style.transformOrigin = "100% 100%";
    add(`<div style="position:absolute;left:8px;right:8px;top:0;height:22px;border-radius:6px 6px 2px 2px;background:linear-gradient(90deg,#F4F3EE,#D3D6D2)"></div>
      <div style="position:absolute;left:0;right:0;top:16px;bottom:0;border-radius:44% 44% 30% 30% / 40% 40% 22% 22%;background:radial-gradient(70% 60% at 32% 34%,#FBFAF6,#E6E5DF 55%,#BFC3C0)"></div>`, X + 236, 92, 132);
    add(`<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(60% 60% at 34% 30%,#F2C29A,#B8703F 45%,#6E4126)"></div>`, X + 360, 46, 46);
    add(`<div style="position:absolute;inset:0;border-radius:4px;background:linear-gradient(180deg,#27323C,#1B232C)"></div>
      <div style="position:absolute;left:6px;right:6px;top:-6px;height:6px;border-radius:2px;background:#3C4B57"></div>`, X + 416, 26, 72);
    return { root, shelf, items, url };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.need(s.url); L.cut(true);
    const ex = ioCubic(clamp((lt - (d - 0.2)) / 0.2));
    const si = spring(lt, 0.72, 14);
    fx(s.root, clamp(si * 3) * (1 - ex), ex * 4, `translateX(${((1 - si) * -620 - ex * 640).toFixed(1)}px)`);
    const T = [0.32, 0.38, 0.44, 0.54, 0.64, 0.7];
    s.items.forEach(({ it, sh, rot }, i) => {
      const t = lt - T[i];
      const p = t <= 0 ? 0 : spring(t, 0.42, 20);
      const y = (1 - p) * -240;
      const squash = t > 0.06 ? 1 - 0.06 * Math.exp(-(t - 0.06) * 14) * Math.abs(Math.sin((t - 0.06) * 30)) : 1;
      fx(it, t > 0 ? clamp(t / 0.05) : 0, 0, `translateY(${y.toFixed(1)}px) scale(${(2 - squash).toFixed(3)},${squash.toFixed(3)}) rotate(${(rot * clamp(p)).toFixed(2)}deg)`);
      sh.style.opacity = (t > 0 ? clamp(p) * 0.9 : 0).toFixed(3);
    });
  },
});
