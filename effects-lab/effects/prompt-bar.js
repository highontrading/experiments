// Prompt Bar: a glass AI prompt box types an instruction, sends it, and the shot answers: a shimmer of light
// sweeps the frame and leaves a cinematic grade behind it.
FX.def("prompt-bar", {
  name: "Prompt Bar", cat: "ui",
  desc: "A glass AI prompt box rises, types 'Give it a cinematic grade', hits an ember send button, and a shimmer of light sweeps across the shot leaving a warm film grade in its wake.",
  use: "AI, workflow and 'one prompt' moments: whenever the edit should feel like it was asked for and generated live.",
  needs: [],
  params: { prompt: "Give it a cinematic grade", reply: "Cinematic grade applied" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -19], ["pv-typing", 0.12, -21], ["pv-send", 0.58, -15, 0.2], ["pv-shimmer", 0.64, -17], ["pv-pop2", 0.84, -21, -0.2]],
  setup(L) {
    const P = this.params, prompt = String(P.prompt), esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    // graded copy of the frame, revealed by a travelling diagonal mask
    const graded = el("div", "abs", L.IB); graded.style.cssText = "inset:0;";
    const sweep = el("div", "abs", L.IB);
    sweep.style.cssText = "left:-600px;top:-600px;width:2280px;height:3120px;mix-blend-mode:screen;" +
      "background:linear-gradient(115deg, transparent 43%, rgba(255,226,200,.06) 47%, rgba(255,226,200,.22) 49.2%, rgba(255,255,255,.5) 50%, rgba(255,226,200,.18) 50.8%, rgba(255,226,200,.05) 52.5%, transparent 56%);";
    const wrap = el("div", "abs", L.OV); wrap.style.cssText = "left:84px;top:1330px;width:880px;";
    const head = el("div", "label", wrap);
    head.style.cssText += ";font-size:20px;margin:0 0 18px 30px;display:flex;align-items:center;gap:12px;white-space:nowrap;";
    head.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24"><path d="M12 0C12 6.5 17.5 12 24 12 17.5 12 12 17.5 12 24 12 17.5 6.5 12 0 12 6.5 12 12 6.5 12 0Z" fill="#F2EDE3"/></svg>VIBE&nbsp;·&nbsp;AI DIRECTOR`;
    const box = el("div", "glass", wrap);
    box.style.cssText += ";position:relative;height:132px;border-radius:40px;display:flex;align-items:center;padding:0 22px 0 36px;gap:20px;background:rgba(14,14,16,.7);";
    box.innerHTML = `<div class="tx" style="flex:1;position:relative;height:56px;overflow:hidden">
        <div class="ph" style="position:absolute;left:0;top:0;font:500 38px var(--sans);line-height:56px;color:var(--faint);white-space:nowrap">Describe the shot…</div>
        <div class="ty" style="position:absolute;left:0;top:0;font:500 38px var(--sans);line-height:56px;color:var(--ivory);white-space:nowrap;letter-spacing:-.005em"><span class="s"></span><span class="cr" style="display:inline-block;width:3px;height:42px;margin-left:3px;vertical-align:-8px;background:var(--ivory);border-radius:2px"></span></div>
        <div class="th" style="position:absolute;left:0;top:0;font:500 38px var(--sans);line-height:56px;white-space:nowrap;background-image:linear-gradient(90deg, rgba(242,237,227,.34) 0%, rgba(242,237,227,.34) 38%, #FFFFFF 50%, rgba(242,237,227,.34) 62%, rgba(242,237,227,.34) 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent">Grading your shot…</div>
      </div>
      <div class="snd" style="width:88px;height:88px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none">
        <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 20V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
    const reply = el("div", "abs pill", L.OV);
    reply.style.cssText += ";left:84px;top:1236px;padding:16px 26px 16px 22px;background:rgba(14,14,16,.72);box-shadow:var(--shadow-sm);white-space:nowrap;";
    reply.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24"><path d="M12 0C12 6.5 17.5 12 24 12 17.5 12 12 17.5 12 24 12 17.5 6.5 12 0 12 6.5 12 12 6.5 12 0Z" fill="#F2EDE3"/></svg>
      <span class="rt" style="font:600 30px var(--sans);color:var(--ivory)">${esc(P.reply)}</span><span style="font:500 22px var(--mono);letter-spacing:.14em;color:var(--muted)">· 0.4 S</span>`;
    return { prompt, graded, sweep, wrap, head, box, s: box.querySelector(".s"), cr: box.querySelector(".cr"), ph: box.querySelector(".ph"),
      ty: box.querySelector(".ty"), th: box.querySelector(".th"), snd: box.querySelector(".snd"), reply,
      tx: box.querySelector(".tx"), rt: reply.querySelector(".rt"), fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const ex = k.out(0.2, iCubic);
    if (!s.fit && s.tx.offsetWidth) {   // a long prompt / reply shrinks to fit (measured once fonts are loaded); defaults untouched
      s.fit = 1;
      const was = s.s.textContent; s.s.textContent = s.prompt;
      const w = s.ty.offsetWidth, room = s.tx.offsetWidth; s.s.textContent = was;
      if (w > room) { const sc = room / w; s.ty.style.fontSize = `${(38 * sc).toFixed(1)}px`; s.cr.style.height = `${(42 * sc).toFixed(1)}px`; s.cr.style.verticalAlign = `${(-8 * sc).toFixed(1)}px`; }
      const rw = s.reply.offsetWidth; if (rw > 880) s.rt.style.fontSize = `${Math.max(16, 30 - (rw - 880) / (s.rt.offsetWidth / 30)).toFixed(1)}px`;
    }
    // ---- composer entrance / exit
    const sp = spring(lt, 0.72, 15);
    fx(s.wrap, clamp(lt / 0.12) * (1 - ex), (1 - clamp(lt / 0.16)) * 10 + ex * 8,
      `translateY(${((1 - sp) * 120 + ex * 60).toFixed(1)}px) scale(${(0.96 + 0.04 * sp - 0.03 * ex).toFixed(4)})`);
    // ---- typing
    const n = Math.round(clamp((lt - 0.13) / 0.4) * s.prompt.length);
    txt(s.s, s.prompt.slice(0, n));
    const sent = lt > 0.6;
    vis(s.ph, n === 0 && !sent);
    const tyo = 1 - clamp((lt - 0.6) / 0.08);
    fx(s.ty, n > 0 || lt > 0.06 ? tyo : 0, 0, `translateY(${(-clamp((lt - 0.6) / 0.1) * 30).toFixed(1)}px)`);
    s.cr.style.opacity = (n < s.prompt.length ? 1 : (Math.floor(lt * 30 / 8) % 2 ? 0.15 : 1)).toFixed(2);
    // thinking shimmer replaces the text after send
    const tho = clamp((lt - 0.64) / 0.1);
    fx(s.th, tho, 0, `translateY(${((1 - oCubic(tho)) * 24).toFixed(1)}px)`);
    s.th.style.backgroundPosition = `${(100 - ((lt - 0.6) / 0.45) * 100 % 100).toFixed(1)}% 0`;
    s.th.style.backgroundPosition = `${(120 - clamp((lt - 0.62) / 0.5) * 140).toFixed(1)}% 0`;
    // ---- send button: idle -> ready (ivory) -> pressed (ember)
    const ready = n === s.prompt.length;
    const press = lt > 0.58;
    s.snd.style.background = press ? "var(--ember)" : ready ? "var(--ivory)" : "rgba(242,237,227,.08)";
    s.snd.style.color = press ? "#fff" : ready ? "var(--ink)" : "var(--faint)";
    s.snd.style.boxShadow = press ? `0 0 ${(40 * (1 - clamp((lt - 0.58) / 0.4))).toFixed(1)}px rgba(255,90,31,.55)` : "none";
    s.snd.style.transform = `scale(${(1 - 0.14 * Math.sin(clamp((lt - 0.56) / 0.12) * Math.PI)).toFixed(3)})`;
    // ---- the response: light sweeps the frame, grade follows behind it
    const sw = ioCubic(clamp((lt - 0.62) / 0.42));
    const gOut = ex;
    const grade = "contrast(1.1) saturate(.78) sepia(.17) brightness(.97) hue-rotate(-6deg)";
    const on = lt > 0.6 && gOut < 1;
    vis(s.graded, on); vis(s.sweep, on && sw < 1);
    if (on) {
      L.frameEl(s.graded);
      s.graded.style.filter = grade;
      // diagonal reveal from top-left to bottom-right following the sweep
      const pos = -20 + sw * 140;   // percent along the diagonal
      const m = `linear-gradient(115deg, #000 ${(pos - 6).toFixed(1)}%, transparent ${(pos + 2).toFixed(1)}%)`;
      s.graded.style.webkitMaskImage = m; s.graded.style.maskImage = m;
      s.graded.style.opacity = (1 - gOut).toFixed(3);
      const bx = lerp(-1700, 1500, sw);
      s.sweep.style.transform = `translate(${(bx * 0.55).toFixed(1)}px, ${(bx * 0.95).toFixed(1)}px)`;
      s.sweep.style.opacity = Math.sin(Math.PI * clamp(sw * 1.05)).toFixed(3);
      // fit the diagonal: gradient angle 115deg means the band moves right-down
      s.sweep.style.transform = `translate(${lerp(-1500, 1500, sw).toFixed(1)}px, ${lerp(-700, 700, sw).toFixed(1)}px)`;
    }
    // ---- reply chip
    const rp = spring(lt - 0.84, 0.66, 17);
    fx(s.reply, lt > 0.84 ? clamp(rp * 2) * (1 - ex) : 0, (1 - clamp(rp * 1.6)) * 6 + ex * 6,
      `translateY(${((1 - rp) * 50 - ex * 20).toFixed(1)}px) scale(${(0.9 + 0.1 * rp).toFixed(4)})`);
  },
});
