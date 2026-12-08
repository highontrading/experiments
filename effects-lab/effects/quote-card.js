// Quote Card: the shot eases aside and an ivory paper pull-quote swings in where he is looking; an ember quote mark lands, the words rise in one by one.
FX.def("quote-card", {
  name: "Quote Card", cat: "text",
  desc: "The shot eases aside and an ivory paper pull-quote card swings in beside the speaker: an oversized ember quote mark drops in, the serif words rise into place one by one and a hairline attribution draws itself underneath.",
  use: "Pull-quotes, testimonials and mantra lines: whenever a sentence deserves to be framed like print.",
  needs: [],
  params: { quote: "Quiet clothes. Loud *presence.*", by: "STUDIO NOTES — VOL. 08" },   // wrap a word in *stars* for italic
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16, -0.4], ["paper", 0.06, -18, -0.4], ["pv-thump", 0.12, -15, -0.3], ["pv-tick2", 0.2, -23, -0.3], ["pv-tick2", 0.29, -23, -0.3], ["pv-tick2", 0.38, -23, -0.3], ["pv-tick2", 0.47, -23, -0.3], ["pv-whip", 1.0, -19, -0.4]],
  setup(L) {
    const P = { quote: String(this.params.quote), by: String(this.params.by) };
    const ext = el("div", "abs", L.BG);   // mirrored room beyond the left edge, so the camera move never shows black
    ext.style.cssText = `left:-1080px;top:0;width:1080px;height:1920px;background:url("${L.plateUrl}") 0 0/1080px 1920px;transform:scaleX(-1);transform-origin:50% 50%`;
    L.need(L.plateUrl);
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:96px;top:640px;width:404px;height:640px;border-radius:8px;background:#F2EDE3;color:#0A0A0B;padding:160px 30px 40px 42px;" +
      "box-shadow:0 50px 100px rgba(0,0,0,.55),0 12px 28px rgba(0,0,0,.35);transform-origin:50% 110%;" +
      "background-image:radial-gradient(130% 90% at 20% 0%,rgba(255,255,255,.6),rgba(255,255,255,0) 55%),linear-gradient(180deg,rgba(0,0,0,0) 70%,rgba(80,60,30,.07));";
    const qm = el("div", "abs serif", card, "“");
    qm.style.cssText = "left:26px;top:-64px;font-size:420px;line-height:1;color:var(--ember);font-style:italic;";
    const body = el("div", "serif", card);
    body.style.cssText = "font-size:90px;line-height:.96;letter-spacing:-.015em;color:#0A0A0B;";
    const words = P.quote.split(" ").filter(w => w).map(w => {
      const it = w.startsWith("*"); const t = w.replace(/\*/g, "");
      const sp = el("span", "", body); sp.style.cssText = `display:inline-block;margin-right:.22em;${it ? "font-style:italic;" : ""}`;
      sp.textContent = t; return sp;
    });
    const rule = el("div", "abs", card); rule.style.cssText = "left:42px;bottom:88px;width:320px;height:1.5px;background:rgba(10,10,11,.5);transform-origin:0 50%";
    const by = el("div", "abs", card, P.by);
    by.style.cssText = "left:42px;bottom:46px;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(10,10,11,.6);white-space:nowrap";
    return { card, qm, words, rule, by, body, fit: 0, stg: words.length > 4 ? 0.27 / (words.length - 1) : 0.09 };   // long quotes rise in faster
  },
  frame(k, L, s) {
    const lt = k.lt;
    if (!s.fit && s.body.offsetWidth) {   // longer quotes shrink until they fit the card (measured once fonts are loaded); default untouched
      s.fit = 1;
      let fs = 90; const over = () => s.body.offsetHeight > 372 || s.words.some(w => w.offsetWidth > 332);
      while (fs > 30 && over()) { fs *= 0.95; s.body.style.fontSize = `${fs.toFixed(1)}px`; }
      const bw = s.by.offsetWidth; if (bw > 360) s.by.style.fontSize = `${(20 * 360 / bw).toFixed(1)}px`;
    }
    // camera eases him to the right of frame (he looks left, towards the card)
    const mv = Math.min(oExpo(clamp(lt / 0.45)), 1 - ioCubic(clamp((k.t - (k.t1 - 0.26)) / 0.26)));
    L.cam({ x: 200 * mv, s: 1 + 0.04 * mv });
    // card swings in from the right on a spring and settles at a slight angle
    const sp = spring(lt - 0.02, 0.62, 12);
    const ex = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(sp * 2.5), 1 - ex), (1 - clamp(sp * 1.4)) * 6 + ex * 10,
      `translateX(${((1 - sp) * -520 - ex * 420).toFixed(1)}px) rotate(${((1 - sp) * -14 + 2.2 - ex * 8).toFixed(2)}deg)`);
    // ember quote mark drops in
    const q = spring(lt - 0.1, 0.5, 18);
    fx(s.qm, clamp(q * 3), 0, `translateY(${((1 - q) * -80).toFixed(1)}px) scale(${(0.6 + 0.4 * q).toFixed(3)})`);
    // words rise in one by one
    s.words.forEach((w, i) => {
      const a = oQuint(clamp((lt - 0.17 - i * s.stg) / 0.3));
      fx(w, a, (1 - a) * 8, `translateY(${((1 - a) * 46).toFixed(1)}px)`);
    });
    // attribution rule draws, then the name
    const r = ioCubic(clamp((lt - 0.52) / 0.24));
    s.rule.style.transform = `scaleX(${r.toFixed(4)})`;
    const b = oCubic(clamp((lt - 0.62) / 0.2));
    fx(s.by, b, 0, `translateY(${((1 - b) * 10).toFixed(1)}px)`);
  },
});
