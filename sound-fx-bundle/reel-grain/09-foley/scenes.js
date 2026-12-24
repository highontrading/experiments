// SOUND FX reel 09 'Sound you can almost touch.' Foley & Ambience as warm still-lifes over desert dunes.
// Uses reel-grain/core.js helpers (glass, text, reveal, line, ring, dot, ...).
"use strict";
const SC = {};

function chapter(n, label, t, t0, a = 1) {
  const k = sine((t - t0 - 0.2) / 0.5) * a;
  text(`${n}`, 90, 372, 26, { align: "left", weight: 600, alpha: 0.9 * k, spacing: 2 });
  line(132, 372, 132 + 40 * k, 372, 1.5, 0.6 * k);
  text(label, 186, 372, 26, { align: "left", weight: 500, alpha: 0.85 * k, spacing: 1 });
}
const ease = (t, t0, d) => sine((t - t0) / d);
// the background as seen "through glass": the sharp image behind a rounded window, optionally zoomed
function view(x, y, w, h, r, o = {}) {
  const L = LAYERS[LAYERS.length - 1]; if (!L) return;
  g.save(); g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.clip();
  g.save(); g.translate(x, y); g.scale(o.z || 1, o.z || 1); g.translate(-x + (o.dx || 0), -y + (o.dy || 0));
  if (o.filter) g.filter = o.filter;
  g.translate(L.tf.x, L.tf.y); g.rotate(L.tf.r); g.scale(L.tf.s, L.tf.s); g.drawImage(BG[L.id].sharp, -BW / 2, -BH / 2);
  g.restore();
  g.fillStyle = `rgba(0,0,0,${o.dim ?? 0.22})`; g.fillRect(x - w / 2, y - h / 2, w, h);
  g.restore();
}
function brackets(x, y, w, h, len, lw, a) {
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const px = x + sx * w / 2, py = y + sy * h / 2;
    line(px, py, px - sx * len, py, lw, a); line(px, py, px, py - sy * len, lw, a);
  }
}
function overlay(color, a) { if (a <= 0.003) return; g.save(); g.globalAlpha *= a; g.fillStyle = color; g.fillRect(0, 0, W, H); g.restore(); }

