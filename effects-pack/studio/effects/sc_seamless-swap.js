// Paper Roll: a fresh roll of warm sand seamless paper unrolls down behind him (keeping the studio's real light
// falloff), its curl and shadow visible, rolls on across the floor, then rolls back up to the grey-blue.
FX.def("sc_seamless-swap", {
  name: "Paper Roll", cat: "frame",
  desc: "A fresh roll of warm sand seamless paper unrolls down behind him and across the floor, its curled edge and soft shadow travelling with it while the studio light stays real, then it rolls back up to reveal the grey-blue.",
  use: "Scene or mood changes, 'new chapter' beats, before/after set changes, or switching the vibe of a talking-head reel.",
  needs: ["cut"],
  params: { colour: "#D8BE98", name: "Desert Sand", code: "N° 26" },
  pre: 0.02, post: 0.1,
  sfx: [["paper", 0.0, -16, 0], ["pv-whoosh", 0.04, -20, 0], ["pv-thump", 0.38, -18, 0], ["pv-pop2", 0.44, -21, -0.4], ["pv-reverse", 0.84, -19, 0], ["paper", 0.9, -20, 0]],
  setup(L) {
    const P = this.params;
    const imgs = new Map();
    const tag = el("div", "pill abs", L.OV);
    tag.style.cssText += "left:72px;top:392px;padding:14px 26px 14px 16px;gap:16px;";
    tag.innerHTML = `<i style="width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#EAD7BA,${P.colour} 55%,#A88A63);box-shadow:inset 0 0 0 1px rgba(110,65,38,.25);display:block"></i>
      <div><div style="font:500 20px var(--mono);letter-spacing:.18em;color:rgba(18,24,32,.66);display:flex;align-items:center;gap:10px"><span class="dot" style="width:8px;height:8px"></span>SEAMLESS · ${P.code}</div>
      <div class="serif" style="font-size:44px;line-height:1.05;color:var(--ink);margin-top:2px">${P.name.split(" ")[0]} <i>${P.name.split(" ").slice(1).join(" ")}</i></div></div>`;
    return { imgs, tag };
  },
  frame(k, L, s) {
    const P = this.params, lt = k.lt, d = k.d;
    L.cut(true);
    // luminance source = the live footage frame, so his real floor shadows stay under the chair
    const url = L.srcUrl(k.ft); L.need(url);
    let im = s.imgs.get(url);
    if (!im) { im = new Image(); im.src = url; s.imgs.set(url, im); if (s.imgs.size > 6) s.imgs.delete(s.imgs.keys().next().value); }
    // roll position (screen y of the roll centre): down 0..0.4, back up over the last 0.3 s
    const dn = clamp(lt / 0.4), up = clamp((lt - (d - 0.32)) / 0.3);
    const Y = up > 0 ? lerp(2010, -90, ioCubic(up)) : lerp(-90, 2010, ioCubic(dn));
    // the roll grows as it travels onto the floor toward the camera
    const R = 30 + clamp((Y - 1380) / 600) * 34;
    const F = k.F; s.tok = F;
    const draw = () => {
      if (s.tok !== F) return;
      const c = L.cb, top = Math.max(0, Math.min(1920, Y));
      if (top > 0) {
        c.save();
        c.beginPath(); c.rect(0, 0, 1080, top); c.clip();
        // plate luminance tinted to sand ("color" keeps the real light falloff), lifted slightly warmer
        c.drawImage(im, 0, 0, 1080, 1920);
        c.globalCompositeOperation = "color"; c.fillStyle = P.colour; c.fillRect(0, 0, 1080, top);
        c.globalCompositeOperation = "soft-light"; c.fillStyle = "rgba(216,190,152,.5)"; c.fillRect(0, 0, 1080, top);
        c.globalCompositeOperation = "source-over";
        // fresh-paper sheen from screen-left
        const g = c.createLinearGradient(0, 0, 1080, 0); g.addColorStop(0, "rgba(255,250,240,.16)"); g.addColorStop(.5, "rgba(255,250,240,0)"); g.addColorStop(1, "rgba(60,40,20,.06)");
        c.fillStyle = g; c.fillRect(0, 0, 1080, top);
        // shadow the paper throws just above the roll (curl lifts off the backdrop)
        const gs = c.createLinearGradient(0, top - R * 2.4, 0, top);
        gs.addColorStop(0, "rgba(70,48,28,0)"); gs.addColorStop(1, "rgba(70,48,28,.18)");
        c.fillStyle = gs; c.fillRect(0, top - R * 2.4, 1080, R * 2.4);
        c.restore();
      }
      if (Y > -R - 4 && Y < 1920 + R + 40) {
        c.save();
        // contact shadow below the roll on the grey-blue
        const gs2 = c.createLinearGradient(0, Y, 0, Y + R * 2.2);
        gs2.addColorStop(0, "rgba(38,56,70,.32)"); gs2.addColorStop(1, "rgba(38,56,70,0)");
        c.fillStyle = gs2; c.fillRect(0, Y, 1080, R * 2.2);
        // the roll: a cylinder lit from the upper left
        const gr = c.createLinearGradient(0, Y - R, 0, Y + R);
        gr.addColorStop(0, "#F1E3CB"); gr.addColorStop(.28, "#E3CCA8"); gr.addColorStop(.62, "#C4A67E"); gr.addColorStop(.9, "#8F7352"); gr.addColorStop(1, "#6E5538");
        c.fillStyle = gr; c.fillRect(0, Y - R, 1080, R * 2);
        // horizontal falloff on the roll + spiral edge line + specular
        const gh = c.createLinearGradient(0, 0, 1080, 0); gh.addColorStop(0, "rgba(255,255,255,.12)"); gh.addColorStop(1, "rgba(40,28,16,.14)");
        c.fillStyle = gh; c.fillRect(0, Y - R, 1080, R * 2);
        c.fillStyle = "rgba(255,248,236,.55)"; c.fillRect(0, Y - R * 0.62, 1080, Math.max(1.5, R * 0.06));
        c.fillStyle = "rgba(90,64,40,.45)"; c.fillRect(0, Y + R * 0.38, 1080, 1.5);
        c.restore();
      }
    };
    if (im.complete && im.naturalWidth) draw(); else im.decode().then(draw).catch(() => {});
    // swatch tag lands once the paper is down
    const ta = spring(lt - 0.36, 0.7, 16), to = iCubic(clamp((lt - (d - 0.36)) / 0.14));
    fx(s.tag, clamp(ta * 1.5) * (1 - to), (1 - clamp(ta * 1.3)) * 6, `translate(${((1 - ta) * -36).toFixed(1)}px,${(-to * 20).toFixed(1)}px)`);
    s.tag.style.display = lt > 0.34 ? "inline-flex" : "none";
  },
});
