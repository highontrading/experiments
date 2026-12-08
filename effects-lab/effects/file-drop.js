// File Drop: a glass file is dragged in and dropped onto him; a marching drop-target locks on and an upload bar runs to done.
FX.def("file-drop", {
  name: "File Drop", cat: "ui",
  desc: "A cursor drags a glass video file across the frame and drops it onto them; a marching drop-target outline locks around their silhouette, the file sinks in with a ripple and an upload bar runs to done.",
  use: "Uploads, 'send it', submissions or 'drop your file' calls to action; any moment about sharing work.",
  needs: ["head"],
  params: { file: "reel_final.mov", size: "48.2 MB", hint: "DROP TO UPLOAD" },   // the file card shows the name's extension; size counts up during upload
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18], ["pv-tick", 0.26, -20], ["mouse-click", 0.34, -14], ["pv-pop", 0.38, -16], ["pv-typing", 0.46, -26], ["pv-chime", 0.9, -17]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const fname = String(P.file), size = String(P.size);
    const ext = fname.includes(".") ? fname.split(".").pop().toUpperCase() : "FILE";
    const sm = size.match(/^(.*?)(\d+(?:\.\d+)?)(.*)$/);   // "48.2 MB" -> count 0.0 .. 48.2
    const sz = sm ? { pre: sm[1], n: +sm[2], dec: (sm[2].split(".")[1] || "").length } : null;
    const NS = "http://www.w3.org/2000/svg";
    const tg = document.createElementNS(NS, "svg");
    tg.setAttribute("width", "1080"); tg.setAttribute("height", "1920"); tg.style.cssText = "position:absolute;left:0;top:0;overflow:visible";
    tg.innerHTML = `<rect class="fill" x="210" y="372" width="670" height="980" rx="40" fill="rgba(242,237,227,.0)"/>
      <rect class="dash" x="210" y="372" width="670" height="980" rx="40" fill="none" stroke="#F2EDE3" stroke-width="3" stroke-dasharray="22 14" stroke-linecap="round"/>
      <g class="corners" fill="none" stroke="#F2EDE3" stroke-width="5" stroke-linecap="round">
        <path d="M210 452 V412 A40 40 0 0 1 250 372 H290"/><path d="M800 372 H840 A40 40 0 0 1 880 412 V452"/>
        <path d="M880 1272 V1312 A40 40 0 0 1 840 1352 H800"/><path d="M290 1352 H250 A40 40 0 0 1 210 1312 V1272"/></g>`;
    L.OV.appendChild(tg);
    const hint = el("div", "abs", L.OV);
    hint.style.cssText = "left:0;width:1080px;top:1328px;text-align:center;";
    hint.innerHTML = `<span style="display:inline-block;padding:10px 22px;border-radius:999px;background:#F2EDE3;color:#0A0A0B;font:600 22px var(--mono);letter-spacing:.16em;box-shadow:var(--shadow-sm);white-space:nowrap">${esc(P.hint)}</span>`;
    // dragged file
    const file = el("div", "abs", L.OV);
    file.style.cssText = "left:-95px;top:-118px;width:190px;height:236px;";
    const clip = "polygon(0 22px, 22px 0, 136px 0, 190px 54px, 190px 214px, 168px 236px, 22px 236px, 0 214px)";
    file.innerHTML = `
      <div style="position:absolute;inset:0;clip-path:${clip};background:rgba(0,0,0,.5);filter:blur(18px);transform:translate(16px,30px)"></div>
      <div style="position:absolute;inset:0;clip-path:${clip};background:linear-gradient(160deg,rgba(60,60,64,.78),rgba(20,20,22,.86));backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)"></div>
      <svg width="190" height="236" style="position:absolute;left:0;top:0"><path d="M0.75 22 L22 .75 H136 L189.25 54 V214 L168 235.25 H22 L.75 214 Z" fill="none" stroke="rgba(242,237,227,.35)" stroke-width="1.5"/>
        <path d="M136 .75 V40 A14 14 0 0 0 150 54 H189.25" fill="rgba(242,237,227,.14)" stroke="rgba(242,237,227,.35)" stroke-width="1.5"/></svg>
      <div style="position:absolute;left:24px;top:92px;width:64px;height:64px;border-radius:16px;background:#F2EDE3;display:flex;align-items:center;justify-content:center">
        <svg width="28" height="28" viewBox="0 0 28 28"><path d="M9 6 L22 14 L9 22 Z" fill="#0A0A0B"/></svg></div>
      <div class="ext" style="position:absolute;left:24px;top:176px;font:700 22px var(--mono);letter-spacing:.12em;color:var(--ivory);white-space:nowrap">${esc(ext)}</div>
      <div class="fsz" style="position:absolute;left:24px;top:202px;font:500 20px var(--mono);letter-spacing:.04em;color:var(--muted);white-space:nowrap">${esc(size)}</div>`;
    const name = el("div", "abs", file);
    name.style.cssText = "left:-20px;width:230px;top:250px;text-align:center;font:500 20px var(--mono);letter-spacing:.06em;color:var(--ivory);white-space:nowrap;text-shadow:0 2px 10px rgba(0,0,0,.7)";
    name.textContent = fname; name.style.display = "none";
    const cur = el("div", "abs", L.OV);
    cur.innerHTML = `<svg width="48" height="56" viewBox="0 0 27 31" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,.55))">
      <path d="M2 2 L2 24 L8 18.5 L12.2 28 L16.2 26.3 L12.1 17 L20 17 Z" fill="#F2EDE3" stroke="#0A0A0B" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
    const ripple = el("div", "abs", L.OV);
    ripple.style.cssText = "width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;border:2px solid var(--ivory);";
    // upload pill
    const up = el("div", "abs glass", L.OV);
    up.style.cssText += ";left:120px;top:1420px;width:840px;height:118px;border-radius:30px;padding:0 30px;display:flex;align-items:center;gap:24px;";
    up.innerHTML = `
      <div class="ic" style="position:relative;flex:none;width:62px;height:62px;border-radius:50%;border:2px solid var(--hair);display:flex;align-items:center;justify-content:center">
        <svg class="arr" width="26" height="30" viewBox="0 0 26 30"><path d="M13 27 V4 M3 13 L13 3 L23 13" fill="none" stroke="#F2EDE3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <svg class="chk" width="62" height="62" viewBox="0 0 62 62" style="position:absolute;left:-2px;top:-2px"><circle cx="31" cy="31" r="30" fill="#F2EDE3"/><path class="cp" d="M19 32 L27 40 L43 23" fill="none" stroke="#0A0A0B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="40" stroke-dashoffset="40"/></svg></div>
      <div style="flex:1;min-width:0">
        <div style="display:flex;justify-content:space-between;align-items:baseline">
          <div class="st" style="font:600 30px var(--sans);color:var(--ivory)">Uploading</div>
          <div class="pc" style="font:500 26px var(--mono);letter-spacing:.06em;color:var(--ivory)">0%</div></div>
        <div style="position:relative;margin-top:14px;height:6px;border-radius:3px;background:rgba(242,237,227,.14);overflow:hidden">
          <div class="bar" style="position:absolute;left:0;top:0;bottom:0;width:100%;background:var(--ember);border-radius:3px;transform-origin:0 50%"></div></div>
        <div class="sub" style="margin-top:12px;font:500 20px var(--mono);letter-spacing:.08em;color:var(--muted);white-space:nowrap"></div>
      </div>`;
    // longer texts shrink to fit (factor exactly 1 when no wider than the default); measured in frame() as fonts load after setup()
    const cx2 = document.createElement("canvas").getContext("2d");
    const tw = (font, t, ls) => { cx2.font = font; return cx2.measureText(t).width + [...t].length * ls; };
    const fit = (e, base, w, wDef, maxW) => { const lim = Math.max(maxW, wDef); e.style.fontSize = w <= lim ? base + "px" : (base * lim / w).toFixed(2) + "px"; };
    const hintE = hint.querySelector("span"), extE = file.querySelector(".ext"), fszE = file.querySelector(".fsz"), subE = up.querySelector(".sub");
    const subDone = `${fname} · ${size} · just now`;
    const fitAll = () => {
      fit(hintE, 22, tw("600 22px Mono", String(P.hint), 3.52), tw("600 22px Mono", "DROP TO UPLOAD", 3.52), 880);
      fit(extE, 22, tw("700 22px Mono", ext, 2.64), tw("700 22px Mono", "MOV", 2.64), 140);
      fit(fszE, 20, tw("500 20px Mono", size, 0.8), tw("500 20px Mono", "48.2 MB", 0.8), 150);
      const wSub = Math.max(tw("500 20px Mono", subDone, 1.6), tw("500 20px Mono", `${fname} · ${size} / ${size}`, 1.6));
      fit(subE, 20, wSub, tw("500 20px Mono", "reel_final.mov · 48.2 MB · just now", 1.6), 690);
    };
    return { fitAll, fname, size, sz, subDone, tg, dash: tg.querySelector(".dash"), fill: tg.querySelector(".fill"), corners: tg.querySelector(".corners"), hint, file, cur, ripple, up,
      arr: up.querySelector(".arr"), chk: up.querySelector(".chk"), cp: up.querySelector(".cp"), st: up.querySelector(".st"), pc: up.querySelector(".pc"),
      bar: up.querySelector(".bar"), sub: up.querySelector(".sub") };
  },
  frame(k, L, s) {
    s.fitAll();
    const lt = k.lt;
    const ex = k.out(0.2, iCubic);
    // drop target: draws on, marches, brightens while the file hovers, then confirms
    const ta = Math.min(oCubic(clamp(lt / 0.16)), 1 - ex);
    const hov = clamp((lt - 0.2) / 0.1), drop = clamp((lt - 0.34) / 0.3);
    s.tg.style.opacity = ta.toFixed(3);
    const tsc = 1.04 - 0.04 * oExpo(clamp(lt / 0.3)) - 0.012 * Math.sin(clamp((lt - 0.34) / 0.18) * Math.PI);
    s.tg.style.transformOrigin = "545px 862px"; s.tg.style.transform = `scale(${tsc.toFixed(4)})`;
    s.dash.setAttribute("stroke-dashoffset", (-lt * 90).toFixed(1));
    s.dash.setAttribute("stroke-opacity", (0.55 + 0.45 * hov * (1 - drop)).toFixed(3));
    s.fill.setAttribute("fill", `rgba(242,237,227,${(0.07 * hov * (1 - drop * 0.7)).toFixed(3)})`);
    s.corners.setAttribute("stroke-opacity", (0.9 * ta).toFixed(3));
    const ha = Math.min(oCubic(clamp((lt - 0.06) / 0.2)), 1 - clamp((lt - 0.34) / 0.12));
    fx(s.hint, ha, 0, `translateY(${((1 - ha) * 14).toFixed(1)}px)`);
    // file flight (arc from top right), release at 0.34, sinks in
    const fp = ioCubic(clamp(lt / 0.32));
    const fx0 = 1000, fy0 = 470, fx1 = 545, fy1 = 860;
    let x = lerp(fx0, fx1, fp) + Math.sin(fp * Math.PI) * 60, y = lerp(fy0, fy1, fp) - Math.sin(fp * Math.PI) * 40;
    const sink = oCubic(clamp((lt - 0.34) / 0.2));
    const rot = lerp(14, -4, fp) * (1 - sink) + Math.sin(clamp((lt - 0.28) / 0.1) * Math.PI) * -3;
    const sc = (1 + 0.06 * Math.sin(fp * Math.PI)) * lerp(1, 0.2, sink);
    vis(s.file, lt < 0.56);
    fx(s.file, Math.min(clamp(lt / 0.06), 1 - sink), sink * 10, `translate(${x.toFixed(1)}px,${(y + sink * 30).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`);
    // cursor holds the file's top edge, lets go and slides off
    const off = oCubic(clamp((lt - 0.36) / 0.3));
    const press = lt < 0.34 ? 1 : 1 - clamp((lt - 0.34) / 0.05);
    fx(s.cur, Math.min(clamp(lt / 0.06), 1 - clamp((lt - 0.5) / 0.16)), 0,
      `translate(${(x + 40 + off * 120).toFixed(1)}px,${(y - 80 + off * 90).toFixed(1)}px) scale(${(1 - 0.08 * press).toFixed(3)})`);
    // ripple on drop
    const rp = clamp((lt - 0.36) / 0.4);
    vis(s.ripple, rp > 0 && rp < 1);
    s.ripple.style.transform = `translate(${fx1}px,${fy1}px) scale(${(0.2 + 2.6 * oExpo(rp)).toFixed(3)})`; s.ripple.style.opacity = ((1 - rp) * 0.8).toFixed(3);
    // upload pill
    const ua = spring(lt - 0.38, 0.7, 16);
    fx(s.up, Math.min(clamp((lt - 0.38) / 0.08), 1 - ex), (1 - clamp(ua * 1.4)) * 6 + ex * 6,
      `translateY(${((1 - ua) * 90 + ex * 50).toFixed(1)}px) scale(${(0.95 + 0.05 * ua).toFixed(4)})`);
    const pr = ioCubic(clamp((lt - 0.42) / 0.44));
    const done = lt >= 0.87;
    s.bar.style.transform = `scaleX(${pr.toFixed(4)})`;
    txt(s.pc, done ? "100%" : `${Math.floor(pr * 100)}%`);
    txt(s.st, done ? "Uploaded" : "Uploading");
    txt(s.sub, done ? s.subDone : (s.sz ? `${s.fname} · ${s.sz.pre + (pr * s.sz.n).toFixed(s.sz.dec)} / ${s.size}` : `${s.fname} · ${s.size}`));
    const cpp = oCubic(clamp((lt - 0.87) / 0.14));
    vis(s.chk, done); vis(s.arr, !done);
    s.arr.style.transform = `translateY(${(Math.sin(lt * 14) * 2).toFixed(1)}px)`;
    s.cp.setAttribute("stroke-dashoffset", (40 * (1 - cpp)).toFixed(1));
    s.chk.style.transform = `scale(${(0.6 + 0.4 * oBack(clamp((lt - 0.87) / 0.12), 2)).toFixed(3)})`;
  },
});
