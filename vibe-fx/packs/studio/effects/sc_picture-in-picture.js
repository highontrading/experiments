// Picture in Picture: a live close-up window of his face springs into the top-left corner, a crop bracket marks where it
// comes from on the wide shot, then the window slides back out.
FX.def("sc_picture-in-picture", {
  name: "Picture in Picture", cat: "frame",
  desc: "A live close-up of his face springs into the top corner as a rounded picture-in-picture window with a CAM 2 tag and running timecode, while corner brackets on the wide shot show exactly what it is framing.",
  use: "Interviews, reactions and product talks: show the face and the full shot at the same time, or cut to a second camera without a cut.",
  needs: ["head"],
  params: { tag: "CAM 2 · CU", zoom: 1.85 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.5], ["pv-pop", 0.12, -20, -0.5], ["pv-tick", 0.3, -24, 0.2], ["pv-tick2", 0.36, -25, 0.25], ["pv-reverse", 0.96, -20, -0.5]],
  setup(L) {
    const P = this.params;
    const WN = 372, HN = 470;
    const w = el("div", "abs", L.OV);
    w.style.cssText = `left:72px;top:396px;width:${WN}px;height:${HN}px;border-radius:30px;overflow:hidden;background:#C3D0D6;box-shadow:0 36px 80px rgba(38,56,70,.32),0 10px 24px rgba(38,56,70,.18);transform-origin:0 0`;
    w.innerHTML = `<div class="im" style="position:absolute;inset:0;background-repeat:no-repeat"></div>
      <div style="position:absolute;inset:0;border-radius:30px;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.75)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:120px;background:linear-gradient(180deg,rgba(18,24,32,0),rgba(18,24,32,.55))"></div>
      <div class="tg" style="position:absolute;left:18px;top:18px;display:flex;align-items:center;gap:10px;padding:9px 16px 9px 13px;border-radius:999px;background:rgba(248,250,251,.88);font:600 20px var(--mono);letter-spacing:.14em;color:var(--ink);white-space:nowrap;box-shadow:0 6px 16px rgba(38,56,70,.18)"><span class="rec" style="width:10px;height:10px;border-radius:50%;background:var(--copper)"></span>${P.tag}</div>
      <div class="tc" style="position:absolute;left:22px;bottom:18px;font:500 22px var(--mono);letter-spacing:.12em;color:rgba(245,247,246,.95)"></div>
      <div style="position:absolute;right:22px;bottom:20px;display:flex;gap:4px;align-items:flex-end">${[10, 16, 22, 14].map(h => `<i style="display:block;width:4px;height:${h}px;border-radius:2px;background:rgba(245,247,246,.9)"></i>`).join("")}</div>`;
    const br = el("div", "abs", L.IF);
    br.style.cssText = "left:0;top:0;width:10px;height:10px";
    br.innerHTML = [0, 1, 2, 3].map(i => `<i class="c" style="position:absolute;width:34px;height:34px;border-color:rgba(255,255,255,.95);border-style:solid;border-width:${i < 2 ? "3px" : "0"} ${i % 2 ? "3px" : "0"} ${i >= 2 ? "3px" : "0"} ${i % 2 ? "0" : "3px"};filter:drop-shadow(0 1px 2px rgba(18,24,32,.35))"></i>`).join("");
    return { P, WN, HN, w, im: w.querySelector(".im"), tc: w.querySelector(".tc"), rec: w.querySelector(".rec"), br, cs: [...br.querySelectorAll(".c")] };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, Z = s.P.zoom;
    const [hx, ht, hw, hc] = k.head, cy = (ht + hc) / 2 + 2;
    // live close-up
    L.frameEl(s.im, k.ft);
    s.im.style.backgroundSize = `${(1080 * Z).toFixed(1)}px ${(1920 * Z).toFixed(1)}px`;
    s.im.style.backgroundPosition = `${(s.WN / 2 - hx * Z).toFixed(1)}px ${(s.HN / 2 - cy * Z).toFixed(1)}px`;
    // window: springs in from the left edge, slides back out
    const pin = spring(lt, 0.72, 13), pout = ioCubic(clamp((lt - (d - 0.22)) / 0.22));
    const x = (1 - pin) * -470 - pout * 470;
    fx(s.w, clamp(lt / 0.08) * (1 - pout * 0.4), 0, `translateX(${x.toFixed(1)}px) rotate(${((1 - pin) * -3).toFixed(2)}deg)`);
    const fr = Math.floor((k.t + 3) * 30), ss = Math.floor(fr / 30);
    txt(s.tc, `00:00:${String(ss).padStart(2, "0")}:${String(fr % 30).padStart(2, "0")}`);
    s.rec.style.opacity = (Math.floor(lt * 3) % 2 ? 0.35 : 1).toFixed(2);
    // crop brackets on the wide shot (what the window frames)
    const bw = s.WN / Z, bh = s.HN / Z, bin = oExpo(clamp((lt - 0.1) / 0.3)), bout = clamp((lt - (d - 0.3)) / 0.16);
    const grow = 1.25 - 0.25 * bin, a = clamp((lt - 0.1) / 0.1) * (1 - bout);
    const hwB = bw / 2 * grow, hhB = bh / 2 * grow;
    s.br.style.opacity = a.toFixed(3);
    s.cs.forEach((c, i) => {
      const X = hx + (i % 2 ? hwB - 34 : -hwB), Y = cy + (i >= 2 ? hhB - 34 : -hhB);
      c.style.left = X.toFixed(1) + "px"; c.style.top = Y.toFixed(1) + "px";
    });
  },
});
