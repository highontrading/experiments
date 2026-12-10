// Browser Window: a dark glass browser springs up, a URL types itself, an ember load bar runs and his lookbook page renders.
FX.def("browser-window", {
  name: "Browser Window", cat: "ui",
  desc: "A dark glass browser window springs up over the softened shot, a URL types itself, an ember load bar sweeps and an editorial lookbook page with their portrait renders in.",
  use: "Links, launches, 'it's live on the site' moments, or any beat that sends the viewer to a page.",
  needs: [],
  // title: *…* is set in italic
  params: { url: "vibefx.studio/look-07", label: "Look 07 · Menswear", title: "The *Uniform*", caption: "Oversized tee · Wide trouser · Chain",
    button: "Shop →", tag: "SS27 — 07 / 24" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -15], ["pv-typing", 0.09, -21], ["pv-click", 0.34, -15], ["pv-glow", 0.56, -18], ["pv-swipe", 1.0, -22]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const URL_ = String(P.url);
    const title = String(P.title).split("*").map((t, i) => i % 2 ? `<i>${esc(t)}</i>` : esc(t)).join("");
    const win = el("div", "abs", L.OV);
    win.style.cssText = "left:100px;top:450px;width:880px;height:1030px;border-radius:30px;overflow:hidden;background:rgba(15,15,17,.95);border:1px solid var(--hair);backdrop-filter:blur(30px) saturate(1.2);-webkit-backdrop-filter:blur(30px) saturate(1.2);box-shadow:0 50px 120px rgba(0,0,0,.7),0 12px 30px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.07);transform-origin:50% 60%;";
    win.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:0;height:92px;border-bottom:1px solid var(--hair);background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,0))">
        <div style="position:absolute;left:30px;top:38px;display:flex;gap:12px">${[0, 1, 2].map(() => `<span style="width:16px;height:16px;border-radius:50%;border:1.5px solid var(--faint)"></span>`).join("")}</div>
        <div style="position:absolute;left:138px;right:110px;top:20px;height:52px;border-radius:999px;background:rgba(242,237,227,.06);border:1px solid var(--hair);display:flex;align-items:center;padding:0 22px;gap:14px">
          <svg width="18" height="22" viewBox="0 0 18 22"><rect x="2" y="9" width="14" height="11" rx="2.5" fill="none" stroke="#F2EDE3" stroke-opacity=".6" stroke-width="1.8"/><path d="M5 9V6.5a4 4 0 0 1 8 0V9" fill="none" stroke="#F2EDE3" stroke-opacity=".6" stroke-width="1.8"/></svg>
          <span class="url" style="font:500 25px var(--sans);color:var(--ivory);letter-spacing:.005em;white-space:nowrap"></span><span class="car" style="width:2px;height:28px;background:var(--ivory);margin-left:-12px"></span>
        </div>
        <svg style="position:absolute;right:38px;top:32px" width="30" height="30" viewBox="0 0 30 30"><path d="M8 15a7 7 0 1 0 2.2-5.1M8 6v4.5h4.5" fill="none" stroke="#F2EDE3" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/></svg>
        <div class="bar" style="position:absolute;left:0;bottom:-2px;height:3px;width:880px;transform-origin:0 50%;background:linear-gradient(90deg,rgba(255,90,31,.2),var(--ember));box-shadow:0 0 14px var(--ember)"></div>
      </div>
      <div class="pg" style="position:absolute;left:0;right:0;top:92px;bottom:0;padding:24px">
        <div class="sk" style="position:absolute;inset:24px">
          <div style="height:600px;border-radius:18px;background:rgba(242,237,227,.05)"></div>
          <div style="margin-top:34px;width:220px;height:20px;border-radius:6px;background:rgba(242,237,227,.07)"></div>
          <div style="margin-top:22px;width:520px;height:64px;border-radius:10px;background:rgba(242,237,227,.06)"></div>
          <div style="margin-top:22px;width:400px;height:22px;border-radius:6px;background:rgba(242,237,227,.05)"></div>
          <div class="shim" style="position:absolute;top:0;bottom:0;width:260px;background:linear-gradient(90deg,rgba(242,237,227,0),rgba(242,237,227,.07),rgba(242,237,227,0))"></div>
        </div>
        <div class="ph" style="position:relative;height:600px;border-radius:18px;overflow:hidden;background:#111">
          <div class="pi" style="position:absolute;left:-122px;top:-290px;width:1080px;height:1920px;background-size:100% 100%;transform-origin:540px 600px"></div>
          <div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,10,11,0) 55%,rgba(10,10,11,.55))"></div>
          <div class="tg" style="position:absolute;left:26px;bottom:22px;font:500 20px var(--mono);letter-spacing:.2em;color:var(--ivory)">${esc(P.tag)}</div>
          <div style="position:absolute;right:24px;bottom:18px;width:34px;height:34px;border-radius:50%;border:1.5px solid rgba(242,237,227,.7);display:flex;align-items:center;justify-content:center"><span style="width:8px;height:8px;border-radius:50%;background:var(--ivory)"></span></div>
        </div>
        <div class="tx" style="margin-top:30px;position:relative">
          <div class="t1 label" style="font-size:21px">${esc(P.label)}</div>
          <div class="t2 serif" style="font-size:112px;line-height:1.02;margin-top:8px;color:var(--ivory)">${title}</div>
          <div class="t3" style="display:flex;justify-content:space-between;align-items:center;margin-top:20px">
            <span class="cap" style="font:500 27px var(--sans);color:var(--muted)">${esc(P.caption)}</span>
            <span class="btn" style="padding:16px 28px;border-radius:999px;background:var(--ivory);color:var(--ink);font:700 25px var(--sans);white-space:nowrap">${esc(P.button)}</span>
          </div>
        </div>
      </div>`;
    const q = (c) => win.querySelector(c);
    // longer texts shrink to fit (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (font, t, ls) => { cx2.font = font; return cx2.measureText(t).width + [...t].length * ls; };
    const ttw = (t) => t.split("*").reduce((a, p, i) => a + tw((i % 2 ? "italic " : "") + "400 112px Serif", p, -1.12), 0);
    const fit = (e, base, w, wDef, maxW) => { const lim = Math.max(maxW, wDef); e.style.fontSize = w <= lim ? base + "px" : (base * lim / w).toFixed(2) + "px"; };
    const urlE = q(".url"), t1 = q(".t1"), t2 = q(".t2"), cap = q(".cap"), btn = q(".btn"), tg = q(".tg");
    const fitAll = () => {
      fit(urlE, 25, tw("500 25px 'Inter Display'", URL_, 0.125), tw("500 25px 'Inter Display'", "vibefx.studio/look-07", 0.125), 530);
      fit(t1, 21, tw("500 21px Mono", String(P.label).toUpperCase(), 3.36), tw("500 21px Mono", "LOOK 07 · MENSWEAR", 3.36), 820);
      fit(t2, 112, ttw(String(P.title)), ttw("The *Uniform*"), 820);
      fit(btn, 25, tw("700 25px 'Inter Display'", String(P.button), 0), tw("700 25px 'Inter Display'", "Shop →", 0), 200);
      fit(cap, 27, tw("500 27px 'Inter Display'", String(P.caption), 0), tw("500 27px 'Inter Display'", "Oversized tee · Wide trouser · Chain", 0), 600);
      fit(tg, 20, tw("500 20px Mono", String(P.tag), 4), tw("500 20px Mono", "SS27 — 07 / 24", 4), 700);
    };
    return { win, url: urlE, car: q(".car"), bar: q(".bar"), sk: q(".sk"), shim: q(".shim"), ph: q(".ph"), pi: q(".pi"),
      t: [t1, t2, q(".t3")], URL_, fitAll };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt;
    const ex = iCubic(clamp((k.t - (k.t1 - 0.21)) / 0.19));   // done just before t1
    const sp = spring(lt, 0.72, 16);
    // backdrop: the shot softens and recedes behind the window
    const bg = Math.min(k.inn(0.25, oCubic), 1 - k.out(0.2, ioCubic));
    L.cam({ s: 1 + 0.05 * bg, blur: 7 * bg, ox: 540, oy: 960 });
    L.video({ filter: `brightness(${(1 - 0.35 * bg).toFixed(3)})` });
    // window
    const sc = (0.9 + 0.1 * sp) * (1 - 0.05 * ex);
    fx(s.win, Math.min(clamp(lt / 0.1), 1 - ex), (1 - clamp(lt / 0.14)) * 10 + ex * 12,
      `translateY(${((1 - sp) * 120 + ex * 50).toFixed(1)}px) scale(${sc.toFixed(4)})`);
    // URL typing
    const n = Math.round(clamp((lt - 0.09) / 0.24) * s.URL_.length);
    txt(s.url, s.URL_.slice(0, n));
    s.car.style.opacity = lt < 0.34 ? (Math.floor(lt * 30 / 4) % 2 || n < s.URL_.length ? 1 : 0) : 0;
    // load bar
    const ld = clamp((lt - 0.34) / 0.24);
    const lp = ld < 0.6 ? oCubic(ld / 0.6) * 0.72 : 0.72 + ioCubic((ld - 0.6) / 0.4) * 0.28;
    s.bar.style.transform = `scaleX(${lp.toFixed(4)})`;
    s.bar.style.opacity = (lt < 0.34 ? 0 : 1 - clamp((lt - 0.6) / 0.1)).toFixed(3);
    // skeleton + shimmer while loading, then content
    const rv = clamp((lt - 0.55) / 0.22);
    s.sk.style.opacity = (lt < 0.34 ? 0.6 : 1 - rv).toFixed(3);
    s.shim.style.transform = `translateX(${(-260 + ((lt * 1.6) % 1) * 1100).toFixed(1)}px)`;
    const pr = oQuint(rv);
    s.ph.style.clipPath = `inset(0 0 ${((1 - pr) * 100).toFixed(2)}% 0 round 18px)`;
    s.ph.style.opacity = rv > 0 ? 1 : 0;
    L.frameEl(s.pi, Math.min(SN1, Math.floor((k.t0 + 0.55) * SF)));
    s.pi.style.backgroundSize = "100% 100%";
    s.pi.style.transform = `scale(${(1.12 - 0.08 * pr - 0.03 * clamp((lt - 0.75) / 0.45)).toFixed(4)})`;
    s.pi.style.filter = `blur(${((1 - pr) * 8).toFixed(2)}px)`;
    s.t.forEach((e, i) => { const a = oQuint(clamp((lt - 0.6 - i * 0.05) / 0.24));
      fx(e, a, (1 - a) * 6, `translateY(${((1 - a) * 30).toFixed(1)}px)`); });
  },
});
