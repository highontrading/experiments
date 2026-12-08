// Drawer Reveal: a drawer is cut out of the walnut sideboard's left door, slides open toward the camera (we see into the
// box from slightly above), a letterpress card rises out of it, floats, then drops back as the drawer closes.
FX.def("ls_drawer-reveal", {
  name: "Drawer Reveal", cat: "decor",
  desc: "A drawer glints into the walnut sideboard behind him and slides open toward the lens; a letterpress card rises out of it in the lamp light, hovers for a beat, then sinks back inside as the drawer pushes shut.",
  use: "Revealing a secret, a tip 'I keep for later', a hidden feature, a bonus or anything pulled out of storage.",
  needs: ["plate", "cut"],
  params: { label: "Top drawer", line: "The good", em: "stuff", no: "Nº 04" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-tick", 0.0, -22, -0.5], ["pv-swipe", 0.06, -16, -0.5], ["pv-whoosh", 0.22, -20, -0.4], ["pv-glass", 0.5, -23, -0.4], ["pv-reverse", 0.82, -21, -0.4], ["pv-thump", 1.04, -14, -0.5]],
  setup(L) {
    const P = this.params;
    const X0 = 134, X1 = 346, Y0 = 962, Y1 = 1028, Wd = X1 - X0, Hd = Y1 - Y0;
    const cav = el("div", "abs", L.IB);
    cav.style.cssText = `left:${X0}px;top:${Y0}px;width:${Wd}px;height:${Hd}px;background:linear-gradient(180deg,#0C0705,#1E140D 70%,#2A1C12);box-shadow:inset 0 10px 14px rgba(0,0,0,.7);`;
    const box = document.createElementNS("http://www.w3.org/2000/svg", "svg");   // drawer interior (seen from above)
    box.setAttribute("width", "1080"); box.setAttribute("height", "1920"); box.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    box.innerHTML = `<defs><linearGradient id="lsDrIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1A100A"/><stop offset="1" stop-color="#5A3E28"/></linearGradient></defs>
      <path class="fl" fill="url(#lsDrIn)"/><path class="sl" fill="#3B2818"/><path class="sr" fill="#2C1D12"/><path class="lip" fill="none" stroke="rgba(255,226,180,.55)" stroke-width="1.5"/>`;
    L.IB.appendChild(box);
    const cardClip = el("div", "abs", L.IB);   // everything above the drawer front's top edge
    cardClip.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const card = el("div", "abs", cardClip);
    card.style.cssText = `left:${(X0 + X1) / 2 - 100}px;top:0;width:200px;height:276px;border-radius:6px;transform-origin:50% 100%;
      background:repeating-linear-gradient(90deg,rgba(120,90,50,.035) 0 1px,transparent 1px 3px),linear-gradient(170deg,#FBF4E6,#EFE3CC 60%,#E6D6BA);
      box-shadow:0 26px 40px rgba(20,10,3,.45),0 4px 10px rgba(20,10,3,.3),inset 0 0 0 1px rgba(18,13,9,.08);color:#1D140D;overflow:hidden;`;
    card.innerHTML = `<div style="position:absolute;inset:12px;border:1px solid rgba(18,13,9,.28);border-radius:3px"></div>
      <div style="position:absolute;inset:17px;border:.5px solid rgba(18,13,9,.18);border-radius:2px"></div>
      <div style="position:absolute;left:0;right:0;top:34px;text-align:center;font:500 14px var(--mono);letter-spacing:.3em;color:rgba(18,13,9,.6);text-transform:uppercase">${P.label}</div>
      <div style="position:absolute;left:76px;right:76px;top:62px;height:1px;background:rgba(18,13,9,.3)"></div>
      <div style="position:absolute;left:0;right:0;top:80px;text-align:center;font:400 52px/0.95 var(--serif);letter-spacing:-.01em">${P.line}<br><i>${P.em}</i></div>
      <div style="position:absolute;left:0;right:0;top:198px;text-align:center;font:500 13px var(--mono);letter-spacing:.3em;color:rgba(18,13,9,.5)">${P.no}</div>
      <div style="position:absolute;left:90px;top:226px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFB46A,#FF9A3C 50%,#C8661E);box-shadow:0 1px 2px rgba(20,10,3,.35),inset 0 0 0 3px rgba(255,255,255,.12)"></div>
      <div class="rim" style="position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,170,90,.35),rgba(255,170,90,0) 30%)"></div>
      <div class="gl" style="position:absolute;top:-60px;bottom:-60px;width:90px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);transform:skewX(-16deg)"></div>`;
    const front = el("div", "abs", L.IB);
    front.style.cssText = `left:${X0}px;top:${Y0}px;width:${Wd}px;height:${Hd}px;transform-origin:50% 0;background-image:url("${L.plateUrl}");
      background-size:1080px 1920px;background-position:-${X0}px -${Y0}px;`;
    front.innerHTML = `<div class="seam" style="position:absolute;inset:0;box-shadow:inset 0 0 0 1.5px rgba(14,8,4,.75),inset 0 2px 0 rgba(255,226,180,.25)"></div>
      <div class="pull" style="position:absolute;left:${Wd / 2 - 34}px;top:${Hd / 2 - 4}px;width:68px;height:8px;border-radius:4px;background:linear-gradient(180deg,#F6DDA8,#C99A55 55%,#8A6430);box-shadow:0 3px 4px rgba(20,10,3,.55)"></div>
      <div class="gl2" style="position:absolute;top:0;bottom:0;width:40px;background:linear-gradient(90deg,transparent,rgba(255,230,190,.5),transparent)"></div>`;
    L.need(L.plateUrl);
    const q = (e, c) => e.querySelector(c);
    return { X0, X1, Y0, Y1, Wd, Hd, cav, box, fl: q(box, ".fl"), sl: q(box, ".sl"), sr: q(box, ".sr"), lip: q(box, ".lip"), cardClip, card, gl: q(card, ".gl"),
      front, seam: q(front, ".seam"), pull: q(front, ".pull"), gl2: q(front, ".gl2") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, { X0, X1, Y0, Y1, Wd, Hd } = s;
    L.cut(true);
    L.need(L.plateUrl);
    const intro = clamp(lt / 0.1), outro = 1 - clamp((lt - (d - 0.05)) / 0.05);
    const open = spring(lt - 0.06, 0.62, 15) * (1 - ioCubic(clamp((lt - (d - 0.2)) / 0.17)));
    // the front comes toward the camera: lower and slightly larger
    const dy = open * 40, sc = 1 + open * 0.085;
    s.front.style.transform = `translateY(${dy.toFixed(2)}px) scale(${sc.toFixed(4)})`;
    s.front.style.boxShadow = open > 0.01 ? `0 ${(8 + 18 * open).toFixed(1)}px ${(10 + 18 * open).toFixed(1)}px rgba(14,8,4,${(0.55 * open).toFixed(3)})` : "none";
    s.seam.style.opacity = (Math.max(clamp(open * 3), intro * 0.8) * outro).toFixed(3);
    s.pull.style.opacity = (intro * outro).toFixed(3);
    s.pull.style.transform = `scale(${(0.6 + 0.4 * oBack(intro)).toFixed(3)})`;
    const gp = clamp(lt / 0.24); s.gl2.style.left = lerp(-50, Wd + 10, ioCubic(gp)).toFixed(1) + "px"; s.gl2.style.opacity = Math.sin(Math.PI * gp).toFixed(3);
    // cavity + interior box (trapezoid between the sideboard opening and the front's top edge)
    const show = open > 0.004;
    vis(s.cav, show); vis(s.box, show);
    const fw = Wd * sc, fx0 = (X0 + X1) / 2 - fw / 2, fx1 = fx0 + fw, fty = Y0 + dy;
    if (show) {
      const P = (a) => a.map(p => p.map(v => v.toFixed(1)).join(" ")).join(" L ");
      s.fl.setAttribute("d", `M ${P([[X0 + 6, Y0], [X1 - 6, Y0], [fx1 - 8, fty], [fx0 + 8, fty]])} Z`);
      s.sl.setAttribute("d", `M ${P([[X0, Y0], [X0 + 6, Y0], [fx0 + 8, fty], [fx0, fty]])} Z`);
      s.sr.setAttribute("d", `M ${P([[X1 - 6, Y0], [X1, Y0], [fx1, fty], [fx1 - 8, fty]])} Z`);
      s.lip.setAttribute("d", `M ${P([[fx0, fty + 0.5], [fx1, fty + 0.5]])}`);
      s.lip.setAttribute("opacity", clamp(open * 2).toFixed(3));
    }
    // card rises out of the drawer, floats, sinks back
    const rise = spring(lt - 0.22, 0.6, 12) * (1 - iCubic(clamp((lt - (d - 0.34)) / 0.18)));
    const cardTop = lerp(fty + 8, 640, rise) + Math.sin((lt - 0.5) * 6) * 5 * rise;
    vis(s.cardClip, rise > 0.002);
    s.cardClip.style.clipPath = `polygon(0 0,1080px 0,1080px ${(fty + 2).toFixed(1)}px,0 ${(fty + 2).toFixed(1)}px)`;
    s.card.style.transform = `translateY(${cardTop.toFixed(1)}px) rotate(${((1 - rise) * -4 + Math.sin(lt * 4) * 0.8 * rise).toFixed(2)}deg)`;
    const g = clamp((lt - 0.55) / 0.35); s.gl.style.left = lerp(-120, 300, ioCubic(g)).toFixed(1) + "px"; s.gl.style.opacity = (Math.sin(Math.PI * g) * 0.8).toFixed(3);
    // the card catches the mushroom lamp: soft warm cast shadow onto the wall behind it
    const c = L.cb;
    if (rise > 0.02) {
      c.save(); c.filter = "blur(18px)"; c.fillStyle = `rgba(30,14,4,${(0.32 * rise).toFixed(3)})`;
      c.beginPath(); c.rect((X0 + X1) / 2 - 100 + 30, cardTop + 26, 196, Math.max(0, Math.min(250, fty - cardTop - 26))); c.fill(); c.restore();
    }
  },
});
