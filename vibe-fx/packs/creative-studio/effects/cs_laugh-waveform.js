// Laugh Waveform: a smoked-glass audio strip rises over the floor; his laugh scrolls through it as a dense ink-and-cream
// waveform past a vermilion playhead, swelling as he cracks up, and the biggest peak gets tagged "HA!" with its level.
FX.def("cs_laugh-waveform", {
  name: "Laugh Waveform", cat: "data",
  desc: "A smoked-glass audio strip rises over the floor and his laugh scrolls through it as a fine cream waveform past a vermilion playhead, swelling as he cracks up; the biggest peak is caught and tagged 'HA!' with its level in dB.",
  use: "Laughs, punchlines, reactions and any loud moment you want to point at; also podcasts and audio-led content.",
  needs: [],
  params: { tag: "HA!", level: "−1.8 dB" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-glass", 0.0, -19], ["pv-tick", 0.12, -24], ["pv-pop2", 0.62, -17], ["pv-tick2", 0.7, -23], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:70px;top:1296px;width:940px;height:250px;border-radius:30px;overflow:hidden;";
    card.innerHTML = `
      <div style="position:absolute;left:34px;top:198px;display:flex;align-items:center;gap:14px;font:500 22px var(--mono);letter-spacing:.22em;color:var(--muted);white-space:nowrap">
        <span style="width:10px;height:10px;border-radius:50%;background:var(--tan)"></span>LAUGH · CH 1</div>
      <div class="tc" style="position:absolute;right:34px;top:198px;font:500 22px var(--mono);letter-spacing:.14em;color:var(--ivory)">00:07:14</div>`;
    const cv = el("canvas", "", card); cv.width = 940; cv.height = 250;
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:0;top:0;transform-origin:50% 100%;white-space:nowrap;";
    tag.innerHTML = `<div style="display:flex;align-items:baseline;gap:14px;padding:12px 22px 14px;border-radius:16px;background:var(--cream);color:var(--ink);box-shadow:var(--shadow-sm)">
        <span style="font:italic 400 56px/1 var(--serif)">${P.tag}</span><span style="font:500 22px var(--mono);letter-spacing:.14em;color:#6A5038">PEAK ${P.level}</span></div>
      <div style="position:absolute;left:50%;bottom:-12px;margin-left:-10px;width:20px;height:20px;background:var(--cream);transform:rotate(45deg);border-radius:3px"></div>`;
    return { card, cv, g: cv.getContext("2d"), tag, tc: card.querySelector(".tc") };
  },
  // amplitude of the "recording" at audio time ta (seconds since t0): murmur, then the laugh in syllable bursts
  amp(ta, j) {
    const h = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const murmur = 0.07 + 0.08 * h(j);
    const on = clamp((ta - 0.3) / 0.14);
    const syl = Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * 4.4 * (ta - 0.3)), 1.6);
    const peak = Math.exp(-Math.pow((ta - 0.62) / 0.05, 2));
    const decay = 1 - 0.35 * clamp((ta - 0.9) / 0.5);
    const v = murmur + on * decay * (0.25 + 0.55 * syl) * (0.75 + 0.5 * h(j + 7)) + peak * 0.5;
    return clamp(v, 0, 1);
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.08; vis(s.card, live); vis(s.tag, live);
    if (!live) return;
    const inn = spring(lt, 0.7, 15), out = ioCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.card, clamp(lt / 0.08) * (1 - out), 0, `translateY(${((1 - inn) * 140 + out * 60).toFixed(1)}px)`);
    const g = s.g; g.clearRect(0, 0, 940, 250);
    const PX = 470, CY = 104, MAXH = 74, SPEED = 420, STEP = 6;
    const reveal = oCubic(clamp((lt - 0.04) / 0.3));     // bars draw out from the playhead
    // dB guide lines
    g.fillStyle = "rgba(244,235,221,.10)";
    [-MAXH, -MAXH / 2, MAXH / 2, MAXH].forEach(o => g.fillRect(30, CY + o, 880, 1));
    g.fillStyle = "rgba(244,235,221,.18)"; g.fillRect(30, CY, 880, 1);
    let best = null;
    const shift = (lt * SPEED) % STEP;
    for (let x = 30 - shift; x < 912; x += STEP) {
      const ta = lt - (PX - x) / SPEED;
      const j = Math.round(ta * SPEED / STEP);
      const dist = Math.abs(x - PX) / 470;
      if (dist > reveal) continue;
      const a = this.amp(ta, j) * (0.25 + 0.75 * clamp((lt - 0.0) / 0.15));
      const hh = Math.max(2, a * MAXH);
      const played = x <= PX;
      g.fillStyle = played ? "rgba(244,235,221,.95)" : "rgba(200,167,122,.55)";
      const w = 3;
      g.beginPath(); g.roundRect ? g.roundRect(x, CY - hh, w, hh * 2, 1.5) : g.rect(x, CY - hh, w, hh * 2); g.fill();
      if (ta > 0.55 && ta < 0.69 && (!best || a > best.a)) best = { x, a, hh };
    }
    // edge fades
    const fade = (x0, x1) => { const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.globalCompositeOperation = "destination-out"; g.fillStyle = gr; g.fillRect(Math.min(x0, x1), 0, Math.abs(x1 - x0), 190); g.globalCompositeOperation = "source-over"; };
    fade(20, 120); fade(920, 820);
    // playhead
    g.fillStyle = "#E4572E"; g.fillRect(PX - 1, CY - MAXH - 16, 2.5, MAXH * 2 + 32);
    g.beginPath(); g.moveTo(PX - 8, CY - MAXH - 22); g.lineTo(PX + 9, CY - MAXH - 22); g.lineTo(PX + 0.5, CY - MAXH - 12); g.fill();
    // timecode
    const fr = Math.floor((7.14 + lt) * 30);
    txt(s.tc, `00:${String(Math.floor(fr / 30)).padStart(2, "0")}:${String(fr % 30).padStart(2, "0")}`);
    // peak tag: pops when the peak crosses the playhead, then rides along with it
    const tp = lt - 0.62;
    if (best && tp > -0.02) {
      const sp = spring(tp + 0.02, 0.5, 18);
      g.fillStyle = "#E4572E"; g.beginPath(); g.arc(best.x + 1.5, CY - best.hh - 9, 5, 0, Math.PI * 2); g.fill();
      const X = 70 + best.x + 1.5, Y = 1296 + (1 - inn) * 140 + out * 60 + CY - best.hh - 26;
      s.tag.style.left = (X - 150).toFixed(1) + "px"; s.tag.style.width = "300px";
      s.tag.style.display = "flex"; s.tag.style.justifyContent = "center";
      s.tag.style.top = (Y - 92).toFixed(1) + "px";
      fx(s.tag, clamp(sp) * (1 - out), 0, `scale(${(0.6 + 0.4 * sp).toFixed(4)}) rotate(${((1 - sp) * -6).toFixed(2)}deg)`);
    } else fx(s.tag, 0);
  },
});
