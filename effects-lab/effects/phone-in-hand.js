// Phone In Hand: the shot shrinks into a titanium phone floating in 3D over a blurred room, the feed nudges up, then it fills the frame again.
FX.def("phone-in-hand", {
  name: "Phone In Hand", cat: "frame",
  desc: "The whole shot shrinks into the screen of a dark titanium phone that tilts in 3D over a blurred copy of the room; the feed scrolls up to peek at the next reel and springs back before the screen grows to fill the frame again.",
  use: "Talking about social media, apps, 'on your feed' moments, or to frame the reel as content.",
  needs: [],
  params: { handle: "vibe.fx" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -17], ["pv-thump", 0.26, -16], ["pv-swipe", 0.44, -20, 0.2], ["pv-tick", 0.7, -22], ["pv-reverse", 0.88, -18]],
  setup(L) {
    const SC = 0.56, BZ = 30, RAD = 104;   // final scale, bezel and corner radius in full-scale px
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px;";
    const skin = `<defs><linearGradient id="pih-sk" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#3B2F2A"/><stop offset=".45" stop-color="#1E1816"/><stop offset="1" stop-color="#0C0A09"/></linearGradient>
      <linearGradient id="pih-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A3B34"/><stop offset=".5" stop-color="#2A211E"/><stop offset="1" stop-color="#141010"/></linearGradient></defs>`;
    const back = el("div", "abs", wrap);
    back.style.cssText = "left:-500px;top:900px;width:2100px;height:2000px;-webkit-mask-image:linear-gradient(180deg,#000 45%,transparent 92%);mask-image:linear-gradient(180deg,#000 45%,transparent 92%)";
    back.innerHTML = `<svg width="2100" height="2000" viewBox="-500 900 2100 2000">${skin}
      <path d="M-120 1180 C-210 1320 -240 1700 -190 1980 C-140 2250 -40 2500 120 2900 L980 2900 C1080 2600 1180 2300 1230 2050 C1260 1900 1240 1800 1180 1760 L1100 1700 L1100 1180 Z" fill="url(#pih-sk)"/>
      <path d="M-120 1180 C-210 1320 -240 1700 -190 1980 C-140 2250 -40 2500 120 2900" fill="none" stroke="rgba(255,206,176,.16)" stroke-width="4"/></svg>`;
    const body = el("div", "abs", wrap);
    body.style.cssText = `left:${-BZ}px;top:${-BZ}px;width:${1080 + 2 * BZ}px;height:${1920 + 2 * BZ}px;border-radius:${RAD + BZ}px;` +
      "background:linear-gradient(150deg,#3A3A3E 0%,#141416 22%,#0B0B0C 60%,#26262A 100%);box-shadow:0 80px 160px rgba(0,0,0,.7),0 20px 50px rgba(0,0,0,.5),inset 0 0 0 3px rgba(255,255,255,.10),inset 0 0 0 8px #0A0A0B";
    // side buttons
    [[-BZ - 8, 420, 220], [-BZ - 8, 700, 220], [1080 + BZ, 560, 300]].forEach(([x, y, h]) => { const b = el("div", "abs", wrap);
      b.style.cssText = `left:${x}px;top:${y}px;width:8px;height:${h}px;border-radius:4px;background:linear-gradient(90deg,#2C2C30,#151517)`; });
    const scr = el("div", "abs", wrap);
    scr.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#000;";
    const feed = el("div", "abs", scr); feed.style.cssText = "left:0;top:0;width:1080px;height:4000px;";
    const cur = el("div", "abs", feed); cur.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%";
    const nxt = el("div", "abs", feed); nxt.style.cssText = "left:0;top:1940px;width:1080px;height:1920px;background-size:100% 100%;filter:brightness(.8) saturate(.85)";
    // reel UI (sized for the shrunken screen: everything is divided by SC)
    const ui = el("div", "abs", scr); ui.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const z = (v) => (v / SC).toFixed(1);
    const icon = (d, y, n) => `<div style="position:absolute;right:${z(26)}px;top:${z(y)}px;width:${z(56)}px;text-align:center">
      <svg width="${z(40)}" height="${z(40)}" viewBox="0 0 24 24" fill="none" stroke="#F2EDE3" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${d}</svg>
      <div style="font:600 ${z(20)}px var(--sans);color:var(--ivory);margin-top:${z(4)}px">${n}</div></div>`;
    ui.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:0;height:${z(150)}px;background:linear-gradient(180deg,rgba(0,0,0,.45),transparent)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:${z(300)}px;background:linear-gradient(0deg,rgba(0,0,0,.6),transparent)"></div>
      <div style="position:absolute;left:${z(30)}px;right:${z(30)}px;top:${z(22)}px;display:flex;justify-content:space-between;font:600 ${z(22)}px var(--sans);color:var(--ivory)"><span>9:41</span><span style="display:flex;gap:${z(8)}px;align-items:center"><i style="display:block;width:${z(30)}px;height:${z(14)}px;border:${z(1.6)}px solid var(--ivory);border-radius:${z(4)}px"></i></span></div>
      <div style="position:absolute;left:50%;top:${z(14)}px;width:${z(150)}px;height:${z(40)}px;margin-left:-${z(75)}px;border-radius:999px;background:#000"></div>
      <div style="position:absolute;left:${z(30)}px;top:${z(76)}px;font:700 ${z(30)}px var(--sans);color:var(--ivory);letter-spacing:-.01em">Reels</div>
      ${icon('<path d="M12 20s-7-4.4-8.6-8.8C2.5 8.3 4.2 5 7.4 5c1.9 0 3.2 1.1 4.6 2.8C13.4 6.1 14.7 5 16.6 5c3.2 0 4.9 3.3 4 6.2C19 15.6 12 20 12 20z" fill="#FF5A1F" stroke="#FF5A1F"/>', 560, "48.2K")}
      ${icon('<path d="M20 12a8 8 0 1 1-3.1-6.3A8 8 0 0 1 20 12l1 5-5-1"/>', 660, "1,204")}
      ${icon('<path d="M21 4 10 13M21 4l-6.5 16-3.5-7-7-3.5z"/>', 760, "")}
      <div style="position:absolute;left:${z(30)}px;bottom:${z(48)}px;width:${z(440)}px">
        <div style="display:flex;align-items:center;gap:${z(12)}px;font:600 ${z(24)}px var(--sans);color:var(--ivory)">
          <span style="width:${z(40)}px;height:${z(40)}px;border-radius:50%;background:linear-gradient(140deg,#3A3631,#17171A);border:${z(1.5)}px solid rgba(242,237,227,.5)"></span>${this.params.handle}
          <span style="padding:${z(3)}px ${z(12)}px;border:${z(1.5)}px solid rgba(242,237,227,.6);border-radius:${z(8)}px;font-size:${z(19)}px">Follow</span></div>
        <div style="font:500 ${z(21)}px var(--sans);color:rgba(242,237,227,.85);margin-top:${z(10)}px">every frame is code. no app.</div></div>`;
    const front = el("div", "abs", wrap);
    front.style.cssText = "left:-500px;top:900px;width:2100px;height:2000px;pointer-events:none";
    // fingertips curling round the left edge, thumb resting on the right edge
    const fing = (y, r, len) => `<g transform="translate(-40 ${y}) rotate(${r})"><rect x="${-len}" y="-42" width="${len + 72}" height="84" rx="42" fill="url(#pih-f)"/>
      <path d="M${-len * 0.5} -42 L-6 -42 C14 -42 26 -36 30 -24" fill="none" stroke="rgba(255,214,186,.20)" stroke-width="3.5" stroke-linecap="round"/></g>`;
    front.innerHTML = `<svg width="2100" height="2000" viewBox="-500 900 2100 2000" style="overflow:visible;filter:drop-shadow(0 14px 22px rgba(0,0,0,.6))">${skin}
      ${fing(1300, -6, 150)}${fing(1470, -2, 165)}${fing(1636, 3, 160)}${fing(1790, 9, 140)}
      <g transform="translate(1120 1690) rotate(-38)"><rect x="-60" y="-70" width="120" height="640" rx="60" fill="url(#pih-f)"/>
        <path d="M-54 -20 C-54 -52 -30 -66 0 -68" fill="none" stroke="rgba(255,214,186,.24)" stroke-width="4" stroke-linecap="round"/></g></svg>`;
    const sheen = el("div", "abs", scr);
    sheen.style.cssText = "left:-540px;top:0;width:2160px;height:1920px;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.10) 48%,rgba(255,255,255,.02) 56%,transparent 62%);pointer-events:none";
    return { SC, RAD, back, front, wrap, body, scr, feed, cur, nxt, ui, sheen };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // shrink in (spring), grow back out (eased) to land exactly on the full frame at t1
    const inP = clamp(spring(lt - 0.02, 0.68, 12), 0, 1.12);
    const outP = ioCubic(clamp((lt - (k.d - 0.3)) / 0.3));
    const m = inP * (1 - outP);                        // 0 = full frame, 1 = phone
    const on = m > 0.0005;
    vis(s.wrap, on);
    if (!on) return;
    const sc = lerp(1, s.SC, m);
    const ry = 9 * m * Math.sin(clamp(lt / 0.9) * Math.PI * 0.9 + 0.3), rx = 5 * m, rz = -3.5 * m;
    const ty = -30 * m + 10 * Math.sin(lt * 3) * m;
    s.wrap.style.transform = `translateY(${ty.toFixed(1)}px) perspective(2600px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg) scale(${sc.toFixed(5)})`;
    s.scr.style.borderRadius = (s.RAD * clamp(m * 1.4)).toFixed(1) + "px";
    // the room behind: same shot, blurred and dimmed
    L.video({ blur: 26 * clamp(m), filter: `brightness(${(1 - 0.5 * clamp(m)).toFixed(3)})` });
    L.cam({ s: 1 + 0.08 * clamp(m) });
    // screen content: live footage, feed peeks at the next reel and springs back
    L.frameEl(s.cur, k.ft);
    L.frameEl(s.nxt, clamp(k.ft + 120, 0, 359));
    const up = ioCubic(clamp((lt - 0.42) / 0.26)), back = spring(lt - 0.72, 0.62, 15);
    const scroll = 300 * up * (1 - clamp(back, 0, 1.2));
    s.feed.style.transform = `translateY(${(-scroll).toFixed(1)}px)`;
    // UI chrome fades in once it is a phone
    const ua = clamp((m - 0.75) / 0.25);
    s.ui.style.opacity = ua.toFixed(3);
    s.ui.style.transform = `translateY(${(-scroll * 0.0).toFixed(1)}px)`;
    s.sheen.style.opacity = clamp(m).toFixed(3);
    const ha = clamp((m - 0.35) / 0.4); s.back.style.opacity = ha.toFixed(3); s.front.style.opacity = ha.toFixed(3);
    s.sheen.style.transform = `translateX(${(ry * 40).toFixed(1)}px)`;
  },
});
