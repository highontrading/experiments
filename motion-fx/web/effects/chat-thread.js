// Chat Thread: a typing indicator breathes in a glass bubble, becomes the incoming message, and the reply lands on
// the other side in the accent with a small delivered tick; a clean, believable product moment above the speaker.
FX.def("chat-thread", {
  name: "Chat Thread", cat: "ui",
  desc: "A typing indicator breathes inside a frosted bubble and becomes the incoming message, then the reply lands on the other side in the accent colour with a small 'Delivered' tick, a clean, believable product moment above the speaker.",
  use: "Q&A and proof ('Can it run my inbox?' / 'Already did. 214 replies sent.'), AI assistants, client messages.",
  needs: [],
  params: { incoming: "Can it run my inbox?", outgoing: "Already did. 214 replies sent.", accent: "2F6BFF", theme: "light", y: null },
  pre: 0.02, post: 0.1, dur: 3.4,
  sfx: [["mfxu-pop", 0.05, -20, -0.3], ["mfxu-tick", 0.3, -26, -0.3], ["mfxu-tick", 0.5, -26, -0.3], ["mfxu-tap", 0.78, -17, -0.3], ["mfxu-chime-2", 0.8, -21, -0.3],
        ["mfxu-key", 1.25, -24, 0.3], ["mfxu-key-2", 1.37, -24, 0.3], ["mfxu-key", 1.49, -24, 0.3], ["mfxu-notify", 1.7, -18, 0.3], ["mfxu-click", 2.15, -22, 0.3], ["mfxu-tick", 3.1, -24, 0]],
  setup(L) {
    const p = this.params, light = p.theme === "light", A = "#" + p.accent;
    const root = el("div", "abs", L.IF); root.style.cssText = "left:0;top:0;width:1080px;height:1920px";
    const inc = el("div", "abs " + (light ? "mc-glass-l" : "mc-glass-d"), root);
    inc.style.cssText += ";left:90px;max-width:720px;padding:30px 40px;border-radius:44px 44px 44px 14px;font-family:var(--sans);font-weight:500;font-size:44px;letter-spacing:-.02em;transform-origin:0 100%;white-space:nowrap";
    inc.innerHTML = `<span class="dots" style="display:inline-flex;gap:12px;padding:8px 4px"><i></i><i></i><i></i></span><span class="msg"></span>`;
    inc.querySelectorAll(".dots i").forEach(d => d.style.cssText = `display:block;width:16px;height:16px;border-radius:50%;background:${light ? "#0D0E11" : "#F4F5F7"}`);
    const out = el("div", "abs", root);
    out.style.cssText = `right:90px;max-width:760px;padding:30px 40px;border-radius:44px 44px 14px 44px;background:linear-gradient(180deg, ${lighten(A, .12)}, ${A});color:#fff;font-family:var(--sans);font-weight:550;font-size:44px;letter-spacing:-.02em;transform-origin:100% 100%;white-space:nowrap;box-shadow:0 20px 50px ${rgba(A, .3)}`;
    out.textContent = p.outgoing;
    const del = el("div", "abs", root); del.style.cssText = `right:100px;white-space:pre;font-family:var(--sans);font-weight:500;font-size:26px;color:${light ? "rgba(13,14,17,.55)" : "rgba(244,245,247,.6)"}`;
    del.textContent = "Delivered ✓";
    return { root, inc, dots: inc.querySelector(".dots"), msg: inc.querySelector(".msg"), dotEls: [...inc.querySelectorAll(".dots i")], out, del };
  },
  frame(k, L, s) {
    const p = this.params, t = k.lt; if (p.theme === "light") MK.light();
    const y0 = p.y ?? Math.max(80, k.head[1] - 410), ex = iCubic(seg(k.t, k.t1 - 0.4, k.t1));
    // incoming: typing dots, then the message
    const a = spring(t - 0.05, 0.6, 15), typing = t < 0.78;
    s.inc.style.top = `${(y0 - ex * 30).toFixed(1)}px`;
    s.inc.style.transform = `scale(${Math.max(0, a).toFixed(4)})`; s.inc.style.opacity = (clamp((t - 0.05) / 0.05) * (1 - ex)).toFixed(3);
    s.dots.style.display = typing ? "inline-flex" : "none";
    s.dotEls.forEach((d, i) => { const b = Math.sin((t * 6 - i * 0.7) * Math.PI / 2); d.style.opacity = (0.35 + 0.45 * Math.max(0, b)).toFixed(3); d.style.transform = `translateY(${(-6 * Math.max(0, b)).toFixed(1)}px)`; });
    const m = oQuint(seg(t, 0.78, 1.1));
    txt(s.msg, typing ? "" : p.incoming); s.msg.style.opacity = m.toFixed(3); s.msg.style.filter = `blur(${((1 - m) * 6).toFixed(2)}px)`;
    // outgoing reply
    const b = spring(t - 1.7, 0.62, 15);
    s.out.style.top = `${(y0 + 160 - ex * 30).toFixed(1)}px`;
    s.out.style.transform = `scale(${Math.max(0, b).toFixed(4)}) translateY(${((1 - clamp(b)) * 20).toFixed(1)}px)`;
    s.out.style.opacity = (clamp((t - 1.7) / 0.05) * (1 - ex)).toFixed(3);
    const dl = oCubic(seg(t, 2.15, 2.45));
    s.del.style.top = `${(y0 + 290 - ex * 30).toFixed(1)}px`; s.del.style.opacity = (dl * (1 - ex)).toFixed(3);
  },
});
