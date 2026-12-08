// Letter Board: an oak-framed black felt letter board slides in beside him and cream plastic letters press into its
// grooves one by one, each landing with a tiny bounce and a tightening shadow, spelling a phrase.
FX.def("cs_letter-board", {
  name: "Letter Board", cat: "text",
  desc: "An oak-framed black felt letter board slides in beside him and cream letters press into its ribbed grooves one by one, each landing with a small bounce and a tightening shadow, until the phrase is spelled out.",
  use: "Cafe-style quotes, menus, announcements or punchlines; any short phrase that should feel homely and handmade.",
  needs: [],
  params: { line1: "BUT FIRST", line2: "COFFEE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0.4], ["pv-thump", 0.14, -19, 0.4], ["pv-tick", 0.22, -21, 0.3], ["pv-tick2", 0.29, -21, 0.35], ["pv-tick", 0.36, -21, 0.4], ["pv-tick2", 0.43, -21, 0.45], ["pv-tick", 0.5, -21, 0.4], ["pv-tick2", 0.57, -21, 0.45], ["pv-click", 0.72, -19, 0.4], ["pv-whoosh", 0.98, -21, 0.5]],
  setup(L) {
    const P = this.params;
    const board = el("div", "abs", L.OV);
    board.style.cssText = "left:572px;top:430px;width:430px;height:330px;border-radius:8px;transform-origin:50% 50%;padding:18px;" +
      "background:linear-gradient(100deg,#8a6038 0%,#b4875a 18%,#9a6d42 40%,#c49a6a 78%,#e0bd8e 100%);" +
      "box-shadow:0 40px 70px rgba(24,12,4,.55),0 12px 22px rgba(24,12,4,.4),inset -2px 0 0 rgba(255,236,200,.55),inset 2px 2px 0 rgba(60,36,16,.4);";
    const felt = el("div", "abs", board);
    felt.style.cssText = "left:18px;top:18px;right:18px;bottom:18px;border-radius:2px;overflow:hidden;" +
      "background:repeating-linear-gradient(180deg,#1d1612 0 9px,#0e0a08 9px 11px,#2a211b 11px 12px,#1d1612 12px 15px),#1a1410;" +
      "box-shadow:inset 0 6px 14px rgba(0,0,0,.7),inset -8px 0 16px rgba(0,0,0,.4),inset 10px 0 20px rgba(255,220,170,.03);";
    const sheen = el("div", "abs", felt); sheen.style.cssText = "inset:0;background:radial-gradient(90% 70% at 90% 20%,rgba(255,226,180,.10),rgba(255,226,180,0));";
    const mk = (text, y) => { const row = el("div", "abs", felt); row.style.cssText = `left:0;right:0;top:${y}px;text-align:center;white-space:nowrap;`;
      return [...text].map(ch => { const sp = el("span", "", row); sp.textContent = ch === " " ? " " : ch;
        sp.style.cssText = `display:inline-block;margin:0 3px;font:700 62px/1 var(--sans);letter-spacing:0;color:${ch === "." ? "var(--vermilion)" : "#EFE4D2"};` +
          "background:linear-gradient(180deg,#FBF4E8,#E4D6BF);-webkit-background-clip:text;background-clip:text;" + (ch === "." ? "-webkit-text-fill-color:var(--vermilion);" : "-webkit-text-fill-color:transparent;");
        sp.dataset.space = ch === " " ? 1 : 0; return sp; }); };
    const l1 = mk(P.line1, 58), l2 = mk(P.line2 + ".", 158);
    const letters = [...l1, ...l2].filter(s => s.dataset.space === "0");
    return { board, letters };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const bi = spring(lt, 0.66, 14), bo = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    vis(s.board, lt >= 0 && bo < 1);
    if (lt < 0 || bo >= 1) return;
    const x = (1 - Math.min(bi, 1.08)) * 520 + bo * 560, rot = -2 + (1 - Math.min(bi, 1)) * 8 + bo * 6;
    s.board.style.transform = `translateX(${x.toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;
    s.board.style.opacity = clamp(lt / 0.06).toFixed(3);
    const n = s.letters.length;
    s.letters.forEach((sp, i) => {
      const t0 = 0.2 + i * (0.5 / n);
      const p = spring(lt - t0, 0.5, 26), a = clamp((lt - t0) / 0.04);
      const lift = (1 - Math.min(p, 1.15)) * 1;         // 1 = in the air, <0 = pressed past (bounce)
      const sc = 1 + 0.22 * Math.max(lift, -0.2);
      sp.style.opacity = a.toFixed(3);
      sp.style.transform = `translateY(${(-18 * lift).toFixed(2)}px) scale(${sc.toFixed(4)})`;
      const sh = Math.max(0, lift);
      sp.style.filter = `drop-shadow(${(-1 - 6 * sh).toFixed(1)}px ${(2 + 10 * sh).toFixed(1)}px ${(1.5 + 8 * sh).toFixed(1)}px rgba(0,0,0,${(0.75 - 0.3 * sh).toFixed(2)}))`;
    });
  },
});
