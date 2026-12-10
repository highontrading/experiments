// Alt Text: a dashed subject box finds him and the chair, and an accessibility alt-text bubble (ALT badge, image
// description label) types out a description of the shot with a copper caret; char counter ticks with it.
FX.def("sc_alt-text", {
  name: "Alt Text", cat: "text",
  desc: "A hairline subject box locks onto him and the chair while a light glass alt-text bubble with an ALT badge types out a plain description of the shot, 'A man in sunglasses sits on a walnut chair.', behind a copper caret.",
  use: "Accessibility and inclusive-design content, describing a scene in words, or a dry, witty caption beat.",
  needs: [],
  params: { text: "A man in sunglasses sits on a walnut chair." },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -18, -0.4], ["pv-tick", 0.08, -22, 0.2], ["pv-typing", 0.2, -16, -0.4], ["pv-typing", 0.5, -18, -0.4], ["pv-click", 0.82, -19, -0.4], ["pv-whip", 1.0, -20, -0.4]],
  setup(L) {
    const P = this.params;
    const box = el("div", "abs", L.IF);
    box.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    box.innerHTML = `<svg width="1080" height="1920" style="position:absolute;left:0;top:0;overflow:visible">
      <rect class="r1" fill="none" stroke="#F5F7F6" stroke-width="5" stroke-opacity=".7" rx="18"/>
      <rect class="r2" fill="none" stroke="#121820" stroke-width="2" stroke-dasharray="10 9" rx="18"/>
      <g class="tag"><rect x="0" y="-38" width="196" height="34" rx="8" fill="#121820"/>
        <text x="14" y="-15" font-family="Mono" font-size="20" letter-spacing="2" fill="#F5F7F6">SUBJECT · 0.98</text></g></svg>`;
    const w = el("div", "abs glass", L.OV);
    w.style.cssText += "left:62px;top:440px;width:440px;border-radius:30px;padding:30px 32px 26px;";
    w.innerHTML = `<div style="display:flex;align-items:center;gap:14px">
        <div style="background:var(--ink);color:var(--ivory);font:700 20px var(--sans);letter-spacing:.08em;padding:7px 12px;border-radius:8px">ALT</div>
        <div class="label" style="font-size:20px;color:rgba(18,24,32,.68)">Description</div>
        <svg width="30" height="30" viewBox="0 0 30 30" style="margin-left:auto"><circle cx="15" cy="15" r="13.5" fill="none" stroke="#121820" stroke-width="2"/>
          <circle cx="15" cy="8.5" r="2.4" fill="#121820"/><path d="M8 12 L22 12 M15 12 L15 18 M15 18 L11 24 M15 18 L19 24" stroke="#121820" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg></div>
      <div style="height:1px;background:var(--hair);margin:20px 0 18px"></div>
      <div class="tx" style="font:600 38px/48px var(--sans);letter-spacing:-.015em;color:var(--ink);min-height:144px"></div>
      <div style="display:flex;justify-content:space-between;margin-top:16px;font:500 20px var(--mono);letter-spacing:.08em;color:rgba(18,24,32,.62)">
        <span class="ct">0 / 125</span><span class="ok">READ ALOUD ▸</span></div>
      <div class="tail" style="position:absolute;right:-14px;top:150px;width:28px;height:28px;background:rgba(247,249,250,.9);transform:rotate(45deg);border-radius:4px;
        border-top:1px solid rgba(255,255,255,.8);border-right:1px solid rgba(255,255,255,.8)"></div>`;
    const tx = w.querySelector(".tx");
    const chars = [];
    P.text.split(" ").forEach((wd, wi, arr) => {
      const ws = el("span", "", tx); ws.style.cssText = "display:inline-block;white-space:nowrap";
      [...wd].forEach(ch => { const c = el("span", "", ws); c.textContent = ch; chars.push(c); });
      if (wi < arr.length - 1) { const sp = el("span", "", tx); sp.textContent = " "; chars.push(sp); }
    });
    const caret = el("span", "", tx);
    caret.style.cssText = "display:inline-block;width:4px;height:40px;margin-left:3px;vertical-align:-6px;border-radius:2px;background:var(--copper)";
    const q = (c) => box.querySelector(c);
    return { box, r1: q(".r1"), r2: q(".r2"), tag: q(".tag"), w, chars, caret, ct: w.querySelector(".ct") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    // subject box: closes in from a larger rect onto him + chair
    const [x0, y0, x1, y1] = [118, 498, 862, 1612];
    const bp = oExpo(clamp((lt - 0.02) / 0.32)), gr = (1 - bp) * 60;
    const set = (r) => { r.setAttribute("x", (x0 - gr).toFixed(1)); r.setAttribute("y", (y0 - gr).toFixed(1)); r.setAttribute("width", (x1 - x0 + 2 * gr).toFixed(1)); r.setAttribute("height", (Math.min(1590, y1) - y0 + 2 * gr).toFixed(1)); };
    set(s.r1); set(s.r2);
    s.r2.setAttribute("stroke-dashoffset", (-lt * 60).toFixed(1));
    s.box.style.opacity = (clamp(lt / 0.1) * (1 - ex) * 0.95).toFixed(3);
    s.tag.setAttribute("transform", `translate(${(x0 - gr).toFixed(1)} ${(y0 - gr).toFixed(1)})`);
    s.tag.setAttribute("opacity", clamp((lt - 0.2) / 0.1).toFixed(3));
    // bubble
    const pin = spring(lt - 0.04, 0.7, 15);
    fx(s.w, clamp((lt - 0.04) / 0.1) * (1 - ex), ex * 8, `translate(${((1 - pin) * -30).toFixed(1)}px,${((1 - pin) * 40 + ex * 30).toFixed(1)}px) scale(${(0.94 + 0.06 * pin).toFixed(4)})`);
    // typing (with tiny pauses after spaces)
    const n = P.text.length, tp = clamp((lt - 0.2) / 0.62), shown = Math.floor(tp * n + 1e-6);
    s.chars.forEach((c, i) => { c.style.display = i < shown ? "" : "none"; });
    const typing = tp > 0 && tp < 1;
    s.caret.style.opacity = typing || Math.floor(lt * 4) % 2 === 0 ? 1 : 0;
    txt(s.ct, `${shown} / 125`);
  },
});
