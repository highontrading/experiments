// Save to Collection: the bookmark is tapped, the whole frame shrinks into a card and flies into a "Blush Edit" collection tile.
FX.def("pk_save-to-collection", {
  name: "Save to Collection", cat: "ui",
  desc: "A cream bookmark button is tapped and fills claret; the whole shot shrinks into a rounded card, arcs down and drops into the 'Blush Edit' tile of a cream collections sheet, the count ticks up and a 'Saved' toast confirms.",
  use: "'Save this for later' calls to action, outfit inspo, tips worth keeping: whenever you want viewers to hit save.",
  needs: [],
  params: { collection: "Blush Edit", count: 23 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.02, -17, 0.5], ["pv-click", 0.24, -14, 0.5], ["pv-swipe", 0.28, -19], ["pv-whoosh", 0.34, -16, -0.2], ["pv-thump", 0.7, -16, -0.3], ["pv-chime", 0.76, -19], ["pv-swipe", 0.95, -22]],
  setup(L) {
    const P = this.params;
    // a soft claret veil over the live shot while the sheet is up
    const veil = el("div", "abs", L.OV);
    veil.style.cssText = "inset:0;background:linear-gradient(180deg,rgba(110,26,49,.05),rgba(110,26,49,.28));";
    // bookmark button (right column)
    const bm = el("div", "abs", L.OV);
    bm.style.cssText = "left:836px;top:880px;width:124px;height:124px;border-radius:50%;background:linear-gradient(180deg,#FFFCF8,#F6E8E0);box-shadow:var(--shadow-sm), inset 0 1px 0 #fff;display:flex;align-items:center;justify-content:center;";
    bm.innerHTML = `<svg width="54" height="64" viewBox="0 0 54 64"><path class="bk" d="M8 6 h38 a3 3 0 0 1 3 3 v49 l-22 -14 l-22 14 v-49 a3 3 0 0 1 3 -3z" fill="none" stroke="#2A0B14" stroke-width="4.5" stroke-linejoin="round"/></svg>`;
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:836px;top:880px;width:124px;height:124px;border-radius:50%;border:3px solid rgba(142,36,64,.55);";
    // collections sheet
    const SX = 100, SY = 1036, SW = 860, SH = 524;
    const sheet = el("div", "abs", L.OV);
    sheet.style.cssText = `left:${SX}px;top:${SY}px;width:${SW}px;height:${SH}px;border-radius:40px;background:linear-gradient(180deg,#FFFBF7,#FBEFE8);box-shadow:var(--shadow), inset 0 1px 0 #fff;overflow:hidden;`;
    sheet.innerHTML = `<div style="position:absolute;left:${SW / 2 - 40}px;top:16px;width:80px;height:8px;border-radius:4px;background:rgba(42,11,20,.14)"></div>
      <div style="position:absolute;left:40px;top:52px;font:500 21px/1 var(--mono);letter-spacing:.24em;color:var(--muted)">SAVE TO</div>
      <div style="position:absolute;left:38px;top:80px;font:400 60px/1 var(--serif);color:var(--ink);letter-spacing:-.01em">Your <i style="color:var(--wine)">collections</i></div>
      <div style="position:absolute;right:40px;top:92px;font:600 26px/1 var(--sans);color:var(--wine)">+ New</div>`;
    const tiles = [P.collection, "Fit checks", "Studio days"].map((nm, i) => {
      const x = 30 + i * 275, y = 174;
      const th = el("div", "abs", sheet);
      th.style.cssText = `left:${x}px;top:${y}px;width:250px;height:250px;border-radius:24px;overflow:hidden;background:#F3E4DC;box-shadow:inset 0 0 0 1px rgba(42,11,20,.06);`;
      const img = el("div", "abs", th);
      img.style.cssText = "left:-50px;top:-90px;width:350px;height:622px;background-size:100% 100%;";
      const nmE = el("div", "abs", sheet, nm);
      nmE.style.cssText = `left:${x + 4}px;top:${y + 270}px;font:600 28px/1 var(--sans);color:var(--ink);white-space:nowrap;`;
      const cnt = el("div", "abs", sheet);
      cnt.style.cssText = `left:${x + 4}px;top:${y + 308}px;font:500 20px/1 var(--mono);letter-spacing:.16em;color:var(--muted);white-space:nowrap;`;
      cnt.textContent = `${[P.count, 41, 17][i]} SAVED`;
      return { th, img, nmE, cnt };
    });
    // the target tile: highlight ring + ember check badge
    const hi = el("div", "abs", sheet);
    hi.style.cssText = "left:26px;top:170px;width:258px;height:258px;border-radius:28px;border:4px solid #8E2440;";
    const badge = el("div", "abs", sheet);
    badge.style.cssText = "left:236px;top:186px;width:38px;height:38px;border-radius:50%;background:var(--ember);box-shadow:0 6px 14px rgba(255,90,31,.45);display:flex;align-items:center;justify-content:center;";
    badge.innerHTML = `<svg width="20" height="16" viewBox="0 0 20 16"><path d="M2 8.5 l5.2 5 L18 2.5" fill="none" stroke="#FFF7F0" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    // the flying card (the shot itself)
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;transform-origin:0 0;";
    const cimg = el("div", "abs", card);
    cimg.style.cssText = "left:0;top:0;width:1080px;height:1920px;background-size:100% 100%;transform-origin:0 0;";
    // toast
    const toast = el("div", "abs card-wine", L.OV);
    toast.style.cssText += ";left:100px;top:924px;height:84px;padding:0 34px 0 26px;border-radius:999px;display:flex;align-items:center;gap:18px;white-space:nowrap;font:600 28px/1 var(--sans);";
    toast.innerHTML = `<svg width="22" height="28" viewBox="0 0 54 64"><path d="M8 6 h38 a3 3 0 0 1 3 3 v49 l-22 -14 l-22 14 v-49 a3 3 0 0 1 3 -3z" fill="#FFF7F0"/></svg><span>Saved to <span style="font:italic 400 34px var(--serif)">${P.collection}</span></span>`;
    return { veil, bm, bk: bm.querySelector(".bk"), ring, sheet, tiles, hi, badge, card, cimg, toast, SX, SY, cnt0: tiles[0].cnt };
  },
  frame(k, L, s) {
    const lt = k.lt, P = this.params;
    const ex = k.out(0.26, ioCubic);
    const f0 = Math.min(357, Math.floor((k.t0 + 0.28) * 24 + 1e-6));
    // live shot softens under the sheet
    const back = Math.min(oCubic(clamp((lt - 0.24) / 0.3)), 1 - ex);
    L.video({ blur: 9 * back });
    fx(s.veil, back);
    // bookmark: springs in, tap at 0.24, fills claret
    const bin = spring(lt, 0.6, 18);
    const press = Math.sin(clamp((lt - 0.2) / 0.12) * Math.PI);
    const bOut = clamp((lt - 0.62) / 0.16);
    fx(s.bm, clamp(lt / 0.06) * (1 - oCubic(bOut)), 0, `scale(${(lerp(0.4, 1, bin) * (1 - 0.14 * press) * (1 - 0.3 * bOut)).toFixed(4)})`);
    const filled = lt > 0.25;
    s.bk.setAttribute("fill", filled ? "#8E2440" : "none"); s.bk.setAttribute("stroke", filled ? "#8E2440" : "#2A0B14");
    const rp = clamp((lt - 0.24) / 0.3);
    fx(s.ring, rp > 0 ? 1 - rp : 0, 0, `scale(${(1 + 0.7 * oCubic(rp)).toFixed(3)})`);
    // sheet slides up
    const su = spring(lt - 0.26, 0.82, 15);
    fx(s.sheet, clamp((lt - 0.26) / 0.06) * (1 - clamp((ex - 0.7) / 0.3)), 0, `translateY(${((1 - su) * 620 + ex * 640).toFixed(1)}px)`);
    // other tiles show earlier moments of the footage
    L.frameEl(s.tiles[1].img, 60); L.frameEl(s.tiles[2].img, 300);
    // the card: full frame -> tile thumbnail, along a gentle arc
    L.frameEl(s.cimg, f0);
    const fp = clamp((lt - 0.3) / 0.42), e = ioCubic(fp);
    const tx = s.SX + 30, ty = s.SY + 174, tw = 250, thh = 250;
    const w = lerp(1080, tw, e), h = lerp(1920, thh, e);
    const x = lerp(0, tx, e) - Math.sin(fp * Math.PI) * 70, y = lerp(0, ty, e) - Math.sin(fp * Math.PI) * 40;
    const landed = lt >= 0.72;
    if (landed) { L.frameEl(s.tiles[0].img, f0); }
    else { s.tiles[0].img.style.backgroundImage = "none"; s.tiles[0].img.dataset.f = ""; }
    vis(s.card, lt >= 0.28 && !landed);
    s.card.style.width = `${w.toFixed(1)}px`; s.card.style.height = `${h.toFixed(1)}px`;
    s.card.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(-Math.sin(fp * Math.PI) * 5).toFixed(2)}deg)`;
    s.card.style.borderRadius = `${lerp(0, 24, oCubic(fp)).toFixed(1)}px`;
    s.card.style.boxShadow = fp > 0 ? `0 ${(30 * Math.sin(fp * Math.PI) + 8).toFixed(0)}px ${(60 * Math.sin(fp * Math.PI) + 16).toFixed(0)}px rgba(110,26,49,${(0.35 * Math.min(1, fp * 4)).toFixed(2)})` : "none";
    // inner image: cover-crop, biased towards his upper body as it shrinks
    const cs = Math.max(w / 1080, h / 1920, lerp(1, 350 / 1080, e));
    const ox = (w - 1080 * cs) / 2, oy = lerp(0, -90 * (cs * 1920) / 622, e);
    s.cimg.style.transform = `translate(${ox.toFixed(1)}px,${oy.toFixed(1)}px) scale(${cs.toFixed(4)})`;
    // landing: tile bump, ring, badge, count
    const lp = clamp((lt - 0.72) / 0.3);
    const bump = landed ? 1 + 0.06 * Math.sin(lp * Math.PI) * (1 - lp) : 1;
    s.tiles[0].th.style.transform = `scale(${bump.toFixed(4)})`;
    fx(s.hi, landed ? oCubic(clamp(lp * 3)) : 0, 0, `scale(${(1.06 - 0.06 * oCubic(clamp(lp * 3))).toFixed(4)})`);
    const bs = spring(lt - 0.76, 0.5, 20);
    fx(s.badge, lt > 0.76 ? 1 : 0, 0, `scale(${bs.toFixed(4)})`);
    txt(s.cnt0, `${landed ? P.count + 1 : P.count} SAVED`);
    s.cnt0.style.color = landed ? "var(--wine)" : "var(--muted)";
    // toast drops in above the sheet
    const tp = spring(lt - 0.78, 0.7, 17);
    fx(s.toast, clamp((lt - 0.78) / 0.08) * (1 - ex), 0, `translateY(${((1 - tp) * 40 + ex * 30).toFixed(1)}px) scale(${(0.9 + 0.1 * tp).toFixed(3)})`);
  },
});
