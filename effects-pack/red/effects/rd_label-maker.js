// Label Maker: a sleek ink label printer slides in and clicks out an embossed tape, letter by letter, then cuts it and sticks it on the frame.
FX.def("rd_label-maker", {
  name: "Label Maker", cat: "text",
  desc: "A sleek ink label printer glides in and clicks out a glossy black embossed tape one raised ivory letter at a time, snips it with a champagne blade and the label settles onto the frame at a slight angle.",
  use: "Naming things: tag a product, a person, a mood or a category in a way that feels handmade and tactile.",
  needs: [],
  params: { word: "ONE OF ONE" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0.4], ["pv-tick", 0.18, -16, 0.3], ["pv-tick2", 0.24, -18, 0.3], ["pv-tick", 0.3, -16, 0.3], ["pv-tick2", 0.36, -18, 0.3], ["pv-tick", 0.42, -16, 0.3], ["pv-tick2", 0.48, -18, 0.3], ["pv-tick", 0.54, -16, 0.3], ["pv-tick2", 0.6, -18, 0.3], ["snap", 0.72, -16, 0.3], ["pv-thump", 0.8, -20], ["pv-reverse", 1.0, -22]],
  setup(L) {
    const word = this.params.word;
    const CH = 58;                                  // advance per character
    const TH = 118;                                 // tape height
    const n = word.length, TW = n * CH + 76;
    const Y = 930;
    const SLOT = 760;                               // x where the tape exits the printer (screen)
    const tapeWrap = el("div", "abs", L.OV);
    tapeWrap.style.cssText = `left:0;top:${Y}px;width:${SLOT}px;height:${TH + 60}px;overflow:visible;`;
    const clip = el("div", "abs", tapeWrap);       // tape is only visible left of the slot
    clip.style.cssText = `left:0;top:-40px;width:${SLOT}px;height:${TH + 120}px;overflow:hidden;`;
    const tape = el("div", "abs", clip);
    tape.style.cssText = `left:0;top:40px;width:${TW}px;height:${TH}px;border-radius:8px;
      background:linear-gradient(180deg,#2A2023 0%,#140C0E 18%,#0B0708 60%,#1A1114 100%);
      box-shadow:0 18px 36px rgba(20,0,4,.55),0 4px 10px rgba(20,0,4,.4),inset 0 1px 0 rgba(255,255,255,.12),inset 0 -1px 0 rgba(255,255,255,.06);`;
    // micro ribbing of the plastic tape
    const rib = el("div", "abs", tape);
    rib.style.cssText = "left:0;top:0;right:0;bottom:0;border-radius:8px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 2px,transparent 2px 5px);";
    const gloss = el("div", "abs", tape);
    gloss.style.cssText = "left:0;top:10px;right:0;height:22px;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,0));";
    const letters = [...word].map((c, i) => {
      const s = el("div", "abs", tape, c === " " ? "" : c);
      s.style.cssText = `left:${38 + i * CH}px;top:0;width:${CH}px;height:${TH}px;line-height:${TH}px;text-align:center;
        font:700 66px/${TH}px var(--sans);letter-spacing:0;color:#ECE5D9;
        text-shadow:0 -1.5px 0 rgba(255,255,255,.55),0 2px 1px rgba(0,0,0,.85),0 0 6px rgba(242,237,227,.15);`;
      return s;
    });
    // the printer head (only its left part is on screen)
    const dev = el("div", "abs", L.OV);
    dev.style.cssText = `left:${SLOT - 6}px;top:${Y - 92}px;width:420px;height:${TH + 184}px;border-radius:46px 0 0 46px;
      background:linear-gradient(180deg,#24171A 0%,#120A0C 55%,#0B0708 100%);
      box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.12),inset 1px 0 0 rgba(255,255,255,.06);`;
    dev.innerHTML = `
      <div style="position:absolute;left:0;top:84px;width:16px;height:${TH + 16}px;background:#050304;border-radius:0 6px 6px 0;box-shadow:inset -2px 0 4px rgba(0,0,0,.8)"></div>
      <div class="blade" style="position:absolute;left:4px;top:72px;width:4px;height:${TH + 40}px;background:linear-gradient(180deg,#F5E6C2,#E6CF9F 50%,#B89462);border-radius:2px"></div>
      <div style="position:absolute;left:58px;top:30px;font:700 18px/1 var(--mono);letter-spacing:.32em;color:rgba(242,237,227,.55)">LBL·08</div>
      <div class="led" style="position:absolute;left:58px;top:${TH + 140}px;width:10px;height:10px;border-radius:50%;background:var(--champagne);box-shadow:0 0 12px rgba(230,207,159,.7)"></div>
      <div style="position:absolute;left:80px;top:${TH + 136}px;font:500 16px/1 var(--mono);letter-spacing:.24em;color:rgba(242,237,227,.45)">PRINT</div>`;
    return { tapeWrap, clip, tape, letters, dev, blade: dev.querySelector(".blade"), led: dev.querySelector(".led"), CH, TW, SLOT, n, TH, Y };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.22, iCubic);
    // printer glides in from the right
    const din = spring(lt, 0.8, 15), dout = ioCubic(clamp((lt - 0.8) / 0.22));
    const devX = (1 - din) * 460 + dout * 520;
    s.dev.style.transform = `translateX(${devX.toFixed(1)}px)`;
    s.dev.style.opacity = clamp(din * 3).toFixed(3);
    // printing: each character steps the tape out with a mechanical jerk
    const T0 = 0.16, STEP = 0.055;
    const printed = clamp((lt - T0) / STEP, 0, s.n + 0.999);
    const ci = Math.floor(printed), frac = printed - ci;
    const jerk = ci >= s.n ? 1 : oBack(clamp(frac / 0.55), 2.2);
    const fed = Math.min(s.n, ci + jerk);           // characters fed out of the slot
    const fedPx = 30 + fed * s.CH + (printed >= s.n ? 38 : 0);
    // the tape's right end sits inside the printer until cut
    const cutT = clamp((lt - 0.72) / 0.12);
    const cutDone = lt >= 0.72;
    const tapeX = s.SLOT - fedPx + (cutDone ? 0 : devX);
    // after the cut: tape drops a little, rotates, settles (spring), then exits
    const st = spring(lt - 0.72, 0.55, 15);
    const settleR = cutDone ? -2.6 * st : 0, settleY = cutDone ? 26 * st : 0, settleX = cutDone ? -40 * st : 0;
    s.clip.style.width = cutDone ? "1400px" : `${(s.SLOT + devX).toFixed(1)}px`;
    s.tape.style.transform = `translate(${(tapeX + settleX - ex * 60).toFixed(1)}px, ${(settleY + ex * 30).toFixed(1)}px) rotate(${settleR.toFixed(2)}deg)`;
    s.tapeWrap.style.opacity = (1 - ex).toFixed(3);
    s.tapeWrap.style.filter = ex > 0.02 ? `blur(${(ex * 8).toFixed(2)}px)` : "none";
    // letters emboss as they leave the slot: a flash of stress-whitening then settle
    s.letters.forEach((e, i) => {
      const age = printed - (i + 0.15);
      const on = age > 0;
      const pop = on ? Math.exp(-age * 2.2) : 0;
      e.style.opacity = on ? "1" : "0";
      e.style.transform = `scale(${(1 + 0.12 * pop).toFixed(3)})`;
      e.style.color = pop > 0.05 ? `rgb(${Math.round(lerp(236, 255, pop))},${Math.round(lerp(229, 252, pop))},${Math.round(lerp(217, 245, pop))})` : "#ECE5D9";
    });
    // blade snaps down at the cut
    const bl = Math.sin(cutT * Math.PI);
    s.blade.style.transform = `translateY(${(-60 + 60 * bl).toFixed(1)}px)`;
    s.blade.style.opacity = (0.4 + 0.6 * bl).toFixed(3);
    s.led.style.opacity = (lt > T0 && lt < 0.72 ? 0.55 + 0.45 * Math.abs(Math.sin(lt * 40)) : 0.35).toFixed(3);
  },
});