// ---------------------------------------------------------------- hook
SC.hook = (t) => {
  const u1 = U("h1", t);
  // the room is dark until the switch is flicked
  overlay("#000", 0.82 * (1 - eOut(u1 / 0.7)));
  // the switch plate that does it, then it melts away
  const pk = 1 - ease(t, 0.75, 0.45);
  if (pk > 0) {
    g.save(); g.globalAlpha *= pk * clamp((t + 0.3) / 0.3); g.translate(CX, 900); const s = 1 - 0.12 * (1 - pk); g.scale(s, s);
    glass(0, 0, 124, 190, 26, { tint: 0.16 });
    const flick = ease(t, E("h1").hit - 0.02, 0.06);
    glass(0, 0, 56, 110, 14, { tint: 0.22, fill: 0.12 + 0.3 * flick });
    g.save(); g.fillStyle = `rgba(255,255,255,${0.5 + 0.4 * flick})`; g.beginPath(); g.roundRect(-22, lerp(4, -46, flick), 44, 42, 10); g.fill(); g.restore();
    dot(0, 70, 3.5, 0.5 + 0.5 * flick, 10 * flick);
    g.restore();
  }
  if (u1 >= 0) { const gk = Math.exp(-u1 / 0.5); g.save(); g.globalCompositeOperation = "screen"; const gr = g.createRadialGradient(CX, 900, 10, CX, 900, 900); gr.addColorStop(0, `rgba(255,214,160,${0.35 * gk})`); gr.addColorStop(1, "rgba(255,170,90,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
  reveal([{ s: "Sound" }, { s: "you" }], CX, 700, 128, E("h1").hit + 0.3, t);
  // a drop falls onto the second line and rings out
  const e2 = E("h2"), u2 = t - e2.hit;
  if (u2 > -0.36 && u2 < 0) { const f = eIn((u2 + 0.36) / 0.36), y = lerp(430, 862, f); g.save(); g.fillStyle = WHITE; g.globalAlpha *= 0.9; g.beginPath(); g.ellipse(CX, y, 7, 10 + 8 * f, 0, 0, 7); g.fill(); g.restore(); }
  if (u2 >= 0) for (let i = 0; i < 3; i++) { const p = clamp((u2 - i * 0.14) / 1.2); if (p > 0 && p < 1) { g.save(); g.globalAlpha *= 0.7 * (1 - p); g.strokeStyle = WHITE; g.lineWidth = 2; g.beginPath(); g.ellipse(CX, 870, 30 + eOut(p) * 380, (30 + eOut(p) * 380) * 0.16, 0, 0, 7); g.stroke(); g.restore(); } }
  reveal([{ s: "can" }, { s: "almost" }], CX, 834, 128, e2.hit - 0.02, t, { rise: -18 });
  reveal([{ s: "touch.", italic: true }], CX, 1000, 168, 2.35, t, { glow: 0.2, dur: 0.8 });
  // a small switch clicks the sound on
  const up = U("hpill", t);
  if (up > -0.4) {
    const a = ease(t, E("hpill").hit - 0.4, 0.35), on = ease(t, E("hpill").hit, 0.09);
    g.save(); g.globalAlpha *= a; g.translate(CX, 1222 + (1 - a) * 16);
    glass(0, 0, 300, 76, 38, { tint: 0.14 });
    glass(-88, 0, 76, 40, 20, { tint: 0.2, fill: 0.8 * on });
    dot(-88 + lerp(-18, 18, on), 0, 14, 1, 0);
    if (on > 0) { g.save(); g.globalAlpha *= on; g.fillStyle = "#4a2416"; g.beginPath(); g.arc(-88 + lerp(-18, 18, on), 0, 14, 0, 7); g.fill(); g.restore(); }
    text(on > 0.5 ? "Sound on" : "Sound off", 30, 1, 28, { weight: 500, shadow: false });
    g.restore();
  }
};

// ---------------------------------------------------------------- 01 camera: viewfinder, shutter, flash, instant print
const VF = { x: CX, y: 920, w: 820, h: 580 };
function vfParams(t) {
  const z = E("zoom"), zk = eIO((t - z.start - 0.15) / (z.hit - z.start + 0.05));
  return { z: lerp(1.0, 1.6, zk), dx: (t - 5.0) * 14, zk };
}
function shotAlpha(t, k) { const u = U(k, t); if (u < 0 || u > 0.26) return 0; return u < 0.05 ? 1 : 1 - eOut((u - 0.05) / 0.21); }
SC.camera = (t, sc) => {
  chapter("01", "Camera", t, sc.t0);
  reveal([{ s: "Freeze" }, { s: "the" }, { s: "moment.", italic: true }], CX, 520, 104, sc.t0 + 0.3, t, { glow: 0.1 });
  const kin = ease(t, 4.95, 0.6), kout = ease(t, 9.25, 0.4), ka = kin * (1 - kout);
  const p = vfParams(t);
  if (ka > 0.003) {
    g.save(); g.globalAlpha *= ka;
    const s = lerp(0.94, 1, kin) * lerp(1, 0.96, kout);
    g.translate(VF.x, VF.y); g.scale(s, s); g.translate(-VF.x, -VF.y);
    // through the lens: the dunes, sharper and brighter than the world outside
    const bump = 1 + 0.012 * (shotAlpha(t, "shot1") + shotAlpha(t, "shot2"));
    view(VF.x, VF.y, VF.w, VF.h, 28, { z: p.z * bump, dx: p.dx, dim: 0.18 });
    // shutter curtain: a black blink, then the frame comes back
    const blink = Math.max(shotAlpha(t, "shot1"), shotAlpha(t, "shot2"));
    if (blink > 0) { g.save(); g.globalAlpha *= blink; g.fillStyle = "#050302"; g.beginPath(); g.roundRect(VF.x - VF.w / 2, VF.y - VF.h / 2, VF.w, VF.h, 28); g.fill(); g.restore(); }
    g.save(); g.beginPath(); g.roundRect(VF.x - VF.w / 2, VF.y - VF.h / 2, VF.w, VF.h, 28); g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 1.5; g.stroke(); g.restore();
    // rule of thirds, corner marks, the AF point that locks before the first shot
    for (let i = 1; i < 3; i++) { line(VF.x - VF.w / 2 + VF.w * i / 3, VF.y - VF.h / 2 + 20, VF.x - VF.w / 2 + VF.w * i / 3, VF.y + VF.h / 2 - 20, 1, 0.16); line(VF.x - VF.w / 2 + 20, VF.y - VF.h / 2 + VF.h * i / 3, VF.x + VF.w / 2 - 20, VF.y - VF.h / 2 + VF.h * i / 3, 1, 0.16); }
    brackets(VF.x, VF.y, VF.w - 60, VF.h - 60, 44, 2.5, 0.9);
    const lock = ease(t, 6.3, 0.18), af = lerp(120, 76, lock);
    brackets(VF.x, VF.y, af, af, 16, 2, 0.6 + 0.4 * lock);
    dot(VF.x, VF.y, 4, lock, 10 * lock);
    // focal length in the corner, rolling with the zoom
    text(`${Math.round(lerp(35, 85, p.zk))} mm`, VF.x - VF.w / 2 + 52, VF.y - VF.h / 2 + 54, 26, { align: "left", weight: 600, spacing: 1 });
    // the flash: a bolt that charges, then pops
    const fl = E("flash"), ch = clamp((t - fl.start) / (fl.hit - fl.start)), fx = VF.x + VF.w / 2 - 70, fy = VF.y - VF.h / 2 + 58;
    const popped = t >= fl.hit, ready = ease(t, 7.85, 0.3);
    g.save(); g.globalAlpha *= ready;
    glass(fx, fy, 64, 64, 32, { tint: 0.18, fill: popped ? 0.5 * Math.exp(-(t - fl.hit) / 0.3) : 0 });
    if (t > fl.start && !popped) { g.save(); g.strokeStyle = WHITE; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.arc(fx, fy, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * eIO(ch)); g.stroke(); g.restore(); }
    g.save(); g.fillStyle = WHITE; g.translate(fx, fy); g.beginPath(); g.moveTo(4, -17); g.lineTo(-9, 3); g.lineTo(0, 3); g.lineTo(-4, 17); g.lineTo(9, -3); g.lineTo(0, -3); g.closePath(); g.fill(); g.restore();
    g.restore();
    g.restore();
    // exposure readout under the frame
    const shots = 24 - (t >= E("shot1").hit ? 1 : 0) - (t >= E("shot2").hit ? 1 : 0);
    const ry = VF.y + VF.h / 2 + 46, items = ["1/250", "f/2.8", "ISO 100", `${shots} left`];
    items.forEach((s, i) => text(s, VF.x - VF.w / 2 + 30 + i * (VF.w - 60) / 3, ry, 26, { align: i === 0 ? "left" : i === 3 ? "right" : "center", weight: i === 3 ? 600 : 500, alpha: ka * (i === 3 ? 0.95 : 0.7), spacing: 1 }));
    // each shot flies down into the film strip
    [["shot1", -82], ["shot2", 82]].forEach(([k, dxs]) => {
      const u = U(k, t); if (u < 0.08) return;
      const q = eIO((u - 0.06) / 0.42), sc2 = lerp(1, 0.17, q), x = lerp(VF.x, VF.x + dxs, q), y = lerp(VF.y, VF.y + VF.h / 2 + 128, q);
      const fp = vfParams(E(k).hit);
      g.save(); g.globalAlpha *= ka * clamp((u - 0.08) / 0.12 + 0.2); g.translate(x, y); g.scale(sc2, sc2); g.translate(-VF.x, -VF.y);
      g.save(); g.shadowColor = "rgba(0,0,0,0.4)"; g.shadowBlur = 30; g.fillStyle = "rgba(255,248,238,0.95)"; g.beginPath(); g.roundRect(VF.x - VF.w / 2 - 34, VF.y - VF.h / 2 - 34, VF.w + 68, VF.h + 68, 40); g.fill(); g.restore();
      view(VF.x, VF.y, VF.w, VF.h, 20, { z: fp.z, dx: fp.dx, dim: 0.12 });
      g.restore();
    });
  }
  // the flash lights the whole frame
  const ufl = U("flash", t);
  if (ufl >= 0) overlay("#fff6ea", 0.85 * Math.exp(-ufl / 0.16));
  // instant camera: the slot, the print sliding out, the picture developing
  const ins = E("instant"), ui = t - ins.start;
  if (ui > -0.5) {
    const sa = ease(t, ins.start - 0.28, 0.32) * (1 - ease(t, 11.55, 0.4)), slotY = 676;
    const ej = eIO((t - 10.12) / 1.05), py = lerp(slotY - 300, 1000, ej) + 6 * Math.exp(-Math.max(0, t - 11.17) / 0.12) * Math.sin(Math.max(0, t - 11.17) * 40);
    const PW = 470, PH = 560;
    // print: clipped so it only shows below the slot
    if (t > 10.1) {
      g.save(); g.beginPath(); g.rect(0, slotY + 2, W, H); g.clip();
      const rot = -0.035 * ease(t, 11.2, 0.6);
      g.translate(CX, py); g.rotate(rot);
      g.save(); g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 50; g.shadowOffsetY = 20; g.fillStyle = "#f3ece2"; g.beginPath(); g.roundRect(-PW / 2, -PH / 2, PW, PH, 10); g.fill(); g.restore();
      const dv = eIO((t - 10.3) / 1.1), iw = PW - 50, ix = -iw / 2, iy = -PH / 2 + 25;
      g.save(); g.beginPath(); g.rect(ix, iy, iw, iw); g.clip();
      g.filter = `brightness(${lerp(0.18, 1.02, dv).toFixed(3)}) saturate(${lerp(0.05, 1.1, dv).toFixed(3)}) contrast(${lerp(0.6, 1.05, dv).toFixed(3)})`;
      g.drawImage(IMG.bg9, 110, 260, 760, 760, ix, iy, iw, iw);
      g.filter = "none";
      g.fillStyle = `rgba(40,60,70,${0.5 * (1 - dv)})`; g.fillRect(ix, iy, iw, iw);
      g.restore();
      text("golden hour", 0, PH / 2 - 52, 40, { font: SERIF, italic: true, color: "#4a3428", shadow: false, alpha: 0.85 * ease(t, 10.9, 0.5) });
      g.restore();
    }
    // the slot the print comes out of
    if (sa > 0.003) {
      g.save(); g.globalAlpha *= sa;
      glass(CX, slotY - 4, 620, 60, 30, { tint: 0.18 });
      g.save(); g.fillStyle = "rgba(10,5,3,0.85)"; g.beginPath(); g.roundRect(CX - 250, slotY - 10, 500, 12, 6); g.fill(); g.restore();
      const glint = Math.exp(-Math.max(0, t - ins.hit) / 0.25) * (t >= ins.hit ? 1 : 0);
      dot(CX + 282, slotY - 4, 6, 0.4 + 0.6 * glint, 18 * glint);
      g.restore();
    }
  }
};

// ---------------------------------------------------------------- 02 paper: a notebook, a pen, a crumpled page
const NB = { x: CX, y: 1000, w: 720, h: 680 };
function pen(x, y, ang, press, tip, a) {
  if (a <= 0.003) return;
  g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(ang);
  g.shadowColor = "rgba(0,0,0,0.35)"; g.shadowBlur = 30; g.shadowOffsetX = 14; g.shadowOffsetY = 18;
  // ink tip, then the cone, the body, the clip and the plunger (pointing up the -y axis)
  g.fillStyle = "rgba(255,255,255,0.9)"; g.beginPath(); g.roundRect(-2.5, -6 - 6 * tip, 5, 12, 2.5); g.fill();
  const bd = g.createLinearGradient(-16, 0, 16, 0); bd.addColorStop(0, "#efe7dc"); bd.addColorStop(0.45, "#ffffff"); bd.addColorStop(1, "#cfc4b6");
  g.fillStyle = bd; g.beginPath(); g.moveTo(-4, -6); g.lineTo(4, -6); g.lineTo(15, -52); g.lineTo(-15, -52); g.closePath(); g.fill();
  g.shadowColor = "transparent";
  g.beginPath(); g.roundRect(-15, -290, 30, 246, 12); g.fill();
  for (let i = 0; i < 6; i++) line(-14, -66 - i * 9, 14, -66 - i * 9, 1.2, 0.25);
  g.fillStyle = "#d9cfc2"; g.beginPath(); g.roundRect(13, -280, 9, 104, 4); g.fill();
  g.fillStyle = "#f6f1ea"; g.beginPath(); g.roundRect(-9, -290 - 30 + 10 * press, 18, 34, 6); g.fill();
  g.restore();
}
function nbPage(x0, y0, w, h, kind, a) {
  // ruled lines and a margin; page 12 has notes, page 13 a sketch, page 14 is blank
  for (let i = 0; i < 8; i++) line(x0 + 40, y0 + 150 + i * 64, x0 + w - 40, y0 + 150 + i * 64, 1, 0.26 * a);
  line(x0 + 110, y0 + 70, x0 + 110, y0 + h - 30, 1, 0.3 * a);
  if (kind === 0) for (let i = 0; i < 5; i++) { const lw = [420, 360, 450, 300, 380][i]; g.save(); g.globalAlpha *= 0.32 * a; g.fillStyle = WHITE; g.beginPath(); g.roundRect(x0 + 140, y0 + 150 + i * 64 - 20, lw, 10, 5); g.fill(); g.restore(); }
  if (kind === 1) { g.save(); g.globalAlpha *= 0.55 * a; g.strokeStyle = WHITE; g.lineWidth = 2.5; g.lineCap = "round"; g.beginPath(); for (let i = 0; i <= 40; i++) { const xx = x0 + 150 + i * 11, yy = y0 + 380 - 50 * Math.sin(i / 40 * Math.PI * 1.3) + 10 * Math.sin(i * 0.5); i ? g.lineTo(xx, yy) : g.moveTo(xx, yy); } g.stroke(); g.beginPath(); g.arc(x0 + 480, y0 + 250, 34, 0, 7); g.stroke(); g.restore(); }
  text(["p. 12", "p. 13", "p. 14"][kind], x0 + w - 44, y0 + h - 40, 22, { align: "right", alpha: 0.5 * a, shadow: false });
}
SC.paper = (t, sc) => {
  chapter("02", "Paper", t, sc.t0);
  reveal([{ s: "Every" }, { s: "page" }, { s: "speaks.", italic: true }], CX, 520, 104, sc.t0 + 0.3, t, { glow: 0.1 });
  const kin = ease(t, 12.45, 0.6), cr = E("crumple"), c = eIO((t - cr.start - 0.05) / 1.0);
  const x0 = NB.x - NB.w / 2, y0 = NB.y - NB.h / 2;
  if (kin <= 0.003) return;
  g.save(); g.globalAlpha *= kin; g.translate(0, (1 - kin) * 60);
  if (c <= 0) {
    // the page under the pages
    const f1 = U("flip1", t), f2 = U("flip2", t);
    const base = f2 >= 0.2 ? 2 : f1 >= 0.2 ? 1 : 0;
    glass(NB.x, NB.y, NB.w, NB.h, 22, { tint: 0.13 });
    // the page beneath the turning one shows through as soon as the turn starts
    const under = f2 >= 0 ? 2 : f1 >= 0 ? 1 : 0;
    nbPage(x0, y0, NB.w, NB.h, under, 1);
    // turning page: lifts from the top binding toward us and away
    [["flip1", 0], ["flip2", 1]].forEach(([k, kind]) => {
      const u = U(k, t); if (u < 0 || u > 0.5) return;
      const th = eIO(u / 0.45) * Math.PI * 0.72, cs = Math.cos(th), a = clamp(1 - (th - Math.PI * 0.42) / (Math.PI * 0.3));
      g.save(); g.globalAlpha *= a; g.translate(0, y0 + 30); g.scale(1, Math.max(0.02, Math.abs(cs))); g.translate(0, -(y0 + 30));
      glass(NB.x, NB.y + 15, NB.w - 10, NB.h - 30, 18, { tint: 0.16 + 0.2 * (1 - cs), fill: 0.05 + 0.12 * (1 - Math.abs(cs)) });
      if (cs > 0) nbPage(x0, y0, NB.w, NB.h, kind, 1);
      g.restore();
    });
    void base;
    // spiral binding
    for (let i = 0; i < 11; i++) { const x = x0 + 70 + i * (NB.w - 140) / 10; g.save(); g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y0 + 4, 9, 22, 0, 0, 7); g.stroke(); g.restore(); dot(x, y0 + 24, 4, 0.5); }
    // handwriting, revealed under the pen
    const wx = x0 + 150, wy = y0 + 150 + 2 * 64 - 14, word = "you can hear it.", ww = width(word, 88, SERIF, 400, true);
    const wr = eIO((t - 15.0) / 1.75);
    if (wr > 0) {
      g.save(); g.beginPath(); g.rect(wx - 20, wy - 100, 20 + ww * wr, 150); g.clip();
      text(word, wx, wy - 28, 88, { font: SERIF, italic: true, align: "left", shadow: false });
      g.restore();
    }
    const ul = eIO((t - 16.8) / 0.18);
    if (ul > 0) line(wx, wy + 32, wx + (ww * 0.62) * ul, wy + 28, 2.5, 0.85);
    // the pen: slides in, clicks, writes, clicks, leaves
    const enter = ease(t, 14.15, 0.5), leave = ease(t, 17.15, 0.5);
    const press = Math.max(Math.exp(-Math.max(0, U("pen1", t)) / 0.06) * (U("pen1", t) >= 0 ? 1 : 0), Math.exp(-Math.max(0, U("pen2", t)) / 0.06) * (U("pen2", t) >= 0 ? 1 : 0));
    const tip = U("pen2", t) >= 0.03 ? 0 : (U("pen1", t) >= 0.03 ? 1 : 0);
    let px = wx + 30, py = wy + 22;
    if (t > 15.0 && t < 16.8) { const wtx = wx + ww * wr; px = wtx; py = wy + 8 - 16 * Math.abs(Math.sin(t * 26)); }
    else if (t >= 16.8 && t < 17.0) { px = wx + (ww * 0.62) * ul; py = wy + 30; }
    else if (t >= 17.0) { px = wx + ww * 0.62; py = wy + 30; }
    const lift = 1 - ease(t, 14.95, 0.15) + ease(t, 16.65, 0.12) * (1 - ease(t, 16.78, 0.06)) + ease(t, 17.0, 0.2);
    pen(px + (1 - enter) * 420 + leave * 520, py - 26 * clamp(lift) - (1 - enter) * 120 - leave * 160, 0.52, press, tip, enter * (1 - leave));
  } else {
    // crumple: the page folds in on itself into a ball, then gets tossed
    const tos = E("toss"), ut = t - (tos.hit - 0.26), fp = clamp(ut / 0.5), fly = eIn(fp);
    const bx = lerp(NB.x, 1240, fly), by = NB.y - 230 * Math.sin(Math.PI * 0.85 * fp) * (ut > 0 ? 1 : 0) + 40 * fly;
    const settle = 1 + 0.05 * Math.exp(-Math.max(0, t - cr.start - 1.05) / 0.12) * Math.sin(Math.max(0, t - cr.start - 1.05) * 30);
    const sc2 = lerp(1, 0.6, fly) * settle;
    g.save(); g.translate(bx, by); g.rotate(c * 0.7 + fly * 5); g.scale(sc2, sc2);
    const N = 72, pts = [], R = 96;
    for (let i = 0; i < N; i++) {
      const q = i / N, per = 2 * (NB.w + NB.h), d = q * per;
      let px, py;
      if (d < NB.w) { px = -NB.w / 2 + d; py = -NB.h / 2; } else if (d < NB.w + NB.h) { px = NB.w / 2; py = -NB.h / 2 + d - NB.w; }
      else if (d < 2 * NB.w + NB.h) { px = NB.w / 2 - (d - NB.w - NB.h); py = NB.h / 2; } else { px = -NB.w / 2; py = NB.h / 2 - (d - 2 * NB.w - NB.h); }
      const an = Math.atan2(py, px);
      // a lumpy ball, faceted at its edge; mid-crumple the edge buckles in long folds
      const rr = R * (1 + 0.1 * Math.sin(an * 5 + 1) + 0.06 * Math.sin(an * 9 + 2) + 0.05 * (hash(i, 4) - 0.5));
      const fold = Math.sin(Math.PI * c) * 34 * (0.6 * Math.sin(an * 4 + c * 3) + 0.4 * Math.sin(an * 11 + 1));
      const k = eIO(c);
      pts.push([lerp(px, Math.cos(an) * rr, k) + fold * Math.cos(an) * 0.5, lerp(py, Math.sin(an) * rr, k) + fold * Math.sin(an) * 0.5]);
    }
    g.save(); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath();
    g.shadowColor = "rgba(0,0,0,0.4)"; g.shadowBlur = 40; g.shadowOffsetY = 20;
    const sh = g.createRadialGradient(-R * 0.4, -R * 0.5, 10, 0, 0, lerp(520, R * 1.3, c));
    sh.addColorStop(0, `rgba(255,250,242,${lerp(0.2, 0.97, c)})`); sh.addColorStop(1, `rgba(214,190,166,${lerp(0.14, 0.95, c)})`);
    g.fillStyle = sh; g.fill(); g.shadowColor = "transparent";
    g.strokeStyle = `rgba(255,255,255,${lerp(0.7, 0.4, c)})`; g.lineWidth = 1.5; g.stroke();
    g.clip();
    // fold creases: facets across the ball
    for (let i = 0; i < 14; i++) {
      const a0 = hash(i, 1) * 7, a1 = a0 + 1.4 + hash(i, 2) * 2.2, m = 0.2 + 0.4 * hash(i, 3);
      const sc3 = lerp(3.6, 1, c);
      g.strokeStyle = `rgba(130,92,70,${0.4 * c})`; g.lineWidth = 1.6; g.beginPath();
      g.moveTo(Math.cos(a0) * R * 1.1 * sc3, Math.sin(a0) * R * 1.1 * sc3); g.lineTo(Math.cos(a0 + 0.8) * R * m * sc3, Math.sin(a0 + 0.8) * R * m * sc3); g.lineTo(Math.cos(a1) * R * 1.1 * sc3, Math.sin(a1) * R * 1.1 * sc3); g.stroke();
    }
    g.restore();
    // the writing crushes with the page
    g.save(); g.globalAlpha *= 1 - clamp(c * 2.2); g.scale(1 - 0.8 * c, 1 - 0.8 * c);
    text("you can hear it.", -NB.w / 2 + 150, -NB.h / 2 + 236, 88, { font: SERIF, italic: true, align: "left", shadow: false });
    g.restore();
    g.restore();
    // the binding is left behind for a moment
    for (let i = 0; i < 11; i++) { const x = x0 + 70 + i * (NB.w - 140) / 10, a = 1 - clamp(c * 3); if (a <= 0) break; g.save(); g.globalAlpha *= a; g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y0 + 4, 9, 22, 0, 0, 7); g.stroke(); g.restore(); }
    // crinkle glints on each crunch
    E("crumple").onsets.forEach((o, i) => { const u = t - o; if (u < 0 || u > 0.3 || fly > 0) return; const an = hash(i, 9) * 7, r = lerp(300, 110, c) * (0.6 + 0.4 * hash(i, 8)); star4(bx + Math.cos(an) * r, by + Math.sin(an) * r * 0.8, 10 * (1 - u / 0.3), 0.8 * (1 - u / 0.3)); });
  }
  g.restore();
};

