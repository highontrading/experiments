// Definition: a pearl dictionary card rises over his legs; the headword sets in serif, phonetics and part of speech follow, a saffron highlighter marks the key phrase.
FX.def("pu_definition", {
  name: "Definition", cat: "text",
  desc: "A pearl dictionary card tilts up into frame: the headword sets in large serif, phonetics and part of speech slide in, the definition writes on word by word and a saffron highlighter sweeps the key phrase.",
  use: "Introducing a term, a brand word or a concept: 'what does X actually mean?'.",
  needs: [],
  params: { word: "vibe", phon: "/vaɪb/", pos: "noun", def: "the feeling a person or place <m>gives off</m>, read in a second and never explained.", syn: "aura · presence · energy" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-whoosh", 0.0, -17], ["paper", 0.05, -20], ["pv-pop", 0.14, -20], ["pv-typing", 0.3, -24], ["pv-swipe", 0.56, -20, 0.2], ["pv-reverse", 0.96, -21]],
  setup(L) {
    const P = this.params;
    const wrap = el("div", "abs", L.OV);
    wrap.style.cssText = "left:76px;top:1148px;width:852px;perspective:1600px;";
    const card = el("div", "abs", wrap);
    card.style.cssText = `left:0;top:0;width:852px;border-radius:30px;padding:40px 50px 38px;transform-origin:50% 100%;
      background:linear-gradient(180deg,#FAF7FE 0%,#F1EBF9 100%);color:var(--ink);
      box-shadow:0 40px 90px rgba(8,4,28,.55),0 10px 26px rgba(8,4,28,.35),inset 0 1px 0 #fff,inset 0 0 0 1px rgba(110,91,214,.12);`;
    card.innerHTML = `
      <div class="tab" style="position:absolute;right:-26px;top:46px;width:52px;height:74px;border-radius:0 14px 14px 0;background:linear-gradient(90deg,#1B1538,#2A2160);
        display:flex;align-items:center;justify-content:flex-end;padding-right:10px;font:italic 400 38px var(--serif);color:var(--ivory);z-index:-1;box-shadow:0 10px 24px rgba(8,4,28,.35)">${P.word[0].toUpperCase()}</div>
      <div style="display:flex;align-items:baseline;gap:26px;white-space:nowrap">
        <div class="w" style="font:400 150px/0.95 var(--serif);letter-spacing:-.025em;color:#120D2A;overflow:hidden;padding:0 6px 14px 0;margin-bottom:-14px"></div>
        <div class="ph" style="display:flex;align-items:baseline;gap:18px">
          <span style="font:500 30px var(--mono);letter-spacing:.04em;color:#5A48C4">${P.phon}</span>
          <span style="font:italic 400 44px var(--serif);color:#3B3166">${P.pos}</span></div>
      </div>
      <div class="rule" style="height:1.5px;margin:20px 0 22px;background:linear-gradient(90deg,rgba(13,10,28,.28),rgba(13,10,28,.05));transform-origin:0 50%"></div>
      <div style="display:flex;gap:20px;align-items:flex-start">
        <div class="num" style="font:500 24px var(--mono);color:#5A48C4;padding-top:9px">1.</div>
        <div class="d" style="font:500 38px/1.32 var(--sans);letter-spacing:-.01em;color:#1A1436"></div></div>
      <div class="syn" style="margin-top:24px;padding-left:44px;font:500 21px var(--mono);letter-spacing:.18em;text-transform:uppercase;color:#6A5BB8">
        <span style="color:rgba(13,10,28,.45)">syn.</span>&nbsp;&nbsp;${P.syn}</div>`;
    const w = card.querySelector(".w");
    const letters = [...P.word].map(ch => { const s = el("span", "", w); s.textContent = ch; s.style.display = "inline-block"; return s; });
    const d = card.querySelector(".d");
    // definition words; the <m> phrase gets a highlighter
    const words = [];
    let glue = false;
    P.def.split(/(<m>.*?<\/m>)/).forEach(part => {
      if (!part) return;
      if (part.startsWith("<m>")) {
        const m = el("span", "", d); m.style.cssText = "position:relative;display:inline-block;white-space:nowrap";
        const hl = el("span", "abs", m); hl.style.cssText = "left:-6px;right:-6px;top:10%;bottom:6%;border-radius:6px;background:linear-gradient(90deg,rgba(255,181,71,.75),rgba(255,181,71,.55));transform-origin:0 50%;z-index:0";
        const t = el("span", "", m, part.slice(3, -4)); t.style.cssText = "position:relative;z-index:1";
        words.push(m); words.hl = hl; glue = true;
      } else {
        if (glue && /^\s/.test(part)) d.appendChild(document.createTextNode(" "));
        part.trim().split(/\s+/).forEach((wd, j) => {
          if (j > 0 || (!glue && words.length)) d.appendChild(document.createTextNode(" "));
          const s = el("span", "", d, wd); s.style.display = "inline-block"; words.push(s); });
        glue = false; d.appendChild(document.createTextNode(" "));
      }
    });
    return { wrap, card, letters, ph: card.querySelector(".ph"), rule: card.querySelector(".rule"), num: card.querySelector(".num"), words, hl: words.hl, syn: card.querySelector(".syn") };
  },
  frame(k, L, s) {
    const lt = k.lt, ex = k.out(0.2, iCubic);
    const cp = spring(lt, 0.74, 12);
    const tilt = (1 - cp) * 24;
    fx(s.card, clamp(cp * 2) * (1 - ex), ex * 10,
      `translateY(${((1 - cp) * 150 + ex * 70).toFixed(1)}px) rotateX(${(tilt + ex * -10).toFixed(2)}deg) scale(${(0.96 + 0.04 * cp).toFixed(4)})`);
    s.letters.forEach((c, i) => { const p = oExpo(clamp((lt - 0.08 - i * 0.045) / 0.32));
      c.style.transform = `translateY(${((1 - p) * 110).toFixed(1)}px)`; c.style.opacity = clamp(p * 3).toFixed(3); });
    const pp = oCubic(clamp((lt - 0.2) / 0.26));
    fx(s.ph, pp, (1 - pp) * 6, `translateX(${((1 - pp) * -24).toFixed(1)}px)`);
    s.rule.style.transform = `scaleX(${ioCubic(clamp((lt - 0.16) / 0.34)).toFixed(4)})`;
    fx(s.num, oCubic(clamp((lt - 0.26) / 0.2)));
    s.words.forEach((w, i) => { const p = oCubic(clamp((lt - 0.28 - i * 0.028) / 0.22));
      fx(w, p, (1 - p) * 5, `translateY(${((1 - p) * 16).toFixed(1)}px)`); });
    s.hl.style.transform = `scaleX(${ioCubic(clamp((lt - 0.6) / 0.22)).toFixed(4)})`;
    const sp = oCubic(clamp((lt - 0.62) / 0.24));
    fx(s.syn, sp, 0, `translateY(${((1 - sp) * 12).toFixed(1)}px)`);
  },
});
