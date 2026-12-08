// Compass: a compass rose unfolds flat on the studio floor around his feet; the needle spins and settles on a heading.
FX.def("pu_compass", {
  name: "Compass", cat: "data",
  desc: "A fine-line compass rose lays itself flat on the violet floor around his feet, the saffron needle spins, overshoots and settles on a heading while a readout counts the degrees.",
  use: "Direction, 'where this is going', strategy or travel beats; set the heading to the point you are making.",
  needs: ["cut"],
  params: { heading: 32, label: "NNE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-tick2", 0.14, -22], ["tick-tock", 0.2, -24], ["pv-thump", 0.64, -15], ["pv-glow", 0.66, -22]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:72px;top:1150px;width:300px;padding:26px 30px 24px;border-radius:30px;background:rgba(22,16,52,.55);border:1px solid rgba(245,241,250,.16);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.08)";
    card.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.24em;color:var(--muted)">HEADING</div>
      <div style="display:flex;align-items:flex-start;margin-top:6px"><span class="deg" style="font:400 108px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em">000</span><span style="font:400 54px/1 var(--serif);color:var(--saffron);margin-top:6px">°</span></div>
      <div style="height:1px;background:rgba(245,241,250,.16);margin:16px 0 14px"></div>
      <div style="display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em"><span class="dir" style="color:var(--lilac)">N</span><span style="color:var(--faint)">TRUE N</span></div>`;
    return { card, deg: card.querySelector(".deg"), dir: card.querySelector(".dir") };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, c = L.cb;
    L.cut(true);
    const [bx0, by0, bx1, by1] = k.body;
    const cx = (bx0 + bx1) / 2 + 4, cy = by1 - 34;
    const ein = oExpo(clamp(lt / 0.34)), ex = k.out(0.2, iCubic);
    const a = ein * (1 - ex);
    const R = 470 * (0.72 + 0.28 * ein) * (1 + 0.06 * ex);
    const squash = 0.4;
    const unfold = 0.5 + 0.5 * ein;   // card tilts down onto the floor
    // dial counter-rotation, needle spin with damped settle
    const dial = (1 - ein) * -70 + ex * 20;
    const settle = spring(lt - 0.08, 0.64, 11.5);
    const needle = -540 * (1 - settle) + P.heading * settle;    // degrees, 0 = north (away from camera)
    c.save();
    c.globalAlpha = a;
    // floor light pool
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.2);
    g.addColorStop(0, "rgba(220,211,240,.22)"); g.addColorStop(0.6, "rgba(185,168,242,.08)"); g.addColorStop(1, "rgba(185,168,242,0)");
    c.translate(cx, cy); c.scale(1, squash * unfold);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 1.2, 0, Math.PI * 2); c.fillStyle = (() => { const gg = c.createRadialGradient(0, 0, 0, 0, 0, R * 1.2);
      gg.addColorStop(0, "rgba(220,211,240,.30)"); gg.addColorStop(.6, "rgba(185,168,242,.12)"); gg.addColorStop(1, "rgba(185,168,242,0)"); return gg; })(); c.fill();
    c.rotate(dial * Math.PI / 180);
    // rings
    const ring = (r, w, col) => { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
    ring(R, 3.5, "rgba(245,241,250,.85)");
    ring(R * 0.9, 2, "rgba(245,241,250,.6)");
    ring(R * 0.62, 1.4, "rgba(185,168,242,.5)");
    // ticks every 5 deg, draw progressively around the dial on entry
    const reveal = clamp(lt / 0.42);
    for (let d = 0; d < 360; d += 5) {
      if (d / 360 > oCubic(reveal)) break;
      const th = (d - 90) * Math.PI / 180, major = d % 30 === 0;
      const r0 = R * (major ? 0.86 : 0.9), r1 = R * 0.985;
      c.beginPath(); c.moveTo(Math.cos(th) * r0, Math.sin(th) * r0); c.lineTo(Math.cos(th) * r1, Math.sin(th) * r1);
      c.lineWidth = major ? 3.2 : 1.6; c.strokeStyle = major ? "rgba(245,241,250,.95)" : "rgba(245,241,250,.5)"; c.stroke();
      if (major && d % 90 !== 0) {
        c.save(); c.translate(Math.cos(th) * R * 0.76, Math.sin(th) * R * 0.76); c.rotate(th + Math.PI / 2);
        c.font = "500 26px Mono"; c.fillStyle = "rgba(220,211,240,.85)"; c.textAlign = "center"; c.textBaseline = "middle";
        c.fillText(String(d).padStart(3, "0"), 0, 0); c.restore();
      }
    }
    // cardinal letters
    ["N", "E", "S", "W"].forEach((L2, i) => {
      const th = (i * 90 - 90) * Math.PI / 180;
      c.save(); c.translate(Math.cos(th) * R * 0.74, Math.sin(th) * R * 0.74); c.rotate(th + Math.PI / 2);
      c.font = "italic 400 78px Serif"; c.fillStyle = i === 0 ? "#F5F1FA" : "rgba(245,241,250,.82)"; c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(L2, 0, 0); c.restore();
    });
    // eight-point rose (faceted)
    const star = (n, r1, r2, fillA, fillB) => {
      for (let i = 0; i < n; i++) {
        const th = (i * 360 / n - 90) * Math.PI / 180, w = Math.PI / n;
        [[fillA, -1], [fillB, 1]].forEach(([f, sgn]) => {
          c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(th) * r1, Math.sin(th) * r1);
          c.lineTo(Math.cos(th + sgn * w) * r2, Math.sin(th + sgn * w) * r2); c.closePath(); c.fillStyle = f; c.fill(); });
      }
    };
    star(4, R * 0.6, R * 0.12, "rgba(185,168,242,.38)", "rgba(245,241,250,.16)");
    c.save(); c.rotate(Math.PI / 4); star(4, R * 0.4, R * 0.1, "rgba(110,91,214,.45)", "rgba(185,168,242,.22)"); c.restore();
    c.restore();
    // needle (in floor plane, not counter-rotated with the dial)
    c.save(); c.globalAlpha = a; c.translate(cx, cy); c.scale(1, squash * unfold);
    c.rotate((needle) * Math.PI / 180);
    const nl = R * 0.84 * clamp(lt / 0.2), nw = 26;
    c.shadowColor = "rgba(8,4,28,.45)"; c.shadowBlur = 14; c.shadowOffsetY = 8;
    c.beginPath(); c.moveTo(0, -nl); c.lineTo(nw, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = "#FFB547"; c.fill();
    c.beginPath(); c.moveTo(0, -nl); c.lineTo(-nw, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = "#E59A2F"; c.fill();
    c.shadowColor = "transparent";
    c.beginPath(); c.moveTo(0, nl * 0.8); c.lineTo(nw, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = "#F5F1FA"; c.fill();
    c.beginPath(); c.moveTo(0, nl * 0.8); c.lineTo(-nw, 0); c.lineTo(0, 0); c.closePath(); c.fillStyle = "#CFC6E6"; c.fill();
    c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.fillStyle = "#161130"; c.fill(); c.lineWidth = 3; c.strokeStyle = "#F5F1FA"; c.stroke();
    c.restore();
    // readout card
    const hd = ((Math.round(needle) % 360) + 360) % 360;
    txt(s.deg, String(hd).padStart(3, "0"));
    const dirs = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    txt(s.dir, settle > 0.97 && Math.abs(needle - P.heading) < 3 ? P.label : dirs[Math.round(hd / 22.5) % 16]);
    const cp = spring(lt - 0.08, 0.7, 14);
    fx(s.card, Math.min(clamp(cp * 2), 1 - ex), ex * 6, `translateX(${((1 - cp) * -60).toFixed(1)}px)`);
  },
});
