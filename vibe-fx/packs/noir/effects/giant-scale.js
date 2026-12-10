// Giant Scale: he grows to giant size from the floor up, the room stays put and falls back, a height ruler reads out.
FX.def("giant-scale", {
  name: "Giant Scale", cat: "person",
  desc: "The speaker swells to giant size from the floor up on a heavy spring while the empty room stays put and falls back, the camera shudders on landing and a height ruler clocks them at 21 m.",
  use: "Big claims, 'level up' moments and openers: whenever the subject should suddenly feel larger than the room.",
  needs: ["cut", "plate", "head"],
  params: { peak: 21 },   // metres shown on the height gauge at full size (gauge marker tops out at 30)
  pre: 0.0, post: 0.1,
  sfx: [["pv-riser", 0.0, -22], ["pv-whoosh", 0.04, -17], ["pv-thump", 0.24, -10], ["pv-tick2", 0.3, -22, -0.5], ["pv-reverse", 0.98, -20]],
  setup(L) {
    // vertical height ruler on the left (free space x 60-260)
    const rul = el("div", "abs", L.OV);
    rul.style.cssText = "left:92px;top:0;width:200px;height:1920px;";
    let ticks = "";
    // gauge: 0 m at y 1380, 30 m at y 380 (one tick per metre)
    for (let i = 0; i <= 30; i++) {
      const y = 1380 - i * 1000 / 30, maj = i % 5 === 0;
      ticks += `<div style="position:absolute;left:0;top:${y.toFixed(1)}px;width:${maj ? 30 : 14}px;height:2px;background:${maj ? "var(--muted)" : "var(--faint)"}"></div>`;
      if (maj) ticks += `<div style="position:absolute;left:42px;top:${(y - 12).toFixed(1)}px;font:500 20px var(--mono);letter-spacing:.12em;color:var(--faint)">${i}</div>`;
    }
    rul.innerHTML = `<div style="position:absolute;left:0;top:380px;width:2px;height:1002px;background:var(--hair)"></div>${ticks}`;
    const mk = el("div", "abs", L.OV);
    mk.style.cssText = "left:85px;top:0;width:120px;height:2px;";
    mk.innerHTML = `<div style="position:absolute;left:0;top:-1px;width:110px;height:3px;background:linear-gradient(90deg,var(--ember),rgba(255,90,31,0))"></div>
      <div style="position:absolute;left:0;top:-7px;width:16px;height:16px;border-radius:50%;background:var(--ember);box-shadow:0 0 22px var(--ember)"></div>`;
    const rd = el("div", "abs", L.OV);
    rd.style.cssText = "left:92px;top:1430px;white-space:nowrap;";
    rd.innerHTML = `<div class="label" style="font-size:20px;color:var(--muted)">HEIGHT</div>
      <div class="v" style="font:400 88px/1 var(--serif);color:var(--ivory);letter-spacing:-.02em;margin-top:6px"></div>`;
    return { rul, mk, rd, v: rd.querySelector(".v"), peak: +this.params.peak || 21 };
  },
  frame(k, L, s) {
    L.hud("min");                       // his head rises into the title area
    const [hx] = k.head;
    const ex = k.out(0.24, ioCubic);
    const g = spring(k.lt - 0.03, 0.5, 11);          // heavy spring growth with overshoot
    const creep = 0.02 * clamp((k.lt - 0.35) / 0.6); // keeps growing slowly during the hold
    const sc = 1 + (0.17 * g + creep) * (1 - ex);
    const grow = (sc - 1) / 0.19;                    // ~0..1
    // remove him from the room, draw the cut-out scaled from the floor line (bottom of frame)
    L.video({ hide: true });
    L.plate(true, `brightness(${(1 - 0.18 * clamp(grow)).toFixed(3)}) blur(${(1.6 * clamp(grow)).toFixed(2)}px)`);
    const ax = hx - 540;
    L.cut(true, { transform: `translate(${ax.toFixed(1)}px,960px) scale(${sc.toFixed(5)}) translate(${(-ax).toFixed(1)}px,-960px)`,
      filter: `drop-shadow(0 30px 60px rgba(0,0,0,${(0.5 * clamp(grow)).toFixed(3)}))` });
    if (ex >= 0.999) { L.cut(false); L.plate(false); L.video({ hide: false }); }
    // landing shudder: decaying shake when the spring first peaks
    const sh = k.lt - 0.22;
    if (sh > 0 && ex < 1) {
      const a = Math.exp(-sh * 9) * 7 * (1 - ex);
      L.cam({ y: Math.sin(sh * 70) * a, x: Math.sin(sh * 53 + 1) * a * 0.4 });
    }
    // ruler + marker at the top of his head
    const ea = k.env(0.18, 0.2);
    fx(s.rul, ea * 0.95, 0, `translateY(${((1 - ea) * 24).toFixed(1)}px)`);
    const peak = s.peak;
    const hgt = 1.86 + (peak - 1.86) * Math.max(0, sc - 1) / 0.19;
    const my = 1380 - Math.min(hgt, 30) * 1000 / 30;
    fx(s.mk, ea, 0, `translateY(${(my + (1 - ea) * 24).toFixed(1)}px)`);
    s.v.innerHTML = `${hgt.toFixed(1)}<span style="font:500 26px var(--mono);letter-spacing:.14em;color:var(--ember);margin-left:10px">M</span>`;
    fx(s.rd, ea, 0, `translateY(${((1 - ea) * 20).toFixed(1)}px)`);
  },
});
