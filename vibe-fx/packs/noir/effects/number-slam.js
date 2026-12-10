// Number Slam: a huge serif 1,000,000 slams into the frame on an odometer: every digit spins with vertical
// motion blur, the columns lock left to right with a tick, the camera takes the hit.
FX.def("number-slam", {
  name: "Number Slam", cat: "text",
  desc: "A huge serif 1,000,000 slams in from the lens with a camera jolt while each digit rolls like an odometer with vertical motion blur, locking left to right under a mono caption and an ember rule.",
  use: "Milestones, views, revenue or any big figure the viewer must feel: the moment the number is the story.",
  needs: [],
  // value: digits roll on the odometer, any other characters ($ , . % K + …) stand still; caption: the part before the first "·" is bright
  params: { value: "1,000,000", caption: "VIEWS · FIRST 24 HOURS", sub: "+212% WEEK ON WEEK" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -17], ["pv-thump", 0.1, -10], ["pv-tick", 0.3, -21, -0.3], ["pv-tick2", 0.39, -21, 0], ["pv-tick", 0.48, -21, 0.3], ["pv-chime", 0.56, -21]],
  setup(L) {
    const P = this.params, esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const value = [...String(P.value)], LH = 1.12;
    // shrink the figure when it would be wider than 1000px (the default is 877px wide: unchanged)
    const em = value.reduce((a, c) => a + (c === "1" ? 0.44 : /[0-9]/.test(c) ? 0.53 : c === "," || c === "." ? 0.24 : 0.55), 0);
    const FS = em * 214 > 1000 ? 1000 / em : 214;
    const root = el("div", "abs", L.OV);
    root.style.cssText = "left:0;top:1176px;width:1080px;height:470px;";
    // soft dark bed so the figure reads over the legs and floor
    const bed = el("div", "abs", root);
    bed.style.cssText = "left:-100px;top:-40px;width:1280px;height:520px;background:radial-gradient(50% 50% at 50% 52%, rgba(6,6,8,.72), rgba(6,6,8,0));";
    const cap = el("div", "abs label", root);
    cap.style.cssText += ";left:0;width:1080px;top:0;text-align:center;color:var(--ivory);white-space:nowrap;";
    const cs = String(P.caption), ci0 = cs.indexOf("·");
    cap.innerHTML = `<span class="dot" style="margin-right:16px;vertical-align:2px"></span>` + (ci0 < 0 ? esc(cs.trim())
      : `${esc(cs.slice(0, ci0).trim())}&nbsp;&nbsp;<span style="color:var(--muted)">· ${esc(cs.slice(ci0 + 1).trim())}</span>`);
    const num = el("div", "abs", root);
    num.style.cssText = `left:0;width:1080px;top:44px;display:flex;justify-content:center;align-items:flex-start;font-family:var(--serif);font-size:${FS}px;line-height:${LH};color:var(--ivory);letter-spacing:0;transform-origin:540px 120px;`;
    // svg vertical-motion-blur filters, one per column
    const svgNS = "http://www.w3.org/2000/svg";
    const defs = document.createElementNS(svgNS, "svg"); defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.style.position = "absolute";
    root.appendChild(defs);
    const cols = [];
    let ci = 0;
    for (const c of value) {
      if (c === "," || c === ".") { const cm = el("div", "", num); cm.textContent = c; cm.style.cssText = `width:${0.24 * FS}px;text-align:center;`; continue; }
      if (!/[0-9]/.test(c)) { const cm = el("div", "", num); cm.textContent = c; cm.style.cssText = "white-space:pre;"; continue; }   // static symbol
      const fid = `nsblur${ci}`;
      const f = document.createElementNS(svgNS, "filter"); f.setAttribute("id", fid); f.setAttribute("x", "-10%"); f.setAttribute("y", "-50%"); f.setAttribute("width", "120%"); f.setAttribute("height", "200%");
      const g = document.createElementNS(svgNS, "feGaussianBlur"); g.setAttribute("stdDeviation", "0 0"); f.appendChild(g); defs.appendChild(f);
      const col = el("div", "", num);
      col.style.cssText = `position:relative;width:${(c === "1" ? 0.44 : 0.53) * FS}px;height:${LH * FS}px;overflow:hidden;` +
        "-webkit-mask-image:linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0%,#000 16%,#000 84%,transparent 100%);";
      const strip = el("div", "", col);
      strip.style.cssText = "position:absolute;left:0;top:0;width:100%;text-align:center;";
      strip.innerHTML = [...Array(40)].map((_, i) => `<div style="height:${LH * FS}px">${i % 10}</div>`).join("");
      strip.style.filter = `url(#${fid})`;
      cols.push({ strip, blur: g, digit: +c, i: ci++ });
    }
    const rule = el("div", "abs", root);
    rule.style.cssText = "left:240px;width:600px;top:318px;height:3px;border-radius:2px;background:var(--ember);transform-origin:50% 50%;box-shadow:0 0 18px rgba(255,90,31,.45);";
    const sub = el("div", "abs label", root);
    sub.style.cssText += ";left:0;width:1080px;top:346px;text-align:center;font-size:21px;white-space:nowrap;";
    sub.textContent = P.sub;
    return { root, bed, cap, num, cols, rule, sub, LH: LH * FS };
  },
  frame(k, L, s) {
    if (!s.fit) {  // long caption / sub line: shrink to the frame width (defaults are far narrower: unchanged)
      s.fit = 1;
      [[s.cap, 22], [s.sub, 21]].forEach(([e, fs]) => { const r = document.createRange(); r.selectNodeContents(e);
        const w = r.getBoundingClientRect().width; if (w > 980) e.style.fontSize = (fs * 980 / w).toFixed(2) + "px"; });
    }
    const lt = k.lt;
    const ex = k.out(0.18, iCubic);
    // slam: from the lens to the plane in ~0.11 s
    const sl = clamp(lt / 0.11);
    const slE = iQuad(sl);
    const sc = lerp(2.6, 1, slE) + 0.035 * oCubic(clamp((lt - 0.3) / 0.8)) + 0.025 * Math.sin(clamp((lt - 0.11) / 0.22) * Math.PI) * (lt > 0.11 ? 1 : 0);
    fx(s.num, clamp(lt / 0.05) * (1 - ex), (1 - slE) * 14 + ex * 14,
      `translateY(${(ex * 40).toFixed(1)}px) scale(${(sc * (1 - 0.1 * ex)).toFixed(4)})`);
    // camera takes the hit
    const hit = lt - 0.11;
    if (hit > 0 && hit < 0.5) {
      const dmp = Math.exp(-hit * 11);
      L.cam({ s: 1 + 0.03 * dmp, y: 16 * Math.sin(hit * 55) * dmp, r: 0.25 * Math.sin(hit * 41) * dmp });
    }
    // odometer columns
    for (const c of s.cols) {
      const lock = 0.26 + c.i * 0.045;                 // seconds at which this column locks
      const u = clamp(lt / lock);
      const final = 30 + c.digit;
      const dist = 18 + c.i * 2;                       // digits rolled in total
      const e = 1 - Math.pow(1 - u, 3.2);
      // a small settle overshoot after lock
      const st = lt - lock, over = st > 0 ? Math.sin(st * 32) * Math.exp(-st * 18) * 0.06 : 0;
      const pos = final - dist * (1 - e) + over;
      const vel = u < 1 ? dist * 3.2 * Math.pow(1 - u, 2.2) / lock : 0;   // digits/sec
      c.strip.style.transform = `translateY(${(-pos * s.LH).toFixed(1)}px)`;
      c.blur.setAttribute("stdDeviation", `0 ${Math.min(26, vel * 0.55).toFixed(2)}`);
    }
    // caption, rule, sub
    const cp = k.env(0.3, 0.16, oExpo);
    fx(s.cap, cp, 0, `translateY(${((1 - cp) * 16).toFixed(1)}px)`);
    const rp = oExpo(clamp((lt - 0.52) / 0.3));
    s.rule.style.transform = `scaleX(${(rp * (1 - ex)).toFixed(4)})`;
    s.rule.style.opacity = (1 - ex).toFixed(3);
    const sp = k.inn(1, (p) => oCubic(clamp((p * 1 - 0.58) / 0.25)));
    fx(s.sub, sp * (1 - ex), 0, `translateY(${((1 - sp) * 14).toFixed(1)}px)`);
    fx(s.bed, k.env(0.12, 0.18));
  },
});
