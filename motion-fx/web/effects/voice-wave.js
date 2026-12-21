// Voice Wave: a full-width audio waveform breathes behind the speaker, the played part lit, over a glass transport pill.
FX.def("voice-wave", {
  name: "Voice Wave", cat: "data", desc: "A full-width waveform of rounded bars grows out from the centre behind the speaker and breathes with the voice, the played half lit in the accent colour, over a glass transport pill with a running time code.",
  use: "Podcast, voice, audio, 'say it once': sound made visible.", needs: ["cut"],
  params: { title: "Voice note", time: 42, theme: "dark", accent: "FF4D6D", seed: 7, y: null, h: 460 }, pre: 0.02, post: 0.06, dur: 3.8,
  sfx: [["mfxu-toggle", 0, -17, 0], ["mfxu-glow", 0.1, -20, 0], ["mfxu-chime-1", 0.5, -23, -0.3], ["mfxu-chime-3", 0.9, -23, 0.3], ["mfxu-tap", 1.0, -20, 0], ["mfxu-tick", 3.4, -23, 0]],
  setup(L) { const p = this.params, back = full(L.IB), N = 43, B = [...Array(N)].map((_, i) => box(back, `width:14px;border-radius:9px;left:${540 - 7 + (i - 21) * 24.5}px`));
    const pill = box(full(L.IF), "left:150px;width:780px;height:150px;border-radius:80px;display:flex;align-items:center;gap:30px;padding:0 40px 0 24px", `<i style="width:102px;height:102px;border-radius:50%;background:${HX(p.accent)};display:flex;align-items:center;justify-content:center">${icon("mic", 54, onCol(p.accent), 2.2)}</i><span style="flex:1;white-space:pre;font-size:50px;${FNT.med}">${p.title}</span><b style="font-size:48px;font-variant-numeric:tabular-nums;${FNT.book};opacity:.75"></b>`, GLASS(p));
    return { B, pill, tm: pill.querySelector("b"), n: vnoise(p.seed) }; },
  frame(k, L, s) { const p = this.params, t = k.lt; L.cut(true); const cy = p.y ?? k.head[3] + 170, b = outro(k, .4), ink = INK(p), pr = seg(t, .3, k.d);
    s.B.forEach((e, i) => { const d = Math.abs(i - 21) / 21, a = clamp(pop(t - d * .4, .6, 13), 0, 1.15) * (1 - b), env = .35 + .65 * Math.pow(Math.cos((i - 21) / 21 * 1.25), 2) + .35 * d;
      const v = .12 + .88 * Math.pow(s.n(i * .9 + t * 4.2), 1.5) * (.65 + .35 * s.n(200 + t * 2.4)), h = Math.max(14, p.h * v * env * a); e.style.height = `${h.toFixed(1)}px`; e.style.top = `${(cy - h / 2).toFixed(1)}px`;
      const on = i / 42 < pr; e.style.background = on ? HX(p.accent) : rgba(ink, .34); e.style.opacity = clamp(a * 2).toFixed(3); });
    const sec = Math.floor(p.time + t); txt(s.tm, `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`); s.pill.style.top = "1420px"; const q = pop(t - .3, .68, 13); setT(s.pill, `translateY(${((1 - q) * 70 + b * 40).toFixed(1)}px) scale(${(.94 + .06 * q).toFixed(4)})`, clamp(t * 6 - 1.8) * (1 - b)); } });
