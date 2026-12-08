// Shelf Letters: chunky brass-faced, walnut-sided serif letters drop onto the front of the sideboard behind him, bounce,
// settle and cast soft lamp shadows on the parchment wall, then lift away. His head sits between the two halves of the word.
FX.def("ls_shelf-letters", {
  name: "Shelf Letters", cat: "text",
  desc: "Chunky 3D letters with polished brass faces and walnut sides drop one by one onto the sideboard behind him, bounce, settle and throw soft lamp shadows on the wall before lifting away.",
  use: "One-word titles that should feel like part of the set: a brand, a theme or a key word standing on the furniture behind the speaker.",
  needs: ["cut"],
  params: { word: "HOME", baseline: 934, leftEnd: 446, rightStart: 652 },
  pre: 0.0, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22, 0], ["pv-thump", 0.2, -15, -0.5], ["pv-thump", 0.27, -16, -0.25], ["pv-thump", 0.34, -15, 0.3], ["pv-thump", 0.41, -16, 0.55], ["pv-tick2", 0.62, -24, 0], ["pv-reverse", 0.92, -21, 0]],
  setup(L) {
    const P = this.params, word = P.word.toUpperCase(), half = Math.ceil(word.length / 2);
    const BASE = P.baseline, FS = 176;
    const mkGroup = (text, side) => {
      const g = el("div", "abs", L.IB);
      g.style.cssText = `top:${BASE - FS}px;height:${FS}px;display:flex;align-items:flex-end;gap:10px;white-space:nowrap;` +
        (side === "L" ? `right:${1080 - P.leftEnd}px;` : `left:${P.rightStart}px;`);
      return [...text].map(ch => {
        const box = el("div", "", g);
        box.style.cssText = `position:relative;height:${FS}px;line-height:${FS}px;font:400 ${FS}px/1 DMSerif;letter-spacing:0;transform-origin:50% 100%;`;
        const t = (cls, css) => { const s = el("div", cls, box); s.textContent = ch; s.style.cssText = `position:absolute;left:0;bottom:-0.215em;${css}`; return s; };
        const wall = t("w", "color:rgba(30,14,4,.7);filter:blur(6px);transform-origin:50% 100%;");
        // walnut extrusion: stacked offset copies (seen slightly from above, so the depth shows on top and on the inner side)
        const depth = t("d", "color:#3B2616;");
        const face = t("f", "background:linear-gradient(172deg,#FFF3D8 0%,#EBCB92 26%,#B9884A 58%,#E9C98D 80%,#8C6230 100%);-webkit-background-clip:text;background-clip:text;color:transparent;");
        const sheen = t("s", "background:linear-gradient(100deg,rgba(255,255,255,0) 35%,rgba(255,250,235,.85) 50%,rgba(255,255,255,0) 65%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;mix-blend-mode:screen;");
        const sizer = el("div", "", box); sizer.textContent = ch; sizer.style.cssText = "visibility:hidden;";
        const contact = el("div", "abs", box);
        contact.style.cssText = `left:-6%;width:112%;bottom:-8px;height:16px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,10,3,.6),rgba(20,10,3,0));`;
        return { box, wall, depth, face, sheen, contact, side };
      });
    };
    const letters = [...mkGroup(word.slice(0, half), "L"), ...mkGroup(word.slice(half), "R")];
    return { letters, BASE };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, n = s.letters.length;
    // gravity drop with two settling bounces
    const drop = (t) => {
      const T = 0.22, H = 470;
      if (t < 0) return { y: -H, sq: 0, on: false };
      if (t < T) { const u = t / T; return { y: -H * (1 - u * u), sq: 0, on: true }; }
      let u = t - T;
      if (u < 0.13) { const v = u / 0.13; return { y: -26 * 4 * v * (1 - v), sq: Math.max(0, 1 - u / 0.05), on: true }; }
      u -= 0.13;
      if (u < 0.07) { const v = u / 0.07; return { y: -6 * 4 * v * (1 - v), sq: 0.35 * Math.max(0, 1 - u / 0.04), on: true }; }
      u -= 0.07;
      return { y: 0, sq: 0.15 * Math.max(0, 1 - u / 0.04), on: true };
    };
    s.letters.forEach((o, i) => {
      const st = 0.0 + i * 0.07;
      const d = drop(lt - st);
      const ex = clamp((lt - (k.d - 0.24 + i * 0.03)) / 0.17), exE = iCubic(ex);
      vis(o.box, d.on && ex < 1, "block");
      if (!d.on || ex >= 1) return;
      const air = clamp(-d.y / 60);
      const rot = (1 - clamp((lt - st) / 0.42)) * (i % 2 ? -1 : 1) * 7 * Math.cos((lt - st) * 9);
      const y = d.y - exE * 380;
      const sx = 1 + 0.07 * d.sq, sy = 1 - 0.1 * d.sq;
      o.box.style.transform = `translateY(${y.toFixed(1)}px) rotate(${(rot * (d.y < -2 ? 1 : 0.2) + exE * (i % 2 ? 6 : -6)).toFixed(2)}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
      o.box.style.opacity = (Math.min(oCubic(clamp((lt - st) / 0.07)), 1 - exE * exE)).toFixed(3);
      o.box.style.filter = ex > 0 ? `blur(${(exE * 6).toFixed(2)}px)` : "none";
      // walnut depth: offset toward the camera centre and up
      const dir = o.side === "L" ? 1 : -1;
      const sh = [];
      for (let j = 1; j <= 9; j++) sh.push(`${(dir * j * 0.7).toFixed(2)}px ${(-j * 0.75).toFixed(2)}px 0 ${j < 5 ? "#5A3B20" : "#2E1D10"}`);
      o.depth.style.textShadow = sh.join(",");
      // lamp shadow on the wall: thrown away from the nearest lamp, sharper and darker when the letter is home
      const sDx = o.side === "L" ? 26 : -18;
      o.wall.style.transform = `translate(${(sDx * (1 + air)).toFixed(1)}px,${(-10 - air * 30).toFixed(1)}px) skewX(${o.side === "L" ? -8 : 8}deg)`;
      o.wall.style.opacity = ((1 - air) * 0.85).toFixed(3);
      o.contact.style.opacity = (clamp(1 - air * 1.4) * 0.9).toFixed(3);
      o.contact.style.transform = `translateY(${(-y).toFixed(1)}px) scaleX(${(1 - air * 0.4).toFixed(3)})`;
      // a single sheen sweeps the brass once everything has landed
      const shp = ioCubic(clamp((lt - 0.52 - i * 0.05) / 0.34));
      o.sheen.style.backgroundPosition = `${lerp(100, 0, shp).toFixed(1)}% 0`;
      o.sheen.style.opacity = Math.sin(Math.PI * shp).toFixed(3);
    });
  },
});
