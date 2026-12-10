// News Ticker: a refined broadcast lower third: ivory headline slab, ink crawl with a champagne LIVE tag.
FX.def("rd_news-ticker", {
  name: "News Ticker", cat: "ui",
  desc: "A refined broadcast lower third slides in under him: an ivory headline slab in serif, an ink crawl of headlines and a champagne LIVE tag with a pulsing dot.",
  use: "Announcements, launches, hot takes and 'breaking' moments: frame any line as live news.",
  needs: [],
  params: { headline: "Man in white tee <i>refuses</i> to leave the set", kicker: "Rouge Noir · Live from the studio",
    crawl: ["Crimson wall declared this season's colour", "Sunglasses stay on indoors, sources confirm", "Wallet chain sales up 400%", "Studio reports total stillness"] },
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -15, -0.3], ["pv-pop", 0.1, -18], ["pv-tick2", 0.18, -22, 0.2], ["pv-whoosh", 1.06, -21, 0.3]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:1262px;width:1080px;height:260px;";
    // headline slab (ivory paper) that rises out from behind the crawl
    const clipH = el("div", "abs", root);
    clipH.style.cssText = "left:60px;top:0;width:880px;height:150px;overflow:hidden;";
    const slab = el("div", "abs paper", clipH);
    slab.style.cssText += ";left:0;top:0;width:880px;height:150px;border-radius:4px 4px 0 0;padding:22px 34px 0 34px;box-shadow:none;";
    slab.innerHTML = `<div style="font:500 20px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:#7A1420;display:flex;align-items:center;gap:14px"><span style="width:28px;height:2px;background:#7A1420"></span>${P.kicker}</div>
      <div class="hl" style="font:400 62px/1.25 var(--serif);letter-spacing:-.012em;color:var(--ink);white-space:nowrap;margin-top:6px">${P.headline}</div>`;
    // crawl bar: ink lacquer with a champagne LIVE cap
    const bar = el("div", "abs", root);
    bar.style.cssText = "left:60px;top:150px;width:960px;height:78px;background:linear-gradient(180deg,#160709,#0B0708);box-shadow:0 26px 60px rgba(20,0,4,.55);overflow:hidden;transform-origin:0 50%;border-radius:0 0 4px 0";
    const cap = el("div", "abs", bar);
    cap.style.cssText = "left:0;top:0;width:150px;height:78px;background:var(--champagne);display:flex;align-items:center;justify-content:center;gap:12px;font:700 24px var(--mono);letter-spacing:.2em;color:var(--ink);z-index:2";
    cap.innerHTML = `<span class="pd" style="width:11px;height:11px;border-radius:50%;background:#7A1420"></span>LIVE`;
    const shade = el("div", "abs", bar);
    shade.style.cssText = "left:150px;top:0;width:60px;height:78px;background:linear-gradient(90deg,#0B0708,transparent);z-index:1";
    const crawl = el("div", "abs", bar);
    crawl.style.cssText = "left:170px;top:0;height:78px;display:flex;align-items:center;white-space:nowrap;font:600 30px var(--sans);letter-spacing:.005em;color:var(--ivory)";
    const items = [...P.crawl, ...P.crawl];
    crawl.innerHTML = items.map(t => `<span>${t}</span><span style="display:inline-block;width:8px;height:8px;margin:0 30px;transform:rotate(45deg);background:var(--faint)"></span>`).join("");
    const clock = el("div", "abs", root);
    clock.style.cssText = "left:60px;top:240px;font:500 20px var(--mono);letter-spacing:.22em;color:var(--muted);white-space:nowrap";
    return { root, clipH, slab, bar, cap, pd: cap.querySelector(".pd"), crawl, clock, hl: slab.querySelector(".hl") };
  },
  frame(k, L, s) {
    // entry: the crawl wipes in from the left edge, the slab rises from behind it, the cap springs
    const wipe = oExpo(clamp(k.lt / 0.3));
    const ex = k.out(0.2, iCubic);
    s.bar.style.clipPath = `inset(0 ${((1 - wipe) * 100).toFixed(2)}% 0 0)`;
    s.bar.style.transform = `translateX(${(ex * -40).toFixed(1)}px)`;
    s.bar.style.opacity = (1 - ex).toFixed(3);
    const rise = spring(k.lt - 0.08, 0.78, 15);
    const sink = ioCubic(clamp((k.lt - (k.d - 0.24)) / 0.2));
    s.slab.style.transform = `translateY(${((1 - rise) * 150 + sink * 150).toFixed(1)}px)`;
    const cs = spring(k.lt - 0.04, 0.55, 20);
    s.cap.style.transform = `scale(${(0.6 + 0.4 * cs).toFixed(3)})`;
    s.cap.style.opacity = clamp(cs * 2).toFixed(3);
    // LIVE dot breathes
    const pulse = 0.5 + 0.5 * Math.cos(k.lt * Math.PI * 2 / 0.55);
    s.pd.style.opacity = (0.35 + 0.65 * pulse).toFixed(3);
    s.pd.style.boxShadow = `0 0 0 ${(4 * (1 - pulse)).toFixed(1)}px rgba(122,20,32,.25)`;
    // crawl: constant broadcast speed (eased in so it never pops)
    const x = 180 - (k.lt * 420 + 60 * oCubic(clamp(k.lt / 0.3)));
    s.crawl.style.transform = `translateX(${x.toFixed(1)}px)`;
    // little timecode under the bar
    const sec = 4 + Math.floor(k.lt * 30) / 30;
    txt(s.clock, `21:0${Math.floor(sec)} CET  ·  CH 04  ·  ${(k.lt * 30 | 0).toString().padStart(2, "0")}F`);
    const ca = k.env(0.4, 0.16);
    fx(s.clock, ca * 0.9, 0, `translateY(${((1 - ca) * 10).toFixed(1)}px)`);
    // the camera drifts up a hair to make room
    L.cam({ y: -10 * ioSine(k.env(0.4, 0.3)) });
  },
});
