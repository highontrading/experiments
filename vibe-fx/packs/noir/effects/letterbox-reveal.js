// Letterbox Reveal: black bars close to a 2.39:1 scope frame around his face, a film title sets in the bar, an anamorphic streak passes, then the frame opens.
FX.def("letterbox-reveal", {
  name: "Letterbox Reveal", cat: "camera",
  desc: "Pure black bars glide in to a 2.39:1 anamorphic frame while the camera tilts up to hold their face in scope, a widely tracked serif film title sets in letter by letter in the lower bar, an anamorphic light streak drifts across, then the bars part to reveal the full frame again.",
  use: "Openers, closers and 'main character' moments: any time the edit should suddenly feel like a film.",
  needs: ["head"],
  params: { title: "The Quiet *One*", kicker: "A VIBE FX PICTURE" },   // *word* = italic
  pre: 0.02, post: 0.0,
  sfx: [["pv-whoosh", 0.0, -16], ["pv-thump", 0.4, -12], ["pv-pad", 0.45, -20], ["pv-shimmer", 0.7, -24], ["pv-reverse", 1.22, -19]],
  setup(L) {
    const top = el("div", "abs", L.OV), bot = el("div", "abs", L.OV);
    [top, bot].forEach(b => b.style.cssText = "left:-20px;width:1120px;height:900px;background:#000;");
    top.style.top = "-900px"; bot.style.top = "1920px";
    const P = this.params;
    const kick = el("div", "abs", L.OV); kick.textContent = P.kicker;
    kick.style.cssText = "left:0;width:1080px;top:1262px;text-align:center;font:500 22px var(--mono);letter-spacing:.5em;color:var(--muted);white-space:nowrap";
    const title = el("div", "abs serif", L.OV);
    title.style.cssText = "left:0;width:1080px;top:1300px;text-align:center;font-size:124px;line-height:1.1;letter-spacing:.06em;color:var(--ivory);white-space:nowrap";
    const chars = [];
    String(P.title).trim().split(/\s+/).forEach((w, wi) => {
      const it = w.startsWith("*"); const t = w.replace(/\*/g, "");
      if (wi) { const sp = el("span", "", title); sp.innerHTML = "&nbsp;"; sp.style.display = "inline-block"; }
      [...t].forEach(c => { const s = el("span", "", title); s.textContent = c; s.style.display = "inline-block"; if (it) s.style.fontStyle = "italic"; chars.push(s); });
    });
    const meta = el("div", "abs", L.OV);
    meta.style.cssText = "left:72px;right:72px;top:650px;display:flex;justify-content:space-between;align-items:center;font:500 22px var(--mono);letter-spacing:.22em;color:var(--muted);white-space:nowrap";
    meta.innerHTML = `<span style="display:flex;align-items:center;gap:14px"><span class="dot"></span><span style="color:var(--ivory)">SCOPE</span>2.39 : 1</span><span>35MM · T1.8</span>`;
    const flare = el("div", "abs", L.OV);
    flare.style.cssText = "left:0;top:0;width:1400px;height:60px;margin:-30px 0 0 -700px;mix-blend-mode:screen;" +
      "background:radial-gradient(50% 50% at 50% 50%,rgba(255,236,214,.55),rgba(255,236,214,.12) 30%,rgba(255,236,214,0) 70%);filter:blur(2px)";
    const core = el("div", "", flare); core.style.cssText = "position:absolute;left:10%;right:10%;top:29px;height:2px;background:linear-gradient(90deg,rgba(255,240,224,0),rgba(255,240,224,.8),rgba(255,240,224,0))";
    return { top, bot, kick, title, chars, meta, flare };
  },
  frame(k, L, s) {
    if (!s.fit) {  // long title / kicker: shrink to fit the frame width (the defaults are narrower: unchanged)
      const tw = [...s.title.children].reduce((a, c) => a + c.offsetWidth, 0), kr = document.createRange();
      kr.selectNodeContents(s.kick); const kw = kr.getBoundingClientRect().width;   // OV is not scaled by the camera
      if (tw > 0) { s.fit = 1;
        if (tw > 960) s.title.style.fontSize = (124 * 960 / tw).toFixed(2) + "px";
        if (kw > 1000) s.kick.style.fontSize = (22 * 1000 / kw).toFixed(2) + "px"; }
    }
    const lt = k.lt, d = k.d;
    const stp = s.chars.length > 11 ? 0.35 / (s.chars.length - 1) : 0.035;   // long titles set in faster, same overall timing
    const close = ioQuint(clamp(lt / 0.5));
    const open = ioCubic(clamp((lt - (d - 0.46)) / 0.42));
    const b = close * (1 - open);                                  // 0 = full frame, 1 = scope
    const bandH = 1080 / 2.39, barH = (H - bandH) / 2;              // 452 px band, 734 px bars
    const bh = barH * b;
    s.top.style.transform = `translateY(${bh.toFixed(2)}px)`;
    s.bot.style.transform = `translateY(${(-bh).toFixed(2)}px)`;
    // camera tilts so his face sits in the scope band, with a slow push
    const [hx, ht, hw, chin] = k.head;
    const fcy = (ht + chin) / 2 + 30;
    const push = 1 + 0.035 * ioSine(clamp((lt - 0.4) / 1.0));
    L.cam({ s: lerp(1, 1.3 * push, b), oy: fcy, ox: hx, y: (H / 2 - fcy) * b });
    L.video({ filter: `contrast(${(1 + 0.08 * b).toFixed(3)}) saturate(${(1 - 0.12 * b).toFixed(3)})` });
    // title sets in the lower bar, letter by letter
    const ta = 1 - iCubic(clamp((lt - (d - 0.5)) / 0.25));
    s.chars.forEach((c, i) => {
      const a = oQuint(clamp((lt - 0.42 - i * stp) / 0.4));
      fx(c, a * ta, (1 - a) * 10, `translateY(${((1 - a) * 28).toFixed(1)}px)`);
    });
    // the title block rides with the bottom bar edge
    const by = H / 2 + bandH / 2 + 40;
    const ty = by - 1262 + (1 - b) * (barH);
    const tr = (0.5 - 0.12 * oCubic(clamp((lt - 0.4) / 1.0)));     // kicker tracking tightens slowly
    s.kick.style.letterSpacing = tr.toFixed(3) + "em";
    fx(s.kick, oCubic(clamp((lt - 0.36) / 0.3)) * ta, 0, `translateY(${ty.toFixed(1)}px)`);
    s.title.style.transform = `translateY(${ty.toFixed(1)}px)`;
    // meta line sits in the top bar
    const ma = Math.min(oCubic(clamp((lt - 0.45) / 0.3)), ta);
    fx(s.meta, ma, 0, `translateY(${(-(1 - b) * barH * 0.6).toFixed(1)}px)`);
    // anamorphic streak drifts across the band at eye level
    const fp = clamp((lt - 0.55) / 0.8);
    const fa = Math.sin(fp * Math.PI) * b;
    const eyeY = H / 2 - 40;
    s.flare.style.opacity = (fa * 0.85).toFixed(3);
    s.flare.style.transform = `translate(${lerp(120, 960, ioSine(fp)).toFixed(1)}px, ${eyeY.toFixed(1)}px) scaleX(${(0.7 + 0.5 * fa).toFixed(3)})`;
    L.grade({ vignette: 1 + 0.3 * b });
  },
});
