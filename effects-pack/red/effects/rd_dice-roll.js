// Dice Roll: two ivory dice are thrown in from the right, tumble, bounce and land on the red paper floor showing 6 and 5.
FX.def("rd_dice-roll", {
  name: "Dice Roll", cat: "decor",
  desc: "Two lacquered ivory dice with ink pips are thrown in from the right, tumble through the air in real 3D, bounce twice on the red paper floor with soft contact shadows and settle on six and five, then a small serif tally confirms the roll.",
  use: "Chance, luck, 'take the risk', giveaways and gambling-on-yourself moments: a tactile prop instead of a sticker.",
  needs: [],
  params: { a: 6, b: 5, word: "Eleven" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -20, 0.5], ["pv-click", 0.27, -14, -0.4], ["pv-click", 0.34, -15, -0.2], ["pv-tick", 0.46, -18, -0.4], ["pv-tick", 0.53, -19, -0.2], ["pv-tick2", 0.6, -22, -0.3], ["pv-pop", 0.7, -20, -0.5], ["pv-reverse", 1.0, -23]],
  setup(L) {
    const S = 128;
    const PIPS = { 1: [[1, 1]], 2: [[0, 0], [2, 2]], 3: [[0, 0], [1, 1], [2, 2]], 4: [[0, 0], [2, 0], [0, 2], [2, 2]],
      5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]], 6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]] };
    const faceHTML = (n) => PIPS[n].map(([c, r]) => {
      const x = 0.24 + c * 0.26, y = 0.24 + r * 0.26, d = n === 1 ? 0.2 : 0.15;
      return `<i style="position:absolute;left:${((x - d / 2) * 100).toFixed(1)}%;top:${((y - d / 2) * 100).toFixed(1)}%;width:${(d * 100).toFixed(1)}%;height:${(d * 100).toFixed(1)}%;border-radius:50%;
        background:radial-gradient(circle at 42% 38%,#3A2629 0%,#140B0D 55%,#0B0708 100%);box-shadow:inset 0 2px 3px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.5)"></i>`; }).join("");
    // faces: front, back, right, left, top, bottom (opposites sum to 7)
    const mk = (front, right, top) => {
      const map = { front, back: 7 - front, right, left: 7 - right, top, bottom: 7 - top };
      const tf = { front: `translateZ(${S / 2}px)`, back: `rotateY(180deg) translateZ(${S / 2}px)`, right: `rotateY(90deg) translateZ(${S / 2}px)`,
        left: `rotateY(-90deg) translateZ(${S / 2}px)`, top: `rotateX(90deg) translateZ(${S / 2}px)`, bottom: `rotateX(-90deg) translateZ(${S / 2}px)` };
      const wrap = el("div", "abs", L.IF);
      wrap.style.cssText = `left:0;top:0;width:${S}px;height:${S}px;perspective:1400px;`;
      const cube = el("div", "abs", wrap);
      cube.style.cssText = `left:0;top:0;width:${S}px;height:${S}px;transform-style:preserve-3d;`;
      const core = [];
      ["front", "back", "right", "left", "top", "bottom"].forEach(k => { const c = el("div", "abs", cube);
        c.style.cssText = `left:4px;top:4px;width:${S - 8}px;height:${S - 8}px;background:#D9CDB8;transform:${tf[k].replace(`${S / 2}px`, `${S / 2 - 3}px`)};`; core.push(c); });
      const faces = {};
      Object.keys(tf).forEach(k => {
        const f = el("div", "abs", cube);
        f.style.cssText = `left:0;top:0;width:${S}px;height:${S}px;border-radius:24px;transform:${tf[k]};backface-visibility:hidden;-webkit-backface-visibility:hidden;
          background:radial-gradient(130% 130% at 30% 22%,#FFFDF8 0%,#F3EDE2 45%,#E2D8C6 100%);box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),inset 0 -6px 14px rgba(120,90,60,.18);overflow:hidden;`;
        f.innerHTML = faceHTML(map[k]) + `<b style="position:absolute;inset:0;background:#2A060B;opacity:0"></b>`;
        faces[k] = { el: f, shade: f.querySelector("b"), tf: tf[k] };
      });
      const sh = el("div", "abs", L.IF);
      sh.style.cssText = `left:0;top:0;width:${S * 1.6}px;height:${S * 0.42}px;border-radius:50%;background:radial-gradient(closest-side,rgba(20,0,4,.9) 20%,rgba(20,0,4,0));`;
      L.IF.insertBefore(sh, L.IF.firstChild);
      return { wrap, cube, faces, sh };
    };
    const dA = mk(this.params.a, 3, 2), dB = mk(this.params.b, 1, 3);
    const tally = el("div", "abs", L.OV);
    tally.style.cssText = "left:72px;top:1352px;white-space:nowrap;";
    tally.innerHTML = `<div style="font:500 22px/1 var(--mono);letter-spacing:.24em;color:var(--muted);text-transform:uppercase;display:flex;align-items:center;gap:14px"><span style="display:inline-block;width:40px;height:1px;background:var(--champagne)"></span>Roll · ${this.params.a} + ${this.params.b}</div>
      <div style="font:italic 400 84px/1 var(--serif);color:var(--ivory);margin-top:12px;letter-spacing:-.01em">${this.params.word}<span style="color:var(--champagne)">.</span></div>`;
    return { S, dA, dB, tally };
  },
  frame(k, L, s) {
    const S = s.S;
    const LV = [-0.35, -0.6, 0.8]; const ln = Math.hypot(...LV); const LN = LV.map(v => v / ln);
    const ex = k.out(0.2, iCubic);
    const die = (d, delay, x0, x1, ground, spinZ, spinX, yaw) => {
      const t = k.lt - delay;
      if (t < 0) { d.wrap.style.opacity = 0; d.sh.style.opacity = 0; return; }
      // flight: x eases in, height = fall + two decaying bounces
      const px = oCubic(clamp(t / 0.62));
      const x = lerp(x0, x1, px);
      let h;
      if (t < 0.26) { const u = t / 0.26; h = 420 * (1 - u * u); }
      else if (t < 0.44) { const u = (t - 0.26) / 0.18; h = 95 * 4 * u * (1 - u); }
      else if (t < 0.56) { const u = (t - 0.44) / 0.12; h = 26 * 4 * u * (1 - u); }
      else h = 0;
      const y = ground - S - h;
      // tumbling: rolls toward the left, decelerating to rest on whole quarter turns
      const rp = oCubic(clamp(t / 0.6));
      const rz = -spinZ * (1 - rp), rx = spinX * (1 - rp);
      const tf = `rotateX(-24deg) rotateY(${yaw}deg) rotateZ(${rz.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
      const exS = 1 - ex * 0.25;
      d.wrap.style.transform = `translate(${x.toFixed(1)}px, ${(y + ex * 40).toFixed(1)}px) scale(${exS.toFixed(3)})`;
      d.wrap.style.opacity = (clamp(t / 0.05) * (1 - ex)).toFixed(3);
      d.wrap.style.filter = ex > 0.02 ? `blur(${(ex * 6).toFixed(2)}px)` : "none";
      d.cube.style.transform = tf;
      // per-face light
      const M = new DOMMatrix(tf);
      Object.values(d.faces).forEach(f => {
        const FM = M.multiply(new DOMMatrix(f.tf));
        const o = FM.transformPoint(new DOMPoint(0, 0, 0)), n = FM.transformPoint(new DOMPoint(0, 0, 1));
        let nx = n.x - o.x, ny = n.y - o.y, nz = n.z - o.z; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        const dot = Math.max(0, nx * LN[0] + ny * LN[1] + nz * LN[2]);
        f.shade.style.opacity = (0.42 * (1 - dot)).toFixed(3);
      });
      // contact shadow: tighter and darker as it lands
      const lift = clamp(h / 420);
      const shS = 1 - 0.45 * lift;
      d.sh.style.transform = `translate(${(x + S / 2 - S * 0.62 + S * 0.16).toFixed(1)}px, ${(ground - S * 0.24 + ex * 30).toFixed(1)}px) scale(${shS.toFixed(3)}, ${shS.toFixed(3)})`;
      d.sh.style.opacity = ((0.95 - 0.6 * lift) * clamp(t / 0.1) * (1 - ex)).toFixed(3);
    };
    die(s.dA, 0.0, 1180, 92, 1668, 720, 450, 16);
    die(s.dB, 0.07, 1260, 286, 1636, 810, 360, -14);
    const ta = clamp((k.lt - 0.66) / 0.3);
    const tE = oExpo(ta) * (1 - ex);
    fx(s.tally, tE, (1 - oExpo(ta)) * 6, `translateY(${((1 - oExpo(ta)) * 22).toFixed(1)}px)`);
  },
});
