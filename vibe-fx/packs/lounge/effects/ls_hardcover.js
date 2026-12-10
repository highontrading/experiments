// Hardcover: the shot shrinks into the page of a book; a cloth-bound hardcover cover (bottle-sage linen, foil title,
// blind-debossed frame, banded spine) swings shut over it on its hinge, the foil catches the light, then it swings
// open again and the page grows back into the full frame.
FX.def("ls_hardcover", {
  name: "Hardcover", cat: "frame",
  desc: "The shot becomes the page of a book: a cloth-bound hardcover with a banded spine and gold-foil title swings shut over it, the foil catches the lamp light, then it swings open again onto the scene.",
  use: "Chapter breaks, 'the next chapter', storytelling, book or reading content, or a classy transition between sections.",
  needs: [],
  params: { kicker: "Vibe FX", title: "The Lounge", sub: "Volume Eight", spine: "THE LOUNGE · VOL. 08" },
  pre: 0.0, post: 0.06,
  sfx: [["pv-whoosh", 0.04, -18, -0.3], ["pv-thump", 0.37, -12, 0], ["paper", 0.38, -21, 0], ["pv-shimmer", 0.44, -22, 0.2], ["pv-swipe", 0.64, -18, 0.3], ["pv-whip", 0.9, -21, 0]],
  setup(L) {
    const P = this.params, S = 0.84, PW = 1080 * S, PH = 1920 * S, PX = (1080 - PW) / 2, PY = (1920 - PH) / 2;
    const root = el("div", "abs", L.TOP);
    root.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // page block (book thickness) peeking at the fore-edge and tail
    const block = el("div", "abs", L.BG);
    block.style.cssText = `left:8px;top:8px;width:1084px;height:1924px;border-radius:4px 10px 10px 4px;
      background:repeating-linear-gradient(90deg,#EDE1C8 0 2px,#D7C7A6 2px 3px);box-shadow:0 30px 80px rgba(8,4,1,.6),0 10px 24px rgba(8,4,1,.5)`;
    const pshade = el("div", "abs", root);   // shadow the cover throws onto the page while it closes
    pshade.style.cssText = `left:${PX}px;top:${PY}px;width:${PW}px;height:${PH}px;background:linear-gradient(90deg,rgba(12,8,4,.85),rgba(12,8,4,.2) 70%,rgba(12,8,4,0))`;
    const stage = el("div", "abs", root);
    stage.style.cssText = `left:${PX - 18}px;top:${PY - 10}px;width:${PW + 30}px;height:${PH + 20}px;perspective:2400px;perspective-origin:0 50%;`;
    const cover = el("div", "abs", stage);
    cover.style.cssText = `left:0;top:0;width:100%;height:100%;transform-style:preserve-3d;transform-origin:0 50%;`;
    const linen = `repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 1px,transparent 1px 3px)`;
    const foil = `background:linear-gradient(100deg,#9C7438 0%,#F3D9A4 22%,#B98C48 40%,#FFF0D2 var(--g,50%),#B98C48 62%,#E3C48E 80%,#8E6A33 100%);-webkit-background-clip:text;background-clip:text;color:transparent;`;
    cover.innerHTML = `
      <div class="fr" style="position:absolute;inset:0;border-radius:6px 16px 16px 6px;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;
          background:${linen},radial-gradient(120% 80% at 30% 20%,#55654A,#3A4731 60%,#2A3424);box-shadow:inset 0 0 0 2px rgba(0,0,0,.25),inset 0 0 60px rgba(0,0,0,.35)">
        <div style="position:absolute;left:0;top:0;bottom:0;width:70px;background:linear-gradient(90deg,#26301F,#3A4731 60%,rgba(0,0,0,.35) 92%,rgba(255,255,255,.08));"></div>
        ${[150, 190, 1490, 1530].map(y => `<div style="position:absolute;left:8px;width:54px;top:${y}px;height:6px;border-radius:3px;background:linear-gradient(180deg,#F3D9A4,#9C7438)"></div>`).join("")}
        <div style="position:absolute;left:35px;top:50%;transform:translate(-50%,-50%) rotate(-90deg);white-space:nowrap;font:500 19px var(--mono);letter-spacing:.42em;${foil}">${P.spine}</div>
        <div style="position:absolute;left:150px;right:70px;top:110px;bottom:110px;border:2px solid rgba(15,20,10,.5);box-shadow:0 1px 0 rgba(255,255,255,.08),inset 0 1px 0 rgba(255,255,255,.06);border-radius:4px"></div>
        <div style="position:absolute;left:170px;right:90px;top:130px;bottom:130px;border:1px solid rgba(15,20,10,.45);border-radius:2px"></div>
        <div class="ft" style="position:absolute;left:110px;right:30px;top:520px;text-align:center">
          <div style="font:500 24px var(--mono);letter-spacing:.5em;${foil}">${P.kicker.toUpperCase()}</div>
          <div style="margin:34px auto 30px;width:160px;height:2px;${foil.replace("color:transparent;", "")}"></div>
          <div style="font:italic 400 150px/1 var(--serif);letter-spacing:-.02em;${foil};padding:0 10px 14px">${P.title}</div>
          <svg width="90" height="30" viewBox="0 0 90 30" style="margin-top:26px"><defs><linearGradient id="lsHcG" x1="0" x2="1"><stop offset="0" stop-color="#9C7438"/><stop offset=".5" stop-color="#FFF0D2"/><stop offset="1" stop-color="#9C7438"/></linearGradient></defs>
            <path d="M0 15 H32 M58 15 H90" stroke="url(#lsHcG)" stroke-width="1.6"/><path d="M45 4 L56 15 L45 26 L34 15 Z" fill="none" stroke="url(#lsHcG)" stroke-width="1.6"/><circle cx="45" cy="15" r="3" fill="#FF9A3C"/></svg>
          <div style="margin-top:24px;font:500 20px var(--mono);letter-spacing:.42em;${foil}">${P.sub.toUpperCase()}</div></div>
        <div class="dk" style="position:absolute;inset:0;background:#0C0905;opacity:0"></div>
        <div class="sh" style="position:absolute;inset:-20%;background:linear-gradient(115deg,transparent 40%,rgba(255,240,215,.13) 50%,transparent 60%);transform:translateX(-60%)"></div></div>
      <div class="bk" style="position:absolute;inset:0;border-radius:16px 6px 6px 16px;transform:rotateY(180deg);backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;
          background:radial-gradient(120% 90% at 70% 30%,#F3E8D2,#E2D2B2);box-shadow:inset -14px 0 30px rgba(60,40,20,.25)">
        <div style="position:absolute;inset:40px;border:1px solid rgba(43,34,25,.25);background:repeating-linear-gradient(45deg,rgba(111,129,96,.10) 0 2px,transparent 2px 14px),repeating-linear-gradient(-45deg,rgba(111,129,96,.10) 0 2px,transparent 2px 14px)"></div>
        <div class="dk2" style="position:absolute;inset:0;background:#0C0905;opacity:0"></div></div>`;
    const q = (c) => cover.querySelector(c);
    return { root, block, pshade, cover, fr: q(".fr"), dk: q(".dk"), dk2: q(".dk2"), sh: q(".sh"), ft: q(".ft"), S };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    // page scale: shrink in, grow back out by t1
    const sIn = oExpo(clamp(lt / 0.16)), sOut = ioCubic(clamp((lt - (d - 0.24)) / 0.22));
    const sc = 1 - (1 - s.S) * sIn * (1 - sOut);
    const on = lt < d - 0.02;
    vis(s.root, on);
    L.cam({ s: sc, ox: 540, oy: 960 });
    if (!on) return;
    L.hud(sc < 0.995 ? false : "full");
    // cover angle: -178 open (lying left) -> 0 closed -> open again
    const c1 = clamp((lt - 0.06) / 0.31), c2 = clamp((lt - 0.62) / 0.3);
    let ang;
    if (lt < 0.37) ang = -178 * (1 - iCubic(c1) * 0.15 - 0.85 * ioCubic(c1));
    else if (lt < 0.62) { const b = lt - 0.37; ang = -4 * Math.exp(-b * 18) * Math.abs(Math.sin(b * 30)); }
    else ang = -178 * ioCubic(c2);
    const sIn2 = sIn * (1 - sOut);
    s.block.style.opacity = sIn2.toFixed(3);
    s.cover.style.opacity = clamp(Math.min(lt / 0.08, (d - 0.12 - lt) / 0.06)).toFixed(3);
    s.cover.style.transform = `rotateY(${ang.toFixed(2)}deg)`;
    const tilt = Math.abs(ang) / 180;
    s.dk.style.opacity = (Math.sin(tilt * Math.PI) * 0.5).toFixed(3);
    s.dk2.style.opacity = (Math.sin(tilt * Math.PI) * 0.45).toFixed(3);
    s.pshade.style.opacity = (Math.abs(ang) < 90 ? (1 - Math.abs(ang) / 90) * 0.9 : 0).toFixed(3);
    // foil glint while closed
    const gp = ioCubic(clamp((lt - 0.36) / 0.4));
    s.sh.style.transform = `translateX(${lerp(-60, 60, gp).toFixed(1)}%)`;
    s.ft.style.setProperty("--g", `${lerp(10, 90, gp).toFixed(1)}%`);
  },
});
