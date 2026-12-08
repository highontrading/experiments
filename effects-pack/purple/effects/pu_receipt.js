// Receipt: a slim glass printer appears beside him, a pearl paper receipt feeds out itemising his outfit, a saffron
// PAID stamp lands on the total, then the receipt tears off and drops away.
FX.def("pu_receipt", {
  name: "Receipt", cat: "ui",
  desc: "A slim glass printer appears beside him and a pearl paper receipt feeds out line by line, itemising his outfit with prices and a total, before a saffron PAID stamp lands and the slip tears away.",
  use: "Outfit breakdowns, 'cost of the look', price reveals or any list that should read like a bill.",
  needs: [],
  params: { store: "Atelier Violet", items: [["SUNGLASSES", "210.00"], ["IVORY TEE", "48.00"], ["SILVER CHAIN", "36.00"], ["WIDE TROUSERS", "120.00"], ["SNEAKERS", "140.00"]], total: "$554" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -19, 0.4], ["pv-typing", 0.08, -17, 0.4], ["paper", 0.3, -22, 0.4], ["pv-thump", 0.8, -13, 0.4], ["pv-swipe", 0.98, -17, 0.5]],
  setup(L) {
    const P = this.params, X = 650, Wd = 310, TOP = 588;
    const prn = el("div", "abs", L.OV);
    prn.style.cssText = `left:${X - 26}px;top:${TOP - 52}px;width:${Wd + 52}px;height:64px;border-radius:20px;
      background:linear-gradient(180deg,rgba(46,37,92,.92),rgba(18,14,40,.94));border:1px solid rgba(245,241,250,.16);
      box-shadow:0 24px 60px rgba(8,4,28,.55),inset 0 1px 0 rgba(255,255,255,.12);`;
    prn.innerHTML = `<div style="position:absolute;left:22px;top:20px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--bone)">PRINT</div>
      <div class="led" style="position:absolute;right:24px;top:26px;width:10px;height:10px;border-radius:50%;background:var(--lilac);box-shadow:0 0 12px var(--lilac)"></div>
      <div style="position:absolute;left:18px;right:18px;bottom:7px;height:5px;border-radius:3px;background:#07051A;box-shadow:inset 0 1px 2px rgba(0,0,0,.8)"></div>`;
    const wrap = el("div", "abs", L.OV);   // swings from the slot
    wrap.style.cssText = `left:${X}px;top:${TOP}px;width:${Wd}px;height:700px;transform-origin:${Wd / 2}px 0;filter:drop-shadow(0 26px 34px rgba(8,4,28,.5)) drop-shadow(0 6px 10px rgba(8,4,28,.3));`;
    const clip = el("div", "abs", wrap);
    clip.style.cssText = `left:0;top:0;width:${Wd}px;height:0;overflow:hidden;`;
    const paper = el("div", "abs", clip);
    paper.style.cssText = `left:0;top:0;width:${Wd}px;padding:30px 26px 44px;color:#1E1744;
      background:linear-gradient(180deg,#E6DEF3 0px,#F6F2FB 22px,#F3EEF9 80%,#ECE5F6 100%);`;
    clip.style.clipPath = `polygon(0 0,100% 0,${[...Array(25)].map((_, i) => `${(100 - i / 24 * 100).toFixed(2)}% ${i % 2 ? "calc(100% - 11px)" : "100%"}`).join(",")})`;
    const row = (a, b, st = "") => `<div style="display:flex;justify-content:space-between;font:500 20px/1 var(--mono);letter-spacing:.04em;padding:9px 0;${st}"><span>${a}</span><span>${b}</span></div>`;
    const dash = `<div style="height:0;border-top:2px dashed rgba(30,23,68,.28);margin:14px 0"></div>`;
    paper.innerHTML = `<div style="text-align:center;font:400 46px/1 var(--serif);font-style:italic;letter-spacing:-.01em">${P.store}</div>
      <div style="text-align:center;font:500 20px/1 var(--mono);letter-spacing:.16em;color:rgba(30,23,68,.6);margin-top:12px">Nº 0247 · 08 DEC</div>${dash}
      ${P.items.map(([a, b]) => row(a, b)).join("")}${dash}
      ${row("ITEMS", String(P.items.length).padStart(2, "0"), "color:rgba(30,23,68,.6)")}
      <div class="tot" style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px"><span style="font:500 22px var(--mono);letter-spacing:.18em">TOTAL</span><span style="font:400 64px/1 var(--serif)">${P.total}</span></div>
      <div style="margin:22px auto 0;height:54px;width:220px;background:repeating-linear-gradient(90deg,#1E1744 0 3px,transparent 3px 5px,#1E1744 5px 6px,transparent 6px 10px,#1E1744 10px 14px,transparent 14px 16px);opacity:.88"></div>
      <div style="text-align:center;font:500 20px/1 var(--mono);letter-spacing:.2em;color:rgba(30,23,68,.6);margin-top:12px">THANK YOU</div>`;
    const stamp = el("div", "abs", paper);
    stamp.style.cssText = `left:22px;bottom:196px;padding:8px 18px;border:3.5px solid var(--saffron);border-radius:10px;color:#F0A12E;
      font:700 34px/1 var(--mono);letter-spacing:.2em;mix-blend-mode:multiply;transform-origin:50% 50%;`;
    stamp.textContent = "PAID";
    const head = el("div", "abs", L.OV);    // print-head light at the slot
    head.style.cssText = `left:${X}px;top:${TOP - 3}px;width:${Wd}px;height:6px;border-radius:3px;background:radial-gradient(50% 50% at 50% 50%,rgba(245,241,250,.9),rgba(185,168,242,0));`;
    return { prn, led: prn.querySelector(".led"), wrap, clip, paper, stamp, head };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const H0 = s.paper.offsetHeight || 640;
    // printer drops in
    const pin = spring(lt, 0.7, 16), pout = k.out(0.16, iCubic);
    fx(s.prn, clamp(pin * 1.5) * (1 - pout), pout * 6, `translateY(${((1 - pin) * -40 - pout * 30).toFixed(1)}px)`);
    // stepped paper feed: 0.08..0.74
    const fp = clamp((lt - 0.08) / 0.66);
    const steps = 16, sp = fp * steps, fi = Math.floor(sp), fr = sp - fi;
    const feed = fp >= 1 ? 1 : (fi + oCubic(clamp(fr * 1.6))) / steps;
    const h = H0 * ioSine(clamp(feed * 1.04)) ;
    s.clip.style.height = Math.min(H0, h).toFixed(1) + "px";
    // swing from the slot while feeding, settles; tear-off on exit
    const sw = Math.sin(lt * 9) * 1.1 * Math.exp(-lt * 2.2) * clamp(lt / 0.2);
    const ex = clamp((k.t - (k.t1 - 0.2)) / 0.2), exE = iCubic(ex);
    s.wrap.style.transform = `translateY(${(exE * 260).toFixed(1)}px) rotate(${(-1.4 + sw + exE * 9).toFixed(3)}deg)`;
    s.wrap.style.opacity = (1 - iCubic(ex)).toFixed(3);
    s.wrap.style.display = lt < 0.06 ? "none" : "block";
    const printing = fp > 0 && fp < 1;
    s.head.style.opacity = (printing ? 0.6 + 0.4 * Math.sin(lt * 60) * 0.5 : 0).toFixed(3);
    s.led.style.opacity = (printing ? (Math.floor(lt * 14) % 2 ? 1 : 0.35) : 1).toFixed(2);
    // PAID stamp slams in at 0.8
    const st = lt - 0.8;
    const sk = st < 0 ? 0 : 1;
    const ssc = st < 0 ? 2 : 1 + 0.9 * (1 - oExpo(clamp(st / 0.12)));
    s.stamp.style.opacity = (sk * clamp(st / 0.05) * 0.92).toFixed(3);
    s.stamp.style.transform = `rotate(-14deg) scale(${ssc.toFixed(3)})`;
    s.wrap.style.marginTop = (st > 0 ? 6 * Math.sin(clamp(st / 0.1) * Math.PI) : 0).toFixed(2) + "px";
  },
});
