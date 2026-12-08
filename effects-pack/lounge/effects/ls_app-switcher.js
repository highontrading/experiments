// App Switcher: the live shot shrinks into an app card in a switcher (Notes and Vinyl cards beside it, on a blurred,
// dimmed copy of the room), the row is swiped sideways and springs back, then the card is tapped and expands to full.
FX.def("ls_app-switcher", {
  name: "App Switcher", cat: "ui",
  desc: "The live shot shrinks into an app-switcher card between a Notes card and a Vinyl player card on a blurred copy of the room, the row swipes sideways and springs back, then the card is tapped and expands back to full screen.",
  use: "Multitasking, 'switching gears', context changes, showing the apps or tools in his workflow, or a playful reset between topics.",
  needs: [],
  params: { app: "Vibe FX", note: "Lounge ideas", track: "Lamp Hour" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-glass", 0.1, -23, 0], ["pv-whip", 0.32, -18, -0.4], ["pv-swipe", 0.55, -21, 0.3], ["pv-click", 0.86, -17, 0], ["pv-whoosh", 0.9, -20, 0]],
  setup(L) {
    const P = this.params;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;";
    const bg = el("div", "abs", root);
    bg.style.cssText = "left:-60px;top:-60px;width:1200px;height:2040px;";
    const bgi = el("div", "abs", bg);
    bgi.style.cssText = "left:60px;top:60px;width:1080px;height:1920px;filter:blur(34px) brightness(.42) saturate(1.1);transform:scale(1.08);transform-origin:50% 50%";
    const row = el("div", "abs", root);
    row.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const card = (inner, bgc) => { const c = el("div", "abs", row);
      c.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;overflow:hidden;background:${bgc};box-shadow:0 60px 140px rgba(8,4,1,.6),0 20px 50px rgba(8,4,1,.45)`;
      c.innerHTML = inner; return c; };
    const label = (txt, icon) => { const l = el("div", "abs", row);
      l.style.cssText = "left:0;top:0;display:flex;align-items:center;gap:14px;font:700 26px var(--sans);color:var(--ivory);white-space:nowrap;transform-origin:0 50%";
      l.innerHTML = `<div style="width:46px;height:46px;border-radius:13px;display:flex;align-items:center;justify-content:center;${icon[0]}">${icon[1]}</div>${txt}`; return l; };
    const notes = card(`<div style="position:absolute;inset:0;background:radial-gradient(120% 80% at 30% 10%,#FBF3E4,#EADCC2)"></div>
      <div style="position:absolute;left:110px;top:230px;font:500 34px var(--mono);letter-spacing:.24em;color:rgba(43,34,25,.5)">TODAY · 20:40</div>
      <div style="position:absolute;left:104px;top:300px;font:400 150px/1 var(--serif);color:#2B2219;letter-spacing:-.02em">${P.note.replace(/(\S+)$/, "<i>$1</i>")}</div>
      ${["Velvet as a texture pass", "Light the shot from the lamp", "One amber accent only", "Shoot at the blue hour", "Slow push, never a zoom"].map((t, i) => `
        <div style="position:absolute;left:110px;top:${560 + i * 150}px;display:flex;align-items:center;gap:40px;font:600 56px var(--sans);color:${i < 2 ? "rgba(43,34,25,.45)" : "#2B2219"}">
          <div style="width:62px;height:62px;border-radius:50%;border:4px solid ${i < 2 ? "#6F8160" : "rgba(43,34,25,.35)"};background:${i < 2 ? "#6F8160" : "transparent"};display:flex;align-items:center;justify-content:center">
          ${i < 2 ? '<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="#F6EEDF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 18 L14 25 L27 10"/></svg>' : ""}</div>
          <span style="${i < 2 ? "text-decoration:line-through;text-decoration-thickness:3px" : ""}">${t}</span></div>`).join("")}`, "#F3E8D2");
    const vinyl = card(`<div style="position:absolute;inset:0;background:radial-gradient(120% 70% at 50% 25%,#3A2D21,#1A130D)"></div>
      <div style="position:absolute;left:140px;top:300px;width:800px;height:800px;border-radius:50%;background:repeating-radial-gradient(circle,#15100C 0 6px,#221A13 6px 9px);box-shadow:0 50px 120px rgba(0,0,0,.6)">
        <div style="position:absolute;left:250px;top:250px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,#2B2219 0 14px,#FF9A3C 15px,#E07F25 100%)"></div>
        <div style="position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 30deg,rgba(255,240,215,.0),rgba(255,240,215,.12),rgba(255,240,215,0) 25%,rgba(255,240,215,.1) 55%,rgba(255,240,215,0) 70%)"></div></div>
      <div style="position:absolute;left:140px;top:1200px;font:400 120px/1 var(--serif);color:var(--ivory)">${P.track.replace(/(\S+)$/, "<i>$1</i>")}</div>
      <div style="position:absolute;left:144px;top:1340px;font:500 40px var(--mono);letter-spacing:.2em;color:var(--muted)">SIDE A · TRACK 03</div>
      <div style="position:absolute;left:144px;top:1460px;width:792px;height:10px;border-radius:5px;background:rgba(246,238,223,.18)"><div style="width:38%;height:100%;border-radius:5px;background:var(--ivory)"></div></div>`, "#1A130D");
    const main = card(`<div class="fr" style="position:absolute;left:0;top:0;width:1080px;height:1920px"></div>`, "#120D09");
    const lamp = '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#2A1607" stroke-width="2.2" stroke-linecap="round"><path d="M4 13 C4 7 8 4 13 4 C18 4 22 7 22 13 Z" fill="#2A1607" fill-opacity=".15"/><path d="M13 13 V21 M8 22 H18"/></svg>';
    const ln = label(P.app, ["background:linear-gradient(180deg,#FFAA55,#EE8629)", lamp]);
    const lt = label("Notes", ["background:#F3E8D2", '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2B2219" stroke-width="2" stroke-linecap="round"><path d="M6 7 H18 M6 12 H18 M6 17 H13"/></svg>']);
    const lv = label("Vinyl", ["background:#2B2219;border:1px solid rgba(246,238,223,.2)", '<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#E4D5BC" stroke-width="2"><circle cx="13" cy="13" r="9"/><circle cx="13" cy="13" r="2.5"/></svg>']);
    return { root, bgi, notes, vinyl, main, fr: main.querySelector(".fr"), ln, lt, lv };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const S0 = 0.58;
    const shrink = spring(lt, 0.8, 13), grow = ioCubic(clamp((lt - 0.88) / 0.3));
    const u = clamp(shrink) * (1 - grow) + (shrink > 1 ? (shrink - 1) * (1 - grow) : 0);   // 0 = full, 1 = card
    const sc = 1 - (1 - S0) * u;
    const on = lt < 1.2 && lt >= 0;
    vis(s.root, on);
    if (!on) return;
    L.hud("full");
    L.frameEl(s.fr); L.frameEl(s.bgi);
    s.bgi.parentNode.style.opacity = clamp(u * 1.4).toFixed(3);
    // row offset: swipe toward Notes, spring back
    const sw = lt < 0.3 ? 0 : lt < 0.56 ? oCubic(clamp((lt - 0.3) / 0.24)) : 1 - spring(lt - 0.56, 0.62, 15);
    const CW = 1080 * sc, GAP = 1080 * S0 * 1.05;
    const cy = 960 + 56 * u, cx0 = 540 + sw * 420 * u;
    const tp = lt - 0.82, press = tp > 0 && tp < 0.12 ? Math.sin(Math.PI * tp / 0.12) : 0;
    const place = (c, i, lab, depth) => {
      const x = cx0 + i * GAP * (0.6 + 0.4 * u) - (i ? 0 : 0), k2 = i === 0 ? 1 - 0.035 * press : 0.94;
      const s2 = sc * k2, w2 = 1080 * s2, h2 = 1920 * s2;
      const left = x - w2 / 2, top = cy - h2 / 2;
      c.style.transform = `translate(${left.toFixed(1)}px,${top.toFixed(1)}px) scale(${s2.toFixed(5)})`;
      c.style.borderRadius = `${(64 * u / s2).toFixed(1)}px`;
      c.style.opacity = i === 0 ? 1 : clamp(u * 1.6).toFixed(3);
      c.style.filter = i === 0 ? "none" : `brightness(${(0.72 + 0.28 * (i === -1 ? sw : 0)).toFixed(3)})`;
      lab.style.transform = `translate(${(left + 6).toFixed(1)}px,${(top - 70).toFixed(1)}px)`;
      lab.style.opacity = (clamp((u - 0.6) / 0.4) * (i === 0 ? 1 : 0.85)).toFixed(3);
    };
    place(s.notes, -1, s.lt); place(s.vinyl, 1, s.lv); place(s.main, 0, s.ln);
  },
});
