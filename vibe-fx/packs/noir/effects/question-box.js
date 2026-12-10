// Question Box: an Instagram-style question sticker, rebuilt in dark glass, springs on; an answer types itself
// into the field with a live caret and human cadence, then sends with an ember press and the sticker flicks away.
FX.def("question-box", {
  name: "Question Box", cat: "ui",
  desc: "A glass 'Ask me anything' question sticker springs on with the creator's avatar, an answer types into the field with a live caret, then sends with an ember press.",
  use: "Q&A, FAQ or 'you asked' beats: tee up the question the video answers.",
  needs: [],
  params: { prompt: "Ask me anything", answer: "How do you edit this fast?", handle: "@vibe.fx" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -15], ["pv-glass", 0.06, -22], ["pv-typing", 0.24, -20], ["pv-tick2", 0.62, -26], ["pv-send", 0.84, -15], ["pv-swipe", 0.98, -20]],
  setup(L) {
    const P = this.params, ANSWER = String(P.answer), esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const pw = String(P.prompt).split(" ");   // the last word of the prompt is set in italic
    const prompt = pw.length > 1 ? `${esc(pw.slice(0, -1).join(" "))} <i>${esc(pw[pw.length - 1])}</i>` : `<i>${esc(P.prompt)}</i>`;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:200px;top:1130px;width:680px;height:370px;transform-origin:340px 185px;";
    const card = el("div", "abs glass", wrap);
    card.style.cssText += ";left:0;top:0;width:680px;height:370px;border-radius:40px;background:rgba(16,16,18,.74);";
    card.innerHTML = `
      <div class="pq" style="position:absolute;left:0;right:0;top:78px;text-align:center;font:400 72px var(--serif);letter-spacing:-.01em;color:var(--ivory)">${prompt}</div>
      <div style="position:absolute;left:0;right:0;top:170px;text-align:center" class="label"><span class="hq" style="font-size:20px">${esc(P.handle)} · questions</span></div>
      <div class="fld" style="position:absolute;left:36px;right:36px;top:222px;height:110px;border-radius:26px;background:rgba(242,237,227,.07);border:1px solid var(--hair);display:flex;align-items:center;padding:0 22px 0 30px;gap:16px">
        <div style="flex:1;font:600 40px var(--sans);letter-spacing:-.005em;color:var(--ivory);white-space:nowrap;overflow:hidden"><span class="tx"></span><span class="ph" style="color:var(--faint);font-weight:500">Type something…</span><span class="ct" style="display:inline-block;width:3px;height:44px;margin-left:3px;vertical-align:-8px;background:var(--ivory)"></span></div>
        <div class="snd" style="width:74px;height:74px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(242,237,227,.08)">
          <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="#F2EDE3" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
      </div>`;
    const av = el("div", "abs", wrap);
    av.style.cssText = "left:286px;top:-54px;width:108px;height:108px;border-radius:50%;padding:5px;background:conic-gradient(from 200deg,#F2EDE3,#C9A46A,#F2EDE3);box-shadow:0 14px 30px rgba(0,0,0,.5);";
    const avi = el("div", "abs", av);
    avi.style.cssText = "left:5px;top:5px;width:98px;height:98px;border-radius:50%;overflow:hidden;border:4px solid #101012;background:#222;";
    const face = el("div", "abs", avi);
    face.style.cssText = "left:-200px;top:-80px;width:500px;height:889px;";   // footage cropped to his face
    const sent = el("div", "abs", L.OV);
    sent.style.cssText = "left:200px;top:1526px;width:680px;text-align:center;";
    sent.innerHTML = `<span class="pill" style="font:600 26px var(--sans);color:var(--ivory);padding:12px 26px"><span class="dot"></span>Sent</span>`;
    return { ANSWER, wrap, card, av, face, tx: card.querySelector(".tx"), ph: card.querySelector(".ph"), ct: card.querySelector(".ct"),
      snd: card.querySelector(".snd"), sndp: card.querySelector(".snd path"), sent,
      pq: card.querySelector(".pq"), hq: card.querySelector(".hq"), fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (!s.fit && s.card.offsetWidth) {   // long prompt / handle / answer shrink to fit the sticker (once fonts are loaded); defaults untouched
      s.fit = 1;
      const c = s.pq.cloneNode(true); c.style.cssText += ";right:auto;white-space:nowrap;visibility:hidden"; s.card.appendChild(c);
      const w = c.offsetWidth; c.remove(); if (w > 620) s.pq.style.fontSize = `${(72 * 620 / w).toFixed(1)}px`;
      s.hq.style.whiteSpace = "nowrap"; const hw = s.hq.offsetWidth; if (hw > 600) s.hq.style.fontSize = `${(20 * 600 / hw).toFixed(1)}px`;
      const was = s.tx.textContent; s.tx.textContent = s.ANSWER; const aw = s.tx.offsetWidth; s.tx.textContent = was;
      if (aw > 466) { const sc = 460 / aw; s.tx.parentNode.style.fontSize = `${(40 * sc).toFixed(1)}px`; s.ct.style.height = `${(44 * Math.max(sc, 0.7)).toFixed(1)}px`; }
    }
    // sticker springs on with a slight sticker tilt, flicks away at the end
    const sp = spring(lt, 0.55, 17);
    const ex = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const sc = lerp(0.55, 1, sp) * (1 - 0.25 * ex);
    const rot = lerp(-9, -2.5, sp) + ex * 10;
    fx(s.wrap, clamp(lt / 0.06) * (1 - ex), ex * 10, `translate(${(ex * 220).toFixed(1)}px,${(ex * -140).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`);
    // avatar: live footage cropped to his face
    L.frameEl(s.face);
    s.face.style.backgroundSize = "100% 100%";
    const [hx, ht, , chin] = k.head, kf = 500 / 1080;
    s.face.style.left = (49 - hx * kf).toFixed(1) + "px"; s.face.style.top = (49 - ((ht + chin) / 2 - 18) * kf).toFixed(1) + "px";
    s.av.style.transform = `scale(${spring(lt - 0.08, 0.5, 18).toFixed(4)})`;
    // typing with a human cadence
    const T0 = 0.24, T1 = 0.8, N = s.ANSWER.length;
    const r = rng(31); let acc = 0; const times = [];
    for (let i = 0; i < N; i++) { acc += 0.6 + r() * 0.9 + (s.ANSWER[i] === " " ? 0.6 : 0); times.push(acc); }
    const tt = (lt - T0) / (T1 - T0) * acc;
    let n = 0; while (n < N && times[n] <= tt) n++;
    txt(s.tx, s.ANSWER.slice(0, n));
    vis(s.ph, n === 0, "inline");
    const typing = lt > T0 && lt < T1 + 0.05;
    s.ct.style.opacity = (typing || Math.floor(lt * 4) % 2 === 0) && lt < 0.86 ? "1" : "0";
    // send: ember press
    const pr = lt > 0.84;
    s.snd.style.background = pr ? "var(--ember)" : n === N ? "rgba(242,237,227,.9)" : "rgba(242,237,227,.08)";
    s.sndp.setAttribute("stroke", pr ? "#fff" : n === N ? "#0A0A0B" : "#F2EDE3");
    s.snd.style.transform = `scale(${(1 - 0.16 * Math.sin(clamp((lt - 0.84) / 0.1) * Math.PI)).toFixed(3)})`;
    // "Sent" confirmation rises above the sticker
    const sp2 = spring(lt - 0.88, 0.7, 18);
    fx(s.sent, lt > 0.88 ? clamp(sp2 * 2) * (1 - ex) : 0, 0, `translateY(${((1 - sp2) * -30).toFixed(1)}px)`);
  },
});
