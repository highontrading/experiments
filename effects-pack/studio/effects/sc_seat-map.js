// Seat Map: a cinema booking card rises beside him; the screen arc draws, seats ripple in row by row, booked seats
// fill graphite, and his seat (Row A · Seat 01) is selected in copper with a ticket pill.
FX.def("sc_seat-map", {
  name: "Seat Map", cat: "ui",
  desc: "A light glass cinema-booking card rises beside him: the screen arc draws, seats ripple in row by row, booked ones fill graphite, then the front-row aisle seat snaps to copper with a 'Row A · Seat 01' ticket pill.",
  use: "Reserving a spot, 'front row' or 'saved you a seat' moments, event announcements, launches and limited-place offers.",
  needs: [],
  params: { title: "The Sitter", meta: "SCREEN 1 · 20:30", row: "A", seat: "01" },
  pre: 0.02, post: 0.1,
  sfx: [["pv-swipe", 0.0, -18, -0.4], ["pv-typing", 0.14, -24, -0.4], ["pv-tick", 0.4, -23, -0.4], ["pv-click", 0.62, -15, -0.4], ["pv-chime", 0.66, -19, -0.3], ["pv-pop2", 0.74, -21, -0.3], ["pv-swipe", 1.0, -21, -0.3]],
  setup(L) {
    const P = this.params;
    const w = el("div", "glass abs", L.OV);
    w.style.cssText += "left:72px;top:386px;width:470px;padding:28px 30px 28px;transform-origin:50% 100%;";
    const ROWS = "ABCDEF", COLS = 8;
    let grid = "";
    for (let r = 0; r < 6; r++) {
      grid += `<div style="display:flex;align-items:center;gap:8px;margin-top:${r ? 8 : 0}px"><div style="width:20px;font:500 20px var(--mono);color:rgba(18,24,32,.55)">${ROWS[r]}</div>`;
      for (let c = 0; c < COLS; c++) {
        grid += `<div class="st" data-r="${r}" data-c="${c}" style="width:40px;height:34px;border-radius:12px 12px 7px 7px;border:2px solid rgba(60,75,87,.34);position:relative;margin-left:${c === 4 ? 18 : 0}px">
          <i style="position:absolute;inset:-2px;border-radius:12px 12px 7px 7px;background:linear-gradient(170deg,#3C4B57,#1B232C);display:block;opacity:0"></i></div>`;
      }
      grid += `</div>`;
    }
    w.innerHTML = `
      <div style="display:flex;justify-content:space-between" class="label"><span style="color:rgba(18,24,32,.66)">${P.meta}</span><span style="color:rgba(18,24,32,.66)">DEC 08</span></div>
      <div class="serif" style="font-size:58px;line-height:1.05;margin:8px 0 6px">${P.title.split(" ")[0]} <i>${P.title.split(" ").slice(1).join(" ")}</i></div>
      <svg width="410" height="58" style="display:block;margin:4px 0 10px"><path class="scr" d="M28 44 Q205 6 382 44" fill="none" stroke="#27323C" stroke-width="4" stroke-linecap="round"/>
        <text x="205" y="56" text-anchor="middle" style="font:500 16px var(--mono);letter-spacing:.3em;fill:rgba(18,24,32,.5)">SCREEN</text></svg>
      <div class="gr">${grid}</div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:22px">
        <div class="tk" style="display:flex;align-items:center;gap:14px;padding:12px 20px 12px 14px;border-radius:999px;background:#1B232C;color:var(--ivory)">
          <span style="width:26px;height:26px;border-radius:9px 9px 5px 5px;background:var(--copper);display:block"></span>
          <span style="font:600 24px var(--sans)">Row ${P.row} · Seat ${P.seat}</span></div>
        <div class="pr" style="font:500 22px var(--mono);letter-spacing:.1em;color:var(--ink)">€14.00</div></div>`;
    const sts = [...w.querySelectorAll(".st")].map(e => ({ e, f: e.firstElementChild, r: +e.dataset.r, c: +e.dataset.c }));
    const rnd = rng(42); const taken = new Set();
    sts.forEach((s, i) => { if (!(s.r === 0 && s.c === 0) && rnd() < 0.42) taken.add(i); });
    const ring = el("div", "abs", w);
    ring.style.cssText = "width:40px;height:34px;border-radius:14px;border:2px solid var(--copper);pointer-events:none;opacity:0";
    return { w, sts, taken, ring, scr: w.querySelector(".scr"), tk: w.querySelector(".tk"), pr: w.querySelector(".pr") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d;
    const a = spring(lt, 0.8, 15), ex = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    fx(s.w, clamp(lt / 0.1) * (1 - ex), (1 - clamp(a * 1.3)) * 8 + ex * 5, `translateY(${((1 - a) * 70 + ex * 40).toFixed(1)}px) scale(${(0.97 + 0.03 * a).toFixed(4)})`);
    // screen arc draws
    const sp = oCubic(clamp((lt - 0.06) / 0.3));
    s.scr.style.strokeDasharray = "400"; s.scr.style.strokeDashoffset = ((1 - sp) * 400).toFixed(1);
    // seats ripple in from the screen; booked seats fill; his seat selects
    const SEL = 0.62;
    s.sts.forEach((st, i) => {
      const t0 = 0.1 + st.r * 0.05 + Math.abs(st.c - 3.5) * 0.012;
      const p = spring(lt - t0, 0.6, 22);
      st.e.style.transform = `scale(${clamp(p, 0, 1.15).toFixed(3)})`;
      st.e.style.opacity = clamp(p * 2).toFixed(3);
      if (s.taken.has(i)) st.f.style.opacity = clamp((lt - (0.34 + ((i * 37) % 11) * 0.02)) / 0.08).toFixed(3);
      if (st.r === 0 && st.c === 0) {
        const q = lt - SEL, on = q >= 0;
        st.f.style.opacity = on ? "1" : "0";
        st.f.style.background = "linear-gradient(170deg,#CC8655,#9E5C31)";
        const pop = on ? spring(q, 0.45, 24) : 0;
        st.e.style.transform = `scale(${on ? (1 + 0.18 * (1 - pop) + (pop - 1) * 0.0).toFixed(3) : clamp(p, 0, 1.15).toFixed(3)})`;
        st.e.style.borderColor = on ? "rgba(184,112,63,.9)" : "rgba(60,75,87,.34)";
        // ring pulse around it
        const rp = clamp(q / 0.45);
        s.ring.style.left = (st.e.offsetLeft) + "px"; s.ring.style.top = (st.e.offsetTop) + "px";
        s.ring.style.opacity = on ? ((1 - rp) * 0.9).toFixed(3) : "0";
        s.ring.style.transform = `scale(${(1 + rp * 0.9).toFixed(3)})`;
      }
    });
    const tp = spring(lt - (SEL + 0.08), 0.7, 18);
    fx(s.tk, clamp(tp * 1.5), 0, `translateX(${((1 - tp) * -24).toFixed(1)}px)`);
    fx(s.pr, clamp((lt - (SEL + 0.16)) / 0.15), 0);
  },
});
