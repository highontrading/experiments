// The Editing FX bundle: each style is a full editing recipe (grade, camera, cuts, captions,
// typography, motion graphics, sound) applied to the same clean cut and footage plan.
"use strict";
window.STYLES = {};
const ST = window.STYLES;

// ---------- shared helpers ----------
// times of a list beat's items: each item starts at the first matching word inside the beat
function itemTimes(S, b) {
  const out = []; let from = b.w0;
  for (const it of b.items || []) {
    const k = S.clean(it.split(" ")[0]);
    let j = S.words.findIndex((w, i) => i >= from && i <= b.w1 && w.key === k);
    if (j < 0) j = from;
    out.push({ text: it, t0: S.words[j].t0, wi: j }); from = j + 1;
  }
  return out;
}
// word time by text inside a beat
function wordT(S, b, text) { const k = S.clean(text); const w = S.words.find((x, i) => i >= b.w0 && i <= b.w1 && x.key === k); return w ? w.t0 : b.t0; }
// draw the outgoing / incoming plates around a cut: returns true if it drew
function twoPlates(c, S, cn, fn) {
  const a = S.srcT(cn.i - 1, S.t), b = S.srcT(cn.i, S.t);
  fn(a, b, (cn.k + 1) / 2);
  return true;
}
function pinIcon(c, x, y, s, col = "#fff", hole = "#000") {
  c.save(); c.translate(x, y); c.scale(s / 100, s / 100);
  c.beginPath(); c.moveTo(0, 50); c.bezierCurveTo(-8, 30, -38, 10, -38, -18); c.arc(0, -18, 38, Math.PI, 0); c.bezierCurveTo(38, 10, 8, 30, 0, 50); c.closePath();
  c.fillStyle = col; c.fill(); c.beginPath(); c.arc(0, -18, 14, 0, Math.PI * 2); c.fillStyle = hole; c.fill(); c.restore();
}
function xIcon(c, x, y, r, col = "#ff3b30", k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = col; c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = r * 0.22; c.lineCap = "round"; const d = r * 0.42;
  c.beginPath(); c.moveTo(-d, -d); c.lineTo(d, d); c.moveTo(d, -d); c.lineTo(-d, d); c.stroke(); c.restore();
}
function checkIcon(c, x, y, r, col = "#34c759", k = 1) {
  c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = col; c.fill();
  c.strokeStyle = "#fff"; c.lineWidth = r * 0.22; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath(); c.moveTo(-r * 0.42, 0); c.lineTo(-r * 0.1, r * 0.32); c.lineTo(r * 0.45, -r * 0.3); c.stroke(); c.restore();
}
function arrow(c, x0, y0, x1, y1, w = 8, col = "#fff", head = 26) {
  c.save(); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = "round";
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  const a = Math.atan2(y1 - y0, x1 - x0); c.beginPath(); c.moveTo(x1 + Math.cos(a) * 4, y1 + Math.sin(a) * 4);
  c.lineTo(x1 - Math.cos(a - 0.5) * head, y1 - Math.sin(a - 0.5) * head); c.lineTo(x1 - Math.cos(a + 0.5) * head, y1 - Math.sin(a + 0.5) * head); c.closePath(); c.fill(); c.restore();
}
// cue helpers
const cue = (t, s, g = -6) => ({ t: +t.toFixed(3), s, g });
function cutCues(S, s, g, off = -0.06) { return S.cuts.map((c) => cue(c + off, s, g)); }
function chunkCues(S, s, g) { return S.chunks.map((ch) => cue(Math.max(0, ch.t0), s, g)); }
// standard camera: per-segment punch scale, eased settle after the cut
function punchCam(S, scales, settle = 0.22, from = 1.06) {
  const base = scales[S.seg % scales.length], k = S.E.out3(S.prog(S.sinceCut(S.t), 0, settle));
  return S.lerp(base * from, base, k);
}

/* =====================================================================
   1. PUNCH CUT: high-retention talking head
   ===================================================================== */
