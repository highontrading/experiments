// Phone Frame: the full shot pulls back into a titanium phone that swings in 3D and settles front-on,
// plays as a reel (one ember like), then the camera pushes back through the glass into full frame.
FX.def("phone-frame", {
  name: "Phone Frame", cat: "ui",
  desc: "The whole shot pulls back into a titanium phone that swings through 3D and settles front-on, plays as a reel with a live like, then pushes back through the glass to full frame.",
  use: "'Posted this', app demos, or any beat about content on a feed: it turns the footage into a phone screen and back.",
  needs: ["plate"],
  params: { handle: "@vibe.fx", likes: "24.8K", comments: "1,204", caption: "Shot on nothing but code." },   // likes ticks up by one step when liked
  pre: 0.0, post: 0.08,
  sfx: [["pv-whoosh", 0.0, -16, -0.2], ["pv-thump", 0.3, -17], ["heart-pop", 0.62, -18, 0.3], ["pv-whip", 0.88, -17]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const likes = String(P.likes), ini = (String(P.handle).match(/[A-Za-z0-9]/) || ["V"])[0].toUpperCase();
    // the like adds one step in the last shown digit: "24.8K" -> "24.9K", "1,204" -> "1,205"
    const m = likes.match(/^([\d,]*\.?\d+)(\D*)$/);
    let liked = likes;
    if (m) { const dec = (m[1].split(".")[1] || "").length, n = parseFloat(m[1].replace(/,/g, "")) + Math.pow(10, -dec);
      liked = n.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: m[1].includes(",") }) + m[2]; }
    const stage = el("div", "abs", L.OV);
    stage.style.cssText = "left:0;top:0;width:1080px;height:1920px;perspective:2600px;perspective-origin:540px 900px;";
    const shadow = el("div", "abs", stage);
    shadow.style.cssText = "left:240px;top:1560px;width:600px;height:90px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.75),transparent);filter:blur(18px);";
    const phone = el("div", "abs", stage);
    phone.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-style:preserve-3d;transform-origin:540px 960px;";
    // side thickness: stacked slabs behind the face
    const slabs = [1, 2, 3, 4, 5, 6, 7, 8].map(i => { const d = el("div", "abs", phone);
      d.style.cssText = `left:0;top:0;width:1080px;height:1920px;background:linear-gradient(90deg,#3a3a3f,#1b1b1e 30%,#141416 70%,#3a3a3f);`; d.dataset.z = -i * 5; return d; });
    const bezel = el("div", "abs", phone);
    bezel.style.cssText = "left:0;top:0;width:1080px;height:1920px;background:linear-gradient(135deg,#55555b 0%,#1d1d20 18%,#0c0c0d 50%,#1d1d20 82%,#5a5a60 100%);box-shadow:inset 0 0 0 3px rgba(242,237,227,.22);";
    const btns = [[-1, 420, 150], [-1, 620, 150], [1, 520, 230]].map(([side, y, h]) => { const b = el("div", "abs", phone);
      b.style.cssText = `top:${y}px;height:${h}px;width:14px;border-radius:6px;background:linear-gradient(90deg,#2b2b2f,#4a4a50,#202023);${side < 0 ? "left:-12px" : "right:-12px"}`; b.dataset.side = side; return b; });
    const screen = el("div", "abs", phone);
    screen.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#000;";
    const foot = el("div", "abs", screen); foot.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    const ui = el("div", "abs", screen);
    ui.style.cssText = "left:0;top:0;width:1080px;height:1920px;color:#F2EDE3;";
    const heart = `<svg class="hrt" width="84" height="76" viewBox="0 0 24 22"><path d="M12 21s-8.5-5.3-10.4-10.6C.5 7 2.6 3 6.4 3c2.3 0 3.8 1.3 5.6 3.4C13.8 4.3 15.3 3 17.6 3c3.8 0 5.9 4 4.8 7.4C20.5 15.7 12 21 12 21z" fill="none" stroke="#F2EDE3" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
    const bubble = `<svg width="80" height="80" viewBox="0 0 24 24"><path d="M20.5 12a8.5 8.5 0 1 1-3.1-6.6A8.4 8.4 0 0 1 20.5 12c0 1.6-.4 3-1.2 4.3l1.2 4.2-4.3-1.2" fill="none" stroke="#F2EDE3" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
    const send = `<svg width="80" height="80" viewBox="0 0 24 24"><path d="M21.5 3 10.2 13.8M21.5 3l-7 18-4.3-7.2L3 9.6z" fill="none" stroke="#F2EDE3" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
    ui.innerHTML = `
      <div style="position:absolute;left:0;right:0;top:0;height:420px;background:linear-gradient(180deg,rgba(0,0,0,.55),transparent)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:620px;background:linear-gradient(0deg,rgba(0,0,0,.7),transparent)"></div>
      <div style="position:absolute;left:96px;top:62px;font:600 52px var(--sans);letter-spacing:-.01em">9:41</div>
      <div style="position:absolute;left:390px;top:44px;width:300px;height:88px;border-radius:999px;background:#000"></div>
      <div style="position:absolute;right:92px;top:68px;display:flex;gap:16px;align-items:center">
        <div style="display:flex;gap:6px;align-items:flex-end">${[18, 26, 34, 42].map(h => `<i style="display:block;width:9px;height:${h}px;border-radius:3px;background:#F2EDE3"></i>`).join("")}</div>
        <div style="width:78px;height:38px;border-radius:12px;border:3px solid rgba(242,237,227,.55);padding:4px"><div style="width:72%;height:100%;border-radius:6px;background:#F2EDE3"></div></div></div>
      <div style="position:absolute;left:84px;top:196px;font:600 60px var(--sans);letter-spacing:-.01em">Reels</div>
      <div style="position:absolute;right:70px;top:1180px;display:flex;flex-direction:column;align-items:center;gap:22px;font:500 34px var(--mono);letter-spacing:.04em">
        <div class="hw" style="display:flex;flex-direction:column;align-items:center;gap:10px">${heart}<span class="lk">${esc(likes)}</span></div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:14px">${bubble}<span>${esc(P.comments)}</span></div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:10px;margin-top:14px">${send}<span>Share</span></div></div>
      <div style="position:absolute;left:84px;bottom:250px;display:flex;align-items:center;gap:26px">
        <div style="width:104px;height:104px;border-radius:50%;background:linear-gradient(135deg,#2c2c30,#151517);border:3px solid #F2EDE3;display:flex;align-items:center;justify-content:center;font:italic 400 58px var(--serif)">${esc(ini)}</div>
        <div class="hd" style="font:600 50px var(--sans)">${esc(P.handle)}</div>
        <div style="padding:14px 34px;border-radius:999px;border:2px solid rgba(242,237,227,.6);font:600 40px var(--sans)">Follow</div></div>
      <div class="cp" style="position:absolute;left:84px;bottom:160px;font:500 44px var(--sans);color:rgba(242,237,227,.82)">${esc(P.caption)} <span style="color:rgba(242,237,227,.5)">more</span></div>
      <div style="position:absolute;left:84px;right:84px;bottom:110px;height:6px;border-radius:3px;background:rgba(242,237,227,.25)"><div class="pr" style="width:30%;height:100%;border-radius:3px;background:#F2EDE3"></div></div>`;
    const glare = el("div", "abs", screen);
    glare.style.cssText = "left:-1080px;top:0;width:3240px;height:1920px;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.10) 47%,rgba(255,255,255,.02) 52%,transparent 60%);";
    const rim = el("div", "abs", phone);
    rim.style.cssText = "left:0;top:0;width:1080px;height:1920px;pointer-events:none;";
    return { stage, shadow, phone, slabs, bezel, btns, screen, foot, ui, glare, rim, hrt: ui.querySelector(".hrt path"), hw: ui.querySelector(".hw svg"), lk: ui.querySelector(".lk"), pr: ui.querySelector(".pr"),
      hd: ui.querySelector(".hd"), cp: ui.querySelector(".cp"), likes, liked, fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (!s.fit) {   // a long handle or caption shrinks to fit the screen (measured once fonts are loaded); defaults untouched
      s.fit = 1;
      const fit = (e, maxW, px) => { e.style.whiteSpace = "nowrap"; const w = e.offsetWidth; if (w > maxW) e.style.fontSize = `${(px * maxW / w).toFixed(1)}px`; };
      fit(s.hd, 440, 50); fit(s.cp, 900, 44);
    }
    // pull back (spring), then push back in through the glass at the end
    const pull = spring(lt, 0.78, 12);
    const push = ioCubic(clamp((lt - (d - 0.26)) / 0.26));
    const g = pull * (1 - push);                      // 0 = full frame, 1 = phone
    const S = lerp(1, 0.56, g);
    // swing: rotates away as it shrinks, then springs front-on (slight overshoot), then a slow drift
    const sw = oCubic(clamp(lt / 0.12)) * (1 - spring(lt - 0.08, 0.5, 9));
    const drift = ioSine(clamp((lt - 0.35) / 0.5));
    let ry = -38 * sw + 9 * drift * (1 - push), rx = 10 * sw - 3 * drift * (1 - push), rz = -2.5 * sw;
    ry *= (1 - push); rx *= (1 - push);
    const ty = 26 * g;
    s.phone.style.transform = `translateY(${ty.toFixed(1)}px) scale(${S.toFixed(4)}) rotateY(${ry.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateZ(${rz.toFixed(3)}deg)`;
    // geometry in local (unscaled) px so the on-screen bezel stays ~24 px
    const bz = 26 / S * g, rad = 76 / S * g;
    s.screen.style.borderRadius = rad.toFixed(1) + "px";
    s.bezel.style.cssText += `;left:${(-bz).toFixed(1)}px;top:${(-bz).toFixed(1)}px;width:${(1080 + 2 * bz).toFixed(1)}px;height:${(1920 + 2 * bz).toFixed(1)}px;border-radius:${(rad + bz).toFixed(1)}px;`;
    s.slabs.forEach(sl => { const z = +sl.dataset.z / S * g;
      sl.style.cssText += `;left:${(-bz).toFixed(1)}px;top:${(-bz).toFixed(1)}px;width:${(1080 + 2 * bz).toFixed(1)}px;height:${(1920 + 2 * bz).toFixed(1)}px;border-radius:${(rad + bz).toFixed(1)}px;transform:translateZ(${z.toFixed(2)}px);`; });
    s.btns.forEach(b => { b.style.transform = `translateX(${(+b.dataset.side * (bz - 6 / S * g)).toFixed(1)}px)`; b.style.opacity = g.toFixed(3); });
    s.bezel.style.opacity = s.slabs[0].style.opacity = clamp(g * 3).toFixed(3);
    // backdrop: the empty room, deep out of focus
    L.video({ hide: true });
    L.plate(true, `blur(${(34 * g).toFixed(1)}px) brightness(${(1 - 0.55 * g).toFixed(3)})`);
    if (g < 0.0005) { L.video({ hide: false }); L.plate(false); }
    L.frameEl(s.foot);
    // floor shadow
    s.shadow.style.opacity = (g * 0.9).toFixed(3);
    s.shadow.style.transform = `translateX(${(ry * -4).toFixed(1)}px) scaleX(${(0.9 + 0.1 * g).toFixed(3)})`;
    // phone UI fades in once it is a phone, out before the push
    const ua = clamp((lt - 0.16) / 0.16) * (1 - clamp((lt - (d - 0.3)) / 0.1));
    s.ui.style.opacity = oCubic(ua).toFixed(3);
    s.pr.style.width = (30 + 40 * clamp(lt / d)).toFixed(1) + "%";
    // the like: ember fill with a bump
    const lk = lt > 0.62;
    s.hrt.setAttribute("fill", lk ? "#FF5A1F" : "none"); s.hrt.setAttribute("stroke", lk ? "#FF5A1F" : "#F2EDE3");
    s.hw.style.transform = `scale(${(1 + 0.4 * Math.sin(clamp((lt - 0.62) / 0.16) * Math.PI)).toFixed(3)})`;
    txt(s.lk, lk ? s.liked : s.likes);
    // glare slides with the rotation
    s.glare.style.transform = `translateX(${(ry * 22 + 260 * drift).toFixed(1)}px)`;
    s.glare.style.opacity = g.toFixed(3);
    
  },
});
