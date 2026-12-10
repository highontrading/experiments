// Foreground Pass: the camera slides sideways past the edge of a bookcase right in front of the lens. A huge, deeply
// defocused walnut upright and its book spines sweep across the frame as a natural wipe, the lens racks back into focus on him.
FX.def("cs_foreground-pass", {
  name: "Foreground Pass", cat: "frame",
  desc: "The camera dollies sideways past a bookcase right in front of the lens: a huge, creamy out-of-focus walnut upright with its book spines sweeps across the frame as a natural wipe, its window-lit edge glowing, and the lens racks back into focus on him as it clears.",
  use: "Organic transitions between beats or scenes, documentary-style reveals, or closing a sequence without any graphic look.",
  needs: [],
  params: {},
  pre: 0.02, post: 0.06,
  sfx: [["whoosh-long", 0.06, -17, 0.5], ["pv-whoosh", 0.36, -19, -0.3], ["pv-glow", 0.78, -22, 0]],
  setup(L) {
    const FW = 1300, FH = 2200;
    const cv = document.createElement("canvas"); cv.width = FW; cv.height = FH;
    const g = cv.getContext("2d");
    // sharp source: book spines on shelves to the left of a thick walnut upright
    const src = document.createElement("canvas"); src.width = FW; src.height = FH;
    const s = src.getContext("2d"), r = rng(2024);
    const UP0 = 760, UP1 = 1010;   // the upright
    const shelves = [80, 760, 1440, 2120];
    const spine = ["#5A2A1C", "#7A5A34", "#2E3B3A", "#C8B08A", "#8C6A48", "#3A2418", "#A88458", "#E2D3BB", "#4A3A2A", "#6E2E1E"];
    for (let k2 = 0; k2 < shelves.length - 1; k2++) {
      const top = shelves[k2] + 26, bot = shelves[k2 + 1];
      let x = 40;
      while (x < UP0 - 10) { const w = 34 + r() * 46, h = (bot - top) * (0.62 + r() * 0.34), c = spine[Math.floor(r() * spine.length)];
        const lean = r() < 0.12 ? (r() - 0.5) * 0.12 : 0;
        s.save(); s.translate(x + w / 2, bot); s.rotate(lean);
        const bg = s.createLinearGradient(-w / 2, 0, w / 2, 0); bg.addColorStop(0, "rgba(0,0,0,.35)"); bg.addColorStop(0.5, "rgba(0,0,0,0)"); bg.addColorStop(1, "rgba(255,230,190,.18)");
        s.fillStyle = c; s.fillRect(-w / 2, -h, w - 3, h); s.fillStyle = bg; s.fillRect(-w / 2, -h, w - 3, h);
        s.fillStyle = "rgba(240,220,180,.35)"; s.fillRect(-w / 2 + 6, -h * 0.82, w - 15, 6); s.fillRect(-w / 2 + 6, -h * 0.2, w - 15, 4);
        s.restore(); x += w; }
      // shelf board
      const sb = s.createLinearGradient(0, shelves[k2 + 1] - 6, 0, shelves[k2 + 1] + 30);
      sb.addColorStop(0, "#4A3222"); sb.addColorStop(0.3, "#2A1A10"); sb.addColorStop(1, "#140C06");
      s.fillStyle = sb; s.fillRect(0, shelves[k2 + 1] - 6, UP0, 40);
    }
    // the dark interior behind the books
    s.globalCompositeOperation = "destination-over"; s.fillStyle = "#1A100A"; s.fillRect(0, 0, UP0, FH); s.globalCompositeOperation = "source-over";
    // walnut upright with grain and a window-lit right edge
    const ug = s.createLinearGradient(UP0, 0, UP1, 0);
    ug.addColorStop(0, "#1A0F08"); ug.addColorStop(0.3, "#3A2617"); ug.addColorStop(0.75, "#4E3420"); ug.addColorStop(0.93, "#B08458"); ug.addColorStop(1, "#F0CC98");
    s.fillStyle = ug; s.fillRect(UP0, 0, UP1 - UP0, FH);
    for (let i = 0; i < 40; i++) { s.strokeStyle = `rgba(20,10,4,${(0.08 + r() * 0.12).toFixed(2)})`; s.lineWidth = 1 + r() * 3; const x = UP0 + 10 + r() * (UP1 - UP0 - 30);
      s.beginPath(); s.moveTo(x, 0); for (let y = 0; y <= FH; y += 80) s.lineTo(x + Math.sin(y * 0.004 + i) * 8, y); s.stroke(); }
    // defocus: a big lens blur, plus a touch of horizontal motion smear (the camera is moving)
    g.filter = "blur(30px)";
    g.drawImage(src, 0, 0); g.drawImage(src, 0, 0);
    for (let i = -3; i <= 3; i++) { if (!i) continue; g.globalAlpha = 0.18; g.drawImage(src, i * 16, 0); }
    g.globalAlpha = 1; g.filter = "none";
    // halation on the bright edge
    g.globalCompositeOperation = "screen"; g.filter = "blur(40px)"; g.globalAlpha = 0.5;
    g.fillStyle = "#FF9A5A"; g.fillRect(UP1 - 40, 0, 70, FH);
    g.globalAlpha = 1; g.filter = "none"; g.globalCompositeOperation = "source-over";
    const fg = el("canvas", "", L.OV); fg.width = FW; fg.height = FH;
    fg.getContext("2d").drawImage(cv, 0, 0);
    fg.style.cssText = `position:absolute;left:0;top:-140px;width:${FW}px;height:${FH}px;`;
    // soft dark falloff the foreground throws onto the shot
    const sh = el("div", "abs", L.OV);
    sh.style.cssText = "left:0;top:0;width:700px;height:1920px;background:linear-gradient(90deg, rgba(20,10,4,.55), rgba(20,10,4,0));";
    L.OV.insertBefore(sh, fg);
    return { fg, sh, FW, UP1 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // the dolly: one smooth move; the foreground (close to the lens) moves far faster than the room
    const mv = ioCubic(clamp((lt - 0.04) / 1.05));
    const fx0 = 1100, fx1 = -s.FW - 60;
    const x = lerp(fx0, fx1, mv);
    s.fg.style.transform = `translateX(${x.toFixed(1)}px)`;
    s.fg.style.display = mv > 0 && mv < 1 ? "block" : "none";
    // its shadow trails just right of the upright (light comes from the window on the right, so the room behind darkens left of the edge)
    const ex = x + s.UP1;
    s.sh.style.transform = `translateX(${(ex - 20).toFixed(1)}px)`;
    s.sh.style.opacity = (Math.sin(Math.PI * mv) * 0.9).toFixed(3);
    s.sh.style.display = mv > 0 && mv < 1 ? "block" : "none";
    // room parallax: small slide that eases back to rest by t1; slight scale to keep edges covered
    const camOut = Math.sin(Math.PI * clamp(lt / d)) ;
    const cx = -46 * ioSine(clamp(lt / 0.9)) * (1 - ioCubic(clamp((lt - 0.9) / (d - 0.9))));
    L.cam({ s: 1 + 0.09 * camOut, ox: 540, oy: 960, x: cx });
    // rack focus: the room is soft while the foreground crosses, then pulls sharp on him
    const soft = Math.sin(Math.PI * clamp((lt - 0.12) / 0.95));
    L.video({ blur: Math.max(0, soft) * 5 });
  },
});
