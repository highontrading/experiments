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
    const X0 = 262, Y0 = 690, X1 = 1084, Y1 = 1924, CS = 50;
    const nx = Math.ceil((X1 - X0) / CS), ny = Math.ceil((Y1 - Y0) / CS);
    const r = rng(9101);
    // shared jittered lattice so the leading is continuous
    const P = [];
    for (let j = 0; j <= ny; j++) { P.push([]); for (let i = 0; i <= nx; i++) {
      const edge = i === 0 || j === 0 || i === nx || j === ny;
      P[j].push([X0 + i * CS + (edge ? 0 : (r() - .5) * CS * .62), Y0 + j * CS + (edge ? 0 : (r() - .5) * CS * .62)]); } }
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
    // the glass colour comes from HIM: a palette-index map of his figure (10 px cells over x262-1084, y690-1924), baked from
    // the footage of this window and quantised to cathedral-glass colours (walnut, sage, lamp amber, bone, parchment):
    // the shirt reads sage, the tee parchment, skin amber, shorts and glasses walnut. Every pane takes one flat colour.
    const PAL = ["#2E1F15", "#4A3324", "#4F5E43", "#6F8160", "#B4C29C", "#C9692A", "#FF9A3C", "#E4D5BC", "#F6EEDF"];
    const GRID = [
      "...................................................................................",
      "...................................................................................",
      "...................................................................................",
      ".............................55.51.................................................",
      "..........................111111111................................................",
      "........................100111255111...............................................",
      ".......................1005555566651...............................................",
      "......................500556666666655..............................................",
      "......................101556666666666..............................................",
      "......................0015566666666666.............................................",
      ".....................50015566666666666.............................................",
      ".....................50111566666666666.............................................",
      ".....................50111566666666666.............................................",
      "....................510011555666666666.............................................",
      "....................511111000156666666.............................................",
      "....................111151000005551566.............................................",
      "....................1111110000065001115............................................",
      "....................5111110000166001115............................................",
      "....................511111151156610111.............................................",
      ".....................5111556655665555..............................................",
      ".....................5515566511666666..............................................",
      ".....................551556655566666...............................................",
      ".....................511156555666666...............................................",
      ".....................511156655566666...............................................",
      ".....................111155656666666...............................................",
      "....................011111566566666................................................",
      "...................101111156666666.................................................",
      "..................1100111115566666.................................................",
      "..................10001111555566666................................................",
      "................51100001111556666566636666.........................................",
      "..............55211111001155566665344444444665.....................................",
      "............55333221121115566666643334444444445....................................",
      "..........566343333212355566666688333334344444433..................................",
      ".........564334433332234666666648873223444444444446................................",
      ".......5533333444333332346688888887322234344444444443..............................",
      "......523334334444233333478888888884211333444444444433355......................333.",
      ".....22223343343443333321388888888873222333444444434444323..................334444.",
      ".....222222343433432333201788888888843333344434444344444334444...........344444444.",
      "....122332213443244324432148888888887443334443344433444433444443.....4444444444444.",
      "....122233322444234324434348888888888743334444344433444333334444434444444444444444.",
      "....1122333313443344344444788888888888444444443344333433333334444444443444444444...",
      "...1001233332244334434444478888888888874444447334433343332233444474333344444444....",
      "...11001333331344244344444788888888888844444444444433433222334444743334.....44.....",
      "...111101333312442343444447888888888888744444473436664331123666633443..............",
      "..111111113331134234344444788888888888884444447433666666656666666347...............",
      "..110122222332134234334444488888888888887444444433666666666666666534...............",
      "..111012233343224224334444788888888888888444444433455666666666666634.......4744....",
      "..122111112344323323334444788888888888888444444433333556666666666614......44777....",
      "..01232222113431332333444478888888888888873344444333325666666666651......4477774...",
      "..00123333222342232323443488888888888888883333444333211566666666632.....74477744...",
      "..01111233333333233323333488888888888888883333344322100666666665333.....74477744...",
      "..01221233344333333213333488888888888888873222364311116666666632347....477777444...",
      "..013322333333343331133334888888888888888842225662100566666666223474...74774444....",
      "..0132223333323432311333347888888888888888735666621005666666643344433.744444444....",
      "..02333223333323333113333778888888888888846566662100016666664...4443..4444444......",
      "...12333333344333331133337888888888888884666665111100166666333344443..444444.......",
      "...001123433344433311333378888888888888866666666666662.6664444444443444444.........",
      "...000012333333333311323378888888888888666666666666666.333444444444444444..........",
      "...00001222233433221132238888888888888666666666666666..43333444444444444...........",
      "...0001122333343332223234888888888466666556666666666...4433334444444444............",
      "....012222333333444333344774466666666666555566666666666643333333444444.............",
      "....012322333334444333444446666666666666555556666666666664333334444................",
      ".....1211222333333333344444666666666665555555666666666666643333334.................",
      ".....000121222333332333444666666666666555556666555566666666433.33..................",
      ".....00012121123332233344366666666666655566655555555666666664333...................",
      "......0022111123221222343366666665565555655555511115566666666644...................",
      "......0022111222210311233355555555552155555555511115555666666664...................",
      "......00110011221013201333551111111101555551151111155655666666664..................",
      ".......00000000000132112321000011000015555511111111556666666666644.................",
      ".......000000000001231122100000000000155551111111111555566666666644................",
      ".......0000000000011211210000000000001555111111111111555566666666644...............",
      ".......00000000000001001000000000000015111111111111111115566666666663..............",
      ".......00000000000000000000000000000011111111111111111111556666666666..............",
      ".......0000000000000100000000000000001111111111111111111155566666666666............",
      "......00000000000...1000000000000000001111111111111111111155666666666666...........",
      "......00000000001...00000000000000000011111111111110111111155666666666666..........",
      "......00000000001..1000000000000000000011111111110000011111555666666666666.........",
      ".....000000000001..10000000000000000000111111111100000001111555666666666666........",
      ".....000000000001..000000000000000000000111111111000000001111555666666666666.......",
      ".....000000000000..0000000000000000000000111111100000000001111155666666666666......",
      ".....000000000000..00000000000000000000001111100000000000001111155666666666666.....",
      ".....010000000000..00000000000000000000000111100000000000000111115566666666666.....",
      ".....011000000000..000000000000000000000000110000000000000000011115566666666666....",
      ".....012100000000000000000000000000000000000000000000011111000011115556666666666...",
      ".....0012200000000000000000000000000000000000000000011155555100011115556666666666..",
      ".....10023200000000000000000000000000000000000000001115555655551011111556666666666.",
      "......0012321000000000000000000000000000000000000001111555556665100111155666666666.",
      ".......000121100000000000000000000000000000000000001111555555666510011115566666666.",
      ".......100000000000000000000000000000000000000000001111115555566650001111556666666.",
      ".........1110000000000000000000000000000000000000001111115555566651001111115566666.",
      ".............11111000000000000000000000000000...0000111115555566661121111111556666.",
      "..................111000000000000000000000000...00001111115555566651..111111155666.",
      "............................00000000000000000....0000111111155566651...21111115566.",
      "..................................00000000000.....0001111115555666512...2111111556.",
      ".........................................0000......000111115555666552.....1111115..",
      "....................................................00111111555666652......211115..",
      ".....................................................0011111155566652.......2111...",
      "......................................................011111115566652.........1....",
      "......................................................001111111566652..............",
      "......................................................0011111115566522.............",
      "......................................................0000111115566552.............",
      "......................................................0000011115566552.............",
      "......................................................0000001111566553.............",
      "......................................................0000001115556653.............",
      "......................................................0000011115556652.............",
      "......................................................0001111115566655.............",
      "......................................................0001111115566655.............",
      "......................................................0011111115566655.............",
      "......................................................0001111115556655.............",
      "......................................................0001111115556655.............",
      "......................................................0001111111555655.............",
      ".....................................................00001111111555655.............",
      "......................................................0001111111555555.............",
      "......................................................0001111111555555.............",
      "......................................................0000111111555555.............",
      "......................................................000011111155555..............",
      "......................................................000001001155555..............",
      "......................................................000001001115555..............",
      "......................................................000000001115555..............",
      ".......................................................00000001115555..............",
      ".......................................................00000001115555..............",
      ".......................................................00000001155555..............",
      "........................................................0000001155555..............",
      "..................................................................................."];
    const colAt = (x, y) => { const gx = Math.round((x - X0) / 10), gy = Math.round((y - Y0) / 10);
      for (let rr = 0; rr < 5; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
        const ch = (GRID[gy + dy] || "")[gx + dx]; if (ch && ch !== ".") return PAL[+ch]; }
      return PAL[1]; };
    // painted detail (grisaille): a faint copy of the real figure in soft-light so he stays recognisable through the glass
    const mk = (blend) => { const s = document.createElementNS(NS, "svg"); s.setAttribute("width", 1080); s.setAttribute("height", 1920);
      s.style.cssText = `position:absolute;left:0;top:0;mix-blend-mode:${blend}`; glass.appendChild(s); return s; };
    const sFill = mk("normal");
    const ghost = el("div", "person", glass);
    ghost.style.cssText += "mix-blend-mode:soft-light;filter:grayscale(1) contrast(1.8) brightness(1.05);";
    const sTint = mk("soft-light"), sLead = mk("normal");
    const items = polys.map((p, n) => {
      const pts = p.map(q => q[0].toFixed(1) + "," + q[1].toFixed(1)).join(" ");
      const cx = p.reduce((s, q) => s + q[0], 0) / p.length, cy = p.reduce((s, q) => s + q[1], 0) / p.length;
      const f = document.createElementNS(NS, "polygon"); f.setAttribute("points", pts); f.setAttribute("fill", colAt(cx, cy)); sFill.appendChild(f);
      // each pane is its own sheet of glass: a slight light/dark cast
      const tnt = document.createElementNS(NS, "polygon"); tnt.setAttribute("points", pts);
      tnt.setAttribute("fill", r() < .55 ? "#FFF3DC" : "#1B120B"); tnt.setAttribute("fill-opacity", (0.18 + r() * 0.42).toFixed(2)); sTint.appendChild(tnt);
      const ld = document.createElementNS(NS, "polygon"); ld.setAttribute("points", pts); ld.setAttribute("fill", "none");
      ld.setAttribute("stroke", "#1A110A"); ld.setAttribute("stroke-width", "5.2"); ld.setAttribute("stroke-linejoin", "round"); sLead.appendChild(ld);
      return { f, tnt, ld, cx, cy, j: r() };
    });
    // lead bevel highlight (one path for all, cheap)
    const hl = document.createElementNS(NS, "path");
    hl.setAttribute("d", polys.map(p => "M" + p.map(q => (q[0] - 1.2).toFixed(1) + " " + (q[1] - 1.2).toFixed(1)).join("L") + "Z").join(""));
    hl.setAttribute("fill", "none"); hl.setAttribute("stroke", "rgba(255,228,184,.28)"); hl.setAttribute("stroke-width", "1"); sLead.appendChild(hl);
    // light through the glass: a warm bloom sweeping from the orange lamp side
    const light = el("div", "abs", glass); light.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    // matte clean-up: during this window the person mask swallows velvet beside his right hand and under his leg; this
    // baked keep-mask (opaque everywhere except those patches) keeps the glass off them
    const side = "data:image/png;base64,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"; L.need(side);
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:78px;top:1440px;display:flex;align-items:center;gap:16px;font:500 22px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:var(--bone);white-space:nowrap;text-shadow:0 2px 12px rgba(20,10,3,.6)";
    lab.innerHTML = `<span style="width:28px;height:1px;background:var(--sage)"></span><span>${this.params.label}</span>`;
    return { outer, glass, ghost, items, hl, light, lab, side };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const [hx, ht, hw, chin] = k.head, hy = (ht + chin) / 2;
    const cu = L.cutUrl(k.ft); L.need(cu);
    // melt line: the glass drains downward out of him during the exit
    const mp = ioCubic(clamp((lt - (d - 0.36)) / 0.32)), my = lerp(640, 1990, mp);
    const melt = mp > 0 ? `linear-gradient(to bottom, transparent ${(my - 40).toFixed(0)}px, #000 ${(my + 40).toFixed(0)}px)` : "linear-gradient(#000,#000)";
    const mk = `url("${cu}"), ${melt}`;
    s.glass.style.webkitMaskImage = s.glass.style.maskImage = mk;
    s.glass.style.webkitMaskComposite = "source-in"; s.glass.style.maskComposite = "intersect";
    // the keep-mask (sofa patches cut away) sits on the outer wrapper on its own, so it never depends on 3-layer compositing
    s.outer.style.webkitMaskImage = s.outer.style.maskImage = `url("${s.side}")`;
    s.outer.style.webkitMaskSize = s.outer.style.maskSize = "1080px 1920px";
    L.person(s.ghost, k.ft); L.need(s.side);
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
    s.hl.style.opacity = (0.9 * clamp((lt - 0.2) / 0.2) * (1 - clamp((lt - (d - 0.36)) / 0.15))).toFixed(3);
    s.ghost.style.opacity = (0.62 * g).toFixed(3);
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
