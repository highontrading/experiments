// ---------- "The Lottery That Was Rigged With Paint": new cast pieces, same locked look ----------
// Concatenated into web/toon.js after rick.js + rick_ext.js (shares their helpers: P, fillLine, ell, line, qc, sup, clip,
// softShade, inkRing, mulc, FC, D2R, OUTFIT, HATS, PROPS). Nothing above the CAST table may import anything.

// --- outfits ---
// 1980 TV host: loud plaid jacket, wide lapels, big collar points, fat tie
OUTFIT.hostplaid = (g, b, o) => {
  const c = o.top ?? "#a8562c"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  clip(g, [[b.x0 - 20, b.y0 - 20], [b.x1 + 20, b.y0 - 20], [b.x1 + 20, b.y1 + 20], [b.x0 - 20, b.y1 + 20]], () => {
    for (let x = -90; x <= 90; x += 26) { line(g, [[x, b.y0 - 20], [x, b.y1 + 20]], 5, mulc(c, 0.78)); line(g, [[x + 6, b.y0 - 20], [x + 6, b.y1 + 20]], 1.6, o.check ?? "#e8c36a"); }
    for (let y = b.y0 + 6; y < b.y1 + 20; y += 26) { line(g, [[b.x0 - 20, y], [b.x1 + 20, y]], 5, mulc(c, 0.78)); line(g, [[b.x0 - 20, y + 6], [b.x1 + 20, y + 6]], 1.6, o.check ?? "#e8c36a"); }
  });
  P(g, [[b.cx - 34, b.y0 - 10], [b.cx + 34, b.y0 - 10], [b.cx, b.y0 + 100]]); fillLine(g, o.shirt ?? "#f4e7b8", 3);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 4, b.y0 - 8], [b.cx + s * 40, b.y0 - 12], [b.cx + s * 22, b.y0 + 30]]); fillLine(g, o.shirt ?? "#f4e7b8", 3); }
  P(g, [[b.cx - 12, b.y0 + 4], [b.cx + 12, b.y0 + 4], [b.cx + 20, b.y0 + 80], [b.cx, b.y0 + 100], [b.cx - 20, b.y0 + 80]]); fillLine(g, o.tie ?? "#2f5fa8", 3);
  line(g, [[b.cx - 14, b.y0 + 36], [b.cx + 14, b.y0 + 30]], 3, mulc(o.tie ?? "#2f5fa8", 1.4)); line(g, [[b.cx - 16, b.y0 + 58], [b.cx + 16, b.y0 + 52]], 3, mulc(o.tie ?? "#2f5fa8", 1.4));
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 34, b.y0 - 10], [b.cx + s * 74, b.y0 + 10], [b.cx + s * 46, b.y0 + 56], [b.cx + s * 8, b.y0 + 118]]); fillLine(g, mulc(c, 0.85), 3.5); }
  P(g, [[b.cx - 56, b.y0 + 28], [b.cx - 30, b.y0 + 28], [b.cx - 32, b.y0 + 40], [b.cx - 54, b.y0 + 40]]); fillLine(g, "#f6f3ee", 2.5); // pocket square
  ell(g, b.cx, b.y0 + 140, 5, 5, "#e5c158", 2.5); ell(g, b.cx, b.y0 + 176, 5, 5, "#e5c158", 2.5);
  g.fillStyle = o.pants ?? "#5a3a26"; g.fillRect(b.x0 - 20, b.y1 - 40, b.w + 40, 70); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 3);
};
// painter's smock, splattered with white latex paint
OUTFIT.smock = (g, b, o) => {
  const c = o.top ?? "#5f8fb8"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, sup(b.cx, b.y0 + 4, 44, 18, 2, 2)); fillLine(g, mulc(c, 0.85), 3);
  P(g, [[b.cx - 40, b.y0 + 120], [b.cx + 40, b.y0 + 120], [b.cx + 40, b.y0 + 160], [b.cx - 40, b.y0 + 160]]); fillLine(g, mulc(c, 0.9), 3);
  line(g, [[b.cx, b.y0 + 120], [b.cx, b.y0 + 160]], 2.5);
  for (const [x, y, r] of [[-40, 40, 9], [22, 70, 12], [-14, 100, 7], [44, 128, 8], [-50, 170, 10], [10, 190, 6], [36, 30, 5], [-30, 140, 5]]) {
    ell(g, b.cx + x, b.y0 + y, r, r * 0.8, "#f8f6f2", 2.5); ell(g, b.cx + x + r * 1.1, b.y0 + y + r * 1.2, r * 0.35, r * 0.35, "#f8f6f2", 1.8);
  }
  line(g, [[b.cx + 22, b.y0 + 124], [b.cx + 26, b.y0 + 96]], 5, "#e0b445"); // pencil in the pocket
};
// stagehand: black tee with CREW, tool belt
OUTFIT.crew = (g, b, o) => {
  OUTFIT.tee(g, b, { ...o, top: o.top ?? "#2c2f3a", pants: o.pants ?? "#6a5440" });
  g.fillStyle = "#f2c14e"; g.font = "bold 30px Arial"; g.textAlign = "center"; g.fillText("CREW", b.cx, b.y0 + 90);
  g.fillStyle = "#8a5a32"; g.fillRect(b.x0 - 20, b.y1 - 58, b.w + 40, 18); line(g, [[b.x0 - 20, b.y1 - 58], [b.x1 + 20, b.y1 - 58]], 2.5); line(g, [[b.x0 - 20, b.y1 - 40], [b.x1 + 20, b.y1 - 40]], 2.5);
  P(g, [[b.cx + 30, b.y1 - 56], [b.cx + 52, b.y1 - 56], [b.cx + 50, b.y1 - 24], [b.cx + 32, b.y1 - 24]]); fillLine(g, "#a8743f", 2.5);
  line(g, [[b.cx + 40, b.y1 - 60], [b.cx + 44, b.y1 - 84]], 6, "#b6bec7");
};
// 70s leisure suit with a wide-open collar and a gold chain
OUTFIT.leisure = (g, b, o) => {
  const c = o.top ?? "#3f7a4f"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  P(g, [[b.cx - 30, b.y0 - 10], [b.cx + 30, b.y0 - 10], [b.cx, b.y0 + 84]]); fillLine(g, o.shirt ?? "#f3d36b", 3);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 6, b.y0 - 6], [b.cx + s * 62, b.y0 - 14], [b.cx + s * 30, b.y0 + 26]]); fillLine(g, o.shirt ?? "#f3d36b", 3); }
  line(g, qc([b.cx - 18, b.y0 + 6], [b.cx, b.y0 + 40], [b.cx + 18, b.y0 + 6]), 4, "#e5c158"); ell(g, b.cx, b.y0 + 40, 7, 7, "#e5c158", 2.5);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 30, b.y0 - 10], [b.cx + s * 66, b.y0 + 6], [b.cx + s * 42, b.y0 + 50], [b.cx + s * 8, b.y0 + 112]]); fillLine(g, mulc(c, 1.15), 3); }
  for (const s of [-1, 1]) { line(g, [[b.cx + s * 36, b.y0 + 130], [b.cx + s * 60, b.y0 + 130]], 3); }
  ell(g, b.cx, b.y0 + 132, 5, 5, LINE, 0); ell(g, b.cx, b.y0 + 166, 5, 5, LINE, 0);
};
// shop clerk: cardigan over a shirt, name tag
OUTFIT.cardigan = (g, b, o) => {
  const c = o.top ?? "#b8543a"; g.fillStyle = o.shirt ?? "#f6f0e0"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 14, b.y0 - 20], [b.cx + s * 100, b.y0 - 20], [b.cx + s * 100, b.y1 + 20], [b.cx + s * 12, b.y1 + 20]]); fillLine(g, c, 3);
    clip(g, [[b.cx + s * 14, b.y0 - 20], [b.cx + s * 100, b.y0 - 20], [b.cx + s * 100, b.y1 + 20], [b.cx + s * 12, b.y1 + 20]], () => { for (let y = b.y0; y < b.y1 + 20; y += 14) line(g, [[b.cx + s * 14, y], [b.cx + s * 100, y]], 1.6, mulc(c, 0.8)); }); }
  for (const k of [40, 80, 120, 160]) ell(g, b.cx + 18, b.y0 + k, 5, 5, "#e9d9b0", 2);
  P(g, [[b.cx - 56, b.y0 + 34], [b.cx - 24, b.y0 + 34], [b.cx - 24, b.y0 + 52], [b.cx - 56, b.y0 + 52]]); fillLine(g, "#ffffff", 2.5);
  line(g, [[b.cx - 50, b.y0 + 43], [b.cx - 30, b.y0 + 43]], 2.5, "#c0392b");
};
// bookie: rolled-up shirt sleeves, waistcoat, sleeve garters
OUTFIT.waistcoat = (g, b, o) => {
  g.fillStyle = o.shirt ?? "#eef0e8"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let x = -100; x < 100; x += 18) line(g, [[x, b.y0 - 20], [x, b.y1 + 20]], 1.4, "#b9c8d8");
  const c = o.top ?? "#4a3b5c";
  for (const s of [-1, 1]) { P(g, [[b.cx + s * 4, b.y0 + 30], [b.cx + s * 34, b.y0 - 10], [b.cx + s * 100, b.y0 - 10], [b.cx + s * 100, b.y1 + 20], [b.cx + s * 4, b.y1 + 20]]); fillLine(g, c, 3); }
  for (const k of [60, 96, 132, 168]) ell(g, b.cx, b.y0 + k, 5, 5, "#e5c158", 2.5);
  line(g, qc([b.cx + 8, b.y0 + 110], [b.cx + 40, b.y0 + 130], [b.cx + 58, b.y0 + 112]), 3, "#e5c158");
  if (o.tie) { P(g, [[b.cx - 18, b.y0 - 4], [b.cx + 18, b.y0 - 4], [b.cx + 6, b.y0 + 8], [b.cx - 6, b.y0 + 8]]); fillLine(g, o.tie, 3); }
};
// state trooper
OUTFIT.trooper = (g, b, o) => {
  OUTFIT.suit(g, b, { ...o, top: o.top ?? "#5a6a7e", shirt: "#c9d3dc", tie: "#1c2430" });
  P(g, [[b.cx + 34, b.y0 + 34], [b.cx + 56, b.y0 + 34], [b.cx + 56, b.y0 + 56], [b.cx + 45, b.y0 + 64], [b.cx + 34, b.y0 + 56]]); fillLine(g, "#e5c158", 2.5);
  g.fillStyle = "#1c2430"; g.fillRect(b.x0 - 20, b.y1 - 64, b.w + 40, 16); line(g, [[b.x0 - 20, b.y1 - 64], [b.x1 + 20, b.y1 - 64]], 2.5); ell(g, b.cx, b.y1 - 56, 9, 7, "#c9c9c9", 2.5);
};
// the devil: red three-piece suit
OUTFIT.devilsuit = (g, b, o) => { OUTFIT.suit(g, b, { ...o, top: "#b8262c", shirt: "#1d1418", tie: "#f2c14e" }); };
// prison jumpsuit with a number stencilled on the chest
OUTFIT.jumpsuit = (g, b, o) => {
  const c = o.top ?? "#ef7d2a"; g.fillStyle = c; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  line(g, qc([b.cx - 28, b.y0 - 4], [b.cx, b.y0 + 26], [b.cx + 28, b.y0 - 4]), 3); line(g, [[b.cx, b.y0 + 24], [b.cx, b.y1 + 20]], 2.5, mulc(c, 0.75));
  P(g, [[b.cx - 52, b.y0 + 64], [b.cx + 52, b.y0 + 64], [b.cx + 52, b.y0 + 112], [b.cx - 52, b.y0 + 112]]); fillLine(g, "#f6f1e6", 3);
  g.fillStyle = "#2b1f1c"; g.font = "bold 40px Arial"; g.textAlign = "center"; g.fillText(o.number ?? "80-666", b.cx, b.y0 + 102);
};
// striped popcorn-stand vendor
OUTFIT.stripes = (g, b, o) => {
  g.fillStyle = "#f6f1e6"; g.fillRect(b.x0 - 20, b.y0 - 20, b.w + 40, b.h + 40);
  for (let x = -100; x < 100; x += 30) { g.fillStyle = o.top ?? "#d8343a"; g.fillRect(x, b.y0 - 20, 15, b.h + 40); }
  line(g, qc([b.cx - 26, b.y0 - 4], [b.cx, b.y0 + 20], [b.cx + 26, b.y0 - 4]), 3);
  P(g, [[b.cx - 18, b.y0 - 4], [b.cx + 18, b.y0 - 4], [b.cx + 6, b.y0 + 8], [b.cx - 6, b.y0 + 8]]); fillLine(g, "#2b2f3d", 3);
  g.fillStyle = o.pants ?? "#2b2f3d"; g.fillRect(b.x0 - 20, b.y1 - 46, b.w + 40, 80); line(g, [[b.x0 - 20, b.y1 - 46], [b.x1 + 20, b.y1 - 46]], 3);
};

