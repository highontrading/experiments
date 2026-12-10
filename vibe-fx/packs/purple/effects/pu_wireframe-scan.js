// Wireframe Scan: a light-sheet scan line sweeps down him; behind it he is a lilac relief mesh on an ink silhouette,
// then the line sweeps back up and restores the real footage.
FX.def("pu_wireframe-scan", {
  name: "Wireframe Scan", cat: "person",
  desc: "A pearl light-sheet scan line sweeps down his body and turns him into a glowing lilac 3D relief mesh on an ink silhouette, then sweeps back up and restores him.",
  use: "Tech, AI, 'analysing the fit' or reveal moments: whenever the person should feel scanned, measured or digitised.",
  needs: ["cut", "head"],
  pre: 0.0, post: 0.08,
  sfx: [["pv-riser", 0.0, -22], ["pv-shimmer", 0.06, -17, -0.2], ["pv-tick2", 0.56, -20], ["pv-reverse", 0.66, -18, 0.2], ["pv-glass", 1.08, -21]],
  setup(L) {
    const sm = document.createElement("canvas"); sm.width = 270; sm.height = 480;
    const smx = sm.getContext("2d", { willReadFrequently: true });
    const sil = document.createElement("canvas"); sil.width = 540; sil.height = 960;
    const silx = sil.getContext("2d");
    const tagL = el("div", "abs", L.OV);
    tagL.style.cssText = "left:72px;top:0;display:flex;align-items:center;gap:12px;font:500 22px var(--mono);letter-spacing:.18em;color:var(--ivory);white-space:nowrap;";
    tagL.innerHTML = `<span style="width:10px;height:10px;border-radius:50%;background:var(--saffron);box-shadow:0 0 14px rgba(255,181,71,.8)"></span><span class="a">SCAN</span><span class="b" style="color:var(--lilac)">000%</span>`;
    const tagR = el("div", "abs", L.OV);
    tagR.style.cssText = "right:120px;top:0;font:500 20px var(--mono);letter-spacing:.18em;color:var(--lilac);white-space:nowrap;text-align:right;";
    const imgs = new Map();
    return { sm, smx, sil, silx, tagL, tagLb: tagL.querySelector(".b"), tagLa: tagL.querySelector(".a"), tagR, imgs };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // line position: down 0.04..0.56, hold, back up 0.70..1.10
    const pd = clamp((lt - 0.04) / 0.52), pu = clamp((lt - 0.70) / 0.40);
    const Y0 = 342, Y1 = 1905;
    const down = ioCubic(pd), up = ioCubic(pu);
    const ly = pu > 0 ? lerp(Y1, Y0, up) : lerp(Y0, Y1, down);
    const dir = pu > 0 ? -1 : 1;                       // +1 descending (trail above), -1 ascending (trail below)
    const lineIn = k.inn(0.12, oExpo), lineOut = clamp((lt - 1.06) / 0.1);
    const la = lineIn * (1 - oCubic(lineOut));
    const mesh = clamp((lt - 0.56) / 0.14) * (1 - pu);   // 0..1 shimmer during the full hold
    const F = k.F;
    // ---- labels riding the line
    const pct = pu > 0 ? 100 : Math.round(down * 100);
    txt(s.tagLa, pu > 0 ? "RESTORE" : "SCAN");
    txt(s.tagLb, String(pct).padStart(3, "0") + "%");
    const tagY = clamp(ly - 42 * dir - (dir < 0 ? 26 : 0), 360, 1540);
    fx(s.tagL, la, 0, `translateY(${tagY.toFixed(1)}px) translateX(${((1 - lineIn) * -30).toFixed(1)}px)`);
    s.tagR.innerHTML = `Y ${String(Math.round(ly)).padStart(4, "0")}<br><span style="color:var(--faint)">MESH 2,184 PTS</span>`;
    fx(s.tagR, la * 0.95, 0, `translateY(${(clamp(ly + (dir > 0 ? 18 : -78), 360, 1520)).toFixed(1)}px)`);

    const url = L.cutUrl(k.ft); L.need(url);
    let im = s.imgs.get(url);
    if (!im) { im = new Image(); im.src = url; s.imgs.set(url, im); if (s.imgs.size > 8) s.imgs.delete(s.imgs.keys().next().value); }
    s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      const c = L.cf;
      c.save();
      const cut = Math.max(0, Math.min(H, ly));
      if (cut > 1 && dir !== 0) {
        // ---- scanned region: night tint on the backdrop + scanner grid
        c.save(); c.beginPath(); c.rect(0, 0, W, cut); c.clip();
        const gt = c.createLinearGradient(0, Y0 - 40, 0, Y0 + 200); gt.addColorStop(0, "rgba(13,10,28,0)"); gt.addColorStop(1, "rgba(13,10,28,.36)");
        c.fillStyle = gt; c.fillRect(0, 0, W, cut);
        c.strokeStyle = "rgba(185,168,242,.07)"; c.lineWidth = 1; c.beginPath();
        for (let x = 60; x < W; x += 60) { c.moveTo(x + .5, 330); c.lineTo(x + .5, cut); }
        for (let y = 360; y < cut; y += 60) { c.moveTo(0, y + .5); c.lineTo(W, y + .5); }
        c.stroke();
        // ---- ink silhouette
        const sx = s.silx; sx.globalCompositeOperation = "source-over"; sx.clearRect(0, 0, 540, 960);
        sx.drawImage(im, 0, 0, 540, 960);
        sx.globalCompositeOperation = "source-in";
        const g = sx.createLinearGradient(0, 160, 0, 960); g.addColorStop(0, "#1E1744"); g.addColorStop(1, "#0D0A1C");
        sx.fillStyle = g; sx.fillRect(0, 0, 540, 960); sx.globalCompositeOperation = "source-over";
        c.shadowColor = "rgba(185,168,242,.6)"; c.shadowBlur = 34;
        c.globalAlpha = 0.97; c.drawImage(s.sil, 0, 0, W, H); c.globalAlpha = 1; c.shadowBlur = 0;
        // ---- relief mesh from luminance
        const m = s.smx; m.clearRect(0, 0, 270, 480); m.filter = "blur(1.6px)"; m.drawImage(im, 0, 0, 270, 480); m.filter = "none";
        const d = m.getImageData(0, 0, 270, 480).data;
        const A = (x, y) => d[(y * 270 + x) * 4 + 3], Lm = (x, y) => { const i = (y * 270 + x) * 4; return (d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15) / 255; };
        const yMax = Math.min(479, Math.floor(cut / 4) + 4);
        const buckets = [[], [], [], [], []];
        const wave = (y) => mesh > 0 ? 0.5 + 0.5 * Math.sin(y * 0.045 - lt * 26) : 0;
        // horizontal contour rows
        for (let y = 2; y <= yMax; y += 3) {
          let prev = null;
          for (let x = 0; x < 270; x += 2) {
            if (A(x, y) > 140) {
              const l = Lm(x, y), px = x * 4, py = y * 4 - l * 16;
              if (prev) { const b = Math.min(4, Math.floor((l * .75 + .2 + wave(py) * mesh * .35) * 5)); buckets[b].push(prev[0], prev[1], px, py); }
              prev = [px, py];
            } else prev = null;
          }
        }
        // vertical meridians (sparser)
        const vb = [];
        for (let x = 3; x < 270; x += 5) {
          let prev = null;
          for (let y = 0; y <= yMax; y += 2) {
            if (A(x, y) > 140) { const l = Lm(x, y), px = x * 4 + (l - .5) * 3, py = y * 4 - l * 16; if (prev) vb.push(prev[0], prev[1], px, py); prev = [px, py]; }
            else prev = null;
          }
        }
        c.lineCap = "round";
        c.strokeStyle = "rgba(185,168,242,.26)"; c.lineWidth = 1.1; c.beginPath();
        for (let i = 0; i < vb.length; i += 4) { c.moveTo(vb[i], vb[i + 1]); c.lineTo(vb[i + 2], vb[i + 3]); }
        c.stroke();
        const cols = ["rgba(130,112,226,.62)", "rgba(150,130,236,.7)", "rgba(185,168,242,.85)", "rgba(214,204,248,.92)", "rgba(245,241,250,.98)"];
        buckets.forEach((bk, i) => { c.strokeStyle = cols[i]; c.lineWidth = 1.2 + i * 0.22; c.beginPath();
          for (let j = 0; j < bk.length; j += 4) { c.moveTo(bk[j], bk[j + 1]); c.lineTo(bk[j + 2], bk[j + 3]); } c.stroke(); });
        // vertices: pearl points on bright nodes
        c.fillStyle = "rgba(245,241,250,.9)";
        for (let y = 2; y <= yMax; y += 6) for (let x = 3; x < 270; x += 10) {
          if (A(x, y) > 200 && Lm(x, y) > .55) { const py = y * 4 - Lm(x, y) * 16; c.fillRect(x * 4 - 1.2, py - 1.2, 2.4, 2.4); }
        }
        c.restore();
      }
      // ---- the light sheet
      if (la > 0.002) {
        c.globalAlpha = la;
        const gh = 170, gy0 = dir > 0 ? ly - gh : ly, g2 = c.createLinearGradient(0, ly - gh * dir, 0, ly);
        g2.addColorStop(0, "rgba(185,168,242,0)"); g2.addColorStop(1, "rgba(185,168,242,.22)");
        c.fillStyle = g2; c.fillRect(0, gy0, W, gh);
        const hw = W / 2 * lineIn;
        const g3 = c.createLinearGradient(W / 2 - hw, 0, W / 2 + hw, 0);
        g3.addColorStop(0, "rgba(245,241,250,0)"); g3.addColorStop(.18, "rgba(245,241,250,.75)"); g3.addColorStop(.5, "rgba(255,255,255,1)");
        g3.addColorStop(.82, "rgba(245,241,250,.75)"); g3.addColorStop(1, "rgba(245,241,250,0)");
        c.shadowColor = "rgba(185,168,242,.9)"; c.shadowBlur = 22;
        c.fillStyle = g3; c.fillRect(W / 2 - hw, ly - 1.5, hw * 2, 3);
        c.shadowBlur = 0;
        // end ticks
        c.fillStyle = "rgba(245,241,250,.85)";
        [72, W - 120].forEach(x => c.fillRect(x - 1, ly - 10, 2, 20));
        c.globalAlpha = 1;
      }
      c.restore();
    };
    if (im.complete && im.naturalWidth) draw(); else im.decode().then(draw).catch(() => {});
  },
});
