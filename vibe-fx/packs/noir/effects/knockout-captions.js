// Knockout Captions: word-by-word caption blocks in solid ivory with the letters cut clean through to the footage.
FX.def("knockout-captions", {
  name: "Knockout Captions", cat: "text",
  desc: "Captions arrive word by word as solid ivory slabs with the letters cut clean out of them, so the footage shows through the type; the last word lands on an ember slab.",
  use: "Punchy two-beat lines and hooks where captions should feel like print design rather than subtitles.",
  needs: [],
  params: { lines: "SAY LESS. / MEAN MORE." },   // "/" separates the two pages (1-2 pages, 2-3 words each), one word per slab line
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.02, -19], ["pv-tick", 0.04, -18], ["pv-tick2", 0.17, -18], ["pv-whip", 0.52, -20], ["pv-tick", 0.58, -18], ["pv-thump", 0.71, -14]],
  setup(L) {
    const NS = "http://www.w3.org/2000/svg";
    const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const pages = String(this.params.lines).split("/").map(p => p.trim().split(/\s+/).filter(Boolean)).filter(p => p.length);
    const nP = pages.length;
    const starts = nP === 2 ? [0.03, 0.56] : pages.map((_, p) => 0.03 + p * 0.53 / Math.max(1, nP - 1));
    const words = [];
    pages.forEach((ws, p) => {
      const step = ws.length <= 2 ? (nP === 2 && p === 1 ? 0.13 : 0.12) : 0.26 / (ws.length - 1);
      ws.forEach((t, j) => words.push({ t: esc(t), line: j, page: p, at: starts[p] + j * step, nl: ws.length }));
    });
    if (words.length) words[words.length - 1].ember = true;   // the last word lands on the ember slab
    // a page leaves just before the next one starts; the last page leaves at the end
    const outs = pages.map((_, p) => p < nP - 1 ? starts[p + 1] - 0.12 : -1);
    const H = 226, FS = 228, PADX = 30;
    words.forEach((w, i) => {
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("height", H); svg.style.cssText = `position:absolute;left:72px;top:${1100 - Math.max(0, w.nl - 2) * (H + 12) + w.line * (H + 12)}px;overflow:visible;`;
      svg.innerHTML = `<defs><mask id="koM${i}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="${H}">
          <rect x="0" y="0" width="1000" height="${H}" fill="#fff"/>
          <text x="${PADX}" y="${H / 2}" dominant-baseline="central" font-family="Condensed" font-size="${FS}" letter-spacing="2" fill="#000">${w.t}</text></mask></defs>
        <rect class="sh" x="10" y="18" height="${H}" rx="12" fill="rgba(0,0,0,.45)" style="filter:blur(16px)"/>
        <rect class="slab" x="0" y="0" height="${H}" rx="12" fill="${w.ember ? "#FF5A1F" : "#F2EDE3"}" mask="url(#koM${i})"/>
        <text class="ms" x="${PADX}" y="${H / 2}" dominant-baseline="central" font-family="Condensed" font-size="${FS}" letter-spacing="2" fill-opacity="0">${w.t}</text>`;
      L.OV.appendChild(svg);
      w.svg = svg; w.slab = svg.querySelector(".slab"); w.sh = svg.querySelector(".sh"); w.ms = svg.querySelector(".ms");
      w.mt = svg.querySelector("mask text");
    });
    return { words, PADX, outs, FS };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const pageOut = s.outs.map(o => o < 0 ? clamp((lt - (d - 0.18)) / 0.18) : clamp((lt - o) / 0.12));   // earlier pages leave, the last at the end
    s.words.forEach((w, i) => {
      vis(w.svg, true);
      if (!w.wd) { let bb = w.ms.getBBox();
        // a word too wide for the frame (slab over 888px): shrink the type to fit (the defaults are far narrower: unchanged)
        if (bb.width + s.PADX * 2 > 888) { const f = (s.FS * (888 - s.PADX * 2) / bb.width).toFixed(2);
          w.ms.setAttribute("font-size", f); w.mt.setAttribute("font-size", f); bb = w.ms.getBBox(); }
        if (bb.width > 0) w.wd = Math.ceil(bb.width + s.PADX * 2 - 2); }
      const W = w.wd || 300;
      w.svg.setAttribute("width", W); w.slab.setAttribute("width", W); w.sh.setAttribute("width", W - 20);
      const p = clamp((lt - w.at) / 0.2);
      const wipe = oExpo(p);
      const out = pageOut[w.page];
      const oe = iCubic(out);
      // slab wipes on from the left, settles with a small spring; leaves by wiping off to the right
      const sp = spring(lt - w.at, 0.6, 18);
      const ty = (1 - sp) * 26 - (s.outs[w.page] >= 0 ? oe * 40 : 0);
      const L0 = out > 0 ? oe * 100 : 0, R0 = (1 - wipe) * 100;
      w.svg.style.clipPath = `inset(-30px ${R0.toFixed(2)}% -40px ${L0.toFixed(2)}%)`;
      w.svg.style.transform = `translateY(${ty.toFixed(1)}px)`;
      w.svg.style.opacity = (p > 0 && out < 1 ? 1 : 0).toFixed(3);
      vis(w.svg, p > 0 && out < 1);
    });
  },
});
