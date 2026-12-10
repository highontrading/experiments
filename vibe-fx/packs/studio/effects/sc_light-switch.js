// Light Switch: a paper-white wall switch mounts itself on the backdrop; the toggle flips on its own and the studio
// drops into a moody blue night (he keeps a soft cool key light), a copper locator dot glows, then it flips back.
FX.def("sc_light-switch", {
  name: "Light Switch", cat: "ui",
  desc: "A paper-white wall switch mounts itself on the backdrop beside him; the toggle flips on its own and the whole studio drops into a moody blue night with a soft cool key light on him and a glowing copper locator dot, then flips back to daylight.",
  use: "Mood changes, 'lights out', before/after lighting comparisons or a dramatic beat in the middle of a talk.",
  needs: ["head"],
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -19, -0.4], ["pv-click", 0.28, -12, -0.4], ["pv-pad", 0.32, -20], ["pv-click", 0.8, -13, -0.4], ["pv-shimmer", 0.84, -21]],
  setup(L) {
    const X = 132, Y = 560;
    const sw = el("div", "abs", L.OV);
    sw.style.cssText = `left:${X}px;top:${Y}px;width:150px;height:230px;`;
    sw.innerHTML = `
      <div class="pl" style="position:absolute;inset:0;border-radius:20px;background:linear-gradient(160deg,#FFFFFF 0%,#F2F4F4 60%,#E1E6E9 100%);
        box-shadow:14px 22px 34px rgba(38,56,70,.28),3px 5px 8px rgba(38,56,70,.18),inset 0 1px 0 #fff,inset -2px -3px 4px rgba(38,56,70,.08)"></div>
      <div style="position:absolute;left:50%;top:26px;transform:translateX(-50%);font:500 20px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.6)">ON</div>
      <div style="position:absolute;left:50%;bottom:24px;transform:translateX(-50%);font:500 20px var(--mono);letter-spacing:.2em;color:rgba(18,24,32,.6)">OFF</div>
      <div style="position:absolute;left:47px;top:87px;width:56px;height:56px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#FFFFFF,#D3DADE);box-shadow:inset 0 -2px 4px rgba(38,56,70,.2),0 2px 4px rgba(38,56,70,.25)"></div>
      <div class="lv" style="position:absolute;left:66px;top:51px;width:18px;height:64px;border-radius:9px;transform-origin:9px 64px;
        background:linear-gradient(90deg,#AEB8BF,#F7F9FA 40%,#C9D1D6 70%,#8E9AA3);box-shadow:3px 6px 8px rgba(38,56,70,.3)"></div>
      <div class="tint" style="position:absolute;inset:0;border-radius:20px;mix-blend-mode:multiply;opacity:0;background:linear-gradient(160deg,#5D7BA6,#2B4366)"></div>
      <div class="loc" style="position:absolute;right:18px;top:18px;width:12px;height:12px;border-radius:50%;background:var(--copper);opacity:.35"></div>`;
    // night overlay (in front of everything in the world): blue multiply + a soft key pool on him
    const night = el("div", "abs", L.IF);
    night.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:multiply;";
    const glow = el("div", "abs", L.IF);
    glow.style.cssText = "left:0;top:0;width:1080px;height:1920px;mix-blend-mode:screen;";
    // light replica of the HUD for the dark moment
    const it = L.item, C = window.CFG || {}, n = (C.reel && C.reel.items) ? C.reel.items.length : 10, vol = C.reel ? C.reel.vol : "";
    const catn = (C.categories || {})[it.cat] || it.cat;
    const hud = el("div", "abs", L.OV);
    hud.style.cssText = "left:0;top:0;width:1080px;height:360px;";
    const w = it.name.split(" ");
    hud.innerHTML = `<div class="bar" style="position:absolute;left:72px;right:72px;top:132px;height:3px;display:flex;gap:6px">${Array.from({ length: n }, () => `<i style="flex:1;height:3px;border-radius:2px;background:rgba(245,247,246,.2);position:relative;overflow:hidden"><b style="position:absolute;inset:0;background:#F5F7F6;transform-origin:0 50%"></b></i>`).join("")}</div>
      <div style="position:absolute;left:72px;top:160px;font:700 22px var(--mono);letter-spacing:.28em;color:#F5F7F6;display:flex;align-items:center;gap:14px"><span class="dot"></span>VIBE FX</div>
      <div class="cnt" style="position:absolute;right:72px;top:160px;font:500 22px var(--mono);letter-spacing:.2em;color:rgba(245,247,246,.66)"></div>
      <div style="position:absolute;left:66px;top:196px;font:400 96px/116px var(--serif);color:#F5F7F6;letter-spacing:-.015em;white-space:nowrap">${w.slice(0, -1).join(" ")} <i>${w[w.length - 1]}</i></div>
      <div class="cat" style="position:absolute;left:72px;top:316px;font:500 22px var(--mono);letter-spacing:.24em;color:#D9B98A;text-transform:uppercase"></div>`;
    const segs = [...hud.querySelectorAll(".bar b")];
    return { sw, lv: sw.querySelector(".lv"), loc: sw.querySelector(".loc"), tint: sw.querySelector(".tint"), night, glow, hud, segs, cnt: hud.querySelector(".cnt"), cat: hud.querySelector(".cat"), n, vol, catn };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const ent = spring(lt, 0.6, 16), ex = iCubic(clamp((lt - (d - 0.16)) / 0.16));
    fx(s.sw, clamp(lt / 0.08) * (1 - ex), ex * 4, `translateY(${((1 - ent) * 30 + ex * 14).toFixed(1)}px) scale(${(0.9 + 0.1 * clamp(ent, 0, 1.1)).toFixed(4)})`);
    // toggle: up (on) -> down at 0.28 -> up at 0.80
    const f1 = clamp((lt - 0.28) / 0.07), f2 = clamp((lt - 0.8) / 0.07);
    const lv = (f2 > 0 ? 1 - oBack(f2, 2) : oBack(f1, 2));          // 0 = up, 1 = down
    s.lv.style.transform = `scaleY(${(1 - 2 * lv).toFixed(3)})`;
    // darkness envelope with a tiny flicker on the way down
    const dn = clamp((lt - 0.3) / 0.12), up = clamp((lt - 0.82) / 0.12);
    let dark = oCubic(dn) * (1 - ioCubic(up));
    if (dn > 0 && dn < 1) dark *= 0.85 + 0.15 * Math.sin(dn * 40);
    if (dark > 0.002) {
      const [hx, ht] = k.head, cy = ht + 420;
      s.night.style.background = `radial-gradient(520px 760px at ${hx - 40}px ${cy}px, rgba(120,150,190,${(dark).toFixed(3)}) 0%, rgba(40,64,104,${dark.toFixed(3)}) 55%, rgba(22,36,62,${dark.toFixed(3)}) 100%)`;
      s.night.style.opacity = 1;
      s.glow.style.background = `radial-gradient(340px 520px at ${hx - 120}px ${ht + 250}px, rgba(120,160,210,${(0.22 * dark).toFixed(3)}), rgba(120,160,210,0) 70%)`;
      s.glow.style.opacity = 1;
      L.video({ filter: `brightness(${(1 - 0.18 * dark).toFixed(3)}) contrast(${(1 + 0.12 * dark).toFixed(3)}) saturate(${(1 - 0.35 * dark).toFixed(3)})` });
      L.grade({ vignette: 1 + 1.4 * dark });
      if (dark > 0.4) L.wm(true);
    } else { s.night.style.opacity = 0; s.glow.style.opacity = 0; }
    // HUD: swap to the light replica while the room is dark
    s.hud.style.opacity = clamp((dark - 0.25) / 0.35).toFixed(3);
    if (dark > 0.6) L.hud(false);
    s.segs.forEach((b, i) => b.style.transform = `scaleX(${i < k.idx ? 1 : i === k.idx ? k.p.toFixed(4) : 0})`);
    s.cnt.innerHTML = `VOL.${s.vol} — <b style="color:#F5F7F6">${String(k.idx + 1).padStart(2, "0")}</b> / ${String(s.n).padStart(2, "0")}`;
    txt(s.cat, `${String(k.idx + 1).padStart(2, "0")} · ${s.catn}`);
    s.tint.style.opacity = (0.92 * dark).toFixed(3);
    // copper locator glows in the dark
    s.loc.style.opacity = (0.35 + 0.65 * dark).toFixed(3);
    s.loc.style.boxShadow = `0 0 ${(18 * dark).toFixed(1)}px rgba(214,140,80,${(0.9 * dark).toFixed(3)})`;
  },
});
