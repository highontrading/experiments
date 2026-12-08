// Deboss: a heavy invisible die presses a word into the red paper behind him; the letters sink in as blind-debossed channels while a raking light slides across them.
FX.def("rd_deboss", {
  name: "Deboss", cat: "text",
  desc: "A word is pressed into the red paper wall behind him like a blind deboss on a luxury box: the die thumps in, the letters sink as shaded channels with a lit lower lip, and a raking light glides across the impression.",
  use: "Brand names, one-word themes and titles that should feel tactile and expensive rather than printed on top.",
  needs: ["cut"],
  params: { word: "NOIR", note: "Blind deboss|Nº 03 · 600 GSM" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -22], ["pv-thump", 0.15, -11], ["paper", 0.17, -20], ["pv-glow", 0.34, -22], ["pv-reverse", 0.98, -24]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.IB);
    wrap.style.cssText = "left:0;top:0;width:1080px;height:1920px;";
    // one word, four stacked copies: the soft cast shadow inside the channel (top-left), the lit lower lip, the floor, the raking light
    const base = "position:absolute;left:0;width:1080px;top:366px;text-align:center;white-space:nowrap;font:400 300px/1 var(--serif);letter-spacing:.2em;text-indent:.2em;";
    const mk = (css) => { const d = el("div", "", wrap); d.style.cssText = base + css; d.textContent = P.word; return d; };
    const lip = mk("color:rgba(255,196,196,.38);");                 // lower lip catching light
    const shade = mk("color:rgba(22,0,4,.62);");                    // shadow wall of the channel
    const floor = mk("color:#C08C93;mix-blend-mode:multiply;");     // the pressed floor, a touch darker than the paper
    const rake = mk("color:transparent;background:linear-gradient(100deg,transparent 0%,transparent 40%,rgba(255,226,214,.34) 50%,transparent 60%,transparent 100%);-webkit-background-clip:text;background-clip:text;background-size:2160px 100%;mix-blend-mode:screen;");
    // the paper around the impression gets a faint pressure halo (the die compresses a margin)
    const halo = el("div", "abs", wrap);
    halo.style.cssText = "left:60px;top:352px;width:960px;height:330px;border-radius:24px;background:radial-gradient(60% 60% at 50% 50%,rgba(20,0,4,.16),rgba(20,0,4,0) 70%);";
    // spec note at the left wall
    const [n1, n2] = P.note.split("|");
    const note = el("div", "abs", L.OV);
    note.style.cssText = "left:72px;top:1420px;white-space:nowrap;";
    note.innerHTML = `<div style="width:56px;height:1px;background:var(--ivory);margin-bottom:20px"></div>
      <div style="font:italic 400 54px/1 var(--serif);color:var(--ivory)">${n1}</div>
      <div style="margin-top:14px;font:500 21px/1 var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--muted)"><span style="color:var(--champagne)">●</span>&nbsp; ${n2}</div>`;
    // the press plate: a soft shadow of the die arriving, gone at contact
    const plate = mk("color:rgba(20,0,4,.5);");
    plate.style.transformOrigin = "50% 50%";
    return { wrap, lip, shade, floor, rake, halo, note, plate };
  },
  frame(k, L, s) {
    L.cut(true);
    const HIT = 0.15;
    // approach: the die's shadow tightens as it comes down; contact at HIT
    const ap = clamp(k.lt / HIT), app = iCubic(ap);
    fx(s.plate, k.lt < HIT ? 0.15 + 0.85 * app : Math.max(0, 1 - (k.lt - HIT) / 0.08), 0, `translate(${(14 * (1 - app)).toFixed(1)}px,${(22 * (1 - app)).toFixed(1)}px) scale(${(1.12 - 0.12 * app).toFixed(3)})`);
    s.plate.style.filter = `blur(${(26 - 20 * app).toFixed(1)}px)`;
    // depth of the impression: snaps in at contact with a tiny rebound, relaxes on exit
    const ex = k.out(0.26, ioCubic);
    const press = k.lt < HIT ? 0 : spring(k.lt - HIT, 0.5, 26);
    const dep = clamp(press) * (1 - ex);
    // light direction slowly rakes from upper-left to upper-right during the hold
    const la = lerp(-0.9, 0.9, ioSine(clamp((k.lt - 0.2) / 0.85)));
    const dx = la * 4 * dep, dy = 4.5 * dep;
    fx(s.shade, Math.min(1, dep * 1.15), 0, `translate(${(-dx * 0.6).toFixed(2)}px,${(-dy).toFixed(2)}px)`);
    s.shade.style.filter = `blur(${(0.8 + 1.0 * dep).toFixed(2)}px)`;
    fx(s.lip, dep, 0, `translate(${(dx * 0.4).toFixed(2)}px,${(dy * 0.55).toFixed(2)}px)`);
    s.lip.style.filter = "blur(0.6px)";
    fx(s.floor, dep, 0, `translate(0px,${(dy * 0.12).toFixed(2)}px)`);
    const rp = clamp((k.lt - 0.26) / 0.75);
    s.rake.style.backgroundPosition = `${lerp(1300, -1300, ioSine(rp)).toFixed(0)}px 0`;
    fx(s.rake, dep * Math.sin(rp * Math.PI));
    fx(s.halo, dep * 0.9);
    // the contact is felt: a 1-frame-ish micro push of the camera, back to rest at once
    const bump = k.lt > HIT ? Math.exp(-14 * (k.lt - HIT)) * Math.sin((k.lt - HIT) * 34) : 0;
    L.cam({ s: 1 + 0.006 * bump, y: 2 * bump });
    const nd = clamp((k.lt - 0.22) / 0.34), na = Math.min(oCubic(nd), 1 - k.out(0.2, iCubic));
    fx(s.note, na, (1 - oCubic(nd)) * 4, `translateY(${((1 - oExpo(nd)) * 24).toFixed(1)}px)`);
  },
});
