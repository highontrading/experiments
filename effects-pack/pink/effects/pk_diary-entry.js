// Diary Entry: a lined cream diary page rises into the shot; the date header sits in serif, a handwritten line writes
// itself in wine ink, an ember underline is drawn under the last words, a pressed flower is taped to the corner.
FX.def("pk_diary-entry", {
  name: "Diary Entry", cat: "text",
  desc: "A lined cream diary page with a serif date header rises into the shot; two handwritten lines write themselves in wine ink, an ember pen stroke underlines the last words, and a pressed rose is taped to the corner.",
  use: "Personal, confessional or 'dear diary' beats: inner thoughts, notes to self, a quiet caption with feeling.",
  needs: [],
  params: { day: "Tuesday", date: "08 · 12 · 26", line1: "wore the cream tee again,", line2: "felt like the main character." },
  pre: 0.04, post: 0.12,
  sfx: [["paper", 0.0, -15], ["pv-swipe", 0.02, -22], ["pv-typing", 0.18, -26], ["pv-typing", 0.5, -26], ["pv-tick", 0.86, -22], ["paper", 1.0, -18]],
  setup(L) {
    const P = this.params, PW = 780, PH = 470;
    const pg = el("div", "abs", L.OV);
    pg.style.cssText = `left:${540 - PW / 2}px;top:1090px;width:${PW}px;height:${PH}px;transform-origin:50% 100%;`;
    const sh = el("div", "abs", pg);
    sh.style.cssText = "left:16px;right:16px;top:26px;bottom:-12px;border-radius:10px;background:rgba(110,26,49,.42);filter:blur(26px);";
    const paper = el("div", "abs", pg);
    paper.style.cssText = `inset:0;border-radius:6px 10px 10px 6px;overflow:hidden;background:linear-gradient(100deg,#EFE2D8 0%,#FFF9F3 7%,#FFFBF6 60%,#F8EEE6 100%);box-shadow:0 1px 0 rgba(255,255,255,.8) inset;`;
    let lines = "";
    for (let y = 150; y < PH - 20; y += 64) lines += `<line x1="0" y1="${y}" x2="${PW}" y2="${y}" stroke="#C9707F" stroke-opacity=".38" stroke-width="1.5"/>`;
    paper.innerHTML = `<svg width="${PW}" height="${PH}" style="position:absolute;inset:0">
        <filter id="de-fib"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" seed="12"/><feColorMatrix values="0 0 0 0 .6 0 0 0 0 .45 0 0 0 0 .42 0 0 0 .16 0"/></filter>
        <rect width="100%" height="100%" filter="url(#de-fib)"/>
        ${lines}
        <line x1="96" y1="0" x2="96" y2="${PH}" stroke="#8E2440" stroke-opacity=".45" stroke-width="1.5"/>
        <line x1="101" y1="0" x2="101" y2="${PH}" stroke="#8E2440" stroke-opacity=".25" stroke-width="1"/>
        ${[70, 235, 400].map(y => `<circle cx="40" cy="${y}" r="13" fill="#E6C9C0"/><circle cx="40" cy="${y - 2}" r="11" fill="#D9B3AA" opacity=".55"/>`).join("")}
      </svg>
      <div style="position:absolute;left:128px;top:42px;right:44px;display:flex;align-items:baseline;justify-content:space-between">
        <div class="serif" style="font-size:66px;line-height:1;color:var(--wine)"><i>${P.day}</i></div>
        <div style="font:500 22px var(--mono);letter-spacing:.18em;color:var(--muted)">${P.date}&nbsp;&nbsp;·&nbsp;&nbsp;Nº 027</div>
      </div>`;
    const mkLine = (t, top) => {
      const w = el("div", "abs", paper);
      w.style.cssText = `left:126px;top:${top}px;height:84px;width:0;overflow:hidden;white-space:nowrap;`;
      w.innerHTML = `<span style="display:inline-block;font:400 60px/84px Hand;color:#5A1328;letter-spacing:.005em">${t}</span>`;
      return w;
    };
    const l1 = mkLine(P.line1, 150 + 64 - 62), l2 = mkLine(P.line2, 150 + 128 - 62);
    // ember underline (hand-drawn stroke) under the last words of line 2
    const ul = el("div", "abs", paper);
    ul.style.cssText = "left:378px;top:296px;width:330px;height:40px;";
    ul.innerHTML = `<svg width="330" height="40" style="overflow:visible"><path d="M4 20 C 70 12, 150 27, 230 15 S 310 17, 322 10" fill="none" stroke="#FF5A1F" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/></svg>`;
    // pressed rose + washi tape, top-right corner
    const fl = el("div", "abs", pg);
    fl.style.cssText = `left:560px;top:280px;width:240px;height:300px;transform-origin:120px 110px;`;
    const r = rng(921);
    const petal = (a, len, wd, c0, c1, o) => {
      const j = () => (r() - 0.5) * 10;
      return `<g transform="rotate(${a.toFixed(1)} 120 110)"><path d="M120 110 C ${120 - wd + j()} ${110 - len * 0.35}, ${120 - wd * 0.9 + j()} ${110 - len + j()}, ${120 + j() * 0.4} ${110 - len} C ${120 + wd * 0.9 + j()} ${110 - len + j()}, ${120 + wd + j()} ${110 - len * 0.35}, 120 110Z"
        fill="url(#${c0})" fill-opacity="${o}" stroke="${c1}" stroke-opacity=".35" stroke-width="1.2"/>
        <path d="M120 106 Q ${120 + j()} ${110 - len * 0.5} ${120 + j() * 0.5} ${110 - len * 0.88}" stroke="#5A1328" stroke-opacity=".16" stroke-width="1" fill="none"/></g>`;
    };
    let petals = "";
    for (let i = 0; i < 7; i++) petals += petal(i * 51.4 + r() * 14, 78 + r() * 12, 44 + r() * 8, "de-p1", "#8E2440", 0.7);
    for (let i = 0; i < 6; i++) petals += petal(i * 60 + 25 + r() * 10, 54 + r() * 8, 32 + r() * 6, "de-p2", "#6E1A31", 0.75);
    for (let i = 0; i < 4; i++) petals += petal(i * 90 + 10 + r() * 10, 30 + r() * 6, 20, "de-p3", "#4A0E20", 0.85);
    fl.innerHTML = `<svg width="240" height="300" style="overflow:visible">
        <defs><filter id="de-ps"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#6E1A31" flood-opacity=".22"/></filter>
          <radialGradient id="de-p1" cx="120" cy="110" r="96" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#8E2440"/><stop offset=".55" stop-color="#C25B72"/><stop offset="1" stop-color="#E8A5B0"/></radialGradient>
          <radialGradient id="de-p2" cx="120" cy="110" r="66" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6E1A31"/><stop offset="1" stop-color="#B04A63"/></radialGradient>
          <radialGradient id="de-p3" cx="120" cy="110" r="36" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#4A0E20"/><stop offset="1" stop-color="#8E2440"/></radialGradient></defs>
        <g filter="url(#de-ps)">
          <path d="M120 150 C 118 190, 128 230, 112 300" stroke="#8A6A3E" stroke-width="3.5" fill="none" stroke-linecap="round"/>
          <path d="M118 214 C 92 198, 66 202, 50 218 C 76 228, 100 226, 118 214Z" fill="#A08756" opacity=".8"/>
          <path d="M118 214 L 60 216" stroke="#6E5530" stroke-opacity=".4" stroke-width="1"/>
          <path d="M121 248 C 148 234, 172 238, 186 254 C 160 262, 140 260, 121 248Z" fill="#8F7448" opacity=".8"/>
          ${petals}
        </g>
        <rect x="70" y="236" width="110" height="36" fill="#F3C9CF" fill-opacity=".7" transform="rotate(-20 125 254)"/>
        <rect x="70" y="236" width="110" height="36" fill="none" stroke="#FFF7F0" stroke-opacity=".45" stroke-dasharray="3 4" transform="rotate(-20 125 254)"/>
      </svg>`;
    return { pg, l1, l2, ul: ul.querySelector("path"), fl };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const sp = spring(lt + 0.01, 0.7, 13);
    s.pg.style.opacity = (clamp(lt / 0.08)).toFixed(3);
    s.pg.style.transform = `translateY(${((1 - sp) * 700 + ex * 900).toFixed(1)}px) rotate(${(-2.5 + (1 - sp) * 9 + ex * 6).toFixed(3)}deg)`;
    // writing: steady hand speed with a soft start/stop per line
    const w1 = ioSine(clamp((lt - 0.16) / 0.34)), w2 = ioSine(clamp((lt - 0.5) / 0.36));
    s.l1.style.width = `${(w1 * 600).toFixed(1)}px`;
    s.l2.style.width = `${(w2 * 640).toFixed(1)}px`;
    s.ul.setAttribute("stroke-dashoffset", (1 - oCubic(clamp((lt - 0.84) / 0.14))).toFixed(4));
    // the pressed flower settles on its own spring (a beat later)
    const fs = spring(lt - 0.1, 0.6, 14);
    s.fl.style.transform = `translate(${((1 - fs) * 60).toFixed(1)}px,${((1 - fs) * 40).toFixed(1)}px) rotate(${(78 + (1 - fs) * 24).toFixed(2)}deg) scale(${(0.7 + 0.08 * fs).toFixed(3)})`;
    s.fl.style.opacity = clamp((lt - 0.1) / 0.08).toFixed(3);
  },
});
