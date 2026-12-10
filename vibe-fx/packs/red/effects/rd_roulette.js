// Roulette: a lacquer-and-brass roulette wheel tilts into place at his feet, spins, the ivory ball spirals in, rattles and lands on 23 Rouge.
const RD_ROUL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const RD_RED = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
FX.def("rd_roulette", {
  name: "Roulette", cat: "data",
  desc: "A lacquer, ink and brass roulette wheel tilts into place in front of him and spins; the ivory ball spirals down the track, rattles across the frets and lands on 23 Rouge, called in serif.",
  use: "Chance, picks, giveaways and 'which one will it be' beats: any random choice that should feel high-stakes and glamorous.",
  needs: [],
  params: { land: 23, call: "Rouge · Impair" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-glass", 0.06, -22], ["tick-tock", 0.12, -26], ["pv-tick", 0.56, -18], ["pv-tick", 0.62, -20], ["pv-tick2", 0.67, -19], ["pv-pop3", 0.72, -16], ["pv-chime", 0.78, -18], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const c = el("canvas", "", L.OV); c.width = 1080; c.height = 1920;
    const call = el("div", "abs", L.OV);
    call.style.cssText = "left:72px;top:960px;white-space:nowrap;";
    call.innerHTML = `<div style="overflow:hidden"><div class="n" style="font:italic 400 150px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em;text-shadow:0 8px 30px rgba(20,0,4,.45)">${P.land}</div></div>
      <div style="overflow:hidden"><div class="m" style="font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);text-transform:uppercase;margin-top:8px"><span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--ember);margin-right:12px;vertical-align:2px"></span>${P.call}</div></div>`;
    return { c, g: c.getContext("2d"), call, n: call.querySelector(".n"), m: call.querySelector(".m") };
  },
  frame(k, L, s) {
    const P = this.params, g = s.g, t = k.lt;
    g.clearRect(0, 0, 1080, 1920);
    const ein = oExpo(clamp(t / 0.32)), ex = iCubic(clamp((t - (k.d - 0.2)) / 0.2));
    const R = 380 * (0.82 + 0.18 * ein) * (1 - 0.15 * ex), cx = 540, cy = 1370 + (1 - ein) * 80 + ex * 60;
    const sq = lerp(0.12, 0.46, ein);            // the wheel tilts down into place
    const al = clamp(t / 0.08) * (1 - ex);
    if (al <= 0) { fx(s.call, 0); return; }
    g.globalAlpha = al;
    const N = 37, step = Math.PI * 2 / N;
    const thw = 0.5 + 2.4 * (1 - Math.exp(-1.1 * t)) / 1.1;         // wheel turns (decelerating)
    const idx = RD_ROUL.indexOf(P.land), phiL = idx * step + step / 2;
    const TL = 0.72;
    // ball relative to wheel: fast counter-spin decaying to zero at TL, then locked in the pocket
    const ballAt = (t) => {
      const thw = 0.5 + 2.4 * (1 - Math.exp(-1.1 * t)) / 1.1;
      let rel = t < TL ? -26 * (TL - t) * (TL - t) - 7.5 * (TL - t) : 0;
      let br = 0.865;
      if (t > TL - 0.2) {   // drops off the track, rattles over the frets
        const q = clamp((t - (TL - 0.2)) / 0.2);
        br = lerp(0.865, 0.575, oCubic(q)) + 0.05 * Math.abs(Math.sin(q * Math.PI * 3)) * (1 - q);
        if (t > TL) br = 0.575 + 0.025 * Math.exp(-(t - TL) * 20) * Math.abs(Math.sin((t - TL) * 50));
      }
      rel += t > TL - 0.2 && t < TL + 0.1 ? 0.05 * Math.sin((t - TL) * 70) * Math.exp(-Math.abs(t - TL) * 12) : 0;
      const thb = thw + phiL + rel;
      return [cx + Math.cos(thb) * br * R, cy + Math.sin(thb) * br * R * sq];
    };
    // shadow
    g.save(); g.filter = "blur(22px)"; g.fillStyle = "rgba(20,0,4,.6)";
    g.beginPath(); g.ellipse(cx, cy + 60, R * 1.05, R * sq * 1.15, 0, 0, Math.PI * 2); g.fill(); g.restore();
    // bowl side (cylinder) - visible lower half
    const dep = 46 * ein;
    const side = g.createLinearGradient(cx - R, 0, cx + R, 0);
    side.addColorStop(0, "#160406"); side.addColorStop(0.35, "#4A0D16"); side.addColorStop(0.55, "#6E101B"); side.addColorStop(1, "#140406");
    g.fillStyle = side; g.beginPath(); g.ellipse(cx, cy, R, R * sq, 0, 0, Math.PI); g.lineTo(cx - R, cy + dep);
    g.ellipse(cx, cy + dep, R, R * sq, 0, Math.PI, 0, true); g.closePath(); g.fill();
    g.strokeStyle = "rgba(230,207,159,.85)"; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, cy + dep * 0.55, R, R * sq, 0, 0.05, Math.PI - 0.05); g.stroke();
    // top face, drawn in the squashed frame
    g.save(); g.translate(cx, cy); g.scale(1, sq);
    const ring = (r0, r1, fill) => { g.beginPath(); g.arc(0, 0, r1, 0, Math.PI * 2); g.arc(0, 0, r0, 0, Math.PI * 2, true); g.fillStyle = fill; g.fill(); };
    const wood = g.createRadialGradient(-R * 0.3, -R * 0.4, R * 0.2, 0, 0, R);
    wood.addColorStop(0, "#5A111B"); wood.addColorStop(0.7, "#2A060B"); wood.addColorStop(1, "#140406");
    ring(R * 0.92, R, wood);
    const track = g.createRadialGradient(-R * 0.2, -R * 0.5, R * 0.1, 0, 0, R * 0.92);
    track.addColorStop(0, "#2A1316"); track.addColorStop(1, "#0B0708");
    ring(R * 0.79, R * 0.92, track);
    g.strokeStyle = "rgba(230,207,159,.9)"; g.lineWidth = 2.5;
    g.beginPath(); g.arc(0, 0, R * 0.995, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 1.5; g.beginPath(); g.arc(0, 0, R * 0.79, 0, Math.PI * 2); g.stroke();
    // number ring + pockets
    for (let i = 0; i < N; i++) {
      const a0 = thw + i * step, a1 = a0 + step, n = RD_ROUL[i];
      const col = n === 0 ? "#B8915A" : RD_RED.has(n) ? "#A51D2C" : "#0E090A";
      g.beginPath(); g.arc(0, 0, R * 0.79, a0, a1); g.arc(0, 0, R * 0.5, a1, a0, true); g.closePath();
      g.fillStyle = col; g.fill();
      // pocket floor slightly darker
      g.beginPath(); g.arc(0, 0, R * 0.64, a0, a1); g.arc(0, 0, R * 0.5, a1, a0, true); g.closePath();
      g.fillStyle = "rgba(0,0,0,.28)"; g.fill();
      // numbers
      g.save(); g.rotate(a0 + step / 2); g.translate(R * 0.715, 0); g.rotate(Math.PI / 2);
      g.fillStyle = "#F2EDE3"; g.font = "500 22px Mono"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(n), 0, 0); g.restore();
    }
    // brass frets
    g.strokeStyle = "rgba(230,207,159,.85)"; g.lineWidth = 1.6;
    for (let i = 0; i < N; i++) { const a = thw + i * step; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.5, Math.sin(a) * R * 0.5); g.lineTo(Math.cos(a) * R * 0.79, Math.sin(a) * R * 0.79); g.stroke(); }
    g.beginPath(); g.arc(0, 0, R * 0.64, 0, Math.PI * 2); g.stroke();
    // cone + turret
    const cone = g.createRadialGradient(-R * 0.12, -R * 0.18, R * 0.02, 0, 0, R * 0.5);
    cone.addColorStop(0, "#7A1420"); cone.addColorStop(0.6, "#3A0A12"); cone.addColorStop(1, "#140406");
    g.beginPath(); g.arc(0, 0, R * 0.5, 0, Math.PI * 2); g.fillStyle = cone; g.fill();
    g.strokeStyle = "rgba(230,207,159,.9)"; g.lineWidth = 2; g.stroke();
    const brass = g.createLinearGradient(-R * 0.2, 0, R * 0.2, 0);
    brass.addColorStop(0, "#7E5C30"); brass.addColorStop(0.5, "#F1E2BE"); brass.addColorStop(1, "#8C6A3C");
    g.strokeStyle = brass; g.lineWidth = 9; g.lineCap = "round";
    for (let j = 0; j < 4; j++) { const a = thw * 1 + j * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * R * 0.24, Math.sin(a) * R * 0.24); g.stroke();
      g.beginPath(); g.arc(Math.cos(a) * R * 0.24, Math.sin(a) * R * 0.24, 9, 0, Math.PI * 2); g.fillStyle = brass; g.fill(); }
    g.beginPath(); g.arc(0, 0, 16, 0, Math.PI * 2); g.fillStyle = brass; g.fill();
    // winning pocket glows softly once the ball lands
    const win = clamp((t - TL - 0.02) / 0.15);
    if (win > 0) { const a0 = thw + idx * step;
      g.beginPath(); g.arc(0, 0, R * 0.79, a0, a0 + step); g.arc(0, 0, R * 0.5, a0 + step, a0, true); g.closePath();
      g.fillStyle = `rgba(242,237,227,${(0.22 * win).toFixed(3)})`; g.fill(); }
    g.restore();
    // ball (unsquashed sphere at the projected position)
    const [bx, by] = ballAt(t);
    const bR = 12;
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#F2EDE3";
    [[12, 0.1, 9], [5, 0.22, 15]].forEach(([n, aa, w]) => {   // streak while it races (one path each, no beading)
      g.globalAlpha = al * aa; g.lineWidth = w; g.beginPath();
      for (let i = n; i >= 0; i--) { const [px, py] = ballAt(t - i * 0.003); i === n ? g.moveTo(px, py - 2) : g.lineTo(px, py - 2); }
      g.stroke(); });
    g.globalAlpha = al;
    g.save(); g.filter = "blur(3px)"; g.fillStyle = "rgba(0,0,0,.55)"; g.beginPath(); g.ellipse(bx + 4, by + 6, bR, bR * 0.6, 0, 0, Math.PI * 2); g.fill(); g.restore();
    const bg = g.createRadialGradient(bx - 4, by - 5, 1, bx, by, bR);
    bg.addColorStop(0, "#FFFFFF"); bg.addColorStop(0.5, "#F2EDE3"); bg.addColorStop(1, "#A99F90");
    g.fillStyle = bg; g.beginPath(); g.arc(bx, by - 2, bR, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;
    // the call
    const ca = oExpo(clamp((t - TL - 0.04) / 0.3)), cb = oExpo(clamp((t - TL - 0.1) / 0.3));
    fx(s.call, (1 - ex), 0);
    s.n.style.transform = `translateY(${((1 - ca) * 160).toFixed(1)}px)`;
    s.m.style.transform = `translateY(${((1 - cb) * 40).toFixed(1)}px)`;
  },
});
