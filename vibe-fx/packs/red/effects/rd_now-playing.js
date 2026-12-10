// Now Playing: an oxblood glass music player rises over the floor: cover art of him, track title, a live
// equaliser, and a waveform the playhead scrubs through, played bars turning ivory.
FX.def("rd_now-playing", {
  name: "Now Playing", cat: "ui",
  desc: "An oxblood glass music player rises over the floor with his portrait as cover art; the waveform draws itself in and the champagne playhead scrubs forward, lighting the played bars ivory as the timer runs.",
  use: "Music, soundtrack, mood and 'this is my song' moments: name the track or set the vibe of the clip.",
  needs: ["head"],
  params: { title: "Rouge <i>Noir</i>", artist: "Studio Session · Vol. 07", len: 214 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17], ["pv-pop", 0.12, -20], ["pv-click", 0.42, -19], ["pv-tick", 0.6, -24], ["pv-whoosh", 1.02, -23]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText += ";left:84px;top:1164px;width:872px;height:380px;border-radius:32px;";
    card.innerHTML = `
      <div class="art" style="position:absolute;left:32px;top:32px;width:212px;height:212px;border-radius:18px;background-color:#2A060B;box-shadow:0 16px 36px rgba(20,0,4,.5), inset 0 0 0 1px rgba(242,237,227,.14)"></div>
      <div style="position:absolute;left:280px;top:40px;display:flex;align-items:center;gap:16px;font:500 20px var(--mono);letter-spacing:.24em;color:var(--muted);text-transform:uppercase">
        <span class="eq" style="display:inline-flex;align-items:flex-end;gap:4px;height:22px">${[0, 1, 2, 3].map(() => `<i style="display:block;width:4px;height:22px;border-radius:2px;background:var(--champagne);transform-origin:50% 100%"></i>`).join("")}</span>Now playing</div>
      <div style="position:absolute;left:278px;top:86px;font:400 76px/1 var(--serif);letter-spacing:-.01em;color:var(--ivory);white-space:nowrap">${P.title}</div>
      <div style="position:absolute;left:280px;top:180px;font:500 26px var(--sans);color:var(--muted);white-space:nowrap">${P.artist}</div>
      <div class="ctl" style="position:absolute;right:36px;top:34px;display:flex;gap:22px;align-items:center">
        <svg width="26" height="26" viewBox="0 0 26 26"><path d="M20 5 L9 13 L20 21 Z M6 5 V21" fill="#F2EDE3" stroke="#F2EDE3" stroke-width="2.2" stroke-linejoin="round"/></svg>
        <div style="width:58px;height:58px;border-radius:50%;background:var(--ivory);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(20,0,4,.4)">
          <svg width="22" height="22" viewBox="0 0 22 22"><rect x="4" y="3" width="5" height="16" rx="1.5" fill="#0B0708"/><rect x="13" y="3" width="5" height="16" rx="1.5" fill="#0B0708"/></svg></div>
        <svg width="26" height="26" viewBox="0 0 26 26"><path d="M6 5 L17 13 L6 21 Z M20 5 V21" fill="#F2EDE3" stroke="#F2EDE3" stroke-width="2.2" stroke-linejoin="round"/></svg></div>
      <div class="wave" style="position:absolute;left:32px;right:32px;top:268px;height:56px"></div>
      <div class="ph" style="position:absolute;top:258px;left:32px;width:2px;height:76px;background:var(--champagne);"><div style="position:absolute;left:-8px;top:-8px;width:18px;height:18px;border-radius:50%;background:var(--champagne);box-shadow:0 0 0 5px rgba(230,207,159,.22)"></div></div>
      <div class="t0" style="position:absolute;left:32px;top:340px;font:500 20px var(--mono);letter-spacing:.14em;color:var(--ivory)"></div>
      <div class="t1" style="position:absolute;right:32px;top:340px;font:500 20px var(--mono);letter-spacing:.14em;color:var(--muted)"></div>`;
    const wave = card.querySelector(".wave");
    const N = 72, r = rng(4242), bars = [];
    for (let i = 0; i < N; i++) {
      const env = 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * (i + 0.5) / N), 0.6);
      const h = clamp(env * (0.35 + 0.65 * r()) * (0.75 + 0.25 * Math.sin(i * 0.7)), 0.12, 1);
      const b = el("i", "", wave);
      b.style.cssText = `position:absolute;left:${(i * 808 / N).toFixed(1)}px;top:${(28 - h * 28).toFixed(1)}px;width:6px;height:${(h * 56).toFixed(1)}px;border-radius:3px;background:var(--ivory);transform-origin:50% 50%;`;
      bars.push(b);
    }
    return { card, art: card.querySelector(".art"), eq: [...card.querySelectorAll(".eq i")], bars, N,
      ph: card.querySelector(".ph"), t0: card.querySelector(".t0"), t1: card.querySelector(".t1") };
  },
  frame(k, L, s) {
    const lt = k.lt, P = this.params;
    const a = spring(lt + 0.02, 0.78, 13), ex = k.out(0.2, iCubic);
    fx(s.card, clamp(a * 1.5) * (1 - ex), (1 - clamp(a * 1.2)) * 8 + ex * 10, `translateY(${((1 - a) * 140 + ex * 90).toFixed(1)}px)`);
    // playhead: idles, then a confident scrub forward, then plays on
    const scrub = ioCubic(clamp((lt - 0.42) / 0.34));
    const pos = 0.22 + 0.012 * clamp(lt / 0.42) + scrub * 0.44 + 0.03 * clamp((lt - 0.76) / 0.5);
    s.ph.style.transform = `translateX(${(pos * 808).toFixed(1)}px) scaleY(${(1 + 0.12 * Math.sin(scrub * Math.PI)).toFixed(3)})`;
    // waveform draws in from the centre line, played bars are ivory
    s.bars.forEach((b, i) => {
      const g = oCubic(clamp((lt - 0.1 - i * 0.004) / 0.3));
      const played = (i + 0.5) / s.N < pos;
      const pulse = played ? 1 : 1 + 0.06 * Math.sin(lt * 18 + i);
      b.style.transform = `scaleY(${(g * pulse).toFixed(3)})`;
      b.style.opacity = played ? "1" : "0.28";
    });
    // live equaliser
    s.eq.forEach((e, i) => { const v = 0.3 + 0.7 * Math.abs(Math.sin(lt * (9 + i * 3.3) + i * 1.7));
      e.style.transform = `scaleY(${v.toFixed(3)})`; });
    const cur = Math.floor(pos * P.len), rem = P.len - cur;
    const mm = (n) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
    txt(s.t0, mm(cur)); txt(s.t1, "-" + mm(rem));
    // cover art: his portrait, cropped live from the footage
    const [hx, ht, hw, chin] = k.head, z = 0.62, cy = ht + 150;
    L.frameEl(s.art);
    s.art.style.backgroundSize = `${(1080 * z).toFixed(1)}px ${(1920 * z).toFixed(1)}px`;
    s.art.style.backgroundPosition = `${(106 - (hx - 10) * z).toFixed(1)}px ${(106 - cy * z).toFixed(1)}px`;
  },
});
