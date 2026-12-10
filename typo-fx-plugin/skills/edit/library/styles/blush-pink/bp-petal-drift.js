// Petal Drift: a gust of tumbling rose petals sweeps across each word as it is spoken and
// leaves the word behind in its wake; a few petals keep drifting down.
VFX.style({
  id: "bp-petal-drift", name: "Petal Drift", bg: "blush-pink", family: "reveal",
  fonts: ["Prata"],
  desc: "A gust of tumbling rose petals sweeps across each word as it is spoken, leaving the word in its wake while stray petals keep drifting down the frame.",
  use: "Romantic, floral, bridal and spring content, or any soft emotional line.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "Prata", 400);
    const size = BP.fitWords(c, S.words, 820, 110, F, 56);
    const L = BP.page(c, S, { max: 4, chars: 17, font: F(size), maxW: 860, lh: size * 1.22, cy: 770 });
    if (!L) return;
    const petal = (x, y, s, rot, flip, col) => {
      c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * flip, s);
      c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(16, -18, 20, 6, 0, 22); c.bezierCurveTo(-20, 6, -16, -18, 0, -20); c.closePath();
      const g = c.createLinearGradient(-15, -20, 15, 22); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
      c.fillStyle = g; c.fill();
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(3, 2, 0, 16); c.stroke();
      c.restore();
    };
    const cols = [["#ffd1dc", "#e8879f"], ["#f7a1b8", "#c2185b"], ["#fff0f3", "#f2b6c4"], ["#e05a7d", "#9e1446"]];
    // ambient falling petals
    for (let j = 0; j < 9; j++) {
      const sd = j * 7.13 + S.seed;
      const sp = U.rnd(sd, 70, 140), x0 = U.rnd(sd + 1, 60, 1020);
      const y = ((S.t * sp + U.rnd(sd + 2, 0, 1600)) % 1500) + 330;
      const x = x0 + Math.sin(S.t * 1.3 + j) * 40;
      c.save(); c.globalAlpha = out * 0.75; petal(x, y, U.rnd(sd + 3, 0.8, 1.3), S.t * 1.5 + j, Math.cos(S.t * 2 + j), cols[j % 4]); c.restore();
    }
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const dt = lt - w.t0 + 0.12;
      if (dt <= 0) continue;
      // reveal behind a soft moving edge
      const k = U.inOut(U.clamp(dt / 0.42));
      c.save(); c.globalAlpha = out;
      const ex = w.x - 40 + (w.width + 80) * k;
      const grad = c.createLinearGradient(ex - 60, 0, ex, 0);
      grad.addColorStop(0, w.emph ? C.rasp : C.berry); grad.addColorStop(1, U.rgba(w.emph ? C.rasp : C.berry, 0));
      c.shadowColor = "rgba(255,244,247,0.9)"; c.shadowBlur = 14;
      c.fillStyle = k >= 1 ? (w.emph ? C.rasp : C.berry) : grad;
      c.fillText(w.w, w.x, w.y);
      c.restore();
      // gust of petals crossing the word
      if (dt < 0.9) {
        for (let j = 0; j < 7; j++) {
          const sd = w.i * 17 + j * 3.7;
          const t = dt - U.rnd(sd, 0, 0.15); if (t <= 0) continue;
          const u = t / 0.75;
          const x = w.x - 60 + (w.width + 220) * U.outCubic(u) + Math.sin(t * 9 + j) * 14;
          const y = w.y - size * U.rnd(sd + 1, 0.05, 0.9) - Math.sin(u * Math.PI) * 30 + u * 40;
          const a = 1 - U.smooth(0.6, 1, u);
          c.save(); c.globalAlpha = out * a; petal(x, y, U.rnd(sd + 2, 0.9, 1.5), t * 7 + j, Math.cos(t * 10 + j), cols[j % 4]); c.restore();
        }
      }
    }
  },
});
