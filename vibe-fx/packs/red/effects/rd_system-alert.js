// System Alert: a macOS-style alert drops in over the shot, a cursor glides to the default button and clicks,
// the alert dismisses and the shot answers with a soft push-in.
FX.def("rd_system-alert", {
  name: "System Alert", cat: "ui",
  desc: "A macOS-style alert in oxblood glass drops in over the shot with a monogram icon and two buttons; a cursor glides over, clicks the champagne default button, and the dialog dismisses as the shot pushes in.",
  use: "Decisions, permissions and 'are you sure?' jokes: any line you can phrase as a yes/no question the edit answers.",
  needs: [],
  params: { title: "Turn on Main Character Mode?", body: "Everyone in the room will notice.<br>This can’t be undone.", no: "Not Now", yes: "Turn On" },
  pre: 0.02, post: 0.08,
  sfx: [["pv-glass", 0.0, -17], ["pv-pop", 0.04, -16], ["pv-swipe", 0.3, -23, 0.3], ["mouse-click", 0.7, -12, 0.15], ["pv-whoosh", 0.78, -21], ["pv-glow", 0.82, -19]],
  setup(L) {
    const P = this.params;
    const dim = el("div", "abs", L.OV);
    dim.style.cssText = "inset:0;background:radial-gradient(70% 55% at 50% 62%, rgba(20,0,4,.12), rgba(20,0,4,.46));";
    const card = el("div", "abs", L.OV);
    card.style.cssText = "left:230px;width:620px;top:900px;padding:56px 44px 40px;border-radius:40px;text-align:center;" +
      "background:linear-gradient(180deg, rgba(52,14,20,.80), rgba(30,7,11,.86));border:1px solid rgba(242,237,227,.14);" +
      "backdrop-filter:blur(34px) saturate(1.3);-webkit-backdrop-filter:blur(34px) saturate(1.3);" +
      "box-shadow:0 50px 120px rgba(20,0,4,.62), 0 14px 34px rgba(20,0,4,.45), inset 0 1px 0 rgba(255,255,255,.08);transform-origin:50% 40%;";
    card.innerHTML = `
      <div style="width:132px;height:132px;margin:0 auto 34px;border-radius:32px;position:relative;
        background:linear-gradient(160deg,#FBF7EF 0%,#EDE5D6 55%,#D9CFBD 100%);
        box-shadow:0 14px 30px rgba(20,0,4,.45), inset 0 -2px 0 rgba(0,0,0,.08), inset 0 1px 0 rgba(255,255,255,.9);">
        <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:italic 400 104px/1 var(--serif);color:#0B0708;padding-top:6px">M</div>
        <div style="position:absolute;left:22px;right:22px;bottom:20px;height:2px;background:#0B0708;opacity:.85"></div>
      </div>
      <div style="font:700 38px/1.2 var(--sans);color:var(--ivory);letter-spacing:-.01em">${P.title}</div>
      <div style="font:500 27px/1.42 var(--sans);color:rgba(242,237,227,.62);margin-top:16px">${P.body}</div>
      <div style="display:flex;gap:18px;margin-top:40px">
        <div class="b0" style="flex:1;height:80px;border-radius:22px;display:flex;align-items:center;justify-content:center;font:600 30px var(--sans);color:var(--ivory);background:rgba(242,237,227,.11);box-shadow:inset 0 1px 0 rgba(255,255,255,.06)">${P.no}</div>
        <div class="b1" style="flex:1;height:80px;border-radius:22px;display:flex;align-items:center;justify-content:center;font:700 30px var(--sans);color:#1A0B0D;background:linear-gradient(180deg,#EED9AE,#E0C48E);box-shadow:0 8px 22px rgba(20,0,4,.35), inset 0 1px 0 rgba(255,255,255,.45)">${P.yes}</div>
      </div>`;
    const cur = el("div", "abs", L.OV);
    cur.style.cssText = "left:0;top:0;width:56px;height:66px;transform-origin:6px 4px;";
    cur.innerHTML = `<svg width="56" height="66" viewBox="0 0 28 33" style="filter:drop-shadow(0 8px 12px rgba(20,0,4,.55))">
      <path d="M3 2.5 L3 26 L9 20.4 L13.3 30.2 L17.6 28.3 L13.4 18.8 L21.6 18.8 Z" fill="#0B0708" stroke="#F2EDE3" stroke-width="1.7" stroke-linejoin="round"/></svg>`;
    const ring = el("div", "abs", L.OV);
    ring.style.cssText = "left:0;top:0;width:90px;height:90px;margin:-45px 0 0 -45px;border-radius:50%;border:2px solid rgba(242,237,227,.85);";
    return { dim, card, cur, ring, b1: card.querySelector(".b1") };
  },
  frame(k, L, s) {
    const lt = k.lt;
    // drop in on a spring, dismiss after the click
    const sp = spring(lt, 0.62, 15);
    const dis = ioCubic(clamp((lt - 0.76) / 0.2));
    const cy = (1 - sp) * -170 + dis * 30, sc = (0.9 + 0.1 * sp) * (1 - 0.08 * dis);
    const ca = clamp(lt / 0.1) * (1 - dis);
    fx(s.card, ca, (1 - clamp(sp * 1.4)) * 10 + dis * 8, `translateY(${cy.toFixed(1)}px) scale(${sc.toFixed(4)})`);
    vis(s.card, ca > 0.001);
    // modal dim: in with the card, out after the dismiss
    const da = Math.min(k.inn(0.22, oCubic), 1 - ioCubic(clamp((lt - 0.78) / 0.24)));
    fx(s.dim, da, 0);
    // cursor: glides in on an arc to the default button, presses, then drifts off
    const bx = 540 + 162 + 40, by = 900 + 470 - 30;        // a point inside "Turn On"
    const g = ioCubic(clamp((lt - 0.26) / 0.38));
    let x = lerp(1010, bx, g) + Math.sin(g * Math.PI) * 40, y = lerp(1700, by, g) + Math.sin(g * Math.PI) * 30;
    const off = iCubic(clamp((lt - 0.92) / 0.22));
    x += off * 120; y += off * 160;
    const press = Math.sin(clamp((lt - 0.66) / 0.12) * Math.PI);
    const curA = Math.min(clamp((lt - 0.26) / 0.1), 1 - off);
    s.cur.style.opacity = curA.toFixed(3);
    s.cur.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 - 0.12 * press).toFixed(3)})`;
    // default button: hover brighten, press darken
    const hov = clamp((lt - 0.56) / 0.1);
    s.b1.style.filter = `brightness(${(1 + 0.06 * hov - 0.16 * press).toFixed(3)})`;
    s.b1.style.transform = `scale(${(1 - 0.04 * press).toFixed(4)})`;
    // click ring
    const rp = clamp((lt - 0.7) / 0.3);
    vis(s.ring, rp > 0 && rp < 1);
    s.ring.style.transform = `translate(${(bx + 4).toFixed(1)}px,${(by + 4).toFixed(1)}px) scale(${(0.4 + oExpo(rp) * 1.2).toFixed(3)})`;
    s.ring.style.opacity = ((1 - rp) * 0.9).toFixed(3);
    // the shot answers: a soft push-in that settles back by t1
    const push = Math.sin(clamp((lt - 0.74) / (k.d - 0.74)) * Math.PI);
    const pe = ioSine(clamp((lt - 0.74) / 0.25)) * (1 - ioSine(clamp((lt - 0.99) / (k.d - 0.99))));
    L.cam({ s: 1 + 0.045 * pe });
    L.video({ filter: `brightness(${(1 + 0.06 * push).toFixed(3)})` });
  },
});
