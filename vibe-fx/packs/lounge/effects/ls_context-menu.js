// Context Menu: a long-press on the scene. The live frame lifts off as a rounded preview card over a blurred, dimmed
// room, a glass context menu springs open beside it (Copy Idea / Save / Share), "Copy Idea" is tapped (the one amber
// highlight), and the card expands back to full frame.
FX.def("ls_context-menu", {
  name: "Context Menu", cat: "ui",
  desc: "A long-press lifts the live frame out as a rounded preview card over a blurred, dimmed room; a glass context menu with hand-drawn line glyphs springs open beside it, 'Copy Idea' is tapped in lamp amber, and the card expands back to full frame.",
  use: "'Steal this idea', save-for-later and share prompts, tips worth bookmarking, or any moment you want viewers to hold on to.",
  needs: [],
  params: { items: ["Copy Idea", "Save", "Share"], pick: 0, toast: "Idea copied" },
  pre: 0.0, post: 0.08,
  sfx: [["pv-tick", 0.04, -22, 0], ["pv-thump", 0.22, -18, 0], ["pv-pop2", 0.34, -20, 0.3], ["pv-tick2", 0.42, -26, 0.3], ["pv-click", 0.6, -15, 0.3],
    ["pv-glass", 0.66, -22, 0.2], ["pv-whoosh", 0.86, -22, 0]],
  setup(L) {
    const P = this.params;
    // preview card: a full-size live frame that we transform
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;overflow:hidden;background-size:100% 100%;will-change:transform;";
    const sheen = el("div", "abs", card);
    sheen.style.cssText = "inset:0;border-radius:inherit;box-shadow:inset 0 0 0 2px rgba(246,238,223,.16);background:linear-gradient(180deg, rgba(255,240,215,.07), rgba(0,0,0,0) 30%);";
    // long-press ring (inside the card, so it travels with it)
    const touch = el("div", "abs", card);
    touch.style.cssText = "left:0;top:0;width:0;height:0;";
    touch.innerHTML = `<div class="dot" style="position:absolute;left:-46px;top:-46px;width:92px;height:92px;border-radius:50%;background:radial-gradient(circle, rgba(246,238,223,.55) 0%, rgba(246,238,223,.18) 55%, rgba(246,238,223,0) 72%);"></div>
      <svg width="160" height="160" style="position:absolute;left:-80px;top:-80px;overflow:visible"><circle class="rg" cx="80" cy="80" r="64" fill="none" stroke="#F6EEDF" stroke-width="3" stroke-linecap="round"
        stroke-dasharray="402.1 402.1" stroke-dashoffset="402.1" transform="rotate(-90 80 80)"/></svg>`;
    // the menu
    const ico = {
      copy: `<rect x="9" y="9" width="13" height="15" rx="3"/><path d="M6 19V8a3 3 0 0 1 3-3h8"/>`,
      save: `<path d="M8 4.5h14a1.5 1.5 0 0 1 1.5 1.5v20l-8.5-5.4L6.5 26V6A1.5 1.5 0 0 1 8 4.5z"/>`,
      share: `<path d="M15 3.5v15M9.5 9 15 3.5 20.5 9"/><path d="M10 13H8a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-9a2 2 0 0 0-2-2h-2"/>`,
    };
    const keys = ["copy", "save", "share"];
    const menu = el("div", "abs", L.OV);
    menu.style.cssText = "left:548px;top:1032px;width:404px;border-radius:30px;overflow:hidden;transform-origin:30% 0%;" +
      "background:rgba(36,27,20,.68);backdrop-filter:blur(26px) saturate(1.2);-webkit-backdrop-filter:blur(26px) saturate(1.2);" +
      "box-shadow:0 30px 80px rgba(12,7,3,.55), 0 8px 22px rgba(12,7,3,.35), inset 0 1px 0 rgba(255,240,215,.14);border:1px solid rgba(246,238,223,.12);";
    menu.innerHTML = `<div style="padding:18px 26px 12px;font:500 15px var(--mono);letter-spacing:.26em;color:rgba(228,213,188,.6)">THIS MOMENT · 0:08</div>` +
      P.items.map((t, i) => `<div class="row" style="position:relative;height:84px;display:flex;align-items:center;justify-content:space-between;padding:0 28px;border-top:1px solid rgba(246,238,223,.1);">
        <div class="hl" style="position:absolute;inset:6px 8px;border-radius:20px;background:#FF9A3C;opacity:0"></div>
        <span class="lb" style="position:relative;font:500 31px var(--sans);letter-spacing:-.01em;color:#F6EEDF">${t}</span>
        <svg class="ic" width="30" height="30" viewBox="0 0 30 30" style="position:relative;overflow:visible" fill="none" stroke="#E4D5BC" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ico[keys[i % 3]]}</svg></div>`).join("");
    // toast
    const toast = el("div", "abs", L.OV);
    toast.style.cssText = "left:548px;top:1350px;height:64px;padding:0 26px 0 20px;border-radius:32px;display:flex;align-items:center;gap:14px;white-space:nowrap;" +
      "background:rgba(246,238,223,.94);box-shadow:0 14px 34px rgba(12,7,3,.4);font:500 26px var(--sans);color:#1D1611;";
    toast.innerHTML = `<svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="#1D1611" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 13.5l4.6 4.5L20 8"/></svg>${P.toast}`;
    return { card, touch, dot: touch.querySelector(".dot"), rg: touch.querySelector(".rg"), menu, toast,
      rows: [...menu.querySelectorAll(".row")].map((r) => ({ r, hl: r.querySelector(".hl"), lb: r.querySelector(".lb"), ic: r.querySelector(".ic") })) };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    // timeline: hold 0-0.22, lift 0.2-0.44, menu 0.34-0.56, tap 0.6, return d-0.3 .. d-0.04
    const hold = clamp(lt / 0.22);
    const lift = spring(lt - 0.2, 0.7, 15);
    const back = ioCubic(clamp((lt - (d - 0.32)) / 0.28));
    const press = Math.sin(Math.PI * clamp(lt / 0.24)) * 0.018;            // small sink while holding
    const m = lt < 0.2 ? 0 : clamp(lift) * (1 - back);                        // 0 = full frame, 1 = preview card
    const SC = 0.5, TX = 96, TY = 374;
    const sc = lerp(1 - press, SC, m) * (1 + 0.0 * back);
    const tx = lerp(540 * (1 - sc), TX, m), ty = lerp(960 * (1 - sc), TY, m);
    const on = lt < d - 0.035;
    vis(s.card, on);
    if (on) {
      L.frameEl(s.card);
      s.card.style.transform = `translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${sc.toFixed(5)})`;
      const rad = Math.max(lerp(0, 46, clamp(m * 1.4)) / sc, press * 600);
      s.card.style.borderRadius = `${rad.toFixed(1)}px`;
      const sh = clamp(m * 1.3);
      s.card.style.boxShadow = `0 ${(60 * sh).toFixed(0)}px ${(140 * sh).toFixed(0)}px rgba(10,6,3,${(0.6 * sh).toFixed(3)}), 0 ${(14 * sh).toFixed(0)}px ${(40 * sh).toFixed(0)}px rgba(10,6,3,${(0.4 * sh).toFixed(3)})`;
    }
    // backdrop: the world blurs and dims as the card lifts
    const bd = clamp(Math.max(hold * 0.25 * (1 - back), m));
    L.video({ blur: 26 * bd, filter: `brightness(${(1 - 0.5 * bd).toFixed(3)}) saturate(${(1 - 0.25 * bd).toFixed(3)})` });
    // long-press ring at the touch point (card-local px = world px)
    const tp = [700, 1180];
    const tf = clamp(lt / 0.06) * (1 - oCubic(clamp((lt - 0.24) / 0.12)));
    s.touch.style.transform = `translate(${tp[0]}px,${tp[1]}px) scale(${(1 / Math.max(sc, 0.3)).toFixed(3)})`;
    s.touch.style.opacity = tf.toFixed(3);
    s.rg.setAttribute("stroke-dashoffset", (402.1 * (1 - oCubic(hold))).toFixed(1));
    s.dot.style.transform = `scale(${(0.7 + 0.3 * hold + 0.25 * Math.sin(lt * 30) * 0.1).toFixed(3)})`;
    // menu
    const mo = spring(lt - 0.34, 0.6, 16), mv = clamp((lt - 0.34) / 0.08) * (1 - back * 1.6);
    fx(s.menu, clamp(mv), 0, `translateY(${((1 - mo) * -26).toFixed(1)}px) scale(${lerp(0.6, 1, mo).toFixed(4)})`);
    const tap = 0.6;
    s.rows.forEach((r, i) => {
      const a = oCubic(clamp((lt - 0.38 - i * 0.04) / 0.14));
      fx(r.lb, a, 0, `translateX(${((1 - a) * 18).toFixed(1)}px)`);
      fx(r.ic, a, 0, `scale(${lerp(0.6, 1, a).toFixed(3)})`);
      if (i === P.pick) {
        const h = clamp((lt - tap) / 0.05) * (1 - clamp((lt - tap - 0.2) / 0.1));
        r.hl.style.opacity = h.toFixed(3);
        const pr = Math.sin(Math.PI * clamp((lt - tap) / 0.16));
        r.hl.style.transform = `scale(${(1 - 0.03 * pr).toFixed(4)})`;
        r.lb.style.color = h > 0.5 ? "#1D1611" : "#F6EEDF";
        r.ic.setAttribute("stroke", h > 0.5 ? "#1D1611" : "#E4D5BC");
      }
    });
    // toast
    const to = spring(lt - 0.68, 0.6, 16), tv = clamp((lt - 0.68) / 0.06) * (1 - clamp(back * 1.8));
    fx(s.toast, tv, 0, `translateY(${((1 - to) * 24).toFixed(1)}px) scale(${lerp(0.85, 1, to).toFixed(3)})`);
  },
});
