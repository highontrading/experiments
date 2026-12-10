// Slider Sticker: an Instagram-style emoji slider sticker with a custom-drawn lacquer heart knob, dragged to 100%.
FX.def("pk_slider-sticker", {
  name: "Slider Sticker", cat: "ui",
  desc: "A cream story-sticker card springs onto the shot asking to rate the fit; a glossy lacquer heart knob is dragged along a claret track, swelling as it goes, lands on 100% and releases a few drifting outline hearts.",
  use: "Rating moments and audience polls: 'how much do you love this fit', hype checks, before-after verdicts.",
  needs: [],
  params: { question: "Rate the <i>fit</i>", value: 100 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -16], ["pv-swipe", 0.3, -20, -0.2], ["pv-tick2", 0.5, -25, 0], ["pv-tick2", 0.62, -25, 0.2], ["heart-pop", 0.8, -15, 0.3], ["pv-shimmer", 0.84, -22, 0.3], ["pv-whoosh", 1.02, -21]],
  setup(L) {
    const P = this.params;
    const CW = 660, CH = 268;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:${540 - CW / 2}px;top:1218px;width:${CW}px;height:${CH}px;transform-origin:50% 60%;`;
    const sh = el("div", "abs", card);   // claret contact shadow
    sh.style.cssText = "left:30px;right:30px;top:40px;bottom:-18px;border-radius:44px;background:rgba(110,26,49,.42);filter:blur(30px);";
    const face = el("div", "abs", card);
    face.style.cssText = "inset:0;border-radius:44px;background:linear-gradient(180deg,#FFFCF8 0%,#FBF0E9 100%);box-shadow:inset 0 1px 0 #fff, inset 0 -2px 0 rgba(142,36,64,.06), 0 2px 0 rgba(142,36,64,.08);overflow:hidden;";
    face.innerHTML = `<svg width="${CW}" height="${CH}" style="position:absolute;inset:0;opacity:.22;mix-blend-mode:multiply"><filter id="ss-f"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 .55  0 0 0 0 .3  0 0 0 0 .34  0 0 0 .3 0"/></filter><rect width="100%" height="100%" filter="url(#ss-f)"/></svg>`;
    const q = el("div", "abs", face);
    q.style.cssText = "left:52px;top:42px;font:400 64px/1 var(--serif);color:var(--ink);letter-spacing:-.01em;white-space:nowrap;";
    q.innerHTML = P.question.replace("<i>", '<i style="color:var(--wine)">');
    const pct = el("div", "abs", face);
    pct.style.cssText = "right:52px;top:60px;font:700 26px/1 var(--mono);letter-spacing:.14em;color:var(--muted);text-align:right;width:140px;";
    const meta = el("div", "abs", face);
    meta.style.cssText = "left:54px;top:124px;font:500 20px/1 var(--mono);letter-spacing:.22em;color:var(--faint);white-space:nowrap;";
    meta.textContent = "SLIDE TO VOTE";
    // track
    const TX = 58, TW = CW - 116, TY = 186;
    const track = el("div", "abs", face);
    track.style.cssText = `left:${TX}px;top:${TY}px;width:${TW}px;height:18px;border-radius:9px;background:rgba(142,36,64,.12);box-shadow:inset 0 2px 3px rgba(110,26,49,.16);overflow:hidden;`;
    const fill = el("div", "abs", track);
    fill.style.cssText = `left:0;top:0;height:18px;width:${TW}px;border-radius:9px;background:linear-gradient(90deg,#E6A3AC 0%,#C9707F 45%,#8E2440 100%);transform-origin:0 50%;box-shadow:inset 0 1px 0 rgba(255,255,255,.35);`;
    // heart knob: custom drawn lacquer heart (outside the face so it can grow past the card edge)
    const knob = el("div", "abs", card);
    knob.style.cssText = `left:${TX - 50}px;top:${TY + 9 - 50}px;width:100px;height:100px;transform-origin:50% 55%;z-index:2;`;
    const heartPath = "M50 88 C 18 66 4 48 6 30 C 8 14 22 6 34 8 C 42 9 47 14 50 21 C 53 14 58 9 66 8 C 78 6 92 14 94 30 C 96 48 82 66 50 88 Z";
    knob.innerHTML = `<svg width="100" height="100" viewBox="0 0 100 100" style="overflow:visible">
      <defs><radialGradient id="ss-hg" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="#FF8A55"/><stop offset=".45" stop-color="#FF5A1F"/><stop offset="1" stop-color="#B3301A"/></radialGradient>
      <linearGradient id="ss-hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <filter id="ss-sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="8" stdDeviation="7" flood-color="#6E1A31" flood-opacity=".45"/></filter></defs>
      <path d="${heartPath}" fill="url(#ss-hg)" filter="url(#ss-sh)"/>
      <path d="${heartPath}" fill="none" stroke="rgba(110,26,49,.35)" stroke-width="1.2"/>
      <path d="M24 16 C 16 20 13 28 15 36 C 20 28 27 22 36 19 C 33 15 28 14 24 16 Z" fill="url(#ss-hl)"/>
      <ellipse cx="70" cy="22" rx="5" ry="3" fill="#fff" opacity=".55" transform="rotate(-20 70 22)"/></svg>`;
    // touch: a soft cream fingertip ring that rides with the knob
    const touch = el("div", "abs", card);
    touch.style.cssText = `left:${TX - 56}px;top:${TY + 9 - 56}px;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle,rgba(255,247,240,.0) 50%,rgba(255,247,240,.55) 52%,rgba(255,247,240,.0) 72%);`;
    // released hearts: thin claret outlines that drift up
    const fl = [0, 1, 2].map(i => { const d = el("div", "abs", card);
      d.style.cssText = `left:${TX + TW - 26}px;top:${TY - 26}px;width:52px;height:52px;`;
      d.innerHTML = `<svg width="52" height="52" viewBox="0 0 100 100"><path d="${heartPath}" fill="${i === 1 ? "rgba(142,36,64,.85)" : "none"}" stroke="#8E2440" stroke-width="6"/></svg>`;
      return d; });
    return { card, sh, face, pct, track, fill, knob, touch, fl, TX, TW };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // card: springs on like a sticker being placed, tilted, then settles
    const sp = spring(lt - 0.0, 0.58, 16);
    const ex = k.out(0.18, iCubic);
    const sc = lerp(0.55, 1, sp) * (1 - 0.25 * ex);
    const rot = lerp(-9, -2.5, sp) + ex * 6;
    const y = (1 - sp) * 60 + ex * 120;
    fx(s.card, clamp(lt / 0.07) * (1 - clamp((ex - 0.4) / 0.6)), ex * 10 + (1 - clamp(sp * 1.6)) * 4,
      `translateY(${y.toFixed(1)}px) rotate(${rot.toFixed(3)}deg) scale(${sc.toFixed(4)})`);
    // drag: eased with a little hesitation, ends at value
    const dp = ioCubic(clamp((lt - 0.28) / 0.5));
    const v = dp * (this.params.value / 100);
    const vel = Math.sin(clamp((lt - 0.28) / 0.5) * Math.PI);
    s.fill.style.transform = `scaleX(${v.toFixed(4)})`;
    const kx = v * s.TW;
    const grow = 1 + 0.55 * v;
    const pop = Math.sin(clamp((lt - 0.78) / 0.18) * Math.PI) * 0.22;
    const wob = vel * -10 + Math.sin(lt * 26) * vel * 3;
    s.knob.style.transform = `translateX(${kx.toFixed(1)}px) rotate(${wob.toFixed(2)}deg) scale(${(grow + pop).toFixed(3)})`;
    const tch = clamp((lt - 0.2) / 0.08) * (1 - clamp((lt - 0.8) / 0.12));
    fx(s.touch, tch, 0, `translateX(${kx.toFixed(1)}px) scale(${(0.8 + 0.2 * tch).toFixed(3)})`);
    txt(s.pct, `${Math.round(v * 100)}%`);
    s.pct.style.color = v > 0.995 ? "var(--wine)" : "var(--muted)";
    // release: three outline hearts drift up and fade
    s.fl.forEach((h, i) => {
      const a = clamp((lt - 0.8 - i * 0.05) / 0.4);
      const e = oCubic(a);
      const dx = [-80, -6, 64][i], dy = [-240, -320, -220][i];
      fx(h, a > 0 ? Math.sin(a * Math.PI) : 0, 0, `translate(${(dx * e).toFixed(1)}px,${(dy * e).toFixed(1)}px) rotate(${([-16, 4, 18][i] * e).toFixed(1)}deg) scale(${(0.5 + 0.6 * e).toFixed(3)})`);
    });
  },
});
