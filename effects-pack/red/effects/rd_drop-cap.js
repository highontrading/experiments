// Drop Cap: an ivory book page slides up over the floor; a giant illuminated initial in gold foil on a lacquer tile
// drops onto its corner, breaking out above the page, and the paragraph typesets itself line by line beside it.
FX.def("rd_drop-cap", {
  name: "Drop Cap", cat: "text",
  desc: "An ivory book page slides up over the floor as a giant gold-foil initial on a lacquer tile drops onto its corner, breaking out above the page, and the paragraph typesets itself line by line beside it.",
  use: "Storytelling openers, quotes and 'chapter one' moments: turns a line of voice-over into a page from a beautifully set book.",
  needs: [],
  params: { cap: "R", lines: "ed is not a colour here; it is|a temperature. He stands in it|the way some men stand in|weather: unhurried, certain, already part of the room.|The light keeps its distance, the wall keeps its secrets,|and the camera learns to wait. Everything else, as they|say in the trade, is merely a matter of detail.", folio: "Chapter I · Rouge" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-thump", 0.14, -14], ["pv-typing", 0.24, -24], ["pv-shimmer", 0.62, -21], ["pv-whoosh", 1.02, -22]],
  setup(L) {
    const P = this.params, lines = P.lines.split("|");
    const page = el("div", "abs paper", L.OV);
    page.style.cssText += ";left:84px;top:1120px;width:872px;height:446px;border-radius:4px;transform-origin:50% 100%;" +
      "background:linear-gradient(180deg,#F5F1E8,#ECE5D8);box-shadow:0 30px 70px rgba(20,0,4,.55),0 8px 20px rgba(20,0,4,.35);";
    const rows = lines.map((t, i) => {
      const beside = i < 3;
      const d = el("div", "abs", page);
      const top = beside ? 28 + i * 48 : 186 + (i - 3) * 48;
      const left = beside ? 382 : 40, w = beside ? 450 : 792;
      const last = i === lines.length - 1;
      d.style.cssText = `left:${left}px;top:${top}px;width:${w}px;height:48px;overflow:hidden;white-space:nowrap;font:400 38px/48px var(--serif);color:#1A0E10;text-align:${last ? "left" : "justify"};text-align-last:${last ? "left" : "justify"};`;
      if (i === 0) { const m = t.match(/^(\S+\s\S+\s\S+)(.*)$/);
        d.innerHTML = `<span style="font-variant:small-caps;letter-spacing:.06em">${m ? m[1] : t}</span>${m ? m[2] : ""}`; }
      else d.textContent = t;
      return d;
    });
    const folio = el("div", "abs", page);
    folio.style.cssText = "left:40px;right:40px;top:404px;display:flex;justify-content:space-between;font:500 18px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:rgba(26,14,16,.5);";
    folio.innerHTML = `<span>${P.folio}</span><span>— 07 —</span>`;
    // the illuminated initial: lacquer tile, double champagne rule, corner fleurons, gold-foil letter
    const cap = el("div", "abs", L.OV);
    cap.style.cssText = "left:116px;top:972px;width:318px;height:318px;transform-origin:50% 50%;";
    cap.innerHTML = `<div style="position:absolute;inset:0;border-radius:4px;background:radial-gradient(120% 120% at 30% 20%,#8E1B27 0%,#6E101B 45%,#3A0810 100%);box-shadow:0 26px 60px rgba(20,0,4,.6),0 6px 16px rgba(20,0,4,.4)"></div>
      <div style="position:absolute;inset:12px;border:1.5px solid rgba(230,207,159,.85)"></div>
      <div style="position:absolute;inset:19px;border:1px solid rgba(230,207,159,.4)"></div>
      <svg style="position:absolute;inset:0" width="318" height="318" viewBox="0 0 318 318"><g fill="none" stroke="#E6CF9F" stroke-width="1.4" opacity=".9">
        ${[[34, 34, 1, 1], [284, 34, -1, 1], [34, 284, 1, -1], [284, 284, -1, -1]].map(([x, y, sx, sy]) =>
          `<path d="M${x} ${y + sy * 26} C${x} ${y + sy * 8} ${x + sx * 8} ${y} ${x + sx * 26} ${y} M${x + sx * 8} ${y + sy * 8} m${sx * 4} 0 a4 4 0 1 0 0.1 0"/>`).join("")}
        </g></svg>
      <div class="L" style="position:absolute;left:0;top:-10px;width:318px;text-align:center;font:400 330px/318px var(--serif);
        background:linear-gradient(115deg,#A9803F 0%,#E6CF9F 30%,#FFF6DD 42%,#E6CF9F 52%,#B8955C 75%,#8C6A3A 100%);background-size:300% 100%;
        -webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(20,0,4,.35))">${P.cap}</div>`;
    return { page, rows, folio, cap, L: cap.querySelector(".L") };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    // page rises and settles
    const a = spring(lt + 0.02, 0.8, 12);
    fx(s.page, clamp((lt + 0.02) / 0.07) * (1 - ex), ex * 6, `translateY(${((1 - a) * 160 + ex * 100).toFixed(1)}px) rotate(${((1 - a) * 1.2).toFixed(3)}deg)`);
    // the initial drops onto the corner with weight
    const c = spring(lt - 0.08, 0.62, 15);
    const co = clamp((lt - 0.08) / 0.08);
    fx(s.cap, co * (1 - ex), (1 - co) * 6 + ex * 8, `translateY(${((1 - c) * -90 + ex * 100).toFixed(1)}px) scale(${(1 + (1 - c) * 0.18).toFixed(4)}) rotate(${((1 - c) * -3).toFixed(3)}deg)`);
    // foil glint sweeps across the letter
    const g = ioSine(clamp((lt - 0.5) / 0.5));
    s.L.style.backgroundPosition = `${lerp(100, 0, g).toFixed(2)}% 0`;
    // the paragraph typesets line by line (soft wipe)
    s.rows.forEach((r, i) => {
      const p = ioCubic(clamp((lt - 0.2 - i * 0.065) / 0.22));
      const edge = p * 110;
      r.style.webkitMaskImage = r.style.maskImage = `linear-gradient(90deg,#000 ${(edge - 10).toFixed(1)}%,transparent ${edge.toFixed(1)}%)`;
      r.style.transform = `translateY(${((1 - p) * 6).toFixed(1)}px)`;
    });
    s.folio.style.opacity = clamp((lt - 0.55) / 0.2).toFixed(3);
    L.video({ filter: `brightness(${(1 - 0.1 * k.env(0.25, 0.2)).toFixed(3)})` });
  },
});
