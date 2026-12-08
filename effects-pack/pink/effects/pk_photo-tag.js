// Photo Tag: Instagram-style product tags pop onto his outfit, claret bubbles with pointers that follow him.
FX.def("pk_photo-tag", {
  name: "Photo Tag", cat: "ui",
  desc: "The tag button is tapped and claret @handle bubbles pop out of his sunglasses, tee, chain and trousers one after another, each with a pointer and a soft ping, tracking him as he moves before folding back into their points.",
  use: "Outfit credits, brand collabs and 'where is it from' answers: tag every piece of the look in the shot.",
  needs: ["head"],
  params: { tags: "@noir.optics|@blush.atelier|@silver.curb|@wide.studio" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-click", 0.0, -16, -0.5], ["pv-pop", 0.12, -17, 0.3], ["pv-pop2", 0.2, -17, 0.1], ["pv-pop3", 0.28, -17, 0.3], ["pv-pop", 0.36, -17, -0.1], ["pv-swipe", 1.02, -22]],
  setup(L) {
    const P = this.params;
    const H = P.tags.split("|");
    // anchors in frame-0 coordinates: [x, y, dir, which track]
    const A = [[618, 462, "r", "head"], [596, 800, "d", "body"], [664, 1170, "r", "body"], [480, 1400, "d", "body"]];
    const tags = A.map((a, i) => {
      const box = el("div", "abs", L.OV);
      box.style.cssText = "left:0;top:0;width:0;height:0;";
      const scl = el("div", "abs", box); scl.style.cssText = "left:0;top:0;width:0;height:0;transform-origin:0 0;";
      const b = el("div", "abs", scl);
      const ember = i === 1;
      b.style.cssText = `white-space:nowrap;display:flex;align-items:center;gap:12px;height:68px;padding:0 24px;border-radius:16px;
        background:linear-gradient(180deg,rgba(122,31,56,.94),rgba(86,19,40,.94));color:#FFF7F0;font:600 29px/1 var(--sans);letter-spacing:.005em;
        box-shadow:0 18px 36px rgba(110,26,49,.34), inset 0 1px 0 rgba(255,247,240,.18);` +
        (a[2] === "d" ? "left:0;top:16px;transform:translateX(-50%);" : "left:16px;top:-34px;");
      b.innerHTML = (ember ? `<span style="width:11px;height:11px;border-radius:50%;background:var(--ember);box-shadow:0 0 10px rgba(255,90,31,.7)"></span>` : "") +
        `<span>${H[i]}</span><svg width="12" height="18" viewBox="0 0 12 18" style="opacity:.6"><path d="M2 2 l7 7 l-7 7" fill="none" stroke="#FFF7F0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const ptr = el("div", "abs", scl);
      ptr.style.cssText = a[2] === "d"
        ? "left:-12px;top:2px;width:0;height:0;border-left:12px solid transparent;border-right:12px solid transparent;border-bottom:15px solid rgba(122,31,56,.94);"
        : "left:2px;top:-12px;width:0;height:0;border-top:12px solid transparent;border-bottom:12px solid transparent;border-right:15px solid rgba(122,31,56,.94);";
      const ping = el("div", "abs", box);
      ping.style.cssText = "left:-22px;top:-22px;width:44px;height:44px;border-radius:50%;border:3px solid rgba(255,247,240,.9);";
      const dot = el("div", "abs", box);
      dot.style.cssText = "left:-6px;top:-6px;width:12px;height:12px;border-radius:50%;background:#FFF7F0;box-shadow:0 2px 6px rgba(110,26,49,.4);";
      return { a, box, scl, ping, dot };
    });
    // the tag button, bottom-left like the app
    const btn = el("div", "abs", L.OV);
    btn.style.cssText = "left:72px;top:1448px;width:84px;height:84px;border-radius:50%;background:linear-gradient(180deg,#7A1F38,#561328);box-shadow:var(--shadow-sm), inset 0 1px 0 rgba(255,247,240,.2);display:flex;align-items:center;justify-content:center;";
    btn.innerHTML = `<svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="14" r="7" fill="none" stroke="#FFF7F0" stroke-width="3"/><path d="M6 36 c1-8 7-12 14-12 s13 4 14 12" fill="none" stroke="#FFF7F0" stroke-width="3" stroke-linecap="round"/></svg>`;
    const bring = el("div", "abs", L.OV);
    bring.style.cssText = "left:72px;top:1448px;width:84px;height:84px;border-radius:50%;border:3px solid rgba(110,26,49,.6);";
    return { tags, btn, bring };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.22, iCubic);
    // tag button: in, tapped, out with the rest
    const bi = spring(lt, 0.6, 18);
    const pr = Math.sin(clamp((lt - 0.04) / 0.1) * Math.PI);
    fx(s.btn, clamp(lt / 0.06) * (1 - ex), 0, `scale(${(lerp(0.5, 1, bi) * (1 - 0.12 * pr) * (1 - 0.3 * ex)).toFixed(4)})`);
    const rp = clamp((lt - 0.06) / 0.34);
    fx(s.bring, rp > 0 ? (1 - rp) : 0, 0, `scale(${(1 + 0.8 * oCubic(rp)).toFixed(3)})`);
    // tracking offsets
    const hx = k.head[0] - 538.5, hy = k.head[1] - 353;
    const bx = ((k.body[0] + k.body[2]) / 2 - 557.5) * 0.55;
    const n = s.tags.length;
    s.tags.forEach((t, i) => {
      const [x0, y0, dir, tr] = t.a;
      const x = x0 + (tr === "head" ? hx : bx), y = y0 + (tr === "head" ? hy : 0);
      const d = 0.12 + i * 0.08;
      const sp = spring(lt - d, 0.56, 19);
      const o = clamp(ex * 1.5 - (n - 1 - i) * 0.12);
      const sc = Math.max(0, sp * (1 - oCubic(o)));
      const bob = Math.sin((lt + i * 0.37) * 5.2) * 3 * clamp((lt - d) / 0.3);
      t.box.style.transform = `translate(${x.toFixed(1)}px,${(y + bob).toFixed(1)}px)`;
      t.scl.style.transform = `scale(${sc.toFixed(4)})`;
      t.scl.style.opacity = clamp((lt - d) / 0.05) * (1 - clamp((o - 0.6) / 0.4));
      const pp = clamp((lt - d) / 0.4);
      fx(t.ping, pp > 0 && pp < 1 ? (1 - pp) * 0.9 : 0, 0, `scale(${(0.4 + 1.3 * oCubic(pp)).toFixed(3)})`);
      const ds = spring(lt - d + 0.04, 0.5, 22);
      fx(t.dot, clamp((lt - d + 0.04) / 0.04) * (1 - o), 0, `scale(${(ds * (1 - o)).toFixed(3)})`);
    });
  },
});