// --- hats / hair ---
// big swept white TV-host hair
HATS.pomp = (g, cx, cy, o) => { const c = o.hair ?? "#f1eee6";
  const pts = [...qc([cx - 100, cy - 6], [cx - 124, cy - 120], [cx - 30, cy - 150]), ...qc([cx - 30, cy - 150], [cx + 70, cy - 172], [cx + 116, cy - 104]), ...qc([cx + 116, cy - 104], [cx + 112, cy - 40], [cx + 99, cy - 16]),
    ...qc([cx + 99, cy - 16], [cx + 80, cy - 70], [cx + 30, cy - 76]), ...qc([cx + 30, cy - 76], [cx - 40, cy - 66], [cx - 62, cy - 84]), ...qc([cx - 62, cy - 84], [cx - 84, cy - 40], [cx - 100, cy - 6])];
  softShade(g, pts, cx, cy - 90, 110, c, mulc(c, 0.78)); inkRing(g, pts, 9, 0.3, Math.PI * 0.5, FC);
  for (const k of [0, 1, 2]) line(g, qc([cx - 70 + k * 30, cy - 104 + k * 8], [cx - 10 + k * 30, cy - 150 + k * 10], [cx + 70 + k * 10, cy - 120 + k * 16]), 3.2, mulc(c, 0.7)); };