ST["punch-cut"] = {
  name: "Punch Cut", fam: "talking", accent: "#FFE135",
  desc: "The high-retention talking-head edit: every cut alternates a tight punch-in with the wide, key words pop yellow, each beat slams a bold label on screen and a progress bar runs along the top.",
  use: "Advice, explainers, hot takes, anything where the words carry the video and you need people to stay to the end.",
  recipe: {
    grade: "Clean pop: +8% contrast, +18% saturation, a touch brighter. No film look, skin stays natural.",
    camera: "Alternating punch-ins on every cut (100% / 115% / 122%), a 4% bump on each key word, a punch-out on the first frame.",
    cuts: "Hard jump cuts on the pauses, each hidden by the scale change and a 2-frame white flash.",
    captions: "2-3 words at a time, Montserrat Black caps, white with a heavy black stroke; key words turn yellow and pop to 112%.",
    type: "Yellow label boxes in Montserrat Black for the location, the two 'no' items and the hand-off.",
    motion: "Red X badges, an arrow chip (RAW CLIP → CLAUDE), a yellow progress bar on top.",
    sound: "Fast whoosh on every cut, pop on every caption, sub hit on the hook, bass drop on 'No editor', a ding on 'Claude', a 120 bpm pulse bed.",
  },
  fonts: ["Montserrat Black"],
  cap: { max: 3, maxChars: 16, upper: true },
  filter: "contrast(1.08) saturate(1.18) brightness(1.03)",
  camera(S) {
    let s = punchCam(S, [1.0, 1.15, 1.0, 1.22, 1.08], 0.16, 1.05);
    for (const w of S.words) if (w.emph) { const d = S.t - w.t0; if (d >= 0 && d < 0.4) s *= 1 + 0.04 * Math.exp(-d * 9) * Math.min(1, d * 40); }
    if (S.t < 0.35) s *= S.lerp(1.25, 1, S.E.out3(S.t / 0.35));
    return { s, y: (s - 1) * 120 };
  },
  caption(c, S, ch, ws) {
    const fn = (w) => `900 ${w.emph ? 104 : 96}px "Montserrat"`;
    const L = S.layout(c, ws, fn, 900, 118, 0, 22);
    c.save(); c.translate(S.W / 2, S.H * 0.705);
    for (const it of L) {
      const w = it.w; if (w.a <= 0) continue;
      const sc = S.lerp(0.55, 1, S.E.backS(w.a)) * (w.on && w.emph ? 1.12 : 1);
      c.save(); c.translate(it.x, it.y); c.scale(sc, sc);
      S.txt(c, w.disp, 0, 0, { font: fn(w), fill: w.emph && (w.on || w.done) ? "#FFE135" : "#fff", stroke: "#000", sw: 16, base: "middle", shadow: ["rgba(0,0,0,.45)", 18, 0, 6], shadowBoth: true });
      c.restore();
    }
    c.restore();
  },
  front(c, S) {
    const t = S.t, y0 = S.H * 0.15;
    const box = (s, x, y, k, bg = "#FFE135", fg = "#111", size = 74, rot = 0) => {
      if (k <= 0) return 0;
      const f = `900 ${size}px "Montserrat"`, w = S.measure(c, s, f) + 56, h = size * 1.28;
      c.save(); c.translate(x, y); c.rotate(rot); const sc = S.E.backS(Math.min(1, k)); c.scale(sc, sc);
      c.shadowColor = "rgba(0,0,0,.35)"; c.shadowBlur = 24; c.shadowOffsetY = 8; c.fillStyle = bg; S.rr(c, -w / 2, -h / 2, w, h, 18); c.fill(); c.shadowColor = "transparent";
      S.txt(c, s, 0, 4, { font: f, fill: fg, base: "middle" }); c.restore(); return w;
    };
    const hook = S.beat("hook");
    if (hook) {
      const k = S.prog(t, hook.t0, hook.t0 + 0.22), out = 1 - S.prog(t, hook.end - 0.15, hook.end);
      if (k > 0 && out > 0) {
        c.save(); c.globalAlpha = out;
        const w = box(hook.title.toUpperCase(), S.W / 2 + 40, y0, k, "#FFE135", "#111", 78, -0.03);
        pinIcon(c, S.W / 2 + 40 - w / 2 - 30, y0 - 8, 92 * S.E.backS(S.prog(t, hook.t0 + 0.12, hook.t0 + 0.34)), "#ff3b30", "#fff");
        c.restore();
      }
    }
    const dev = S.beat("device");
    if (dev) { const k = S.prog(t, dev.t0, dev.t0 + 0.2), out = 1 - S.prog(t, dev.end - 0.12, dev.end); if (out > 0) { c.save(); c.globalAlpha = out; box(dev.title.toUpperCase(), S.W / 2, y0, k, "#fff", "#111", 70, 0.025); c.restore(); } }
    const li = S.beat("list");
    if (li) {
      const its = itemTimes(S, li), out = 1 - S.prog(t, li.end - 0.12, li.end);
      if (out > 0) its.forEach((it, j) => {
        const k = S.prog(t, it.t0, it.t0 + 0.2); if (k <= 0) return;
        c.save(); c.globalAlpha = out; const y = y0 + j * 130, w = box(it.text.toUpperCase(), S.W / 2 + 40, y, k, "#fff", "#111", 68, j ? 0.02 : -0.02);
        xIcon(c, S.W / 2 + 40 - w / 2 - 44, y, 40, "#ff3b30", S.E.backS(S.prog(t, it.t0 + 0.08, it.t0 + 0.3))); c.restore();
      });
    }
    const ho = S.beat("handoff");
    if (ho) {
      const ta = wordT(S, ho, "raw"), tb = wordT(S, ho, ho.b), out = 1 - S.prog(t, ho.end - 0.12, ho.end);
      if (out > 0) {
        c.save(); c.globalAlpha = out;
        box(ho.a.toUpperCase(), S.W * 0.27, y0, S.prog(t, ta, ta + 0.2), "#fff", "#111", 62, -0.02);
        const ka = S.E.out3(S.prog(t, ta + 0.15, tb));
        if (ka > 0) arrow(c, S.W * 0.47, y0, S.W * 0.47 + ka * 70, y0, 12, "#fff", 30);
        box(ho.b.toUpperCase(), S.W * 0.76, y0, S.prog(t, tb, tb + 0.2), "#FFE135", "#111", 62, 0.03);
        c.restore();
      }
    }
    const pay = S.beat("payoff");
    if (pay) { const k = S.prog(t, pay.t0, pay.t0 + 0.22); if (k > 0) box(pay.title.toUpperCase(), S.W / 2, y0, k, "#FFE135", "#111", 58, -0.02); }
  },
  overlay(c, S) {
    c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(0, 0, S.W, 12);
    c.fillStyle = "#FFE135"; c.fillRect(0, 0, S.W * S.clamp(S.t / S.dur), 12);
  },
  trans: { dur: 0.14, draw(c, S, cn) { if (cn.k >= 0 && cn.k < 0.6) S.fill(c, "screen", "#fff", 0.38 * (1 - cn.k / 0.6)); } },
  cues(S) {
    const out = [...cutCues(S, "whoosh-fast", -9), ...chunkCues(S, "pop", -14)];
    const h = S.beat("hook"); if (h) out.push(cue(h.t0, "impact", -6));
    const l = S.beat("list"); if (l) { out.push(cue(l.t0, "bass-drop", -6)); itemTimes(S, l).forEach((it) => out.push(cue(it.t0 + 0.05, "swoosh-up", -12))); }
    const ho = S.beat("handoff"); if (ho) out.push(cue(wordT(S, ho, ho.b), "ding", -8));
    return out;
  },
  music: { kind: "pulse", bpm: 120, gain: -24 },
};

