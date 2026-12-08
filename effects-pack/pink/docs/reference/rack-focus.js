// Rack Focus: focus starts on the back wall (speaker soft), then racks onto the speaker as the room melts into bokeh.
FX.def("rack-focus", {
  name: "Rack Focus", cat: "camera",
  desc: "A cinema focus pull: the room starts sharp and the speaker soft, then focus racks onto them and the background falls into creamy bokeh, with a focus reticle and distance readout.",
  use: "Reveals and 'now listen' moments: whenever attention should snap onto the speaker.",
  needs: ["cut", "plate", "head"],
  pre: 0.0, post: 0.12,
  sfx: [["pv-glass", 0.18, -18], ["pv-riser", 0.0, -26], ["pv-thump", 0.36, -14]],
  setup(L) {
    const ret = el("div", "abs", L.OV);
    ret.innerHTML = `<svg width="300" height="300" viewBox="0 0 300 300" style="position:absolute;left:-150px;top:-150px">
      <g fill="none" stroke="#F2EDE3" stroke-width="2">
        <path d="M20 70 V20 H70 M230 20 H280 V70 M280 230 V280 H230 M70 280 H20 V230"/></g>
      <circle cx="150" cy="150" r="5" fill="#FF5A1F"/></svg>`;
    const read = el("div", "abs", L.OV);
    read.style.cssText = "font:500 22px var(--mono);letter-spacing:.14em;color:var(--ivory);white-space:nowrap;";
    const bar = el("div", "abs", L.OV);
    bar.style.cssText = "left:150px;top:1490px;width:780px;height:56px;";
    bar.innerHTML = `<div style="position:absolute;left:0;right:0;top:27px;height:2px;background:var(--hair)"></div>` +
      [...Array(25)].map((_, i) => `<div style="position:absolute;left:${i * 32.5}px;top:${i % 4 ? 20 : 12}px;width:2px;height:${i % 4 ? 16 : 32}px;background:${i % 4 ? 'var(--faint)' : 'var(--muted)'}"></div>`).join("") +
      `<div class="mk" style="position:absolute;top:0;width:4px;height:56px;margin-left:-2px;background:var(--ember);box-shadow:0 0 16px var(--ember)"></div>
       <div style="position:absolute;left:0;top:64px;font:500 18px var(--mono);letter-spacing:.18em;color:var(--muted)">∞</div>
       <div style="position:absolute;right:0;top:64px;font:500 18px var(--mono);letter-spacing:.18em;color:var(--muted)">0.5 M</div>`;
    return { ret, read, bar, mk: bar.querySelector(".mk") };
  },
  frame(k, L, s) {
    const [hx, ht, hw, chin] = k.head;
    const pull = ioCubic(clamp((k.lt - 0.16) / 0.34));   // the rack
    const out = k.out(0.2, ioSine);
    const f = pull * (1 - out);                              // 0 = wall in focus, 1 = speaker in focus
    // background = clean plate (so the speaker never ghosts into the blur), speaker = cut-out
    L.video({ hide: true });
    L.plate(true, `blur(${(f * 28).toFixed(2)}px) brightness(${(1 - 0.22 * f).toFixed(3)}) saturate(${(1 - 0.2 * f).toFixed(3)})`);
    L.cut(true, { filter: `blur(${((1 - f) * 7 * (1 - out) + 0).toFixed(2)}px)` });
    if (out > 0.999) { L.video({ hide: false }); L.cut(false); L.plate(false); }
    L.cam({ s: 1 + 0.045 * f });
    // reticle: hunts on the wall then locks on the face
    const wob = (1 - pull) * Math.sin(k.lt * 22) * 6;
    const tx = lerp(hx + 250, hx, pull) + wob, ty = lerp(ht - 40, (ht + chin) / 2, pull);
    const rs = lerp(1.25, 0.62, pull) * (1 + 0.06 * Math.sin(clamp((k.lt - 0.5) / 0.12) * Math.PI));
    const ea = k.env(0.14, 0.16);
    s.ret.style.transform = `translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${rs.toFixed(3)})`;
    s.ret.style.opacity = ea.toFixed(3);
    s.ret.querySelector("g").setAttribute("stroke", pull > 0.98 ? "#FF5A1F" : "#F2EDE3");
    const dist = lerp(6.2, 1.8, pull);
    s.read.innerHTML = `<span style="color:var(--${pull > 0.98 ? 'ember' : 'muted'})">${pull > 0.98 ? '● LOCKED' : '○ FOCUS'}</span>&nbsp;&nbsp;${dist.toFixed(1)} M · T1.5`;
    s.read.style.transform = `translate(${(tx + 120 * rs).toFixed(1)}px,${(ty + 110 * rs).toFixed(1)}px)`;
    s.read.style.opacity = ea.toFixed(3);
    s.mk.style.left = (lerp(70, 620, pull)).toFixed(1) + "px";
    fx(s.bar, ea * 0.95, 0, `translateY(${((1 - ea) * 20).toFixed(1)}px)`);
  },
});
