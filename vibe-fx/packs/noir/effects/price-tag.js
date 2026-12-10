// Price Tag: a heavy ivory hang tag drops on its cord from his shirt hem, swings and twists with damped pendulum physics, the price rolls in.
FX.def("price-tag", {
  name: "Price Tag", cat: "data",
  desc: "A heavy ivory hang tag drops on its cord from their shirt hem, bounces, swings and twists like real card stock while the price rolls up on an odometer, then the cord lets go.",
  use: "Fashion, product and 'what it costs' moments: outfit breakdowns, drops, pricing reveals.",
  needs: ["head"],
  params: { brand: "MAISON", item: "Oversized Tee", detail: "IVORY · 280 GSM", price: 420, currency: "€", season: "FW26" },   // price: digits roll, other characters (e.g. ".") stay put
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -18], ["pv-pop2", 0.2, -15], ["paper", 0.24, -20], ["pv-tick", 0.3, -22], ["pv-tick2", 0.44, -22], ["pv-chime", 0.62, -19], ["pv-whoosh", 1.02, -20]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const rig = el("div", "abs", L.IF);
    rig.style.cssText = "left:0;top:0;width:0;height:0;transform-origin:0 0;";
    const knot = el("div", "abs", L.IF);
    knot.style.cssText = "width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#bdb6aa 55%,#6d675e);box-shadow:0 2px 6px rgba(0,0,0,.6);";
    const cord = el("div", "abs", rig);
    cord.style.cssText = "left:-1.5px;top:0;width:3px;border-radius:2px;background:linear-gradient(90deg,#8f887c,#efe8dc 50%,#9a9387);box-shadow:3px 6px 6px rgba(0,0,0,.35);transform-origin:50% 0;";
    const tag = el("div", "abs", rig);
    tag.style.cssText = "left:-128px;top:0;width:256px;height:372px;transform-origin:50% 22px;";
    const W0 = 256, H0 = 372, c = 34;
    const clip = `polygon(${c}px 0, ${W0 - c}px 0, ${W0}px ${c}px, ${W0}px ${H0 - 10}px, ${W0 - 10}px ${H0}px, 10px ${H0}px, 0 ${H0 - 10}px, 0 ${c}px)`;
    tag.innerHTML = `
      <div class="sh" style="position:absolute;left:0;top:0;width:${W0}px;height:${H0}px;clip-path:${clip};background:rgba(0,0,0,.55);filter:blur(14px);transform:translate(18px,26px)"></div>
      <div class="face" style="position:absolute;left:0;top:0;width:${W0}px;height:${H0}px;clip-path:${clip};
        background:linear-gradient(160deg,#FBF7EF 0%,#F2EDE3 45%,#E3DCCF 100%);color:#0A0A0B;">
        <div class="lit" style="position:absolute;inset:0;background:linear-gradient(120deg,rgba(255,255,255,.0) 30%,rgba(255,255,255,.45) 48%,rgba(255,255,255,0) 62%);"></div>
        <div style="position:absolute;left:0;right:0;top:58px;text-align:center;font:700 20px var(--mono);letter-spacing:.42em;padding-left:.42em" class="fb">${esc(P.brand)}</div>
        <div style="position:absolute;left:28px;right:28px;top:94px;height:1px;background:rgba(10,10,11,.22)"></div>
        <div style="position:absolute;left:0;right:0;top:108px;text-align:center;font:italic 400 34px var(--serif);color:#2a2826" class="fi">${esc(P.item)}</div>
        <div style="position:absolute;left:0;right:0;top:150px;text-align:center;font:500 20px var(--mono);letter-spacing:.14em;color:rgba(10,10,11,.5)" class="fd">${esc(P.detail)}</div>
        <div class="pr" style="position:absolute;left:0;right:0;top:192px;height:96px;display:flex;justify-content:center;align-items:flex-start;font:400 92px/96px var(--serif);letter-spacing:-.01em">
          <span class="cu" style="font-size:52px;line-height:70px;margin-right:6px">${esc(P.currency)}</span><div class="od" style="position:relative;display:flex;height:96px;overflow:hidden;clip-path:inset(0);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 18%,#000 82%,transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 18%,#000 82%,transparent 100%)"></div></div>
        <div style="position:absolute;left:28px;right:28px;top:304px;display:flex;justify-content:space-between;align-items:center;font:500 20px var(--mono);letter-spacing:.12em;color:rgba(10,10,11,.55)">
          <span><span style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#FF5A1F;margin-right:8px;vertical-align:1px"></span>${esc(P.season)}</span>
          <span class="bc" style="display:flex;gap:2px;height:24px;align-items:stretch"></span></div>
      </div>
      <div style="position:absolute;left:${W0 / 2 - 15}px;top:7px;width:30px;height:30px;border-radius:50%;
        background:radial-gradient(circle,#0b0b0c 0 7px,#d8d2c6 8px,#8d877d 11px,#f4efe6 13px,#77716a 15px);box-shadow:0 1px 2px rgba(0,0,0,.5)"></div>`;
    // barcode
    const bc = tag.querySelector(".bc"), r = rng(77);
    for (let i = 0; i < 18; i++) { const b = el("i", "", bc); b.style.cssText = `display:block;width:${1 + Math.floor(r() * 3)}px;background:#0A0A0B;opacity:.8`; }
    // odometer digits for the price (non-digits are static characters)
    const od = tag.querySelector(".od"), chars = [...String(P.price)], digits = chars.map(ch => /[0-9]/.test(ch) ? +ch : null);
    const cols = digits.map((dg, i) => { const col = el("div", "", od); col.style.cssText = "display:flex;flex-direction:column;flex:none;height:96px;";
      if (dg === null) { const s = el("div", "", col); s.textContent = chars[i]; s.style.cssText = "height:96px;line-height:96px;text-align:center;white-space:pre"; return col; }
      for (let n = 0; n <= 19; n++) { const s = el("div", "", col, String(n % 10)); s.style.cssText = "height:96px;line-height:96px;text-align:center;width:.56em"; } return col; });
    return { rig, knot, cord, tag, face: tag.querySelector(".face"), sh: tag.querySelector(".sh"), lit: tag.querySelector(".lit"), cols, digits,
      od, pr: tag.querySelector(".pr"), cu: tag.querySelector(".cu"), stg: digits.length > 3 ? 0.14 / (digits.length - 1) : 0.07, fits: [[".fb", 20], [".fi", 34], [".fd", 20]].map(([c, px]) => [tag.querySelector(c), px]), fit: 0 };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    if (!s.fit && s.od.offsetWidth) {   // long text / long prices shrink to fit the tag (measured once fonts are loaded); defaults untouched
      s.fit = 1;
      const meas = (e) => { const cs = getComputedStyle(e), m = el("span", "", e); m.textContent = e.textContent;
        m.style.cssText = `position:absolute;visibility:hidden;white-space:nowrap;font:${cs.font};letter-spacing:${cs.letterSpacing}`; const w = m.offsetWidth; m.remove(); return w; };
      s.fits.forEach(([e, px]) => { const w = meas(e); if (w > 230) e.style.fontSize = `${(px * 230 / w).toFixed(1)}px`; });
      const pw = s.cu.offsetWidth + 6 + s.od.scrollWidth;
      if (pw > 224) { const sc = 224 / pw; s.od.style.flex = "none"; s.pr.style.transformOrigin = "50% 0"; s.pr.style.transform = `scale(${sc.toFixed(4)})`; }
    }
    const [cx] = k.head;
    const ax = cx + 128, ay = 1208;            // attach point on the shirt hem
    // cord length: drops with an elastic bounce
    const drop = spring(lt - 0.02, 0.42, 15);
    const Lc = 18 + 44 * drop;
    // pendulum swing + card twist (damped), excited by the drop
    const ts = Math.max(0, lt - 0.06);
    const th = 26 * Math.exp(-2.1 * ts) * Math.cos(7.4 * ts + 0.25) + 4 * Math.exp(-1.2 * ts) * Math.sin(3.1 * ts);
    const tw = 34 * Math.exp(-2.6 * ts) * Math.sin(11.5 * ts + 0.6);
    // exit: the cord lets go and the tag falls away
    const fall = clamp((lt - (d - 0.2)) / 0.2);
    const fy = 900 * fall * fall, frot = 24 * iQuad(fall);
    const op = Math.min(clamp(lt / 0.06), 1 - clamp((fall - 0.35) / 0.65));
    s.rig.style.transform = `translate(${ax.toFixed(1)}px,${(ay).toFixed(1)}px) rotate(${th.toFixed(2)}deg)`;
    s.cord.style.height = (Lc * (1 - fall)).toFixed(1) + "px";
    const sc = 0.7 + 0.3 * oBack(clamp(lt / 0.24), 1.6);
    const twc = Math.cos(tw * Math.PI / 180);
    s.tag.style.transform = `translateY(${(Lc - 22 + fy).toFixed(1)}px) rotate(${frot.toFixed(2)}deg) scale(${(sc * twc).toFixed(4)},${sc.toFixed(4)})`;
    s.tag.style.opacity = op.toFixed(3);
    s.tag.style.filter = fall > 0.02 ? `blur(${(fall * 6).toFixed(2)}px)` : "none";
    s.cord.style.opacity = (Math.min(clamp(lt / 0.06), 1 - fall)).toFixed(3);
    // light catches the card as it twists
    s.lit.style.opacity = clamp(0.3 + tw / 40).toFixed(3);
    s.face.style.filter = `brightness(${(0.9 + 0.1 * twc + 0.04 * Math.sin(tw / 20)).toFixed(3)})`;
    s.sh.style.transform = `translate(${(18 - th * 0.6).toFixed(1)}px,26px)`;
    s.knot.style.transform = `translate(${ax.toFixed(1)}px,${ay.toFixed(1)}px)`;
    s.knot.style.opacity = (Math.min(clamp(lt / 0.06), 1 - fall)).toFixed(3);
    // odometer: digits roll from 0 to the price, staggered, landing with a soft overshoot
    s.cols.forEach((col, i) => {
      if (s.digits[i] === null) return;
      const p = clamp((lt - 0.2 - i * s.stg) / 0.32);
      const e = oBack(p, 1.2);
      const target = 10 + s.digits[i];
      col.style.transform = `translateY(${(-e * target * 96).toFixed(1)}px)`;
      col.style.filter = p > 0 && p < 0.8 ? `blur(${(Math.sin(p * Math.PI) * 1.6).toFixed(2)}px)` : "none";
    });
  },
});