// beret
HATS.beret = (g, cx, cy, o) => { const c = o.hatCol ?? "#2b2a33"; g.save(); g.translate(cx, cy - 20); g.rotate(-10 * D2R);
  const pts = sup(0, -76, 112, 40, 2.2, 2.2); softShade(g, pts, 0, -80, 110, c, mulc(c, 0.6)); inkRing(g, pts, 9, 0.3, Math.PI * 0.5, FC);
  line(g, [[0, -114], [6, -134]], 7, FC); g.restore(); };
// headset over short hair
HATS.headset = (g, cx, cy, o) => { HATS.hair(g, cx, cy, o);
  line(g, qc([cx - 104, cy - 6], [cx - 96, cy - 150], [cx, cy - 150]), 10, FC); line(g, qc([cx, cy - 150], [cx + 96, cy - 150], [cx + 104, cy - 6]), 10, FC);
  for (const s of [-1, 1]) ell(g, cx + s * 104, cy + 2, 18, 30, "#3a3d48", 5);
  line(g, qc([cx - 104, cy + 20], [cx - 90, cy + 70], [cx - 40, cy + 66]), 5, FC); ell(g, cx - 36, cy + 66, 9, 7, "#3a3d48", 3); };
// green eyeshade visor over hair
HATS.visor = (g, cx, cy, o) => { HATS.hair(g, cx, cy, o);
  const v = [...qc([cx - 96, cy - 50], [cx, cy - 74], [cx + 96, cy - 50]), ...qc([cx + 96, cy - 50], [cx + 30, cy - 4], [cx - 96, cy - 50])];
  softShade(g, v, cx, cy - 40, 90, "rgba(60,170,90,0.85)", "rgba(30,110,60,0.85)"); inkRing(g, v, 8, 0.3, Math.PI * 0.5, FC);
  line(g, qc([cx - 96, cy - 52], [cx, cy - 86], [cx + 96, cy - 52]), 6, FC); };
