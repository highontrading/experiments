// Mixtape: a paper J-card slides onto the backdrop with a handwritten track list that writes itself in, a graphite cassette
// lands over its corner with turning reels, and a "now playing" row ticks along (copper play marker), then both slide away.
FX.def("sc_cassette", {
  name: "Mixtape", cat: "ui",
  desc: "A paper cassette J-card slides onto the backdrop, a handwritten track list writes itself in line by line, and a graphite tape lands across its corner with its reels turning while a copper marker shows the track that is playing.",
  use: "Playlists, 'songs I edit to', favourite things, nostalgic beats, or any short list that should feel personal and hand-made.",
  needs: [],
  params: { title: "Studio Sessions", tracks: ["slow mornings", "walnut & smoke", "grey-blue hour", "sit with it", "the long take"], playing: 1 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, -0.4], ["paper", 0.04, -21, -0.4], ["pv-thump", 0.16, -15, -0.3], ["pv-click", 0.2, -18, -0.3], ["pv-typing", 0.26, -24, -0.4], ["pv-pop2", 0.62, -20, -0.3], ["pv-whip", 0.96, -18, -0.5]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // ---- J-card
    const card = el("div", "abs", root);
    card.style.cssText = `left:66px;top:520px;width:440px;height:500px;border-radius:6px;transform-origin:30% 100%;
      background:linear-gradient(180deg,#FBFAF6,#F1EFE8);box-shadow:0 30px 70px rgba(38,56,70,.28),0 8px 20px rgba(38,56,70,.16),inset 0 1px 0 #fff;overflow:hidden;`;
    const lines = P.tracks.map((t, i) => `
      <div class="ln" style="position:relative;height:56px;display:flex;align-items:center;">
        <div style="width:44px;font:500 20px var(--mono);color:rgba(18,24,32,.6);letter-spacing:.06em">${String(i + 1).padStart(2, "0")}</div>
        <div class="hw" style="font:400 42px/1 Hand;color:#1A2430;white-space:nowrap;clip-path:inset(0 100% 0 0)">${t}</div>
        <div class="du" style="margin-left:auto;font:500 20px var(--mono);color:rgba(18,24,32,.55)">${["3:12", "4:05", "2:48", "3:36", "5:20"][i]}</div>
        <div style="position:absolute;left:44px;right:0;bottom:4px;height:1px;background:rgba(18,24,32,.1)"></div>
      </div>`).join("");
    card.innerHTML = `
      <div style="position:absolute;left:0;top:0;bottom:0;width:58px;background:linear-gradient(90deg,#E9E6DD,#F1EFE8);border-right:1px solid rgba(18,24,32,.1)">
        <div style="position:absolute;left:40px;top:500px;transform:rotate(-90deg);transform-origin:0 0;white-space:nowrap;font:500 20px var(--mono);letter-spacing:.24em;color:rgba(18,24,32,.62)">SIDE A · C60 · 2026</div></div>
      <div style="position:absolute;left:84px;right:30px;top:104px">
        <div style="display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.66)"><span>MIXTAPE Nº 07</span><span>SIDE A</span></div>
        <div style="height:2px;background:var(--ink);margin:12px 0 4px;opacity:.85"></div>
        <div class="list">${lines}</div>
        <div style="display:flex;align-items:center;gap:14px;margin-top:14px;font:500 20px var(--mono);letter-spacing:.16em;color:var(--ink);white-space:nowrap">
          <span class="eq" style="display:flex;gap:4px;align-items:flex-end;height:20px">${[0, 1, 2, 3].map(() => `<i style="display:block;width:4px;height:20px;border-radius:2px;background:var(--ink);transform-origin:50% 100%"></i>`).join("")}</span>
          <span>PLAYING</span><span style="flex:1;min-width:50px;height:2px;background:rgba(18,24,32,.12);position:relative"><b class="pb" style="position:absolute;left:0;top:0;bottom:0;width:100%;background:var(--ink);transform-origin:0 50%"></b></span><span class="tm" style="font-variant-numeric:tabular-nums">00:00</span></div>
      </div>
      <div class="mk" style="position:absolute;left:70px;top:0;width:0;height:0;border-top:9px solid transparent;border-bottom:9px solid transparent;border-left:14px solid var(--copper)"></div>`;
    // ---- cassette (graphite shell, bone label, smoked window, two reels)
    const cas = el("div", "abs", root);
    cas.style.cssText = `left:100px;top:376px;width:400px;height:254px;border-radius:20px;transform-origin:50% 50%;
      background:linear-gradient(170deg,#34414C,#1E262E 60%,#161C22);box-shadow:0 34px 60px rgba(30,44,56,.38),0 10px 20px rgba(30,44,56,.25),inset 0 1px 0 rgba(255,255,255,.14),inset 0 -2px 0 rgba(0,0,0,.25);`;
    const reel = (cx) => `<div class="rl" style="position:absolute;left:${cx - 30}px;top:${-30 + 32}px;width:60px;height:60px;border-radius:50%;
        background:radial-gradient(circle,#F5F7F6 0 9px,transparent 9.5px),conic-gradient(from 0deg,${[...Array(6)].map((_, i) => `#F5F7F6 ${i * 60}deg ${i * 60 + 14}deg,transparent ${i * 60 + 14}deg ${i * 60 + 60}deg`).join(",")});
        -webkit-mask:radial-gradient(circle,transparent 0 5px,#000 5.5px 22px,transparent 22.5px);mask:radial-gradient(circle,transparent 0 5px,#000 5.5px 22px,transparent 22.5px)"></div>`;
    cas.innerHTML = `
      <div style="position:absolute;left:18px;right:18px;top:16px;height:168px;border-radius:10px;background:linear-gradient(180deg,#F3F1EA,#E4E1D8);box-shadow:inset 0 1px 0 #fff">
        <div style="position:absolute;left:18px;top:12px;font:400 34px/1 Hand;color:#1A2430">${P.title}</div>
        <div style="position:absolute;right:16px;top:14px;font:700 22px var(--mono);color:var(--ink)">A</div>
        <div style="position:absolute;left:18px;right:18px;top:52px;height:1px;background:rgba(18,24,32,.18)"></div>
        <div style="position:absolute;left:52px;right:52px;top:66px;height:94px;border-radius:47px;background:linear-gradient(180deg,#1A2026,#2A333B);box-shadow:inset 0 3px 8px rgba(0,0,0,.6)">
          <div class="tpL" style="position:absolute;left:28px;top:47px;width:88px;height:88px;margin:-44px 0 0 -14px;border-radius:50%;background:radial-gradient(circle,#4A2E1D 0 60%,#3A2416 61% 100%)"></div>
          <div class="tpR" style="position:absolute;left:220px;top:47px;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:radial-gradient(circle,#4A2E1D 0 60%,#3A2416 61% 100%)"></div>
          ${reel(72)}${reel(224)}
          <div style="position:absolute;inset:0;border-radius:47px;background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,0) 45%)"></div>
        </div>
      </div>
      <div style="position:absolute;left:70px;right:70px;bottom:0;height:56px;clip-path:polygon(8% 0,92% 0,100% 100%,0 100%);background:linear-gradient(180deg,#2A343E,#1C232A)">
        ${[0.24, 0.4, 0.6, 0.76].map(x => `<div style="position:absolute;left:${x * 100}%;top:22px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:#0F1418;box-shadow:inset 0 1px 2px rgba(0,0,0,.8),0 1px 0 rgba(255,255,255,.08)"></div>`).join("")}</div>
      ${[[12, 12], [376, 12], [12, 230], [376, 230]].map(([x, y]) => `<div style="position:absolute;left:${x}px;top:${y}px;width:10px;height:10px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#8C99A3,#3A4650)"></div>`).join("")}`;
    return { root, card, cas, pb: card.querySelector(".pb"), hw: [...card.querySelectorAll(".hw")], ln: [...card.querySelectorAll(".ln")], mk: card.querySelector(".mk"),
      rl: [...cas.querySelectorAll(".rl")], eq: [...card.querySelectorAll(".eq i")], tm: card.querySelector(".tm") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ex = ioCubic(clamp((lt - (d - 0.22)) / 0.22));
    // card: slides in from the left with a spring and settles at -3deg
    const ci = spring(lt, 0.72, 15);
    fx(s.card, clamp(ci * 2), ex * 4, `translate(${((1 - ci) * -520 - ex * 640).toFixed(1)}px,${((1 - ci) * 30).toFixed(1)}px) rotate(${(2 + (1 - ci) * -8 - ex * 6).toFixed(2)}deg)`);
    // handwriting reveal, line by line
    s.hw.forEach((h, i) => { const p = clamp((lt - 0.22 - i * 0.08) / 0.16);
      h.style.clipPath = `inset(-10px ${((1 - ioSine(p)) * 100).toFixed(2)}% -10px 0)`; });
    // copper play marker parks on the playing track
    const row = s.ln[P.playing], my = row ? row.offsetTop : 0;
    const mp = spring(lt - 0.6, 0.6, 18);
    s.mk.style.top = (104 + my + 19).toFixed(1) + "px";
    fx(s.mk, clamp(mp * 1.5), 0, `translateX(${((1 - mp) * -16).toFixed(1)}px)`);
    s.ln.forEach((r, i) => { r.style.opacity = (lt > 0.62 && i !== P.playing ? 0.62 : 1).toFixed(2); });
    // cassette lands across the card corner
    const cp = spring(lt - 0.1, 0.62, 14);
    fx(s.cas, clamp(cp * 2.5) * (lt >= 0.1 ? 1 : 0), ex * 4, `translate(${((1 - cp) * -460 - ex * 760).toFixed(1)}px,${((1 - cp) * -60).toFixed(1)}px) rotate(${(-4 + (1 - cp) * -18 - ex * 10).toFixed(2)}deg) scale(.9)`);
    const ang = lt * 300;
    s.rl.forEach((r, i) => { r.style.transform = `rotate(${(ang * (i ? 1.35 : 1)).toFixed(1)}deg)`; });
    s.pb.style.transform = `scaleX(${(0.18 + clamp((lt - 0.3) / 0.9) * 0.3).toFixed(4)})`;
    s.eq.forEach((b, i) => { const v = 0.35 + 0.65 * Math.abs(Math.sin(lt * (9 + i * 3.1) + i * 1.7)); b.style.transform = `scaleY(${v.toFixed(3)})`; });
    const sec = 62 + Math.floor(Math.max(0, lt - 0.3) * 4);
    txt(s.tm, `0${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`);
  },
});
