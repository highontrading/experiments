// Drop Request: a nearby-share request pops up with his live avatar pulsing radar rings; Accept is tapped, the file
// transfers on an amber ring and lands in the card with a satisfying pulse, then the sheet tucks away.
FX.def("ls_drop-request", {
  name: "Drop Request", cat: "ui",
  desc: "A smoked-glass nearby-share request pops up with his live avatar sending soft radar rings; Accept is tapped, an amber progress ring fills and the file lands in the card with a satisfying pulse.",
  use: "Sending a freebie, sharing a template or file, 'I'll send it to you', lead magnets and any hand-off moment.",
  needs: [],
  params: { name: "Noah Vale", file: "Lounge_Cut.mov", meta: "1 VIDEO · 24.6 MB" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -15, 0], ["pv-glow", 0.06, -24, 0], ["pv-click", 0.42, -14, 0.2], ["pv-riser", 0.46, -24, 0], ["pv-send", 0.72, -18, 0], ["pv-chime", 0.78, -19, 0],
    ["pv-swipe", 0.98, -21, 0]],
  setup(L) {
    const P = this.params;
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:140px;top:1120px;width:800px;height:380px;border-radius:40px;transform-origin:400px 190px;" +
      "background:linear-gradient(180deg,rgba(40,30,22,.74),rgba(22,16,11,.82));border:1px solid rgba(246,238,223,.16);" +
      "backdrop-filter:blur(28px) saturate(1.25);-webkit-backdrop-filter:blur(28px) saturate(1.25);" +
      "box-shadow:0 36px 90px rgba(20,10,3,.6),0 10px 26px rgba(20,10,3,.35),inset 0 1px 0 rgba(255,240,215,.1);";
    card.innerHTML = `
      <div class="rings" style="position:absolute;left:92px;top:92px;width:0;height:0"></div>
      <div class="av" style="position:absolute;left:36px;top:36px;width:112px;height:112px;border-radius:50%;overflow:hidden;background-repeat:no-repeat;
        box-shadow:0 0 0 3px rgba(246,238,223,.85),0 10px 26px rgba(20,10,3,.5)"></div>
      <svg class="pr" width="140" height="140" viewBox="0 0 140 140" style="position:absolute;left:22px;top:22px;transform:rotate(-90deg)">
        <circle cx="70" cy="70" r="64" fill="none" stroke="rgba(246,238,223,.12)" stroke-width="5"/>
        <circle class="pc" cx="70" cy="70" r="64" fill="none" stroke="#FF9A3C" stroke-width="5" stroke-linecap="round" stroke-dasharray="402.1" stroke-dashoffset="402.1"/></svg>
      <div style="position:absolute;left:180px;top:44px;font:400 54px var(--serif);line-height:1;color:#F6EEDF;letter-spacing:-.01em">${P.name.split(" ")[0]} <i style="color:#E4D5BC">${P.name.split(" ")[1] || ""}</i></div>
      <div class="sub" style="position:absolute;left:182px;top:112px;font:500 19px var(--mono);letter-spacing:.2em;color:rgba(246,238,223,.6)">WANTS TO SHARE · NEARBY</div>
      <div style="position:absolute;left:36px;right:36px;top:176px;height:1px;background:rgba(246,238,223,.12)"></div>
      <div class="chip" style="position:absolute;left:36px;top:196px;display:flex;align-items:center;gap:22px">
        <div class="th" style="position:relative;width:64px;height:84px;border-radius:12px;overflow:hidden;background-size:cover;background-position:50% 40%;box-shadow:0 0 0 1px rgba(246,238,223,.25),0 8px 18px rgba(20,10,3,.4)">
          <div class="pl" style="position:absolute;inset:0;border-radius:12px;box-shadow:0 0 0 3px #FF9A3C;opacity:0"></div></div>
        <div><div style="font:600 27px var(--sans);color:#F6EEDF">${P.file}</div>
          <div class="mt" style="margin-top:8px;font:500 17px var(--mono);letter-spacing:.18em;color:rgba(246,238,223,.55)">${P.meta}</div></div>
      </div>
      <div class="ok" style="position:absolute;right:40px;top:212px;width:52px;height:52px;border-radius:50%;background:#F6EEDF;display:flex;align-items:center;justify-content:center;opacity:0">
        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#120D09" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path class="tk" d="M6 13.5l4.5 4.5L20 8.5" stroke-dasharray="22" stroke-dashoffset="22"/></svg></div>
      <div class="btns" style="position:absolute;left:36px;right:36px;bottom:30px;height:62px;display:flex;gap:18px">
        <div style="flex:1;border-radius:999px;border:1px solid rgba(246,238,223,.28);display:flex;align-items:center;justify-content:center;font:600 24px var(--sans);color:rgba(246,238,223,.82)">Decline</div>
        <div class="acc" style="position:relative;flex:1;border-radius:999px;background:#F6EEDF;display:flex;align-items:center;justify-content:center;font:700 24px var(--sans);color:#120D09;overflow:hidden">Accept
          <div class="rip" style="position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;background:rgba(18,13,9,.18);opacity:0"></div></div>
      </div>
      <div class="bar" style="position:absolute;left:36px;right:36px;bottom:30px;height:62px;display:flex;align-items:center;gap:20px;opacity:0">
        <div style="font:500 18px var(--mono);letter-spacing:.2em;color:rgba(246,238,223,.62);width:170px" class="bl">RECEIVING</div>
        <div style="position:relative;flex:1;height:6px;border-radius:3px;background:rgba(246,238,223,.14)"><div class="bf" style="position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:#F6EEDF;width:0"></div></div>
        <div class="bp" style="font:500 20px var(--mono);letter-spacing:.1em;color:#F6EEDF;width:70px;text-align:right">0%</div>
      </div>`;
    const rings = card.querySelector(".rings");
    const R = [0, 1, 2].map(() => { const r = el("div", "abs", rings); r.style.cssText = "left:-56px;top:-56px;width:112px;height:112px;border-radius:50%;border:2px solid rgba(180,194,156,.7)"; return r; });
    const tap = el("div", "abs", L.OV);
    tap.style.cssText = "left:0;top:0;width:58px;height:58px;margin:-29px;border-radius:50%;background:rgba(246,238,223,.82);box-shadow:0 0 0 12px rgba(246,238,223,.16),0 8px 20px rgba(20,10,3,.4);";
    const q = (c) => card.querySelector(c);
    return { card, R, tap, av: q(".av"), th: q(".th"), pc: q(".pc"), pr: q(".pr"), btns: q(".btns"), acc: q(".acc"), rip: q(".rip"), bar: q(".bar"), bf: q(".bf"), bp: q(".bp"),
      bl: q(".bl"), ok: q(".ok"), tk: q(".tk"), pl: q(".pl"), sub: q(".sub"), mt: q(".mt") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pop = spring(lt, 0.58, 17), ex = ioCubic(clamp((lt - (d - 0.18)) / 0.16));
    fx(s.card, clamp(lt / 0.08) * (1 - ex), (1 - clamp(pop * 1.5)) * 8 + ex * 8,
      `translateY(${((1 - pop) * 50 + ex * 60).toFixed(1)}px) scale(${((0.86 + 0.14 * pop) * (1 - 0.06 * ex)).toFixed(4)})`);
    // live avatar + thumbnail from the footage
    const u = L.srcUrl(k.ft); L.need(u);
    const bu = `url("${u}")`;
    if (s.av.dataset.u !== bu) { s.av.style.backgroundImage = bu; s.th.style.backgroundImage = bu; s.av.dataset.u = bu; }
    const [hx, ht, , hc] = k.head, sc = 112 / ((hc - ht) * 1.45);
    s.av.style.backgroundSize = `${(1080 * sc).toFixed(1)}px ${(1920 * sc).toFixed(1)}px`;
    s.av.style.backgroundPosition = `${(56 - hx * sc).toFixed(1)}px ${(56 - (ht + hc) / 2 * sc - 6).toFixed(1)}px`;
    s.th.style.backgroundSize = "auto 150%"; s.th.style.backgroundPosition = "52% 34%";
    // radar rings while waiting
    s.R.forEach((r, i) => {
      const ph = ((lt * 1.6 + i / 3) % 1), a = (1 - ph) * 0.55 * (1 - clamp((lt - 0.42) / 0.12));
      fx(r, a, 0, `scale(${(1 + ph * 1.5).toFixed(3)})`);
    });
    // tap Accept
    const tp = clamp((lt - 0.3) / 0.3);
    vis(s.tap, tp > 0 && tp < 1);
    if (tp > 0 && tp < 1) {
      const x = 140 + 36 + 728 * 0.75 + 9, y = 1120 + 380 - 30 - 31 + (1 - pop) * 50;
      const ti = oCubic(clamp(tp / 0.35)), to = clamp((tp - 0.5) / 0.4);
      fx(s.tap, ti * (1 - to), 0, `translate(${(x + (1 - ti) * 60).toFixed(1)}px,${(y + (1 - ti) * 80).toFixed(1)}px) scale(${(1.25 - 0.25 * ti - 0.1 * Math.sin(Math.PI * clamp((tp - 0.3) / 0.3))).toFixed(3)})`);
    }
    const press = Math.sin(Math.PI * clamp((lt - 0.4) / 0.12));
    s.acc.style.transform = `scale(${(1 - 0.05 * press).toFixed(3)})`;
    const rp = clamp((lt - 0.42) / 0.25);
    s.rip.style.opacity = (rp > 0 ? 1 - rp : 0).toFixed(3); s.rip.style.transform = `scale(${(1 + rp * 9).toFixed(2)})`;
    // buttons -> progress row; amber ring around the avatar fills
    const sw = ioCubic(clamp((lt - 0.48) / 0.12));
    fx(s.btns, 1 - sw, 0, `translateY(${(sw * 12).toFixed(1)}px)`);
    fx(s.bar, sw, 0, `translateY(${((1 - sw) * -12).toFixed(1)}px)`);
    const pg = ioCubic(clamp((lt - 0.5) / 0.26));
    s.pc.setAttribute("stroke-dashoffset", (402.1 * (1 - pg)).toFixed(1));
    s.pr.style.opacity = (clamp((lt - 0.46) / 0.08) * (1 - clamp((lt - 0.86) / 0.12))).toFixed(3);
    s.bf.style.width = (pg * 100).toFixed(1) + "%";
    txt(s.bp, `${Math.round(pg * 100)}%`);
    txt(s.bl, pg >= 1 ? "SAVED" : "RECEIVING");
    txt(s.sub, lt < 0.48 ? "WANTS TO SHARE · NEARBY" : pg < 1 ? "SENDING TO YOU…" : "DELIVERED · JUST NOW");
    // landing pulse
    const land = clamp((lt - 0.76) / 0.3);
    const lp = spring(lt - 0.76, 0.42, 20);
    s.th.style.transform = lt > 0.76 ? `scale(${(1 + 0.16 * (1 - lp) * Math.sin(Math.PI * clamp(land * 1.4))).toFixed(3)})` : "none";
    s.pl.style.opacity = (land > 0 ? (1 - land) : 0).toFixed(3);
    s.pl.style.transform = `scale(${(1 + land * 0.5).toFixed(3)})`;
    const ok = spring(lt - 0.78, 0.5, 18);
    s.ok.style.opacity = clamp(ok * 2).toFixed(3); s.ok.style.transform = `scale(${(lt > 0.78 ? ok : 0).toFixed(3)})`;
    s.tk.setAttribute("stroke-dashoffset", (22 * (1 - oCubic(clamp((lt - 0.82) / 0.14)))).toFixed(1));
  },
});
