// Word Morph: a big serif word melts like liquid glass into a second word (gooey threshold blur).
FX.def("pu_word-morph", {
  name: "Word Morph", cat: "text",
  desc: "A huge pearl serif word softens, pools like liquid and re-forms as a new italic word, with a saffron full stop landing as the last drop.",
  use: "Before/after and reframing lines: 'ordinary to iconic', 'idea to launch', any change of state in one word.",
  needs: [],
  params: { from: "Ordinary", to: "Iconic" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-glow", 0.0, -18], ["pv-reverse", 0.36, -17], ["bubble", 0.6, -22], ["pv-pop2", 0.72, -18], ["pv-swipe", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const svg = el("div", "abs", L.OV); svg.style.cssText = "left:0;top:0;width:0;height:0;";
    svg.innerHTML = `<svg width="0" height="0" style="position:absolute"><filter id="wmGoo" x="-10%" y="-30%" width="120%" height="160%" color-interpolation-filters="sRGB">
      <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 12 -3.2" /></filter></svg>`;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:1150px;width:1080px;height:330px;";
    const goo = el("div", "abs", wrap); goo.style.cssText = "left:0;top:0;width:1080px;height:330px;";
    const mk = (html, italic) => { const d = el("div", "abs", goo, html);
      d.style.cssText = `left:0;top:0;width:1080px;text-align:center;font-family:var(--serif);font-size:232px;line-height:300px;letter-spacing:-.02em;color:var(--ivory);white-space:nowrap;${italic ? "font-style:italic;" : ""}`;
      return d; };
    const A = mk(P.from, false);
    const B = mk(`${P.to}<span style="color:var(--saffron)">.</span>`, true);
    const shadow = el("div", "abs", wrap);
    shadow.style.cssText = "left:240px;top:262px;width:600px;height:50px;border-radius:50%;background:radial-gradient(closest-side, rgba(8,4,28,.42), rgba(8,4,28,0));filter:blur(8px)";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:0;width:1080px;top:1110px;text-align:center;font:500 22px var(--mono);letter-spacing:.26em;text-transform:uppercase;color:var(--bone);white-space:nowrap;";
    lab.innerHTML = `<span class="a">${P.from}</span><span style="color:var(--faint);margin:0 18px">→</span><span class="b" style="color:var(--lilac)">${P.to}</span>`;
    return { wrap, goo, A, B, shadow, lab, la: lab.querySelector(".a"), lb: lab.querySelector(".b") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // entry: word A rises out of a soft blur
    const ein = oExpo(clamp(lt / 0.3));
    const ex = k.out(0.2, iCubic);
    const f = ioSine(clamp((lt - 0.3) / 0.52));            // morph progress
    const morphing = f > 0 && f < 1;
    s.goo.style.filter = morphing ? "url(#wmGoo)" : "none";
    const melt = Math.pow(Math.sin(Math.PI * f), 0.7);
    const bA = morphing ? 0.5 + 7 * melt + 3 * f : 0;
    const bB = morphing ? 0.5 + 7 * melt + 3 * (1 - f) : 0;
    const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const oA = f >= 1 ? 0 : 1 - sm(0.4, 0.8, f), oB = f <= 0 ? 0 : sm(0.2, 0.6, f);
    // A entry blur when not morphing
    const aEntryBlur = (1 - ein) * 18;
    fx(s.A, oA * ein, bA + aEntryBlur, `translateY(${((1 - ein) * 40).toFixed(1)}px) scale(${lerp(1, 0.74, f).toFixed(3)})`);
    s.A.style.transformOrigin = s.B.style.transformOrigin = "540px 150px";
    // B: lands with a gentle settle; exit lifts and blurs out
    const settle = spring(lt - 0.66, 0.6, 14);
    fx(s.B, oB * (1 - ex), bB + ex * 14, `translateY(${((1 - Math.min(1, settle)) * 10 - ex * 40).toFixed(1)}px) scale(${(lerp(1.35, 1, f) * (0.97 + 0.03 * Math.min(1, settle))).toFixed(3)})`);
    // when morphing, the threshold filter makes the blur read as liquid; give the whole goo a subtle squash
    const squash = Math.sin(Math.PI * f) * 0.05;
    s.goo.style.transform = `scale(${(1 + squash).toFixed(3)}, ${(1 - squash * 0.6).toFixed(3)})`;
    s.goo.style.transformOrigin = "540px 200px";
    s.goo.style.opacity = "1";
    fx(s.shadow, Math.min(ein, 1 - ex) * (1 - 0.4 * Math.sin(Math.PI * f)), 8, `scaleX(${(1 - 0.2 * Math.sin(Math.PI * f)).toFixed(3)})`);
    // label: the active side lights up
    const la = k.env(0.3, 0.18);
    fx(s.lab, la * 0.95, 0, `translateY(${((1 - k.inn(0.4, oExpo)) * 14).toFixed(1)}px)`);
    s.la.style.color = f < 0.5 ? "var(--ivory)" : "var(--faint)";
    s.lb.style.color = f < 0.5 ? "var(--faint)" : "var(--lilac)";
  },
});
