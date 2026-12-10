// Software Update: a smoked-glass system update sheet: 'Installing Confidence 2.0', release notes, a progress bar
// that fills with a counting percentage, then 'Restart now' is tapped and the whole frame blinks shut like an eyelid
// and opens again on the updated shot, with a quiet 'Updated' pill.
FX.def("ls_software-update", {
  name: "Software Update", cat: "ui",
  desc: "A smoked-glass system update sheet installs 'Confidence 2.0': the progress bar fills while the percentage counts and release notes tick in, 'Restart now' is tapped, and the whole frame blinks shut and opens again on the upgraded him.",
  use: "Glow-ups, mindset shifts, new versions of a habit or product, 'upgrade yourself' moments, or a playful before/after.",
  needs: [],
  params: { app: "Confidence", ver: "2.0", notes: ["Fewer second thoughts", "Posture, improved", "Fixed: imposter syndrome"], size: "1.2 GB" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-pop", 0.0, -18, 0], ["pv-typing", 0.12, -25, 0], ["pv-tick", 0.3, -24, 0], ["pv-tick2", 0.42, -24, 0], ["pv-chime", 0.62, -19, 0], ["pv-click", 0.72, -14, 0], ["pv-whoosh", 0.76, -19, 0], ["pv-glow", 0.92, -18, 0]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs glass", L.OV);
    card.style.cssText = "left:110px;top:1096px;width:860px;height:396px;padding:0;overflow:hidden;background:linear-gradient(160deg,rgba(43,34,25,.8),rgba(22,16,11,.88));";
    card.style.left = "110px"; card.style.width = "840px";
    card.innerHTML = `
      <div style="position:absolute;left:36px;top:34px;width:112px;height:112px;border-radius:28px;background:radial-gradient(90% 90% at 30% 20%,#8FA073,#6F8160 45%,#46553A);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 12px 28px rgba(10,5,2,.45)">
        <svg width="112" height="112" viewBox="0 0 112 112"><path d="M34 62C34 46 44 36 56 36S78 46 78 62Z" fill="#FFF4E2"/><path d="M52 62H60L62 78H50Z" fill="#FFF4E2"/><path d="M44 78H68V82H44Z" fill="#FFF4E2"/></svg></div>
      <div style="position:absolute;left:174px;top:40px;font:500 18px var(--mono);letter-spacing:.24em;color:rgba(246,238,223,.6)">SYSTEM UPDATE</div>
      <div style="position:absolute;left:172px;top:70px;font:400 66px/1 var(--serif);color:#F6EEDF;letter-spacing:-.015em;white-space:nowrap">${P.app} <i>${P.ver}</i></div>
      <div class="st" style="position:absolute;left:174px;top:146px;font:500 18px var(--mono);letter-spacing:.14em;color:rgba(246,238,223,.62);white-space:nowrap"></div>
      <div class="nt" style="position:absolute;left:36px;top:192px;right:36px">${P.notes.map(n => `<div class="n" style="display:flex;align-items:center;gap:14px;padding:7px 0;font:400 28px/1.1 var(--serif);color:rgba(246,238,223,.86)">
        <svg width="18" height="18" viewBox="0 0 18 18"><path d="M3 9.5L7.2 13.5L15 4.5" fill="none" stroke="#B4C29C" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>${n}</div>`).join("")}</div>
      <div style="position:absolute;left:36px;right:36px;top:350px;height:8px;border-radius:4px;background:rgba(246,238,223,.12);overflow:hidden">
        <b class="bar" style="position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:4px;background:linear-gradient(90deg,#B4C29C,#F6EEDF);transform-origin:0 50%"></b>
        <b class="sh" style="position:absolute;top:0;bottom:0;width:120px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent)"></b></div>
      <div class="pc" style="position:absolute;right:36px;top:310px;font:700 22px var(--mono);letter-spacing:.08em;color:#F6EEDF"></div>
      <div class="btn" style="position:absolute;left:36px;right:36px;top:370px;height:0;"></div>
      <div class="rs" style="position:absolute;right:36px;top:280px;padding:14px 30px;border-radius:999px;background:#FF9A3C;color:#1D1611;font:700 20px var(--mono);letter-spacing:.16em;box-shadow:0 10px 24px rgba(255,154,60,.35);white-space:nowrap">RESTART NOW</div>`;
    const tap = el("div", "abs", L.OV);
    tap.style.cssText = "left:0;top:0;width:110px;height:110px;margin:-55px 0 0 -55px;border-radius:50%;border:2px solid rgba(255,248,236,.8);background:radial-gradient(circle,rgba(255,248,236,.4),rgba(255,248,236,0) 70%);";
    const lidT = el("div", "abs", L.TOP), lidB = el("div", "abs", L.TOP);
    [lidT, lidB].forEach((l, i) => { l.style.cssText = `left:-20px;width:1120px;height:1000px;background:#0C0806;${i ? "top:960px;border-radius:50% 50% 0 0/60px 60px 0 0;" : "top:-40px;border-radius:0 0 50% 50%/0 0 60px 60px;"}`; });
    const pill = el("div", "abs", L.OV);
    pill.style.cssText = "left:540px;top:1410px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:18px 30px;border-radius:999px;background:rgba(30,22,15,.55);border:1px solid rgba(246,238,223,.2);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);font:600 25px var(--sans);color:#F6EEDF;white-space:nowrap;";
    pill.innerHTML = `<svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="9" fill="#B4C29C"/><path d="M5.5 10.5L8.6 13.4L14.5 7" fill="none" stroke="#1D1611" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>Updated to ${P.app} ${P.ver}`;
    const q = (c) => card.querySelector(c);
    return { card, st: q(".st"), ns: [...card.querySelectorAll(".n")], bar: q(".bar"), sh: q(".sh"), pc: q(".pc"), rs: q(".rs"), tap, lidT, lidB, pill };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    const BL0 = 0.76, BL1 = 0.98;                 // blink window
    const cin = spring(lt, 0.78, 14);
    const gone = lt >= 0.86;                       // card disappears while the eyes are shut
    vis(s.card, !gone);
    s.card.style.transform = `translateY(${((1 - cin) * 80).toFixed(1)}px) scale(${(0.96 + 0.04 * cin).toFixed(4)})`;
    s.card.style.opacity = clamp(lt / 0.08).toFixed(3);
    // progress
    const pp = ioSine(clamp((lt - 0.14) / 0.46));
    s.bar.style.transform = `scaleX(${pp.toFixed(4)})`;
    s.sh.style.left = `${(-120 + ((lt * 900) % 900)).toFixed(1)}px`; s.sh.style.opacity = pp < 1 ? "0.8" : "0";
    const done = pp >= 1;
    txt(s.pc, done ? "" : `${Math.floor(pp * 100)}%`);
    const mb = (pp * parseFloat(P.size) * 1024).toFixed(0);
    txt(s.st, done ? "READY · RESTART TO FINISH" : `INSTALLING · ${mb} MB OF ${P.size}`);
    s.st.style.color = done ? "#F6EEDF" : "rgba(246,238,223,.62)";
    s.ns.forEach((n, i) => { const a = oCubic(clamp((lt - 0.18 - i * 0.12) / 0.16)); n.style.opacity = a.toFixed(3); n.style.transform = `translateX(${((1 - a) * 14).toFixed(1)}px)`; });
    // restart button pops in, gets pressed
    const ra = lt < 0.6 ? 0 : spring(lt - 0.6, 0.55, 20);
    const press = clamp((lt - 0.7) / 0.03) * (1 - clamp((lt - 0.74) / 0.06));
    s.rs.style.opacity = clamp((lt - 0.6) / 0.04).toFixed(3);
    s.rs.style.transform = `scale(${(ra * (1 - 0.08 * press)).toFixed(4)})`;
    const tp = clamp((lt - 0.68) / 0.22);
    s.tap.style.transform = `translate(812px,1404px) scale(${(0.6 + 0.6 * oCubic(tp)).toFixed(3)})`;
    s.tap.style.opacity = (tp > 0 && tp < 1 ? Math.sin(Math.PI * tp) * 0.9 : 0).toFixed(3);
    vis(s.tap, !gone);
    // eyelid blink: lids close fast, hold a beat, open with a soft settle
    const close = iCubic(clamp((lt - BL0) / 0.08)), open = oCubic(clamp((lt - (BL0 + 0.12)) / (BL1 - BL0 - 0.06)));
    const shut = close * (1 - open);
    vis(s.lidT, shut > 0.001); vis(s.lidB, shut > 0.001);
    s.lidT.style.transform = `translateY(${(-1000 + shut * 1000).toFixed(1)}px)`;
    s.lidB.style.transform = `translateY(${(1000 - shut * 1000).toFixed(1)}px)`;
    if (shut > 0.001) L.cam({ blur: shut * 6 });
    if (gone) { const ob = clamp((lt - 0.88) / 0.1); L.video({ filter: `brightness(${(1.25 - 0.25 * ob).toFixed(3)}) saturate(${(1.15 - 0.15 * ob).toFixed(3)})` }); }
    // 'Updated' pill after the blink, out by t1
    const pa = clamp((lt - 0.9) / 0.08) * (1 - clamp((lt - (d - 0.08)) / 0.08));
    vis(s.pill, pa > 0.001, "flex");
    s.pill.style.opacity = pa.toFixed(3);
    s.pill.style.transform = `translateX(-50%) translateY(${((1 - oCubic(clamp((lt - 0.9) / 0.14))) * 20).toFixed(1)}px)`;
  },
});
