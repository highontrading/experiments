// Podcast Player: a smoked-glass now-playing sheet rises over his knees; the chaptered waveform ticks along, the
// skip-15 button is pressed and the playhead leaps forward into the next chapter, then the sheet drops away.
FX.def("ls_podcast-player", {
  name: "Podcast Player", cat: "ui",
  desc: "A smoked-glass podcast player rises over his knees with live cover art, a chaptered waveform that ticks along as he talks, and a skip-15 button that presses, spins and leaps the playhead into the next chapter.",
  use: "Podcast clips, long-form snippets, 'skip to the good part' or any beat about listening, episodes or chapters.",
  needs: [],
  params: { show: "The Lounge Sessions", ep: "EP 14", title: "On doing less, better", chapters: ["The slow start", "The quiet hour", "Slow mornings", "Wrap"] },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -17, 0.1], ["pv-pop2", 0.14, -22, -0.2], ["pv-tick", 0.3, -25, 0.2], ["pv-click", 0.5, -15, 0.35], ["pv-whip", 0.53, -21, 0.3], ["pv-tick2", 0.66, -22, 0.1], ["pv-swipe", 0.98, -20, 0]],
  setup(L) {
    const P = this.params;
    const X = 100, Y = 1110, Wd = 860, Hd = 404;
    const card = el("div", "abs", L.OV);
    card.style.cssText = `left:${X}px;top:${Y}px;width:${Wd}px;height:${Hd}px;border-radius:34px;overflow:hidden;
      background:linear-gradient(180deg,rgba(40,30,21,.72),rgba(22,16,11,.82));border:1px solid rgba(246,238,223,.16);
      backdrop-filter:blur(26px) saturate(1.2);-webkit-backdrop-filter:blur(26px) saturate(1.2);
      box-shadow:0 40px 90px rgba(20,10,3,.6),0 10px 26px rgba(20,10,3,.4),inset 0 1px 0 rgba(255,240,215,.12);`;
    // grabber
    card.innerHTML = `<div style="position:absolute;left:${Wd / 2 - 30}px;top:12px;width:60px;height:5px;border-radius:3px;background:rgba(246,238,223,.28)"></div>`;
    const art = el("div", "abs", card);
    art.style.cssText = `left:36px;top:40px;width:150px;height:150px;border-radius:20px;overflow:hidden;box-shadow:0 14px 30px rgba(20,10,3,.5);background:#2B2219;`;
    const artImg = el("div", "abs", art);
    // crop of his face from the live frame: region x405-705, y660-960 -> 150 px (scale .5)
    artImg.style.cssText = `left:0;top:0;width:540px;height:960px;transform-origin:0 0;transform:translate(-202px,-330px);background-size:100% 100%;filter:sepia(.25) saturate(.85) contrast(1.05);`;
    const artTint = el("div", "abs", art);
    artTint.style.cssText = `inset:0;background:linear-gradient(200deg,rgba(255,154,60,.0) 40%,rgba(18,13,9,.55));`;
    art.insertAdjacentHTML("beforeend", `<div style="position:absolute;left:12px;bottom:10px;font:700 15px var(--mono);letter-spacing:.18em;color:rgba(246,238,223,.9)">LOUNGE</div>`);
    const meta = el("div", "abs", card);
    meta.style.cssText = `left:214px;top:46px;width:600px;`;
    meta.innerHTML = `<div class="label" style="font-size:20px;color:var(--sage);letter-spacing:.2em">${P.show.toUpperCase()} · ${P.ep}</div>
      <div class="serif" style="font-size:54px;line-height:1.05;margin-top:12px;color:var(--ivory);white-space:nowrap">${P.title.replace(/(\S+)$/, "<i>$1</i>")}</div>
      <div style="margin-top:14px;height:30px;overflow:hidden;position:relative;font:500 21px var(--mono);letter-spacing:.14em;color:var(--muted)">
        <div class="ch" style="position:absolute;left:0;top:0;white-space:nowrap"></div></div>`;
    // waveform scrubber
    const WX = 36, WW = Wd - 72, WY = 226, WH = 56, NB = 92;
    const wave = el("div", "abs", card);
    wave.style.cssText = `left:${WX}px;top:${WY}px;width:${WW}px;height:${WH}px;`;
    const r = rng(4242), bars = [];
    const chapAt = [0, 0.27, 0.52, 0.86];                        // chapter starts (fraction)
    for (let i = 0; i < NB; i++) {
      const f = i / NB; if (chapAt.some(c => c > 0 && Math.abs(f - c) < 0.5 / NB)) { bars.push(null); continue; }
      const b = el("div", "abs", wave);
      const h = 0.22 + 0.78 * Math.pow(Math.abs(Math.sin(i * 0.37) * 0.6 + (r() - 0.5) * 0.7), 0.8);
      b.style.cssText = `left:${(i * WW / NB).toFixed(1)}px;width:${(WW / NB - 3.2).toFixed(1)}px;bottom:${WH / 2}px;border-radius:3px;transform-origin:50% 100%;`;
      bars.push({ b, h: clamp(h, 0.18, 1), f });
    }
    const times = el("div", "abs", card);
    times.style.cssText = `left:${WX}px;top:${WY + WH + 2}px;width:${WW}px;display:flex;justify-content:space-between;font:500 20px var(--mono);letter-spacing:.1em;color:var(--muted)`;
    times.innerHTML = `<span class="t1" style="color:var(--ivory)"></span><span class="t2"></span>`;
    const head = el("div", "abs", wave);
    head.style.cssText = `left:0;top:-8px;width:3px;height:${WH + 16}px;margin-left:-1.5px;border-radius:2px;background:var(--amber);box-shadow:0 0 14px rgba(255,154,60,.7);`;
    head.innerHTML = `<div style="position:absolute;left:-6px;top:-8px;width:15px;height:15px;border-radius:50%;background:var(--amber);box-shadow:0 0 0 4px rgba(255,154,60,.2)"></div>`;
    // controls
    const ctr = el("div", "abs", card);
    ctr.style.cssText = `left:0;top:${WY + WH + 16}px;width:${Wd}px;height:76px;`;
    const glyph = (num, flip) => `<svg width="64" height="64" viewBox="0 0 64 64" style="position:absolute;left:0;top:0;overflow:visible">
        <g class="spin" style="transform-origin:32px 32px">
        <path d="${flip ? "M20 14 A22 22 0 1 0 44 14" : "M44 14 A22 22 0 1 1 20 14"}" fill="none" stroke="#F6EEDF" stroke-width="2.6" stroke-linecap="round"/>
        <path d="${flip ? "M20 6 L20 15 L29 15" : "M44 6 L44 15 L35 15"}" fill="none" stroke="#F6EEDF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>
        <text x="32" y="39" text-anchor="middle" font-family="Mono" font-weight="700" font-size="17" fill="#F6EEDF">${num}</text></svg>`;
    const back = el("div", "abs", ctr); back.style.cssText = `left:${Wd / 2 - 172}px;top:6px;width:64px;height:64px;opacity:.75`; back.innerHTML = glyph(15, true);
    const play = el("div", "abs", ctr);
    play.style.cssText = `left:${Wd / 2 - 38}px;top:0;width:76px;height:76px;border-radius:50%;background:var(--ivory);box-shadow:0 10px 24px rgba(20,10,3,.45);`;
    play.innerHTML = `<div style="position:absolute;left:27px;top:24px;width:7px;height:28px;border-radius:2px;background:#1D1611"></div><div style="position:absolute;left:42px;top:24px;width:7px;height:28px;border-radius:2px;background:#1D1611"></div>`;
    const fwd = el("div", "abs", ctr); fwd.style.cssText = `left:${Wd / 2 + 108}px;top:6px;width:64px;height:64px;`; fwd.innerHTML = glyph(15, false);
    const ring = el("div", "abs", ctr);
    ring.style.cssText = `left:${Wd / 2 + 140}px;top:38px;width:80px;height:80px;margin:-40px 0 0 -40px;border-radius:50%;border:2px solid rgba(255,154,60,.9);opacity:0`;
    const touch = el("div", "abs", ctr);
    touch.style.cssText = `left:${Wd / 2 + 140}px;top:38px;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:radial-gradient(closest-side,rgba(246,238,223,.35),rgba(246,238,223,0));opacity:0`;
    const plus = el("div", "abs", ctr); plus.style.cssText = `left:${Wd / 2 + 186}px;top:14px;font:700 24px var(--mono);letter-spacing:.06em;color:var(--amber);opacity:0`; plus.textContent = "+15s";
    const speed = el("div", "abs", ctr); speed.style.cssText = `left:46px;top:22px;font:700 21px var(--mono);letter-spacing:.12em;color:var(--muted)`; speed.textContent = "1.0×";
    const q = (c) => card.querySelector(c);
    return { card, artImg, ch: q(".ch"), bars, head, t1: q(".t1"), t2: q(".t2"), fwd, spin: fwd.querySelector(".spin"), ring, touch, plus, WW, chapAt, NB, meta, art, wave, times, ctr };
  },
  frame(k, L, s) {
    const lt = k.lt, P = this.params;
    const ein = oExpo(clamp(lt / 0.36)), ex = k.out(0.2, iCubic);
    fx(s.card, Math.min(1, ein * 1.4) * (1 - ex), ex * 8, `translateY(${((1 - ein) * 160 + ex * 140).toFixed(1)}px) scale(${(0.96 + 0.04 * ein).toFixed(4)})`);
    // inner stagger
    [s.art, s.meta, s.wave, s.times, s.ctr].forEach((e, i) => {
      const a = oCubic(clamp((lt - 0.06 - i * 0.04) / 0.28));
      e.style.opacity = a.toFixed(3); e.style.transform = `translateY(${((1 - a) * 18).toFixed(1)}px)`;
    });
    L.frameEl(s.artImg, k.ft);
    // playhead: plays at a steady creep, then leaps +15 s at the press
    const TOTAL = 300, base = 0.476 * TOTAL;
    const PRESS = 0.5;
    const jump = oExpo(clamp((lt - PRESS - 0.03) / 0.3));
    const pos = base + lt * 1.0 + jump * 15;
    const f = pos / TOTAL;
    s.head.style.left = (f * s.WW).toFixed(1) + "px";
    const tm = (x) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, "0")}`;
    txt(s.t1, tm(pos)); txt(s.t2, "-" + tm(TOTAL - pos));
    // chapter label pushes up when the playhead crosses into chapter 3
    const ci = s.chapAt.filter(c => c <= f).length - 1;
    const label = `CH ${ci + 1}  ·  ${P.chapters[ci].toUpperCase()}`;
    txt(s.ch, label);
    s.ch.style.transform = `translateY(${(ci === 2 ? (1 - oCubic(clamp((lt - PRESS - 0.12) / 0.22))) * 30 : 0).toFixed(1)}px)`;
    s.ch.style.color = ci === 2 && lt > PRESS ? "var(--ivory)" : "";
    // waveform: played bars parchment, unplayed faint; bars near the playhead pulse with the voice
    for (const o of s.bars) { if (!o) continue;
      const played = o.f < f, near = Math.exp(-Math.pow((o.f - f) * 30, 2));
      const live = 1 + 0.35 * near * Math.sin(lt * 31 + o.f * 90);
      const grow = oCubic(clamp((lt - 0.14 - o.f * 0.22) / 0.25));
      const h = 56 * o.h * grow * live;
      o.b.style.height = h.toFixed(1) + "px";
      o.b.style.transform = `translateY(${(h / 2).toFixed(1)}px)`;
      o.b.style.background = played ? "rgba(246,238,223,.92)" : "rgba(180,194,156,.32)";
    }
    // skip-15 press: squash, arrow spins a full turn, amber ring + touch bloom
    const pr = lt - PRESS;
    const sq = pr < 0 ? 0 : pr < 0.07 ? oCubic(pr / 0.07) : 1 - oCubic(clamp((pr - 0.07) / 0.18));
    s.fwd.style.transform = `scale(${(1 - 0.16 * sq).toFixed(3)})`;
    s.spin.style.transform = `rotate(${(oExpo(clamp((pr - 0.02) / 0.42)) * 360).toFixed(1)}deg)`;
    const rp = clamp(pr / 0.42);
    s.ring.style.opacity = (pr > 0 ? (1 - rp) * 0.9 : 0).toFixed(3);
    s.ring.style.transform = `scale(${(0.7 + oCubic(rp) * 0.9).toFixed(3)})`;
    const pl = clamp((pr - 0.04) / 0.5);
    s.plus.style.opacity = (pr > 0.04 ? Math.min(1, pl * 5) * (1 - iCubic(clamp((pl - 0.6) / 0.4))) : 0).toFixed(3);
    s.plus.style.transform = `translateY(${(-oCubic(pl) * 26).toFixed(1)}px)`;
    s.touch.style.opacity = (pr > -0.06 ? Math.sin(Math.PI * clamp((pr + 0.06) / 0.3)) : 0).toFixed(3);
  },
});
