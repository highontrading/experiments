// Spinning Globe: a vintage desk globe (parchment oceans, sage continents, brass meridian, walnut stand) lands on the
// book stack on the sideboard, spins fast and decelerates to stop on a city; a brass pin with an amber head drops in
// and a leader line runs to a distance label on the wall. The sphere is rendered per pixel (orthographic, lit by the lamp).
FX.def("ls_spinning-globe", {
  name: "Spinning Globe", cat: "data",
  desc: "A vintage desk globe lands on the book stack behind him, spins and eases to a stop; an amber-headed brass pin drops onto the city and a leader line runs out to a distance label that counts up on the wall.",
  use: "Travel, distance or reach stats, 'all the way from…' moments, global audiences, or any location callout.",
  needs: ["cut"],
  params: { place: "Kyoto", country: "JP", lon: 135.8, lat: 35.0, km: 9302 },
  pre: 0.02, post: 0.1,
  sfx: [["pv-pop", 0.0, -20, -0.3], ["pv-thump", 0.12, -20, -0.3], ["pv-whoosh", 0.14, -18, -0.3], ["pv-tick", 0.62, -22, -0.3], ["pv-tick2", 0.7, -22, -0.3], ["pv-pop2", 0.76, -18, -0.3], ["pv-typing", 0.82, -24, -0.5], ["pv-reverse", 0.98, -22, -0.3]],
  setup(L) {
    // equirectangular map texture (antique palette)
    const TW = 720, TH = 360, tx = document.createElement("canvas"); tx.width = TW; tx.height = TH;
    const g = tx.getContext("2d");
    const og = g.createLinearGradient(0, 0, 0, TH); og.addColorStop(0, "#CDBB97"); og.addColorStop(0.5, "#E2D3B2"); og.addColorStop(1, "#C9B690");
    g.fillStyle = og; g.fillRect(0, 0, TW, TH);
    const P = (lo, la) => [(lo + 180) / 360 * TW, (90 - la) / 180 * TH];
    const LAND = [
      [[-168,66],[-162,70],[-140,70],[-128,70],[-115,73],[-95,72],[-85,68],[-80,63],[-90,58],[-82,52],[-78,58],[-70,60],[-62,55],[-56,52],[-60,47],[-66,44],[-70,42],[-75,38],[-76,35],[-81,31],[-80,26],[-82,27],[-85,30],[-90,29],[-97,27],[-97,22],[-92,18],[-87,21],[-88,16],[-84,11],[-79,9],[-83,8],[-86,12],[-92,14],[-98,16],[-105,20],[-110,24],[-112,30],[-115,32],[-118,34],[-122,37],[-124,41],[-124,46],[-127,50],[-133,55],[-140,59],[-148,60],[-155,58],[-160,56],[-165,60]],
      [[-55,60],[-45,60],[-40,65],[-22,70],[-20,77],[-30,83],[-55,82],[-70,78],[-60,75],[-55,70],[-52,65]],
      [[-80,9],[-75,11],[-62,10],[-52,4],[-50,0],[-44,-2],[-35,-6],[-38,-13],[-40,-21],[-48,-26],[-53,-34],[-58,-38],[-62,-41],[-65,-46],[-68,-52],[-72,-54],[-75,-50],[-74,-42],[-72,-30],[-71,-20],[-76,-14],[-81,-6],[-80,-1],[-78,4]],
      [[-17,15],[-17,21],[-13,27],[-9,32],[-6,35],[0,36],[10,37],[11,33],[20,31],[25,32],[32,31],[35,28],[39,22],[43,12],[51,12],[48,5],[41,-2],[40,-10],[40,-16],[35,-24],[33,-28],[27,-34],[20,-35],[18,-30],[15,-26],[12,-17],[13,-8],[9,-1],[9,4],[4,6],[-5,5],[-8,4],[-13,8],[-16,12]],
      [[44,-25],[47,-25],[50,-15],[49,-12],[44,-17]],
      [[-9,37],[-9,43],[-2,44],[-4,48],[2,51],[5,53],[8,57],[5,62],[12,66],[20,70],[30,71],[40,68],[45,68],[55,68],[60,69],[68,69],[70,73],[80,73],[90,76],[100,79],[110,77],[120,73],[140,73],[150,72],[180,69],[180,66],[170,64],[163,61],[155,59],[142,59],[136,55],[141,52],[140,48],[135,44],[130,42],[129,35],[126,38],[122,40],[118,38],[121,32],[121,29],[115,23],[108,21],[109,13],[106,10],[103,8],[104,1],[100,8],[100,14],[98,10],[94,17],[92,22],[87,22],[80,16],[80,13],[77,8],[72,21],[67,24],[62,25],[57,26],[50,30],[48,30],[56,26],[58,22],[52,16],[43,13],[39,20],[35,28],[34,31],[36,36],[30,36],[26,40],[22,40],[24,38],[21,37],[19,40],[15,40],[18,45],[13,45],[12,44],[16,38],[12,38],[8,44],[3,43],[0,39],[-2,37],[-5,36]],
      [[-180,69],[-170,66],[-175,64],[-180,65]],
      [[-5,50],[2,51],[0,54],[-3,58],[-6,57],[-5,54],[-4,52]],
      [[130,31],[132,34],[136,35],[140,36],[141,40],[141,45],[143,44],[140,41],[139,38],[136,37],[133,35],[131,33]],
      [[114,-22],[114,-34],[118,-35],[124,-34],[130,-32],[135,-35],[138,-35],[140,-38],[146,-39],[150,-37],[153,-31],[153,-25],[146,-19],[142,-11],[136,-12],[132,-11],[129,-15],[124,-16],[121,-19]],
      [[109,1],[117,7],[119,1],[116,-4],[110,-3]], [[95,5],[106,-6],[103,-5],[98,1]], [[131,-1],[141,-3],[150,-10],[141,-9],[135,-4]],
      [[172,-34],[178,-38],[174,-41],[167,-46],[170,-46],[174,-39]],
      [[-180,-70],[-120,-73],[-60,-64],[0,-70],[60,-67],[120,-66],[180,-70],[180,-90],[-180,-90]],
    ];
    LAND.forEach(poly => { g.beginPath(); poly.forEach(([lo, la], i) => { const [x, y] = P(lo, la); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath();
      g.fillStyle = "#9AAB80"; g.fill(); g.strokeStyle = "rgba(70,84,56,.9)"; g.lineWidth = 1.4; g.stroke(); });
    g.strokeStyle = "rgba(60,40,22,.22)"; g.lineWidth = 0.8;
    for (let lo = -180; lo <= 180; lo += 30) { g.beginPath(); g.moveTo(P(lo, 0)[0], 0); g.lineTo(P(lo, 0)[0], TH); g.stroke(); }
    for (let la = -60; la <= 60; la += 30) { g.beginPath(); g.moveTo(0, P(0, la)[1]); g.lineTo(TW, P(0, la)[1]); g.stroke(); }
    g.strokeStyle = "rgba(60,40,22,.45)"; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, TH / 2); g.lineTo(TW, TH / 2); g.stroke();
    const tex = g.getImageData(0, 0, TW, TH).data;
    const R = 80, D = 2 * R;
    const sph = document.createElement("canvas"); sph.width = sph.height = D;
    const cv = el("canvas", "", L.IB); cv.width = 1080; cv.height = 1920; cv.style.cssText = "position:absolute;left:0;top:0;";
    const lab = el("div", "abs glass", L.OV);
    lab.style.cssText = "left:66px;top:476px;width:226px;padding:18px 20px 16px;border-radius:20px;";
    lab.innerHTML = `<div style="font:500 16px var(--mono);letter-spacing:.24em;color:rgba(246,238,223,.6)">DISTANCE</div>
      <div class="v" style="font:400 52px/1.05 var(--serif);color:#F6EEDF;margin-top:6px;letter-spacing:-.01em;white-space:nowrap">0 <i style="font-size:30px">km</i></div>
      <div style="display:flex;align-items:center;gap:8px;margin-top:8px;font:500 16px var(--mono);letter-spacing:.2em;color:#FF9A3C;text-transform:uppercase"><i style="width:8px;height:8px;border-radius:50%;background:#FF9A3C;display:inline-block"></i>${this.params.place}, ${this.params.country}</div>`;
    return { tex, TW, TH, R, D, sph, cv, lab, v: lab.querySelector(".v") };
  },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, P = this.params;
    L.cut(true);
    const c = s.cv.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1080, 1920);
    const GX = 384, GY = 676, R = s.R, BY = 846;
    const gin = spring(lt, 0.55, 15), gout = iCubic(clamp((lt - (d - 0.18)) / 0.18));
    const sc = (0.5 + 0.5 * gin) * (1 - 0.4 * gout), al = clamp(lt / 0.06) * (1 - gout);
    if (al <= 0.003) { vis(s.lab, false); return; }
    // spin: fast, decelerating to land the city front and centre
    const TILT = 23.5 * Math.PI / 180, ELEV = 12 * Math.PI / 180;
    const sp = clamp((lt - 0.08) / 0.62);
    const final = -P.lon * Math.PI / 180, spin = final - (1 - oCubic(sp)) * Math.PI * 4.2;
    // sphere pixels
    const D = s.D, sg = s.sph.getContext("2d"), im = sg.createImageData(D, D), px = im.data;
    const ct = Math.cos(TILT), st = Math.sin(TILT), ce = Math.cos(ELEV), se = Math.sin(ELEV);
    const Lx = -0.62, Ly = -0.42, Lz = 0.66;
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
      const nx = (x + 0.5 - R) / R, ny = (y + 0.5 - R) / R, rr = nx * nx + ny * ny;
      if (rr > 1.02) continue;
      const nz = Math.sqrt(Math.max(0, 1 - rr));
      // undo axial tilt (rotation in the image plane), then camera elevation (around x)
      const u = nx * ct + ny * st, v0 = -nx * st + ny * ct;
      const v = v0 * ce - nz * se, w = v0 * se + nz * ce;
      const lat = Math.asin(clamp(-v, -1, 1)), lon = Math.atan2(u, w) - spin;
      let tx = Math.floor(((lon / (2 * Math.PI) + 0.5) % 1 + 1) % 1 * s.TW), ty = Math.floor((0.5 - lat / Math.PI) * s.TH);
      ty = Math.min(s.TH - 1, Math.max(0, ty));
      const ti = (ty * s.TW + tx) * 4;
      const lam = Math.max(0, nx * Lx + ny * Ly + nz * Lz), shade = 0.32 + 0.82 * lam;
      const hv = Math.pow(Math.max(0, (nx * Lx + ny * Ly + (nz + 1) * Lz) / 1.6), 60) * 70;   // varnish glint
      const rim = Math.pow(1 - nz, 3) * 0.35;
      const o = (y * D + x) * 4;
      px[o] = Math.min(255, s.tex[ti] * shade * 1.04 + hv);
      px[o + 1] = Math.min(255, s.tex[ti + 1] * shade * 0.97 + hv * 0.95);
      px[o + 2] = Math.min(255, s.tex[ti + 2] * shade * 0.86 * (1 - rim) + hv * 0.85);
      px[o + 3] = Math.round(255 * clamp((1.02 - rr) / 0.04));
    }
    sg.putImageData(im, 0, 0);
    c.globalAlpha = al;
    c.translate(GX, BY); c.scale(sc, sc); c.translate(-GX, -BY);
    const drop = (1 - gin) * -50; c.translate(0, drop);
    // cast shadow on the wall, away from the mushroom lamp (to the right)
    c.save(); c.filter = "blur(16px)"; c.fillStyle = "rgba(30,14,4,.4)"; c.beginPath(); c.ellipse(GX + 52, GY + 14, R * 0.92, R * 0.98, 0, 0, Math.PI * 2); c.fill(); c.restore();
    // walnut base + brass stem
    c.fillStyle = "rgba(14,8,4,.5)"; c.beginPath(); c.ellipse(GX + 6, BY + 4, 54, 9, 0, 0, Math.PI * 2); c.fill();
    const bg = c.createLinearGradient(GX - 48, 0, GX + 48, 0); bg.addColorStop(0, "#2A1A0F"); bg.addColorStop(0.35, "#6B4529"); bg.addColorStop(1, "#21140B");
    c.fillStyle = bg; c.beginPath(); c.ellipse(GX, BY - 6, 46, 9, 0, 0, Math.PI); c.lineTo(GX - 46, BY - 14); c.ellipse(GX, BY - 14, 46, 9, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.fillStyle = "#7A5236"; c.beginPath(); c.ellipse(GX, BY - 14, 46, 9, 0, 0, Math.PI * 2); c.fill();
    const brass = (x0, x1) => { const b = c.createLinearGradient(x0, 0, x1, 0); b.addColorStop(0, "#6E5228"); b.addColorStop(0.4, "#F1D9A4"); b.addColorStop(1, "#7A5A2C"); return b; };
    c.fillStyle = brass(GX - 5, GX + 5); c.fillRect(GX - 4, GY + R + 4, 8, BY - 14 - (GY + R + 4));
    // sphere
    c.drawImage(s.sph, GX - R, GY - R);
    // brass half-meridian around the tilted axis
    const ax = Math.sin(TILT), ay = -Math.cos(TILT);
    c.strokeStyle = brass(GX - R - 10, GX + R + 10); c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.arc(GX, GY, R + 9, Math.atan2(ay, ax), Math.atan2(-ay, -ax)); c.stroke();
    c.strokeStyle = "rgba(255,240,205,.5)"; c.lineWidth = 1.4; c.beginPath(); c.arc(GX, GY, R + 10.5, Math.atan2(ay, ax) + 0.2, Math.atan2(ay, ax) + 1.2); c.stroke();
    c.fillStyle = "#E3C48E"; [1, -1].forEach(sd => { c.beginPath(); c.arc(GX + ax * (R + 9) * sd, GY + ay * (R + 9) * sd, 4.5, 0, Math.PI * 2); c.fill(); });
    // pin on the city once the globe settles
    const pt = lt - 0.72, pdrop = pt <= 0 ? 0 : spring(pt, 0.5, 20);
    const city = (() => { const lo = P.lon * Math.PI / 180 + spin, la = P.lat * Math.PI / 180;
      const u = Math.cos(la) * Math.sin(lo), v = -Math.sin(la), w = Math.cos(la) * Math.cos(lo);
      const v0 = v * ce + w * se, nz = -v * se + w * ce; const nx = u * ct - v0 * st, ny = u * st + v0 * ct;
      return [GX + nx * R, GY + ny * R, nz]; })();
    let pinTop = null;
    if (pt > 0 && city[2] > 0) {
      const [cx, cy] = city, len = 34 * pdrop;
      c.strokeStyle = "rgba(14,8,4,.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 10 * pdrop, cy + 4); c.stroke();
      c.strokeStyle = brass(cx - 2, cx + 2); c.lineWidth = 2.2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx - 6 * pdrop, cy - len); c.stroke();
      pinTop = [cx - 6 * pdrop, cy - len];
      const hg = c.createRadialGradient(pinTop[0] - 2, pinTop[1] - 2, 0.5, pinTop[0], pinTop[1], 8);
      hg.addColorStop(0, "#FFD2A0"); hg.addColorStop(0.5, "#FF9A3C"); hg.addColorStop(1, "#B5561A");
      c.fillStyle = hg; c.beginPath(); c.arc(pinTop[0], pinTop[1], 7 * Math.min(1, pdrop * 1.3), 0, Math.PI * 2); c.fill();
      const rp = clamp(pt / 0.4); c.strokeStyle = `rgba(255,154,60,${(0.8 * (1 - rp)).toFixed(3)})`; c.lineWidth = 1.5;
      c.beginPath(); c.ellipse(cx, cy, 4 + 18 * rp, (4 + 18 * rp) * 0.6, 0, 0, Math.PI * 2); c.stroke();
    }
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1;
    // leader line + label (label in OV, line on the IB canvas)
    const la = oCubic(clamp((lt - 0.8) / 0.18)) * (1 - gout);
    vis(s.lab, la > 0.001);
    if (pinTop && la > 0) {
      const wx = GX + (pinTop[0] - GX) * sc, wy = BY + (pinTop[1] + drop - BY) * sc;
      const ex = 292, ey = 560, lp = ioCubic(clamp((lt - 0.78) / 0.16));
      c.strokeStyle = `rgba(246,238,223,${(0.75 * (1 - gout)).toFixed(3)})`; c.lineWidth = 1.5; c.setLineDash([4, 5]);
      c.beginPath(); c.moveTo(wx, wy); c.lineTo(lerp(wx, ex, lp), lerp(wy, ey, lp)); c.stroke(); c.setLineDash([]);
    }
    s.lab.style.opacity = la.toFixed(3);
    s.lab.style.transform = `translateX(${((1 - la) * -20).toFixed(1)}px)`;
    const km = Math.round(P.km * oCubic(clamp((lt - 0.82) / 0.24)));
    const vs = `${fmt(km)} <i style="font-size:30px">km</i>`; if (s.v.dataset.h !== vs) { s.v.innerHTML = vs; s.v.dataset.h = vs; }
  },
});
