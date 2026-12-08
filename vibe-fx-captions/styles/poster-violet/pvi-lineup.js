// Festival Lineup: the line is billed like a festival poster: the first words are the headliner
// in giant wide caps, the rest drop in as smaller tiers separated by stars, over an airbrushed
// sunset grade, with tiny dates and stage meta.
VFX.style({
  id: "pvi-lineup", name: "Festival Lineup", bg: "violet", collection: "poster", family: "layout",
  fonts: ["Climate Crisis", "Unbounded", "Space Mono"],
  desc: "A festival line-up poster builds under him: the opening words headline in giant wide capitals, the rest are billed in smaller star-separated tiers over a hazy sunset gradient with grain and tiny stage dates.",
  use: "Announcements, lists and 'coming soon' lines that should feel like an event.",
  needs: [], assets: PVI.A("grain.png"),
  render(c, S) {
    const C = PVI.C, out = PVI.out(S);
    const k0 = U.outCubic(U.inv(0, 0.5, S.lt));
    // airbrushed sunset haze from the floor up
    c.save(); c.globalAlpha = k0;
    const g = c.createLinearGradient(0, 600, 0, 1920);
    g.addColorStop(0, "rgba(255,120,60,0)"); g.addColorStop(0.35, "rgba(255,90,120,0.35)"); g.addColorStop(0.62, "rgba(255,150,60,0.55)"); g.addColorStop(1, "rgba(230,255,80,0.6)");
    c.globalCompositeOperation = "soft-light"; c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    c.globalCompositeOperation = "source-over";
    const g2 = c.createLinearGradient(0, 700, 0, 1920); g2.addColorStop(0, "rgba(20,8,60,0)"); g2.addColorStop(0.5, "rgba(20,8,60,0.55)"); g2.addColorStop(1, "rgba(20,8,60,0.75)");
    c.fillStyle = g2; c.fillRect(0, 0, 1080, 1920);
    c.restore();
    // tiers: headliner = first 1-2 words (up to 10 chars), then tiers of shrinking size
    const ws = S.words; let nh = 1;
    if (ws.length > 3 && ws[0].w.length + ws[1].w.length < 10) nh = 2;
    const head = ws.slice(0, nh), rest = ws.slice(nh);
    const HF = s => U.font(s, "Climate Crisis", 400), RF = s => U.font(s, "Unbounded", 700);
    const H = PVI.stack(c, head, { id: "lu-h", font: HF, maxW: 940, maxH: 260, maxSize: 250, lh: 1, top: 880, upper: true, maxLines: 1, capH: 0.75 });
    // rest: rows with star bullets, sizes decreasing per row
    c.font = RF(100);
    const rows = []; let cur = [], curW = 0, row = 0;
    const sizeOf = r => [100, 80, 64, 54][Math.min(3, r)];
    rest.forEach(w => {
      const wd = c.measureText(w.w.toUpperCase()).width / 100 * sizeOf(row) + sizeOf(row) * 0.9;
      if (cur.length && curW + wd > 940) { rows.push({ ws: cur, size: sizeOf(row) }); row++; cur = []; curW = 0; }
      cur.push(w); curW += c.measureText(w.w.toUpperCase()).width / 100 * sizeOf(row) + sizeOf(row) * 0.9;
    });
    if (cur.length) rows.push({ ws: cur, size: sizeOf(row) });
    let y = H.bottom + 40;
    const out2 = out;
    // headliner
    c.save(); c.textBaseline = "alphabetic";
    H.all.forEach(w => {
      const k = PVI.k(w, S.lt, 0.3); if (k <= 0) return;
      c.font = HF(w.size); c.globalAlpha = out2 * U.clamp(k * 2);
      const e = U.outBack(k);
      c.save(); c.translate(w.x + w.width / 2, w.base); c.scale(1, e); c.translate(-w.width / 2, 0);
      c.fillStyle = "#2a0d4f"; c.fillText(w.t, 6, 8);
      const gg = c.createLinearGradient(0, -w.size * 0.75, 0, 0); gg.addColorStop(0, C.acid); gg.addColorStop(1, C.tang);
      c.fillStyle = gg; c.fillText(w.t, 0, 0); c.restore();
    });
    // rows
    rows.forEach((r, ri) => {
      c.font = RF(r.size);
      const parts = r.ws.map(w => ({ w, t: w.w.toUpperCase(), wd: c.measureText(w.w.toUpperCase()).width }));
      const total = parts.reduce((n, p) => n + p.wd, 0) + (parts.length - 1) * r.size * 0.9;
      let x = 540 - total / 2; y += r.size * 1.12;
      parts.forEach((p, j) => {
        const k = PVI.k(p.w, S.lt, 0.25);
        if (k > 0) {
          c.globalAlpha = out2 * k; c.fillStyle = p.w.emph ? C.acid : (ri % 2 ? "#ffd2ec" : C.cream);
          c.fillText(p.t, x, y + (1 - U.outCubic(k)) * 20);
          if (j < parts.length - 1) { c.fillStyle = C.pink; PVI.star(c, x + p.wd + r.size * 0.45, y - r.size * 0.36, r.size * 0.22, 5, 0.45); c.fill(); }
        }
        x += p.wd + r.size * 0.9;
      });
    });
    // tiny meta
    c.globalAlpha = 0.85 * out * k0; c.fillStyle = C.cream; c.font = U.font(21, "Space Mono", 700); c.letterSpacing = "4px"; c.textAlign = "center";
    c.fillText("FRI 12  ·  SAT 13  ·  SUN 14     OPEN AIR     VIOLET STAGE", 540, 1478);
    c.fillText("LIVE  ✦  2026", 540, H.top - 26);
    c.restore();
    PVI.grain(c, S, 0.14);
  },
});
