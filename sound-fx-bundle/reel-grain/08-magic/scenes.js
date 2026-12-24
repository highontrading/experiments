// SOUND FX grain reel 08 'Add a little magic.' scenes. Uses reel-grain/core.js helpers (glass, text, reveal, ...).
// Visual language: soft four-point glints, hairline light paths, frosted glass, all white over a violet-teal aurora.
"use strict";
const SC = {};
const OFF = document.createElement("canvas"); OFF.width = W; OFF.height = H;

function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
// a soft four-point glint: thin concave rays, a hot core and a faint halo
function glint(x, y, r, a = 1, rot = 0, halo = 1) {
  if (a <= 0.003 || r <= 0.3) return;
  g.save(); g.globalAlpha *= clamp(a); g.translate(x, y);
  if (halo > 0) {
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.25);
    gr.addColorStop(0, `rgba(255,255,255,${0.32 * halo})`); gr.addColorStop(0.35, `rgba(255,255,255,${0.1 * halo})`); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 1.25, 0, 7); g.fill();
  }
  g.rotate(rot); g.fillStyle = WHITE; g.shadowColor = "#fff"; g.shadowBlur = Math.min(28, 6 + r * 0.5);
  const w = r * 0.11;
  g.beginPath(); g.moveTo(0, -r);
  g.quadraticCurveTo(w, -w, r, 0); g.quadraticCurveTo(w, w, 0, r); g.quadraticCurveTo(-w, w, -r, 0); g.quadraticCurveTo(-w, -w, 0, -r);
  g.closePath(); g.fill();
  g.beginPath(); g.arc(0, 0, Math.max(1, r * 0.09), 0, 7); g.fill();
  g.restore();
}
// how big a glint born at u = 0 is: blooms past full, then settles to a small resting star
const bloomS = (u, rest = 0.38) => (u < 0 ? 0 : u < 0.2 ? back(u / 0.2, 1.5) : lerp(rest, 1, Math.exp(-(u - 0.2) / 0.4)));
function glowLine(pts, w, a, blur = 16) {
  if (a <= 0.003 || pts.length < 2) return;
  g.save(); g.globalAlpha *= a; g.strokeStyle = WHITE; g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round";
  g.shadowColor = "rgba(255,255,255,0.9)"; g.shadowBlur = blur;
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
}
function puff(x, y, r, a) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; const gr = g.createRadialGradient(x, y, 0, x, y, r);
  gr.addColorStop(0, "rgba(255,255,255,0.55)"); gr.addColorStop(0.5, "rgba(255,255,255,0.22)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.restore();
}
function onsetsSpaced(k, gap, max) {
  const on = [];
  for (const o of E(k).onsets) if (!on.length || o - on[on.length - 1] >= gap) on.push(o);
  if (!on.length) on.push(E(k).hit);
  return on.slice(0, max);
}

// ---------------------------------------------------------------- hook
const HOOK_SPARKS = [[-250, -70, 16], [262, -86, 22], [-300, 40, 11], [300, 52, 14], [-380, -120, 10], [170, 96, 12], [400, 120, 10], [-210, 100, 13]];
SC.hook = (t) => {
  reveal([{ s: "Add" }, { s: "a" }, { s: "little" }], CX, 800, 124, -0.7, t);
  reveal([{ s: "magic.", italic: true }], CX, 945, 130, E("h2").hit - 0.05, t, { glow: 0.22, dur: 0.7 });
  // the first twinkle: a glint blooms just past the end of the first line
  const u1 = U("h1", t), wl = width("Add a little", 124, SERIF) + 124 * 0.26 * 2;
  if (u1 >= 0) { const x = CX + wl / 2 + 36, y = 730; glint(x, y, 34 * bloomS(u1, 0.5), 1, 0.1 * u1); if (u1 < 0.7) ring(x, y, 10 + eOut(u1 / 0.7) * 70, 1.2, 0.5 * (1 - u1 / 0.7)); }
  // sparkle: tiny glints scatter round "magic." on each onset
  const on = onsetsSpaced("h2", 0.02, 8);
  HOOK_SPARKS.forEach(([dx, dy, r], i) => {
    const u = t - (on[i] ?? E("h2").hit + i * 0.05); if (u < 0) return;
    glint(CX + dx + Math.sin(u * 0.9 + i) * 6, 945 + dy - u * 10, r * bloomS(u, 0.45), clamp(1.4 - u * 0.25), i * 0.3);
  });
  const u = U("hpill", t);
  if (u > -0.05) {
    const s = back(u / 0.32, 1.7);
    g.save(); g.translate(CX, 1170); g.scale(s, s);
    glass(0, 0, 300, 76, 38, { tint: 0.14 }); glint(-96, 0, 15, 1, t * 0.6, 0.6); text("Sound on", 18, 1, 28, { weight: 500, shadow: false });
    g.restore();
  }
};

