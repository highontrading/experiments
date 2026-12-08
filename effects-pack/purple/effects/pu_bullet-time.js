// Bullet Time: the footage ramps into a freeze on his point, the camera orbits the frozen moment (parallax plate,
// turning cut-out, depth-layered dust, frozen air ripples at his fingertip), then ramps back to real time.
FX.def("pu_bullet-time", {
  name: "Bullet Time", cat: "camera",
  desc: "Time ramps into a freeze mid-gesture and the camera orbits the frozen moment: the backdrop slides in parallax, dust hangs in the air at different depths and frozen air ripples ring his fingertip, then time snaps back.",
  use: "The hero beat of a gesture or a punchline: freeze the decisive moment and walk the camera around it.",
  needs: ["cut", "plate"],
  params: { freeze: 72 },
  pre: 0.0, post: 0.06,
  sfx: [["pv-reverse", 0.0, -17], ["pv-thump", 0.2, -13], ["pv-pad", 0.22, -22], ["pv-whoosh", 0.34, -19, -0.5], ["pv-whoosh", 0.66, -20, 0.5], ["pv-whip", 0.98, -16]],
  setup(L) {
    const plate = el("img", "abs", L.BG); plate.src = L.plateUrl;
    plate.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:540px 1500px;";
    const bc = el("canvas", "abs", L.BG); bc.width = W; bc.height = H;
    const per = el("div", "person", L.IB);
    per.style.transformOrigin = "560px 1150px";
    const ripple = el("div", "abs", L.IF);
    ripple.style.cssText = "left:0;top:0;width:0;height:0;";
    ripple.innerHTML = [0, 1, 2, 3].map(i => `<div class="r" style="position:absolute;border-radius:50%;border:${i === 1 ? 2.5 : 1.5}px solid ${i === 1 ? "var(--saffron)" : "rgba(245,241,250,.7)"};${i === 1 ? "box-shadow:0 0 18px rgba(255,181,71,.45);" : ""}"></div>`).join("");
    const lab = el("div", "abs", L.OV);
    lab.style.cssText = "left:72px;top:1440px;font:500 22px var(--mono);letter-spacing:.2em;color:var(--bone);white-space:nowrap;line-height:1.6;";
    const r = rng(4242), dust = [];
    for (let i = 0; i < 70; i++) dust.push({ x: r() * 1500 - 210, y: 380 + r() * 1350, z: r() < .3 ? 1.2 + r() * 1.2 : 0.15 + r() * 0.75, s: r() });
    return { plate, bc, bx: bc.getContext("2d"), per, ripple, rings: [...ripple.querySelectorAll(".r")], lab, dust };
  },
  frame(k, L, s) {
    const lt = k.lt, FR = this.params.freeze;
    if (lt >= k.d) { s.per.style.display = "none"; return; }   // back to live footage exactly at t1
    s.per.style.display = "block"; L.need(L.plateUrl);
    // ---- time ramp: speed into the freeze, hold, ramp out to re-sync at t1
    const f0 = Math.round(k.t0 * 24), f1 = Math.round(k.t1 * 24);
    const a = clamp(lt / 0.22), b = clamp((lt - 0.94) / (k.d - 0.94));
    let ff = lt < 0.22 ? lerp(f0, FR, oCubic(a)) : lt < 0.94 ? FR : lerp(FR, f1, iCubic(b));
    ff = Math.round(ff);
    const frz = lt < 0.22 ? oCubic(a) : lt < 0.94 ? 1 : 1 - iCubic(b);   // 1 = time stopped
    // ---- orbit: right, through centre, left, back to rest
    const p = clamp((lt - 0.16) / 0.8);
    const q = ioSine(p), th = Math.sin(2 * Math.PI * q);
    const vel = Math.abs(Math.cos(2 * Math.PI * q)) * Math.sin(Math.PI * p);   // speed for streaks/blur
    L.video({ hide: true });
    const grade = `saturate(${(1 - 0.2 * frz).toFixed(3)}) contrast(${(1 + 0.05 * frz).toFixed(3)}) brightness(${(1 - 0.04 * frz).toFixed(3)})`;
    s.plate.style.transform = `translateX(${(-th * 150).toFixed(1)}px) scale(${(1 + 0.3 * ioSine(frz)).toFixed(4)})`;
    s.plate.style.filter = `${grade} blur(${(vel * 3.5).toFixed(2)}px)`;
    L.person(s.per, ff);
    s.per.style.transform = `perspective(2200px) translateX(${(th * 34).toFixed(1)}px) rotateY(${(th * 26).toFixed(2)}deg) scale(${(1 + 0.04 * ioSine(frz)).toFixed(4)})`;
    s.per.style.filter = grade;
    // ---- back canvas: floor contact shadow + far dust
    const bx = s.bx; bx.clearRect(0, 0, W, H);
    const sx = 560 + th * 70, sw = 230 * (1 - 0.18 * Math.abs(th));
    const sg = bx.createRadialGradient(sx, 1858, 0, sx, 1858, sw);
    sg.addColorStop(0, "rgba(8,4,28,.55)"); sg.addColorStop(1, "rgba(8,4,28,0)");
    bx.save(); bx.translate(sx, 1858); bx.scale(1, 0.16); bx.translate(-sx, -1858); bx.fillStyle = sg; bx.fillRect(sx - sw, 1858 - sw, sw * 2, sw * 2); bx.restore();
    const da = frz * k.env(0.2, 0.12);
    const c = L.cf;
    for (const d of s.dust) {
      const front = d.z > 1;
      const x = d.x + (front ? th * 340 * d.z : -th * 190 * (1 - d.z * .6)), y = d.y + (1 - frz) * 40 * d.s;
      const ctx = front ? c : bx;
      const r = front ? 5 + d.z * 9 : 1.2 + d.z * 2.4;
      const al = (front ? 0.16 : 0.55 * (0.4 + d.s * .6)) * da;
      if (al < 0.005) continue;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(245,241,250,${al.toFixed(3)})`); g.addColorStop(front ? .7 : .45, `rgba(220,211,240,${(al * .7).toFixed(3)})`); g.addColorStop(1, "rgba(220,211,240,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    // ---- speed streaks while the camera swings
    if (vel * frz > 0.05) {
      const r = rng(77); c.save(); c.globalCompositeOperation = "screen";
      for (let i = 0; i < 26; i++) {
        const y = 420 + r() * 1300, len = 120 + r() * 340, x = (r() * 1400 - 160) - th * 200;
        const g = c.createLinearGradient(x, 0, x + len, 0);
        const al = vel * frz * (0.08 + r() * 0.14);
        g.addColorStop(0, "rgba(185,168,242,0)"); g.addColorStop(.5, `rgba(220,211,240,${al.toFixed(3)})`); g.addColorStop(1, "rgba(185,168,242,0)");
        c.fillStyle = g; c.fillRect(x, y, len, 1.6);
      }
      c.restore();
    }
    // ---- frozen air ripples at the fingertip (turn with the orbit)
    const fx0 = 490 + th * 30, fy0 = 576;
    const ra = (lt < 0.22 ? 0 : spring(lt - 0.22, 0.75, 16)) * (1 - iCubic(clamp((lt - 0.9) / 0.12)));
    const squash = Math.max(0.3, Math.cos(th * 1.1));
    s.rings.forEach((e, i) => {
      const R = (34 + i * i * 14 + i * 26) * (0.55 + 0.45 * ra);
      e.style.left = (-R) + "px"; e.style.top = (-R) + "px"; e.style.width = e.style.height = (R * 2) + "px";
      e.style.transform = `translateX(${(-th * i * 34).toFixed(1)}px) scaleX(${squash.toFixed(3)})`;
      e.style.opacity = (ra * (0.9 - i * 0.2)).toFixed(3);
    });
    s.ripple.style.transform = `translate(${fx0.toFixed(1)}px,${fy0}px)`;
    s.ripple.style.display = ra > 0.01 ? "block" : "none";
    // ---- readout
    const spd = lerp(1, 0.01, frz);
    s.lab.innerHTML = `<span style="color:var(--muted)">SPEED</span>&nbsp;&nbsp;<span style="color:var(--ivory)">${spd.toFixed(2)}×</span><br><span style="color:var(--muted)">FRAME</span>&nbsp;&nbsp;${String(ff).padStart(3, "0")}&nbsp;·&nbsp;<span style="color:var(--lilac)">${frz > 0.98 ? "HELD" : "RAMP"}</span><br><span style="color:var(--muted)">ORBIT</span>&nbsp;&nbsp;${(th * 20 >= 0 ? "+" : "−")}${Math.abs(th * 20).toFixed(1)}°`;
    const la = k.env(0.2, 0.14);
    fx(s.lab, la, 0, `translateY(${((1 - la) * 16).toFixed(1)}px)`);
  },
});
