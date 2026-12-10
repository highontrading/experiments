// Icon Strike: a glass app icon ("Editor") rises in, then an ember slash carves through it; it dims, shudders and its name is struck out.
FX.def("icon-strike", {
  name: "Icon Strike", cat: "decor",
  desc: "A glossy dark app icon for 'Editor' springs up, then an ember slash carves diagonally through it: the tile shudders and dims, a shock ring ripples out and its name is struck through.",
  use: "'You don't need X anymore' beats: cancel a tool, habit or old way of doing things with one decisive stroke.",
  needs: [],
  params: { label: "Editor", note: "No longer needed" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop2", 0.02, -15], ["pv-whip", 0.32, -14], ["pv-thump", 0.4, -12], ["pv-tick2", 0.56, -21], ["pv-swipe", 1.0, -23]],
  setup(L) {
    const P = this.params, esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:320px;top:660px;width:440px;height:560px;";
    wrap.innerHTML = `
      <div class="ring" style="position:absolute;left:40px;top:30px;width:360px;height:360px;border-radius:92px;border:2px solid var(--ivory)"></div>
      <div class="tile" style="position:absolute;left:50px;top:40px;width:340px;height:340px;border-radius:86px;background:linear-gradient(155deg,#2A2A2F 0%,#151517 55%,#0F0F11 100%);border:1px solid rgba(242,237,227,.18);box-shadow:0 40px 90px rgba(0,0,0,.65),0 10px 24px rgba(0,0,0,.4),inset 0 1.5px 0 rgba(255,255,255,.12),inset 0 -20px 40px rgba(0,0,0,.35);overflow:hidden">
        <div style="position:absolute;left:-40%;top:-60%;width:140%;height:110%;background:radial-gradient(closest-side,rgba(242,237,227,.13),rgba(242,237,227,0));"></div>
        <svg class="gl" width="340" height="340" viewBox="-30 -30 340 340" style="position:absolute;left:0;top:0">
          <g fill="#F2EDE3">
            <rect x="62" y="92" width="96" height="26" rx="9"/><rect x="166" y="92" width="52" height="26" rx="9" fill-opacity=".45"/>
            <rect x="62" y="128" width="60" height="26" rx="9" fill-opacity=".45"/><rect x="130" y="128" width="88" height="26" rx="9"/>
            <rect x="62" y="164" width="120" height="26" rx="9" fill-opacity=".7"/><rect x="190" y="164" width="28" height="26" rx="9" fill-opacity=".45"/>
          </g>
          <rect x="139" y="74" width="4" height="136" rx="2" fill="#F2EDE3"/><path d="M131 66 h20 l-10 12 z" fill="#F2EDE3"/>
        </svg>
        <svg width="340" height="340" style="position:absolute;left:0;top:0;overflow:visible"><line class="cutl" x1="-14" y1="-14" x2="354" y2="354" stroke="#0A0A0B" stroke-width="44" stroke-linecap="round"/></svg>
      </div>
      <svg class="sl" width="440" height="420" style="position:absolute;left:0;top:0;overflow:visible">
        <line class="emb" x1="36" y1="26" x2="404" y2="394" stroke="#FF5A1F" stroke-width="19" stroke-linecap="round"/>
      </svg>
      <div class="lab" style="position:absolute;left:0;width:440px;top:404px;text-align:center;white-space:nowrap">
        <span class="nm pill" style="padding:14px 34px;background:rgba(14,14,16,.8);box-shadow:var(--shadow-sm)"><span style="position:relative;display:inline-block;font:600 40px var(--sans);color:inherit;letter-spacing:-.005em">${esc(P.label)}<span class="st" style="position:absolute;left:-8px;right:-8px;top:54%;height:3px;background:var(--ivory);transform-origin:0 50%"></span></span></span>
        <div><span class="note label pill" style="margin-top:12px;font-size:20px;padding:10px 20px;background:rgba(14,14,16,.8);color:var(--bone)">${esc(P.note)}</span></div>
      </div>`;
    const q = (c) => wrap.querySelector("." + c);
    const LEN = Math.hypot(368, 368);
    [q("cutl"), q("emb")].forEach(l => { l.setAttribute("stroke-dasharray", `${LEN} ${LEN}`); });
    return { wrap, tile: q("tile"), gl: q("gl"), ring: q("ring"), cutl: q("cutl"), emb: q("emb"), sl: q("sl"), lab: q("lab"), nm: q("nm"), nmT: q("st").parentNode, st: q("st"), note: q("note"), LEN };
  },
  frame(k, L, s) {
    if (!s.fit) {  // long label / note: shrink the font to fit the 440px icon column (defaults are far narrower: unchanged)
      s.fit = 1;
      const fit = (e, max) => { const w = e.offsetWidth; if (w > max) e.style.fontSize = (parseFloat(getComputedStyle(e).fontSize) * max / w).toFixed(2) + "px"; };
      fit(s.nmT, 372); fit(s.note, 440);
    }
    const lt = k.lt;
    const ex = iCubic(clamp((k.t - (k.t1 - 0.2)) / 0.18));
    const sp = spring(lt, 0.55, 15);
    const HIT = 0.38;
    // impact shudder (decaying rotation) + squash on the hit
    const ht = lt - HIT;
    const shake = ht > 0 ? Math.exp(-ht * 11) * Math.sin(ht * 52) * 4.5 : 0;
    const squash = ht > 0 ? 1 - 0.06 * Math.exp(-ht * 14) * Math.cos(ht * 30) : 1;
    const hover = Math.sin(lt * 3.2) * 4;
    fx(s.wrap, Math.min(clamp(lt / 0.08), 1 - ex), (1 - clamp(lt / 0.12)) * 8 + ex * 10,
      `translateY(${((1 - sp) * 220 + hover + ex * 60).toFixed(1)}px) scale(${((0.72 + 0.28 * sp) * squash * (1 - 0.1 * ex)).toFixed(4)}) rotate(${((1 - sp) * -10 + shake).toFixed(3)}deg)`);
    // slash: carve-out stroke leads, ember stroke follows a hair later
    const sa = oExpo(clamp((lt - HIT + 0.08) / 0.16)), sb = oExpo(clamp((lt - HIT + 0.05) / 0.16));
    s.cutl.setAttribute("stroke-dashoffset", (s.LEN * (1 - sa)).toFixed(1));
    s.emb.setAttribute("stroke-dashoffset", (s.LEN * (1 - sb)).toFixed(1));
    s.cutl.style.opacity = sa > 0.001 ? 1 : 0; s.emb.style.opacity = sb > 0.001 ? 1 : 0;
    // the icon dims and loses its gloss after the hit
    const dim = oCubic(clamp(ht / 0.3));
    s.gl.style.opacity = (1 - 0.6 * dim).toFixed(3);
    s.tile.style.filter = `brightness(${(1 - 0.25 * dim).toFixed(3)})`;
    // shock ring
    const rp = clamp(ht / 0.5);
    s.ring.style.opacity = (rp > 0 && rp < 1 ? (1 - rp) * 0.6 : 0).toFixed(3);
    s.ring.style.transform = `scale(${(1 + oExpo(rp) * 0.45).toFixed(4)})`;
    // label: struck through, then the note
    const stp = oQuint(clamp((lt - HIT - 0.12) / 0.2));
    s.st.style.transform = `scaleX(${stp.toFixed(4)})`; s.st.style.opacity = stp > 0 ? 1 : 0;
    s.nm.style.color = stp > 0.5 ? "rgba(242,237,227,.6)" : "var(--ivory)";
    const na = oCubic(clamp((lt - HIT - 0.2) / 0.25));
    fx(s.note, na, 0, `translateY(${((1 - na) * 12).toFixed(1)}px)`);
    const la = oCubic(clamp((lt - 0.1) / 0.22));
    s.nm.style.opacity = la.toFixed(3);
  },
});
