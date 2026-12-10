// Crop Handles: a photo-editor crop frame appears, its handles are dragged in to a 9:16 crop with a rule-of-thirds grid, then the shot punches into the crop.
FX.def("pu_crop-handles", {
  name: "Crop Handles", cat: "ui",
  desc: "A photo-editor crop frame snaps onto the shot; a touch drags its pearl handles in to a 9:16 portrait crop with a live rule-of-thirds grid and aspect chips, then the frame punches into the new crop.",
  use: "Reframes, 'zoom in on this', punch-ins and any edit-process moment.",
  needs: ["head"],
  params: { ratio: "9:16" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-click", 0.0, -17], ["pv-glass", 0.04, -22], ["pv-swipe", 0.16, -19, 0.3], ["pv-tick", 0.3, -23], ["pv-tick2", 0.4, -23], ["pv-click", 0.52, -17, 0.2], ["pv-whip", 0.62, -16], ["pv-thump", 0.8, -15]],
  setup(L) {
    const ui = el("div", "abs", L.OV); ui.style.cssText = "inset:0;";
    const box = el("div", "abs", ui);
    box.style.cssText = "left:0;top:0;width:100px;height:100px;box-shadow:0 0 0 2400px rgba(13,10,28,.62);outline:1.5px solid rgba(245,241,250,.92);";
    const grid = el("div", "abs", box); grid.style.cssText = "inset:0;";
    grid.innerHTML = [1, 2].map(i => `<div style="position:absolute;left:${i * 33.333}%;top:0;bottom:0;width:1px;background:rgba(245,241,250,.5)"></div>
      <div style="position:absolute;top:${i * 33.333}%;left:0;right:0;height:1px;background:rgba(245,241,250,.5)"></div>`).join("");
    const hs = [];
    const corner = (u, v) => { const h = el("div", "abs", box);
      const sx = u ? -1 : 1, sy = v ? -1 : 1;
      h.style.cssText = `left:${u * 100}%;top:${v * 100}%;width:0;height:0;`;
      h.innerHTML = `<div style="position:absolute;${u ? "right" : "left"}:-7px;${v ? "bottom" : "top"}:-7px;width:58px;height:8px;border-radius:4px;background:#F5F1FA;box-shadow:0 4px 14px rgba(8,4,28,.5)"></div>
        <div style="position:absolute;${u ? "right" : "left"}:-7px;${v ? "bottom" : "top"}:-7px;width:8px;height:58px;border-radius:4px;background:#F5F1FA;box-shadow:0 4px 14px rgba(8,4,28,.5)"></div>`;
      hs.push(h); };
    corner(0, 0); corner(1, 0); corner(0, 1); corner(1, 1);
    const mids = [[0.5, 0, 46, 7], [0.5, 1, 46, 7], [0, 0.5, 7, 46], [1, 0.5, 7, 46]].map(([u, v, w, h]) => { const m = el("div", "abs", box);
      m.style.cssText = `left:${u * 100}%;top:${v * 100}%;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;border-radius:4px;background:#F5F1FA;box-shadow:0 4px 14px rgba(8,4,28,.5)`; return m; });
    const dim = el("div", "abs", box);
    dim.style.cssText = "left:0;top:-62px;font:500 22px var(--mono);letter-spacing:.14em;color:var(--ivory);white-space:nowrap;padding:8px 14px;border-radius:8px;background:rgba(22,16,52,.66);border:1px solid var(--hair)";
    const touch = el("div", "abs", ui);
    touch.style.cssText = "left:-44px;top:-44px;width:88px;height:88px;border-radius:50%;background:radial-gradient(circle,rgba(245,241,250,.55),rgba(245,241,250,.18) 60%,rgba(245,241,250,0) 72%);border:1.5px solid rgba(245,241,250,.7);box-shadow:0 10px 30px rgba(8,4,28,.4)";
    // toolbar: straighten ruler + aspect chips
    const bar = el("div", "abs", ui);
    bar.style.cssText = "left:110px;width:860px;top:1404px;height:150px;";
    let ticks = "";
    for (let i = -30; i <= 30; i++) ticks += `<div style="position:absolute;left:${430 + i * 12}px;top:${i % 5 ? 10 : 2}px;width:2px;height:${i % 5 ? 14 : 22}px;border-radius:1px;background:rgba(245,241,250,${i % 5 ? .35 : .7});margin-left:-1px"></div>`;
    bar.innerHTML = `<div class="rul" style="position:absolute;left:0;right:0;top:0;height:30px;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)">${ticks}</div>
      <div style="position:absolute;left:428px;top:-4px;width:4px;height:34px;border-radius:2px;background:var(--ivory)"></div>
      <div style="position:absolute;left:0;right:0;top:56px;height:92px;border-radius:999px;background:rgba(22,16,52,.62);border:1px solid var(--hair);
        backdrop-filter:blur(22px) saturate(1.2);-webkit-backdrop-filter:blur(22px) saturate(1.2);box-shadow:var(--shadow);display:flex;align-items:center;justify-content:space-around;padding:0 18px">
        ${["Free", "1:1", "4:5", "9:16", "16:9"].map(t => `<div class="chip" data-t="${t}" style="font:600 28px var(--sans);letter-spacing:.01em;color:rgba(245,241,250,.62);padding:14px 26px;border-radius:999px">${t}</div>`).join("")}
      </div>`;
    const chips = [...bar.querySelectorAll(".chip")];
    return { ui, box, grid, hs, mids, dim, touch, bar, chips };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const live = lt < k.d;
    vis(s.ui, live);
    L.hud("min");          // also through the post roll, so the old title does not flash back after the hard cut
    if (!live) return;
    const [hx] = k.head;
    // full image frame -> 9:16 crop around head and torso
    const A = [70, 380, 1010, 1380];
    const cw = 560, ch = cw * 16 / 9, cx = clamp(hx, 360, 720), cy = 236 + ch / 2;
    const B = [cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2];
    const drag = ioCubic(clamp((lt - 0.14) / 0.36));
    let [x0, y0, x1, y1] = mix(A, B, drag);
    // apply: camera punches into the crop
    const z = ioQuint(clamp((lt - 0.62) / 0.3));
    const S = 1080 / cw, sT = lerp(1, S, z), tx = (540 - cx) * z, ty = (960 - cy) * z;
    if (z > 0) {
      L.cam({ s: sT, ox: cx, oy: cy, x: tx, y: ty });
      const m = (x, y) => [(x - cx) * sT + cx + tx, (y - cy) * sT + cy + ty];
      [x0, y0] = m(x0, y0); [x1, y1] = m(x1, y1);
    }
    const ent = spring(lt, 0.7, 16);
    const sc = 1.04 - 0.04 * ent;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const W2 = (x1 - x0) * sc, H2 = (y1 - y0) * sc;
    Object.assign(s.box.style, { left: (mx - W2 / 2).toFixed(1) + "px", top: (my - H2 / 2).toFixed(1) + "px", width: W2.toFixed(1) + "px", height: H2.toFixed(1) + "px" });
    const fade = 1 - clamp((z - 0.1) / 0.5);
    s.box.style.opacity = (clamp(ent * 2) * 1).toFixed(3);
    s.box.style.boxShadow = `0 0 0 2400px rgba(13,10,28,${(0.62 * clamp(ent * 2) * fade).toFixed(3)})`;
    s.box.style.outlineColor = `rgba(245,241,250,${(0.92 * fade).toFixed(3)})`;
    const ga = Math.min(oCubic(clamp((lt - 0.16) / 0.12)), 1) * fade;
    s.grid.style.opacity = (ga * (0.55 + 0.45 * Math.sin(Math.PI * clamp((lt - 0.14) / 0.42)))).toFixed(3);
    [...s.hs, ...s.mids].forEach(h => h.style.opacity = fade.toFixed(3));
    s.dim.style.opacity = (clamp(ent * 2) * fade).toFixed(3);
    const wpx = Math.round((x1 - x0) / (z > 0 ? sT : 1) * 1080 / cw), hpx = Math.round((y1 - y0) / (z > 0 ? sT : 1) * 1080 / cw);
    s.dim.innerHTML = drag >= 1 ? `<span style="color:var(--saffron)">●</span>&nbsp; ${wpx} × ${hpx} · 9:16` : `${wpx} × ${hpx}`;
    // touch indicator on the dragged corner (bottom right)
    const ta = Math.min(oCubic(clamp((lt - 0.06) / 0.1)), 1 - oCubic(clamp((lt - 0.52) / 0.1)));
    const press = 1 - 0.14 * Math.sin(Math.PI * clamp((lt - 0.1) / 0.1));
    s.touch.style.transform = `translate(${(x1 + 14).toFixed(1)}px,${(y1 + 14).toFixed(1)}px) scale(${(press * (0.6 + 0.4 * ta)).toFixed(3)})`;
    s.touch.style.opacity = ta.toFixed(3);
    // toolbar
    const bp = spring(lt - 0.04, 0.75, 14);
    fx(s.bar, clamp(bp * 2) * (1 - clamp((z - 0.05) / 0.35)), 0, `translateY(${((1 - bp) * 60).toFixed(1)}px)`);
    s.bar.querySelector(".rul").style.transform = `translateX(${(Math.sin(lt * 5) * 6 * (1 - drag) - drag * 18).toFixed(1)}px)`;
    const sel = lt > 0.46 ? "9:16" : "Free";
    s.chips.forEach(c => { const on = c.dataset.t === sel;
      c.style.background = on ? (sel === "9:16" ? "var(--saffron)" : "rgba(245,241,250,.12)") : "transparent";
      c.style.color = on ? (sel === "9:16" ? "var(--ink)" : "var(--ivory)") : "rgba(245,241,250,.62)";
      c.style.transform = on && sel === "9:16" ? `scale(${(1 + 0.1 * Math.sin(Math.PI * clamp((lt - 0.46) / 0.14))).toFixed(3)})` : "none"; });
  },
});