/* =====================================================================
   2. DEPTH LAYER: giant words behind the subject (AI cut-out)
   ===================================================================== */
ST["depth-layer"] = {
  name: "Depth Layer", fam: "ai", accent: "#F2EDE3",
  desc: "Each beat puts one giant word into the scene behind you: the AI cut-out keeps you in front, so the type looks like it is standing in the skyline. Small clean captions sit low.",
  use: "Travel, lifestyle and personal-brand reels where you want the 'how did they do that' moment on every beat without busy graphics.",
  recipe: {
    grade: "Crisp and clean: +6% contrast, +8% saturation, slight cool lift in the shadows.",
    camera: "A slow push-in on every segment, a 10% zoom-through on each cut; the giant word drifts slower than the plate for parallax.",
    cuts: "Hard cuts, each one landing with a zoom-through settle.",
    captions: "Sentence case, Inter Bold 50 px, low on the frame; spoken words light up from 55% to full white.",
    type: "One word per beat in Anton, sized to the full width, letters rising out of a mask one by one, sitting behind the head.",
    motion: "AI person cut-out every frame, soft contact shadow under the type.",
    sound: "Deep whoosh on each word entrance, sub boom on the hook, minimal 100 bpm bed.",
  },
  fonts: ["Anton", "Inter Bold"],
  needsCut: true,
  cap: { max: 4, maxChars: 24 },
  filter: "contrast(1.06) saturate(1.08)",
  camera(S) {
    const k = S.prog(S.sinceCut(S.t), 0, 3);
    const s = 1.0 + 0.05 * k + 0.1 * (1 - S.E.out3(S.prog(S.sinceCut(S.t), 0, 0.3)));
    return { s };
  },
  init(S) {
    // one hero word per beat; a list beat shows its items' last words
    this.words = [];
    for (const b of S.beats) {
      if (b.type === "list") itemTimes(S, b).forEach((it, j, arr) => this.words.push({ text: it.text.split(" ").slice(-1)[0].toUpperCase(), kick: it.text.split(" ")[0].toUpperCase(), t0: it.t0, t1: j + 1 < arr.length ? arr[j + 1].t0 : b.end }));
      else this.words.push({ text: (b.word || b.title).toUpperCase(), t0: b.t0, t1: b.end });
    }
  },
  behind(c, S) {
    const t = S.t, w = this.words.find((x) => t >= x.t0 - 0.05 && t < x.t1 + 0.1);
    if (!w) return;
    const f = (s) => `${s}px "Anton"`, size = Math.min(560, S.fit(c, w.text, f, S.W * 0.94, 0.0)), fs = f(size);
    const out = 1 - S.prog(t, w.t1 - 0.12, w.t1 + 0.05);
    const yb = S.toScreen(0.5, S.head.top + 0.092)[1]; // baseline: the head covers the lower part of the word
    const letters = [...w.text]; let x = S.W / 2 - S.measure(c, w.text, fs) / 2;
    c.save(); c.globalAlpha = out;
    c.beginPath(); c.rect(0, 0, S.W, yb + size * 0.04); c.clip();
    letters.forEach((ch, i) => {
      const lw = S.measure(c, ch, fs), k = S.E.out4(S.prog(t, w.t0 + i * 0.035, w.t0 + i * 0.035 + 0.38));
      const g = c.createLinearGradient(0, yb - size * 0.8, 0, yb); g.addColorStop(0, "#ffffff"); g.addColorStop(1, "#efe7da");
      S.txt(c, ch, x + lw / 2, yb + (1 - k) * size * 0.9, { font: fs, fill: g, shadow: ["rgba(20,30,50,.28)", 40, 0, 18] });
      x += lw;
    });
    c.restore();
    if (w.kick) { const k = S.prog(t, w.t0, w.t0 + 0.25); S.txt(c, w.kick, S.W / 2, yb - size * 0.84, { font: '900 64px "Inter"', fill: "#fff", alpha: k * out, ls: 18, shadow: ["rgba(0,0,0,.3)", 20] }); }
  },
  caption(c, S, ch, ws) {
    const fn = () => '700 50px "Inter"';
    const L = S.layout(c, ws, fn, 860, 64);
    c.save(); c.translate(S.W / 2, S.H * 0.815);
    for (const it of L) { const w = it.w; S.txt(c, w.disp, it.x, it.y, { font: fn(), fill: "#fff", alpha: S.lerp(0.55, 1, w.a), shadow: ["rgba(0,0,0,.55)", 14, 0, 3], base: "middle" }); }
    c.restore();
  },
  post(c, S) { S.wash(c, "soft-light", [[0, "rgba(150,190,255,.35)"], [1, "rgba(0,0,0,0)"]], 0.6); },
  cues(S) { return [...this.words.map((w) => cue(w.t0, "whoosh-long", -10)), ...(S.beat("hook") ? [cue(S.beat("hook").t0, "impact", -9)] : []), ...cutCues(S, "zoom", -16)]; },
  music: { kind: "minimal", bpm: 100, gain: -25 },
};
