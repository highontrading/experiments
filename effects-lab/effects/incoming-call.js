// Incoming Call: the shot turns into an iOS-style contact-poster call screen (frosted wallpaper, name behind his head),
// ring pulses radiate from him, then the slide-to-answer knob swipes across and the call connects.
FX.def("incoming-call", {
  name: "Incoming Call", cat: "ui",
  desc: "A frosted call screen slides down over the shot with 'Vibe FX' set huge behind their head like a contact poster; ring pulses radiate, the slide-to-answer knob swipes and the call connects.",
  use: "Hooks and 'this is calling you' moments: announcements, drops, a brand or product 'calling'.",
  needs: ["cut", "head"],
  params: { caller: "Vibe FX" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -18], ["pv-chime", 0.12, -15], ["pv-chime", 0.52, -19], ["pv-swipe", 0.58, -15, 0.3], ["pv-click", 0.82, -14], ["pv-reverse", 1.0, -21]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    // wallpaper: the empty set, frosted (using the plate avoids a halo of the blurred speaker around him)
    const wall = el("div", "abs", L.IB);
    wall.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#0A0A0B;";
    const wimg = el("img", "", wall); wimg.src = L.plateUrl; L.need(L.plateUrl);
    wimg.style.cssText = "position:absolute;left:-60px;top:-60px;width:1200px;height:2040px;filter:blur(30px) brightness(.62) saturate(.75);";
    const wsh = el("div", "abs", wall);
    wsh.style.cssText = "inset:0;background:radial-gradient(80% 50% at 50% 30%,rgba(255,255,255,.05),transparent 70%),linear-gradient(180deg,rgba(10,10,11,.3),rgba(10,10,11,0) 40%,rgba(10,10,11,.6));";
    const rings = [0, 1, 2].map(() => { const r = el("div", "abs", L.IB);
      r.style.cssText = "width:400px;height:400px;margin:-200px 0 0 -200px;border-radius:50%;border:2px solid rgba(242,237,227,.5);"; return r; });
    const name = el("div", "abs", L.IB);
    name.style.cssText = "left:0;width:1080px;top:250px;text-align:center;font:400 210px/1 var(--serif);letter-spacing:-.02em;color:var(--ivory);white-space:nowrap;";
    const cw = String(P.caller).trim().split(/\s+/).map(esc);   // the last word is set in italic
    name.innerHTML = `<span>${cw.length > 1 ? `${cw.slice(0, -1).join(" ")} <i>${cw[cw.length - 1]}</i>` : cw[0]}</span>`;
    const sub = el("div", "abs", L.OV);
    sub.style.cssText = "left:0;width:1080px;top:226px;text-align:center;font:500 22px var(--mono);letter-spacing:.32em;color:var(--muted);white-space:nowrap;";
    // action buttons
    const btns = el("div", "abs", L.OV);
    btns.style.cssText = "left:70px;width:900px;top:1196px;display:flex;justify-content:space-between;";
    const icoRem = `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F2EDE3" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M5 3.5 2.8 5.6M19 3.5l2.2 2.1"/></svg>`;
    const icoMsg = `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#F2EDE3" stroke-width="1.7" stroke-linejoin="round"><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/></svg>`;
    btns.innerHTML = [["Remind Me", icoRem], ["Message", icoMsg]].map(([t, ic]) =>
      `<div style="display:flex;flex-direction:column;align-items:center;gap:16px;width:200px"><div style="width:104px;height:104px;border-radius:50%;background:rgba(242,237,227,.1);border:1px solid var(--hair);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);display:flex;align-items:center;justify-content:center">${ic}</div>
       <div style="font:600 26px var(--sans);color:var(--bone);letter-spacing:.01em">${t}</div></div>`).join("");
    // slide to answer
    const track = el("div", "abs", L.OV);
    track.style.cssText = "left:150px;width:780px;top:1410px;height:124px;border-radius:999px;background:rgba(242,237,227,.1);border:1px solid var(--hair);backdrop-filter:blur(24px) saturate(1.2);-webkit-backdrop-filter:blur(24px) saturate(1.2);box-shadow:var(--shadow),inset 0 1px 0 rgba(255,255,255,.08);overflow:hidden;";
    const fill = el("div", "abs", track);
    fill.style.cssText = "left:0;top:0;height:124px;border-radius:999px;background:linear-gradient(90deg,rgba(255,90,31,.0),rgba(255,90,31,.28));";
    const label = el("div", "abs", track);
    label.style.cssText = "left:0;width:780px;top:0;text-align:center;padding-left:90px;font:500 40px var(--sans);line-height:122px;letter-spacing:.005em;white-space:nowrap;" +
      "background:linear-gradient(90deg,rgba(242,237,227,.35) 0%,rgba(242,237,227,.35) 40%,#F2EDE3 50%,rgba(242,237,227,.35) 60%,rgba(242,237,227,.35) 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;";
    label.textContent = "slide to answer";
    const knob = el("div", "abs", track);
    knob.style.cssText = "left:12px;top:12px;width:100px;height:100px;border-radius:50%;background:var(--ivory);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(0,0,0,.45);";
    knob.innerHTML = `<svg width="46" height="46" viewBox="0 0 24 24"><path fill="#0A0A0B" d="M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>`;
    return { wall, rings, name, sub, btns, track, fill, label, knob, ksvg: knob.querySelector("path") };
  },
  frame(k, L, s) {
    if (!s.fit) {  // long caller names: shrink the poster type to fit the frame (the default is far narrower: unchanged)
      s.fit = 1; const nw = s.name.firstChild.offsetWidth;
      if (nw > 980) s.name.style.fontSize = (210 * 980 / nw).toFixed(2) + "px";
    }
    L.cut(true);
    L.hud("min");
    L.need(L.plateUrl);
    const lt = k.lt, [hx, ht, hw, chin] = k.head;
    const out = k.out(0.2, iCubic);
    // wallpaper slides down from the top like a full-screen notification
    const wi = k.inn(0.3, oExpo);
    const wy = (1 - wi) * -1920 - out * 0;
    fx(s.wall, 1 - out, 0, `translateY(${wy.toFixed(1)}px)`);
    // caller name behind the head: rises with blur
    const np = clamp((lt - 0.06) / 0.34), ne = oExpo(np);
    fx(s.name, Math.min(clamp(np * 3), 1 - out), (1 - ne) * 16 + out * 14, `translateY(${((1 - ne) * 60 - out * 40).toFixed(1)}px) scale(${(1.06 - 0.06 * ne).toFixed(4)})`);
    // status line
    const conn = lt > 0.82;
    const secs = conn ? "00:0" + Math.min(9, Math.floor((lt - 0.82) * 5 + 1)) : "";
    s.sub.innerHTML = conn ? `<span style="color:var(--ember)">●</span>&nbsp;&nbsp;CONNECTED · ${secs}` : `INCOMING CALL · MOBILE`;
    fx(s.sub, Math.min(clamp((lt - 0.1) / 0.2), 1 - out), 0, `translateY(${((1 - oExpo(clamp((lt - 0.1) / 0.3))) * 20).toFixed(1)}px)`);
    // ring pulses from behind him while ringing
    s.rings.forEach((r, i) => {
      const u = ((lt - 0.12 - i * 0.18) % 0.54) / 0.54, on = lt > 0.12 + i * 0.18 && lt < 0.84 && u >= 0;
      vis(r, on); if (!on) return;
      r.style.left = hx.toFixed(1) + "px"; r.style.top = ((ht + chin) / 2).toFixed(1) + "px";
      r.style.transform = `scale(${(0.55 + oCubic(u) * 1.15).toFixed(3)})`;
      r.style.opacity = (0.55 * (1 - u) * (1 - out)).toFixed(3);
    });
    // controls rise from the bottom
    const ci = spring(lt - 0.1, 0.75, 15);
    fx(s.btns, Math.min(clamp(ci * 2), 1 - out), 0, `translateY(${((1 - ci) * 140 + out * 60).toFixed(1)}px)`);
    const ti = spring(lt - 0.14, 0.75, 15);
    fx(s.track, Math.min(clamp(ti * 2), 1 - out), 0, `translateY(${((1 - ti) * 160 + out * 60).toFixed(1)}px)`);
    // shimmer sweeps across the label, then the knob slides
    s.label.style.backgroundPosition = `${(100 - ((lt * 1.6) % 1) * 200).toFixed(1)}% 0`;
    const sl = ioCubic(clamp((lt - 0.56) / 0.26));
    const kx = sl * (780 - 124);
    s.knob.style.transform = `translateX(${kx.toFixed(1)}px) scale(${(1 - 0.06 * Math.sin(sl * Math.PI)).toFixed(3)})`;
    s.knob.style.background = conn ? "var(--ember)" : "var(--ivory)";
    s.ksvg.setAttribute("fill", conn ? "#FFFFFF" : "#0A0A0B");
    s.fill.style.width = (112 + kx).toFixed(1) + "px";
    s.fill.style.opacity = clamp(sl * 1.5).toFixed(3);
    s.label.style.opacity = (1 - clamp(sl * 2.2)).toFixed(3);
  },
});
