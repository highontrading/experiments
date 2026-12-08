// Stained Glass: his figure is rebuilt pane by pane as leaded cathedral glass (sage, amber, walnut, parchment),
// lamp light glows through it, then the panes melt back into him.
FX.def("ls_stained-glass", {
  name: "Stained Glass", cat: "person",
  desc: "His whole figure is rebuilt pane by pane as leaded cathedral glass in sage, amber, walnut and parchment; warm lamp light glows through the panes, then the glass melts back down into him.",
  use: "Openers, 'masterpiece' or craftsmanship beats, and any moment where the speaker should feel iconic and precious.",
  needs: ["cut", "head"],
  params: { label: "Cathedral glass · leaded" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -17], ["pv-glass", 0.18, -16, 0.1], ["pv-glow", 0.42, -21], ["pv-reverse", 0.86, -19]],
  setup(L) {
    const X0 = 262, Y0 = 690, X1 = 1084, Y1 = 1924, CS = 62;
    const nx = Math.ceil((X1 - X0) / CS), ny = Math.ceil((Y1 - Y0) / CS);
    const r = rng(9101);
    // shared jittered lattice so the leading is continuous
    const P = [];
    for (let j = 0; j <= ny; j++) { P.push([]); for (let i = 0; i <= nx; i++) {
      const edge = i === 0 || j === 0 || i === nx || j === ny;
      P[j].push([X0 + i * CS + (edge ? 0 : (r() - .5) * CS * .62), Y0 + j * CS + (edge ? 0 : (r() - .5) * CS * .62)]); } }
    const PAL = ["#B4C29C", "#6F8160", "#FF9A3C", "#E4D5BC", "#F6EEDF", "#8A5530", "#C98A3E", "#4F5E43", "#D9B98A"];
    const W8 = [10, 9, 4, 6, 4, 6, 4, 6, 5];
    const pick = () => { let s = W8.reduce((a, b) => a + b), x = r() * s; for (let i = 0; i < W8.length; i++) { x -= W8[i]; if (x <= 0) return PAL[i]; } return PAL[0]; };
    const polys = [];
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
      if (r() < 0.42) { if (r() < .5) { polys.push([a, b, c]); polys.push([a, c, d]); } else { polys.push([a, b, d]); polys.push([b, c, d]); } }
      else polys.push([a, b, c, d]);
    }
    const NS = "http://www.w3.org/2000/svg";
    const outer = el("div", "abs", L.IF); outer.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const glass = el("div", "abs", outer);
    glass.style.cssText = "left:0;top:0;width:1080px;height:1920px;-webkit-mask-size:100% 100%;mask-size:100% 100%;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;";
    const base = el("div", "person", glass);
    base.style.filter = "saturate(1.35) contrast(1.32) brightness(1.08) sepia(.12)";
    const mk = (blend) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("width", 1080); s.setAttribute("height", 1920);
      s.style.cssText = `position:absolute;left:0;top:0;mix-blend-mode:${blend}`; glass.appendChild(s); return s; };
    const sFill = mk("overlay"), sTint = mk("soft-light"), sLead = mk("normal");
    const items = polys.map((p, n) => {
      const pts = p.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
      const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
      const col = pick();
      const f = document.createElementNS(NS, "polygon"); f.setAttribute("points", pts); f.setAttribute("fill", col); sFill.appendChild(f);
      const tnt = document.createElementNS(NS, "polygon"); tnt.setAttribute("points", pts);
      tnt.setAttribute("fill", r() < .5 ? "#FFF3DC" : "#1B120B"); tnt.setAttribute("fill-opacity", (0.25 + r() * 0.5).toFixed(2)); sTint.appendChild(tnt);
      const ld = document.createElementNS(NS, "polygon"); ld.setAttribute("points", pts); ld.setAttribute("fill", "none");
      ld.setAttribute("stroke", "#1A110A"); ld.setAttribute("stroke-width", "4.6"); ld.setAttribute("stroke-linejoin", "round"); sLead.appendChild(ld);
      return { f, tnt, ld, cx, cy, j: r() };
    });
    // lead bevel highlight (one path for all, cheap)
    const hl = document.createElementNS(NS, "path");
    hl.setAttribute("d", polys.map(p => "M" + p.map(q => (q[0] - 1.2).toFixed(1) + " " + (q[1] - 1.2).toFixed(1)).join("L") + "Z").join(""));
    hl.setAttribute("fill", "none"); hl.setAttribute("stroke", "rgba(255,228,184,.28)"); hl.setAttribute("stroke-width", "1"); sLead.appendChild(hl);
    // light through the glass: a warm bloom sweeping from the orange lamp side
    const light = el("div", "abs", glass); light.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    // matte clean-up: the cut-out carries a sliver of sofa back at the right edge; keep the glass off it
    const mc = document.createElement("canvas"); mc.width = 270; mc.height = 480; const mg = mc.getContext("2d");
    mg.fillStyle = "#fff"; mg.fillRect(0, 0, 270, 480); mg.filter = "blur(3px)"; mg.fillStyle = "#000";
    mg.fillRect(232, 240, 60, 78); mg.filter = "none";
    const side = mc.toDataURL();
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:78px;top:1440px;display:flex;align-items:center;gap:16px;font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--bone);white-space:nowrap;text-shadow:0 2px 12px rgba(20,10,3,.6)";
    lab.innerHTML = `<span style="width:28px;height:1px;background:var(--sage)"></span><span>${this.params.label}</span>`;
    return { outer, glass, base, items, hl, light, lab, side };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [hx, ht, hw, chin] = k.head, hy = (ht + chin) / 2;
    const cu = L.cutUrl(k.ft); L.need(cu);
    // melt line: the glass drains downward out of him during the exit
    const mp = ioCubic(clamp((lt - (d - 0.36)) / 0.32)), my = lerp(640, 1990, mp);
    const melt = mp > 0 ? `linear-gradient(to bottom, transparent ${(my - 40).toFixed(0)}px, #000 ${(my + 40).toFixed(0)}px)` : "linear-gradient(#000,#000)";
    const mk = `url("${cu}"), url("${s.side}"), ${melt}`;
    s.glass.style.webkitMaskImage = s.glass.style.maskImage = mk;
    s.glass.style.webkitMaskComposite = "source-in, source-in"; s.glass.style.maskComposite = "intersect";
    L.person(s.base, k.ft);
    // build: panes appear radiating from the face; melt: they drip and fade from the top down
    const maxD = 1350;
    const meltT = d - 0.36;
    let anyOn = false;
    for (const it of s.items) {
      const dist = Math.hypot(it.cx - hx, (it.cy - hy) * 0.85) / maxD;
      const a = oCubic(clamp((lt - 0.02 - dist * 0.3 - it.j * 0.05) / 0.12));
      const mt = clamp((lt - meltT - ((it.cy - 640) / 1350) * 0.32 + 0.02 - it.j * 0.03) / 0.1);
      const op = a * (1 - oCubic(mt));
      if (op > 0.002) anyOn = true;
      const sc = 0.55 + 0.45 * oBack(clamp((lt - 0.02 - dist * 0.3 - it.j * 0.05) / 0.16), 1.4);
      const dy = iCubic(mt) * 26;
      const tf = `translate(${it.cx.toFixed(1)}px,${(it.cy + dy).toFixed(1)}px) scale(${sc.toFixed(3)}) translate(${(-it.cx).toFixed(1)}px,${(-it.cy).toFixed(1)}px)`;
      const o = op.toFixed(3);
      it.f.style.opacity = o; it.ld.style.opacity = o; it.tnt.style.opacity = o;
      it.f.style.transform = tf; it.ld.style.transform = tf; it.tnt.style.transform = tf;
    }
    const g = Math.min(oCubic(clamp(lt / 0.2)), 1 - clamp((lt - (d - 0.06)) / 0.06));
    s.hl.style.opacity = (g * 0.9).toFixed(3);
    s.base.style.opacity = g.toFixed(3);
    vis(s.outer, anyOn || g > 0.002);
    // light sweeping through the panes from the lamp side
    const sw = lerp(-200, 1500, ioSine(clamp((lt - 0.2) / 0.8)));
    const flick = 0.85 + 0.15 * Math.sin(lt * 23) * Math.sin(lt * 7.3);
    s.light.style.background = `radial-gradient(520px 640px at ${(sw * 0.55 + 120).toFixed(0)}px ${(1500 - sw * 0.45).toFixed(0)}px, rgba(255,170,90,${(0.42 * flick).toFixed(3)}), rgba(255,170,90,0) 70%),
      radial-gradient(380px 380px at 805px 700px, rgba(255,226,170,.30), rgba(255,226,170,0) 70%)`;
    s.light.style.opacity = g.toFixed(3);
    // glass rim + bloom around the figure
    s.outer.style.filter = `drop-shadow(0 0 1.5px rgba(26,17,10,.95)) drop-shadow(0 0 ${(26 * g).toFixed(1)}px rgba(255,154,60,${(0.32 * g).toFixed(3)}))`;
    // lamp light seems to swell slightly through the room while he is glass
    L.video({ filter: g > 0.01 ? `brightness(${(1 - 0.08 * g).toFixed(3)})` : "" });
    const la = k.env(0.3, 0.2);
    fx(s.lab, la, 0, `translateY(${((1 - k.inn(0.4, oExpo)) * 18).toFixed(1)}px)`);
  },
});