// ---------------------------------------------------------------- 03 room: switch, clock, phone, record
const SWP = { x: 300, y: 790 }, CLK = { x: 760, y: 790, r: 140 }, PHN = { x: 300, y: 1185 }, REC = { x: 735, y: 1185, r: 182 };
function focusA(t, key, next) { const on = ease(t, E(key).start - 0.35, 0.4); if (!next) return on; return on * lerp(1, 0.55, ease(t, E(next).start - 0.4, 0.4)); }
SC.room = (t, sc) => {
  chapter("03", "Room", t, sc.t0);
  reveal([{ s: "Feel" }, { s: "the" }, { s: "room.", italic: true }], CX, 500, 100, sc.t0 + 0.3, t, { glow: 0.1 });
  const s1 = E("sw1"), s2 = E("sw2");
  const off = ease(t, s1.hit, 0.08) * (1 - ease(t, s2.hit, 0.08));
  // clock: a stepped second hand on every tick
  const ck = E("clock"), ca = ease(t, ck.start - 0.5, 0.45) * lerp(1, 0.6, ease(t, E("phone").start - 0.4, 0.4));
  if (ca > 0.003) {
    g.save(); g.globalAlpha *= ca;
    glass(CLK.x, CLK.y, CLK.r * 2, CLK.r * 2, CLK.r, { tint: 0.13 });
    for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = CLK.r - 18, r1 = CLK.r - (i % 5 ? 26 : 38); line(CLK.x + Math.cos(a) * r0, CLK.y + Math.sin(a) * r0, CLK.x + Math.cos(a) * r1, CLK.y + Math.sin(a) * r1, i % 5 ? 1.2 : 2.5, i % 5 ? 0.35 : 0.9); }
    const ticks = [0, 1, 2, 3].map((i) => ck.start + 0.02 + i * 0.5), n = ticks.filter((o) => o <= t).length;
    const last = ticks[n - 1] ?? -9, step = n ? n - 1 + back((t - last) / 0.09, 2.5) : 0;
    const sweep = t > ck.start + ck.len ? (t - ck.start - ck.len) * 2 : 0;
    const sa = -Math.PI / 2 + (38 + step + sweep) * Math.PI / 30;
    const ma = -Math.PI / 2 + 42.2 / 60 * Math.PI * 2, ha = -Math.PI / 2 + (6 + 42 / 60) / 12 * Math.PI * 2;
    line(CLK.x, CLK.y, CLK.x + Math.cos(ha) * 62, CLK.y + Math.sin(ha) * 62, 6, 0.95);
    line(CLK.x, CLK.y, CLK.x + Math.cos(ma) * 96, CLK.y + Math.sin(ma) * 96, 4, 0.95);
    line(CLK.x - Math.cos(sa) * 22, CLK.y - Math.sin(sa) * 22, CLK.x + Math.cos(sa) * 108, CLK.y + Math.sin(sa) * 108, 1.8, 1);
    dot(CLK.x, CLK.y, 7, 1);
    g.restore();
  }
  // phone on the table: buzzes twice, the screen wakes
  const ph = E("phone"), pa = ease(t, ph.start - 0.6, 0.45) * lerp(1, 0.6, ease(t, E("vinyl").start - 0.4, 0.4));
  if (pa > 0.003) {
    const on = ph.onsets, buzz = (t > 24.06 && t < 24.47) || (t > 24.67 && t < 25.08);
    const jx = buzz ? Math.sin(t * 190) * 4 : 0, wake = ease(t, ph.start, 0.2);
    g.save(); g.globalAlpha *= pa; g.translate(PHN.x + jx, PHN.y); g.rotate(-0.06);
    glass(0, 0, 184, 340, 34, { tint: 0.12 + 0.14 * wake, fill: 0.04 * wake });
    g.save(); g.fillStyle = "rgba(0,0,0,0.35)"; g.beginPath(); g.roundRect(-32, -150, 64, 16, 8); g.fill(); g.restore();
    text("6:42", 0, -54, 72, { font: SERIF, alpha: 0.35 + 0.65 * wake, shadow: false });
    text("Tuesday", 0, 0, 22, { weight: 500, alpha: 0.4 + 0.4 * wake, shadow: false });
    g.save(); g.globalAlpha *= ease(t, ph.start + 0.1, 0.3); glass(0, 82, 150, 64, 18, { tint: 0.2 }); text("2 messages", 0, 83, 21, { weight: 600, shadow: false }); g.restore();
    g.restore();
    if (buzz) for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { g.save(); g.globalAlpha *= pa * (0.7 - i * 0.25); g.strokeStyle = WHITE; g.lineWidth = 2.5; g.lineCap = "round"; g.beginPath(); g.arc(PHN.x, PHN.y, 120 + i * 22, sx > 0 ? -0.35 : Math.PI - 0.35, sx > 0 ? 0.35 : Math.PI + 0.35); g.stroke(); g.restore(); }
    void on;
  }
  // record: spins up, the arm drops, crackle sparks on the grooves
  const vn = E("vinyl"), va = ease(t, vn.start - 0.6, 0.5);
  if (va > 0.003) {
    const tt = Math.max(0, t - (vn.start - 0.6)), spin = 2.2 * (tt - 0.35 * (1 - Math.exp(-tt / 0.35)));
    g.save(); g.globalAlpha *= va;
    g.save(); g.shadowColor = "rgba(0,0,0,0.45)"; g.shadowBlur = 50; g.shadowOffsetY = 20; g.fillStyle = "rgba(18,10,8,0.82)"; g.beginPath(); g.arc(REC.x, REC.y, REC.r, 0, 7); g.fill(); g.restore();
    for (let i = 0; i < 14; i++) ring(REC.x, REC.y, REC.r - 12 - i * 7.5, 1, 0.09 + 0.05 * (i % 3 === 0));
    // sheen that stays put while the disc turns
    g.save(); g.beginPath(); g.arc(REC.x, REC.y, REC.r, 0, 7); g.clip(); g.globalCompositeOperation = "screen";
    const sg = g.createLinearGradient(REC.x - REC.r, REC.y - REC.r, REC.x + REC.r, REC.y + REC.r);
    sg.addColorStop(0.2, "rgba(255,220,180,0)"); sg.addColorStop(0.36, "rgba(255,220,180,0.16)"); sg.addColorStop(0.5, "rgba(255,220,180,0)");
    sg.addColorStop(0.64, "rgba(255,220,180,0.1)"); sg.addColorStop(0.8, "rgba(255,220,180,0)");
    g.fillStyle = sg; g.fillRect(REC.x - REC.r, REC.y - REC.r, REC.r * 2, REC.r * 2); g.restore();
    g.save(); g.translate(REC.x, REC.y); g.rotate(spin);
    glass(0, 0, 112, 112, 56, { tint: 0.28 });
    text("FOLEY", 0, -14, 20, { weight: 700, spacing: 3, shadow: false }); text("side a", 0, 16, 22, { font: SERIF, italic: true, alpha: 0.8, shadow: false });
    dot(0, 0, 4, 0.8);
    g.restore();
    // crackle: sparks on the grooves
    vn.onsets.forEach((o, i) => { const u = t - o; if (u < 0 || u > 0.22 || o > vn.start + vn.len) return; const an = hash(i, 3) * 7, r = 80 + hash(i, 5) * (REC.r - 95); dot(REC.x + Math.cos(an) * r, REC.y + Math.sin(an) * r, 2.2, 1 - u / 0.22, 8); });
    // tonearm: swings over and drops onto the outer groove
    const ax = REC.x + REC.r + 20, ay = REC.y - REC.r - 10, arm = eIO((t - (vn.start - 0.55)) / 0.5), drop = ease(t, vn.start - 0.06, 0.06);
    const ang = lerp(1.45, 2.16, arm), L = 150, nx = ax + Math.cos(ang) * L, ny = ay + Math.sin(ang) * L;
    line(ax, ay, ax - Math.cos(ang) * 34, ay - Math.sin(ang) * 34, 5, 0.9); dot(ax - Math.cos(ang) * 38, ay - Math.sin(ang) * 38, 10, 0.9);
    dot(ax, ay, 13, 0.95); ring(ax, ay, 22, 2, 0.6);
    line(ax, ay, nx, ny, 5, 0.95);
    g.save(); g.translate(nx, ny); g.rotate(ang + 0.5); g.fillStyle = WHITE; g.beginPath(); g.roundRect(-10, -8 + (1 - drop) * -6, 30, 16, 4); g.fill(); g.restore();
    g.restore();
  }
  // the light goes off and the room sinks; the switch stays lit
  overlay("#000", 0.55 * off);
  const swA = ease(t, sc.t0 + 0.4, 0.5) * lerp(1, 0.6, ease(t, ck.start - 0.4, 0.4));
  if (swA > 0.003) {
    g.save(); g.globalAlpha *= swA;
    glass(SWP.x, SWP.y, 170, 250, 26, { tint: 0.15 });
    const fl = 1 - off;   // 1 = up (on)
    glass(SWP.x, SWP.y, 74, 140, 16, { tint: 0.2, fill: 0.08 + 0.25 * fl });
    g.save(); g.fillStyle = `rgba(255,255,255,${0.45 + 0.45 * fl})`; g.beginPath(); g.roundRect(SWP.x - 28, SWP.y + lerp(10, -62, fl), 56, 52, 12); g.fill(); g.restore();
    dot(SWP.x, SWP.y + 100, 4, 0.4 + 0.6 * off, 14 * off);
    text(t >= s1.hit && t < s2.hit ? "OFF" : "ON", SWP.x, SWP.y + 162, 22, { weight: 600, spacing: 4, alpha: 0.8 });
    g.restore();
  }
  const u2 = U("sw2", t);
  if (u2 >= 0) { const gk = Math.exp(-u2 / 0.6); g.save(); g.globalCompositeOperation = "screen"; const gr = g.createRadialGradient(SWP.x, SWP.y, 10, SWP.x, SWP.y, 1100); gr.addColorStop(0, `rgba(255,214,160,${0.3 * gk})`); gr.addColorStop(1, "rgba(255,160,80,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.restore(); }
};

// ---------------------------------------------------------------- 04 weather: drops, rain, wind, waves in a glass window
const WN = { x: CX, y: 1010, w: 820, h: 700 };
function ripple(x, y, u, scale = 1, a = 1) {
  for (let i = 0; i < 3; i++) { const p = clamp((u - i * 0.13) / 1.1); if (p <= 0 || p >= 1) continue; const rx = (14 + eOut(p) * 230) * scale; g.save(); g.globalAlpha *= a * 0.8 * (1 - p); g.strokeStyle = WHITE; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, rx, rx * 0.18, 0, 0, 7); g.stroke(); g.restore(); }
}
SC.weather = (t, sc) => {
  chapter("04", "Weather", t, sc.t0);
  const wv = E("waves"), swap = ease(t, wv.start - 0.3, 0.5);
  g.save(); g.globalAlpha *= 1 - swap; reveal([{ s: "Let" }, { s: "it" }, { s: "rain.", italic: true }], CX, 520, 104, sc.t0 + 0.3, t, { glow: 0.1 }); g.restore();
  if (swap > 0) reveal([{ s: "Then," }, { s: "breathe.", italic: true }], CX, 520, 104, wv.start - 0.15, t, { glow: 0.1 });
  const kin = ease(t, 28.45, 0.6);
  if (kin <= 0.003) return;
  const x0 = WN.x - WN.w / 2, y0 = WN.y - WN.h / 2, x1 = x0 + WN.w, y1 = y0 + WN.h;
  g.save(); g.globalAlpha *= kin; g.translate(0, (1 - kin) * 50);
  glass(WN.x, WN.y, WN.w, WN.h, 44, { tint: 0.1 });
  g.save(); g.beginPath(); g.roundRect(x0, y0, WN.w, WN.h, 44); g.clip();
  { const dg = g.createLinearGradient(0, y0, 0, y1); dg.addColorStop(0, "rgba(28,10,4,0.34)"); dg.addColorStop(1, "rgba(28,10,4,0.12)"); g.fillStyle = dg; g.fillRect(x0, y0, WN.w, WN.h); }
  const rn = E("rain"), wd = E("wind");
  const rainK = ease(t, rn.start - 0.15, 0.5) * (1 - ease(t, rn.start + rn.len - 0.2, 0.7));
  const gust = ease(t, wd.start - 0.1, 0.4) * (1 - ease(t, wd.start + wd.len - 0.5, 0.6));
  // the water: a calm line that rises into breathing waves
  const wk = ease(t, wv.start, 1.2), crash = wv.onsets[0], uc = t - crash;
  const swell = wk * (0.4 + 0.6 * ease(t, crash - 1.1, 1.1)) * (uc > 0 ? lerp(1, 0.55, ease(t, crash, 0.9)) : 1);
  const surf = lerp(1190, 1150, wk);
  for (let j = 3; j >= 0; j--) {
    const yb = surf + j * 44, amp = (4 + 52 * swell) * (1 - j * 0.2), sp = 1.3 + j * 0.3, ph = j * 1.7;
    g.save(); g.beginPath(); g.moveTo(x0, y1);
    for (let x = x0; x <= x1; x += 8) g.lineTo(x, yb - amp * (0.6 * Math.sin((x - x0) / 120 - t * sp + ph) + 0.4 * Math.sin((x - x0) / 47 + t * sp * 1.6 + ph)));
    g.lineTo(x1, y1); g.closePath();
    g.fillStyle = `rgba(255,236,214,${0.04 + 0.025 * (3 - j)})`; g.fill();
    g.strokeStyle = `rgba(255,255,255,${(0.9 - j * 0.2)})`; g.lineWidth = j ? 1.5 : 2.5; g.stroke(); g.restore();
  }
  // foam bursts along the top line at the crash
  if (uc > 0 && uc < 1.2) for (let i = 0; i < 46; i++) { const fx = x0 + 20 + hash(i, 1) * (WN.w - 40), d = eOut(uc / 1.2); dot(fx, surf - 30 - hash(i, 2) * 90 * d + 40 * d * d, 1.5 + 2 * hash(i, 3), 0.8 * (1 - uc / 1.2)); }
  // single drops
  [["drop1", -180], ["drop2", 200]].forEach(([k, dx]) => {
    const u = U(k, t), x = WN.x + dx;
    if (u > -0.42 && u < 0) { const f = eIn((u + 0.42) / 0.42); g.save(); g.fillStyle = WHITE; g.beginPath(); g.ellipse(x, lerp(y0 + 30, surf, f), 7, 10 + 10 * f, 0, 0, 7); g.fill(); g.restore(); }
    if (u >= 0) { ripple(x, surf, u, 1, 1); if (u < 0.45) for (let i = 0; i < 6; i++) { const an = -Math.PI * (0.15 + 0.7 * i / 5), v = eOut(u / 0.45); dot(x + Math.cos(an) * 46 * v, surf + Math.sin(an) * 60 * v + 80 * v * v, 3, 1 - u / 0.45); } }
  });
  // rain: fine slanted lines, tiny rings on the water; the wind tilts it
  if (rainK > 0.003 || gust > 0.003) {
    const slant = 0.12 + 0.55 * gust, n = 70;
    for (let i = 0; i < n; i++) {
      const sp = 1500 + hash(i, 2) * 600, ph = hash(i, 3), len = 46 + hash(i, 4) * 40;
      const yy = y0 - 80 + ((t * sp / 1000 + ph) % 1) * (surf - y0 + 80);
      const xx = x0 + ((hash(i, 1) * WN.w + (yy - y0) * slant + t * 60 * gust) % (WN.w + 200)) - 100;
      line(xx, yy, xx - len * slant, yy - len, 1.6, 0.75 * Math.max(rainK, gust * 0.6));
    }
    for (let i = 0; i < 22; i++) { const per = 0.5 + hash(i, 6) * 0.5, u = (t + hash(i, 7) * per) % per; const x = x0 + 40 + hash(i, 8) * (WN.w - 80) + Math.floor(t / per) * 97 % 300 - 150; ripple(clamp(x, x0 + 40, x1 - 40), surf + 6, u * 1.6, 0.18, rainK); }
    // beads of water on the glass
    for (let i = 0; i < 26; i++) { const at = rn.start + hash(i, 11) * 1.6; if (t < at) continue; const run = Math.max(0, t - at - 0.8) * 40 * hash(i, 13); dot(x0 + 30 + hash(i, 12) * (WN.w - 60) + run * slant * 0.5, y0 + 40 + hash(i, 14) * 420 + run, 3 + 3 * hash(i, 15), 0.45 * Math.max(rainK, 0.5 * (1 - wk))); }
  }
  // sand on the wind: long streaks sweeping across
  if (gust > 0.003) for (let i = 0; i < 34; i++) { const sp = 900 + hash(i, 21) * 900, xx = x0 - 200 + ((t * sp / 1000 + hash(i, 22)) % 1) * (WN.w + 400), yy = y0 + 60 + hash(i, 23) * (surf - y0 - 100); line(xx, yy, xx - 70 - 90 * hash(i, 24), yy + 6, 1.4, 0.5 * gust); dot(xx, yy, 1.8, 0.8 * gust); }
  g.restore();
  g.restore();
};

// ---------------------------------------------------------------- end card
SC.end = (t) => endCard(t, { bloom: "bloom", stats: "stats", cta: "cta", follow: "follow" });

window.SC = SC;
