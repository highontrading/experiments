// ASCII Body: a scan converts him, head to toe, into a figure of mono characters (density = brightness);
// the glyphs shimmer, then the grid gets finer and finer until it resolves back into the real footage.
FX.def("rd_ascii-body", {
  name: "ASCII Body", cat: "person",
  desc: "A hairline scan redraws him head to toe in ivory monospace characters on a darkened set, the glyphs shimmer like live code, then the type grid gets finer and finer until it resolves back into him.",
  use: "Tech, AI, 'decoded' or 'the system' moments: turns the speaker into data for a beat without losing who he is.",
  needs: ["cut", "plate"],
  params: { ramp: " .·:-=+*#%@", label: "ASCII · MONO 10" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-typing", 0.06, -20], ["pv-tick2", 0.32, -22], ["pv-shimmer", 0.72, -20], ["pv-reverse", 0.86, -20]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = W; cv.height = H;
    const real = el("div", "person", L.IB);           // the real him, below the scan line / fading back in at the end
    const scan = el("div", "abs", L.IF);
    scan.style.cssText = "left:0;width:1080px;top:0;height:2px;background:var(--champagne);box-shadow:0 0 16px rgba(230,207,159,.6);";
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1430px;font:500 22px/1.7 var(--mono);letter-spacing:.22em;color:var(--ivory);white-space:nowrap;";
    lab.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:16px"></div><span class="g"></span><br><span style="color:var(--muted)" class="d"></span>`;
    const smp = document.createElement("canvas"); smp.width = 220; smp.height = 400;
    const sctx = smp.getContext("2d", { willReadFrequently: true });
    // preload the footage + masks of this window so pixels can be read synchronously
    const cache = {};
    const f0 = Math.max(0, Math.floor((L.item.t0 - 0.1) * 24)), f1 = Math.min(357, Math.ceil((L.item.t1 + 0.2) * 24));
    for (let f = f0; f <= f1; f++) { const a = new Image(), b = new Image(); a.src = L.srcUrl(f); b.src = L.maskUrl(f); cache[f] = [a, b]; }
    return { cv, ctx: cv.getContext("2d"), real, scan, lab, g: lab.querySelector(".g"), dd: lab.querySelector(".d"), smp, sctx, cache };
  },
  draw(s, f, F, cw, ch, scanY, alpha, champ) {
    const [im, mk] = s.cache[f];
    const cols = Math.ceil(W / cw), rows = Math.ceil(H / ch), c = s.sctx;
    c.clearRect(0, 0, cols, rows); c.drawImage(im, 0, 0, cols, rows);
    const src = c.getImageData(0, 0, cols, rows).data;
    c.clearRect(0, 0, cols, rows); c.drawImage(mk, 0, 0, cols, rows);
    const msk = c.getImageData(0, 0, cols, rows).data;
    const g = s.ctx, R = this.params.ramp, n = R.length - 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if (alpha <= 0.002) return;
    g.font = `500 ${Math.round(ch * 0.92)}px Mono`; g.textBaseline = "top"; g.textAlign = "center";
    const rnd = rng(F * 131 + 7);
    for (let y = 0; y < rows; y++) {
      const py = y * ch; if (py > scanY) break;
      for (let x = 0; x < cols; x++) {
        const i = (y * cols + x) * 4, m = msk[i] / 255; const r1 = rnd();
        if (m < 0.45) continue;
        const l = (0.3 * src[i] + 0.59 * src[i + 1] + 0.11 * src[i + 2]) / 255;
        const v = clamp((l - 0.02) / 0.92);                      // normalise: trousers ~ low, tee ~ high
        const u = v < 0.25 ? v / 0.25 * 0.5 : 0.5 + (v - 0.25) / 0.75 * 0.5;   // lifts the darks, keeps texture in the tee
        let gi = 2 + Math.round(u * (n - 2));
        if (r1 < 0.12) gi = clamp(gi + (r1 < 0.06 ? 1 : -1), 1, n); // live shimmer
        const hot = r1 > 1 - champ;
        g.fillStyle = hot ? "rgba(230,207,159,1)" : v > 0.3 ? `rgba(242,237,227,${(0.62 + 0.38 * v).toFixed(3)})` : `rgba(233,185,181,${(0.62 + 0.8 * v).toFixed(3)})`;
        g.globalAlpha = alpha * Math.min(1, m * 1.3);
        g.fillText(R[gi], x * cw + cw / 2, py);
      }
    }
    g.globalAlpha = 1;
  },
  frame(k, L, s) {
    const lt = k.lt, f = k.ft;
    // timeline: scan in 0-0.3s, hold with shimmer, resolve over the last 0.36s
    const sc = ioCubic(clamp(lt / 0.32));
    const [hx, ht] = k.head;
    const scanY = lerp(ht - 30, 1930, sc);
    const rs = clamp((k.t - (k.t1 - 0.38)) / 0.36);             // resolve
    const cell = lerp(10, 3.5, ioCubic(rs));
    const cw = cell, ch = cell * 1.7;
    const aA = 1 - ioCubic(clamp((rs - 0.45) / 0.55));
    const realOn = ioCubic(clamp((rs - 0.4) / 0.6));
    const champ = 0.018 * (1 - rs);
    // set: empty plate, darkened to oxblood so the ivory type reads
    const dk = Math.min(oCubic(clamp(lt / 0.3)), 1 - ioCubic(clamp((rs - 0.3) / 0.7)));
    L.video({ hide: true });
    L.plate(true, `brightness(${(1 - 0.62 * dk).toFixed(3)}) saturate(${(1 - 0.2 * dk).toFixed(3)})`);
    // the real him: below the scan on entry, cross-fading back on exit
    L.person(s.real);
    fx(s.real, 1, 0);
    const below = Math.max(0, scanY - 4);
    s.real.style.clipPath = rs > 0 ? "none" : `inset(${below.toFixed(1)}px 0 0 0)`;
    s.real.style.opacity = rs > 0 ? realOn.toFixed(3) : "1";
    vis(s.scan, sc > 0.001 && sc < 0.999);
    s.scan.style.transform = `translateY(${scanY.toFixed(1)}px)`;
    // the characters
    const token = (s.tok = (s.tok || 0) + 1);
    const go = () => { if (s.tok === token) this.draw(s, f, k.F, cw, ch, scanY, aA, champ); };
    const pair = s.cache[f];
    if (!pair) { s.ctx.clearRect(0, 0, W, H); }
    else {
      L.need(pair[0].src); L.need(pair[1].src);
      if (pair[0].complete && pair[1].complete && pair[0].naturalWidth && pair[1].naturalWidth) go();
      else { s.ctx.clearRect(0, 0, W, H); Promise.all([pair[0].decode(), pair[1].decode()]).then(go).catch(() => {}); }
    }
    // a slow push-in during the hold
    L.cam({ s: 1 + 0.03 * ioSine(k.p) * (1 - rs) });
    // caption
    const la = k.env(0.34, 0.24, oExpo);
    const lc = clamp((lt - 0.2) / 0.3);
    fx(s.lab, oCubic(lc) * la, 0, `translateY(${((1 - oExpo(lc)) * 16).toFixed(1)}px)`);
    txt(s.g, this.params.label);
    txt(s.dd, `${Math.ceil(W / cw)} × ${Math.ceil(H / ch)} CELLS`);
  },
});
