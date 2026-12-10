// Story Highlights: a cream tray of story-highlight circles (with frames of him) slides in; one is tapped and blooms into a story card, then folds back.
FX.def("pk_story-highlights", {
  name: "Story Highlights", cat: "ui",
  desc: "A cream tray of profile story-highlight circles slides up, each ringed in claret-to-champagne and filled with a different moment of the speaker; a tap blooms one circle into a rounded story card with segmented progress bars and a reply bar, then it folds back into its now-seen circle.",
  use: "Pointing to highlights, series, 'more in my stories', archives or categories of content.",
  needs: [],
  params: { items: ["Looks", "Studio", "Paris", "Press"], handle: "vibe.fx", tapped: 1 },
  pre: 0.02, post: 0.12,
  sfx: [["pv-whoosh", 0.0, -19], ["pv-pop", 0.08, -22, -0.6], ["pv-pop2", 0.14, -22, -0.3], ["pv-pop3", 0.2, -22, 0.1], ["pv-pop", 0.26, -22, 0.4], ["pv-pop2", 0.32, -24, 0.7], ["tap", 0.44, -14, -0.3], ["pv-swipe", 0.5, -18], ["pv-glow", 0.56, -22], ["pv-reverse", 1.2, -20], ["pv-tick2", 1.44, -24, -0.3]],
  setup(L) {
    const P = this.params;
    const TX = 80, TY = 1296, TW = 880, TH = 236;
    const tray = el("div", "abs card", L.OV);
    tray.style.cssText += `;left:${TX}px;top:${TY}px;width:${TW}px;height:${TH}px;border-radius:34px;`;
    const frames = [70, 150, 250, 330];
    const D = 132, gap = 168, x0 = TX + (TW - gap * 4) / 2;
    const circles = [];
    for (let i = 0; i < 5; i++) {
      const cx = x0 + i * gap, cy = TY + 34 + D / 2;
      const w = el("div", "abs", L.OV);
      w.style.cssText = `left:${cx - D / 2}px;top:${cy - D / 2}px;width:${D}px;height:${D + 60}px;`;
      if (i < 4) {
        w.innerHTML = `<svg width="${D}" height="${D}" style="position:absolute;left:0;top:0">
            <defs><linearGradient id="pkShR${i}" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#6E1A31"/><stop offset=".55" stop-color="#B23A5A"/><stop offset="1" stop-color="#E2C18A"/></linearGradient></defs>
            <circle class="rg" cx="${D / 2}" cy="${D / 2}" r="${D / 2 - 3}" fill="none" stroke="url(#pkShR${i})" stroke-width="5"/>
            <circle class="rs" cx="${D / 2}" cy="${D / 2}" r="${D / 2 - 3}" fill="none" stroke="rgba(42,11,20,.22)" stroke-width="2.5" opacity="0"/></svg>
          <div class="ph" style="position:absolute;left:11px;top:11px;width:${D - 22}px;height:${D - 22}px;border-radius:50%;overflow:hidden;background:#E6A3AC">
            <div class="im" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;"></div></div>
          <div style="position:absolute;left:-20px;right:-20px;top:${D + 14}px;text-align:center;font:600 25px var(--sans);color:var(--ink);white-space:nowrap">${P.items[i]}</div>`;
      } else {
        w.innerHTML = `<div style="position:absolute;inset:0 0 60px 0;border-radius:50%;border:2.5px solid rgba(42,11,20,.25);display:flex;align-items:center;justify-content:center">
            <svg width="40" height="40" viewBox="0 0 40 40"><path d="M20 6 V34 M6 20 H34" stroke="#2A0B14" stroke-width="3" stroke-linecap="round"/></svg></div>
          <div style="position:absolute;left:-20px;right:-20px;top:${D + 14}px;text-align:center;font:600 25px var(--sans);color:var(--muted);white-space:nowrap">New</div>`;
      }
      circles.push({ w, cx, cy, f: frames[i], im: w.querySelector(".im"), rg: w.querySelector(".rg"), rs: w.querySelector(".rs") });
    }
    const tap = el("div", "abs", L.OV);
    tap.style.cssText = "left:0;top:0;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;background:rgba(255,247,240,.55);border:2px solid rgba(255,255,255,.9);";
    // the story card (blooms out of the tapped circle)
    const story = el("div", "abs", L.OV);
    story.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;";
    const sim = el("div", "abs", story);
    sim.style.cssText = "inset:0;";
    const scrim = el("div", "abs", story);
    scrim.style.cssText = "inset:0;background:linear-gradient(180deg, rgba(42,11,20,.5) 0%, rgba(42,11,20,0) 22%, rgba(42,11,20,0) 78%, rgba(42,11,20,.45) 100%);";
    // chrome in screen space
    const CR = [100, 372, 980, 1572];     // final card rect: x0, y0, x1, y1
    const chrome = el("div", "abs", L.OV);
    chrome.style.cssText = `left:${CR[0]}px;top:${CR[1]}px;width:${CR[2] - CR[0]}px;height:${CR[3] - CR[1]}px;`;
    chrome.innerHTML = `
      <div style="position:absolute;left:26px;right:26px;top:22px;display:flex;gap:8px">
        ${[0, 1, 2, 3].map(i => `<i style="flex:1;height:5px;border-radius:3px;background:rgba(255,247,240,.4);overflow:hidden;position:relative"><b class="sb" style="position:absolute;inset:0;background:#FFF7F0;transform-origin:0 50%;transform:scaleX(${i < P.tapped ? 1 : 0})"></b></i>`).join("")}
      </div>
      <div style="position:absolute;left:26px;top:48px;display:flex;align-items:center;gap:16px;color:#FFF7F0">
        <div style="width:60px;height:60px;border-radius:50%;background:linear-gradient(135deg,#8E2440,#5A132A);border:2px solid rgba(255,247,240,.85);display:flex;align-items:center;justify-content:center;font:italic 400 34px var(--serif)">v</div>
        <div style="font:700 28px var(--sans)">${P.handle}</div><div style="font:500 26px var(--sans);opacity:.8">${P.items[P.tapped]}</div><div style="font:500 24px var(--sans);opacity:.6">2h</div>
      </div>
      <svg style="position:absolute;right:30px;top:62px" width="30" height="30" viewBox="0 0 30 30"><path d="M5 5 L25 25 M25 5 L5 25" stroke="#FFF7F0" stroke-width="3" stroke-linecap="round"/></svg>
      <div style="position:absolute;left:26px;right:110px;bottom:28px;height:76px;border-radius:999px;border:2px solid rgba(255,247,240,.75);display:flex;align-items:center;padding:0 30px;font:500 28px var(--sans);color:#FFF7F0">Send message</div>
      <svg class="ht" style="position:absolute;right:30px;bottom:44px;overflow:visible" width="48" height="44" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="none" stroke="#FFF7F0" stroke-width="1.8"/></svg>`;
    return { tray, circles, tap, story, sim, chrome, CR, D, sb: [...chrome.querySelectorAll(".sb")], ht: chrome.querySelector(".ht path") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const ti = P.tapped, tc = s.circles[ti];
    // tray
    // bloom progress: opens 0.5 -> 0.84, folds back d-0.38 -> d-0.14
    const open = Math.min(ioCubic(clamp((lt - 0.5) / 0.34)), 1 - ioCubic(clamp((lt - (d - 0.46)) / 0.24)));
    const dim = 1 - clamp((open - 0.35) / 0.35);
    const tin = spring(lt, 0.74, 14), tout = iCubic(clamp((lt - (d - 0.22)) / 0.17));
    const trayY = (1 - tin) * 220 + tout * 260;
    fx(s.tray, clamp(lt / 0.08) * (1 - tout) * dim, (1 - clamp(tin * 1.4)) * 6 + tout * 5, `translateY(${trayY.toFixed(1)}px)`);
    const seen = lt > d - 0.36;
    // circles pop in
    s.circles.forEach((c, i) => {
      const p = spring(lt - 0.06 - i * 0.06, 0.55, 18);
      const press = i === ti ? Math.sin(clamp((lt - 0.42) / 0.12) * Math.PI) * 0.08 : 0;
      fx(c.w, clamp((lt - 0.06 - i * 0.06) / 0.05) * (1 - tout) * (i === ti ? 1 : dim), 0, `translateY(${(trayY).toFixed(1)}px) scale(${(clamp(p, 0, 1.2) * (1 - press)).toFixed(4)})`);
      c.w.style.transformOrigin = `${s.D / 2}px ${s.D / 2}px`;
      if (c.im) {
        const sc = 0.2, R = (s.D - 22) / 2;
        L.frameEl(c.im, i === ti ? k.ft : c.f);
        c.im.style.transform = `translate(${(R - 540 * sc).toFixed(1)}px,${(R - 700 * sc).toFixed(1)}px) scale(${sc})`;
        if (i === ti) { c.rg.setAttribute("opacity", seen ? 0 : 1); c.rs.setAttribute("opacity", seen ? 1 : 0); }
      }
    });
    // tap ripple
    const tp = clamp((lt - 0.44) / 0.3);
    fx(s.tap, tp > 0 && tp < 1 ? (1 - tp) * 0.9 : 0, 0, `translate(${tc.cx}px,${(tc.cy + trayY).toFixed(1)}px) scale(${(0.5 + oCubic(tp) * 0.9).toFixed(3)})`);
    // story card bloom: from the circle crop to the rounded card
    const vis = open > 0.001;
    s.story.style.display = vis ? "block" : "none";
    s.chrome.style.display = vis ? "block" : "none";
    if (vis) {
      const e = open, CR = s.CR;
      const s0 = 0.2, s1 = 1.12;
      const sc = s0 * Math.pow(s1 / s0, e);
      const A = [540, lerp(700, 850, e)];                                  // local anchor
      const C = [lerp(tc.cx, (CR[0] + CR[2]) / 2, e), lerp(tc.cy + trayY, (CR[1] + CR[3]) / 2, e)];
      const tx = C[0] - A[0] * sc, ty = C[1] - A[1] * sc;
      L.frameEl(s.sim);
      s.story.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(5)})`;
      // clip rect in local coords: circle (r) -> card rect
      const r0 = (s.D - 22) / 2 / sc;
      const hw = lerp(r0, (CR[2] - CR[0]) / 2 / sc, e), hh = lerp(r0, (CR[3] - CR[1]) / 2 / sc, e);
      const rad = lerp((s.D - 22) / 2, 40, e) / sc;
      const top = A[1] - hh, left = A[0] - hw, right = 1080 - (A[0] + hw), bot = 1920 - (A[1] + hh);
      s.story.style.clipPath = `inset(${top.toFixed(1)}px ${right.toFixed(1)}px ${bot.toFixed(1)}px ${left.toFixed(1)}px round ${rad.toFixed(1)}px)`;
      s.story.style.filter = `drop-shadow(0 30px 50px rgba(110,26,49,${(0.35 * e).toFixed(3)}))`;
      const ce = clamp((e - 0.9) / 0.1);
      fx(s.chrome, ce, 0, `translateY(${((1 - ce) * 14).toFixed(1)}px)`);
      // the shot behind softens while the card is open
      L.video({ blur: 10 * e, filter: `brightness(${(1 - 0.08 * e).toFixed(3)}) saturate(${(1 - 0.1 * e).toFixed(3)})` });
      // progress of the current segment + a like
      s.sb[ti].style.transform = `scaleX(${clamp((lt - 0.84) / 0.6).toFixed(4)})`;
      const lk = lt > 1.1;
      s.ht.setAttribute("fill", lk ? "#FF5A1F" : "none"); s.ht.setAttribute("stroke", lk ? "#FF5A1F" : "#FFF7F0");
      s.ht.parentNode.style.transform = `scale(${(1 + 0.4 * Math.sin(clamp((lt - 1.1) / 0.16) * Math.PI)).toFixed(3)})`;
    }
  },
});
