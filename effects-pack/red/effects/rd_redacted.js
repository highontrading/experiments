// Redacted: an ivory case-file slip lands; ink redaction bars sweep across the key words, hold, then lift away to declassify them.
FX.def("rd_redacted", {
  name: "Redacted", cat: "text",
  desc: "An ivory case-file slip lands on the frame, solid ink redaction bars sweep across the key words one by one, hold for a beat, then peel up and away to declassify them in lacquer red.",
  use: "Secrets, leaks, announcements and 'I can't say yet' teasers: hide the juicy words, then reveal them on the beat.",
  needs: [],
  params: { file: "Case file · Nº 10", lines: "The [collection] drops|[Friday] at [midnight],|first access for [followers]." },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -15], ["pv-swipe", 0.18, -19, -0.4], ["pv-swipe", 0.26, -19, 0.0], ["pv-swipe", 0.34, -19, 0.2], ["pv-swipe", 0.42, -19, 0.4], ["pv-thump", 0.5, -18], ["pv-reverse", 0.66, -20], ["pv-shimmer", 0.76, -20]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:112px;top:1076px;width:856px;height:462px;border-radius:8px;background:linear-gradient(180deg,#FBF8F1,#F1EBDF);box-shadow:var(--shadow);color:#0B0708;transform-origin:50% 100%;";
    const body = P.lines.split("|").map(l => `<div style="white-space:nowrap">${l.replace(/\[([^\]]+)\]/g,
      `<span class="rw" style="position:relative;display:inline-block"><span class="wd">$1</span><span class="bar" style="position:absolute;left:-5px;right:-5px;top:16%;bottom:4%;background:#0B0708;border-radius:3px;transform-origin:0 50%;box-shadow:inset 0 1px 0 rgba(242,237,227,.12)"></span></span>`)}</div>`).join("");
    card.innerHTML = `
      <div style="position:absolute;left:52px;right:52px;top:40px;display:flex;justify-content:space-between;align-items:center">
        <div style="font:600 20px var(--mono);letter-spacing:.3em;color:rgba(11,7,8,.6);text-transform:uppercase">${P.file}</div>
        <div class="stamp" style="font:700 19px var(--mono);letter-spacing:.3em;color:#6E101B;border:2px solid #6E101B;padding:7px 12px 6px 16px;border-radius:4px;text-transform:uppercase">Confidential</div></div>
      <div style="position:absolute;left:52px;right:52px;top:92px;height:1px;background:rgba(11,7,8,.14)"></div>
      <div style="position:absolute;left:52px;top:118px;font:400 84px/1.12 var(--serif);letter-spacing:-.012em">${body}</div>
      `;
    return { card, bars: [...card.querySelectorAll(".bar")], words: [...card.querySelectorAll(".wd")], stamp: card.querySelector(".stamp") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const a = spring(lt, 0.7, 14), ex = k.out(0.2, iCubic);
    fx(s.card, Math.min(clamp(lt / 0.1), 1 - ex), (1 - clamp(lt / 0.14)) * 8 + ex * 8,
      `translateY(${((1 - a) * 130 + ex * 50).toFixed(1)}px) rotate(${((1 - a) * 4 - 1.2).toFixed(3)}deg)`);
    s.bars.forEach((b, i) => {
      const sw = oExpo(clamp((lt - 0.18 - i * 0.08) / 0.2));
      const lf = clamp((lt - 0.66 - i * 0.05) / 0.22);
      const le = oCubic(lf);
      b.style.transform = `translate(${(le * 18).toFixed(1)}px, ${(-le * 46).toFixed(1)}px) rotate(${(-le * 5).toFixed(2)}deg) scaleX(${sw.toFixed(4)})`;
      b.style.opacity = (1 - clamp((lf - 0.1) / 0.45)).toFixed(3);
      b.style.boxShadow = lf > 0 ? `0 ${(le * 18).toFixed(1)}px ${(le * 22).toFixed(1)}px rgba(20,0,4,${(0.3 * (1 - lf)).toFixed(3)}), inset 0 1px 0 rgba(242,237,227,.12)` : "inset 0 1px 0 rgba(242,237,227,.12)";
      const w = s.words[i];
      const rev = lf > 0.15;
      w.style.color = rev ? "#6E101B" : "#0B0708";
    });
    // stamp flips from Confidential to Declassified as the bars lift
    const flip = lt > 0.72;
    txt(s.stamp, flip ? "Declassified" : "Confidential");
    const st = clamp((lt - 0.72) / 0.16);
    s.stamp.style.transform = `scale(${(flip ? 1 + 0.18 * Math.sin(st * Math.PI) : 1).toFixed(3)}) rotate(${(flip ? -3 : 0)}deg)`;
    s.stamp.style.background = flip ? "#6E101B" : "transparent"; s.stamp.style.color = flip ? "#F2EDE3" : "#6E101B";
  },
});
