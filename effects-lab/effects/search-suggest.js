// Search Suggest: a glass search bar types a query, suggestion rows drop in, the selection slides to one and it's picked.
FX.def("search-suggest", {
  name: "Search Suggest", cat: "ui",
  desc: "A frosted search bar types a query while autocomplete rows drop in beneath it; the selection glides down to one ember-marked suggestion, which is picked and fills the bar.",
  use: "'Everyone is searching for this' moments: hooks, FAQs, trends, or setting up the question the video answers.",
  needs: [],
  params: { query: "look expensive", pick: 2 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-tick", 0.14, -22, -0.1], ["pv-tick2", 0.26, -22, 0.1], ["pv-tick", 0.38, -22, 0], ["pv-pop", 0.3, -22, 0.2],
        ["pv-tick2", 0.62, -19], ["pv-tick2", 0.72, -19], ["pv-click", 0.84, -14], ["pv-reverse", 1.0, -21]],
  setup(L) {
    const q = "look expensive";
    const sugg = [["on a budget", "2.4M"], ["in photos", "880K"], ["without trying", "1.1M"], ["as a man", "640K"]];
    const ico = (c, w = 34) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></svg>`;
    const bar = el("div", "abs glass", L.OV);
    bar.style.cssText += ";left:90px;top:1112px;width:870px;height:112px;border-radius:999px;display:flex;align-items:center;gap:22px;padding:0 34px;background:rgba(18,18,20,.66);";
    bar.innerHTML = `${ico("#F2EDE3", 38)}<div class="q" style="flex:1;font:500 42px var(--sans);color:var(--ivory);white-space:nowrap;overflow:hidden;letter-spacing:-.005em;display:flex;align-items:center"><span class="qt"></span><span class="qc" style="font-weight:700"></span><span class="car" style="display:inline-block;width:3px;height:48px;background:var(--ivory);margin-left:4px;border-radius:2px"></span></div>
      <div class="ph" style="position:absolute;left:96px;font:500 42px var(--sans);color:var(--faint)">Search</div>`;
    const list = el("div", "abs glass", L.OV);
    list.style.cssText += ";left:90px;top:1240px;width:870px;height:350px;border-radius:30px;background:rgba(18,18,20,.7);overflow:hidden;transform-origin:50% 0;";
    const hl = el("div", "abs", list);
    hl.style.cssText = "left:10px;width:850px;height:78px;border-radius:20px;background:rgba(242,237,227,.08);";
    hl.innerHTML = `<div style="position:absolute;left:0;top:19px;width:4px;height:40px;border-radius:2px;background:var(--ember);box-shadow:0 0 14px rgba(255,90,31,.6)"></div>`;
    const rows = sugg.map(([c, n], i) => { const r = el("div", "abs", list);
      r.style.cssText = `left:0;top:${16 + i * 80}px;width:870px;height:78px;display:flex;align-items:center;gap:22px;padding:0 34px 0 40px;`;
      r.innerHTML = `${ico("rgba(242,237,227,.45)", 30)}<div style="flex:1;font:400 36px var(--sans);color:var(--muted);white-space:nowrap">${q} <b style="font-weight:700;color:var(--ivory)">${c}</b></div>
        <div class="ct" style="font:500 20px var(--mono);letter-spacing:.14em;color:var(--faint)">↗ ${n}</div>`;
      return r; });
    const enter = el("div", "abs", list);
    enter.style.cssText = "right:30px;padding:8px 14px;border-radius:10px;background:var(--ivory);color:var(--ink);font:700 20px var(--mono);letter-spacing:.1em;";
    enter.textContent = "↵ ENTER";
    return { bar, list, hl, rows, enter, q, sugg, qt: bar.querySelector(".qt"), qc: bar.querySelector(".qc"), car: bar.querySelector(".car"), ph: bar.querySelector(".ph") };
  },
  frame(k, L, s) {
    const lt = k.lt, out = k.out(0.2, iCubic);
    // bar
    const bi = spring(lt, 0.72, 15);
    fx(s.bar, Math.min(clamp(bi * 2.5), 1 - out), out * 6, `translateY(${((1 - bi) * 120 - out * 20).toFixed(1)}px) scale(${(0.94 + 0.06 * bi - out * 0.04).toFixed(4)})`);
    // typing
    const n = clamp(Math.floor((lt - 0.1) * 34) + 1, 0, s.q.length);
    const picked = lt > 0.86;
    txt(s.qt, picked ? s.q + "\u00a0" : s.q.slice(0, n).replace(/ $/, " "));
    txt(s.qc, picked ? s.sugg[2][0] : "");
    s.ph.style.opacity = n > 0 ? "0" : "1";
    const blink = n >= s.q.length && !picked ? (Math.floor(lt / 0.14) % 2 ? 0.2 : 1) : 1;
    s.car.style.opacity = (blink * (1 - out)).toFixed(3);
    // list unfolds as soon as there's something to suggest, rows drop in one by one
    const li = spring(lt - 0.22, 0.8, 16), lo = k.out(0.24, iCubic);
    fx(s.list, Math.min(clamp(li * 2.5), 1 - lo), lo * 6, `translateY(${((1 - li) * -30 - lo * 50).toFixed(1)}px) scaleY(${(0.6 + 0.4 * li - lo * 0.3).toFixed(4)})`);
    s.rows.forEach((r, i) => { const rp = spring(lt - 0.26 - i * 0.06, 0.7, 18);
      fx(r, clamp(rp * 1.8), (1 - clamp(rp * 1.4)) * 4, `translateY(${((1 - rp) * -22).toFixed(1)}px)`);
      r.querySelector(".ct").style.color = i === 2 && lt > 0.7 ? "var(--ember)" : "var(--faint)"; });
    // selection: appears on row 0, steps down to row 2 (two key presses), then is pressed
    const st = ioCubic(clamp((lt - 0.6) / 0.1)) + ioCubic(clamp((lt - 0.7) / 0.1));
    const press = Math.sin(clamp((lt - 0.84) / 0.12) * Math.PI);
    s.hl.style.top = (16 + st * 80).toFixed(1) + "px";
    s.hl.style.opacity = clamp((lt - 0.5) / 0.08).toFixed(3);
    s.hl.style.transform = `scale(${(1 - 0.03 * press).toFixed(4)})`;
    s.hl.style.background = `rgba(242,237,227,${(0.08 + 0.1 * press).toFixed(3)})`;
    s.enter.style.top = (16 + st * 80 + 20).toFixed(1) + "px";
    s.enter.style.opacity = (clamp((lt - 0.74) / 0.08) * (1 - clamp((lt - 0.9) / 0.08))).toFixed(3);
    s.enter.style.transform = `scale(${(1 - 0.1 * press).toFixed(3)})`;
  },
});
