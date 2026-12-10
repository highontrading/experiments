// Equalizer: a wall of slim ivory spectrum bars rises behind him and dances to the beat, mirrored on the glossy floor.
FX.def("rd_equalizer", {
  name: "Equalizer", cat: "data",
  desc: "A wall of slim ivory spectrum bars rises from the floor seam behind him and dances to the beat, with champagne peak caps that hang and fall and a soft reflection on the paper floor.",
  use: "Music drops, playlists, DJ and audio content, or any beat-synced moment: the track becomes the set design.",
  needs: ["cut"],
  params: { label: "Now playing", bpm: 124 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-riser", 0.0, -22], ["kick", 0.08, -14], ["kick", 0.56, -15], ["pv-tick2", 0.32, -24, -0.4], ["pv-tick2", 0.8, -24, 0.4], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:404px;font:500 22px/1 var(--mono);letter-spacing:.22em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;display:flex;align-items:center;gap:16px";
    tag.innerHTML = `<span class="bars" style="display:inline-flex;gap:4px;align-items:flex-end;height:20px">${[0, 1, 2, 3].map(() => '<i style="display:block;width:4px;height:20px;background:var(--champagne);transform-origin:50% 100%"></i>').join("")}</span>${this.params.label}<span style="color:var(--muted)">${this.params.bpm} BPM</span>`;
    const hz = el("div", "abs", L.IB);
    hz.style.cssText = "left:72px;right:72px;top:1500px;display:flex;justify-content:space-between;font:500 20px/1 var(--mono);letter-spacing:.2em;color:rgba(242,237,227,.5)";
    hz.innerHTML = "<span>20 HZ</span><span>20 KHZ</span>";
    return { tag, hz, mini: [...tag.querySelectorAll("i")] };
  },
  frame(k, L, s) {
    L.cut(true);
    const cb = L.cb;
    const N = 31, X0 = 72, X1 = 1008, GAP = (X1 - X0) / N, BW = GAP * 0.46;
    const BASE = 1478;                 // bars stand on this line (just above the paper seam)
    const ex = k.out(0.2, iCubic);
    const beat = 60 / this.params.bpm;
    const lt = k.lt;
    // wall dims a touch so the ivory bars read
    const dim = k.env(0.2, 0.2);
    L.video({ filter: `brightness(${(1 - 0.16 * dim).toFixed(3)})` });
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1);
      // spectrum shape: bass-heavy on the left, sparkle on the right, plus a beat pulse
      const env = 0.35 + 0.65 * Math.exp(-Math.pow((u - 0.18) / 0.32, 2)) + 0.25 * Math.exp(-Math.pow((u - 0.72) / 0.12, 2));
      const ph = (lt % beat) / beat, pulse = Math.exp(-ph * 5) * (u < 0.4 ? 1 : 0.55);
      const wob = 0.5 + 0.5 * Math.sin(lt * (7 + u * 9) + i * 1.7) * Math.sin(lt * (3.1 + i % 5) + i * 0.6);
      let h = env * (0.32 + 0.38 * wob + 0.45 * pulse);
      // entrance from the centre outwards, exit drop from the edges in
      const d = Math.abs(u - 0.5) * 2;
      const grow = spring(lt - 0.02 - d * 0.12, 0.7, 16);
      const drop = iCubic(clamp((ex * 1.3) - (1 - d) * 0.3));
      h *= grow * (1 - drop);
      const H = Math.max(0, h * 880);
      const x = X0 + GAP * (i + 0.5) - BW / 2;
      if (H > 1) {
        const g = cb.createLinearGradient(0, BASE - H, 0, BASE);
        g.addColorStop(0, "rgba(246,241,231,.96)"); g.addColorStop(1, "rgba(242,237,227,.22)");
        cb.fillStyle = g;
        cb.beginPath(); cb.roundRect(x, BASE - H, BW, H, [BW / 2, BW / 2, 0, 0]); cb.fill();
        // reflection on the floor
        const rg = cb.createLinearGradient(0, BASE + 8, 0, BASE + 8 + H * 0.35);
        rg.addColorStop(0, "rgba(242,237,227,.16)"); rg.addColorStop(1, "rgba(242,237,227,0)");
        cb.fillStyle = rg; cb.fillRect(x, BASE + 8, BW, H * 0.35);
      }
      // peak cap: hangs above the bar, falls slowly (computed from a lagged max over the last 0.3 s)
      let pk = 0;
      for (let j = 0; j <= 4; j++) { const tt = lt - j * 0.05; if (tt < 0) break;
        const ph2 = (tt % beat) / beat, p2 = Math.exp(-ph2 * 5) * (u < 0.4 ? 1 : 0.55);
        const w2 = 0.5 + 0.5 * Math.sin(tt * (7 + u * 9) + i * 1.7) * Math.sin(tt * (3.1 + i % 5) + i * 0.6);
        const g2 = spring(tt - 0.02 - d * 0.12, 0.7, 16);
        pk = Math.max(pk, env * (0.32 + 0.38 * w2 + 0.45 * p2) * g2 - j * j * 0.006); }
      pk *= (1 - drop);
      const PY = BASE - pk * 880 - 16;
      if (pk > 0.02) { cb.fillStyle = `rgba(230,207,159,${(0.95 * (1 - drop)).toFixed(3)})`; cb.fillRect(x, PY, BW, 4); }
    }
    // baseline hairline
    const la = k.env(0.25, 0.2);
    cb.fillStyle = `rgba(242,237,227,${(0.35 * la).toFixed(3)})`;
    cb.fillRect(X0, BASE + 3, (X1 - X0) * oExpo(clamp(lt / 0.35)), 1);
    fx(s.hz, la * 0.9, 0, `translateY(${((1 - la) * 10).toFixed(1)}px)`);
    const ta = k.env(0.3, 0.2, oExpo);
    fx(s.tag, ta, 0, `translateX(${((1 - ta) * -24).toFixed(1)}px)`);
    s.mini.forEach((m, i) => { m.style.transform = `scaleY(${(0.3 + 0.7 * Math.abs(Math.sin(lt * (9 + i * 3) + i))).toFixed(3)})`; });
  },
});