// trooper campaign hat
HATS.trooper = (g, cx, cy, o) => { const c = o.hatCol ?? "#5b4b38"; g.save(); g.translate(cx, cy - 20);
  const br = sup(0, -46, 168, 22, 2, 2); softShade(g, br, 0, -46, 160, c, mulc(c, 0.65)); inkRing(g, br, 8, 0.3, Math.PI * 0.5, FC);
  const cr = [[-72, -48], [-60, -150], [-18, -118], [0, -160], [18, -118], [60, -150], [72, -48]];
  softShade(g, cr, 0, -100, 90, c, mulc(c, 0.65)); clip(g, cr, () => { g.fillStyle = "#2a2018"; g.fillRect(-90, -76, 180, 18); }); inkRing(g, cr, 9, 0.3, Math.PI * 0.5, FC);
  ell(g, 0, -66, 10, 12, "#e5c158", 3); g.restore(); };
// devil horns + slick black hair
HATS.horns = (g, cx, cy, o) => { HATS.hair(g, cx, cy, { ...o, hair: "#1d1418" });
  for (const s of [-1, 1]) { const h = [[cx + s * 46, cy - 92], ...qc([cx + s * 50, cy - 140], [cx + s * 66, cy - 170], [cx + s * 92, cy - 178]), ...qc([cx + s * 86, cy - 150], [cx + s * 84, cy - 110], [cx + s * 80, cy - 84])];
    softShade(g, h, cx + s * 70, cy - 130, 50, "#e5413b", "#a51f24"); inkRing(g, h, 7, 0.3, Math.PI * 0.5, FC); } };
