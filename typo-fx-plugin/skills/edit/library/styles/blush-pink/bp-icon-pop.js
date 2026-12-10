// Emoji Pop: a soft serif caption where the key word (or each phrase's longest word) springs a
// matching emoji sticker that pops out and lands tucked on the word's corner.
VFX.style({
  id: "bp-icon-pop", name: "Emoji Pop", bg: "blush-pink", family: "emphasis",
  fonts: ["DM Serif Display"],
  desc: "A refined berry serif caption where each phrase's key word launches a matching emoji that pops out with a twirl and lands tucked on the word's corner.",
  use: "Lifestyle and beauty chat where a little emoji wink adds personality.",
  needs: [],
  render(c, S) {
    const C = BP.C, lt = S.lt, out = BP.out(S);
    const F = s => U.font(s, "DM Serif Display", 400);
    const size = BP.fitWords(c, S.words, 800, 118, F, 60);
    const L = BP.page(c, S, { max: 4, chars: 18, font: F(size), maxW: 820, lh: size * 1.15, cy: 790 });
    if (!L) return;
    const MAP = [[/love|heart|cute|crush|date/i, "💖"], [/money|price|cheap|free|cost|sale|budget/i, "💸"], [/nail|polish|manicure/i, "💅"],
      [/lip|kiss|gloss/i, "💋"], [/gift|bow|ribbon|wrap/i, "🎀"], [/glow|shine|sparkl|magic|new/i, "✨"], [/queen|king|boss|best|luxury|rich/i, "👑"],
      [/sweet|candy|cherry|treat/i, "🍒"], [/fire|hot|viral/i, "🔥"], [/flower|bloom|soft|pink|rose/i, "🌸"], [/eye|look|see|watch/i, "👀"],
      [/caption|text|word|type|font|write/i, "💬"], [/reel|video|camera|post/i, "📸"]];
    const cyc = ["✨", "💖", "🎀", "💋", "🌸", "🍒", "💅", "👑"];
    const pickFor = w => { for (const [re, e] of MAP) if (re.test(w.w)) return e; return cyc[(w.i + S.seed) % cyc.length]; };
    const pgw = L.pg.words;
    const keys = pgw.filter(w => w.emph);
    if (!keys.length) keys.push(pgw.reduce((a, b) => (b.w.replace(/\W/g, '').length > a.w.replace(/\W/g, '').length ? b : a)));
    const act = U.activeIdx(S.words, lt);
    c.font = F(size); c.textBaseline = "alphabetic";
    for (const w of L.items) {
      const a = U.outCubic(U.inv(w.t0 - 0.05, w.t0 + 0.15, lt)); if (a <= 0) continue;
      c.save(); c.globalAlpha = out * a;
      c.shadowColor = "rgba(255,244,247,0.9)"; c.shadowBlur = 16;
      c.fillStyle = keys.some(k => k.i === w.i) ? C.rasp : C.berry;
      c.fillText(w.w, w.x, w.y + (1 - a) * 18);
      c.restore();
    }
    for (const k of keys) {
      const it = L.items.find(x => x.i === k.i); if (!it) continue;
      const dt = lt - k.t0 + 0.02; if (dt <= 0) continue;
      const s = U.spring(dt, 15, 0.38);
      const fly = U.outCubic(dt / 0.45);
      const tx = it.x + it.width + 6, ty = it.y - size * 0.8;
      const x = U.lerp(it.x + it.width / 2, tx, fly), y = U.lerp(it.y - size * 0.3, ty, fly) - Math.sin(fly * Math.PI) * 120;
      const rot = (1 - fly) * 6.28 * (k.i % 2 ? 1 : -1) + Math.sin(S.t * 3 + k.i) * 0.12 + 0.2;
      c.save(); c.globalAlpha = out; c.translate(x, y); c.rotate(rot); c.scale(s, s);
      c.shadowColor = "rgba(74,16,38,0.3)"; c.shadowBlur = 14; c.shadowOffsetY = 6;
      BP.emoji(c, pickFor(k), 0, 0, size * 0.78);
      c.restore();
      // tiny burst ring
      const r = U.inv(0, 0.35, dt);
      if (r < 1) { c.save(); c.globalAlpha = out * (1 - r) * 0.8; c.strokeStyle = C.rasp; c.lineWidth = 4 * (1 - r) + 1;
        for (let j = 0; j < 8; j++) { const an = j / 8 * Math.PI * 2; c.beginPath(); c.moveTo(it.x + it.width / 2 + Math.cos(an) * (30 + r * 70), it.y - size * 0.35 + Math.sin(an) * (30 + r * 70)); c.lineTo(it.x + it.width / 2 + Math.cos(an) * (44 + r * 96), it.y - size * 0.35 + Math.sin(an) * (44 + r * 96)); c.stroke(); }
        c.restore(); }
    }
  },
});