// ---------------------------------------------------------------- 01 sparkle: a glass window that fills with stars
let SPARK = null;
function sparkStars() {
  if (SPARK) return SPARK;
  const out = [];
  [["sp1", 350, 930], ["sp2", 720, 860], ["sp3", 560, 1170]].forEach(([k, cx, cy], gi) => {
    onsetsSpaced(k, 0.06, 7).forEach((o, i) => out.push({
      at: o, x: clamp(cx + (hash(i, gi * 7 + 1) - 0.5) * 360, 200, 880), y: clamp(cy + (hash(i, gi * 7 + 2) - 0.5) * 240, 790, 1250),
      r: 14 + 26 * hash(i, gi * 7 + 3), rot: (hash(i, gi * 7 + 4) - 0.5) * 0.6, ring: i === 0 }));
  });
  [["tw1", 300, 820, 1], ["tw2", 790, 1150, -1]].forEach(([k, x, y, sx]) => {   // a twinkle is two notes: a big glint and its echo
    const at = E(k).hit + 0.03;
    out.push({ at, x, y, r: 64, rot: 0, ring: true });
    out.push({ at: at + 0.24, x: x + sx * 78, y: y - 52, r: 26, rot: 0.25 });
  });
  out.sort((a, b) => a.at - b.at); SPARK = out; return out;
}
SC.sparkle = (t, sc) => {
  chapter("01", "Sparkle", t, sc.t0);
  reveal([{ s: "Catch" }, { s: "the" }, { s: "light.", italic: true }], CX, 520, 112, sc.t0 + 0.35, t, { glow: 0.1 });
  const k = sine((t - sc.t0 - 0.25) / 0.8), py = 1010 + (1 - k) * 60, pw = 840, ph = 700;
  if (k <= 0) return;
  g.save(); g.globalAlpha *= k;
  glass(CX, py, pw, ph, 46, { tint: 0.08 });
  g.save(); g.globalAlpha *= 0.14; g.strokeStyle = WHITE; g.lineWidth = 1; g.beginPath(); g.roundRect(CX - pw / 2 + 20, py - ph / 2 + 20, pw - 40, ph - 40, 30); g.stroke(); g.restore();
  const stars = sparkStars(), born = stars.filter((s) => s.at <= t).length;
  text("No. 01", CX - pw / 2 + 56, py - ph / 2 + 62, 24, { align: "left", weight: 600, alpha: 0.75, spacing: 2, shadow: false });
  const lastBorn = born ? stars[born - 1].at : -9, bump = 1 + 0.12 * Math.exp(-Math.max(0, t - lastBorn) / 0.12);
  g.save(); g.translate(CX + pw / 2 - 56, py - ph / 2 + 62); g.scale(bump, bump);
  text(String(born).padStart(2, "0"), 0, 0, 26, { align: "right", weight: 600, alpha: 0.85, spacing: 1, shadow: false });
  glint(-width(String(born).padStart(2, "0"), 26, SANS, 600) - 22, 0, 12, 0.85, 0, 0); g.restore();
  text("Magic & Shimmer", CX - pw / 2 + 56, py + ph / 2 - 58, 34, { font: SERIF, italic: true, align: "left", alpha: 0.85, shadow: false });
  text("sparkle  ·  twinkle  ·  glitter", CX + pw / 2 - 56, py + ph / 2 - 56, 22, { align: "right", alpha: 0.72, shadow: false });
  // the stars: each blooms on its onset, then drifts up and rests
  const dimmed = 1 - 0.45 * sine((t - E("rise").hit - 0.6) / 0.6);
  stars.forEach((s, i) => {
    const u = t - s.at; if (u < 0) return;
    const x = s.x + Math.sin(u * 0.7 + i) * 7, y = s.y + (py - 1010) - u * 14;
    glint(x, y, s.r * bloomS(u), lerp(0.6, 1, Math.exp(-u / 0.8)) * dimmed, s.rot + u * 0.12, 0.9);
    if (s.ring && u < 0.7) ring(x, y, s.r * 0.4 + eOut(u / 0.7) * s.r * 1.8, 1.2, 0.5 * (1 - u / 0.7));
  });
  // glitter rise: sparks climb from the floor of the window and meet in one shine near the top
  const er = E("rise"), pk = er.hit + 1.17, top = py - ph / 2 + 160;
  for (let i = 0; i < 16; i++) {
    const t0 = er.hit + 0.04 + i * 0.045, u = t - t0; if (u < 0 || t > pk + 0.05) continue;
    const q = eIn(clamp(u / (pk - t0))), x0 = 190 + hash(i, 41) * 700, x = lerp(x0, CX + (x0 - CX) * 0.08, q), y = lerp(py + ph / 2 - 70, top, q);
    line(x, y, x, y + 30 + 110 * q, 1.4, 0.35 * (1 - q * 0.5));
    glint(x, y, 9 + 8 * hash(i, 43), 0.9, i, 0.6);
  }
  const us = t - pk;
  if (us >= -0.05) {
    const f = Math.exp(-Math.max(0, us) / 0.55);
    glint(CX, top, 22 + 84 * bloomS(us, 0.3), 1, us * 0.2, 1.2);
    g.save(); g.globalAlpha *= 0.8 * f; const gr = g.createLinearGradient(CX - pw / 2, 0, CX + pw / 2, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.5, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(CX - pw / 2 + 30, top - 1.5, pw - 60, 3); g.restore();
    if (us < 0.9) ring(CX, top, 30 + eOut(us / 0.9) * 200, 1.2, 0.5 * (1 - us / 0.9));
  }
  g.restore();
};

// ---------------------------------------------------------------- 02 reveal: a veiled card, a wand, a word
const CARD = { x: CX, y: 930, w: 820, h: 460 };
const WORD = { s: "magic", size: 236, y: 912 };
const wandPt = (s) => [lerp(CX - 370, CX + 370, s), 950 + 78 * Math.sin(s * Math.PI * 2 + 0.5) * (0.4 + 0.6 * Math.sin(Math.PI * s))];
SC.reveal = (t, sc) => {
  chapter("02", "Reveal", t, sc.t0);
  const er = E("reveal"), wipe0 = er.hit + 0.32, pk = er.hit + 1.16, up = t - pk;
  // headline: "Now you don't." gives way to "Now you see it." the moment the word appears
  const out = sine(up / 0.35);
  if (out < 1) { g.save(); g.globalAlpha *= 1 - out; reveal([{ s: "Now" }, { s: "you" }, { s: "don’t.", italic: true }], CX, 520, 112, sc.t0 + 0.35, t, { glow: 0.08 }); g.restore(); }
  if (up > -0.05) reveal([{ s: "Now" }, { s: "you" }, { s: "see", italic: true }, { s: "it." }], CX, 520, 112, pk - 0.05, t, { glow: 0.12, stagger: 0.09 });
  const ci = E("card_in"), kin = sine((t - ci.start - 0.05) / 0.7);
  if (kin <= 0) return;
  g.save(); g.globalAlpha *= kin; g.translate(0, (1 - kin) * 140);
  glass(CARD.x, CARD.y, CARD.w, CARD.h, 44, { tint: 0.1 });
  const L = CARD.x - CARD.w / 2, T = CARD.y - CARD.h / 2;
  const revealed = up >= 0;
  text(revealed ? "Revealed" : "Veiled", L + 52, T + 54, 23, { align: "left", weight: 600, alpha: 0.7, spacing: 2, shadow: false });
  dot(L + 40, T + 54, 0, 0);
  text("01 / 01", L + CARD.w - 52, T + 54, 23, { align: "right", weight: 500, alpha: 0.5, spacing: 1, shadow: false });
  // the wipe follows the wand's path from left to right
  const wx = t < wipe0 ? L : lerp(L, L + CARD.w, eIO((t - wipe0) / (pk - wipe0)));
  g.save(); g.beginPath(); g.roundRect(L, T, CARD.w, CARD.h, 44); g.clip();
  // veiled side: the word as a blurred ghost under a frosted veil with slow streaks
  g.save(); g.beginPath(); g.rect(wx, T, L + CARD.w - wx, CARD.h); g.clip();
  text(WORD.s, CX, WORD.y, WORD.size, { font: SERIF, italic: true, alpha: 0.2, blur: 24, shadow: false });
  g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(L, T, CARD.w, CARD.h);
  for (let i = 0; i < 14; i++) { const x = L - 200 + ((i * 90 + t * 22) % (CARD.w + 300)); line(x, T + CARD.h, x + 260, T, 1, 0.05); }
  g.restore();
  // revealed side: the word, crisp, with a breath of glow when it lands
  if (wx > L) {
    g.save(); g.beginPath(); g.rect(L, T, wx - L, CARD.h); g.clip();
    text(WORD.s, CX, WORD.y, WORD.size, { font: SERIF, italic: true, glow: 0.15 + 0.5 * (up >= 0 ? Math.exp(-up / 0.6) : 0), shadow: false });
    g.restore();
  }
  // the shimmer front
  if (t >= wipe0 && up < 0.15) {
    const a = up < 0 ? 1 : 1 - up / 0.15, gr = g.createLinearGradient(wx - 90, 0, wx + 30, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.75, "rgba(255,255,255,0.28)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.save(); g.globalAlpha *= a; g.fillStyle = gr; g.fillRect(wx - 90, T, 120, CARD.h); g.restore();
  }
  g.restore();
  // wand: a glowing path drawn across the card, led by a bright tip; it melts into sparks at the reveal
  const ew = E("wand"), wp = eOut((t - ew.start - 0.04) / 0.62);
  if (wp > 0) {
    const pts = []; for (let i = 0; i <= 80 * wp; i++) pts.push(wandPt(i / 80));
    pts.push(wandPt(wp));
    const fade = up < 0 ? 1 : 1 - sine(up / 0.5);
    glowLine(pts, 3, 0.85 * fade, 18);
    const [tx, ty] = wandPt(wp), tipU = t - ew.start - 0.04;
    if (wp < 1 || tipU < 1.0) glint(tx, ty, 30 * (wp < 1 ? 1 : Math.exp(-(tipU - 0.62) / 0.25)), 1, tipU * 3);
    for (let i = 0; i < 26; i++) {   // sparks shed by the tip, they fall and fade
      const s = (i + 0.5) / 26, at = ew.start + 0.04 + 0.62 * (1 - Math.cbrt(1 - s)), u = t - at;
      if (u < 0 || u > 1.4) continue;
      const [x, y] = wandPt(s);
      dot(x + (hash(i, 51) - 0.5) * 30, y + u * 60 + 30 * u * u, 1.5 + 2 * hash(i, 52), 0.8 * (1 - u / 1.4), 8);
    }
    if (up >= 0 && up < 1.2) for (let i = 0; i < 18; i++) { const [x, y] = wandPt(i / 17); glint(x, y - up * 50 * (0.5 + hash(i, 53)), 10 * bloomS(up, 0.5), 1 - up / 1.2, i, 0.5); }
  }
  if (up >= 0 && up < 1.1) ring(CX, CARD.y, 120 + eOut(up / 1.1) * 420, 1.4, 0.45 * (1 - up / 1.1));
  // the tittle of the i becomes a star
  const ut = U("tittle", t);
  if (ut >= 0) {
    const x0 = CX - width(WORD.s, WORD.size, SERIF, 400, true) / 2, tx = x0 + width("mag", WORD.size, SERIF, 400, true) + WORD.size * TIT.dx, ty = WORD.y + WORD.size * TIT.dy;
    glint(tx, ty, 54 * bloomS(ut, 0.5), 1, ut * 0.3, 1);
    if (ut < 0.7) ring(tx, ty, 10 + eOut(ut / 0.7) * 80, 1.2, 0.5 * (1 - ut / 0.7));
  }
  g.restore();
  // chime swell: a row of glass chimes hangs under the card; they sway and ring on each onset
  const ec = E("chime"), uc = t - ec.start, ka = sine(uc / 0.8);
  if (ka > 0) {
    const n = 9, bx0 = CX - 260, bx1 = CX + 260, by = 1232;
    g.save(); g.globalAlpha *= ka;
    line(bx0 - 30, by, bx1 + 30, by, 1.5, 0.55);
    const swing = 0.05 + 0.08 * sine((uc - 0.9) / 0.6) * Math.exp(-Math.max(0, uc - 2.2) / 1.5);
    const lit = ec.onsets.filter((o) => o <= t);
    for (let i = 0; i < n; i++) {
      const x = lerp(bx0, bx1, i / (n - 1)), len = (lerp(130, 60, i / (n - 1))) * lerp(0.4, 1, ka), ang = swing * Math.sin(t * 2.4 + i * 0.7);
      const ex = x + Math.sin(ang) * len, ey = by + Math.cos(ang) * len;
      let f = 0; for (let j = lit.length - 1; j >= 0 && j >= lit.length - 12; j--) if ((j * 4) % n === i) { f = Math.max(f, Math.exp(-(t - lit[j]) / 0.35)); }
      line(x, by, ex, ey, 3, 0.55 + 0.45 * f);
      dot(ex, ey, 4, 0.8, 8);
      if (f > 0.02) glint(ex, ey + 4, 12 + 22 * f, f, i);
    }
    g.restore();
  }
};
const TIT = { dx: 0.19, dy: -0.39 };   // where the i's dot sits, as a share of the font size (Instrument Serif italic)

// ---------------------------------------------------------------- 03 spell: dust, a ring of light, poof, teleport
const SP = { x: CX, y: 985 };
function dustPt(q) {   // the fairy's path: a spiral that winds into the centre
  const th = lerp(3.5, 3.5 + Math.PI * 2 * 1.2, q), r = lerp(400, 70, eIO(q));
  return [SP.x + Math.cos(th) * r, SP.y + Math.sin(th) * r * 0.78];
}
SC.spell = (t, sc) => {
  chapter("03", "Spell", t, sc.t0);
  reveal([{ s: "Cast" }, { s: "a" }, { s: "spell.", italic: true }], CX, 520, 112, sc.t0 + 0.35, t, { glow: 0.1 });
  const ed = E("dust"), d0 = ed.start + 0.3, d1 = ed.start + 2.7, q = clamp((t - d0) / (d1 - d0));
  const es = E("spell"), us = t - es.start, rel = 0.9, ur = us - rel;
  const ep = E("poof"), upf = t - ep.hit;
  // fairy dust: a mote spirals in, shedding sparks that fall and fade
  if (t >= d0 && us < rel + 0.1) {
    for (let i = 0; i < 150; i++) {
      const qe = i / 150, te = d0 + qe * (d1 - d0), u = t - te; if (u < 0 || u > 1.6) continue;
      const [x, y] = dustPt(qe);
      dot(x + (hash(i, 61) - 0.5) * 26 + Math.sin(u * 3 + i) * 4, y + u * 46 + (hash(i, 62) - 0.5) * 20, 1.2 + 2.2 * hash(i, 63), 0.85 * Math.pow(1 - u / 1.6, 1.5), 6);
    }
    const [mx, my] = dustPt(q), m = us < 0 ? 1 : 1 - clamp(us / rel);
    glint(mx, my, (20 + 6 * Math.sin(t * 9)) * m + 8, 1, t * 1.2);
  }
  // spell cast: sparks swirl in, then release a ring of light
  if (us >= 0 && us < rel + 0.05) {
    for (let i = 0; i < 30; i++) {
      const p = clamp(us / rel), r = lerp(420, 30, eIn(p)) * (0.85 + 0.3 * hash(i, 71)), a = i / 30 * Math.PI * 2 + p * p * 9;
      dot(SP.x + Math.cos(a) * r, SP.y + Math.sin(a) * r * 0.9, 2 + 2 * hash(i, 72), 0.9 * sine(p / 0.2), 10);
    }
    glint(SP.x, SP.y, 20 + 40 * eIn(us / rel), 1, us * 4);
  }
  if (ur >= 0 && upf < 0.3) {
    const gone = upf >= 0 ? 1 - sine(upf / 0.14) : 1, R = 40 + 250 * back(ur / 0.5, 1.3), rot = ur * 0.35;
    g.save(); g.globalAlpha *= gone;
    puff(SP.x, SP.y, 360, 0.9 * Math.exp(-ur / 0.35));
    ring(SP.x, SP.y, R, 2.4, 0.95);
    g.save(); g.setLineDash([3, 14]); ring(SP.x, SP.y, R * 0.8, 1.5, 0.6); g.restore();
    for (let i = 0; i < 24; i++) {
      const a = rot + i * Math.PI / 12, r0 = R * 0.84, r1 = R * (i % 2 ? 0.9 : 0.95);
      line(SP.x + Math.cos(a) * r0, SP.y + Math.sin(a) * r0, SP.x + Math.cos(a) * r1, SP.y + Math.sin(a) * r1, 1.5, i % 2 ? 0.45 : 0.85);
    }
    for (let i = 0; i < 8; i++) { const a = -rot * 0.6 + i * Math.PI / 4 - Math.PI / 2; glint(SP.x + Math.cos(a) * R, SP.y + Math.sin(a) * R, (i % 2 ? 13 : 26) * bloomS(ur - i * 0.03, 0.75), 1, a); }
    if (ur < 0.9) ring(SP.x, SP.y, R + eOut(ur / 0.9) * 200, 1.2, 0.5 * (1 - ur / 0.9));
    g.restore();
  }
  // poof: the ring bursts into soft smoke
  if (upf >= 0 && upf < 1.3) {
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + hash(i, 81), d = 290 * (0.8 + 0.3 * hash(i, 82)) + eOut(upf / 1.1) * 120 * (0.6 + hash(i, 83));
      puff(SP.x + Math.cos(a) * d, SP.y + Math.sin(a) * d, 50 + 80 * eOut(upf / 1.0), 0.65 * Math.pow(1 - upf / 1.3, 1.6));
    }
    puff(SP.x, SP.y, 120 + 120 * eOut(upf / 0.8), 0.5 * Math.pow(1 - upf / 1.3, 2));
  }
  // the orb the smoke leaves behind, then it teleports
  const et = E("tele"), pt = et.start + 0.63, ut = t - pt, T2 = [CX + 230, 1215];
  const ka = sine((upf - 0.25) / 0.5);
  if (ka > 0) {
    let x = SP.x, y = SP.y, sx = 1, sy = 1, a = ka;
    if (t >= et.start && ut < 0) {   // warble: it shivers, rings fold in
      const w = clamp((t - et.start) / 0.63);
      sx = 1 + 0.12 * w * Math.sin(t * 70); sy = 1 - 0.08 * w * Math.sin(t * 70 + 1);
      for (let j = 0; j < 3; j++) { const p = ((t - et.start) * 2.2 + j / 3) % 1; ring(x, y, 70 + (1 - p) * 110, 1.2, 0.5 * p * w); }
    }
    if (ut >= 0) {
      const away = clamp(ut / 0.08), back_ = clamp((ut - 0.14) / 0.12);
      if (ut < 0.14) { sx = lerp(1, 0.06, away); sy = lerp(1, 1.5, away); }
      else { x = T2[0]; y = T2[1]; sx = lerp(0.06, 1, eOut(back_)); sy = lerp(1.5, 1, eOut(back_)); }
      if (ut < 0.45) {   // the streak between the two places
        const f = 1 - clamp((ut - 0.05) / 0.4), gr = g.createLinearGradient(SP.x, SP.y, T2[0], T2[1]);
        gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(255,255,255,0.9)");
        g.save(); g.globalAlpha *= f; g.strokeStyle = gr; g.lineWidth = 3; g.shadowColor = "#fff"; g.shadowBlur = 14; g.beginPath(); g.moveTo(SP.x, SP.y); g.lineTo(T2[0], T2[1]); g.stroke(); g.restore();
      }
      if (ut > 0.14 && ut < 1.0) ring(T2[0], T2[1], 70 + eOut((ut - 0.14) / 0.86) * 140, 1.4, 0.55 * (1 - (ut - 0.14) / 0.86));
    }
    g.save(); g.globalAlpha *= a; g.translate(x, y); g.scale(sx, sy);
    glass(0, 0, 140, 140, 70, { tint: 0.22 });
    puff(0, 0, 70, 0.6); dot(0, 0, 11, 1, 22);
    g.restore();
    const ul = U("land", t);
    if (ul >= 0) glint(T2[0] + 36, T2[1] - 38, 34 * bloomS(ul, 0.45), 1, ul * 0.4);
  }
};

// ---------------------------------------------------------------- 04 shine: a gem's facets, a title that shines, a bell tree
const GC = 828;   // gem centre y
const GP = (() => {
  const T = [[-150, 645], [0, 645], [150, 645]], G = [[-270, 740], [-135, 740], [0, 740], [135, 740], [270, 740]], C = [0, 1010];
  return { T, G, C, facets: [
    [G[0], T[0], G[1]], [T[0], T[1], G[2], G[1]], [T[1], T[2], G[3], G[2]], [T[2], G[4], G[3]],
    [G[0], G[1], C], [G[1], G[2], C], [G[2], G[3], C], [G[3], G[4], C]] };
})();
const LIT = [["ping1", 1, [-75, 645]], ["ping2", 6, [0, 1010]], ["ping3", 3, [150, 645]]];   // ping -> facet, where its glint sits
const poly = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(CX + x, y) : g.moveTo(CX + x, y))); g.closePath(); };
function haloPts() {
  const out = [], R = 330, cy = GC;
  for (let i = 0; i < 12; i++) { const a = lerp(0.2, Math.PI - 0.16, i / 11); out.push([[CX + Math.sin(a) * R, cy - Math.cos(a) * R], [CX - Math.sin(a) * R, cy - Math.cos(a) * R]]); }
  return out;
}
SC.shine = (t, sc) => {
  chapter("04", "Shine", t, sc.t0);
  const kg = eIO((t - sc.t0 - 0.3) / 1.0);
  const es = E("shine"), sweep0 = es.start + 0.05, sweep1 = es.start + 0.95, sp = (t - sweep0) / (sweep1 - sweep0);
  const bandX = lerp(160, 940, sine(sp)), gemFlash = sp > 0 && sp < 1.2 ? Math.exp(-Math.pow((bandX - CX) / 260, 2)) : 0;
  if (kg > 0) {
    // faceted gem: faint glass fills, facets light up on each crystal ping
    g.save();
    GP.facets.forEach((f, i) => { poly(f); g.fillStyle = `rgba(255,255,255,${(0.03 + 0.05 * hash(i, 91)) * kg + 0.25 * gemFlash})`; g.fill(); });
    LIT.forEach(([k, fi, v]) => {
      const u = U(k, t); if (u < 0) return;
      const f = lerp(0.22, 0.75, Math.exp(-u / 0.5)) * sine(u / 0.06);
      poly(GP.facets[fi]); const gr = g.createLinearGradient(CX + v[0], v[1], CX, GC);
      gr.addColorStop(0, `rgba(255,255,255,${f})`); gr.addColorStop(1, `rgba(255,255,255,${f * 0.35})`); g.fillStyle = gr; g.fill();
    });
    // edges draw themselves in
    g.strokeStyle = WHITE; g.lineWidth = 1.6; g.lineJoin = "round"; g.globalAlpha *= 0.7;
    g.setLineDash([1400 * kg, 1400]);
    GP.facets.forEach((f) => { poly(f); g.stroke(); });
    g.restore();
    LIT.forEach(([k, , v]) => {
      const u = U(k, t); if (u < 0) return;
      glint(CX + v[0], v[1], 46 * bloomS(u, 0.4), 1, u * 0.2, 1.1);
      if (u < 1.0) ring(CX + v[0], v[1], 12 + eOut(u / 1.0) * 150, 1.2, 0.5 * (1 - u));
    });
  }
  // the title; ethereal shine sweeps a band of light across it
  const tk = sine((t - es.start + 0.75) / 0.6);
  const ty = 1262, words = [{ s: "Make" }, { s: "it" }, { s: "shine.", italic: true }];
  reveal(words, CX, ty, 118, es.start - 0.75, t, { alpha: 0.82 });
  if (sp > 0 && sp < 1.1 && tk > 0) {
    const o = OFF.getContext("2d"); o.setTransform(1, 0, 0, 1, 0, 0); o.globalAlpha = 1; o.globalCompositeOperation = "source-over"; o.clearRect(0, 0, W, H);
    drawInto(o, () => reveal(words, CX, ty, 118, es.start - 0.75, t, { glow: 0.9 }));
    const gr = o.createLinearGradient(bandX - 200, ty + 90, bandX + 200, ty - 90);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    o.globalCompositeOperation = "destination-in"; o.fillStyle = gr; o.fillRect(0, 0, W, H); o.globalCompositeOperation = "source-over";
    g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha *= 0.9; g.drawImage(OFF, 0, 0); g.drawImage(OFF, 0, 0); g.restore();
    const ga = Math.sin(Math.PI * clamp(sp));
    if (bandX > 100 && bandX < 980) glint(bandX, ty - 70, 30 * ga + 4, ga, sp * 2);
  }
  // bell tree: a halo of stars rings the gem from the top down, one pair per run of bells
  const eb = E("bell"), n = steps("bell", t), tot = eb.onsets.length || 1;
  if (t >= eb.start) {
    const lit = Math.min(12, Math.ceil(n * 12 / tot)), pts = haloPts();
    for (let i = 0; i < lit; i++) {
      const at = eb.onsets[Math.min(tot - 1, Math.floor(i * tot / 12))] ?? eb.start, u = t - at;
      pts[i].forEach(([x, y], j) => glint(x, y, (8 + 16 * (1 - i / 14)) * bloomS(u, 0.55), 1, u * 0.3 + j, 0.8));
    }
  }
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
