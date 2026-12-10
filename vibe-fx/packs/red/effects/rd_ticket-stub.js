// Ticket Stub: an ivory admit-one ticket glides in, then the stub tears off along the perforation and falls away.
FX.def("rd_ticket-stub", {
  name: "Ticket Stub", cat: "ui",
  desc: "A letterpress ivory admit-one ticket glides in with a champagne foil seal, then its numbered stub tears away along the perforation with a ragged paper edge and tumbles out of frame.",
  use: "Launches, premieres, events, drops and 'you're in' moments: the invitation that gets torn on the spot.",
  needs: [],
  params: { title: "Rouge Noir", sub: "The Private Screening", seat: "Row C · Seat 08", no: "Nº 0812" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -15, 0.3], ["pv-thump", 0.14, -18], ["paper", 0.6, -12, 0.25], ["pv-whoosh", 0.66, -22, 0.4], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const W0 = 864, H0 = 330, STUB = 226, X0 = 72, Y0 = 1170;   // ticket box on screen
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${X0}px;top:${Y0}px;width:${W0}px;height:${H0}px;perspective:2200px;`;
    // ragged tear edge: deterministic zigzag along x = W0 - STUB
    const r = rng(812), pts = [];
    for (let y = 0; y <= H0; y += 11) pts.push([W0 - STUB + (r() - 0.5) * 7, y]);
    pts[0][1] = 0; pts[pts.length - 1][1] = H0;
    const tearL = pts.map(([x, y]) => `${x.toFixed(1)}px ${y}px`).join(",");
    const tearR = pts.map(([x, y]) => `${(x - (W0 - STUB)).toFixed(1)}px ${y}px`).join(",");
    // notches at the perforation (top and bottom half-circles) via masks
    const notch = (cx) => `radial-gradient(circle at ${cx}px 0, transparent 17px, #000 18px) top/100% 51% no-repeat, radial-gradient(circle at ${cx}px 100%, transparent 17px, #000 18px) bottom/100% 51% no-repeat`;
    const paper = "background:linear-gradient(180deg,#F6F2EA 0%,#EFE9DD 55%,#E6DECE 100%);color:var(--ink);";
    const body = el("div", "abs", root);
    body.style.cssText = `left:0;top:0;width:${W0}px;height:${H0}px;transform-origin:0 50%;`;
    const bodyIn = el("div", "abs", body);
    bodyIn.style.cssText = `left:0;top:0;width:${W0}px;height:${H0}px;${paper}border-radius:14px;-webkit-mask:${notch(W0 - STUB)};mask:${notch(W0 - STUB)};clip-path:polygon(0 0,${tearL},0 ${H0}px);`;
    bodyIn.innerHTML = `
      <div style="position:absolute;left:22px;top:22px;right:${STUB + 22}px;bottom:22px;border:1.5px solid rgba(11,7,8,.85);border-radius:6px"></div>
      <div style="position:absolute;left:30px;top:30px;right:${STUB + 30}px;bottom:30px;border:1px solid rgba(11,7,8,.35);border-radius:3px"></div>
      <div style="position:absolute;left:58px;top:58px;font:700 20px/1 var(--mono);letter-spacing:.34em;color:var(--lacquer)">ADMIT ONE</div>
      <div style="position:absolute;left:56px;top:94px;font:400 104px/1 var(--serif);letter-spacing:-.015em;white-space:nowrap">Rouge <i>Noir</i></div>
      <div style="position:absolute;left:58px;top:212px;font:italic 400 32px/1 var(--serif);color:rgba(11,7,8,.72)">${P.sub}</div>
      <div style="position:absolute;left:58px;top:262px;font:500 19px/1 var(--mono);letter-spacing:.24em;color:rgba(11,7,8,.62)">${P.seat.toUpperCase()} &nbsp;·&nbsp; 21:00</div>
      <div class="seal" style="position:absolute;left:${W0 - STUB - 150}px;top:54px;width:96px;height:96px;border-radius:50%;
        background:radial-gradient(circle at 34% 30%,#FBF0D2 0%,#E6CF9F 38%,#B89462 78%,#9C7A4C 100%);
        box-shadow:inset 0 0 0 3px rgba(255,248,225,.35),inset 0 -4px 8px rgba(80,50,20,.35),0 3px 6px rgba(60,20,10,.25);
        display:flex;align-items:center;justify-content:center;font:italic 400 44px/1 var(--serif);color:rgba(80,52,22,.85)">R</div>`;
    const stub = el("div", "abs", root);
    stub.style.cssText = `left:${W0 - STUB}px;top:0;width:${STUB}px;height:${H0}px;transform-origin:50% 0;`;
    const stubIn = el("div", "abs", stub);
    stubIn.style.cssText = `left:0;top:0;width:${STUB}px;height:${H0}px;${paper}border-radius:14px;-webkit-mask:${notch(0)};mask:${notch(0)};clip-path:polygon(${tearR},${STUB}px ${H0}px,${STUB}px 0);`;
    // barcode
    let bars = ""; const rb = rng(77); let bx = 0;
    while (bx < 190) { const w = 1 + Math.floor(rb() * 4); bars += `<i style="position:absolute;left:${bx}px;top:0;width:${w}px;height:100%;background:var(--ink)"></i>`; bx += w + 2 + Math.floor(rb() * 4); }
    stubIn.innerHTML = `
      <div style="position:absolute;left:20px;top:22px;right:22px;bottom:22px;border:1.5px solid rgba(11,7,8,.85);border-radius:6px"></div>
      <div style="position:absolute;left:42px;top:52px;font:700 18px/1 var(--mono);letter-spacing:.3em;color:var(--lacquer)">STUB</div>
      <div style="position:absolute;left:40px;top:86px;font:400 58px/1 var(--serif);white-space:nowrap">${P.no}</div>
      <div style="position:absolute;left:42px;top:160px;font:500 17px/1.5 var(--mono);letter-spacing:.22em;color:rgba(11,7,8,.6)">DEC 08<br>DOORS 20:30</div>
      <div style="position:absolute;left:40px;top:226px;width:150px;height:62px;overflow:hidden">${bars}</div>`;
    // perforation holes (drawn once, sit on the seam; they travel with the body edge)
    const perf = el("div", "abs", body);
    let holes = ""; for (let y = 34; y <= H0 - 34; y += 18) holes += `<i style="position:absolute;left:-3px;top:${y}px;width:6px;height:6px;border-radius:50%;background:rgba(110,16,27,.55)"></i>`;
    perf.style.cssText = `left:${W0 - STUB}px;top:0;width:6px;height:${H0}px;`; perf.innerHTML = holes;
    // shadow plate under the ticket
    const sh = el("div", "abs", L.OV);
    sh.style.cssText = `left:${X0 + 30}px;top:${Y0 + 40}px;width:${W0 - 60}px;height:${H0 - 20}px;border-radius:30px;background:rgba(20,0,4,.55);filter:blur(30px);`;
    L.OV.insertBefore(sh, root);
    const shS = el("div", "abs", L.OV);
    shS.style.cssText = `left:${X0 + W0 - STUB + 20}px;top:${Y0 + 40}px;width:${STUB - 40}px;height:${H0 - 30}px;border-radius:24px;background:rgba(20,0,4,.5);filter:blur(26px);`;
    L.OV.insertBefore(shS, root);
    return { root, body, stub, sh, shS, perf, seal: bodyIn.querySelector(".seal") };
  },
  frame(k, L, s) {
    // entry: glides in from the right with a slight 3D yaw, lands on a soft spring
    const a = spring(k.lt - 0.0, 0.78, 13);
    const ex = k.out(0.22, iCubic);
    const enterX = (1 - a) * 980, yaw = (1 - a) * -24;
    const tear = clamp((k.lt - 0.58) / 0.5);                      // stub separation
    const tq = oCubic(clamp(tear * 2.2)), fall = iQuad(clamp((tear - 0.12) / 0.88));
    // body: a small recoil when the stub is ripped, then exits left
    const recoil = Math.sin(clamp((k.lt - 0.58) / 0.22) * Math.PI) * -14;
    const bx = enterX + recoil - ex * 1100;
    s.body.style.transform = `translateX(${bx.toFixed(1)}px) rotateY(${yaw.toFixed(2)}deg) rotate(${(ex * -4).toFixed(2)}deg)`;
    s.body.style.opacity = (clamp(a * 3) * (1 - ex * 0.6)).toFixed(3);
    s.body.style.filter = ex > 0.02 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    // stub: rides with the body, then tears (pull right + down, rotate) and falls
    const sx = enterX + tq * 46 + fall * 160, sy = tq * 10 + fall * 620;
    const srot = tq * 7 + fall * 26;
    s.stub.style.transform = `translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px) rotateY(${yaw.toFixed(2)}deg) rotate(${srot.toFixed(2)}deg)`;
    s.stub.style.opacity = (clamp(a * 3) * (1 - clamp((fall - 0.55) / 0.45))).toFixed(3);
    s.stub.style.filter = fall > 0.05 ? `blur(${(fall * 5).toFixed(2)}px)` : "none";
    // perforation holes vanish once torn (they become the ragged edge)
    s.perf.style.opacity = (1 - clamp(tear * 6)).toFixed(3);
    // seal glint
    const gl = Math.sin(clamp((k.lt - 0.22) / 0.3) * Math.PI);
    s.seal.style.filter = `brightness(${(1 + 0.25 * gl).toFixed(3)})`;
    // shadows follow
    fx(s.sh, 0.9 * clamp(a * 2) * (1 - ex), 0, `translateX(${(bx).toFixed(1)}px)`);
    s.sh.style.filter = "blur(30px)";
    fx(s.shS, 0.9 * clamp(a * 2) * (1 - clamp(fall * 2.5)), 0, `translate(${(sx + tq * 10).toFixed(1)}px, ${(sy + 10 * tq).toFixed(1)}px) rotate(${srot.toFixed(2)}deg)`);
    s.shS.style.filter = "blur(26px)";
  },
});
