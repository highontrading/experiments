// Screenplay Page: an ivory script page slides up over the shot and types his scene in mono, then an ember highlighter marks his line.
FX.def("screenplay-page", {
  name: "Screenplay Page", cat: "frame",
  desc: "A three-hole-punched ivory screenplay page glides up over the softened shot and types the scene in real script format (scene heading, action, character, parenthetical, dialogue), then an ember highlighter swipes across his line before the page lifts away.",
  use: "Storytelling beats, 'POV:' setups and behind-the-scenes moments that frame the speaker as the lead of their own film.",
  needs: [],
  params: { heading: "INT. CONCRETE STUDIO — NIGHT", character: "THE MODEL", line: "Don't speak. Just look." },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -12], ["pv-swipe", 0.02, -20], ["pv-typing", 0.14, -15], ["pv-typing", 0.46, -17], ["pv-swipe", 0.84, -20], ["pv-whoosh", 1.0, -18]],
  setup(L) {
    const P = { heading: "INT. CONCRETE STUDIO — NIGHT", character: "THE MODEL", line: "Don't speak. Just look." };
    const page = el("div", "abs", L.TOP);
    page.style.cssText = "left:54px;top:70px;width:972px;height:1780px;background:#F1ECE1;border-radius:4px;color:#141416;" +
      "box-shadow:0 60px 120px rgba(0,0,0,.6),0 12px 30px rgba(0,0,0,.4);transform-origin:50% 100%;overflow:hidden;" +
      "background-image:radial-gradient(120% 80% at 30% 20%,rgba(255,255,255,.55),rgba(255,255,255,0) 60%),linear-gradient(180deg,rgba(0,0,0,0) 85%,rgba(60,40,10,.06));";
    const holes = [300, 890, 1480].map(y => `<div style="position:absolute;left:40px;top:${y}px;width:34px;height:34px;border-radius:50%;background:#1A1A1C;box-shadow:inset 0 3px 6px rgba(0,0,0,.8),0 1px 0 rgba(255,255,255,.7)"></div>`).join("");
    const M = "font-family:var(--mono);font-weight:500;font-size:37px;line-height:1.5;letter-spacing:0;white-space:pre-wrap;";
    page.innerHTML = holes + `
      <div style="position:absolute;left:150px;right:90px;top:110px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(20,20,22,.45)"><span>VIBE FX — DRAFT 3</span><span style="letter-spacing:0;font-size:30px;color:rgba(20,20,22,.8)">12.</span></div>
      <div class="body" style="position:absolute;left:150px;top:290px;width:760px"></div>
      <div class="still" style="position:absolute;left:520px;top:1190px;width:380px;height:470px;background:#FAF8F3;padding:16px 16px 64px;box-shadow:0 18px 40px rgba(0,0,0,.28),0 2px 6px rgba(0,0,0,.2);transform:rotate(3deg)">
        <div class="ph" style="width:100%;height:100%;background-size:100% 100%;filter:grayscale(1) contrast(1.15) brightness(1.05)"></div>
        <div style="position:absolute;left:18px;bottom:20px;font:500 20px var(--mono);letter-spacing:.16em;color:rgba(20,20,22,.6)">FIG. 1 — WARDROBE</div>
        <svg width="46" height="120" viewBox="0 0 46 120" style="position:absolute;left:40px;top:-40px"><path d="M14 100 V18 a9 9 0 0 1 18 0 V92 a14 14 0 0 1 -28 0 V30" fill="none" stroke="#9A9893" stroke-width="4" stroke-linecap="round"/></svg></div>
      <div class="note" style="position:absolute;left:150px;top:1300px;font:400 64px/1.05 Hand;color:rgba(20,20,22,.82);transform:rotate(-5deg);white-space:nowrap">keep this<br>take.</div>`;
    const body = page.querySelector(".body");
    const spec = [
      ["h", P.heading, "font-weight:700;"],
      ["sp", "", "height:40px"],
      ["a", "Black lenses. Off-white tee. A chain catches the only light in the room. He doesn't move.", ""],
      ["sp", "", "height:40px"],
      ["c", P.character, "padding-left:250px;"],
      ["p", "(touching his sunglasses)", "padding-left:170px;"],
      ["d", P.line, "padding-left:110px;padding-right:110px;"],
      ["sp", "", "height:40px"],
      ["t", "CUT TO:", "text-align:right;"],
    ];
    const lines = spec.map(([k, t, st]) => {
      const d = el("div", "", body); d.style.cssText = M + st;
      if (k === "sp") return null;
      const tx = el("span", "", d); const car = el("span", "", d);
      car.style.cssText = "display:inline-block;width:.6em;height:1.1em;margin-left:2px;vertical-align:-0.18em;background:#141416;";
      return { k, t, d, tx, car };
    }).filter(Boolean);
    // ember highlighter over the dialogue line
    const dl = lines.find(l => l.k === "d");
    dl.d.style.position = "relative";
    const hl = el("div", "", dl.d);
    hl.style.cssText = "position:absolute;left:96px;top:6px;height:50px;width:0;background:rgba(255,90,31,.55);mix-blend-mode:multiply;border-radius:3px 8px 6px 3px;transform:skewX(-6deg);transform-origin:0 50%";
    return { page, lines, hl, still: page.querySelector(".still"), ph: page.querySelector(".ph"), note: page.querySelector(".note"), total: lines.reduce((a, l) => a + l.t.length, 0) };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // page glides up and settles with a touch of paper rotation; lifts away at the end
    const up = spring(lt - 0.0, 0.74, 12);
    const ex = k.out(0.2, iCubic);
    const y = (1 - up) * 1900 - ex * 2000, rot = (1 - up) * -5 - 0.8 * up + ex * 3;
    const covered = up > 0.35 && ex < 0.55;
    L.hud(covered ? false : "full");
    s.page.style.transform = `translateY(${y.toFixed(1)}px) rotate(${rot.toFixed(3)}deg)`;
    s.page.style.filter = ex > 0.01 ? `blur(${(ex * 10).toFixed(1)}px)` : "none";
    vis(s.page, lt > -0.01);
    // the shot behind softens and dims
    const bg = Math.min(k.inn(0.3), 1 - k.out(0.2, ioCubic));
    L.video({ blur: 16 * bg, filter: `brightness(${(1 - 0.5 * bg).toFixed(3)})` });
    // typing: one running character budget across every line
    const typed = Math.floor(s.total * clamp((lt - 0.16) / 0.64));
    let left = typed, caretSet = false;
    for (const l of s.lines) {
      const n = clamp(left, 0, l.t.length); left -= l.t.length;
      txt(l.tx, l.t.slice(0, n));
      const showCaret = !caretSet && (n < l.t.length || left <= 0) && n > 0;
      if (showCaret) caretSet = true;
      l.car.style.visibility = showCaret && (lt < 0.8 || Math.floor(lt * 4) % 2 === 0) ? "visible" : "hidden";
    }
    if (typed === 0) s.lines[0].car.style.visibility = Math.floor(lt * 8) % 2 ? "hidden" : "visible";
    // highlighter swipe
    const h = ioCubic(clamp((lt - 0.82) / 0.14));
    s.hl.style.width = (h * 560).toFixed(1) + "px";
    // a still of the live shot, clipped to the page, and a handwritten note
    L.frameEl(s.ph);
    s.ph.style.backgroundSize = "640px 1138px"; s.ph.style.backgroundPosition = "-145px -150px";
    const sp = spring(lt - 0.3, 0.6, 15);
    fx(s.still, clamp(sp * 2), 0, `translateY(${((1 - sp) * 40).toFixed(1)}px) rotate(${(3 + (1 - sp) * 6).toFixed(2)}deg)`);
    const nw = ioCubic(clamp((lt - 0.88) / 0.16));
    s.note.style.clipPath = `inset(0 ${(100 - nw * 100).toFixed(1)}% 0 0)`;
  },
});
