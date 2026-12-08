// Video Call: the shot shrinks into the active-speaker tile of a calm, light video-call layout (name tag, live mic,
// copper speaking ring), three soft slate tiles and a control bar settle around it, then it expands back to full frame.
FX.def("sc_video-call", {
  name: "Video Call", cat: "ui",
  desc: "The whole shot shrinks into the active-speaker tile of a calm, light video-call layout with a name tag, live mic meter and copper speaking ring, while three soft slate tiles and a control bar settle around it, then it expands back to full frame.",
  use: "Remote work, interviews, coaching calls or 'when the meeting could have been an email' moments.",
  needs: [],
  params: { name: "Leo Hart", role: "Host", others: [["MR", "Maya"], ["JO", "Jon"], ["IN", "Ines"]], title: "Weekly review" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -20, 0], ["pv-pop", 0.18, -21, -0.3], ["pv-pop2", 0.24, -21, 0], ["pv-pop3", 0.3, -21, 0.3], ["notification", 0.42, -24, 0], ["pv-reverse", 0.9, -19, 0]],
  setup(L) {
    const P = this.params;
    const w = el("div", "abs", L.OV);
    w.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(180deg,#DCE4E8,#CFD9DE 60%,#C9D4DA);";
    const mic = (on) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>${on ? "" : '<path d="M4 4l16 16"/>'}</svg>`;
    const tiles = P.others.map(([ini, nm], i) => `
      <div class="ot" style="position:absolute;left:${84 + i * 316}px;top:1216px;width:296px;height:250px;border-radius:26px;overflow:hidden;
        background:linear-gradient(160deg,${["#5B6C78", "#4A5966", "#66788A"][i]},${["#33414C", "#27323C", "#3C4B57"][i]});box-shadow:0 18px 40px rgba(38,56,70,.22)">
        <div style="position:absolute;left:50%;top:44%;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:#E3E9EC;color:#27323C;display:flex;align-items:center;justify-content:center;font:600 34px var(--sans);letter-spacing:.02em">${ini}</div>
        <div style="position:absolute;left:16px;bottom:14px;display:flex;align-items:center;gap:8px;padding:7px 14px 7px 10px;border-radius:999px;background:rgba(18,24,32,.5);color:#F5F7F6;font:600 20px var(--sans)">${mic(false)}${nm}</div>
      </div>`).join("");
    w.innerHTML = `${tiles}
      <div class="mt" style="position:absolute;overflow:hidden;box-shadow:0 30px 70px rgba(38,56,70,.3)">
        <div class="im person" style="position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:0 0"></div>
        <div class="rg" style="position:absolute;inset:0;border:4px solid var(--copper);border-radius:inherit"></div>
        <div class="nt" style="position:absolute;left:22px;bottom:22px;display:flex;align-items:center;gap:12px;padding:10px 18px 10px 12px;border-radius:999px;background:rgba(18,24,32,.62);color:#F5F7F6;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)">
          <span style="width:36px;height:36px;border-radius:50%;background:#F5F7F6;color:#121820;display:flex;align-items:center;justify-content:center">${mic(true)}</span>
          <span style="font:600 24px var(--sans)">${P.name}</span><span style="font:500 20px var(--mono);letter-spacing:.14em;color:rgba(245,247,246,.7)">${P.role.toUpperCase()}</span>
          <span class="lv" style="display:flex;align-items:flex-end;gap:3px;height:22px;margin-left:4px">${[0, 1, 2, 3].map(() => '<i style="width:4px;border-radius:2px;background:#F5F7F6;display:block"></i>').join("")}</span></div>
      </div>
      <div class="cb" style="position:absolute;left:50%;top:1494px;transform:translateX(-50%);display:flex;align-items:center;gap:14px;padding:12px;border-radius:999px;background:rgba(247,249,250,.72);border:1px solid rgba(255,255,255,.8);box-shadow:0 14px 34px rgba(38,56,70,.2)">
        ${[mic(true), '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3z"/></svg>',
          '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 14V8M9 11l3-3 3 3M8 21h8"/></svg>']
          .map(i => `<span style="width:64px;height:64px;border-radius:50%;background:#FFFFFF;color:#121820;display:flex;align-items:center;justify-content:center;box-shadow:inset 0 0 0 1px rgba(18,24,32,.1)">${i}</span>`).join("")}
        <span style="height:64px;padding:0 26px;border-radius:999px;background:#1B232C;color:#F5F7F6;display:flex;align-items:center;font:600 22px var(--sans)">Leave</span>
      </div>
      <div class="tl" style="position:absolute;left:60px;top:1166px;font:500 20px var(--mono);letter-spacing:.16em;color:rgba(18,24,32,.66);display:none"></div>`;
    const q = (c) => w.querySelector(c);
    return { w, mt: q(".mt"), im: q(".im"), rg: q(".rg"), nt: q(".nt"), lv: [...w.querySelectorAll(".lv i")], ot: [...w.querySelectorAll(".ot")], cb: q(".cb") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pin = ioQuint(clamp(lt / 0.36)), pout = ioQuint(clamp((lt - (d - 0.3)) / 0.28));
    const p = pin * (1 - pout);
    if (p <= 0.0005 && lt > 0.1) { s.w.style.display = "none"; return; }
    s.w.style.display = "block";
    // main tile rect: full frame -> (60, 380, 960 x 806)
    const R = [lerp(0, 60, p), lerp(0, 380, p), lerp(1080, 960, p), lerp(1920, 806, p)];
    Object.assign(s.mt.style, { left: R[0].toFixed(2) + "px", top: R[1].toFixed(2) + "px", width: R[2].toFixed(2) + "px", height: R[3].toFixed(2) + "px",
      borderRadius: (30 * p).toFixed(1) + "px" });
    // inside: the whole width of the shot shrinks into the tile (world point (540, 910) at its centre, scale 0.9)
    const sc = lerp(1, 0.9, p), tx = lerp(0, 480 - 540 * 0.9, p), ty = lerp(0, 403 - 910 * 0.9, p);
    s.im.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(4)})`;
    L.frameEl(s.im);
    s.mt.style.boxShadow = `0 30px 70px rgba(38,56,70,${(0.3 * p).toFixed(3)})`;
    // copper speaking ring + level meter
    const talk = clamp((lt - 0.36) / 0.1) * (1 - clamp((lt - (d - 0.32)) / 0.08));
    s.rg.style.opacity = (talk * (0.75 + 0.25 * Math.sin(lt * 18))).toFixed(3);
    fx(s.nt, talk, 0, `translateY(${((1 - talk) * 10).toFixed(1)}px)`);
    s.lv.forEach((b, i) => { const v = 0.35 + 0.65 * Math.abs(Math.sin(lt * (11 + i * 3.7) + i * 1.3)); b.style.height = (6 + 16 * v).toFixed(1) + "px"; });
    // other tiles + control bar
    s.ot.forEach((t, i) => { const a = spring(lt - 0.16 - i * 0.06, 0.75, 16), o = clamp((lt - (d - 0.34) + i * 0.02) / 0.14);
      fx(t, clamp(a * 1.4) * (1 - o), 0, `translateY(${((1 - a) * 60 + o * 30).toFixed(1)}px) scale(${(0.94 + 0.06 * a).toFixed(4)})`); });
    const cbA = spring(lt - 0.26, 0.8, 16), cbO = clamp((lt - (d - 0.34)) / 0.14);
    fx(s.cb, clamp(cbA * 1.4) * (1 - cbO), 0, `translateX(-50%) translateY(${((1 - cbA) * 50 + cbO * 30).toFixed(1)}px)`);
  },
});
