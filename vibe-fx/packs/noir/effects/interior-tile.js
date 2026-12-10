// Interior Tile: the frame cracks into a 3x5 grid of tiles that separate, then flip in a diagonal wave to reveal
// a gallery of thumbnails (him at other moments, details, the empty studio). One tile is selected, then the wall
// flips back and closes seamlessly into the live shot.
FX.def("interior-tile", {
  name: "Interior Tile", cat: "frame",
  desc: "The shot splits into a grid of fifteen tiles that separate and flip in a diagonal wave, revealing a gallery of thumbnails and details, then flip back and seal into the live frame.",
  use: "Moodboards, 'the collection', series recaps or portfolio moments; any beat that should show many looks at once.",
  needs: ["plate"],
  // cols x rows tiles cover the frame; captions label the back faces in order ("N° 01 · <caption>", reused if there are
  // fewer captions than tiles; the top row stays uncaptioned under the reel title); tag marks the selected centre tile
  params: { cols: 3, rows: 5, captions: ["STUDIO", "WALL", "FLOOR", "0:00:20", "0:02:22", "DETAIL", "0:07:10", "HERO", "0:10:00", "HAND", "INTERIOR", "0:12:12", "LOOK", "PORTRAIT", "ROOM"], tag: "SELECTED" },
  pre: 0.02, post: 0.06,
  sfx: [["pv-thump", 0.0, -16], ["pv-swipe", 0.12, -18, -0.4], ["paper", 0.18, -20, 0.2], ["pv-swipe", 0.24, -20, 0.4], ["pv-pop", 0.62, -18], ["pv-reverse", 0.8, -20], ["pv-thump", 1.1, -18]],
  setup(L) {
    const P = this.params, C = Math.max(1, Math.round(P.cols)), Rr = Math.max(1, Math.round(P.rows)), TW = 1080 / C, TH = 1920 / Rr;
    const caps = [].concat(P.captions);
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:#070708;transform-origin:540px 960px;";
    // back-face content: [kind, footage frame or -1 for the empty set, zoom, focus x, focus y] (cycled for bigger grids)
    const B = [
      ["p", -1, 0.62, 260, 640], ["p", -1, 0.9, 820, 420], ["p", -1, 0.55, 760, 1500],
      ["f", 20, 1.05, 540, 470], ["f", 70, 0.42, 540, 980], ["f", 140, 0.9, 680, 1240],
      ["f", 178, 0.62, 560, 760], ["f", 205, 1.2, 545, 470], ["f", 240, 0.5, 540, 900],
      ["f", 262, 0.85, 420, 1180], ["p", -1, 0.7, 540, 1200], ["f", 300, 0.78, 560, 640],
      ["f", 330, 0.46, 540, 1100], ["f", 110, 1.0, 560, 520], ["p", -1, 0.48, 300, 1300],
    ];
    const tiles = [];
    for (let r = 0; r < Rr; r++) for (let c = 0; c < C; c++) {
      const i = r * C + c, b = B[i % B.length];
      const t = el("div", "abs", root);
      t.style.cssText = `left:${c * TW}px;top:${r * TH}px;width:${TW}px;height:${TH}px;`;
      const flip = el("div", "abs", t); flip.style.cssText = `left:0;top:0;width:${TW}px;height:${TH}px;transform-style:preserve-3d;`;
      const front = el("div", "abs", flip);
      front.style.cssText = `left:0;top:0;width:${TW}px;height:${TH}px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;background-size:1080px 1920px;background-position:${-c * TW}px ${-r * TH}px;`;
      const back = el("div", "abs", flip);
      back.style.cssText = `left:0;top:0;width:${TW}px;height:${TH}px;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);background:#0D0D0F;`;
      const img = el("div", "abs", back);
      const url = b[1] < 0 ? L.plateUrl : L.srcUrl(b[1]), z = b[2];
      const bw = 1080 * z, bh = 1920 * z;
      const px = clamp(TW / 2 - b[3] * z, TW - bw, 0), py = clamp(TH / 2 - b[4] * z, TH - bh, 0);
      img.style.cssText = `left:0;top:0;width:${TW}px;height:${TH}px;background:url("${url}") ${px.toFixed(1)}px ${py.toFixed(1)}px / ${bw.toFixed(1)}px ${bh.toFixed(1)}px no-repeat;` +
        (b[1] < 0 ? "filter:brightness(.78) contrast(1.08) saturate(.8);" : "filter:contrast(1.04);");
      const cap = el("div", "abs", back);
      cap.style.cssText = "left:0;right:0;bottom:0;height:110px;padding:0 22px 20px;display:flex;align-items:flex-end;background:linear-gradient(180deg,transparent,rgba(8,8,9,.82));font:500 20px var(--mono);letter-spacing:.16em;color:rgba(242,237,227,.85);white-space:nowrap;";
      el("span", "", cap).textContent = `N° ${String(i + 1).padStart(2, "0")} · ${caps.length ? caps[i % caps.length] : ""}`;
      if (r === 0) cap.style.display = "none";   // the top row sits under the reel title
      const shadeF = el("div", "abs", front), shadeB = el("div", "abs", back);
      [shadeF, shadeB].forEach(d => d.style.cssText = "left:0;top:0;width:100%;height:100%;background:#000;opacity:0;");
      tiles.push({ t, flip, front, back, img, shadeF, shadeB, r, c, url, cap });
    }
    const SEL = Math.floor(Rr / 2) * C + Math.floor(C / 2);   // centre tile
    const ring = el("div", "abs", tiles[SEL].back);
    ring.style.cssText = "left:0;top:0;width:100%;height:100%;box-shadow:inset 0 0 0 3px #FF5A1F;";
    const tag = el("div", "abs", tiles[SEL].back);
    tag.style.cssText = "left:20px;top:20px;display:flex;align-items:center;gap:10px;font:600 20px var(--mono);letter-spacing:.16em;color:#fff;background:var(--ember);padding:7px 12px 6px;border-radius:999px;";
    tag.innerHTML = `<span style="width:8px;height:8px;border-radius:50%;background:#fff"></span>`;
    tag.appendChild(document.createTextNode(P.tag));
    return { root, tiles, SEL, ring, tag, TW, TH, C, span: Math.max(1, C + Rr - 2) };
  },
  frame(k, L, s) {
    if (!s.fit) {  // captions too long for their tile: shrink the font to fit (defaults all fit: unchanged)
      s.fit = 1;
      for (const T of s.tiles) { const c = T.cap, aw = s.TW - 44 - 30, w = c.firstChild.offsetWidth;  // 30: the tile gap clips 14px a side
        if (w > aw) c.style.fontSize = Math.max(10, 20 * aw / w).toFixed(2) + "px"; }
    }
    const lt = k.lt, ex = k.out(0.14, ioCubic);
    // the gap between tiles opens fast, holds, and seals in the last beat
    const gap = oExpo(clamp(lt / 0.2)) * (1 - ex);
    const g = 14 * gap, rad = 18 * gap;
    L.video({ hide: lt > 0 && k.t < k.t1 });
    s.root.style.transform = `scale(${(1 - 0.05 * gap).toFixed(4)})`;
    const fu = L.srcUrl(k.ft); L.need(fu);
    for (const T of s.tiles) {
      L.need(T.url);
      if (T.front.dataset.u !== fu) { T.front.style.backgroundImage = `url("${fu}")`; T.front.dataset.u = fu; }
      // the diagonal waves take the same total time whatever the grid size (default 3x5: 0.034 s / 0.028 s per step)
      const d = (T.r + T.c) * 0.204 / s.span;
      const f1 = clamp((lt - 0.12 - d) / 0.34), f2 = clamp((lt - 0.74 - (s.span - T.r - T.c) * 0.168 / s.span) / 0.3);
      // flip out with a little overshoot, flip back on through (a full 360) so the motion never reverses
      const a = 180 * (f1 <= 0 ? 0 : oBack(f1, 1.2)) + 180 * ioCubic(f2);
      const sel = T.r * s.C + T.c === s.SEL;
      const lift = sel ? Math.sin(clamp((lt - 0.5) / 0.4) * Math.PI) : 0;
      const dim = sel ? 0 : 0.35 * Math.sin(clamp((lt - 0.5) / 0.4) * Math.PI);
      const zz = 1 + 0.07 * lift + 0.04 * Math.abs(Math.sin(a * Math.PI / 180));
      T.t.style.zIndex = sel ? 2 : 1;
      T.flip.style.transform = `perspective(1400px) scale(${zz.toFixed(4)}) rotateY(${a.toFixed(2)}deg)`;
      const inset = `inset(${g.toFixed(1)}px round ${rad.toFixed(1)}px)`;
      T.front.style.clipPath = inset; T.back.style.clipPath = inset;
      const sh = 0.55 * Math.abs(Math.sin(a * Math.PI / 180));
      T.shadeF.style.opacity = sh.toFixed(3); T.shadeB.style.opacity = Math.min(0.9, sh + dim).toFixed(3);
    }
    const tp = spring(lt - 0.52, 0.55, 18);
    s.tag.style.opacity = clamp((lt - 0.52) / 0.06).toFixed(3);
    s.tag.style.transform = `scale(${(0.7 + 0.3 * tp).toFixed(3)})`; s.tag.style.transformOrigin = "0 50%";
    s.ring.style.opacity = clamp((lt - 0.5) / 0.08).toFixed(3);
    if (k.t >= k.t1) { s.root.style.opacity = 0; } else s.root.style.opacity = 1;
  },
});