// paper popcorn-vendor cap
HATS.paper = (g, cx, cy, o) => { const c = "#f6f1e6"; const d = [[cx - 92, cy - 50], [cx - 70, cy - 120], [cx + 70, cy - 120], [cx + 92, cy - 50]];
  softShade(g, d, cx, cy - 90, 100, c, "#d9d0bc"); clip(g, d, () => { g.fillStyle = "#d8343a"; g.fillRect(cx - 100, cy - 96, 200, 18); }); inkRing(g, d, 8, 0.3, Math.PI * 0.5, FC); };

// --- props in hand ---
PROPS.mic = (g, x, y) => { line(g, [[x, y + 16], [x + 4, y - 40]], 14); line(g, [[x, y + 16], [x + 4, y - 40]], 8, "#2b2f3d"); ell(g, x + 5, y - 52, 18, 20, "#9aa4b0", 4);
  for (let i = -1; i <= 1; i++) line(g, [[x - 8, y - 52 + i * 8], [x + 18, y - 52 + i * 8]], 1.6, "#5c6470"); line(g, qc([x, y + 16], [x - 20, y + 80], [x + 10, y + 140]), 3, FC); };
PROPS.syringe = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-35 * D2R);
  P(g, [[-12, -64], [12, -64], [12, 20], [-12, 20]]); fillLine(g, "rgba(235,245,255,0.9)", 3.5); g.fillStyle = "#f8f6f2"; g.fillRect(-9, -20, 18, 38);
  for (let k = -50; k < 16; k += 12) line(g, [[-12, k], [-2, k]], 2, FC);
  line(g, [[0, -64], [0, -96]], 6, FC); line(g, [[-18, -96], [18, -96]], 7, FC); line(g, [[0, 20], [0, 64]], 3, "#8a8f98"); g.restore(); };
PROPS.ball = (g, x, y, n = "6") => { ell(g, x, y - 6, 24, 24, "#fbfaf6", 4); ell(g, x, y - 6, 13, 13, "#fff", 0); g.fillStyle = FC; g.font = "bold 22px Arial"; g.textAlign = "center"; g.fillText(n, x, y + 2); };
PROPS.ticket = (g, x, y) => { P(g, [[x - 28, y - 18], [x + 28, y - 22], [x + 30, y + 16], [x - 26, y + 20]]); fillLine(g, "#fff6d8", 3.5); line(g, [[x - 18, y - 6], [x + 16, y - 8]], 2.4, "#c0392b"); line(g, [[x - 18, y + 4], [x + 18, y + 2]], 2.4, "#8a8a9a"); };
PROPS.tickets = (g, x, y) => { for (let i = -2; i <= 2; i++) { g.save(); g.translate(x, y); g.rotate(i * 12 * D2R); P(g, [[-14, -60], [14, -60], [14, 0], [-14, 0]]); fillLine(g, i % 2 ? "#fff6d8" : "#ffe08a", 3); line(g, [[-8, -48], [8, -48]], 2.4, "#c0392b"); g.restore(); } };
PROPS.receiver = (g, x, y) => { g.save(); g.translate(x, y); g.rotate(-20 * D2R); P(g, sup(0, -6, 14, 46, 3, 3)); fillLine(g, "#2b2f3d", 3.5); ell(g, 0, -48, 18, 12, "#2b2f3d", 3.5); ell(g, 0, 38, 18, 12, "#2b2f3d", 3.5); g.restore(); };
PROPS.paintcan = (g, x, y) => { P(g, [[x - 26, y - 4], [x + 26, y - 4], [x + 24, y + 56], [x - 24, y + 56]]); fillLine(g, "#c9ccd2", 3.5); P(g, [[x - 26, y + 10], [x + 26, y + 10], [x + 25, y + 38], [x - 25, y + 38]]); fillLine(g, "#2f5fa8", 2.5);
  g.fillStyle = "#fff"; g.font = "bold 12px Arial"; g.textAlign = "center"; g.fillText("LATEX", x, y + 30); ell(g, x, y - 4, 26, 7, "#f8f6f2", 3); line(g, qc([x - 24, y], [x, y - 40], [x + 24, y]), 3); };
