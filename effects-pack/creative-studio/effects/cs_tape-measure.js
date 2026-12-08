// Tape Measure: a walnut-and-brass tape measure lands on his hip, the brass blade shoots out along his leg with a
// live reading, wobbles as it locks, then snaps back into the case with a recoil.
FX.def("cs_tape-measure", {
  name: "Tape Measure", cat: "data",
  desc: "A walnut-and-brass tape measure lands on his hip and its blade shoots out along his outstretched leg, ticking off the inches on a paper reading card, wobbles as it locks, then whips back into the case with a recoil.",
  use: "Size, length, 'how far', comparisons and any 'let's measure it' or numbers moment.",
  needs: [],
  params: { value: 38.5, unit: "in", label: "Leg length" },
  pre: 0.0, post: 0.1,
  sfx: [["pv-thump", 0.0, -16, 0.1], ["pv-swipe", 0.08, -17, 0.4], ["pv-tick", 0.2, -23, 0.4], ["pv-tick2", 0.3, -23, 0.4], ["pv-click", 0.52, -16, 0.4], ["pv-reverse", 0.86, -18, 0.3], ["pv-thump", 0.98, -14, 0.1]],
  setup(L) {
    const wrap = el("div", "abs", L.IF); wrap.style.cssText = "inset:0;";
    const cv = el("canvas", "", wrap); cv.width = 1080; cv.height = 1920;
    // the case: walnut lacquer with a cream dial label and a brass lock
    const cs = el("div", "abs", wrap);
    cs.style.cssText = "left:0;top:0;width:176px;height:166px;";
    cs.innerHTML = `
      <div style="position:absolute;left:-30px;top:30px;width:200px;height:172px;border-radius:46px;background:rgba(24,12,4,.55);filter:blur(16px)"></div>
      <div style="position:absolute;left:-10px;top:40px;width:26px;height:96px;border-radius:6px;background:linear-gradient(90deg,#6E6458,#D8CCB8 55%,#857A6C);box-shadow:0 3px 6px rgba(0,0,0,.45)"></div>
      <div style="position:absolute;inset:0;border-radius:40px 40px 22px 40px;overflow:hidden;
        background:radial-gradient(120% 120% at 80% 16%,#6A4E36 0%,#3E2D1F 38%,#22180F 82%);
        box-shadow:inset -3px 3px 0 rgba(255,226,180,.22), inset 5px -7px 14px rgba(0,0,0,.55), 0 2px 0 rgba(0,0,0,.3)">
        <div style="position:absolute;inset:0;opacity:.35;background:repeating-linear-gradient(100deg,rgba(255,220,170,.10) 0 2px,rgba(0,0,0,0) 2px 7px,rgba(20,10,4,.25) 7px 8px,rgba(0,0,0,0) 8px 13px)"></div>
        <div style="position:absolute;right:0;top:0;width:34px;height:100%;background:linear-gradient(90deg,rgba(255,236,206,0),rgba(255,236,206,.18))"></div>
      </div>
      <div style="position:absolute;left:18px;top:16px;width:130px;height:130px;border-radius:50%;background:conic-gradient(from 200deg,#7A5A30,#E3C08A 25%,#FFF0D2 32%,#B48D52 45%,#6E4E26 70%,#C79A5A 90%,#7A5A30);
        box-shadow:0 3px 8px rgba(0,0,0,.5)"></div>
      <div style="position:absolute;left:27px;top:25px;width:112px;height:112px;border-radius:50%;background:radial-gradient(circle at 62% 34%,#F7EFE2,#E2D3BB 70%,#C6B08C);
        box-shadow:inset 0 2px 6px rgba(60,40,20,.45)">
        <div style="position:absolute;left:0;right:0;top:27px;text-align:center;font:400 34px var(--serif);font-style:italic;color:#2A1E15;line-height:1">Vibe</div>
        <div style="position:absolute;left:0;right:0;top:66px;text-align:center;font:700 20px var(--mono);letter-spacing:.16em;color:#8C6A48">25 FT</div>
        <div style="position:absolute;inset:0;border-radius:50%;background:linear-gradient(130deg,rgba(255,255,255,0) 50%,rgba(255,250,240,.4) 62%,rgba(255,255,255,0) 72%)"></div>
      </div>
      <div style="position:absolute;left:58px;top:-12px;width:60px;height:22px;border-radius:7px;background:linear-gradient(180deg,#F3D9A6,#C79A5A 60%,#8A6334);box-shadow:0 2px 4px rgba(0,0,0,.5), inset -2px 0 0 rgba(255,244,220,.6)"></div>
      <div style="position:absolute;right:-8px;bottom:6px;width:26px;height:70px;border-radius:6px;background:linear-gradient(90deg,#0E0906,#2E2218 60%,#4A3828);box-shadow:inset 0 0 0 2px rgba(255,220,170,.14), -2px 0 4px rgba(0,0,0,.5)"></div>`;
    // paper reading card
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:84px;top:1300px;width:372px;height:204px;border-radius:6px;background:linear-gradient(180deg,#F6EEE1,#EADFCB);color:var(--ink);" +
      "box-shadow:0 26px 60px rgba(24,12,4,.5),0 6px 16px rgba(24,12,4,.35);transform-origin:0 100%;";
    card.innerHTML = `
      <div style="position:absolute;left:28px;top:24px;font:500 20px var(--mono);letter-spacing:.2em;text-transform:uppercase;color:#8C6A48" class="lb"></div>
      <div style="position:absolute;left:24px;top:56px;font:400 118px/1 var(--serif);letter-spacing:-.02em;color:#17110C;white-space:nowrap"><span class="v">0</span><span class="fr" style="font-size:64px;vertical-align:42px;margin-left:4px"></span><span style="font-style:italic;font-size:62px;color:#8C6A48;margin-left:10px" class="u"></span></div>
      <div style="position:absolute;left:28px;right:28px;bottom:22px;height:14px" class="rl"></div>`;
    let rl = "";
    for (let i = 0; i <= 40; i++) rl += `<i style="position:absolute;left:${i * 2.5}%;bottom:0;width:1.5px;height:${i % 8 ? (i % 4 ? 6 : 10) : 14}px;background:rgba(23,17,12,${i % 8 ? .35 : .7})"></i>`;
    card.querySelector(".rl").innerHTML = rl;
    return { wrap, cv, ctx: cv.getContext("2d"), cs, card, v: card.querySelector(".v"), fr: card.querySelector(".fr"), u: card.querySelector(".u"), lb: card.querySelector(".lb") };
  },
  frame(k, L, s) {
    const P = k.params || {}, VAL = +(P.value ?? 38.5), UNIT = P.unit || "in", LABEL = P.label || "Leg length";
    const lt = k.lt, live = lt < k.d + 0.1;
    vis(s.wrap, live); vis(s.card, live); if (!live) return;
    txt(s.lb, LABEL); txt(s.u, UNIT);
    // geometry: slot on his hip, blade runs down his front leg to the ankle
    const SX = 588, SY = 1214, EX = 1012, EY = 1556;
    const ang = Math.atan2(EY - SY, EX - SX), FULL = Math.hypot(EX - SX, EY - SY);
    const PPI = (FULL - 20) / VAL;   // the hook sits just past the reading
    // timing
    const tIn = 0.0, tExt = 0.08, tLock = 0.5, tSnap = k.d - 0.32, tHome = tSnap + 0.13;
    const caseIn = spring(lt - tIn, 0.55, 16);
    const ext = lt < tSnap ? oQuart(clamp((lt - tExt) / (tLock - tExt))) : 1 - iCubic(clamp((lt - tSnap) / (tHome - tSnap)));
    const Lb = 18 + (FULL - 18) * ext;
    // the blade wobbles as it locks, and the case recoils on the snap
    const wob = lt > tLock - 0.04 && lt < tSnap ? Math.sin((lt - tLock) * 46) * Math.exp(-(lt - tLock) * 9) * 0.035 : 0;
    const rec = lt > tHome ? Math.sin((lt - tHome) * 34) * Math.exp(-(lt - tHome) * 10) * 22 : 0;
    const caseOut = clamp((lt - (k.d - 0.14)) / 0.14);
    const a = ang + wob;
    const ca = Math.cos(a), sa = Math.sin(a);
    // case transform: centred behind the slot along the blade axis
    const cx = SX - Math.cos(ang) * 64 - rec * Math.cos(ang), cy = SY - Math.sin(ang) * 64 - rec * Math.sin(ang);
    const csc = (0.6 + 0.4 * caseIn) * (1 - 0.25 * iCubic(caseOut));
    s.cs.style.transform = `translate(${(cx - 88).toFixed(1)}px,${(cy - 83 + (1 - caseIn) * -40).toFixed(1)}px) rotate(${(ang * 180 / Math.PI - 4 + rec * 0.15).toFixed(2)}deg) scale(${csc.toFixed(3)})`;
    s.cs.style.opacity = (clamp(lt / 0.06) * (1 - oCubic(caseOut))).toFixed(3);
    // blade
    const c = s.ctx; c.clearRect(0, 0, 1080, 1920);
    const bladeOn = Lb > 20 && caseOut < 0.2;
    const speed = Math.abs(lt < tSnap ? (oQuart(clamp((lt - tExt + 0.01) / (tLock - tExt))) - ext) : (ext - (1 - iCubic(clamp((lt + 0.01 - tSnap) / (tHome - tSnap)))))) * FULL;
    if (bladeOn) {
      const BW = 44;
      c.save(); c.translate(SX, SY);
      // soft shadow (light from the window: falls down-left)
      c.save(); c.translate(-10, 14); c.rotate(a); c.filter = "blur(7px)"; c.fillStyle = "rgba(24,12,4,.42)"; c.fillRect(0, -BW / 2, Lb + 6, BW + 4); c.restore();
      c.rotate(a);
      // blade body: curved brass-yellow steel (cross-section gradient)
      const g = c.createLinearGradient(0, -BW / 2, 0, BW / 2);
      g.addColorStop(0, "#F6E2A6"); g.addColorStop(0.18, "#E8C97F"); g.addColorStop(0.55, "#D6B166"); g.addColorStop(0.86, "#B48C48"); g.addColorStop(1, "#7E5F2F");
      c.fillStyle = g; c.fillRect(0, -BW / 2, Lb, BW);
      if (speed > 6) c.filter = `blur(${Math.min(3.5, speed / 14).toFixed(2)}px)`;
      // ticks + numbers (inches; 1/8 ticks)
      for (let i = 0; i <= VAL * 8; i++) {
        const x = i * PPI / 8; if (x > Lb - 2) break;
        const inch = i % 8 === 0, half = i % 4 === 0, q = i % 2 === 0;
        const h = inch ? 17 : half ? 12 : q ? 8 : 5;
        const foot = inch && (i / 8) % 12 === 0 && i > 0;
        const last = inch && i / 8 === Math.floor(VAL);
        c.fillStyle = foot ? "#6E4E26" : "rgba(30,21,14,.9)";
        c.fillRect(x - 0.7, -BW / 2, inch ? 2 : 1.4, h);
        if (inch && i > 0 && ((i / 8) % 2 === 0 || last) && !(last && i / 8 - 1 >= 0 && false)) {
          if (!last && Math.floor(VAL) - i / 8 === 1) continue;
          c.save(); c.translate(x, 6);
          c.font = "700 20px Mono"; c.textAlign = "center"; c.textBaseline = "middle";
          if (last && Lb > x + 10) { c.fillStyle = "#E4572E"; c.beginPath(); c.roundRect(-17, -13, 34, 26, 4); c.fill(); c.fillStyle = "#F6E7C0"; }
          else c.fillStyle = foot ? "#6E4E26" : "rgba(30,21,14,.92)";
          c.fillText(String(i / 8), 0, 0); c.restore();
        }
      }
      c.filter = "none";
      // specular sheen travelling along the blade (window light)
      const shx = (lt * 900) % (FULL + 300) - 150;
      const sg = c.createLinearGradient(shx - 90, 0, shx + 90, 0);
      sg.addColorStop(0, "rgba(255,248,226,0)"); sg.addColorStop(0.5, "rgba(255,248,226,.35)"); sg.addColorStop(1, "rgba(255,248,226,0)");
      c.fillStyle = sg; c.fillRect(0, -BW / 2, Lb, BW * 0.45);
      // edge highlight / bottom lip
      c.fillStyle = "rgba(255,246,220,.55)"; c.fillRect(0, -BW / 2, Lb, 1.5);
      c.fillStyle = "rgba(70,50,24,.5)"; c.fillRect(0, BW / 2 - 2, Lb, 2);
      // brass end hook + rivets
      const hg = c.createLinearGradient(Lb - 4, 0, Lb + 10, 0);
      hg.addColorStop(0, "#9C7440"); hg.addColorStop(0.5, "#F1D49C"); hg.addColorStop(1, "#8A6334");
      c.fillStyle = hg; c.fillRect(Lb - 12, -BW / 2 - 3, 12, BW + 6);
      c.fillRect(Lb - 2, -BW / 2 - 3, 9, BW + 18);
      c.fillStyle = "#7A5A30"; [[-16, -8], [-16, 8]].forEach(([dx, dy]) => { c.beginPath(); c.arc(Lb + dx + 4, dy, 3, 0, 7); c.fill(); });
      c.restore();
    }
    // reading card: tips up from its bottom-left corner, counts with the blade
    const ce = spring(lt - 0.06, 0.62, 15), cOut = oCubic(clamp((lt - (k.d - 0.16)) / 0.16));
    fx(s.card, clamp(ce * 3) * (1 - cOut), 0, `translateY(${((1 - ce) * 50 + cOut * 30).toFixed(1)}px) rotate(${((1 - ce) * -6 - 1.5).toFixed(2)}deg)`);
    const val = lt >= tSnap ? VAL : Math.min(VAL, (Lb - 18) / PPI);
    const whole = Math.floor(val + 1e-6), frac = val - whole;
    const ei = Math.round(frac * 8);
    txt(s.v, String(whole + (ei === 8 ? 1 : 0)));
    txt(s.fr, ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞", ""][ei]);
  },
});
