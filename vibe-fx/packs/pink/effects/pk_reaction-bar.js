// Reaction Bar: long-press a message, a cream reaction bar of hand-drawn glyphs springs out, one grows and lands as an ember reaction.
FX.def("pk_reaction-bar", {
  name: "Reaction Bar", cat: "ui",
  desc: "A chat message is long-pressed, the shot softens behind it and a cream glass reaction bar springs out with six hand-drawn ink glyphs; the highlight glides to the flame, which swells with a 'Fire' label, turns ember and drops onto the message as a reaction.",
  use: "Reacting to a fit, a take or a comment: any 'how would you react?' or social-proof beat.",
  needs: [],
  params: { message: "fit check. thoughts?", from: "maya", pick: 1, label: "Fire" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -18, -0.3], ["pv-click", 0.18, -20], ["pv-swipe", 0.26, -22], ["pv-pop2", 0.3, -22, -0.4], ["pv-pop3", 0.36, -22, 0], ["pv-pop2", 0.42, -22, 0.4],
    ["pv-tick2", 0.5, -22, -0.1], ["pv-glow", 0.6, -19], ["heart-pop", 0.8, -16, -0.2], ["pv-reverse", 1.02, -24]],
  setup(L) {
    const P = this.params;
    const ink = `fill="none" stroke="#2A0B14" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"`;
    const G = [
      `<path ${ink} d="M12 20.3s-7.4-4.5-9.2-9.2C1.7 8 3.6 4.6 7 4.6c2 0 3.4 1.1 5 3 1.6-1.9 3-3 5-3 3.4 0 5.3 3.4 4.2 6.5-1.8 4.7-9.2 9.2-9.2 9.2z"/>`,
      `<path class="fl" ${ink} d="M12 21c-4 0-6.5-2.7-6.5-6.3 0-3.2 2.2-5.3 3.6-7.6.2 1.8 1 3 2.2 3.6C11 7.5 12.3 4.6 14.6 3c-.3 2.8.8 4.6 2.3 6.4 1.3 1.6 2.6 3.2 2.6 5.5 0 3.5-2.9 6.1-7.5 6.1z"/>
       <path class="fl2" ${ink} d="M12 21c-1.8 0-3-1.2-3-2.9 0-1.6 1.2-2.6 2-3.8.3 1 .9 1.5 1.6 1.7.1-1.3.6-2.4 1.5-3.1 0 1.6.9 2.5.9 3.8 0 2.1-1.2 4.3-3 4.3z"/>`,
      `<path ${ink} d="M10.5 3.5l1.6 5 5 1.6-5 1.6-1.6 5-1.6-5-5-1.6 5-1.6z"/><path ${ink} d="M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>`,
      `<circle cx="12" cy="12" r="8.6" ${ink}/><path ${ink} d="M8.4 13.6c1 1.7 2.2 2.4 3.6 2.4s2.6-.7 3.6-2.4"/><circle cx="9.2" cy="9.6" r=".9" fill="#2A0B14"/><circle cx="14.8" cy="9.6" r=".9" fill="#2A0B14"/>`,
      `<path ${ink} d="M5 17.2l-1.4-9 4.9 3.9L12 5.6l3.5 6.5 4.9-3.9-1.4 9z"/><path ${ink} d="M5.2 20h13.6"/>`,
      `<circle cx="12" cy="12" r="8.6" ${ink} stroke="rgba(42,11,20,.45)"/><path ${ink} stroke="rgba(42,11,20,.55)" d="M12 8v8M8 12h8"/>`,
    ];
    // message bubble (incoming), cream on his dark trousers
    const msg = el("div", "abs", L.OV);
    msg.style.cssText = "left:118px;top:1332px;transform-origin:0 100%;";
    msg.innerHTML = `<div style="font:500 21px var(--mono);letter-spacing:.16em;color:var(--ink);margin:0 0 10px 26px;opacity:.75">${P.from.toUpperCase()} · NOW</div>
      <div class="bub" style="position:relative;display:inline-block;padding:28px 38px;border-radius:40px 40px 40px 12px;background:linear-gradient(180deg,#FFFBF7,#FBEFE8);box-shadow:var(--shadow);border:1px solid rgba(255,255,255,.85);font:600 44px/1.1 var(--sans);color:var(--ink);white-space:nowrap;letter-spacing:-.01em">${P.message}
        <div class="chip" style="position:absolute;right:-22px;bottom:-30px;width:66px;height:66px;border-radius:50%;background:#FFF7F0;border:3px solid #E6A3AC;box-shadow:var(--shadow-sm);display:flex;align-items:center;justify-content:center">
          <svg width="40" height="40" viewBox="0 0 24 24"><path fill="#FF5A1F" d="M12 21c-4 0-6.5-2.7-6.5-6.3 0-3.2 2.2-5.3 3.6-7.6.2 1.8 1 3 2.2 3.6C11 7.5 12.3 4.6 14.6 3c-.3 2.8.8 4.6 2.3 6.4 1.3 1.6 2.6 3.2 2.6 5.5 0 3.5-2.9 6.1-7.5 6.1z"/><path fill="#FFD2B8" d="M12 21c-1.8 0-3-1.2-3-2.9 0-1.6 1.2-2.6 2-3.8.3 1 .9 1.5 1.6 1.7.1-1.3.6-2.4 1.5-3.1 0 1.6.9 2.5.9 3.8 0 2.1-1.2 4.3-3 4.3z"/></svg></div></div>`;
    // reaction bar
    const SL = 104, PAD = 16;
    const bar = el("div", "abs glass", L.OV);
    bar.style.cssText += `;left:118px;top:1164px;width:${SL * G.length + PAD * 2}px;height:${SL + PAD * 2}px;border-radius:999px;transform-origin:60px 100%;background:rgba(255,247,240,.86);`;
    const hl = el("div", "abs", bar);
    hl.style.cssText = `left:${PAD + 8}px;top:${PAD + 8}px;width:${SL - 16}px;height:${SL - 16}px;border-radius:50%;background:rgba(142,36,64,.10);`;
    const gl = G.map((svg, i) => { const d = el("div", "abs", bar);
      d.style.cssText = `left:${PAD + i * SL}px;top:${PAD}px;width:${SL}px;height:${SL}px;display:flex;align-items:center;justify-content:center;transform-origin:50% 70%;`;
      d.innerHTML = `<svg width="62" height="62" viewBox="0 0 24 24" style="overflow:visible">${svg}</svg>`; return d; });
    const tip = el("div", "abs", bar);
    tip.style.cssText = `left:${PAD + P.pick * SL + SL / 2}px;top:-58px;transform:translateX(-50%);padding:10px 22px;border-radius:999px;background:#6E1A31;color:#FFF7F0;font:600 26px var(--sans);white-space:nowrap;box-shadow:var(--shadow-sm);`;
    tip.textContent = P.label;
    return { msg, bub: msg.querySelector(".bub"), chip: msg.querySelector(".chip"), bar, hl, gl, tip, SL, PAD,
      fl: gl[P.pick].querySelectorAll("path") };
  },
  frame(k, L, s) {
    const lt = k.lt, P = this.params;
    const ex = k.out(0.18, iCubic);
    // message arrives
    const mi = spring(lt - 0.0, 0.7, 16);
    const press = Math.sin(clamp((lt - 0.14) / 0.16) * Math.PI) * 0.04;
    fx(s.msg, clamp(mi * 2) * (1 - ex), ex * 6, `translateY(${((1 - mi) * 60 + ex * 40).toFixed(1)}px) scale(${(lerp(0.9, 1, mi) - press).toFixed(4)})`);
    // the shot softens behind the context menu
    const bl = clamp((lt - 0.16) / 0.18) * (1 - clamp((lt - 0.8) / 0.2));
    L.video({ blur: 7 * ioCubic(bl), filter: `brightness(${(1 - 0.05 * bl).toFixed(3)})` });
    // bar springs out of the bubble
    const bi = spring(lt - 0.24, 0.62, 16), commit = ioCubic(clamp((lt - 0.76) / 0.14));
    s.bar.style.opacity = (clamp((lt - 0.24) / 0.05) * (1 - commit)).toFixed(3);
    s.bar.style.transform = `translateY(${((1 - bi) * 40 + commit * 30).toFixed(1)}px) scale(${(lerp(0.3, 1, bi) * (1 - 0.15 * commit)).toFixed(4)})`;
    // glyphs pop in a ripple; highlight glides to the pick; the pick swells and lifts with its label
    const hv = ioCubic(clamp((lt - 0.44) / 0.14));
    s.hl.style.transform = `translateX(${(hv * P.pick * s.SL).toFixed(1)}px)`;
    s.hl.style.opacity = (clamp((lt - 0.36) / 0.08) * (1 - clamp((lt - 0.6) / 0.08))).toFixed(3);
    const grow = spring(lt - 0.56, 0.5, 18);
    s.gl.forEach((g, i) => {
      const gp = spring(lt - 0.28 - i * 0.03, 0.5, 20);
      let sc = lerp(0.2, 1, gp), y = (1 - gp) * 20;
      if (i === P.pick) { sc *= 1 + 0.75 * grow; y -= 46 * grow; }
      else sc *= 1 - 0.1 * clamp(grow);
      g.style.opacity = clamp((lt - 0.28 - i * 0.03) / 0.04).toFixed(3);
      g.style.transform = `translateY(${y.toFixed(1)}px) scale(${sc.toFixed(3)})`;
    });
    const on = lt > 0.62;
    s.fl[0].setAttribute("fill", on ? "#FF5A1F" : "none"); s.fl[0].setAttribute("stroke", on ? "#FF5A1F" : "#2A0B14");
    s.fl[1].setAttribute("fill", on ? "#FFD2B8" : "none"); s.fl[1].setAttribute("stroke", on ? "#FFD2B8" : "#2A0B14");
    const tp = spring(lt - 0.6, 0.6, 18);
    s.tip.style.opacity = (clamp((lt - 0.6) / 0.05) * (1 - commit)).toFixed(3);
    s.tip.style.transform = `translateX(-50%) translateY(${((1 - tp) * 14 - 52 * grow).toFixed(1)}px) scale(${lerp(0.6, 1, tp).toFixed(3)})`;
    // reaction lands on the message
    const ch = spring(lt - 0.82, 0.48, 20);
    s.chip.style.opacity = clamp((lt - 0.82) / 0.04).toFixed(3);
    s.chip.style.transform = `scale(${lerp(0.2, 1, ch).toFixed(3)}) rotate(${((1 - ch) * -30).toFixed(1)}deg)`;
  },
});
