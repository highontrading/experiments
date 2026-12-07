// Notification Stack: glass iOS-style banners drop in one after another, each new one pushing the pile down;
// older banners tuck underneath into a collapsed stack. App icons are drawn in the house palette.
FX.def("notification-stack", {
  name: "Notification Stack", cat: "ui",
  desc: "Frosted-glass notification banners drop in one after another with palette-drawn app icons, each new arrival pushing the pile down until the oldest tuck into a collapsed stack.",
  use: "Results, social proof and 'my phone won't stop' moments: payments, messages, followers or renders landing in quick succession.",
  needs: [],
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.04, -16, 0.1], ["pv-pop2", 0.24, -17, -0.1], ["pv-pop3", 0.44, -17, 0.15], ["pv-pop", 0.64, -18, -0.15], ["pv-whoosh", 1.0, -24]],
  setup(L) {
    const spark = (c) => `<path d="M12 2C12 7.5 16.5 12 22 12 16.5 12 12 16.5 12 22 12 16.5 7.5 12 2 12 7.5 12 12 7.5 12 2Z" fill="${c}"/>`;
    const icons = [
      // messages: ivory speech bubble on graphite
      `<div style="background:linear-gradient(160deg,#2A2A2E,#151517)"><svg width="50" height="50" viewBox="0 0 24 24"><path d="M12 4C7 4 3.5 7 3.5 10.8c0 2.2 1.2 4.1 3.1 5.3L6 19.6l3.6-2.1c.8.2 1.6.3 2.4.3 5 0 8.5-3 8.5-6.9S17 4 12 4Z" fill="#F2EDE3"/></svg></div>`,
      // vibe fx: ember tile with an ivory sparkle
      `<div style="background:linear-gradient(160deg,#FF7A45,#FF5A1F 60%,#E24A12)"><svg width="46" height="46" viewBox="0 0 24 24">${spark("#FFF6EE")}</svg></div>`,
      // bank: ivory tile with an ink serif monogram
      `<div style="background:linear-gradient(160deg,#F7F3EA,#DCD5C7)"><span style="font:400 54px var(--serif);color:#0A0A0B;line-height:1;margin-top:4px">N</span></div>`,
      // followers: ink tile with an ivory outline heart
      `<div style="background:#0E0E10;border:1.5px solid rgba(242,237,227,.22)"><svg width="46" height="46" viewBox="0 0 24 22"><path d="M12 20s-8-5-9.8-10C1.2 6.8 3.2 3 6.8 3c2.2 0 3.6 1.2 5.2 3.2C13.6 4.2 15 3 17.2 3c3.6 0 5.6 3.8 4.6 7C20 15 12 20 12 20z" fill="none" stroke="#F2EDE3" stroke-width="1.8"/></svg></div>`,
    ];
    const data = [
      ["MESSAGES", "Ava Laurent", "this edit is unreal. who made it?"],
      ["VIBE FX", "Render complete", "reel_04_final.mp4 · 15 s · 4K"],
      ["NORD BANK", "Payment received", "+ $4,800.00 from Studio Nord"],
      ["FOLLOWERS", "+1,204 new followers", "since your last post"],
    ];
    const items = data.map(([app, title, body], i) => {
      const b = el("div", "abs glass", L.OV);
      b.style.cssText += ";left:90px;width:870px;height:132px;top:0;border-radius:34px;display:flex;align-items:center;gap:24px;padding:0 30px 0 24px;background:rgba(22,22,25,.66);transform-origin:50% 0;";
      b.innerHTML = `<div class="ic" style="flex:none;width:84px;height:84px;border-radius:22px;overflow:hidden;box-shadow:0 6px 16px rgba(0,0,0,.35)">${icons[i]}</div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;justify-content:space-between;align-items:baseline">
            <span style="font:500 20px var(--mono);letter-spacing:.16em;color:var(--muted)">${app}</span>
            <span style="font:500 20px var(--mono);letter-spacing:.1em;color:var(--faint)">NOW</span></div>
          <div style="font:600 32px var(--sans);color:var(--ivory);margin-top:4px;white-space:nowrap;letter-spacing:-.005em">${title}</div>
          <div style="font:500 27px var(--sans);color:var(--bone);opacity:.72;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${body}</div></div>`;
      const ic = b.querySelector(".ic > div"); ic.style.cssText += ";width:100%;height:100%;display:flex;align-items:center;justify-content:center;border-radius:22px;";
      b.style.zIndex = 10 + i;
      return b;
    });
    return { items };
  },
  frame(k, L, s) {
    const lt = k.lt;
    const arr = [0.04, 0.24, 0.44, 0.64];
    const Y0 = 1100, GAP = 150;
    const ex = k.t > k.t1 - 0.2 ? clamp((k.t - (k.t1 - 0.2)) / 0.2) : 0;
    s.items.forEach((b, i) => {
      const e = spring(lt - arr[i], 0.68, 16);
      if (lt < arr[i]) { b.style.opacity = 0; return; }
      // rank = how many banners arrived after this one (continuous)
      let rank = 0; for (let j = i + 1; j < arr.length; j++) rank += spring(lt - arr[j], 0.74, 15);
      let y, sc, op, dim;
      if (rank <= 2) { y = Y0 + rank * GAP; sc = 1; op = 1; dim = 0; }
      else { const r = rank - 2; y = Y0 + 2 * GAP + r * 26; sc = 1 - 0.06 * r; op = 1 - 0.35 * r; dim = r; }
      y += (1 - e) * -110;
      sc *= 0.92 + 0.08 * e;
      // exit: the stack drops away with a short stagger, newest last
      const xe = iCubic(clamp(ex * 1.4 - (3 - i) * 0.1));
      y += xe * 90;
      b.style.transform = `translateY(${y.toFixed(1)}px) scale(${sc.toFixed(4)})`;
      b.style.opacity = (clamp(e * 2.2) * op * (1 - xe)).toFixed(3);
      b.style.filter = `blur(${((1 - clamp(e * 1.6)) * 8 + xe * 6).toFixed(2)}px) brightness(${(1 - 0.25 * dim).toFixed(3)})`;
    });
  },
});
