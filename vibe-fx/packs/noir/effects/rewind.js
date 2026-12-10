// Rewind: time decelerates and runs backwards at 3x with motion ghosts, a glass transport panel and a timecode counting down, then snaps forward to now.
FX.def("rewind", {
  name: "Rewind", cat: "camera",
  desc: "The footage brakes and runs backwards at 3x, trailing soft motion ghosts, while a glass transport panel shows an ember rewind glyph, a backwards-running timecode and a scrolling scrub track, then whips forward to the live moment.",
  use: "'Wait, go back' moments, replays and before/after beats: whenever the edit should revisit the last second.",
  needs: ["cut"],
  pre: 0.02, post: 0.08,
  sfx: [["reverse-whoosh", 0.0, -14], ["pv-click", 0.02, -18], ["pv-tick", 0.3, -24], ["pv-tick", 0.5, -24], ["pv-tick", 0.7, -24], ["pv-whip", 0.92, -15]],
  setup(L) {
    const ghosts = [0, 1, 2].map(() => { const d = el("div", "person", L.IB); return d; });
    const pan = el("div", "abs glass", L.OV);
    pan.style.cssText += ";left:100px;top:1330px;width:840px;height:220px;border-radius:30px;background:rgba(12,12,14,.66);overflow:hidden;";
    pan.innerHTML = `
      <div style="position:absolute;left:36px;top:34px;display:flex;align-items:center;gap:22px">
        <svg class="rw" width="86" height="52" viewBox="0 0 86 52"><path d="M42 4 L4 26 L42 48 Z" fill="#FF5A1F"/><path d="M82 4 L44 26 L82 48 Z" fill="#FF5A1F" opacity=".55"/></svg>
        <div><div class="md" style="font:500 22px var(--mono);letter-spacing:.24em;color:var(--muted)">REWIND</div>
          <div class="spd" style="font:700 34px var(--mono);letter-spacing:.06em;color:var(--ivory);margin-top:4px">×3.0</div></div></div>
      <div class="tc" style="position:absolute;right:36px;top:30px;font:500 62px var(--mono);letter-spacing:.02em;color:var(--ivory);font-variant-numeric:tabular-nums">00:00:04:12</div>
      <div style="position:absolute;right:38px;top:104px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--faint)">TC · 24 FPS</div>
      <div class="trk" style="position:absolute;left:36px;right:36px;top:152px;height:40px;overflow:hidden">
        <div class="tk" style="position:absolute;left:0;top:0;width:2400px;height:40px"></div>
        <div style="position:absolute;left:0;right:0;top:19px;height:2px;background:var(--hair)"></div></div>
      <div style="position:absolute;left:418px;top:140px;width:4px;height:64px;border-radius:2px;background:var(--ivory);box-shadow:0 0 16px rgba(242,237,227,.5)"></div>`;
    const tk = pan.querySelector(".tk");
    tk.innerHTML = [...Array(120)].map((_, i) => `<div style="position:absolute;left:${i * 20}px;top:${i % 6 ? 12 : 4}px;width:2px;height:${i % 6 ? 16 : 32}px;background:${i % 6 ? 'var(--faint)' : 'var(--muted)'}"></div>`).join("");
    return { ghosts, pan, tc: pan.querySelector(".tc"), spd: pan.querySelector(".spd"), tk, rw: pan.querySelector(".rw"), md: pan.querySelector(".md") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // playback speed: brakes from 1x into -3x; "back" = how far behind live time the picture is
    const speed = (u) => lerp(1, -3, ioCubic(clamp((u - 0.04) / 0.26)));
    let back = 0; const N = 40, uEnd = Math.min(lt, 0.92);
    for (let i = 0; i < N; i++) back += (1 - speed((i + 0.5) / N * uEnd)) * uEnd / N;
    const snap = ioCubic(clamp((lt - 0.92) / 0.28));            // whip forward to live
    const B = back * (1 - snap);
    const vNow = lt < 0.92 ? speed(lt) : 1 + 14 * Math.sin(snap * Math.PI);
    const ftime = k.t - B;
    const f24 = clamp(Math.round(ftime * SF), 0, SN1);
    L.foot(f24);
    L.cut(true);
    // motion ghosts: where he just was (later frames while reversing, earlier while snapping forward)
    const dir = vNow < 0 ? 1 : -1, mag = clamp(Math.abs(vNow) / 3);
    s.ghosts.forEach((g, i) => {
      const off = dir * (i + 1) * 4;
      L.person(g, clamp(f24 + off, 0, SN1));
      g.style.opacity = (mag * [0.3, 0.18, 0.1][i] * (1 - k.out(0.1))).toFixed(3);
      g.style.filter = `brightness(${(0.95 - 0.08 * i).toFixed(2)}) blur(${(0.4 + 0.4 * i).toFixed(1)}px)`;
    });
    // grade: cooler, slightly crushed, camera breathes back
    const g = Math.min(k.inn(0.16), 1 - snap);
    L.video({ filter: `saturate(${(1 - 0.35 * g).toFixed(3)}) contrast(${(1 + 0.08 * g).toFixed(3)}) brightness(${(1 - 0.08 * g).toFixed(3)})` });
    L.cam({ s: 1 + 0.04 * g, blur: 5 * Math.sin(snap * Math.PI) });
    L.grade({ vignette: 1 + 0.5 * g });
    // panel
    const pa = spring(lt - 0.02, 0.7, 16), pex = k.out(0.18, iCubic);
    fx(s.pan, Math.min(clamp(pa * 2), 1 - pex), pex * 10, `translateY(${((1 - pa) * 120 + pex * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * pa).toFixed(4)})`);
    const fr = Math.round(ftime * 24), ss = Math.floor(fr / 24), ff = fr % 24;
    txt(s.tc, `00:00:${String(ss).padStart(2, "0")}:${String(ff).padStart(2, "0")}`);
    const sv = lt < 0.92 ? speed(lt) : vNow;
    txt(s.spd, sv < -0.05 ? `×${Math.abs(sv).toFixed(1)}` : lt < 0.92 ? "×1.0" : "LIVE");
    txt(s.md, lt < 0.92 ? "REWIND" : "RESUME");
    s.rw.style.transform = lt < 0.92 ? `scaleX(1)` : `scaleX(-1)`;
    s.rw.style.opacity = (0.75 + 0.25 * Math.cos(lt * 28)).toFixed(3);
    // scrub track scrolls right as time runs backwards
    s.tk.style.transform = `translateX(${(-1200 + B * 520).toFixed(1)}px)`;
  },
});
