// Echo Type: one large solid ivory word is set on the wall behind his head (he stays in front of it). Two hairline
// outline echoes peel off it one after another and recede up into the wall towards a vanishing point above the frame,
// the second smaller and fainter, a reverb pulse travels through them, then the echoes fold back into the word and it sinks away.
FX.def("rd_echo-type", {
  name: "Echo Type", cat: "text",
  desc: "A large solid ivory italic word is set on the wall behind his head, then two hairline outline echoes peel off it and recede up into the wall, the second smaller and fainter, a reverb pulse runs through them and they fold back into the word as it sinks away.",
  use: "Repetition, reverb and 'again and again' ideas: hooks, catchphrases and words that should ring out.",
  needs: ["cut"],
  params: { word: "again", echoes: 2 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-thump", 0.08, -14], ["pv-tick2", 0.2, -22], ["pv-tick2", 0.29, -25], ["pv-glow", 0.5, -23], ["pv-reverse", 0.9, -21]],
  setup(L) {
    const P = this.params;
    const FS = 360, OY = 211;                       // font size; x-height centre measured from the line top
    const mk = (solid) => { const d = el("div", "abs", L.IB);
      d.style.cssText = `left:0;top:0;width:1080px;height:${FS}px;text-align:center;font:italic 400 ${FS}px/1 var(--serif);letter-spacing:-.03em;white-space:nowrap;transform-origin:540px ${OY}px;` +
        (solid ? "color:var(--ivory);" : "color:transparent;-webkit-text-stroke:1.6px #F2EDE3;");
      d.innerHTML = `${P.word}<span style="color:${solid ? "var(--champagne)" : "transparent"};-webkit-text-stroke:0">.</span>`;
      return d; };
    // a soft warm shade on the wall so the ivory sits like print on lacquer
    const shade = el("div", "abs", L.IB);
    shade.style.cssText = "left:40px;top:120px;width:1000px;height:640px;border-radius:50%;background:radial-gradient(closest-side, rgba(30,2,8,.34), rgba(30,2,8,.16) 60%, rgba(30,2,8,0));";
    const echoes = [...Array(P.echoes)].map(() => mk(false)).reverse();   // farthest first in the DOM
    const front = mk(true);
    front.style.textShadow = "0 14px 34px rgba(20,0,4,.45)";
    const tag = el("div", "abs", L.OV);
    tag.style.cssText = "left:72px;top:1452px;font:500 22px/1.7 var(--mono);letter-spacing:.24em;color:var(--ivory);text-transform:uppercase;white-space:nowrap;";
    tag.innerHTML = `<div style="width:56px;height:1px;background:var(--champagne);margin-bottom:18px"></div>Echo × ${P.echoes}<br><span style="color:var(--muted)">Decay · −6 dB</span>`;
    return { shade, echoes, front, tag, FS, OY };
  },
  frame(k, L, s) {
    L.cut(true);
    L.hud("min");                                    // the echoes climb into the title area
    const lt = k.lt, n = s.echoes.length;
    const YC = 515, VY = -266, R = 0.84;             // x-height centre of the solid word, vanishing point y, depth ratio
    const place = (d, e) => {                        // e = depth slot (0 = on the word)
      const sc = Math.pow(R, e), y = VY + (YC - VY) * sc;
      return [sc, `translate(0px,${(y - s.OY).toFixed(1)}px) scale(${sc.toFixed(4)})`];
    };
    // solid word: rises a short way out of his shoulders, blur to sharp
    const rise = oExpo(clamp(lt / 0.3));
    const fall = k.out(0.16, iCubic);
    const fy = YC + (1 - rise) * 70 + fall * 60;
    fx(s.front, clamp(lt / 0.12) * (1 - fall), (1 - rise) * 12 + fall * 10,
      `translate(0px,${(fy - s.OY).toFixed(1)}px) scale(${(0.94 + 0.06 * rise - 0.04 * fall).toFixed(4)})`);
    // echoes: each peels off the word in turn and springs to its depth slot; they fold back in before the word leaves
    s.echoes.forEach((c, i) => {
      const t = lt - 0.16 - i * 0.09;
      const out = clamp((lt - (0.9 + (n - 1 - i) * 0.04)) / 0.16);
      let e = (i + 1) * spring(t, 0.72, 15) * (1 - iCubic(out));
      // reverb pulse: a gentle push outward that travels front to back
      const pp = clamp((lt - 0.5 - i * 0.06) / 0.32);
      e += Math.sin(pp * Math.PI) * 0.16 * (1 - out);
      const base = [0.74, 0.4, 0.2][i] ?? 0.12;
      const glow = Math.sin(pp * Math.PI) * 0.22;
      const op = (t > 0 ? clamp(e / 0.35) : 0) * (base + glow) * (1 - fall);
      if (!vis(c, op > 0.01)) return;
      const [sc, tf] = place(fy, e);
      fx(c, op, 0, tf);
      c.style.webkitTextStrokeWidth = (1.6 / sc).toFixed(2) + "px";
    });
    const sa = k.env(0.3, 0.2, oCubic, iCubic);
    fx(s.shade, sa * 0.9, 0);
    const ta = Math.min(oExpo(clamp((lt - 0.2) / 0.3)), 1 - k.out(0.16, iCubic));
    fx(s.tag, ta, 0, `translateY(${((1 - ta) * 22).toFixed(1)}px)`);
  },
});
