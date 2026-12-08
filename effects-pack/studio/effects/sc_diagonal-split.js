// Diagonal Split: the frame splits along a diagonal: the wide shot stays upper-left while a second "camera" close-up
// of his face slides in on the lower-right, separated by a crisp paper-white seam, with lens labels on each side.
FX.def("sc_diagonal-split", {
  name: "Diagonal Split", cat: "frame",
  desc: "The frame splits along a crisp paper-white diagonal seam: the wide shot holds on one side while a tight close-up of his face slides in on the other like a second camera angle, each side tagged with its lens, then the seam closes again.",
  use: "Multi-cam feel in a single-camera clip: reactions, emphasis, or showing detail and context at once.",
  needs: ["head"],
  params: { zoom: 2.5 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whip", 0.0, -16, 0.3], ["pv-glass", 0.18, -20, 0.3], ["pv-tick", 0.3, -23], ["pv-whip", 0.92, -18, -0.3]],
  setup(L) {
    const pan = el("div", "abs", L.OV);
    pan.style.cssText = "left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#C9D5DA;";
    const img = el("div", "abs", pan);
    const Z = this.params.zoom;
    img.style.cssText = `left:0;top:0;width:${1080 * Z}px;height:${1920 * Z}px;background-repeat:no-repeat;filter:contrast(1.06) saturate(1.04);`;
    const shade = el("div", "abs", pan);
    shade.style.cssText = "inset:0;background:radial-gradient(80% 60% at 70% 60%,rgba(18,24,32,0),rgba(18,24,32,.22))";
    const seam = el("div", "abs", L.OV);
    seam.style.cssText = "left:0;top:0;width:2300px;height:8px;background:#F5F7F6;transform-origin:0 50%;box-shadow:0 0 0 1px rgba(255,255,255,.4),0 10px 30px rgba(18,24,32,.35)";
    const tag = (txtS) => { const t = el("div", "abs", L.OV);
      t.style.cssText = "left:0;top:0;display:flex;align-items:center;gap:12px;padding:12px 18px;border-radius:999px;font:500 21px var(--mono);letter-spacing:.2em;white-space:nowrap;";
      t.innerHTML = txtS; return t; };
    const tW = tag(`<span style="width:9px;height:9px;border-radius:50%;background:#121820;display:inline-block"></span>CAM A · WIDE 24MM`);
    tW.style.background = "rgba(247,249,250,.72)"; tW.style.color = "#121820"; tW.style.backdropFilter = "blur(14px)"; tW.style.boxShadow = "0 10px 24px rgba(38,56,70,.2)";
    const tC = tag(`<span class="dot"></span>CAM B · CLOSE 85MM`);
    tC.style.background = "rgba(20,28,36,.66)"; tC.style.color = "#F5F7F6"; tC.style.backdropFilter = "blur(14px)";
    return { pan, img, seam, tW, tC, Z };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const A = [0, 1500], B = [1080, 420];
    const vx = B[0] - A[0], vy = B[1] - A[1], vl = Math.hypot(vx, vy), ux = vx / vl, uy = vy / vl;
    const nx = -uy, ny = ux;              // normal toward lower-right
    const pin = oExpo(clamp(lt / 0.34)), pout = ioCubic(clamp((lt - (d - 0.24)) / 0.22));
    const off = (1 - pin) * 1250 + pout * 1250;
    const P = (p, o) => [p[0] + nx * o - ux * 600, p[1] + ny * o - uy * 600];
    const Q = (p, o) => [p[0] + nx * o + ux * 600, p[1] + ny * o + uy * 600];
    const a = P(A, off), b = Q(B, off), c = [b[0] + nx * 3000, b[1] + ny * 3000], e = [a[0] + nx * 3000, a[1] + ny * 3000];
    const poly = [a, b, c, e].map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(",");
    s.pan.style.clipPath = `polygon(${poly})`;
    s.pan.style.display = off > 1240 ? "none" : "block";
    // close-up: his face centred in the lower-right region, drifting slowly
    L.frameEl(s.img);
    const [hx, ht, hw, chin] = k.head, fy = (ht + chin) / 2 + 30;
    const Zs = s.Z * (1 + 0.04 * lt);
    s.img.style.width = (1080 * Zs).toFixed(1) + "px"; s.img.style.height = (1920 * Zs).toFixed(1) + "px";
    const tx = 690, ty = 1250;
    s.img.style.transform = `translate(${(tx - hx * Zs + nx * off * 0.5).toFixed(1)}px,${(ty - fy * Zs + ny * off * 0.5).toFixed(1)}px)`;
    // seam
    const ang = Math.atan2(vy, vx) * 180 / Math.PI;
    const sp = oExpo(clamp((lt - 0.04) / 0.34)) * (1 - pout);
    const sx = A[0] - ux * 300 + nx * off, sy = A[1] - uy * 300 + ny * off;
    s.seam.style.transform = `translate(${sx.toFixed(1)}px,${(sy - 4).toFixed(1)}px) rotate(${ang.toFixed(3)}deg) scaleX(${sp.toFixed(4)})`;
    s.seam.style.opacity = sp > 0.01 ? 1 : 0;
    // the wide side gets a gentle push for life
    L.cam({ s: 1 + 0.03 * pin * (1 - pout) });
    const ta = clamp((lt - 0.3) / 0.14) * (1 - clamp((lt - (d - 0.28)) / 0.1));
    fx(s.tW, ta, 0, `translate(76px,${(850 + (1 - ta) * 14).toFixed(1)}px)`);
    fx(s.tC, ta, 0, `translate(560px,${(1498 + (1 - ta) * 14).toFixed(1)}px)`);
  },
});
