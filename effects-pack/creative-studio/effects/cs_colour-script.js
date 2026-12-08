// Colour Script: a walnut card slides up beside him and the footage is reduced, frame by frame, to a film colour
// script: each frame squeezed into a thin bar that keeps its vertical colour (cream wall, walnut piano, rug) streams
// in from the right; a vermilion playhead finds the current frame and the strip scrolls on.
FX.def("cs_colour-script", {
  name: "Colour Script", cat: "data",
  desc: "A walnut card slides up and the clip is reduced, frame by frame, to a film colour script: every frame is squeezed into a thin bar of its own colours that streams in from the right, building a warm barcode of the whole take, while a vermilion playhead marks the current moment.",
  use: "Mood, palette, grading, 'the vibe of this video' or recap moments: a filmmaker's way of showing a whole piece at once.",
  needs: [],
  params: { label: "COLOUR SCRIPT", n: 60 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.2], ["pv-shimmer", 0.1, -22], ["pv-typing", 0.14, -27, 0.1], ["pv-tick", 0.66, -20, 0.2], ["pv-click", 0.7, -19, 0.2], ["pv-whoosh", 1.0, -22, -0.2]],
  setup(L) {
    const P = this.params, N = P.n;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:60px;top:1232px;width:880px;height:276px;border-radius:28px;overflow:hidden;
      background:linear-gradient(170deg,rgba(51,38,27,.92),rgba(30,22,15,.94));border:1px solid rgba(244,235,221,.16);
      backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:0 30px 70px rgba(24,12,4,.6),0 8px 20px rgba(24,12,4,.4),inset 0 1px 0 rgba(255,240,220,.12);`;
    card.innerHTML = `<div style="position:absolute;left:32px;right:32px;top:24px;display:flex;justify-content:space-between;align-items:baseline">
        <span style="font:500 21px var(--mono);letter-spacing:.24em;color:var(--muted)">${P.label}</span>
        <span style="font:400 34px/1 var(--serif);color:var(--cream)"><i>Take</i> 01 <span class="tc" style="font:500 21px var(--mono);letter-spacing:.14em;color:var(--tan);margin-left:12px">00:00:00</span></span></div>`;
    const strip = el("canvas", "", card); strip.width = 816; strip.height = 150; strip.style.cssText = "position:absolute;left:32px;top:80px;border-radius:6px;";
    const ruler = el("div", "abs", card); ruler.style.cssText = "left:32px;right:32px;top:238px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.14em;color:var(--faint)";
    ruler.innerHTML = "<span>00s</span><span>03s</span><span>06s</span><span>09s</span><span>12s</span>";
    const GAP = 5, BW = (816 - (N / 5 - 1) * GAP) / N;
    const bars = document.createElement("canvas"); bars.width = N; bars.height = 150; const bg = bars.getContext("2d");
    const tmp = document.createElement("canvas"); tmp.width = 8; tmp.height = 150; const tg = tmp.getContext("2d");
    const urls = Array.from({ length: N }, (_, i) => L.srcUrl(Math.min(359, Math.round(i * 360 / N))));
    const imgs = urls.map(u => { const im = new Image(); im.src = u; return im; });
    return { card, strip, sg: strip.getContext("2d"), tc: card.querySelector(".tc"), bars, bg, tmp, tg, urls, imgs, N, BW, done: new Uint8Array(N), GAP };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, N = s.N, BW = s.BW;
    s.urls.forEach(u => L.need(u));
    const inP = spring(lt, 0.7, 14), outP = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.card, clamp(lt / 0.06) * (1 - outP), (1 - clamp(inP)) * 6, `translateY(${((1 - inP) * 120 + outP * 80).toFixed(1)}px)`);
    const F = k.F; s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      // build bars once each image is decoded (cache: same result for every frame)
      s.imgs.forEach((im, i) => { if (s.done[i] || !(im.complete && im.naturalWidth)) return;
        s.tg.imageSmoothingQuality = "high"; s.tg.drawImage(im, 0, 0, 8, 150); s.bg.drawImage(s.tmp, 0, 0, 8, 150, i, 0, 1, 150); s.done[i] = 1; });
      const g = s.sg; g.clearRect(0, 0, 816, 150);
      // bars stream in from the right: bar i arrives at time ti, sliding from the right edge
      const fill = ioSine(clamp((lt - 0.12) / 0.56));
      const shown = fill * N;
      g.imageSmoothingEnabled = false;
      for (let i = 0; i < N; i++) {
        const a = clamp(shown - i);
        if (a <= 0) break;
        const x0 = i * BW + Math.floor(i / 5) * s.GAP, x = x0 + (1 - oCubic(a)) * (816 - x0);
        g.globalAlpha = clamp(a * 2);
        g.drawImage(s.bars, i, 0, 1, 150, x, 0, (i % 5 === 4 ? BW : Math.ceil(BW) + 0.5), 150);
      }
      g.globalAlpha = 1;
      // subtle film sheen + frame lines
      const sh = g.createLinearGradient(0, 0, 0, 150); sh.addColorStop(0, "rgba(255,240,220,.10)"); sh.addColorStop(0.5, "rgba(255,240,220,0)"); sh.addColorStop(1, "rgba(24,12,4,.25)");
      g.globalCompositeOperation = "source-atop"; g.fillStyle = sh; g.fillRect(0, 0, 816, 150); g.globalCompositeOperation = "source-over";
      // playhead at the current reel time (relative to the 12 s take), arrives with a spring
      const cur = clamp(k.t / 12) * 816;
      const pp = clamp(spring(lt - 0.62, 0.55, 16), 0, 1.2);
      if (pp > 0) {
        const px = lerp(816, cur, pp);
        g.fillStyle = "rgba(24,12,4,.55)"; g.fillRect(px - 4, 0, 8, 150);
        g.fillStyle = "#E4572E"; g.fillRect(px - 1.5, 0, 3, 150);
        g.beginPath(); g.moveTo(px - 9, 0); g.lineTo(px + 9, 0); g.lineTo(px, 12); g.closePath(); g.fill();
      }
    };
    const ready = s.imgs.every(im => im.complete && im.naturalWidth);
    if (ready) draw(); else Promise.all(s.imgs.map(im => im.decode().catch(() => {}))).then(draw);
    const secs = k.t, ss = Math.floor(secs), fr = Math.floor((secs - ss) * 30);
    txt(s.tc, `00:${String(ss).padStart(2, "0")}:${String(fr).padStart(2, "0")}`);
  },
});
