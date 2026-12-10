// Marble Roll: glass marbles roll in from the sunlit window side, emerge from behind his legs and cross the floor;
// one knocks into another with a click (Newton-style transfer). Each marble refracts the room upside down, its glass
// vane spins with the roll, and it throws a soft shadow with a bright caustic in it.
FX.def("cs_marble-roll", {
  name: "Marble Roll", cat: "decor",
  desc: "Three glass marbles roll in from the sunlit window side, out from behind his legs and across the concrete; one clicks into another and sends it on. Each marble shows the room upside down inside, its coloured vane turning with the roll, with a soft shadow and a bright caustic of window light.",
  use: "Playful beats, chain reactions, 'one thing leads to another', momentum and cause-and-effect moments.",
  needs: ["cut"],
  pre: 0.0, post: 0.1,
  sfx: [["pv-swipe", 0.0, -22, 0.7], ["pv-swipe", 0.16, -23, 0.6], ["pv-click", 0.62, -14, -0.1], ["pv-tick2", 0.66, -20, -0.2], ["pv-tick", 0.86, -24, -0.5]],
  setup(L) {
    const wrap = el("div", "abs", L.IB); wrap.style.cssText = "inset:0;isolation:isolate;z-index:0;";
    const mk = (vane, vane2) => {
      const m = el("div", "abs", wrap); m.style.cssText = "left:0;top:0;width:0;height:0;";
      m.innerHTML = `
        <div class="ct" style="position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(14,7,2,.85),rgba(14,7,2,.4) 60%,rgba(14,7,2,0))"></div>
        <div class="shd" style="position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(24,12,4,.62),rgba(24,12,4,.32) 55%,rgba(24,12,4,0));"></div>
        <div class="cau" style="position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,200,.7),rgba(255,214,160,.22) 50%,rgba(255,200,130,0));mix-blend-mode:screen"></div>
        <div class="ball" style="position:absolute;border-radius:50%;overflow:hidden;box-shadow:0 0 0 1px rgba(40,26,14,.35)">
          <div class="env" style="position:absolute;inset:-6%;transform:rotate(180deg);filter:saturate(1.1) contrast(1.15) brightness(1.05);opacity:.9"></div>
          <svg class="vane" viewBox="-50 -50 100 100" style="position:absolute;inset:0;width:100%;height:100%">
            <defs><linearGradient id="g${vane.slice(1)}" x1="0" x2="1"><stop offset="0" stop-color="${vane}" stop-opacity=".95"/><stop offset=".5" stop-color="${vane2}" stop-opacity=".9"/><stop offset="1" stop-color="${vane}" stop-opacity=".95"/></linearGradient></defs>
            <path d="M-44 0 C-20 -26 -6 -6 0 0 C 6 6 20 26 44 0 C 20 14 6 4 0 0 C -6 -4 -20 -14 -44 0Z" fill="url(#g${vane.slice(1)})"/>
            <path d="M0 -44 C-14 -18 -4 -6 0 0 C 4 6 14 18 0 44 C 8 18 4 6 0 0 C -4 -6 -8 -18 0 -44Z" fill="url(#g${vane.slice(1)})" opacity=".8"/>
          </svg>
          <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 44% 56%,rgba(255,250,240,0) 46%,rgba(30,18,8,.5) 80%,rgba(20,12,6,.85) 100%)"></div>
          <div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 18% 78%,rgba(255,226,180,.35),rgba(255,226,180,0) 32%)"></div>
          <div style="position:absolute;inset:0;border-radius:50%;box-shadow:inset -3px 2px 2px rgba(255,244,224,.55)"></div>
          <div style="position:absolute;left:56%;top:12%;width:26%;height:30%;border-radius:40% 60% 40% 50%;background:linear-gradient(200deg,rgba(255,250,238,.85),rgba(255,250,238,.15));transform:rotate(18deg);filter:blur(1.5px)"></div>
          <div style="position:absolute;left:61%;top:17%;width:6%;height:20%;background:rgba(40,26,14,.35);transform:rotate(18deg)"></div>
          <div style="position:absolute;left:68%;top:22%;width:9%;height:9%;border-radius:50%;background:#FFFBF3;box-shadow:0 0 8px 2px rgba(255,240,210,.8)"></div>
          <div style="position:absolute;left:14%;top:70%;width:30%;height:14%;border-radius:50%;background:radial-gradient(closest-side,rgba(255,220,170,.45),rgba(255,220,170,0));transform:rotate(-35deg)"></div>
        </div>
        <div class="glint" style="position:absolute;width:0;height:0"></div>`;
      return { m, ct: m.querySelector(".ct"), shd: m.querySelector(".shd"), cau: m.querySelector(".cau"), ball: m.querySelector(".ball"), env: m.querySelector(".env"), vane: m.querySelector(".vane") };
    };
    const balls = [mk("#E4572E", "#F2A07E"), mk("#C8A77A", "#F4EBDD"), mk("#8C6A48", "#E3C08A")];
    const spark = el("div", "abs", wrap);
    spark.style.cssText = "left:0;top:0;width:60px;height:60px;margin:-30px 0 0 -30px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,246,226,.95),rgba(255,214,160,.35) 40%,rgba(255,214,160,0));mix-blend-mode:screen";
    return { wrap, balls, spark };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const live = lt < d + 0.1;
    vis(s.wrap, live); if (!live) return;
    L.cut(true);
    // the camera drops its attention to the floor
    const zc = ioCubic(clamp(lt / 0.34)) * (1 - ioCubic(clamp((lt - (d - 0.24)) / 0.24)));
    L.cam({ s: 1 + 0.28 * zc, ox: 720, oy: 1600, y: -80 * zc });
    // choreography (x along the lane; y = floor contact)
    const tHit = 0.62;
    const xA = (t) => { // M0: rolls in first, slows to a stop at 470, then is struck and rolls on to 250
      if (t < tHit) return lerp(1130, 720, oCubic(clamp(t / 0.56)));
      return lerp(720, 650, oCubic(clamp((t - tHit) / 0.42)));
    };
    const xB = (t) => { // M1: enters later and faster, strikes M0 at tHit and stops dead
      if (t < 0.14) return 1130;
      if (t < tHit) return lerp(1140, 720 + 38, oQuad(clamp((t - 0.14) / (tHit - 0.14))) * 0.25 + clamp((t - 0.14) / (tHit - 0.14)) * 0.75);
      return 758 + Math.sin((t - tHit) * 40) * Math.exp(-(t - tHit) * 16) * 4;
    };
    const xC = (t) => lerp(1120, 930, oCubic(clamp((t - 0.05) / 0.7)));   // M2: far lane, rolls in under the seat
    const P = [[xA, 1546, 19], [xB, 1546, 19], [xC, 1470, 15]];
    const fade = 1 - clamp((lt - (d - 0.14)) / 0.14);
    P.forEach(([fx_, y, r], i) => {
      const b = s.balls[i];
      const x = fx_(lt);
      const on = x < 1080 + r * 2 && fade > 0;
      vis(b.m, on); if (!on) return;
      b.m.style.transform = `translate(${x.toFixed(1)}px,${(y - r).toFixed(1)}px)`;
      b.m.style.opacity = oCubic(fade).toFixed(3); b.m.style.zIndex = i === 2 ? 0 : 1;
      Object.assign(b.ball.style, { left: -r + "px", top: -r + "px", width: 2 * r + "px", height: 2 * r + "px" });
      // shadow falls left (window at right); caustic: light focused through the glass lands inside the shadow
      Object.assign(b.shd.style, { left: (-r * 2.1).toFixed(1) + "px", top: (r * 0.62).toFixed(1) + "px", width: (r * 3.0).toFixed(1) + "px", height: (r * 0.8).toFixed(1) + "px" });
      Object.assign(b.ct.style, { left: (-r * 0.6).toFixed(1) + "px", top: (r * 0.86).toFixed(1) + "px", width: (r * 1.2).toFixed(1) + "px", height: (r * 0.28).toFixed(1) + "px" });
      Object.assign(b.cau.style, { left: (-r * 1.25).toFixed(1) + "px", top: (r * 0.78).toFixed(1) + "px", width: (r * 0.8).toFixed(1) + "px", height: (r * 0.32).toFixed(1) + "px" });
      // refraction: an inverted, minified view of the room around and above the marble
      L.frameEl(b.env);
      const m = (2 * r) / 240, cx = x, cy = y - r - 90;
      b.env.style.backgroundSize = `${(1080 * m).toFixed(1)}px ${(1920 * m).toFixed(1)}px`;
      b.env.style.backgroundPosition = `${(-(cx * m - r)).toFixed(1)}px ${(-(cy * m - r)).toFixed(1)}px`;
      // the vane turns with the roll (rolling left = counter-clockwise)
      const ang = -(x - 1130) / r * 57.3;
      b.vane.style.transform = `rotate(${ang.toFixed(1)}deg) scaleY(${(0.75 + 0.25 * Math.cos(ang / 57.3 * 0.5)).toFixed(3)})`;
      // brighter while crossing the sunlit side of the floor
      const sun = clamp((x - 880) / 160);
      b.ball.style.filter = `brightness(${(1 + 0.18 * sun).toFixed(3)})`;
    });
    // click: a bright contact flash where the two marbles touch
    const sp = lt > tHit ? Math.exp(-(lt - tHit) * 18) : 0;
    vis(s.spark, sp > 0.02);
    if (sp > 0.02) s.spark.style.transform = `translate(${(739).toFixed(1)}px,${(1546 - 19).toFixed(1)}px) scale(${(0.6 + 0.6 * (1 - sp)).toFixed(3)})`, s.spark.style.opacity = sp.toFixed(3);
  },
});
