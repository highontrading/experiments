// Posture Check: a clean pose-estimation skeleton traces his seated pose bone by bone, joint angles sweep open at the
// hip and knee with counting values, and a small glass report card scores the posture.
FX.def("sc_posture", {
  name: "Posture Check", cat: "data",
  desc: "A crisp pose-estimation skeleton traces his seated pose bone by bone, then joint-angle arcs sweep open at the hip and knee with counting values (back 104°, knee 92°) while a small glass report card scores the posture.",
  use: "Fitness, ergonomics, body-language or 'AI analysis' moments, or whenever you talk about how someone sits or stands.",
  needs: ["head"],
  params: { back: 104, knee: 92, score: "Upright · 8.6" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-shimmer", 0.0, -19], ["pv-tick", 0.1, -23], ["pv-tick2", 0.2, -23], ["pv-tick", 0.3, -23], ["pv-click", 0.46, -18], ["pv-chime", 0.72, -19], ["pv-swipe", 1.0, -21]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:72px;top:412px;width:360px;padding:26px 30px 28px;";
    card.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.2em;color:var(--slate)">POSE ESTIMATE</div>
      <div style="font:400 52px/1.05 var(--serif);color:var(--ink);margin-top:10px;letter-spacing:-.01em">Posture <i>check</i></div>
      <div style="height:1px;background:rgba(18,24,32,.16);margin:18px 0 14px"></div>
      <div class="r" style="display:flex;justify-content:space-between;align-items:baseline;font:600 30px var(--sans);color:var(--ink)"><span style="display:flex;align-items:center;gap:12px"><span class="dot"></span>Back</span><span class="v1" style="font:500 30px var(--mono)"></span></div>
      <div class="r" style="display:flex;justify-content:space-between;align-items:baseline;font:600 30px var(--sans);color:var(--ink);margin-top:10px"><span style="display:flex;align-items:center;gap:12px"><span style="width:10px;height:10px;border-radius:50%;background:#121820;display:inline-block"></span>Knee</span><span class="v2" style="font:500 30px var(--mono)"></span></div>
      <div class="sc" style="margin-top:16px;font:500 20px var(--mono);letter-spacing:.18em;color:var(--walnut);text-transform:uppercase">${P.score}</div>`;
    const mkPill = () => { const p = el("div", "abs", L.IF);
      p.style.cssText = "left:0;top:0;padding:8px 14px;border-radius:999px;background:rgba(27,35,44,.9);color:#F5F7F6;font:500 24px var(--mono);letter-spacing:.06em;white-space:nowrap;box-shadow:0 8px 20px rgba(38,56,70,.3)";
      return p; };
    return { card, v1: card.querySelector(".v1"), v2: card.querySelector(".v2"), sc: card.querySelector(".sc"), rows: [...card.querySelectorAll(".r")], p1: mkPill(), p2: mkPill() };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ex = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    const dx = k.head[0] - 624, dy = k.head[1] - 531;
    // keypoints (world px, reference frame 262), upper body follows the head track
    const J = {
      head: [k.head[0], (k.head[1] + k.head[3]) / 2], chin: [k.head[0] + 8, (k.head[1] + k.head[3]) / 2 + 116], neck: [653 + dx * .8, 728 + dy], shR: [773 + dx * .5, 790], shL: [522 + dx * .5, 800],
      elR: [788, 920], haR: [565, 930], elL: [462, 935], haL: [392, 1050],
      hip: [722, 1146], kneeU: [440, 1030], ankU: [282, 1126], toeU: [150, 1134],
      kneeS: [388, 1172], ankS: [320, 1556], toeS: [222, 1588],
    };
    const B = [["chin", "neck"], ["neck", "hip"], ["neck", "shR"], ["neck", "shL"], ["shR", "elR"], ["shL", "elL"],
      ["hip", "kneeU"], ["kneeU", "ankU"], ["ankU", "toeU"], ["hip", "kneeS"], ["kneeS", "ankS"], ["ankS", "toeS"]];
    const c = L.cf; c.save(); c.globalAlpha = 1 - ex; c.lineCap = "round"; c.lineJoin = "round";
    const drawBone = (a, b, p) => { const A = J[a], Bp = J[b]; const x = lerp(A[0], Bp[0], p), y = lerp(A[1], Bp[1], p);
      c.strokeStyle = "rgba(18,24,32,.55)"; c.lineWidth = 9; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(x, y); c.stroke();
      c.strokeStyle = "#F5F7F6"; c.lineWidth = 4; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(x, y); c.stroke(); };
    const seen = new Set();
    B.forEach(([a, b], i) => { const p = oCubic(clamp((lt - 0.02 - i * 0.03) / 0.12)); if (p <= 0) return; drawBone(a, b, p); if (a !== 'chin') seen.add(a); if (p > 0.95) seen.add(b); });
    seen.add('head');
    seen.forEach((n, i) => { const [x, y] = J[n]; const r = n === "head" ? 0 : 7;
      if (!r) return; c.fillStyle = "#F5F7F6"; c.strokeStyle = "#121820"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill(); c.stroke(); });
    // head ring
    if (lt > 0.02) { const [x, y] = J.head; c.strokeStyle = "rgba(245,247,246,.95)"; c.lineWidth = 3; c.setLineDash([3, 9]);
      c.beginPath(); c.arc(x, y, 116, Math.PI * 0.62, Math.PI * 0.62 + Math.PI * 2 * oCubic(clamp(lt / 0.3))); c.stroke(); c.setLineDash([]); }
    // angle arcs
    const arc = (o, a1, a2, val, col, t0, pill, px, py) => {
      const p = oExpo(clamp((lt - t0) / 0.36)); if (p <= 0) { pill.style.opacity = 0; return 0; }
      const [x, y] = J[o], A1 = Math.atan2(J[a1][1] - y, J[a1][0] - x), A2 = Math.atan2(J[a2][1] - y, J[a2][0] - x);
      let dA = A2 - A1; while (dA > Math.PI) dA -= 2 * Math.PI; while (dA < -Math.PI) dA += 2 * Math.PI;
      c.fillStyle = col === "c" ? "rgba(184,112,63,.22)" : "rgba(18,24,32,.16)";
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, 64, A1, A1 + dA * p, dA < 0); c.closePath(); c.fill();
      c.strokeStyle = col === "c" ? "#B8703F" : "#121820"; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 64, A1, A1 + dA * p, dA < 0); c.stroke();
      const v = Math.round(val * p);
      txt(pill, v + "°"); fx(pill, clamp(p * 2) * (1 - ex), 0, `translate(${px.toFixed(0)}px,${(py + (1 - p) * 12).toFixed(0)}px)`);
      return v;
    };
    const v1 = arc("hip", "neck", "kneeS", P.back, "c", 0.4, s.p1, J.hip[0] + 30, J.hip[1] - 120);
    const v2 = arc("kneeS", "hip", "ankS", P.knee, "i", 0.5, s.p2, J.kneeS[0] - 150, J.kneeS[1] + 30);
    c.restore();
    // card
    const ci = spring(lt - 0.2, 0.7, 15);
    fx(s.card, clamp((lt - 0.2) / 0.08) * (1 - ex), ex * 6, `translateX(${((1 - ci) * -50).toFixed(1)}px)`);
    txt(s.v1, (v1 || 0) + "°"); txt(s.v2, (v2 || 0) + "°");
    s.sc.style.opacity = clamp((lt - 0.8) / 0.12).toFixed(3);
  },
});
