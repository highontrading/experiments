// Profile Card: an Instagram-style profile header in cream and claret rises below him; the ember Follow button is tapped and turns to Following as the count ticks up.
FX.def("pk_profile-card", {
  name: "Profile Card", cat: "ui",
  desc: "A cream profile header card rises in front of his legs: his live face in a champagne-and-claret story ring, a gold verified seal, posts / followers / following counts and an ember Follow button that gets tapped, morphs to Following and rolls the follower count up by one.",
  use: "Follow calls-to-action, creator intros and 'who is this' moments: put a name and a follow button on the person.",
  needs: [],
  params: { name: "Blush Atelier", handle: "@blush.atelier", followers: 1204311 },
  pre: 0.02, post: 0.12,
  sfx: [["pv-swipe", 0.0, -18], ["pv-pop2", 0.16, -20], ["pv-click", 0.62, -14], ["pv-chime", 0.68, -20], ["pv-tick", 0.78, -22], ["pv-whoosh", 1.32, -22]],
  setup(L) {
    const X = 90, Y = 1090, CW = 900, CH = 440;
    const card = el("div", "abs card", L.OV);
    card.style.cssText += `;left:${X}px;top:${Y}px;width:${CW}px;height:${CH}px;border-radius:40px;`;
    // avatar: his live face in a story ring
    const ring = el("div", "abs", card);
    ring.style.cssText = "left:40px;top:40px;width:164px;height:164px;border-radius:50%;padding:6px;background:conic-gradient(from 210deg, #E2C18A, #B8894A, #8E2440, #6E1A31, #C9707F, #E2C18A);";
    const av = el("div", "abs", ring);
    av.style.cssText = "left:6px;top:6px;width:152px;height:152px;border-radius:50%;overflow:hidden;border:5px solid #FFF9F4;background:#E6A3AC;";
    const crop = 270, sc = 142 / crop;
    const face = el("div", "abs", av);
    face.style.cssText = `left:0;top:0;width:1080px;height:1920px;transform-origin:0 0;`;
    // counts
    const stats = el("div", "abs", card);
    stats.style.cssText = "left:250px;top:62px;width:610px;display:flex;justify-content:space-around;text-align:center;";
    const stat = (n, l, cls = "") => `<div><div class="${cls}" style="font:800 46px/1 var(--sans);color:var(--ink);letter-spacing:-.01em;height:50px;overflow:hidden;position:relative">${n}</div><div style="font:500 24px var(--sans);color:var(--muted);margin-top:10px">${l}</div></div>`;
    stats.innerHTML = stat("248", "posts") + stat(`<span class="fa" style="display:block">1,204,311</span><span class="fb" style="display:block">1,204,312</span>`, "followers", "fc") + stat("312", "following");
    // name, seal, handle, bio
    const id = el("div", "abs", card);
    id.style.cssText = "left:44px;top:226px;width:820px;";
    id.innerHTML = `<div style="display:flex;align-items:center;gap:14px">
        <div style="font:400 54px/1 var(--serif);color:var(--ink);letter-spacing:-.01em">Blush <i style="color:var(--wine)">Atelier</i></div>
        <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 1.5l2.2 1.7 2.8-.3 1.1 2.6 2.6 1.1-.3 2.8 1.7 2.2-1.7 2.2.3 2.8-2.6 1.1-1.1 2.6-2.8-.3L12 22.5l-2.2-1.7-2.8.3-1.1-2.6-2.6-1.1.3-2.8L1.9 12l1.7-2.2-.3-2.8 2.6-1.1L7 3.3l2.8.3z" fill="#B8894A"/><path d="M7.6 12.3l3 3 5.8-6.2" fill="none" stroke="#FFF7F0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <div style="font:500 22px var(--mono);letter-spacing:.14em;color:var(--muted);margin-left:6px">@BLUSH.ATELIER</div></div>
      <div style="font:500 28px/1.35 var(--sans);color:rgba(42,11,20,.72);margin-top:14px">Soft light, sharp tailoring. Studio on blush paper · Paris</div>`;
    // buttons
    const row = el("div", "abs", card);
    row.style.cssText = "left:40px;top:350px;width:820px;height:66px;display:flex;gap:14px;";
    row.innerHTML = `<div class="fol" style="flex:1.3;border-radius:18px;display:flex;align-items:center;justify-content:center;gap:10px;font:700 30px var(--sans);position:relative;overflow:hidden">
        <span class="lb">Follow</span><div class="rip" style="position:absolute;left:50%;top:50%;width:40px;height:40px;margin:-20px;border-radius:50%;background:rgba(255,247,240,.6)"></div></div>
      <div style="flex:1;border-radius:18px;background:#F3E4DC;display:flex;align-items:center;justify-content:center;font:700 30px var(--sans);color:var(--ink)">Message</div>
      <div style="width:66px;border-radius:18px;background:#F3E4DC;display:flex;align-items:center;justify-content:center"><svg width="26" height="26" viewBox="0 0 24 24"><path d="M5 9l7 7 7-7" fill="none" stroke="#2A0B14" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
    // touch point
    const touch = el("div", "abs", L.OV);
    touch.style.cssText = "left:-34px;top:-34px;width:68px;height:68px;border-radius:50%;background:rgba(255,247,240,.55);border:3px solid rgba(110,26,49,.55);box-shadow:0 8px 20px rgba(110,26,49,.25);";
    const q = (c) => card.querySelector(c);
    return { card, face, sc, crop, fol: q(".fol"), lb: q(".fol .lb"), rip: q(".rip"), fa: q(".fa"), fb: q(".fb"), touch, X, Y };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const [hx, ht, , chin] = k.head;
    L.frameEl(s.face);
    const fy = (ht + chin) / 2;
    s.face.style.transform = `scale(${s.sc.toFixed(5)}) translate(${(-(hx - s.crop / 2)).toFixed(1)}px, ${(-(fy - s.crop / 2 + 8)).toFixed(1)}px)`;
    // card rises on a spring, leaves downward
    const sp = spring(lt, 0.74, 13), ex = k.out(0.22, iCubic);
    fx(s.card, Math.min(clamp(lt / 0.08), 1 - clamp((ex - 0.5) / 0.5)), ex * 4, `translateY(${((1 - sp) * 420 + ex * 300).toFixed(1)}px) scale(${(0.96 + 0.04 * sp).toFixed(4)})`);
    // tap on Follow
    const T = 0.62, tapped = lt >= T;
    const bx = s.X + 40 + 0.565 * 820 * 0.5, by = s.Y + 350 + 33;
    const tin = oCubic(clamp((lt - 0.34) / 0.26));
    const press = Math.sin(clamp((lt - (T - 0.04)) / 0.14) * Math.PI);
    const tx = lerp(bx + 260, bx, tin), ty = lerp(by + 240, by, tin);
    s.touch.style.transform = `translate(${tx.toFixed(1)}px,${(ty + (1 - sp) * 420).toFixed(1)}px) scale(${(1 - 0.22 * press).toFixed(3)})`;
    s.touch.style.opacity = (Math.min(clamp((lt - 0.34) / 0.1), 1 - clamp((lt - 0.82) / 0.14))).toFixed(3);
    s.fol.style.transform = `scale(${(1 - 0.05 * press).toFixed(3)})`;
    s.fol.style.background = tapped ? "#F3E4DC" : "#FF5A1F";
    s.fol.style.color = tapped ? "var(--ink)" : "#FFFFFF";
    s.lb.textContent = tapped ? "Following ✓" : "Follow";
    const rp = clamp((lt - T) / 0.3);
    s.rip.style.transform = `scale(${(1 + 14 * oCubic(rp)).toFixed(3)})`;
    s.rip.style.opacity = (tapped ? 0.7 * (1 - rp) : 0).toFixed(3);
    s.rip.style.background = "rgba(255,90,31,.35)";
    // follower count rolls up by one
    const roll = ioCubic(clamp((lt - 0.72) / 0.22));
    const y = -50 * roll;
    s.fa.style.transform = `translateY(${y.toFixed(1)}px)`; s.fb.style.transform = `translateY(${y.toFixed(1)}px)`;
  },
});
