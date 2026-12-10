// Magazine Cover: a flash pops and a fashion cover builds around him: Didone masthead behind his head, cover lines,
// cover-star name, barcode and trim, then lifts away.
FX.def("magazine-cover", {
  name: "Magazine Cover", cat: "text",
  desc: "A camera flash pops and a fashion magazine cover assembles around them: a huge Didone masthead rises behind their head, cover lines slide in, their cover-star name sets across their legs and a barcode prints in the corner.",
  use: "Glow-ups, launches, 'cover star' or fashion moments: whenever the person should feel like the main character.",
  needs: ["cut", "head"],
  // *word* = italic (star: the last word is italic when no * is given); coverLines: exactly three [kicker, line] pairs, top to bottom
  params: { masthead: "VIBE", star: "The Muse", issue: "No. 03", date: "DEC 2026", tagline: "THE DARK LUXURY ISSUE",
    coverLines: [["EXCLUSIVE", "Quiet *luxury,* decoded"], ["P. 48", "The new *uniform*"], ["12 LOOKS", "Built in *code*"]],
    spine: "SHADES · CHAINS · SILENCE — P. 112" },
  pre: 0.02, post: 0.08,
  sfx: [["camera-flash", 0.0, -14], ["pv-whoosh", 0.06, -19], ["pv-pop", 0.22, -21, -0.4], ["pv-pop2", 0.3, -21, 0.4], ["pv-thump", 0.44, -16], ["pv-tick2", 0.62, -21, -0.5], ["pv-reverse", 1.0, -21]],
  setup(L) {
    const P = this.params, esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const md = (v) => esc(v).replace(/\*([^*]+)\*/g, "<i>$1</i>");   // *word* -> italic
    const CL = [].concat(P.coverLines || []).map(c => [].concat(c));
    // masthead behind the head
    const mast = el("div", "abs", L.IB);
    mast.style.cssText = "left:0;width:1080px;top:118px;height:340px;text-align:center;white-space:nowrap;overflow:hidden;";
    const letters = [...String(P.masthead)].map(c => { const sp = el("span", "", mast); sp.textContent = c;
      sp.style.cssText = "display:inline-block;font:400 372px/1 DMSerif;letter-spacing:-.02em;color:var(--ivory);margin:0 -2px;"; return sp; });
    const OV = L.OV;
    const trim = el("div", "abs", OV);
    trim.style.cssText = "left:30px;top:30px;right:30px;bottom:30px;border:1.5px solid rgba(242,237,227,.5);";
    const top = el("div", "abs", OV);
    top.style.cssText = "left:66px;right:66px;top:74px;display:flex;justify-content:space-between;font:500 21px var(--mono);letter-spacing:.26em;color:var(--ivory);";
    top.innerHTML = `<span>${esc(P.tagline)}</span><span>${esc(String(P.issue).toUpperCase())} · ${esc(P.date)}</span>`;
    const block = (x, y, w, html, align = "left") => { const d = el("div", "abs", OV); d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;text-align:${align};`; d.innerHTML = html; return d; };
    const kick = (t, c = "var(--ivory)") => `<div style="font:700 20px var(--mono);letter-spacing:.24em;color:${c};margin-bottom:10px">${t}</div>`;
    const cv = (i, j) => (CL[i] || [])[j] ?? "";
    const cl1 = block(66, 640, 300, kick(esc(cv(0, 0)), "var(--ember)") + `<div style="font:400 66px/0.98 var(--serif);color:var(--ivory)">${md(cv(0, 1))}</div>`);
    const cl2 = block(66, 950, 270, kick(esc(cv(1, 0))) + `<div style="font:400 46px/1.02 var(--serif);color:var(--ivory)">${md(cv(1, 1))}</div>`);
    const cl3 = block(66, 1130, 260, kick(esc(cv(2, 0)), "var(--bone)") + `<div style="font:400 46px/1.02 var(--serif);color:var(--ivory)">${md(cv(2, 1))}</div>`);
    // spine text up the right edge
    const cl4 = el("div", "abs", OV);
    cl4.style.cssText = "left:944px;top:1250px;width:0;height:0;";
    cl4.innerHTML = `<div style="position:absolute;left:0;top:0;transform:rotate(-90deg);transform-origin:0 0;white-space:nowrap;font:500 20px var(--mono);letter-spacing:.3em;color:var(--muted)">${esc(P.spine)}</div>`;
    const sw = String(P.star).trim().split(/\s+/).map(esc);
    const starH = String(P.star).includes("*") ? md(P.star) : sw.length > 1 ? `${sw.slice(0, -1).join(" ")} <i>${sw[sw.length - 1]}</i>` : sw[0];
    const star = block(60, 1338, 900, `<div style="font:400 196px/0.9 var(--serif);color:var(--ivory);letter-spacing:-.03em;text-shadow:0 10px 40px rgba(0,0,0,.45);white-space:nowrap"><span>${starH}</span></div>`, "right");
    // barcode
    const bc = el("div", "abs", OV);
    bc.style.cssText = "left:66px;top:1404px;width:170px;padding:12px 12px 8px;background:var(--ivory);border-radius:3px;";
    const r = rng(77); let bars = "";
    let x = 0; while (x < 146) { const w = 1 + Math.floor(r() * 4); if (r() > 0.42) bars += `<rect x="${x}" y="0" width="${w}" height="78" fill="#0A0A0B"/>`; x += w + 1; }
    bc.innerHTML = `<svg width="146" height="78" viewBox="0 0 146 78" style="display:block">${bars}</svg><div style="font:500 15px var(--mono);letter-spacing:.08em;color:var(--ink);margin-top:5px;text-align:center;white-space:nowrap">032026 · $12</div>`;
    const flash = el("div", "abs", L.TOP);
    flash.style.cssText = "inset:0;background:#FFFDF8;";
    return { mast, letters, trim, top, cls: [cl1, cl4, cl2, cl3], star, bc, flash, fitCL: [[cl1, 66, 290, 300], [cl2, 46, 170, 270], [cl3, 46, 264, 260]] };
  },
  frame(k, L, s) {
    if (!s.fit && s.star.firstChild.firstChild.offsetWidth > 0) {
      // longer texts: shrink to fit their slots (all defaults fit: unchanged)
      s.fit = 1;
      const mw = s.letters.reduce((a, c) => a + c.offsetWidth - 4, 0);   // masthead across the frame
      if (mw > 1000) s.letters.forEach(c => { c.style.fontSize = (372 * 1000 / mw).toFixed(2) + "px"; });
      const sn = s.star.firstChild, nw = sn.firstChild.offsetWidth;          // cover-star name on one line, clear of the barcode
      if (nw > 680) sn.style.fontSize = (196 * 680 / nw).toFixed(2) + "px";
      for (const [b, fs, maxH, w] of s.fitCL) {                               // cover lines: height of their slot, no word wider than the column
        const t = b.lastChild; let f = fs;
        for (let n = 0; n < 14 && (b.offsetHeight > maxH || t.scrollWidth > w); n++) { f *= 0.92; t.style.fontSize = f.toFixed(2) + "px"; }
      }
      const sp = s.cls[1].firstChild, spw = sp.offsetWidth;                    // spine up the right edge
      if (spw > 1060) sp.style.fontSize = (20 * 1060 / spw).toFixed(2) + "px";
    }
    const lt = k.lt;
    L.hud(false);
    L.cut(true);
    const out = k.out(0.18, iCubic);
    // flash
    s.flash.style.opacity = (lt < 0 ? 0 : Math.exp(-lt * 22) * 0.9).toFixed(3);
    // editorial grade (subtle)
    const g = k.env(0.08, 0.18);
    L.video({ filter: `contrast(${(1 + 0.1 * g).toFixed(3)}) saturate(${(1 - 0.18 * g).toFixed(3)}) brightness(${(1 + 0.03 * g).toFixed(3)})` });
    // masthead letters rise out of a mask, staggered
    s.letters.forEach((c, i) => { const sp = spring(lt - 0.04 - i * 0.05, 0.72, 16);
      const y = (1 - sp) * 360 + out * (i % 2 ? -30 : 30);
      c.style.transform = `translateY(${y.toFixed(1)}px)`; c.style.opacity = (1 - out).toFixed(3); c.style.filter = out > 0 ? `blur(${(out * 10).toFixed(2)}px)` : "none"; });
    // trim + top line
    const tp = k.inn(0.3, oExpo);
    fx(s.trim, tp * (1 - out) * 0.9, 0, `scale(${(1.04 - 0.04 * tp).toFixed(4)})`);
    fx(s.top, Math.min(clamp((lt - 0.1) / 0.15), 1 - out), 0, `translateY(${((1 - oExpo(clamp((lt - 0.1) / 0.3))) * -20).toFixed(1)}px)`);
    // cover lines slide in from their side
    s.cls.forEach((d, i) => { const t0 = 0.2 + i * 0.07, p = oExpo(clamp((lt - t0) / 0.32));
      const dir = i % 2 === 0 ? -1 : 1;
      fx(d, Math.min(clamp((lt - t0) / 0.1), 1 - out), (1 - p) * 6 + out * 8, `translateX(${(dir * (1 - p) * 60).toFixed(1)}px)`); });
    // star name sets with a slow scale
    const sp = oExpo(clamp((lt - 0.4) / 0.5));
    fx(s.star, Math.min(clamp((lt - 0.4) / 0.12), 1 - out), (1 - sp) * 10 + out * 10, `translateY(${((1 - sp) * 40).toFixed(1)}px) scale(${(1.08 - 0.08 * sp).toFixed(4)})`);
    s.star.style.transformOrigin = "100% 100%";
    // barcode prints (wipe)
    const bp = ioCubic(clamp((lt - 0.6) / 0.2));
    s.bc.style.clipPath = `inset(0 ${((1 - bp) * 100).toFixed(2)}% 0 0)`;
    s.bc.style.opacity = (bp > 0 ? 1 - out : 0).toFixed(3);
  },
});
