// Bento Grid: the frame rearranges into a bento-box layout: the live shot shrinks into the big tile while smaller
// tiles (a stat, a word, a walnut swatch, a mini chart) spring in around it on a paper-white sheet, then it all
// folds back into the full frame.
FX.def("sc_bento-grid", {
  name: "Bento Grid", cat: "frame",
  desc: "The frame rearranges into a crisp bento-box layout on paper white: the live shot settles into the big tile while smaller tiles spring in around it (a big stat, an italic word, a walnut swatch with its hex, a mini bar chart), then everything folds back to full frame.",
  use: "Recaps, creator intros, product or brand summaries, 'everything you need to know' moments and portfolio-style showcases.",
  needs: [],
  params: { stat: "2.4M", statLabel: "Monthly views", word: "Calm", wordSub: "is the brand", swatch: "#6E4126", swatchName: "Walnut" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -20, 0], ["pv-pop", 0.2, -21, 0.3], ["pv-pop2", 0.26, -21, -0.3], ["pv-pop3", 0.32, -21, 0.3], ["pv-pop2", 0.38, -21, -0.2], ["pv-tick", 0.5, -23, 0.3], ["pv-reverse", 0.9, -19, 0]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,#EEF2F3,#E3E9EC);";
    const T = (x, y, wd, ht, inner, cls = "card", extra = "") => `<div class="tl ${cls}" style="position:absolute;left:${x}px;top:${y}px;width:${wd}px;height:${ht}px;border-radius:30px;overflow:hidden;${extra}">${inner}</div>`;
    w.innerHTML = `
      <div class="mt" style="position:absolute;overflow:hidden;box-shadow:0 30px 70px rgba(38,56,70,.26)"><div class="im" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>
        <div class="lb" style="position:absolute;left:24px;top:24px;display:flex;align-items:center;gap:10px;padding:9px 16px;border-radius:999px;background:rgba(247,249,250,.78);font:500 20px var(--mono);letter-spacing:.16em;color:var(--ink)"><i style="width:8px;height:8px;border-radius:50%;background:#121820;display:block"></i>LIVE</div></div>
      ${T(84, 1188, 430, 210, `<div style="padding:26px 30px"><div class="label" style="color:rgba(18,24,32,.66)">${P.statLabel}</div>
        <div class="st serif" style="font-size:104px;line-height:1;margin-top:8px;letter-spacing:-.02em;font-variant-numeric:tabular-nums">${P.stat}</div></div>`)}
      ${T(532, 1188, 428, 210, `<div style="padding:26px 30px;color:var(--ivory)"><div class="label" style="color:rgba(245,247,246,.66)">Manifesto</div>
        <div class="serif" style="font-size:96px;line-height:1;margin-top:10px"><i>${P.word}</i></div><div style="font:600 22px var(--sans);color:rgba(245,247,246,.78);margin-top:4px">${P.wordSub}</div></div>`, "card-dark")}
      ${T(84, 1416, 280, 150, `<div style="position:absolute;inset:0;background:linear-gradient(135deg,#8A5532,${P.swatch} 55%,#4A2A17)"></div>
        <div style="position:absolute;inset:0;opacity:.35;background:repeating-linear-gradient(96deg,rgba(0,0,0,.18) 0 2px,transparent 2px 9px,rgba(255,255,255,.06) 9px 10px,transparent 10px 17px)"></div>
        <div style="position:absolute;left:22px;bottom:18px;color:#F5F7F6"><div style="font:600 24px var(--sans)">${P.swatchName}</div><div style="font:500 20px var(--mono);letter-spacing:.12em;opacity:.8">${P.swatch.toUpperCase()}</div></div>`, "", "box-shadow:var(--shadow)")}
      ${T(382, 1416, 578, 150, `<div style="position:absolute;left:28px;top:22px" class="label"><span style="color:rgba(18,24,32,.66)">Last 7 days</span></div>
        <div class="bars" style="position:absolute;left:28px;right:28px;bottom:22px;height:70px;display:flex;align-items:flex-end;gap:14px">
        ${[34, 48, 40, 58, 52, 66, 92].map((v, i) => `<i data-v="${v}" style="flex:1;height:${Math.round(v * 0.7)}px;border-radius:8px 8px 4px 4px;background:${i === 6 ? "var(--copper)" : "linear-gradient(180deg,#3C4B57,#1B232C)"};display:block;transform-origin:50% 100%"></i>`).join("")}</div>`)}
    `;
    const q = (c) => w.querySelector(c);
    return { w, mt: q(".mt"), im: q(".im"), lb: q(".lb"), tiles: [...w.querySelectorAll(".tl")], bars: [...w.querySelectorAll(".bars i")] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = ioQuint(clamp(lt / 0.34)), pout = ioQuint(clamp((lt - (d - 0.3)) / 0.28));
    const p = pin * (1 - pout);
    if (p <= 0.0005 && lt > 0.1) { s.w.style.display = "none"; return; }
    s.w.style.display = "block";
    s.w.style.background = `linear-gradient(180deg,rgba(238,242,243,${p.toFixed(3)}),rgba(227,233,236,${p.toFixed(3)}))`;
    // big tile: (84, 372) 876 x 798
    const R = [lerp(0, 84, p), lerp(0, 372, p), lerp(1080, 876, p), lerp(1920, 798, p)];
    Object.assign(s.mt.style, { left: R[0].toFixed(2) + "px", top: R[1].toFixed(2) + "px", width: R[2].toFixed(2) + "px", height: R[3].toFixed(2) + "px", borderRadius: (30 * p).toFixed(1) + "px" });
    const sc = lerp(1, 0.9, p), tx = lerp(0, 438 - 560 * 0.9, p), ty = lerp(0, 399 - 900 * 0.9, p);
    s.im.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(4)})`;
    L.frameEl(s.im);
    s.mt.style.boxShadow = `0 30px 70px rgba(38,56,70,${(0.26 * p).toFixed(3)})`;
    const la = clamp((lt - 0.3) / 0.12) * (1 - clamp((lt - (d - 0.32)) / 0.08));
    s.lb.style.opacity = la.toFixed(3);
    s.tiles.forEach((t, i) => {
      const a = spring(lt - 0.18 - i * 0.06, 0.62, 18), o = clamp((lt - (d - 0.32) + i * 0.015) / 0.12);
      fx(t, clamp(a * 1.6) * (1 - o), 0, `translateY(${((1 - a) * 50 + o * 24).toFixed(1)}px) scale(${(0.9 + 0.1 * clamp(a, 0, 1.1) - o * 0.04).toFixed(4)})`);
    });
    s.bars.forEach((b, i) => { const g = oQuint(clamp((lt - 0.42 - i * 0.03) / 0.3)); b.style.transform = `scaleY(${g.toFixed(3)})`; });
  },
});
