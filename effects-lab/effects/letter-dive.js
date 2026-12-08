// Letter Dive: a huge serif word takes over the screen; the live shot is visible through the counter of its "O".
// The camera dives through that counter until the footage fills the frame. The counter is found with a flood fill
// of the rendered glyphs every frame, so it is the font's true counter shape, vector-sharp at any zoom.
FX.def("letter-dive", {
  name: "Letter Dive", cat: "text",
  desc: "A giant serif word slams onto a black screen with the live shot glowing through one letter's counter, then the camera dives through that hole and lands back in the footage.",
  use: "Chapter openers and transitions: a title that literally opens into the next scene.",
  needs: [],
  // letterIndex = the letter whose counter the camera dives through: pick one with a closed counter (O, D, Q, o, e, a…)
  params: { word: "NOW", letterIndex: 1, line: "is the look", chapter: "CHAPTER 11", brand: "VIBE FX" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-thump", 0.0, -12], ["pv-tick2", 0.2, -22], ["pv-riser", 0.36, -19], ["pv-whoosh", 0.66, -13], ["pv-glass", 0.95, -20]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const cv = el("canvas", "", L.TOP); cv.width = 1080; cv.height = 1920;
    const g = cv.getContext("2d", { willReadFrequently: true });
    const lab = el("div", "abs", L.TOP);
    lab.style.cssText = "left:72px;width:936px;top:1236px;padding-top:22px;border-top:2px solid rgba(242,237,227,.16);text-align:left;font:500 24px var(--mono);letter-spacing:.42em;text-indent:.42em;color:var(--muted);white-space:nowrap;";
    lab.innerHTML = `${esc(P.chapter)}<span style='float:right'>LIVE · 12.05</span>`;
    const top = el("div", "abs", L.TOP);
    top.style.cssText = "left:72px;top:160px;font:700 22px var(--mono);letter-spacing:.28em;color:var(--ivory);white-space:nowrap;";
    top.innerHTML = `<span class='dot' style='margin-right:14px;vertical-align:2px'></span>${esc(P.brand)}`;
    const word = String(P.word), li = clamp(Math.round(P.letterIndex) || 0, 0, Math.max(0, word.length - 1));
    return { cv, g, lab, top, hole: null, word, li, line: String(P.line) };
  },
  frame(k, L, s) {
    const lt = k.lt, g = s.cv.getContext("2d");
    const D0 = 0.5, D1 = 1.0;
    const u = clamp((lt - D0) / (D1 - D0));
    const done = u >= 1;
    vis(s.cv, !done); vis(s.lab, !done); vis(s.top, !done);
    // footage: slight counter-zoom so the shot "arrives" as we pass through
    const fz = 1 - ioCubic(clamp((lt - D0 + 0.1) / 0.75));
    L.cam({ s: 1 + 0.22 * fz, ox: 540, oy: 470 });
    L.hud(false);
    if (done) return;
    const W = 1080, H = 1920;
    let FS = 440;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    g.font = `400 ${FS}px "Serif"`; g.textBaseline = "alphabetic";
    const word = s.word, dot = "";
    let wW = g.measureText(word).width, dW = 0;
    let pre = g.measureText(word.slice(0, s.li)).width, oW = g.measureText(word.charAt(s.li)).width;
    // the dive letter is centred on his face: if the word runs further than 440px either side of it, shrink the type
    // (the default reaches 395px: unchanged)
    const ext = Math.max(pre + oW / 2, wW - pre - oW / 2);
    if (ext > 440) { FS = 440 * 440 / ext; g.font = `400 ${FS}px "Serif"`;
      wW = g.measureText(word).width; pre = g.measureText(word.slice(0, s.li)).width; oW = g.measureText(word.charAt(s.li)).width; }
    const SY = 1.45;                                           // tall, poster-like stretch
    const Cx = 540, Cy = 470;                                  // the O's counter sits right over his face
    const x0 = Cx - pre - oW / 2, base = Cy + FS * 0.34 * SY;
    // entry punch, slow push, then exponential dive into the counter
    const ent = oExpo(clamp(lt / 0.24));
    const push = 1 + 0.06 * ioSine(clamp((lt - 0.1) / 0.5));
    const dive = Math.exp(Math.log(42) * Math.pow(u, 2.2));
    const sc = (1.16 - 0.16 * ent) * push * dive;
    const sx = Cx, sy = Cy;                                    // the face stays put while the hole opens around it
    g.setTransform(sc, 0, 0, sc, sx - Cx * sc, sy - Cy * sc);
    g.transform(1, 0, 0, SY, 0, base - base * SY);
    g.fillStyle = "#F2EDE3"; g.fillText(word, x0, base);
    g.setTransform(sc, 0, 0, sc, sx - Cx * sc, sy - Cy * sc);
    g.font = `italic 400 170px "Serif"`; g.textAlign = "center";
    let tw = g.measureText(s.line).width;
    if (tw > 940) { g.font = `italic 400 ${(170 * 940 / tw).toFixed(2)}px "Serif"`; tw = g.measureText(s.line).width; }   // long line: fit the frame
    g.fillText(s.line, 540, base + 230);
    g.fillStyle = "#FF5A1F"; g.textAlign = "left"; g.fillText(".", 540 + tw / 2, base + 230);
    g.setTransform(1, 0, 0, 1, 0, 0);
    // flood-fill the counter from its centre; everything else that is not glyph becomes ink
    const img = g.getImageData(0, 0, W, H), d = img.data;
    const hole = new Uint8Array(W * H);
    const seedX = Math.round(sx), seedY = Math.round(sy);
    if (seedX >= 0 && seedX < W && seedY >= 0 && seedY < H && d[(seedY * W + seedX) * 4 + 3] < 128) {
      const st = [seedY * W + seedX]; hole[st[0]] = 1;
      while (st.length) {
        const p = st.pop(), x = p % W;
        const nb = [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, p - W, p + W];
        for (const q of nb) if (q >= 0 && q < W * H && !hole[q] && d[q * 4 + 3] < 128) { hole[q] = 1; st.push(q); }
      }
    }
    const IR = 10, IG = 10, IB = 11;
    for (let p = 0, i = 0; p < W * H; p++, i += 4) {
      if (hole[p]) continue;
      const a = d[i + 3] / 255;
      d[i] = d[i] * a + IR * (1 - a); d[i + 1] = d[i + 1] * a + IG * (1 - a); d[i + 2] = d[i + 2] * a + IB * (1 - a); d[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // entry: the ink plane wipes up; exit handled by the dive itself
    const wipe = oExpo(clamp(lt / 0.2));
    s.cv.style.clipPath = `inset(${((1 - wipe) * 100).toFixed(2)}% 0 0 0)`;
    s.cv.style.filter = lt < 0.16 ? `blur(${((1 - clamp(lt / 0.16)) * 6).toFixed(2)}px)` : "none";
    const la = clamp((lt - 0.18) / 0.2) * (1 - clamp((u) / 0.15));
    fx(s.lab, la, 0, `translateY(${((1 - oExpo(clamp((lt - 0.18) / 0.3))) * 16).toFixed(1)}px)`);
    fx(s.top, clamp(lt / 0.15) * (1 - clamp(u / 0.2)), 0);
  },
});
