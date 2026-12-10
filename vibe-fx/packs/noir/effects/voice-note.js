// Voice Note: a glass voice-message bubble springs up, the play button is pressed and a live waveform plays through.
FX.def("voice-note", {
  name: "Voice Note", cat: "ui",
  desc: "A glass voice-message bubble springs up beside them; play is pressed and a live waveform lights up bar by bar behind an ember playhead while the timer runs.",
  use: "Quotes, 'they sent me this', testimonials or any line that should feel like a private voice message.",
  needs: [],
  params: { from: "Maison", total: 14, time: "09:41" },   // total: message length in seconds (the timer runs to ~86% of it)
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -15], ["pv-click", 0.26, -14], ["pv-glow", 0.3, -22], ["pv-swipe", 1.02, -20]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const N = 42, r = rng(4242);
    // speech-like envelope: syllable bumps
    const H = [...Array(N)].map((_, i) => {
      const syl = 0.5 + 0.5 * Math.abs(Math.sin(i * 0.62 + 0.4) * Math.sin(i * 0.23 + 1.1));
      return clamp(0.18 + 0.82 * syl * (0.55 + 0.45 * r()), 0.14, 1);
    });
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:90px;top:1236px;width:860px;height:0;";
    const meta = el("div", "abs", wrap);
    meta.style.cssText = "left:34px;top:194px;text-shadow:0 2px 12px rgba(0,0,0,.6);font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);text-transform:uppercase;white-space:nowrap;";
    meta.innerHTML = `Voice message <span style="color:var(--faint)">·</span> ${esc(P.from)} <span style="color:var(--faint)">· ${esc(P.time)}</span>`;
    const bub = el("div", "abs glass", wrap);
    bub.style.cssText += ";left:0;top:0;width:860px;height:168px;border-radius:84px 84px 84px 22px;background:rgba(16,16,18,.66);display:flex;align-items:center;padding:0 40px 0 22px;gap:30px;transform-origin:0 100%;";
    bub.innerHTML = `
      <div class="pb" style="position:relative;flex:none;width:124px;height:124px;border-radius:50%;background:var(--ivory);box-shadow:0 12px 30px rgba(0,0,0,.45), inset 0 -3px 0 rgba(0,0,0,.08)">
        <svg class="play" width="124" height="124" viewBox="0 0 124 124" style="position:absolute;left:0;top:0"><path d="M52 40 L88 62 L52 84 Z" fill="#0A0A0B" stroke="#0A0A0B" stroke-width="5" stroke-linejoin="round"/></svg>
        <svg class="pause" width="124" height="124" viewBox="0 0 124 124" style="position:absolute;left:0;top:0"><rect x="45" y="42" width="11" height="40" rx="3" fill="#0A0A0B"/><rect x="68" y="42" width="11" height="40" rx="3" fill="#0A0A0B"/></svg>
      </div>
      <div class="wv" style="position:relative;flex:1;height:110px"></div>
      <div style="flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:10px">
        <div class="tm" style="font:500 30px var(--mono);letter-spacing:.06em;color:var(--ivory)">0:00</div>
        <div style="font:600 20px var(--mono);letter-spacing:.12em;color:var(--muted);border:1px solid var(--hair);border-radius:999px;padding:4px 12px">1.5×</div>
      </div>`;
    const wv = bub.querySelector(".wv");
    const bars = H.map((h, i) => { const b = el("div", "abs", wv);
      b.style.cssText = `left:${(i * (100 / N)).toFixed(3)}%;top:50%;width:7px;border-radius:4px;`; return b; });
    const head = el("div", "abs", wv);
    head.style.cssText = "top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;background:var(--ember);box-shadow:0 0 0 5px rgba(255,90,31,.18), 0 0 22px rgba(255,90,31,.6);";
    const ring = el("div", "abs", bub);
    ring.style.cssText = "left:22px;top:22px;width:124px;height:124px;border-radius:50%;border:2px solid var(--ivory);";
    // a long sender name shrinks the meta line to the bubble width (measured on the first frame, once the mono web
    // font is loaded; the default copy is untouched)
    const metaT = `Voice message · ${P.from} · ${P.time}`.toUpperCase();
    const fit = () => { const g = document.createElement("canvas").getContext("2d"); g.font = '500 22px "Mono"';
      const w = g.measureText(metaT).width + 4.4 * metaT.length; if (w > 800) meta.style.fontSize = (22 * 800 / w).toFixed(1) + "px"; };
    return { fit, total: Math.max(0, +P.total || 0), N, H, wrap, meta, bub, pb: bub.querySelector(".pb"), play: bub.querySelector(".play"), pause: bub.querySelector(".pause"),
      wv, bars, head, ring, tm: bub.querySelector(".tm") };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt;
    const sp = spring(lt, 0.62, 15);
    const ex = k.out(0.2, iCubic);
    const op = Math.min(clamp(lt / 0.1), 1 - ex);
    fx(s.bub, op, (1 - clamp(sp * 1.3)) * 10 + ex * 10,
      `translateY(${((1 - sp) * 120 + ex * 60).toFixed(1)}px) scale(${(0.86 + 0.14 * sp - 0.06 * ex).toFixed(4)})`);
    const ma = Math.min(oCubic(clamp((lt - 0.12) / 0.3)), 1 - ex);
    fx(s.meta, ma, 0, `translateY(${((1 - ma) * -14 + ex * 60).toFixed(1)}px)`);
    // press
    const press = clamp((lt - 0.24) / 0.14);
    const playing = lt >= 0.3;
    vis(s.play, !playing); vis(s.pause, playing);
    s.pb.style.transform = `scale(${(1 - 0.1 * Math.sin(press * Math.PI)).toFixed(3)})`;
    const rp = clamp((lt - 0.28) / 0.4);
    vis(s.ring, rp > 0 && rp < 1);
    s.ring.style.transform = `scale(${(1 + 0.45 * oExpo(rp)).toFixed(3)})`; s.ring.style.opacity = ((1 - rp) * 0.7).toFixed(3);
    // playback progress (eases in, then steady)
    const pr = clamp((lt - 0.3) / 0.78);
    const prog = playing ? pr * 0.86 - 0.08 * (1 - oCubic(clamp(pr / 0.25))) * pr : 0;
    const pp = clamp(prog);
    const ww = s.wv.offsetWidth || 560;
    const N = s.N;
    s.bars.forEach((b, i) => {
      const u = i / (N - 1);
      // bars grow in left to right on entry
      const g = oBack(clamp((lt - 0.04 - i * 0.006) / 0.22), 1.4);
      const near = Math.exp(-Math.pow((u - pp) * N / 2.4, 2));          // around the playhead
      const live = playing ? 1 + 0.42 * near * Math.sin(lt * 38 + i * 1.7) : 1;
      const h = Math.max(6, 100 * s.H[i] * g * live);
      b.style.height = h.toFixed(1) + "px"; b.style.marginTop = (-h / 2).toFixed(1) + "px";
      const played = u <= pp && playing;
      b.style.background = played ? "var(--ivory)" : "rgba(242,237,227,.26)";
    });
    vis(s.head, playing);
    s.head.style.left = (pp * (ww - 7) + 3.5).toFixed(1) + "px";
    s.head.style.transform = `scale(${oBack(clamp((lt - 0.3) / 0.16)).toFixed(3)})`;
    const secs = Math.floor(playing ? pp * s.total : 0);
    txt(s.tm, `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`);
  },
});
