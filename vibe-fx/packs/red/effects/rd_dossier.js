// Dossier: an oxblood case file rises into frame and swings open on its spine. Inside, his photo is clipped to a typed
// sheet with a champagne paperclip, redaction bars sweep across the lines and a CLASSIFIED stamp lands.
FX.def("rd_dossier", {
  name: "Dossier", cat: "ui",
  desc: "An oxblood case file rises and swings open on its spine: his photo is clipped to a typed sheet, redaction bars sweep across the lines and a CLASSIFIED stamp lands.",
  use: "Reveals, 'who is he' intros, secrets and backstory beats: frames him as the subject of an investigation.",
  needs: ["head"],
  params: { file: "RN-06/11", alias: "Rouge" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["paper", 0.2, -15], ["pv-tick", 0.46, -24], ["pv-tick", 0.54, -24], ["pv-thump", 0.62, -12], ["pv-tick", 0.66, -24], ["paper", 1.0, -19]],
  setup(L) {
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:100px;top:1002px;width:880px;height:560px;perspective:2200px;transform-origin:50% 100%;";
    const leather = "background:linear-gradient(160deg,#4A0D16 0%,#360910 55%,#2A060B 100%);";
    // back panel (right half) with tab
    const back = el("div", "abs", wrap);
    back.style.cssText = `left:440px;top:0;width:440px;height:560px;border-radius:4px 14px 14px 4px;${leather}box-shadow:0 40px 90px rgba(14,0,4,.6),0 10px 26px rgba(14,0,4,.4);`;
    back.innerHTML = `<div style="position:absolute;right:28px;top:-34px;width:150px;height:44px;border-radius:12px 12px 0 0;${leather}"></div>`;
    // the sheet
    const sheet = el("div", "abs", back);
    sheet.style.cssText = "left:22px;top:20px;width:396px;height:520px;background:linear-gradient(180deg,#F4EFE6,#EBE4D7);border-radius:3px;box-shadow:0 2px 6px rgba(14,0,4,.35);color:#0B0708;overflow:hidden;";
    const row = (k1, v, i) => `<div style="position:absolute;left:26px;right:26px;top:${266 + i * 50}px;display:flex;gap:18px;align-items:baseline;border-bottom:1px solid rgba(11,7,8,.14);padding-bottom:10px">
      <span style="font:500 15px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:rgba(11,7,8,.55);width:132px;flex:none;white-space:nowrap">${k1}</span>
      <span style="font:400 27px var(--serif);position:relative;white-space:nowrap">${v}<b class="rb" style="position:absolute;left:-4px;right:-6px;top:5px;bottom:2px;background:#0B0708;transform-origin:0 50%;display:block"></b></span></div>`;
    sheet.innerHTML = `
      <div style="position:absolute;left:26px;right:26px;top:22px;display:flex;justify-content:space-between;font:500 15px var(--mono);letter-spacing:.22em;color:rgba(11,7,8,.6);text-transform:uppercase"><span>File Nº RN-06/11</span><span>Eyes only</span></div>
      <div style="position:absolute;left:26px;right:26px;top:48px;height:1px;background:rgba(11,7,8,.25)"></div>
      <div class="ph" style="position:absolute;left:26px;top:70px;width:150px;height:176px;background:#E8E1D3;padding:7px 7px 7px;box-shadow:0 3px 8px rgba(14,0,4,.3);transform:rotate(-2deg)">
        <div class="pi" style="width:136px;height:162px;background-repeat:no-repeat;filter:grayscale(1) sepia(.25) contrast(1.15) brightness(1.02)"></div></div>
      <svg class="clip" width="40" height="96" viewBox="0 0 40 96" style="position:absolute;left:84px;top:44px;filter:drop-shadow(0 2px 2px rgba(14,0,4,.45))">
        <path d="M12 70 V16 a8 8 0 0 1 16 0 V78 a12 12 0 0 1 -24 0 V24" fill="none" stroke="#E6CF9F" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M12 70 V16 a8 8 0 0 1 16 0" fill="none" stroke="rgba(255,250,235,.7)" stroke-width="1.2" stroke-linecap="round"/></svg>
      <div style="position:absolute;left:196px;top:74px;font:500 15px var(--mono);letter-spacing:.2em;color:rgba(11,7,8,.55);text-transform:uppercase">Subject</div>
      <div style="position:absolute;left:196px;top:100px;font:400 46px/1 var(--serif);letter-spacing:-.01em">The <i>Model</i></div>
      <div style="position:absolute;left:196px;top:166px;font:500 15px/1.8 var(--mono);letter-spacing:.2em;color:rgba(11,7,8,.7);text-transform:uppercase">Alias · “Rouge”<br>Height · 184 cm</div>
      ${row("Name", "Withheld by request", 0)}${row("Last seen", "Studio 6, 21:40", 1)}${row("Status", "Active", 2)}${row("Notes", "Wears ivory, never smiles", 3)}
      <div class="stamp" style="position:absolute;left:62px;top:318px;padding:10px 20px;border:5px double rgba(11,7,8,.88);border-radius:6px;font:400 46px/1 Condensed;letter-spacing:.12em;color:rgba(11,7,8,.88);transform-origin:50% 50%;white-space:nowrap;mix-blend-mode:multiply">CLASSIFIED</div>`;
    // the cover: hinged on its left edge (the spine)
    const cover = el("div", "abs", wrap);
    cover.style.cssText = "left:440px;top:0;width:440px;height:560px;transform-origin:0 50%;transform-style:preserve-3d;";
    const front = el("div", "abs", cover);
    front.style.cssText = `inset:0;border-radius:4px 14px 14px 4px;${leather}backface-visibility:hidden;box-shadow:inset 0 0 0 1px rgba(242,237,227,.08);`;
    front.innerHTML = `<div style="position:absolute;inset:22px;border:1px solid rgba(230,207,159,.55);border-radius:6px"></div>
      <div style="position:absolute;left:60px;right:60px;top:200px;background:#EFE8DB;padding:18px 20px;border-radius:3px;box-shadow:0 4px 10px rgba(14,0,4,.4);color:#0B0708">
        <div style="font:500 15px var(--mono);letter-spacing:.24em;color:rgba(11,7,8,.6);text-transform:uppercase">Confidential</div>
        <div style="font:400 40px/1.1 var(--serif);margin-top:8px">Case <i>Nº 06</i></div></div>
      <div style="position:absolute;left:60px;bottom:52px;font:500 15px var(--mono);letter-spacing:.26em;color:rgba(242,237,227,.6);text-transform:uppercase">Rouge Noir · Archive</div>`;
    const inner = el("div", "abs", cover);
    inner.style.cssText = "inset:0;border-radius:14px 4px 4px 14px;background:linear-gradient(200deg,#3E0B13,#2A060B);backface-visibility:hidden;transform:rotateY(180deg);";
    inner.innerHTML = `<div style="position:absolute;left:26px;right:26px;bottom:24px;height:200px;border-radius:4px;background:linear-gradient(180deg,#4A0E17,#3A0A12);box-shadow:0 -3px 10px rgba(14,0,4,.5)"></div>
      <div style="position:absolute;left:40px;top:40px;width:300px;height:250px;background:#E9E2D4;transform:rotate(-3deg);box-shadow:0 4px 12px rgba(14,0,4,.45);padding:22px;color:#0B0708">
        <div style="font:500 14px var(--mono);letter-spacing:.22em;color:rgba(11,7,8,.55);text-transform:uppercase">Exhibit B · Prints</div>
        <div style="display:flex;gap:14px;margin-top:20px">${[0, 1, 2].map(i => `<svg width="74" height="96" viewBox="0 0 74 96">${[0, 1, 2, 3, 4, 5, 6, 7].map(j => `<ellipse cx="37" cy="${50 + i * 2}" rx="${8 + j * 3.6}" ry="${11 + j * 4.6}" fill="none" stroke="rgba(11,7,8,.55)" stroke-width="1.3" stroke-dasharray="${9 + i * 3} ${2 + j % 3}"/>`).join("")}</svg>`).join("")}</div>
        <div style="font:500 14px var(--mono);letter-spacing:.2em;color:rgba(11,7,8,.55);margin-top:18px">L1 · L2 · L3 — MATCH</div></div>`;
    return { wrap, back, cover, sheet, pi: sheet.querySelector(".pi"), stamp: sheet.querySelector(".stamp"), rbs: [...sheet.querySelectorAll(".rb")] };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const sp = spring(lt, 0.66, 12);
    const ex = k.out(0.2, iCubic);
    const op = ioCubic(clamp((lt - 0.16) / 0.36));     // cover opening
    const ty = (1 - sp) * 620 + ex * 520, rz = (1 - sp) * 5 - ex * 6;
    const tx = -220 * (1 - op);
    fx(s.wrap, clamp(lt / 0.08) * (1 - ex), ex * 6, `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) rotate(${rz.toFixed(2)}deg)`);
    s.cover.style.transform = `rotateY(${(-179.5 * op).toFixed(2)}deg)`;
    // the photo: a live crop of his head
    L.frameEl(s.pi);
    const [hx, ht, hw, hc] = k.head;
    const z = 136 / (hw * 3.4);                      // fit ~3.4 head-widths into the print
    const bw = 1080 * z, bh = 1920 * z;
    s.pi.style.backgroundSize = `${bw.toFixed(1)}px ${bh.toFixed(1)}px`;
    s.pi.style.backgroundPosition = `${(68 - hx * z).toFixed(1)}px ${(80 - (ht + hc) / 2 * z - 8).toFixed(1)}px`;
    // redaction bars sweep across, one after another (only some lines)
    const which = [1, 0, 0, 1];
    s.rbs.forEach((b, i) => { const p = which[i] ? oCubic(clamp((lt - 0.42 - i * 0.07) / 0.16)) : 0;
      b.style.transform = `scaleX(${p.toFixed(4)})`; b.style.opacity = which[i] ? "1" : "0"; });
    // stamp slams
    const st = clamp((lt - 0.6) / 0.12);
    const ss = lt < 0.6 ? 0 : 1 + 0.9 * (1 - oExpo(st));
    s.stamp.style.opacity = lt < 0.6 ? "0" : clamp(st * 3).toFixed(3);
    s.stamp.style.transform = `rotate(-9deg) scale(${ss.toFixed(4)})`;
    // a tiny jolt of the folder when the stamp hits
    const jolt = Math.exp(-(lt - 0.66) * 22) * Math.sin((lt - 0.66) * 60) * (lt > 0.66 ? 1 : 0);
    s.back.style.transform = `translateY(${(jolt * 3).toFixed(2)}px)`;
  },
});
