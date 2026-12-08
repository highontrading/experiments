// Timeline: a glass NLE timeline (ruler, video tracks with live filmstrip thumbnails, waveform, music) rises in,
// clips stagger onto their tracks, and an ember playhead scrubs across while the timecode runs.
FX.def("timeline", {
  name: "Timeline", cat: "data",
  desc: "A glass editing timeline rises in: clips with real filmstrip thumbnails snap onto their tracks, a waveform draws on, and an ember playhead scrubs across as the timecode runs.",
  use: "Behind-the-scenes, 'how I edit', process or 'in the edit' moments: it makes the cut itself visible.",
  needs: [],
  params: { title: "TIMELINE · SEQ 01", titleClip: "Title", fxClip: "FX · ZOOM", music: "MUSIC · BED" },   // header label + the clip labels on V2 / A2
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -16], ["pv-pop2", 0.12, -22, -0.3], ["pv-pop3", 0.18, -22, 0], ["pv-pop", 0.24, -22, 0.3],
        ["pv-tick2", 0.3, -22], ["pv-typing", 0.36, -26], ["pv-click", 0.86, -19], ["pv-whoosh", 0.98, -20]],
  setup(L) {
    const P = this.params;
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const X0 = 60, Wd = 900, TOP = 1170, HD = 96;          // panel, track-header width
    const panel = el("div", "abs glass", L.OV);
    panel.style.cssText += `;left:${X0}px;top:${TOP}px;width:${Wd}px;height:396px;border-radius:28px;background:rgba(14,14,16,.72);overflow:hidden;`;
    const head = el("div", "abs", panel);
    head.style.cssText = "left:28px;right:28px;top:22px;height:40px;display:flex;align-items:center;justify-content:space-between;";
    head.innerHTML = `<div class="label" style="font-size:20px;color:var(--muted);display:flex;align-items:center;gap:12px"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--ivory)"></span><span class="ttl" style="white-space:nowrap">${esc(P.title)}</span></div>
      <div class="tc" style="font:500 30px var(--mono);letter-spacing:.08em;color:var(--ivory)">00:00:00:00</div>`;
    const lane = el("div", "abs", panel);   // area right of the track headers
    const LX = HD, LW = Wd - HD - 24;
    lane.style.cssText = `left:${LX}px;top:74px;width:${LW}px;height:310px;overflow:hidden;`;
    // ruler
    const ruler = el("div", "abs", lane); ruler.style.cssText = `left:0;top:0;width:${LW}px;height:40px;border-bottom:1px solid var(--hair);`;
    let rh = "";
    for (let i = 0; i <= 52; i++) { const x = i * 15.4; const big = i % 10 === 0;
      rh += `<i style="position:absolute;left:${x.toFixed(1)}px;bottom:0;width:1px;height:${big ? 16 : i % 5 === 0 ? 10 : 6}px;background:${big ? "var(--muted)" : "var(--faint)"}"></i>`;
      if (big) rh += `<span style="position:absolute;left:${(x + 6).toFixed(1)}px;top:2px;font:500 20px var(--mono);letter-spacing:.06em;color:var(--muted)">00:0${i / 10}</span>`; }
    ruler.innerHTML = rh;
    // tracks
    const tracks = [["V2", 50, 52], ["V1", 104, 92], ["A1", 206, 54], ["A2", 270, 34]];
    const hdrs = tracks.map(([n, y, h]) => { const d = el("div", "abs", panel);
      d.style.cssText = `left:28px;top:${74 + y}px;height:${h}px;width:56px;display:flex;align-items:center;font:500 20px var(--mono);letter-spacing:.12em;color:var(--muted);`;
      d.textContent = n; return d; });
    const clips = [];
    const clip = (y, h, x, w, css, html) => { const c = el("div", "abs", lane);
      c.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;border-radius:10px;overflow:hidden;${css}`; if (html) c.innerHTML = html; clips.push(c); return c; };
    // V2: titles / graphics
    clip(50, 52, 40, 230, "background:rgba(242,237,227,.14);border:1px solid rgba(242,237,227,.28);",
      `<div class="tcl" style="position:absolute;left:14px;top:10px;font:italic 400 30px var(--serif);color:var(--ivory);white-space:nowrap">${esc(P.titleClip)}</div>`);
    clip(50, 52, 420, 250, "background:rgba(242,237,227,.08);border:1px solid var(--hair);",
      `<div class="fcl" style="position:absolute;left:14px;top:13px;font:500 20px var(--mono);letter-spacing:.12em;color:var(--muted);white-space:nowrap">${esc(P.fxClip)}</div>`);
    // V1: footage clips with filmstrip thumbnails
    const thumbs = [], vclips = [];
    [[0, 250, 12], [256, 196, 96], [458, 150, 200], [614, 160, 300]].forEach(([x, w, f]) => {
      const c = clip(104, 92, x, w, "background:#0d0d0e;border:1px solid rgba(242,237,227,.3);"); c.dataset.x = x; c.dataset.w = w; vclips.push(c);
      const strip = el("div", "abs", c); strip.style.cssText = "left:0;top:0;right:0;bottom:22px;background-repeat:repeat-x;background-size:72px 128px;background-position:0 -22px;opacity:.92;";
      const nm = el("div", "abs", c); nm.style.cssText = "left:10px;bottom:2px;font:500 15px var(--mono);letter-spacing:.1em;color:var(--muted);display:none";
      const bar = el("div", "abs", c); bar.style.cssText = "left:0;right:0;bottom:0;height:22px;background:rgba(242,237,227,.1);";
      bar.innerHTML = `<span style="position:absolute;left:10px;top:1px;font:500 16px var(--mono);letter-spacing:.08em;color:rgba(242,237,227,.7)">A${String(f).padStart(3, "0")}.MOV</span>`;
      thumbs.push({ strip, f });
    });
    // A1: waveform (deterministic)
    const r = rng(77);
    const wave = (w, h, n) => { let p = `M0 ${h / 2}`; const pts = [];
      for (let i = 0; i <= n; i++) { const env = 0.25 + 0.75 * Math.abs(Math.sin(i * 0.11) * Math.sin(i * 0.037 + 1)); pts.push([i / n * w, (0.12 + r() * 0.88) * env * h / 2]); }
      return `M0 ${h / 2} ` + pts.map(([x, a]) => `L${x.toFixed(1)} ${(h / 2 - a).toFixed(1)}`).join(" ") + " " + pts.reverse().map(([x, a]) => `L${x.toFixed(1)} ${(h / 2 + a).toFixed(1)}`).join(" ") + " Z"; };
    clip(206, 54, 0, 520, "background:rgba(242,237,227,.06);border:1px solid var(--hair);",
      `<svg width="520" height="54" style="position:absolute;left:0;top:0"><path d="${wave(520, 54, 150)}" fill="rgba(242,237,227,.62)"/></svg>`);
    clip(206, 54, 526, 248, "background:rgba(242,237,227,.06);border:1px solid var(--hair);",
      `<svg width="248" height="54" style="position:absolute;left:0;top:0"><path d="${wave(248, 54, 72)}" fill="rgba(242,237,227,.62)"/></svg>`);
    // A2: music bed with volume line
    clip(270, 34, 0, 774, "background:rgba(201,164,106,.10);border:1px solid rgba(201,164,106,.28);",
      `<svg width="774" height="34" style="position:absolute;left:0;top:0"><path d="M0 29 L120 23 L600 23 L680 29 L774 29" stroke="rgba(201,164,106,.8)" stroke-width="2" fill="none"/></svg>
       <span style="position:absolute;left:140px;top:1px;font:500 16px var(--mono);letter-spacing:.1em;color:rgba(201,164,106,.85);white-space:nowrap">${esc(P.music)}</span>`);
    // playhead
    const ph = el("div", "abs", lane);
    ph.style.cssText = "left:0;top:0;width:2px;height:310px;margin-left:-1px;background:var(--ember);box-shadow:0 0 14px rgba(255,90,31,.6);";
    ph.innerHTML = `<div style="position:absolute;left:-11px;top:0;width:24px;height:30px;background:var(--ember);clip-path:polygon(0 0,100% 0,100% 62%,50% 100%,0 62%);"></div>`;
    // long labels shrink to fit their header / clip (measured on the first frame, once the web fonts are loaded;
    // the default copy is untouched)
    const fit = () => {
      const g = document.createElement("canvas").getContext("2d");
      const shrink = (e, t, font, ls, max) => { g.font = font; const w = g.measureText(String(t).toUpperCase()).width + ls * String(t).length;
        if (w > max) e.style.fontSize = (parseFloat(font.split(" ")[1]) * max / w).toFixed(1) + "px"; };
      shrink(head.querySelector(".ttl"), P.title, '500 20px "Mono"', 3.2, 540);
      g.font = 'italic 400 30px "Serif"'; const wt = g.measureText(String(P.titleClip)).width;
      if (wt > 200) panel.querySelector(".tcl").style.fontSize = (30 * 200 / wt).toFixed(1) + "px";
      shrink(panel.querySelector(".fcl"), P.fxClip, '500 20px "Mono"', 2.4, 220);
    };
    return { fit, panel, tc: head.querySelector(".tc"), clips, thumbs, ph, hdrs, LW, vclips };
  },
  frame(k, L, s) {
    if (s.fit) { s.fit(); s.fit = null; }
    const lt = k.lt, d = k.d;
    // panel rises in on a spring, drops out at the end
    const pin = spring(lt, 0.78, 15), pout = iCubic(clamp((lt - (d - 0.2)) / 0.2));
    const y = (1 - pin) * 260 + pout * 220;
    fx(s.panel, clamp(lt / 0.12) * (1 - pout), (1 - clamp(pin * 1.25)) * 10 + pout * 8, `translateY(${y.toFixed(1)}px) scale(${(0.96 + 0.04 * pin).toFixed(4)})`);
    // clips snap onto their tracks, staggered
    s.clips.forEach((c, i) => {
      const sp = spring(lt - 0.08 - i * 0.022, 0.72, 18);
      c.style.transform = `translateX(${((1 - sp) * 380).toFixed(1)}px)`;
      c.style.opacity = clamp(sp * 1.8).toFixed(3);
    });
    s.thumbs.forEach(({ strip, f }) => { const u = L.srcUrl(f); L.need(u); const bg = `url("${u}")`;
      if (strip.dataset.u !== bg) { strip.style.backgroundImage = bg; strip.dataset.u = bg; } });
    // playhead scrubs: a confident drag with a little settle
    const sc = ioCubic(clamp((lt - 0.18) / 0.78));
    const px = lerp(30, 720, sc) + 10 * Math.sin(clamp((lt - 0.18) / 0.78) * Math.PI * 3) * (1 - sc);
    s.ph.style.transform = `translateX(${px.toFixed(1)}px)`;
    s.ph.style.opacity = clamp((lt - 0.12) / 0.1).toFixed(3);
    // the clip under the playhead lights up
    s.vclips.forEach(c => { const on = lt > 0.2 && px >= +c.dataset.x && px < +c.dataset.x + +c.dataset.w;
      c.style.borderColor = on ? "rgba(242,237,227,.95)" : "rgba(242,237,227,.3)"; c.style.boxShadow = on ? "0 0 0 1px rgba(242,237,227,.6)" : "none"; });
    // timecode follows the playhead (8 s across the ruler, 24 fps)
    const secs = px / s.LW * 8.0, fr = Math.floor((secs % 1) * 24);
    txt(s.tc, `00:00:${String(Math.floor(secs)).padStart(2, "0")}:${String(fr).padStart(2, "0")}`);
    // a touch of focus on the room so the UI reads
    L.video({ filter: `brightness(${(1 - 0.14 * k.env(0.2, 0.2)).toFixed(3)})` });
  },
});
