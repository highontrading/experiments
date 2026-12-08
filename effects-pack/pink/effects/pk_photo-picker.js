// Photo Picker: a wine photo-picker sheet rises with a grid of his own frames; three are tapped and get numbered ember checks.
FX.def("pk_photo-picker", {
  name: "Photo Picker", cat: "ui",
  desc: "A frosted-wine photo picker slides up over the shot with a grid of his own frames from the clip; three are tapped in turn, shrink into place and get numbered ember checks while the Add button wakes up.",
  use: "Choosing, shortlisting and 'pick your favourite' moments, or any beat about selecting the best shots.",
  needs: [],
  params: { title: "Recents", picks: "3" },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -16], ["pv-pop", 0.36, -16, -0.3], ["pv-pop2", 0.52, -16, 0.2], ["pv-pop3", 0.68, -16, -0.1], ["pv-click", 0.86, -18], ["pv-whoosh", 1.0, -22]],
  setup(L) {
    const X = 78, Y = 784, SW = 924, COLS = 4, G = 8, TW = Math.floor((SW - 44 - G * (COLS - 1)) / COLS), TH = Math.round(TW * 1.3);
    const sheet = el("div", "abs", L.OV);
    sheet.style.cssText = `left:${X}px;top:${Y}px;width:${SW}px;height:${110 + TH * 2 + G + 130}px;border-radius:44px;overflow:hidden;
      background:linear-gradient(180deg, rgba(96,22,44,.94), rgba(70,14,32,.96));border:1px solid rgba(255,247,240,.16);
      box-shadow:0 40px 90px rgba(110,26,49,.35), 0 12px 30px rgba(110,26,49,.22), inset 0 1px 0 rgba(255,247,240,.16);color:var(--cream);`;
    sheet.innerHTML = `<div style="position:absolute;left:50%;top:14px;width:72px;height:6px;margin-left:-36px;border-radius:3px;background:rgba(255,247,240,.32)"></div>
      <div style="position:absolute;left:34px;top:40px;font:400 54px/1 var(--serif);letter-spacing:-.01em">Recents <i style="color:#E9B6C0">&amp; favourites</i></div>
      <div class="cnt" style="position:absolute;right:34px;top:54px;font:500 22px var(--mono);letter-spacing:.18em;color:rgba(255,247,240,.6)">SELECT</div>`;
    const grid = el("div", "abs", sheet); grid.style.cssText = `left:22px;top:110px;width:${SW - 44}px;`;
    const frames = [20, 70, 116, 160, 196, 236, 280, 330];
    const crop = { x: 200, y: 280, w: 680 }, sc = TW / crop.w;
    const thumbs = frames.map((f, i) => {
      const c = i % COLS, r = Math.floor(i / COLS);
      const t = el("div", "abs", grid);
      t.style.cssText = `left:${c * (TW + G)}px;top:${r * (TH + G)}px;width:${TW}px;height:${TH}px;border-radius:14px;overflow:hidden;background:#C98A95;`;
      const img = el("div", "abs", t);
      img.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;transform:translate(${-crop.x * sc}px,${-crop.y * sc}px) scale(${sc});`;
      const sel = el("div", "abs", t);
      sel.style.cssText = "inset:0;border-radius:14px;box-shadow:inset 0 0 0 5px #FFF7F0;opacity:0;";
      return { t, img, sel, f };
    });
    const picks = [1, 4, 6];
    const checks = picks.map((p, n) => { const th = thumbs[p];
      const c = el("div", "abs", grid);
      c.style.cssText = `left:${(p % COLS) * (TW + G) + TW - 62}px;top:${Math.floor(p / COLS) * (TH + G) + 14}px;width:48px;height:48px;border-radius:50%;
        background:var(--ember);border:3px solid #FFF7F0;box-shadow:0 6px 16px rgba(110,26,49,.35);display:flex;align-items:center;justify-content:center;font:800 24px var(--sans);color:#fff;`;
      c.textContent = n + 1; return c; });
    // empty rings on the other tiles
    const rings = thumbs.map((th, i) => { if (picks.includes(i)) return null;
      const c = el("div", "abs", grid);
      c.style.cssText = `left:${(i % COLS) * (TW + G) + TW - 62}px;top:${Math.floor(i / COLS) * (TH + G) + 14}px;width:48px;height:48px;border-radius:50%;border:3px solid rgba(255,247,240,.85);background:rgba(42,11,20,.18);`;
      return c; }).filter(Boolean);
    const foot = el("div", "abs", sheet);
    foot.style.cssText = `left:34px;right:34px;top:${110 + TH * 2 + G + 32}px;height:72px;display:flex;align-items:center;justify-content:space-between;`;
    foot.innerHTML = `<div class="sum" style="font:500 22px var(--mono);letter-spacing:.18em;color:rgba(255,247,240,.6)">0 SELECTED</div>
      <div class="add" style="height:72px;padding:0 40px;border-radius:999px;display:flex;align-items:center;font:700 28px var(--sans);letter-spacing:.01em">Add to story</div>`;
    // tap ripple
    const tap = el("div", "abs", L.OV);
    tap.style.cssText = "left:-40px;top:-40px;width:80px;height:80px;border-radius:50%;background:rgba(255,247,240,.55);border:2px solid rgba(255,247,240,.9);";
    return { sheet, thumbs, checks, picks, rings, sum: foot.querySelector(".sum"), add: foot.querySelector(".add"), cnt: sheet.querySelector(".cnt"), tap, X, Y, TW, TH, G, COLS };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const sp = spring(lt, 0.78, 13), ex = k.out(0.2, iCubic);
    fx(s.sheet, Math.min(clamp(lt / 0.08), 1 - clamp((ex - 0.6) / 0.4)), ex * 4, `translateY(${((1 - sp) * 900 + ex * 760).toFixed(1)}px)`);
    // the shot behind recedes a touch while the sheet is up
    const bg = k.env(0.25, 0.2, oCubic, ioSine);
    L.video({ filter: `brightness(${(1 - 0.08 * bg).toFixed(3)})`, blur: 3 * bg });
    s.thumbs.forEach((th, i) => {
      L.frameEl(th.img, th.f);
      const d = clamp((lt - 0.06 - i * 0.025) / 0.18);
      th.t.style.opacity = oCubic(d).toFixed(3);
    });
    const times = [0.36, 0.52, 0.68];
    let n = 0;
    s.picks.forEach((p, j) => {
      const a = lt - times[j], on = a >= 0; if (on) n++;
      const th = s.thumbs[p];
      const press = on ? 1 - 0.1 * Math.sin(clamp(a / 0.14) * Math.PI) - 0.06 * oCubic(clamp(a / 0.14)) : 1;
      th.t.style.transform = `scale(${press.toFixed(4)})`;
      th.sel.style.opacity = on ? oCubic(clamp(a / 0.1)).toFixed(3) : "0";
      const c = s.checks[j], cs = on ? spring(a, 0.45, 20) : 0;
      c.style.transform = `scale(${cs.toFixed(3)})`; c.style.opacity = on ? 1 : 0;
    });
    // tap ripple follows the picks
    const tj = times.reduce((a, t, j) => (lt >= t - 0.08 ? j : a), -1);
    if (tj >= 0 && lt < times[tj] + 0.22) {
      const p = s.picks[tj], a = lt - times[tj];
      const x = s.X + 22 + (p % s.COLS) * (s.TW + s.G) + s.TW / 2, y = s.Y + 110 + Math.floor(p / s.COLS) * (s.TH + s.G) + s.TH * 0.56;
      const sheetY = (1 - spring(lt, 0.78, 13)) * 900;
      const r = a < 0 ? 0.6 : 0.6 + 1.2 * oCubic(clamp(a / 0.2));
      s.tap.style.transform = `translate(${x}px,${(y + sheetY).toFixed(1)}px) scale(${r.toFixed(3)})`;
      s.tap.style.opacity = (a < 0 ? clamp((a + 0.08) / 0.06) * 0.8 : 0.8 * (1 - clamp(a / 0.2))).toFixed(3);
    } else s.tap.style.opacity = 0;
    txt(s.sum, `${n} SELECTED`); txt(s.cnt, n ? "CLEAR" : "SELECT");
    const act = lt >= 0.86;
    const ap = act ? 1 - 0.08 * Math.sin(clamp((lt - 0.86) / 0.12) * Math.PI) : 1;
    s.add.style.background = n ? "#FFF7F0" : "rgba(255,247,240,.12)";
    s.add.style.color = n ? "var(--wine)" : "rgba(255,247,240,.45)";
    s.add.style.transform = `scale(${ap.toFixed(3)})`;
    s.add.textContent = n ? `Add ${n} to story` : "Add to story";
  },
});
