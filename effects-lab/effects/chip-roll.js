// Chip Roll: two rows of glass tag chips roll in on 3D carousel drums (opposite directions), settle with a spring,
// and one chip locks centre-front and gets selected with an ember dot, before the drums spin away.
FX.def("chip-roll", {
  name: "Chip Roll", cat: "decor",
  desc: "Two rows of glass tag chips roll in on 3D carousel drums in opposite directions, settle with a spring, and one tag locks centre-front and lights up as selected.",
  use: "Topics, skills, features or hashtags: list the themes of a video in a tactile, premium way.",
  needs: [],
  // tags / hashtags: list (or comma-separated text), about 5-12 each; pick: the top-row tag that gets selected (none if not in tags)
  params: { tags: ["Color grade", "Sound design", "Motion", "Typography", "AI cut-out", "Pacing", "Story", "Lighting", "Framing", "Rhythm"], pick: "Motion",
    hashtags: ["#reels", "#edit", "#vibefx", "#motion", "#studio", "#cinematic", "#type", "#grade", "#sound", "#cut"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, 0.4], ["pv-swipe", 0.08, -19, -0.4], ["pv-tick", 0.22, -24, 0.2], ["pv-tick2", 0.3, -24, -0.2], ["pv-click", 0.5, -16], ["pv-glow", 0.52, -21], ["pv-whoosh", 0.96, -20]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const list = (v) => (Array.isArray(v) ? v : String(v).split(",")).map(t => String(t).trim()).filter(Boolean);
    const tags = list(P.tags), hashtags = list(P.hashtags);
    const pk = String(P.pick).trim().toLowerCase();
    const rows = [
      { y: 1320, tags, dir: 1, pick: tags.findIndex(t => t.toLowerCase() === pk) },
      { y: 1456, tags: hashtags, dir: -1, pick: -1 },
    ];
    const R = 560;
    rows.forEach((row, ri) => {
      const stage = el("div", "abs", L.OV);
      stage.style.cssText = `left:0;top:${row.y}px;width:1080px;height:100px;perspective:1700px;perspective-origin:540px 50px;`;
      const drum = el("div", "abs", stage);
      drum.style.cssText = "left:540px;top:50px;width:0;height:0;transform-style:preserve-3d;";
      row.stage = stage; row.drum = drum;
      let acc = 0;
      row.chips = row.tags.map((t, i) => {
        const c = el("div", "abs", drum);
        const big = ri === 0;
        c.style.cssText = `left:0;top:0;white-space:nowrap;display:flex;align-items:center;gap:12px;border-radius:999px;backface-visibility:hidden;` +
          `padding:${big ? "20px 34px" : "14px 26px"};font:${big ? "600 38px var(--sans)" : "500 26px var(--mono)"};letter-spacing:${big ? "-.005em" : ".06em"};` +
          `color:${big ? "var(--ivory)" : "var(--muted)"};background:rgba(18,18,20,.66);border:1px solid var(--hair);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);box-shadow:0 14px 34px rgba(0,0,0,.45);`;
        c.innerHTML = (i === row.pick ? `<span class="pk" style="width:12px;height:12px;border-radius:50%;background:var(--ember);box-shadow:0 0 14px var(--ember);display:none"></span>` : "") + `<span>${esc(t)}</span>`;
        return { c, t, i };
      });
      row.R = R - ri * 30;
    });
    return { rows };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    s.rows.forEach((row, ri) => {
      // measure chip widths (fonts are ready by render time) and lay them around the drum
      if (!row.ang) { let acc = 0; row.ang = row.chips.map(({ c }) => { const w = c.offsetWidth || 200; const a = (acc + w / 2) / row.R; acc += w + 16; c.dataset.w = w; c.dataset.h = c.offsetHeight; return a; }); row.span = acc / row.R; }
      // roll in on a spring from far round the drum, slow drift, spin away at the end
      const sp = spring(lt - ri * 0.05, 0.6, 13);
      const ex = iCubic(clamp((lt - (d - 0.24)) / 0.24));
      const pick = row.pick >= 0 ? row.pick : Math.floor((row.chips.length - 1) / 2);   // no pick: centre the middle chip (4 of 10)
      const base = -row.ang[pick];                                   // puts the picked chip front-centre
      const phi = base + row.dir * ((1 - sp) * 2.2 + (lt - 0.6) * 0.14 + ex * 1.6);
      row.chips.forEach(({ c, i }) => {
        const a = row.ang[i] + phi;
        const w = +c.dataset.w, h = +c.dataset.h;
        c.style.transform = `translate(${(-w / 2).toFixed(1)}px,${(-h / 2).toFixed(1)}px) translateZ(${-row.R}px) rotateY(${(a * 180 / Math.PI).toFixed(3)}deg) translateZ(${row.R}px)`;
        const facing = Math.cos(a);
        c.style.filter = `brightness(${(0.45 + 0.55 * clamp(facing)).toFixed(3)})`;
        c.style.opacity = (clamp((facing - 0.12) / 0.4) * clamp(lt / 0.08 - ri * 0.5) * (1 - ex)).toFixed(3);
      });
      // selection on the top row
      if (row.pick >= 0) {
        const sel = lt > 0.5 && ex < 0.5;
        const ch = row.chips[row.pick].c, pk = ch.querySelector(".pk");
        ch.style.background = sel ? "var(--ivory)" : "rgba(18,18,20,.66)"; ch.style.color = sel ? "var(--ink)" : "var(--ivory)";
        pk.style.display = sel ? "inline-block" : "none";
        const bump = 1 + 0.08 * Math.sin(clamp((lt - 0.5) / 0.14) * Math.PI);
        ch.style.transform += ` scale(${bump.toFixed(3)})`;
      }
    });
  },
});
