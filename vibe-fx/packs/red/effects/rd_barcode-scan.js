// Barcode Scan: an ivory atelier tag tilts up into frame, a champagne laser sweeps the barcode, the digits resolve as it
// reads, and the tag confirms with a drawn check and a soft settle.
FX.def("rd_barcode-scan", {
  name: "Barcode Scan", cat: "ui",
  desc: "An ivory atelier tag tilts up into the shot, a champagne laser sweeps its barcode, the digits resolve as it reads and the tag confirms with a drawn check.",
  use: "Product drops, outfit IDs, 'verified' and 'authentic' beats: any moment that labels him like a piece in a collection.",
  needs: [],
  params: { code: "4 006381 333931", item: "Oversized Tee" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-pop", 0.1, -20], ["pv-tick", 0.3, -24], ["pv-tick", 0.4, -24], ["pv-tick", 0.5, -24], ["beep", 0.64, -16], ["pv-chime", 0.68, -20], ["pv-pop2", 0.84, -20], ["pv-whoosh", 1.0, -22]],
  setup(L) {
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:150px;top:1160px;width:780px;height:360px;perspective:1400px;";
    const card = el("div", "abs paper", wrap);
    card.style.cssText += ";left:0;top:0;width:780px;height:360px;border-radius:14px;transform-origin:50% 100%;overflow:hidden;" +
      "box-shadow:0 40px 80px rgba(20,0,4,.55),0 10px 24px rgba(20,0,4,.35);background:linear-gradient(180deg,#F4EFE6,#EAE3D6);";
    // bars (deterministic EAN-ish)
    const r = rng(6606); let bars = "", x = 0;
    const guard = (xx) => `<rect x="${xx}" y="0" width="3" height="152" /><rect x="${xx + 6}" y="0" width="3" height="152" />`;
    bars += guard(0); x = 12;
    for (let i = 0; i < 42; i++) { const w = 2 + Math.floor(r() * 3) * 1.6, gap = 2 + Math.floor(r() * 3) * 1.6;
      if (i === 21) { bars += guard(x + 1); x += 12; }
      bars += `<rect x="${x.toFixed(1)}" y="0" width="${w.toFixed(1)}" height="136" />`; x += w + gap; }
    bars += guard(x + 1); const bw = x + 10;
    card.innerHTML = `
      <div style="position:absolute;left:36px;right:36px;top:26px;display:flex;justify-content:space-between;font:500 18px var(--mono);letter-spacing:.24em;color:rgba(11,7,8,.62);text-transform:uppercase">
        <span>Rouge Noir — Atelier</span><span>Nº 06 / 30</span></div>
      <div style="position:absolute;left:36px;right:36px;top:62px;height:1px;background:rgba(11,7,8,.18)"></div>
      <div class="bc" style="position:absolute;left:40px;top:94px;width:${bw}px;height:200px;">
        <svg width="${bw}" height="152" viewBox="0 0 ${bw} 152" style="position:absolute;left:0;top:0;fill:#0B0708">${bars}</svg>
        <div class="dg" style="position:absolute;left:0;top:156px;width:${bw}px;font:500 24px var(--mono);letter-spacing:.34em;color:#0B0708;white-space:nowrap"></div>
        <div class="glow" style="position:absolute;left:-20px;width:${bw + 40}px;height:70px;background:linear-gradient(180deg,rgba(201,164,106,0),rgba(201,164,106,.42));"></div>
        <div class="laser" style="position:absolute;left:-26px;width:${bw + 52}px;height:3px;border-radius:2px;background:linear-gradient(90deg,rgba(176,138,78,0),#B08A4E 8%,#C9A46A 50%,#B08A4E 92%,rgba(176,138,78,0));box-shadow:0 0 8px 1px rgba(201,164,106,.9),0 0 30px 6px rgba(230,207,159,.55)"></div>
        ${[0, 1, 2, 3].map(i => `<div class="br" style="position:absolute;width:26px;height:26px;border-color:#0B0708;border-style:solid;border-width:${i < 2 ? "2px" : "0"} ${i % 2 ? "2px" : "0"} ${i >= 2 ? "2px" : "0"} ${i % 2 ? "0" : "2px"};"></div>`).join("")}
      </div>
      <div style="position:absolute;left:${bw + 90}px;top:92px;width:${780 - bw - 126}px;">
        <div style="font:500 18px var(--mono);letter-spacing:.22em;color:rgba(11,7,8,.55);text-transform:uppercase">Look 06</div>
        <div style="font:400 50px/1.02 var(--serif);color:#0B0708;margin-top:12px;letter-spacing:-.01em">Oversized<br><i>Tee</i></div>
        <div style="font:500 18px var(--mono);letter-spacing:.22em;color:rgba(11,7,8,.55);text-transform:uppercase;margin-top:14px">Ivory · Size M</div>
      </div>
      <div class="st" style="position:absolute;right:30px;bottom:26px;display:flex;align-items:center;gap:12px;padding:10px 18px 10px 14px;border-radius:999px;background:#0B0708;color:#F2EDE3;font:500 18px var(--mono);letter-spacing:.2em;text-transform:uppercase;white-space:nowrap">
        <svg width="24" height="24" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="none" stroke="#E6CF9F" stroke-width="1.6" class="cr"/>
          <path d="M6.8 12.4 L10.4 15.8 L17.4 8.6" fill="none" stroke="#E6CF9F" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="ck" pathLength="1" stroke-dasharray="1" /></svg>
        <span class="sx">Scanning</span></div>`;
    const bc = card.querySelector(".bc");
    // the pin: a hairline from the tag up to the piece it identifies
    const pin = el("div", "abs", L.OV); pin.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    pin.innerHTML = `<div class="pl" style="position:absolute;left:619px;top:930px;width:2px;height:230px;background:var(--ink);transform-origin:50% 100%;"></div>
      <div class="pr" style="position:absolute;left:600px;top:911px;width:40px;height:40px;border-radius:50%;border:2px solid var(--ember);"></div>
      <div class="pd" style="position:absolute;left:610px;top:921px;width:20px;height:20px;border-radius:50%;background:var(--ember);border:3px solid var(--ink);box-shadow:0 4px 12px rgba(20,0,4,.5)"></div>`;
    return { pin, pl: pin.querySelector('.pl'), pr: pin.querySelector('.pr'), pd: pin.querySelector('.pd'), wrap, card, bw, dg: card.querySelector(".dg"), laser: card.querySelector(".laser"), glow: card.querySelector(".glow"),
      brs: [...card.querySelectorAll(".br")], st: card.querySelector(".st"), sx: card.querySelector(".sx"), ck: card.querySelector(".ck"), cr: card.querySelector(".cr"), bc };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const sp = spring(lt, 0.62, 13);
    const ex = k.out(0.2, iCubic);
    // entry: tilt up from below on a spring; exit: drop away with blur
    const ty = (1 - sp) * 260 + ex * 220, rx = (1 - sp) * 38 - ex * 18;
    const conf = clamp((lt - 0.64) / 0.3);
    const thunk = 1 + 0.025 * Math.sin(Math.PI * clamp((lt - 0.64) / 0.18)) * (1 - clamp((lt - 0.82) / 0.1));
    fx(s.card, clamp(lt / 0.1) * (1 - ex), ex * 8, `translateY(${ty.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) scale(${thunk.toFixed(4)})`);
    // laser: down, back up, then flash and vanish
    const sc = clamp((lt - 0.22) / 0.42);
    const y = 152 * (sc < 0.5 ? ioSine(sc * 2) : 1 - ioSine((sc - 0.5) * 2)) - 1.5;
    const lon = lt > 0.2 && lt < 0.72;
    const flash = clamp((lt - 0.62) / 0.1);
    vis(s.laser, lon); vis(s.glow, lon && sc < 1);
    if (lon) {
      s.laser.style.top = y.toFixed(1) + "px";
      s.laser.style.transform = `scaleY(${(1 + flash * 2.5).toFixed(3)})`;
      s.laser.style.opacity = (Math.min(1, (lt - 0.2) / 0.05) * (1 - flash)).toFixed(3);
      const down = sc < 0.5;
      s.glow.style.top = (down ? y - 70 : y).toFixed(1) + "px";
      s.glow.style.transform = down ? "none" : "scaleY(-1)";
      s.glow.style.opacity = (0.9 * (1 - flash)).toFixed(3);
    }
    // viewfinder brackets clamp in around the code
    const bp = spring(lt - 0.14, 0.6, 16), pad = 20 + (1 - bp) * 40 - 8 * oCubic(conf);
    const W2 = s.bw, H2 = 196;
    [[-pad, -pad], [W2 + pad - 26, -pad], [-pad, H2 + pad - 26], [W2 + pad - 26, H2 + pad - 26]].forEach(([bx, by], i) => {
      s.brs[i].style.left = bx.toFixed(1) + "px"; s.brs[i].style.top = by.toFixed(1) + "px";
      s.brs[i].style.opacity = clamp(bp * 1.5).toFixed(3);
      s.brs[i].style.borderColor = conf > 0 ? "#B08A4E" : "#0B0708";
    });
    // digits resolve as the laser reads
    const code = "4 006381 333931";
    const n = Math.floor(clamp((lt - 0.24) / 0.38) * code.length);
    const rr = rng(Math.floor(lt * 30) * 7 + 1);
    let d = "";
    for (let i = 0; i < code.length; i++) d += code[i] === " " ? " " : i < n ? code[i] : (lt > 0.22 ? String(Math.floor(rr() * 10)) : "·");
    txt(s.dg, d);
    s.dg.style.opacity = (n >= code.length ? 1 : 0.55 + 0.45 * (n / code.length)).toFixed(3);
    // status pill: scanning -> verified with a drawn check
    const ok = lt >= 0.64;
    txt(s.sx, ok ? "Verified" : "Scanning");
    s.ck.style.strokeDashoffset = (1 - oCubic(clamp((lt - 0.66) / 0.18))).toFixed(3);
    s.cr.style.opacity = ok ? "1" : (0.35 + 0.35 * Math.sin(lt * 30)).toFixed(3);
    s.st.style.transform = `scale(${(1 + 0.08 * Math.sin(Math.PI * clamp((lt - 0.64) / 0.16))).toFixed(4)})`;
    s.st.style.transformOrigin = "100% 50%";
    // pin rises from the tag to the tee once verified
    const pl = oCubic(clamp((lt - 0.7) / 0.16)), pdp = spring(lt - 0.84, 0.5, 18), rp = clamp((lt - 0.86) / 0.3);
    fx(s.pin, 1 - ex, 0, `translateY(${(ty * 0.0).toFixed(1)}px)`);
    s.pl.style.transform = `scaleY(${pl.toFixed(4)})`;
    s.pd.style.transform = `scale(${Math.max(0, pdp).toFixed(4)})`;
    s.pr.style.opacity = (rp > 0 ? 1 - rp : 0).toFixed(3);
    s.pr.style.transform = `scale(${(0.5 + oExpo(rp) * 1.3).toFixed(3)})`;
  },
});
