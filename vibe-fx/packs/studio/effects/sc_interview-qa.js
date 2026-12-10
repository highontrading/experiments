// Interview Q&A: an editorial magazine Q and A typesets on the backdrop beside him: italic serif question, hairline rule,
// sans answer, then it folds away.
FX.def("sc_interview-qa", {
  name: "Interview Q&A", cat: "text",
  desc: "A magazine-style Q and A typesets on the backdrop beside him: a copper Q, the question rising line by line in italic serif, a hairline rule drawing across, then the answer setting word by word in clean sans.",
  use: "Interviews, podcasts, FAQs and opinion clips: frame what he is answering like a printed editorial spread.",
  needs: [],
  params: { kicker: "IN CONVERSATION · Nº 07", q: ["What makes", "a room feel", "calm?"], a: "Fewer things, better light, and one chair you really love sitting in." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -19, -0.4], ["pv-pop3", 0.08, -21, -0.4], ["pv-tick", 0.3, -24, -0.3], ["pv-typing", 0.38, -22, -0.3], ["pv-whip", 1.0, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:78px;top:392px;width:470px;color:var(--ink)";
    w.innerHTML = `<div class="kk" style="font:500 21px var(--mono);letter-spacing:.2em;color:var(--slate)">${P.kicker}</div>
      <div style="display:flex;gap:18px;margin-top:22px">
        <div class="qm" style="font:400 120px/0.9 var(--serif);color:var(--copper);margin-top:-4px">Q</div>
        <div class="qq" style="padding-top:6px">${P.q.map(l => `<div style="overflow:hidden;height:72px"><div class="ql" style="font:italic 400 70px/72px var(--serif);letter-spacing:-.015em;white-space:nowrap">${l}</div></div>`).join("")}</div>
      </div>
      <div class="ru" style="height:2px;background:rgba(18,24,32,.7);margin:30px 0 26px;transform-origin:0 50%"></div>
      <div style="display:flex;gap:18px">
        <div class="am" style="font:600 26px var(--mono);letter-spacing:.06em;color:var(--ink);padding-top:4px">A.</div>
        <div class="aa" style="font:500 33px/1.32 var(--sans);letter-spacing:-.01em;color:var(--ink);width:400px"></div>
      </div>`;
    const aa = w.querySelector(".aa");
    const words = P.a.split(" ").map(t => { const s = el("span", "", aa); s.textContent = t + " "; s.style.display = "inline-block"; s.style.whiteSpace = "pre"; return s; });
    const q = (c) => w.querySelector(c);
    return { w, kk: q(".kk"), qm: q(".qm"), ql: [...w.querySelectorAll(".ql")], ru: q(".ru"), am: q(".am"), words };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ex = (i, n) => ioCubic(clamp((lt - (d - 0.2) - i * 0.012) / 0.14));   // staggered exit
    fx(s.kk, oCubic(clamp(lt / 0.16)) * (1 - ex(0)), 0, `translateY(${((1 - oQuint(clamp(lt / 0.24))) * 14 - ex(0) * 10).toFixed(1)}px)`);
    const qm = spring(lt - 0.04, 0.6, 16);
    fx(s.qm, clamp((lt - 0.04) / 0.06) * (1 - ex(1)), 0, `translateY(${((1 - qm) * 40).toFixed(1)}px) scale(${(0.8 + 0.2 * qm).toFixed(3)})`);
    s.qm.style.transformOrigin = "0 100%";
    s.ql.forEach((l, i) => {
      const a = oQuint(clamp((lt - 0.06 - i * 0.07) / 0.34)), e = ex(2 + i);
      l.style.transform = `translateY(${((1 - a) * 78 - e * 78).toFixed(1)}px)`;
    });
    const r = oExpo(clamp((lt - 0.28) / 0.4)), re = ex(5);
    s.ru.style.transformOrigin = re > 0 ? "100% 50%" : "0 50%";
    s.ru.style.transform = `scaleX(${(re > 0 ? 1 - re : r).toFixed(4)})`;
    fx(s.am, clamp((lt - 0.34) / 0.12) * (1 - ex(6)));
    s.words.forEach((w, i) => {
      const a = oCubic(clamp((lt - 0.38 - i * 0.032) / 0.16)), e = ex(7 + i * 0.3);
      fx(w, a * (1 - e), (1 - a) * 4, `translateY(${((1 - a) * 12 - e * 10).toFixed(1)}px)`);
    });
  },
});
