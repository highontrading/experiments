// Napkin Sketch: a quilted cocktail napkin (with a faint glass ring) drops in front of him and a quick ink plan draws
// itself on it: boxes, arrows and handwritten labels, with one step circled in amber. Then the napkin slides away.
FX.def("ls_napkin-sketch", {
  name: "Napkin Sketch", cat: "text",
  desc: "A quilted cocktail napkin with a faint glass ring drops in front of him and a quick ink plan sketches itself on it, boxes, arrows and handwritten labels, with the key step circled in lamp amber.",
  use: "Explaining a simple plan or framework, 'back of the napkin' maths, startup ideas, and any three-step process.",
  needs: [],
  params: { title: "the plan", steps: ["idea", "hook", "ship it"] },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -18, -0.4], ["pv-thump", 0.16, -22, -0.4], ["pv-typing", 0.26, -26, -0.4], ["pv-swipe", 0.42, -26, -0.3], ["pv-swipe", 0.6, -26, -0.2], ["pv-pop", 0.78, -22, -0.3], ["paper", 0.98, -21, -0.4]],
  setup(L) {
    const P = this.params;
    const X = 92, Y = 1058, S = 440;
    const root = el("div", "abs", L.OV);
    root.style.cssText = `left:${X}px;top:${Y}px;width:${S}px;height:${S}px;transform-origin:50% 60%;`;
    const sh = el("div", "abs", root);
    sh.style.cssText = `inset:0;background:rgba(20,10,3,.6);filter:blur(16px);border-radius:8px;`;
    const nap = el("div", "abs", root);
    nap.style.cssText = `inset:0;border-radius:5px;overflow:hidden;
      background:
        radial-gradient(circle at 76% 22%,rgba(150,95,40,0) 52px,rgba(150,95,40,.16) 55px,rgba(150,95,40,.07) 60px,rgba(150,95,40,0) 64px),
        repeating-linear-gradient(45deg,rgba(120,95,60,.07) 0 1.5px,rgba(0,0,0,0) 1.5px 22px),
        repeating-linear-gradient(-45deg,rgba(120,95,60,.07) 0 1.5px,rgba(0,0,0,0) 1.5px 22px),
        linear-gradient(155deg,#FBF6EC,#EFE5D2 70%,#E6D9C1);
      box-shadow:inset 0 0 0 22px rgba(255,255,255,.18),inset 0 0 0 23.5px rgba(120,95,60,.18),inset -6px -8px 20px rgba(120,90,50,.18);`;
    // centre fold
    nap.insertAdjacentHTML("beforeend", `<div style="position:absolute;left:0;right:0;top:50%;height:2px;background:linear-gradient(180deg,rgba(120,90,50,.12),rgba(255,255,255,.5))"></div>
      <div style="position:absolute;top:0;bottom:0;left:50%;width:2px;background:linear-gradient(90deg,rgba(120,90,50,.1),rgba(255,255,255,.45))"></div>`);
    const NSS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NSS, "svg");
    svg.setAttribute("width", S); svg.setAttribute("height", S); svg.setAttribute("viewBox", `0 0 ${S} ${S}`);
    svg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    const ink = "#2B1C12";
    const wob = (x, y, w, h, sd) => { const r = rng(sd), j = () => (r() - 0.5) * 5;
      return `M${x + j()} ${y + j()} C ${x + w * 0.3} ${y - 3 + j()}, ${x + w * 0.7} ${y + 3 + j()}, ${x + w + j()} ${y + j()} C ${x + w + 3 + j()} ${y + h * 0.4}, ${x + w - 2 + j()} ${y + h * 0.7}, ${x + w + j()} ${y + h + j()} C ${x + w * 0.6} ${y + h + 4 + j()}, ${x + w * 0.3} ${y + h - 3 + j()}, ${x - 2 + j()} ${y + h + j()} C ${x - 4 + j()} ${y + h * 0.6}, ${x + 3 + j()} ${y + h * 0.3}, ${x + 4 + j()} ${y - 6 + j()}`; };
    // [path, start, dur, colour, width]
    const strokes = [
      [`M44 104 C 90 98, 140 110, 196 100`, 0.36, 0.12, ink, 2.6],                       // title underline
      [wob(44, 140, 120, 74, 1), 0.4, 0.14, ink, 2.6],
      [`M172 182 C 196 196, 214 214, 226 236 M214 232 L227 238 L229 224`, 0.52, 0.1, ink, 2.6],
      [wob(214, 246, 132, 74, 2), 0.56, 0.14, ink, 2.6],
      [`M282 330 C 270 350, 250 362, 228 368 M240 360 L227 369 L242 376`, 0.68, 0.1, ink, 2.6],
      [wob(70, 344, 150, 66, 3), 0.72, 0.13, ink, 2.6],
      [`M206 236 C 196 216, 236 206, 290 212 C 370 220, 380 300, 330 330 C 290 350, 210 340, 202 300 C 198 280, 204 262, 214 250`, 0.84, 0.16, "#E8811F", 3.4],
      [`M372 352 l8 -18 l8 18 l-18 -10 l20 0 z`, 0.82, 0.08, ink, 2],
    ];
    let html = `<defs>${strokes.map((_, i) => "").join("")}</defs>`;
    html += strokes.map(([d, , , c, w], i) => `<path class="s${i}" d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1" opacity=".92"/>`).join("");
    // handwritten labels revealed by growing clip rects
    const labels = [[P.title, 44, 92, 48, 0.26, 0.14], [P.steps[0], 70, 188, 40, 0.48, 0.1], [P.steps[1], 244, 294, 40, 0.62, 0.1], [P.steps[2], 98, 388, 40, 0.78, 0.1]];
    html += `<defs>${labels.map((l, i) => `<clipPath id="lsNpC${i}"><rect class="c${i}" x="0" y="0" width="0" height="${S}"/></clipPath>`).join("")}</defs>`;
    html += labels.map(([t, x, y, fs], i) => `<text clip-path="url(#lsNpC${i})" x="${x}" y="${y}" font-family="Hand" font-size="${fs}" fill="${ink}" opacity=".9">${t}</text>`).join("");
    svg.innerHTML = html;
    nap.appendChild(svg);
    return { root, sh, nap, strokes: strokes.map((s, i) => ({ el: svg.querySelector(".s" + i), t: s[1], d: s[2] })),
      labels: labels.map((l, i) => ({ el: svg.querySelector(".c" + i), x: l[1], t: l[4], d: l[5], w: l[0].length * l[3] * 0.5 + 10 })) };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // drop: falls from above and slightly left, rotation settles, shadow tightens on landing
    const fall = clamp(lt / 0.18), land = spring(lt - 0.18, 0.5, 20);
    const yy = lt < 0.18 ? -420 * (1 - fall * fall) : (1 - land) * -10;
    const rot = lt < 0.18 ? -14 + 6 * fall : -8 + 2 * land;
    const ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    s.root.style.transform = `translate(${(-ex * 260).toFixed(1)}px,${(yy + ex * 160).toFixed(1)}px) rotate(${(rot - ex * 12).toFixed(2)}deg)`;
    s.root.style.opacity = (Math.min(1, lt / 0.06) * (1 - ex)).toFixed(3);
    const air = lt < 0.18 ? 1 - fall : 0;
    s.sh.style.transform = `translate(${(10 + air * 50).toFixed(1)}px,${(16 + air * 70).toFixed(1)}px) scale(${(1 + air * 0.08).toFixed(3)})`;
    s.sh.style.opacity = (0.75 - air * 0.4).toFixed(3);
    s.strokes.forEach(S => { const p = oCubic(clamp((lt - S.t) / S.d)); S.el.setAttribute("stroke-dashoffset", (1 - p).toFixed(4)); });
    s.labels.forEach(Lb => { const p = clamp((lt - Lb.t) / Lb.d); Lb.el.setAttribute("width", (Lb.x + p * Lb.w).toFixed(1)); });
  },
});
