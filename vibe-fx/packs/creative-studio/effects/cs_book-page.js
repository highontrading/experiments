// Book Page: the shot settles into a printed plate on a cream book page (running head, folio, margins, a figure
// caption and justified body text), the paper lit from the window with a gutter shadow; then the page turns over
// toward the spine and the live shot is underneath.
FX.def("cs_book-page", {
  name: "Book Page", cat: "frame",
  desc: "The shot settles into a printed plate on a cream book page, with a running head, folio, generous margins, a figure caption and justified body text, lit from the window with a soft gutter shadow; then the page turns over toward the spine to reveal the live shot underneath.",
  use: "Storytelling, 'chapter two', quotes, lessons or any beat that should feel like a page from a book before returning to live.",
  needs: [],
  params: { head: "CHAPTER IV · THE STUDIO", folio: "87", caption: "Fig. 12 — The artist, mid-sip, in morning light." },
  pre: 0.0, post: 0.06,
  sfx: [["paper", 0.0, -15], ["pv-glass", 0.06, -24], ["pv-tick", 0.34, -23, -0.3], ["pv-typing", 0.38, -28, 0.2], ["paper", 0.82, -14, 0.3], ["pv-whoosh", 0.86, -20, -0.3]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV); root.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2400px;perspective-origin:0 960px;";
    const page = el("div", "abs", root); page.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 50%;transform-style:preserve-3d;";
    // paper texture
    const tc = document.createElement("canvas"); tc.width = 540; tc.height = 960; const tg = tc.getContext("2d"), r = rng(1234);
    const bg = tg.createLinearGradient(0, 0, 540, 0); bg.addColorStop(0, "#E4D6BE"); bg.addColorStop(0.08, "#F2E9DA"); bg.addColorStop(1, "#F6EFE3");
    tg.fillStyle = bg; tg.fillRect(0, 0, 540, 960);
    for (let i = 0; i < 9000; i++) { tg.fillStyle = `rgba(${r() < 0.5 ? "120,90,50" : "255,252,244"},${(r() * 0.06).toFixed(3)})`; tg.fillRect(r() * 540, r() * 960, 1 + r(), 1); }
    const paper = `url(${tc.toDataURL("image/jpeg", 0.92)}) 0 0/100% 100%`;
    const front = el("div", "abs", page); front.style.cssText = `left:0;top:0;width:1080px;height:1920px;backface-visibility:hidden;color:#241A12;`;
    const back = el("div", "abs", page); back.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:${paper};backface-visibility:hidden;transform:rotateY(180deg);`;
    // body text: fake justified lines, rendered as real words
    const body = "he light came in low across the floor, and he leaned back in the old chair, laughing at something nobody else could hear. The coffee had gone warm in the mug; behind him the piano stood open beneath its stacks of books and the loose pages of the children's drawings, pinned where they had left them that summer.";
    front.innerHTML = `<div class="pbg" style="position:absolute;inset:0;background:${paper};"></div>
      <div style="position:absolute;left:110px;right:110px;top:228px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(36,26,18,.7)">
        <span>${P.head}</span><span>${P.folio}</span></div>
      <div style="position:absolute;left:110px;right:110px;top:262px;height:1px;background:rgba(36,26,18,.25)"></div>
      <div class="cap" style="position:absolute;left:110px;right:110px;top:1250px;font:italic 400 32px/1.25 Fraunces;color:#2A1E15">${P.caption}</div>
      <div class="bd" style="position:absolute;left:110px;right:110px;top:1318px;height:162px;overflow:hidden;font:400 27px/1.5 Fraunces;color:rgba(36,26,18,.82);text-align:justify;hyphens:auto">
        <span style="float:left;font:400 104px/0.86 DMSerif;color:#E4572E;margin:6px 14px 0 0">T</span>${body}</div>
      <div style="position:absolute;left:0;top:0;width:120px;height:1920px;background:linear-gradient(90deg,rgba(60,35,15,.32),rgba(60,35,15,0))"></div>
      <div style="position:absolute;right:0;top:0;width:240px;height:1920px;background:linear-gradient(270deg,rgba(255,240,215,.14),rgba(255,240,215,0))"></div>`;
    back.innerHTML = `<div style="position:absolute;inset:0;background:linear-gradient(270deg,rgba(60,35,15,.3),rgba(60,35,15,0) 12%)"></div>
      <div style="position:absolute;left:110px;right:110px;top:330px;bottom:360px;opacity:.07;transform:scaleX(-1);font:400 27px/1.5 Fraunces;color:#241A12;text-align:justify">T${body} T${body} T${body}</div>`;
    // plate (live footage) with a crisp hairline and a print-like finish
    const plate = el("div", "abs", L.OV); plate.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const inner = el("div", "abs", plate); inner.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;background-size:100% 100%;";
    const hair = el("div", "abs", plate); hair.style.cssText = "left:0;top:0;width:100%;height:100%;box-shadow:inset 0 0 0 1px rgba(36,26,18,.35);";
    front.appendChild(plate); plate.style.position = "absolute";
    const shade = el("div", "abs", page); shade.style.cssText = "left:0;top:0;width:1080px;height:1920px;pointer-events:none;backface-visibility:hidden;";
    const dropS = el("div", "abs", root); dropS.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(90deg,rgba(24,12,4,.6),rgba(24,12,4,0));transform-origin:0 50%;";
    root.insertBefore(dropS, page);
    return { root, page, front, plate, inner, hair, shade, dropS, cap: front.querySelector(".cap"), bd: front.querySelector(".bd") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const a = ioCubic(clamp(lt / 0.34));                 // settle into the plate
    const turn = iCubic(clamp((lt - 0.72) / (d - 0.74)));   // page turns over
    if (turn >= 1) { s.root.style.display = "none"; return; }
    s.root.style.display = "block";
    L.hud("min");
    // plate rect: full frame -> printed plate
    const R0 = [0, 0, 1080, 1920], R1 = [110, 300, 860, 930];
    const rx = lerp(R0[0], R1[0], a), ry = lerp(R0[1], R1[1], a), rw = lerp(R0[2], R1[2], a), rh = lerp(R0[3], R1[3], a);
    s.plate.style.left = rx.toFixed(1) + "px"; s.plate.style.top = ry.toFixed(1) + "px"; s.plate.style.width = rw.toFixed(1) + "px"; s.plate.style.height = rh.toFixed(1) + "px";
    // inner frame scaling: focus point (560, 1010) of the shot lands at the plate centre
    const sc = lerp(1, 0.86, a);
    const fxp = 560, fyp = 1010;
    const ix = lerp(0, R1[2] / 2 - fxp * sc, a), iy = lerp(0, R1[3] / 2 - fyp * sc, a);
    s.inner.style.transform = `translate(${ix.toFixed(1)}px,${iy.toFixed(1)}px) scale(${sc.toFixed(4)})`;
    L.frameEl(s.inner);
    s.inner.style.filter = `saturate(${(1 - 0.22 * a).toFixed(3)}) contrast(${(1 - 0.05 * a).toFixed(3)}) sepia(${(0.12 * a).toFixed(3)})`;
    s.hair.style.opacity = a.toFixed(3);
    const pa = clamp(a * 1.6);
    [...s.front.children].forEach(c => { if (c !== s.plate) c.style.opacity = (c === s.cap || c === s.bd ? clamp((lt - 0.3) / 0.2) : pa).toFixed(3); });
    // body text "typesets" line by line
    s.bd.style.clipPath = `inset(0 0 ${((1 - oCubic(clamp((lt - 0.36) / 0.36))) * 100).toFixed(1)}% 0)`;
    // page turn: rotate about the spine (left edge), shade grows, drop shadow on the live shot beneath
    const ang = -96 * turn;
    s.page.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
    const sh = Math.sin(Math.PI / 2 * turn);
    s.shade.style.background = `linear-gradient(90deg, rgba(40,22,8,${(0.05 * sh).toFixed(3)}), rgba(40,22,8,${(0.45 * sh).toFixed(3)}))`;
    s.dropS.style.opacity = (0.8 * sh).toFixed(3);
    s.dropS.style.transform = `scaleX(${(Math.cos(turn * Math.PI / 2) * 1.05).toFixed(3)})`;
    if (turn > 0) L.cam({ s: 1 + 0.02 * (1 - turn), ox: 540, oy: 960 });
  },
});
