// Card Catalog: a walnut library card-catalog drawer slides out toward camera on the studio floor, the index cards flick
// forward one after another under an unseen finger, stop on his card, and it lifts out with his entry typed on it.
FX.def("cs_card-catalog", {
  name: "Card Catalog", cat: "ui",
  desc: "A walnut library card-catalog drawer with a brass label plate slides out toward camera, the cream index cards and tan dividers flick forward one by one, stop on his card, and it lifts out of the drawer showing his typewritten entry with a vermilion tab.",
  use: "Profiles and 'who is this' moments, research, archives, references, or picking one item out of many.",
  needs: [],
  params: { name: "Studio, The", line1: "Coffee drinker. Piano owner.", line2: "Shelved under: CREATIVE", code: "741.6 · S" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-swipe", 0.0, -16, -0.3], ["pv-thump", 0.14, -19, -0.3], ["pv-typing", 0.24, -18, -0.3], ["pv-tick2", 0.6, -18, -0.3], ["paper", 0.64, -16, -0.3], ["pv-pop2", 0.7, -20, -0.3], ["pv-swipe", 1.0, -20, -0.3]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    // walnut grain tile for the drawer front
    const wt = document.createElement("canvas"); wt.width = 520; wt.height = 200;
    { const g = wt.getContext("2d"), r = rng(9); const bg = g.createLinearGradient(0, 0, 0, 200);
      bg.addColorStop(0, "#5A3D26"); bg.addColorStop(0.5, "#4A311E"); bg.addColorStop(1, "#3A2616"); g.fillStyle = bg; g.fillRect(0, 0, 520, 200);
      for (let i = 0; i < 70; i++) { const y = r() * 200, a = 0.05 + r() * 0.12; g.strokeStyle = r() < .6 ? `rgba(30,16,6,${a.toFixed(2)})` : `rgba(160,110,64,${(a * 0.8).toFixed(2)})`; g.lineWidth = 0.8 + r() * 2.2;
        g.beginPath(); for (let x = 0; x <= 520; x += 20) g.lineTo(x, y + Math.sin(x * 0.012 + i) * (4 + r() * 3)); g.stroke(); } }
    return { cv, g: cv.getContext("2d"), wt, P: this.params };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g, P = s.P;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    const ex = iCubic(clamp((lt - (d - 0.2)) / 0.18));
    if (lt < 0) return;
    // drawer slides out toward camera: grows and drops into place, then slides back on exit
    const sin = spring(lt, 0.75, 13);
    const out = clamp(sin) * (1 - ex);
    const sc = (lerp(0.72, 1, sin) - ex * 0.25) * 0.86;
    const CX = 330, FY = 1500;                 // centre x, floor line under the drawer front
    g.save(); g.globalAlpha = clamp(lt / 0.05) * (1 - clamp((ex - 0.5) / 0.5));
    g.translate(CX, FY + (1 - sin) * 60 - ex * 40); g.scale(sc, sc); g.translate(-CX, -FY);
    const DW = 500, DH = 170, FT = FY - DH;     // front face
    const DEPTH = 15, N = 18, step = 11;        // cards and how they recede
    // floor contact shadow (falls left, away from the window)
    g.save(); g.filter = "blur(16px)"; g.fillStyle = "rgba(20,10,4,.6)"; g.beginPath(); g.ellipse(CX - 30, FY + 4, DW * 0.6, 20, 0, 0, 7); g.fill(); g.restore();
    // the drawer box: inner walls receding up-left a touch
    const backY = FT - N * step - 20;
    g.fillStyle = "#1E130B";
    g.beginPath(); g.moveTo(CX - DW / 2 + 14, FT); g.lineTo(CX - DW / 2 + 40, backY); g.lineTo(CX + DW / 2 - 40, backY); g.lineTo(CX + DW / 2 - 14, FT); g.closePath(); g.fill();
    // side wall tops (lit edge on the right)
    g.strokeStyle = "#6E4C30"; g.lineWidth = 12; g.beginPath(); g.moveTo(CX - DW / 2 + 8, FT); g.lineTo(CX - DW / 2 + 36, backY); g.stroke();
    g.strokeStyle = "#A57A50"; g.beginPath(); g.moveTo(CX + DW / 2 - 8, FT); g.lineTo(CX + DW / 2 - 36, backY); g.stroke();
    // flick: a moving index through the cards from the back toward the target
    const K = 7;                                // his card (counted from the front)
    const fl = ioCubic(clamp((lt - 0.2) / 0.42));
    const ptr = lerp(-0.5, K, fl);              // cards in front of the pointer have been flicked forward
    const lift = spring(lt - 0.66, 0.62, 13) * (1 - ex);
    const CWd = 440, CH = 280;
    for (let j = N - 1; j >= 0; j--) {
      const sj = 1 - j * 0.012, base = FT + 30 - j * step, cw = CWd * sj, ch = CH * sj;
      // lean: cards behind the pointer lean back (away), cards in front lean forward onto the front; the pointer card stands up
      const dlt = j - ptr;
      const lean = clamp(dlt * 1.6, -1, 1);    // -1 forward .. +1 back
      const ang = lean < 0 ? lean * 1.05 : lean * 0.22;
      const vis = Math.cos(ang);
      let top = base - ch * vis, yUp = 0;
      if (j === K) yUp = lift * 170;
      const divider = j % 5 === 2 && j !== K;
      const x0 = CX - cw / 2 + (j === K ? 0 : 0);
      // card body
      const cg = g.createLinearGradient(x0, 0, x0 + cw, 0);
      if (divider) { cg.addColorStop(0, "#A88458"); cg.addColorStop(0.8, "#C8A77A"); cg.addColorStop(1, "#D8BC92"); }
      else { cg.addColorStop(0, "#D9CCB4"); cg.addColorStop(0.75, "#F1E7D6"); cg.addColorStop(1, "#FBF4E8"); }
      const shadeA = ang < 0 ? 0.12 * -lean : 0.22 * lean;   // leaning back turns the face away from the light
      g.save();
      g.shadowColor = "rgba(20,10,4,.35)"; g.shadowBlur = 8; g.shadowOffsetY = -2;
      g.fillStyle = cg; g.fillRect(x0, top - yUp, cw, base - top);
      g.restore();
      g.fillStyle = `rgba(30,18,8,${shadeA.toFixed(3)})`; g.fillRect(x0, top - yUp, cw, base - top);
      // tab on dividers and on his card
      if (divider || j === K) {
        const tx = x0 + (divider ? 40 + (j * 53) % (cw - 160) : cw - 150);
        g.fillStyle = j === K ? "#E4572E" : "#C8A77A"; g.beginPath(); g.roundRect(tx, top - yUp - 26 * vis, 110, 30, [8, 8, 0, 0]); g.fill();
        g.fillStyle = j === K ? "#FBF4E8" : "#3A2616"; g.font = "700 20px Mono"; g.textAlign = "center"; g.textBaseline = "middle";
        g.fillText(j === K ? "S" : String.fromCharCode(72 + j), tx + 55, top - yUp - 12 * vis);
      }
      // ruled lines on plain cards, faint
      if (!divider && j !== K) { g.fillStyle = "rgba(140,106,72,.25)"; for (let q = 1; q < 4; q++) g.fillRect(x0 + 20, top + (base - top) * q / 5, cw - 40, 1.2); }
      // his card: typed entry once it is up
      if (j === K) {
        const ty0 = top - yUp;
        g.fillStyle = "rgba(228,87,46,.75)"; g.fillRect(x0 + 24, ty0 + 66, cw - 48, 2);
        g.fillStyle = "rgba(140,106,72,.3)"; for (let q = 0; q < 4; q++) g.fillRect(x0 + 24, ty0 + 120 + q * 44, cw - 48, 1.2);
        const ta = clamp((lt - 0.7) / 0.12);
        g.globalAlpha *= 1; g.textAlign = "left"; g.textBaseline = "alphabetic";
        g.fillStyle = `rgba(30,20,12,${(0.6 * ta).toFixed(3)})`; g.font = "500 20px Mono"; g.fillText(P.code, x0 + 24, ty0 + 52);
        const typed = (str, t0) => str.slice(0, Math.floor(clamp((lt - t0) / 0.13) * str.length));
        g.fillStyle = "rgba(24,16,10,.95)"; g.font = "400 46px DMSerif"; g.fillText(typed(P.name, 0.68), x0 + 24, ty0 + 112);
        g.fillStyle = "rgba(40,28,18,.85)"; g.font = "500 20px SpaceMono"; g.fillText(typed(P.line1, 0.74), x0 + 24, ty0 + 156); g.fillText(typed(P.line2, 0.8), x0 + 24, ty0 + 200);
      }
    }
    // drawer front: walnut, beveled, brass label holder + pull
    g.save(); g.shadowColor = "rgba(20,10,4,.5)"; g.shadowBlur = 14; g.shadowOffsetY = 8;
    g.drawImage(s.wt, CX - DW / 2, FT, DW, DH); g.restore();
    const bev = g.createLinearGradient(CX - DW / 2, 0, CX + DW / 2, 0); bev.addColorStop(0, "rgba(20,10,4,.35)"); bev.addColorStop(0.7, "rgba(255,220,170,0)"); bev.addColorStop(1, "rgba(255,220,170,.22)");
    g.fillStyle = bev; g.fillRect(CX - DW / 2, FT, DW, DH);
    g.fillStyle = "rgba(255,226,180,.35)"; g.fillRect(CX - DW / 2, FT, DW, 3);
    // brass frame + label
    const bx = CX - 90, by = FT + 32, bw = 180, bh = 56;
    const br = g.createLinearGradient(bx, by, bx + bw, by + bh); br.addColorStop(0, "#7A5428"); br.addColorStop(0.5, "#E3C08A"); br.addColorStop(0.8, "#FFF0D2"); br.addColorStop(1, "#A97B42");
    g.fillStyle = br; g.beginPath(); g.roundRect(bx, by, bw, bh, 6); g.fill();
    g.fillStyle = "#F4EBDD"; g.fillRect(bx + 10, by + 10, bw - 20, bh - 20);
    g.fillStyle = "#2A1D14"; g.font = "500 22px Mono"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("H — S", CX, by + bh / 2 + 1);
    // cup pull
    const px = CX, py = FT + 124;
    const pg = g.createLinearGradient(px - 60, py - 16, px + 60, py + 16); pg.addColorStop(0, "#6E4C22"); pg.addColorStop(0.55, "#E8C383"); pg.addColorStop(0.75, "#FFF4D8"); pg.addColorStop(1, "#8A6331");
    g.fillStyle = pg; g.beginPath(); g.ellipse(px, py, 64, 20, 0, 0, Math.PI); g.closePath(); g.fill();
    g.fillStyle = "rgba(20,10,4,.6)"; g.beginPath(); g.ellipse(px, py + 2, 56, 10, 0, 0, Math.PI); g.fill();
    g.restore();
  },
});
