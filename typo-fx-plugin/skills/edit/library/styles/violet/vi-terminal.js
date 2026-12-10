// Terminal: a glassy console window; the line is typed character by character on each word's beat after a prompt, with a block cursor.
VFX.style({
  id: "vi-terminal", name: "Terminal Type", bg: "violet", family: "format",
  fonts: ["JetBrains Mono"],
  desc: "A dark glass console window types the line in monospace after a magenta prompt, key words syntax-highlighted in cyan, with a blinking block cursor.",
  use: "Dev, AI and productivity content: makes any line feel like a command being executed.",
  needs: [],
  render(c, S) {
    const out = 1 - S.outP;
    const inK = U.outQuint(U.inv(0, 0.35, S.lt));
    const X0 = 80, X1 = 1000, Y0 = 1030, Hh = 400, pad = 44;
    c.save(); c.globalAlpha = out * U.clamp(inK * 1.5);
    c.translate(0, (1 - inK) * 40);
    // window
    c.shadowColor = "rgba(5,2,20,0.6)"; c.shadowBlur = 50; c.shadowOffsetY = 20;
    U.rr(c, X0, Y0, X1 - X0, Hh, 26); c.fillStyle = "rgba(14,10,34,0.86)"; c.fill();
    c.shadowColor = "transparent";
    c.strokeStyle = "rgba(199,182,255,0.35)"; c.lineWidth = 2; c.stroke();
    // title bar
    c.save(); U.rr(c, X0, Y0, X1 - X0, Hh, 26); c.clip();
    c.fillStyle = "rgba(199,182,255,0.08)"; c.fillRect(X0, Y0, X1 - X0, 64); c.restore();
    ["#ff5f8a", "#ffc65f", "#5fffb0"].forEach((col, i) => { c.beginPath(); c.arc(X0 + 40 + i * 34, Y0 + 32, 10, 0, 7); c.fillStyle = col; c.fill(); });
    c.font = U.font(24, "JetBrains Mono", 500); c.fillStyle = "rgba(199,182,255,0.6)"; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("~/reels — caption.sh", (X0 + X1) / 2, Y0 + 33);
    // typed text
    const size = 54; c.font = U.font(size, "JetBrains Mono", 600); c.textAlign = "left"; c.textBaseline = "alphabetic";
    const cw = c.measureText("M").width, cols = Math.floor((X1 - X0 - pad * 2) / cw) - 2;
    // character stream with per-char reveal time
    const prompt = "❯ ";
    const chars = []; // {ch, t, col}
    S.words.forEach((w, i) => {
      const s = w.w + (i < S.words.length - 1 ? " " : "");
      const span = Math.min(0.32, Math.max(0.12, (w.t1 - w.t0) * 0.8));
      for (let j = 0; j < s.length; j++) chars.push({ ch: s[j], t: w.t0 - 0.02 + span * j / Math.max(1, w.w.length), col: w.emph ? "#3ff5ff" : "#f2edff", w: i });
    });
    // wrap by words into lines of `cols` chars (first line shortened by prompt)
    const lines = [[]]; let n = 2, wordBuf = [];
    const flushWord = () => { if (n + wordBuf.length > cols && lines[lines.length - 1].length) { lines.push([]); n = 0; } lines[lines.length - 1].push(...wordBuf); n += wordBuf.length; wordBuf = []; };
    chars.forEach(ch => { wordBuf.push(ch); if (ch.ch === " ") flushWord(); }); flushWord();
    const visible = chars.filter(ch => S.lt >= ch.t).length;
    let k = 0, curX = X0 + pad, curY = Y0 + 140;
    const lh = size * 1.32, maxLines = 4;
    // which lines are visible (scroll)
    let lastLine = 0; { let cnt = 0; lines.forEach((ln, li) => { if (cnt < visible) lastLine = li; cnt += ln.length; }); }
    const first = Math.max(0, lastLine - maxLines + 1);
    lines.forEach((ln, li) => {
      const y = Y0 + 140 + (li - first) * lh;
      let x = X0 + pad;
      if (li === 0) { if (li >= first) { c.fillStyle = "#ff3fd8"; c.fillText(prompt, x, y); } x += cw * 2; }
      ln.forEach(ch => {
        if (k < visible && li >= first) { c.fillStyle = ch.col; c.fillText(ch.ch, x, y); curX = x + cw; curY = y; }
        if (k === visible - 1) { curX = x + cw; curY = y; }
        k++; x += cw;
      });
      if (li === 0 && visible === 0) { curX = X0 + pad + cw * 2; curY = y; }
    });
    // cursor
    const typing = chars.some(ch => ch.t <= S.lt && S.lt - ch.t < 0.12);
    if (typing || Math.floor(S.lt * 2.4) % 2 === 0) { c.fillStyle = "#c7b6ff"; c.fillRect(curX + 2, curY - size * 0.8, cw * 0.9, size * 0.98); }
    c.restore();
  },
});
