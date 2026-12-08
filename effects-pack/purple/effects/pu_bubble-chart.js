// Bubble Chart: sized glass bubbles grow on springs and settle around him on the backdrop, the biggest one in saffron.
FX.def("pu_bubble-chart", {
  name: "Bubble Chart", cat: "data",
  desc: "Glassy pearl and lilac bubbles, sized by value, spring out of the backdrop and drift into place around him, tucked behind his silhouette, with counting serif values and mono labels; the biggest driver glows saffron.",
  use: "Showing what matters most at a glance: drivers, shares, priorities, budget splits, top reasons; the biggest bubble is the takeaway.",
  needs: ["cut"],
  params: { title: "What drives reach", data: "Hook 38, Saves 24, Shares 16, Watch 11, CTA 6, Bio 5" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.04, -16, -0.5], ["pv-pop2", 0.1, -18, 0.5], ["pv-pop3", 0.16, -19, -0.4], ["pv-pop", 0.21, -20, 0.4], ["bubble", 0.26, -22, -0.3],
        ["pv-pop2", 0.3, -22, 0.3], ["pv-shimmer", 0.42, -22]],
  setup(L) {
    const B = [  // x, y, r, value, label, style
      [206, 752, 138, 38, "Hook", "saffron"], [882, 690, 112, 24, "Saves", "pearl"], [200, 1102, 94, 16, "Shares", "glass"],
      [884, 1012, 82, 11, "Watch", "glass"], [906, 1284, 64, 6, "CTA", "glass"], [150, 1376, 58, 5, "Bio", "glass"],
      [340, 470, 24, 0, "", "glass"], [770, 520, 32, 0, "", "glass"], [102, 560, 18, 0, "", "glass"], [980, 1470, 22, 0, "", "glass"], [740, 1450, 16, 0, "", "glass"],
    ];
    const ST = {
      saffron: "background:radial-gradient(circle at 34% 28%, #FFE1A8 0%, #FFB547 46%, #E58E25 100%);box-shadow:0 34px 70px rgba(8,4,28,.42), 0 0 60px rgba(255,181,71,.28), inset 0 -20px 40px rgba(150,70,10,.25), inset 0 2px 0 rgba(255,255,255,.5);color:#160F33;",
      pearl: "background:radial-gradient(circle at 34% 28%, #FFFFFF 0%, #F1ECFA 40%, #CFC3F0 100%);box-shadow:0 30px 60px rgba(8,4,28,.4), inset 0 -18px 36px rgba(110,91,214,.25), inset 0 2px 0 #fff;color:#1D1645;",
      glass: "background:radial-gradient(circle at 32% 26%, rgba(255,255,255,.5) 0%, rgba(245,241,250,.16) 24%, rgba(185,168,242,.14) 62%, rgba(110,91,214,.32) 100%);border:1.5px solid rgba(245,241,250,.34);box-shadow:0 28px 56px rgba(8,4,28,.32), inset 0 -16px 34px rgba(13,10,28,.22);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:var(--ivory);",
    };
    const bubbles = B.map(([x, y, r, v, lab, st], i) => {
      const d = el("div", "abs", L.IB);
      d.style.cssText = `left:${x - r}px;top:${y - r}px;width:${2 * r}px;height:${2 * r}px;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center;${ST[st]}`;
      let n = null;
      if (lab) {
        d.innerHTML = `<div style="font:400 ${Math.round(r * 0.62)}px/0.9 var(--serif);letter-spacing:-.02em;white-space:nowrap"><span class="n">0</span><span style="font-size:.5em;vertical-align:.62em;margin-left:2px">%</span></div>
          <div style="font:500 ${Math.max(20, Math.round(r * 0.17))}px var(--mono);letter-spacing:.2em;text-transform:uppercase;margin-top:${Math.round(r * 0.06)}px;opacity:.8">${lab}</div>`;
        n = d.querySelector(".n");
      }
      return { d, x, y, r, v, n, i };
    });
    const title = el("div", "abs", L.OV);
    title.style.cssText = "left:72px;top:372px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);text-transform:uppercase;white-space:nowrap;";
    title.textContent = "What drives reach";
    return { bubbles, title };
  },
  frame(k, L, s) {
    L.cut(true);
    const lt = k.lt, D = k.d;
    const [hx] = k.head;
    s.bubbles.forEach(b => {
      const t0 = 0.03 + b.i * 0.035;
      const g = spring(lt - t0, 0.5, 15);
      const exi = ioCubic(clamp((lt - (D - 0.19) - (10 - b.i) * 0.004) / 0.14));
      // they bloom from near his centre line and drift out to settle around him
      const from = 0.22 * (1 - clamp(spring(lt - t0, 0.75, 9)));
      const bob = Math.sin(lt * 3.2 + b.i * 1.3) * (4 + b.r * 0.03);
      const x = (hx - b.x) * from * 0.6, y = (1100 - b.y) * from * 0.3 + bob;
      const sc = Math.max(0, g) * (1 - exi * 0.6);
      b.d.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(4)})`;
      b.d.style.opacity = (clamp(g * 2.5) * (1 - exi)).toFixed(3);
      b.d.style.filter = exi > 0.01 ? `blur(${(exi * 8).toFixed(2)}px)` : "none";
      if (b.n) txt(b.n, String(Math.round(b.v * oCubic(clamp((lt - t0 - 0.06) / 0.4)))));
    });
    const ta = k.env(0.3, 0.18, oQuint, iCubic);
    fx(s.title, ta, (1 - ta) * 4, `translateY(${((1 - ta) * 12).toFixed(1)}px)`);
  },
});
