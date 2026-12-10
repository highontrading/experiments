// Smart Home: a home-app scene panel slides up; 'Evening' is tapped and the real room responds: exposure dims, both
// lamps swell warmer and throw more light on the wall, the brightness slider glides down. Then it all resets.
FX.def("ls_smart-home", {
  name: "Smart Home", cat: "ui",
  desc: "A home-app scene panel slides up over the sofa; 'Evening' is tapped and the actual room responds: the exposure drops, the mushroom lamp and the table lamp swell warmer and wash the wall, the slider glides down, then everything resets.",
  use: "Routines, habits, 'set the mood', productivity and lifestyle tips, or any moment where one tap changes the whole vibe.",
  needs: ["cut"],
  params: { room: "Living Room", scene: "Evening" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, 0], ["pv-tick", 0.16, -23, -0.3], ["pv-click", 0.38, -14, 0.1], ["pv-pad", 0.42, -21, 0], ["pv-glow", 0.46, -19, -0.3], ["pv-reverse", 0.92, -22, 0]],
  setup(L) {
    const P = this.params;
    // room light: warm swell on both lamps (behind him)
    const glow = el("div", "abs", L.IB);
    glow.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;background:" +
      "radial-gradient(150px 95px at 180px 752px, rgba(255,170,80,.85) 0%, rgba(255,154,60,.35) 45%, rgba(255,140,50,0) 100%)," +
      "radial-gradient(520px 420px at 180px 760px, rgba(255,140,60,.22) 0%, rgba(255,130,50,0) 100%)," +
      "radial-gradient(120px 90px at 805px 672px, rgba(255,214,150,.75) 0%, rgba(255,200,130,.25) 50%, rgba(255,190,120,0) 100%)," +
      "radial-gradient(420px 380px at 805px 640px, rgba(255,190,110,.18) 0%, rgba(255,180,100,0) 100%);";
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:120px;top:1098px;width:840px;height:410px;border-radius:42px;padding:34px 36px;" +
      "background:linear-gradient(180deg,rgba(40,30,22,.74),rgba(20,15,10,.84));border:1px solid rgba(246,238,223,.16);" +
      "backdrop-filter:blur(28px) saturate(1.25);-webkit-backdrop-filter:blur(28px) saturate(1.25);" +
      "box-shadow:0 36px 90px rgba(20,10,3,.6),0 10px 26px rgba(20,10,3,.35),inset 0 1px 0 rgba(255,240,215,.1);";
    const S = "fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'";
    const icons = {
      Morning: `<svg width="40" height="40" viewBox="0 0 40 40" ${S}><circle cx="20" cy="24" r="7"/><path d="M20 9v4M8 24h3M29 24h3M11.5 15.5l2 2M28.5 15.5l-2 2M7 32h26"/></svg>`,
      Focus: `<svg width="40" height="40" viewBox="0 0 40 40" ${S}><circle cx="20" cy="20" r="12"/><circle cx="20" cy="20" r="4"/></svg>`,
      Evening: `<svg width="40" height="40" viewBox="0 0 40 40" ${S}><path d="M12 18c0-6 4-10 8-10s8 4 8 10z"/><path d="M20 18v12M14 31h12"/><path class="ray" d="M10 23l-3 2M30 23l3 2"/></svg>`,
      Off: `<svg width="40" height="40" viewBox="0 0 40 40" ${S}><path d="M20 8v11"/><path d="M13 12a11 11 0 1 0 14 0"/></svg>` };
    const tiles = ["Morning", "Focus", "Evening", "Off"].map(n => `<div class="tl" data-n="${n}" style="position:relative;flex:1;height:150px;border-radius:28px;background:rgba(246,238,223,.07);border:1px solid rgba(246,238,223,.12);padding:22px;color:#F6EEDF">
        <div class="ic" style="width:40px;height:40px">${icons[n]}</div>
        <div style="position:absolute;left:22px;bottom:20px;font:600 24px var(--sans)">${n}</div>
        <div class="bg" style="position:absolute;inset:-1px;border-radius:28px;background:#F6EEDF;opacity:0;z-index:-1"></div></div>`).join("");
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:flex-start">
        <div><div style="font:400 54px var(--serif);line-height:1;color:#F6EEDF;letter-spacing:-.01em">${P.room.split(" ")[0]} <i style="color:#E4D5BC">${P.room.split(" ")[1] || ""}</i></div>
          <div class="st" style="margin-top:10px;font:500 18px var(--mono);letter-spacing:.2em;color:rgba(246,238,223,.55)">2 LAMPS · 4000K · 80%</div></div>
        <div style="width:58px;height:58px;border-radius:50%;background:rgba(246,238,223,.08);border:1px solid rgba(246,238,223,.16);display:flex;align-items:center;justify-content:center;color:#F6EEDF">
          <svg width="28" height="28" viewBox="0 0 28 28" ${S}><path d="M5 13l9-7 9 7v10H5z"/><path d="M11 23v-6h6v6"/></svg></div></div>
      <div class="tls" style="margin-top:26px;display:flex;gap:16px;isolation:isolate">${tiles}</div>
      <div style="margin-top:28px;display:flex;align-items:center;gap:20px">
        <svg width="26" height="26" viewBox="0 0 26 26" ${S} style="color:rgba(246,238,223,.6)"><circle cx="13" cy="13" r="5"/><path d="M13 2v3M13 21v3M2 13h3M21 13h3"/></svg>
        <div style="position:relative;flex:1;height:8px;border-radius:4px;background:rgba(246,238,223,.14)">
          <div class="sf" style="position:absolute;left:0;top:0;bottom:0;border-radius:4px;background:linear-gradient(90deg,#E4D5BC,#F6EEDF);width:80%"></div>
          <div class="sk" style="position:absolute;top:-10px;left:80%;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#F6EEDF;box-shadow:0 4px 12px rgba(20,10,3,.5)"></div></div>
        <div class="pc" style="width:70px;text-align:right;font:500 20px var(--mono);color:#F6EEDF">80%</div></div>`;
    const tap = el("div", "abs", L.OV);
    tap.style.cssText = "left:0;top:0;width:58px;height:58px;margin:-29px;border-radius:50%;background:rgba(246,238,223,.82);box-shadow:0 0 0 12px rgba(246,238,223,.16),0 8px 20px rgba(20,10,3,.4);";
    const q = (c) => card.querySelector(c);
    return { glow, card, tap, tl: [...card.querySelectorAll(".tl")], sf: q(".sf"), sk: q(".sk"), pc: q(".pc"), st: q(".st") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    L.cut(true);
    const up = spring(lt, 0.74, 15), dn = iCubic(clamp((lt - (d - 0.2)) / 0.18));
    fx(s.card, clamp(lt / 0.08) * (1 - clamp((lt - (d - 0.08)) / 0.08)), dn * 4, `translateY(${((1 - up) * 480 + dn * 520).toFixed(1)}px)`);
    // tap 'Evening'
    const tp = clamp((lt - 0.22) / 0.34);
    vis(s.tap, tp > 0 && tp < 1);
    const tx = 120 + 36 + (768 - 48) / 4 * 2.5 + 32, ty = 1098 + 34 + 64 + 26 + 75 + (1 - up) * 480;
    if (tp > 0 && tp < 1) {
      const ti = oCubic(clamp(tp / 0.4)), to = clamp((tp - 0.55) / 0.4);
      fx(s.tap, ti * (1 - to), 0, `translate(${(tx + (1 - ti) * 70).toFixed(1)}px,${(ty + (1 - ti) * 100).toFixed(1)}px) scale(${(1.25 - 0.25 * ti).toFixed(3)})`);
    }
    const act = oCubic(clamp((lt - 0.38) / 0.14));
    const reset = ioCubic(clamp((lt - (d - 0.3)) / 0.22));
    const scene = act * (1 - reset);
    s.tl.forEach(t => {
      const isE = t.dataset.n === "Evening";
      const press = isE ? Math.sin(Math.PI * clamp((lt - 0.36) / 0.12)) : 0;
      t.style.transform = `scale(${(1 - 0.05 * press).toFixed(3)})`;
      if (isE) {
        t.querySelector(".bg").style.opacity = scene.toFixed(3);
        t.style.color = scene > 0.5 ? "#120D09" : "#F6EEDF";
        t.querySelector(".ic").style.color = scene > 0.5 ? "#FF9A3C" : "#F6EEDF";
      }
    });
    // the room responds
    const room = ioCubic(clamp((lt - 0.4) / 0.28)) * (1 - ioCubic(clamp((lt - (d - 0.28)) / 0.26)));
    L.video({ filter: `brightness(${(1 - 0.3 * room).toFixed(3)}) saturate(${(1 + 0.08 * room).toFixed(3)}) sepia(${(0.12 * room).toFixed(3)})` });
    const fl = 1 + 0.03 * Math.sin(lt * 37) * room;
    fx(s.glow, room * fl);
    const br = lerp(80, 35, room);
    s.sf.style.width = br.toFixed(1) + "%"; s.sk.style.left = br.toFixed(1) + "%";
    txt(s.pc, `${Math.round(br)}%`);
    txt(s.st, room > 0.5 ? "2 LAMPS · 2200K · EVENING" : "2 LAMPS · 4000K · 80%");
  },
});