PROPS.bowl = (g, x, y) => { for (const [dx, dy] of [[-22, -16], [0, -24], [20, -16], [-10, -30], [12, -32], [-30, -6], [30, -6]]) ell(g, x + dx, y + dy, 11, 9, "#fff4cf", 2.5);
  P(g, [...qc([x - 44, y - 8], [x, y + 56], [x + 44, y - 8])]); fillLine(g, "#d8343a", 3.5); line(g, [[x - 46, y - 8], [x + 46, y - 8]], 4); };
PROPS.chalk = (g, x, y) => { line(g, [[x - 4, y + 6], [x + 6, y - 14]], 8, FC); line(g, [[x - 4, y + 6], [x + 6, y - 14]], 4, "#f8f6f2"); };
PROPS.money = (g, x, y) => PROPS.cash(g, x, y);
PROPS.mugboard = (g, x, y) => { P(g, [[x - 60, y - 34], [x + 60, y - 34], [x + 60, y + 30], [x - 60, y + 30]]); fillLine(g, "#2b2b30", 3.5); g.fillStyle = "#f6f1e6"; g.font = "bold 13px Arial"; g.textAlign = "center"; g.fillText("PA STATE POLICE", x, y - 12); g.fillText("80-666", x, y + 14); };

export const CAST = {
  nick: { name: "NICK PERRY · TV host", o: { outfit: "hostplaid", hat: "pomp", top: "#a8562c", tie: "#2f5fa8", pants: "#5a3a26" }, opts: { expr: "smirk", L: "hip", R: "holdUp", propR: "mic", look: 0.3 } },
  joe: { name: "JOE · ball painter", o: { outfit: "smock", hat: "beret", glasses: "round", moustache: "#3a2a22", top: "#5f8fb8" }, opts: { expr: "sly", L: "hang", R: "holdUp", propR: "syringe" } },
  fred: { name: "FRED · stagehand", o: { outfit: "crew", hat: "headset", hair: "#7a4a2a" }, opts: { expr: "nervous", L: "hold", R: "hang", propL: "ball" } },
  ed: { name: "ED · lottery official", o: { outfit: "uniform", hat: "gendarme", moustache: "#5a4632" }, opts: { expr: "bored", L: "hang", R: "cross" } },
  pete: { name: "PETE · ticket buyer", o: { outfit: "leisure", hat: "hair", hair: "#1e1714", top: "#3f7a4f", shirt: "#f3d36b", moustache: "#1e1714" }, opts: { expr: "grin", L: "holdUp", propL: "tickets", R: "hip" } },
  jack: { name: "JACK · ticket buyer", o: { outfit: "leisure", hat: "curly", hairStyle: "curly", hair: "#1e1714", top: "#8a3a52", shirt: "#bfe0f2", moustache: "#1e1714" }, opts: { expr: "beam", L: "hip", R: "holdUp", propR: "cash" } },
  clerk: { name: "DOT · store clerk", o: { outfit: "cardigan", hat: "visor", hair: "#c9c2b8", glasses: "round" }, opts: { expr: "laugh", L: "hang", R: "holdUp", propR: "ticket" } },
  bookie: { name: "SAL · bookie", o: { outfit: "waistcoat", hat: "fedora", hatCol: "#4b4a3e", band: "#b8262c", top: "#4a3b5c", tie: "#b8262c" }, opts: { expr: "stern", L: "holdUp", propL: "chalk", R: "hang", propR: "cigar" } },
  bookie2: { name: "MO · bookie", o: { outfit: "waistcoat", hat: "bald", hair: "#9a958c", top: "#2f5a4a", goatee: "#2b1f1c" }, opts: { expr: "think", L: "chin", R: "hang" } },
  trooper: { name: "TROOPER", o: { outfit: "trooper", hat: "trooper" }, opts: { expr: "stern", L: "hold", propL: "receiver", R: "point" } },
  devil: { name: "THE DEVIL", o: { outfit: "devilsuit", hat: "horns", goatee: "#1d1418" }, opts: { expr: "bored", L: "mouth", R: "hold", propR: "pitchfork" } },
  popcorn: { name: "POPCORN GUY", o: { outfit: "stripes", hat: "paper", top: "#d8343a" }, opts: { expr: "grin", L: "hold", propL: "bowl", R: "hang" } },
  convict: { name: "NICK, LATER", o: { outfit: "jumpsuit", hat: "pomp", number: "80-666" }, opts: { expr: "nervous", L: "hold", propL: "mugboard", R: "hang" } },
};
