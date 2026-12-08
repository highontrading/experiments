// Typewriter: a serif line types out key by key with an ember caret and a strike bounce, then is backspaced away.
FX.def("typewriter", {
  name: "Typewriter", cat: "text",
  desc: "A two-line serif statement types itself out key by key, each letter striking in with a tiny bounce behind a blinking ember caret, then backspaces away at speed.",
  use: "Statements, quotes and thesis lines: when the words themselves are the moment.",
  needs: [],
  params: { line1: "Quiet is", line2: "the new loud.", tag: "NO. 04" },   // line 2's last word is set in italic
  pre: 0.02, post: 0.08,
  sfx: [["pv-tick", 0.08, -20, -0.2], ["pv-tick2", 0.17, -21, 0.1], ["pv-tick", 0.26, -21, -0.1], ["pv-tick2", 0.36, -20, 0.2], ["pv-tick", 0.46, -21, 0],
        ["pv-tick2", 0.56, -21, -0.2], ["pv-tick", 0.66, -20, 0.1], ["pv-click", 0.8, -15], ["pv-reverse", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const scrim = el("div", "abs", L.OV);
    scrim.style.cssText = "left:0;top:1000px;width:1080px;height:920px;background:linear-gradient(180deg,rgba(10,10,11,0),rgba(10,10,11,.55) 45%,rgba(10,10,11,.75));";
    const meta = el("div", "abs", L.OV);
    meta.style.cssText = "left:92px;top:1540px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap;display:flex;gap:26px;";
    meta.innerHTML = `<span>${esc(P.tag)}</span><span style="color:var(--faint)">—</span><span class="c">00 / 22</span>`;
    const box = el("div", "abs", L.OV);
    box.style.cssText = "left:84px;top:1180px;width:900px;";
    const mk = (t, italicFrom) => { const ln = el("div", "", box); ln.style.cssText = "font:400 168px/1.0 var(--serif);letter-spacing:-.02em;color:var(--ivory);white-space:nowrap;height:168px;";
      return [...t].map((c, i) => { const s = el("span", "", ln); s.textContent = c === " " ? " " : c; s.style.display = "inline-block";
        if (italicFrom !== undefined && i >= italicFrom) s.style.fontStyle = "italic"; return s; }); };
    const l1 = String(P.line1), l2 = String(P.line2).replace(/\s+$/, "");
    const c1 = mk(l1), c2 = mk(l2, [...l2].length - [...l2.split(" ").pop()].length);
    const chars = [...c1, ...c2];
    const caret = el("div", "abs", box);
    caret.style.cssText = "left:0;top:0;width:7px;height:138px;background:var(--ember);border-radius:2px;box-shadow:0 0 22px rgba(255,90,31,.55);";
    // long lines: shrink both lines together so the longer one fits (~930 px). Measured from the laid-out glyphs on
    // the first frame, once the web fonts are loaded; the default copy never shrinks
    const lines = [...box.children].slice(0, 2);
    const st = { scrim, meta, cnt: meta.querySelector(".c"), box, chars, n1: c1.length, caret, cy: 22 };
    st.fit = () => {
      const w = Math.max(...[c1, c2].map(cs => cs.length ? cs[cs.length - 1].offsetLeft + cs[cs.length - 1].offsetWidth : 0));
      if (w <= 930) return;
      const K = 930 / w;
      lines.forEach(ln => { ln.style.fontSize = (168 * K).toFixed(1) + "px"; ln.style.height = (168 * K).toFixed(1) + "px"; });
      caret.style.height = (138 * K).toFixed(1) + "px"; st.cy = 22 * K;
    };
    return st;
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt, N = s.chars.length;
    const tStart = 0.06, cps = Math.max(30, N / 0.72);   // ~1 key per frame (faster for long lines so they finish typing)
    const typed = clamp(Math.floor((lt - tStart) * cps) + 1, 0, N);
    // backspace at the end: holds delete for the last ~0.2 s
    const del = clamp(Math.floor((lt - (k.d - 0.2)) * Math.max(130, N / 0.18)), 0, N);
    const shown = Math.max(0, typed - del);
    const ea = k.env(0.14, 0.12, oCubic, iCubic);
    fx(s.scrim, ea, 0);
    fx(s.meta, k.env(0.2, 0.14), 0, `translateY(${((1 - k.inn(0.3, oExpo)) * 16).toFixed(1)}px)`);
    txt(s.cnt, `${String(shown).padStart(2, "0")} / ${N}`);
    // key strike bounce: each key lands with a dip that decays
    let bounce = 0;
    s.chars.forEach((c, i) => {
      const tk = tStart + i / cps;                       // when this key strikes
      const on = i < shown;
      if (!on) { c.style.opacity = "0"; return; }
      const u = lt - tk;
      const sp = spring(u, 0.5, 34);
      const isDel = del > 0;
      c.style.opacity = isDel ? "1" : clamp(u / 0.03 + 0.25).toFixed(3);
      c.style.transform = isDel ? "none" : `translateY(${((1 - sp) * -18).toFixed(2)}px) scale(${(1 + (1 - sp) * 0.18).toFixed(3)})`;
      c.style.filter = !isDel && u < 0.05 ? `blur(${((1 - u / 0.05) * 2.5).toFixed(2)}px)` : "none";
      if (u >= 0 && u < 0.12) bounce += Math.sin(u / 0.12 * Math.PI) * (1 - u / 0.12) * 2.6;
    });
    s.box.style.transform = `translateY(${bounce.toFixed(2)}px)`;
    // caret: follows the last shown char; solid while typing, blinks when idle
    const last = shown > 0 ? s.chars[shown - 1] : null;
    let cx, cy;
    if (last) { cx = last.offsetLeft + last.offsetWidth + 8; cy = last.offsetTop + s.cy; }
    else { cx = 4; cy = s.cy; }
    if (shown === s.n1 && typed === shown && typed < N) { cx = 4; cy = s.chars[s.n1].offsetTop + s.cy; }   // carriage return
    const idle = typed >= N && del === 0;
    const blink = idle ? (Math.floor((lt - (tStart + N / cps)) / 0.13) % 2 === 0 ? 1 : 0.15) : 1;
    s.caret.style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;
    s.caret.style.opacity = (Math.min(k.inn(0.06), 1 - k.out(0.05)) * blink).toFixed(3);
  },
});
