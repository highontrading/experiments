// Share Sheet: an iOS-style share sheet in frosted cream glass rises over his legs; contacts pop in, one is tapped,
// a send ring fills and the name turns into "Sent" with an ember tick.
FX.def("pk_share-sheet", {
  name: "Share Sheet", cat: "ui",
  desc: "A frosted cream share sheet glides up from the bottom with a thumbnail of the clip, a row of monogram contacts springs in, one is tapped, a wine send-ring fills around it and the name flips to 'Sent' with an ember tick.",
  use: "'Send this to someone who...' moments and any call to share: drops, fit checks, recommendations.",
  needs: [],
  params: { title: "Fit check, blush edition", link: "vibefx.studio/blush-09", contacts: "Maya,Leo,Studio,Noor,Jules", pick: 1 },
  pre: 0.04, post: 0.12,
  sfx: [["pv-swipe", 0.0, -16], ["pv-pop", 0.16, -24, -0.4], ["pv-pop2", 0.22, -24, 0], ["pv-pop3", 0.28, -24, 0.4], ["pv-click", 0.5, -16, -0.2], ["pv-send", 0.62, -18], ["pv-chime", 0.82, -18, -0.2], ["pv-swipe", 1.02, -22]],
  setup(L) {
    const P = this.params, names = P.contacts.split(",");
    const grads = [["#8E2440", "#5A132A"], ["#C9707F", "#8E2440"], ["#E2C18A", "#B8894A"], ["#4A1A2A", "#2A0B14"], ["#E6A3AC", "#C9707F"]];
    // soft wine scrim from the bottom
    const scrim = el("div", "abs", L.OV);
    scrim.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,rgba(74,14,32,0) 40%,rgba(74,14,32,.34) 100%);";
    const sheet = el("div", "abs glass", L.OV);
    sheet.style.cssText += ";left:72px;top:986px;width:936px;height:594px;border-radius:44px;padding:0 40px;background:rgba(255,247,240,.82);overflow:hidden;";
    sheet.innerHTML = `
      <div style="width:76px;height:8px;border-radius:8px;background:rgba(42,11,20,.18);margin:16px auto 22px"></div>
      <div style="display:flex;align-items:center;gap:24px;height:104px">
        <div class="thumb" style="width:96px;height:104px;border-radius:18px;overflow:hidden;position:relative;box-shadow:0 8px 18px rgba(110,26,49,.22)"><div class="ph" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;transform:translate(-26px,-30px) scale(.13)"></div></div>
        <div style="flex:1;min-width:0">
          <div style="font:700 34px/1.15 var(--sans);color:var(--ink);letter-spacing:-.01em">${P.title}</div>
          <div style="font:500 21px var(--mono);letter-spacing:.08em;color:var(--muted);margin-top:8px">${P.link}</div>
        </div>
        <div style="width:58px;height:58px;border-radius:50%;background:rgba(42,11,20,.07);display:flex;align-items:center;justify-content:center">
          <svg width="20" height="20" viewBox="0 0 20 20"><path d="M3 3L17 17M17 3L3 17" stroke="rgba(42,11,20,.55)" stroke-width="2.6" stroke-linecap="round"/></svg></div>
      </div>
      <div style="height:1px;background:var(--hair);margin:24px -40px 0"></div>
      <div class="row" style="display:flex;justify-content:space-between;padding:26px 10px 0;height:212px"></div>
      <div style="height:1px;background:var(--hair);margin:0 -40px"></div>
      <div style="margin-top:22px;border-radius:24px;background:rgba(255,255,255,.62);box-shadow:inset 0 0 0 1px rgba(42,11,20,.06)">
        <div style="display:flex;align-items:center;justify-content:space-between;height:76px;padding:0 28px;font:600 30px var(--sans);color:var(--ink)">Copy link
          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#6E1A31" stroke-width="1.8" stroke-linecap="round"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></div>
        <div style="height:1px;background:var(--hair);margin-left:28px"></div>
        <div style="display:flex;align-items:center;justify-content:space-between;height:76px;padding:0 28px;font:600 30px var(--sans);color:var(--ink)">Save to collection
          <svg width="30" height="34" viewBox="0 0 20 24" fill="none" stroke="#6E1A31" stroke-width="1.8" stroke-linejoin="round"><path d="M3 2h14v20l-7-5-7 5z"/></svg></div>
      </div>`;
    const row = sheet.querySelector(".row");
    const cs = names.map((n, i) => {
      const c = el("div", "", row);
      c.style.cssText = "width:132px;display:flex;flex-direction:column;align-items:center;transform-origin:50% 40%;";
      const g = grads[i % grads.length];
      c.innerHTML = `<div class="av" style="position:relative;width:118px;height:118px">
          <svg class="ring" width="138" height="138" viewBox="0 0 138 138" style="position:absolute;left:-10px;top:-10px;transform:rotate(-90deg)">
            <circle cx="69" cy="69" r="64" fill="none" stroke="rgba(110,26,49,.14)" stroke-width="5"/>
            <circle class="arc" cx="69" cy="69" r="64" fill="none" stroke="#6E1A31" stroke-width="5" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/></svg>
          <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(120% 120% at 30% 20%,${g[0]},${g[1]});box-shadow:0 10px 22px rgba(110,26,49,.24), inset 0 2px 0 rgba(255,255,255,.28);display:flex;align-items:center;justify-content:center;font:italic 400 64px/1 var(--serif);color:#FFF7F0">${n[0]}</div>
          <div class="tick" style="position:absolute;right:-4px;bottom:-2px;width:46px;height:46px;border-radius:50%;background:#FF5A1F;border:4px solid #FFF7F0;display:flex;align-items:center;justify-content:center;opacity:0">
            <svg width="22" height="22" viewBox="0 0 22 22"><path d="M4 11.5l4.6 4.5L18 6" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
        </div>
        <div style="position:relative;height:34px;width:150px;margin-top:16px;text-align:center;font:600 24px/34px var(--sans);color:var(--ink)">
          <span class="nm" style="position:absolute;left:0;right:0">${n}</span><span class="sent" style="position:absolute;left:0;right:0;color:var(--wine);opacity:0">Sent</span></div>`;
      return { c, av: c.querySelector(".av"), arc: c.querySelector(".arc"), ring: c.querySelector(".ring"), tick: c.querySelector(".tick"), nm: c.querySelector(".nm"), sent: c.querySelector(".sent") };
    });
    cs.forEach((c, i) => { if (i !== P.pick) c.ring.style.display = "none"; });
    // touch
    const touch = el("div", "abs", L.OV);
    touch.style.cssText = "left:0;top:0;width:86px;height:86px;border-radius:50%;background:radial-gradient(circle,rgba(255,247,240,.75),rgba(255,247,240,.25) 60%,rgba(255,247,240,0) 72%);border:2px solid rgba(255,247,240,.85);";
    return { P, scrim, sheet, cs, touch, ph: sheet.querySelector(".ph") };
  },
  frame(k, L, s) {
    const lt = k.lt, P = s.P;
    L.frameEl(s.ph, Math.min(359, Math.floor(k.t0 * 24)));
    const ex = k.out(0.2, iCubic);
    const sp = spring(lt, 0.82, 13);
    const y = (1 - sp) * 640 + ex * 700;
    fx(s.sheet, clamp(lt / 0.08) * (1 - clamp((ex - 0.6) / 0.4)), ex * 3, `translateY(${y.toFixed(1)}px)`);
    s.scrim.style.opacity = (k.env(0.25, 0.2)).toFixed(3);
    // contacts spring in left to right
    const tapT = 0.48, sendT = 0.58, doneT = 0.8;
    s.cs.forEach((c, i) => {
      const p = spring(lt - 0.12 - i * 0.045, 0.6, 16);
      let sc = lerp(0.55, 1, p);
      if (i === P.pick) { const pr = clamp((lt - tapT) / 0.1); sc *= 1 - 0.08 * Math.sin(pr * Math.PI); }
      fx(c.c, clamp(p * 2.5), (1 - clamp(p * 1.5)) * 4, `translateY(${((1 - p) * 40).toFixed(1)}px) scale(${sc.toFixed(4)})`);
      if (i === P.pick) {
        const ar = ioCubic(clamp((lt - sendT) / (doneT - sendT)));
        c.arc.setAttribute("stroke-dashoffset", (1 - ar).toFixed(4));
        c.ring.style.opacity = (clamp((lt - sendT) / 0.06) * (1 - clamp((lt - doneT - 0.08) / 0.12))).toFixed(3);
        const tp = oBack(clamp((lt - doneT) / 0.18), 2.6);
        c.tick.style.opacity = clamp(tp * 3).toFixed(3);
        c.tick.style.transform = `scale(${Math.max(0, tp).toFixed(3)})`;
        const sw = oCubic(clamp((lt - doneT) / 0.16));
        fx(c.nm, 1 - sw, 0, `translateY(${(-sw * 22).toFixed(1)}px)`);
        fx(c.sent, sw, 0, `translateY(${((1 - sw) * 22).toFixed(1)}px)`);
      }
    });
    // the finger tap: glides in to the picked contact, presses, lifts
    const cw = (936 - 80 - 20 - 132) / (s.cs.length - 1);
    const cx = 72 + 40 + 10 + P.pick * cw + 66, cy = 986 + 16 + 8 + 22 + 104 + 24 + 26 + 59 + y;
    const ta = clamp((lt - 0.36) / 0.1) * (1 - clamp((lt - 0.62) / 0.1));
    const tp = oCubic(clamp((lt - 0.36) / 0.14));
    const press = Math.sin(clamp((lt - tapT) / 0.12) * Math.PI);
    fx(s.touch, ta, 0, `translate(${(cx - 43 + (1 - tp) * 70).toFixed(1)}px,${(cy - 43 + (1 - tp) * 90).toFixed(1)}px) scale(${(1 - 0.18 * press).toFixed(3)})`);
  },
});
