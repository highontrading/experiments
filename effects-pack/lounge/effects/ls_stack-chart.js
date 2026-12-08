// Stack Chart: books drop one by one onto the front of the sideboard behind him, growing three stacks into a stacked
// bar chart; serif values count up above each stack and year labels sit on the walnut front. The tallest is topped in amber.
FX.def("ls_stack-chart", {
  name: "Stack Chart", cat: "data",
  desc: "Books drop one by one onto the sideboard behind him and grow three stacks into a bar chart, with serif values counting up above each stack, year labels on the walnut front and an amber book crowning the tallest.",
  use: "Growth over time, reading or learning stats, comparisons of three things, or any 'it adds up' number beat.",
  needs: ["cut"],
  params: { stacks: [["READ", 46], ["SKIMMED", 31], ["UNREAD", 18]] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-tick", 0.06, -22, -0.3], ["pv-tick2", 0.12, -22, 0.4], ["pv-tick", 0.18, -22, 0.6], ["pv-tick2", 0.24, -22, -0.3], ["pv-tick", 0.3, -22, 0.4], ["pv-tick2", 0.36, -22, -0.3], ["pv-tick", 0.42, -22, 0.4], ["pv-thump", 0.6, -18, -0.3], ["pv-chime", 0.64, -22, -0.3], ["pv-reverse", 0.96, -22, 0]],
  setup(L) {
    const P = this.params, BASE = 934;
    // stacks in front of the real objects: left of his head, and right of it (in front of the record player / lamp base)
    const COLS = [{ x0: 812, x1: 938, n: 4, lamp: 805 }, { x0: 650, x1: 790, n: 6, lamp: 805 }, { x0: 300, x1: 452, n: 9, lamp: 180 }];
    const PAL = ["#6F8160", "#E4D5BC", "#3A2C20", "#B4C29C", "#8A5A34", "#F1E6D2", "#55664A", "#A0784A", "#2B2219", "#CBB894"];
    const r = rng(808);
    const books = [];
    const cols = COLS.map((C, ci) => {
      const sh = el("div", "abs", L.IB);
      const dir = (C.x0 + C.x1) / 2 < C.lamp ? -1 : 1;
      sh.style.cssText = `left:${C.x0 + dir * 16}px;width:${C.x1 - C.x0}px;bottom:${1920 - BASE + 6}px;height:0;background:rgba(30,14,4,.5);filter:blur(9px);border-radius:6px;`;
      let y = BASE;
      const list = [];
      for (let i = 0; i < C.n; i++) {
        const h = 22 + Math.floor(r() * 12), w = (C.x1 - C.x0) - Math.floor(r() * 26), x = C.x0 + Math.floor(r() * ((C.x1 - C.x0) - w + 1));
        y -= h;
        const top = ci === 2 && i === C.n - 1;
        const col = top ? "#FF9A3C" : PAL[Math.floor(r() * PAL.length)];
        const light = (C.x0 + C.x1) / 2 > C.lamp ? "90deg" : "270deg";
        const b = el("div", "abs", L.IB);
        b.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:3px 4px 4px 3px;
          background:linear-gradient(180deg,rgba(255,240,215,.22),rgba(255,240,215,0) 40%,rgba(20,10,3,.25)),linear-gradient(${light},rgba(255,230,190,.18),rgba(20,10,3,.22)),${col};
          box-shadow:0 2px 3px rgba(20,10,3,.45);`;
        const lightCol = ["#E4D5BC", "#F1E6D2", "#B4C29C", "#CBB894", "#FF9A3C"].includes(col);
        const foil = lightCol ? "rgba(60,36,14,.55)" : "rgba(227,196,142,.8)";
        b.innerHTML = `<div style="position:absolute;left:10px;top:3px;bottom:3px;width:2px;background:${foil}"></div>
          <div style="position:absolute;right:10px;top:3px;bottom:3px;width:2px;background:${foil}"></div>
          <div style="position:absolute;left:${24 + Math.floor(r() * 20)}px;top:${Math.floor(h / 2) - 2}px;width:${30 + Math.floor(r() * 40)}px;height:3px;border-radius:2px;background:${foil}"></div>`;
        list.push({ b, y, h, ci, i });
      }
      const top = y;
      const lab = el("div", "abs", L.IB);
      lab.style.cssText = `left:${C.x0 - 30}px;width:${C.x1 - C.x0 + 60}px;top:${top - 76}px;text-align:center;`;
      lab.innerHTML = `<div class="v" style="font:400 62px/1 var(--serif);color:${ci === 2 ? "var(--amber)" : "var(--ivory)"};text-shadow:0 2px 14px rgba(20,10,3,.7)">0</div>`;
      const yr = el("div", "abs", L.IB);
      yr.style.cssText = `left:${C.x0}px;width:${C.x1 - C.x0}px;top:${BASE + 14}px;text-align:center;font:500 20px var(--mono);letter-spacing:.16em;color:rgba(246,238,223,.82);text-shadow:0 1px 6px rgba(20,10,3,.8)`;
      yr.textContent = P.stacks[2 - ci][0];
      return { C, sh, list, lab, v: lab.querySelector(".v"), yr, top, val: P.stacks[2 - ci][1] };
    });
    // drop order: round robin across stacks, tallest last to finish
    const order = [];
    for (let i = 0; i < 9; i++) cols.forEach(c => { if (c.list[i]) order.push(c.list[i]); });
    order.forEach((o, j) => { o.t = 0.05 + j * 0.03; });
    return { cols, order, BASE };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, d = k.d;
    const ex = clamp((lt - (d - 0.24)) / 0.22);
    s.order.forEach((o, j) => {
      const u = lt - o.t;
      const out = iCubic(clamp((ex - (1 - j / s.order.length) * 0.4) / 0.5));
      const on = u > 0 && out < 1;
      vis(o.b, on);
      if (!on) return;
      const T = 0.13;
      let y;
      if (u < T) y = -180 * (1 - (u / T) * (u / T));
      else { const v = clamp((u - T) / 0.08); y = -8 * 4 * v * (1 - v); }
      const sq = u > T && u < T + 0.05 ? 1 - (u - T) / 0.05 : 0;
      o.b.style.transform = `translateY(${(y - out * 60).toFixed(1)}px) scaleY(${(1 - 0.12 * sq).toFixed(3)}) rotate(${(u < T ? (1 - u / T) * (j % 2 ? 4 : -4) : 0).toFixed(2)}deg)`;
      o.b.style.transformOrigin = "50% 100%";
      o.b.style.opacity = (Math.min(1, u / 0.04) * (1 - out)).toFixed(3);
    });
    s.cols.forEach((c, ci) => {
      const landed = c.list.filter(o => lt - o.t > 0.13).length;
      const frac = landed / c.list.length;
      const h = c.list.slice(0, landed).reduce((a, o) => a + o.h, 0);
      const out = oCubic(ex);
      c.sh.style.height = h + "px";
      c.sh.style.opacity = (0.8 * (1 - out)).toFixed(3);
      const vt = landed ? c.list[landed - 1].y : s.BASE;
      const la = clamp(landed / 1.5);
      c.lab.style.top = (vt - 76).toFixed(1) + "px";
      fx(c.lab, la * (1 - out), 0, `translateY(${(-out * 30).toFixed(1)}px)`);
      txt(c.v, String(Math.round(c.val * frac)));
      if (ci === 2 && frac >= 1) c.v.style.transform = `scale(${(1 + 0.15 * Math.sin(Math.PI * clamp((lt - c.list[c.list.length - 1].t - 0.13) / 0.25))).toFixed(3)})`;
      fx(c.yr, oCubic(clamp((lt - 0.1) / 0.25)) * (1 - out), 0);
    });
  },
});
