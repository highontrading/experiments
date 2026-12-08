// Scribble Out: a child's waxy crayon scribble scrubs him out of the shot, row by row, leaving the empty chair;
// then the scribble rewinds back up its own path and he is drawn back in.
const CS_SCRIB = [[271,730],[311,719],[340,681],[374,656],[424,666],[456,635],[511,681],[467,688],[421,693],[389,726],[349,744],[305,752],[269,778],[293,843],[322,797],[364,779],[413,779],[446,741],[489,725],[535,718],[544,759],[500,766],[473,810],[433,824],[382,815],[349,845],[318,882],[269,876],[215,948],[256,939],[303,945],[336,917],[363,879],[411,886],[445,862],[472,821],[520,829],[559,817],[593,842],[564,872],[526,881],[486,887],[454,911],[421,932],[379,933],[344,950],[316,984],[276,990],[232,985],[209,1031],[175,1049],[179,1090],[222,1092],[249,1059],[282,1040],[320,1034],[355,1019],[378,976],[423,985],[456,967],[488,944],[527,940],[565,932],[596,906],[624,878],[661,941],[625,955],[578,946],[552,983],[523,1016],[472,997],[442,1026],[412,1055],[373,1064],[331,1066],[305,1104],[267,1114],[223,1111],[270,1167],[301,1146],[327,1115],[373,1128],[403,1104],[428,1069],[472,1078],[508,1069],[531,1028],[568,1021],[603,1009],[632,983],[666,970],[709,975],[760,997],[720,1000],[691,1026],[662,1051],[620,1049],[585,1063],[560,1098],[524,1108],[484,1111],[455,1137],[421,1150],[381,1152],[356,1188],[322,1203],[277,1194],[293,1246],[330,1236],[373,1239],[401,1207],[431,1181],[475,1184],[512,1173],[535,1132],[578,1135],[619,1132],[644,1094],[677,1075],[725,1088],[749,1049],[782,1029],[824,1028],[849,1040],[826,1082],[795,1103],[751,1096],[720,1120],[691,1147],[649,1144],[614,1158],[593,1203],[552,1204],[509,1199],[485,1237],[450,1251],[407,1246],[380,1277],[349,1300],[303,1291],[326,1339],[371,1348],[398,1320],[429,1300],[468,1296],[503,1285],[528,1250],[567,1247],[607,1246],[630,1209],[663,1192],[709,1203],[731,1162],[763,1145],[806,1151],[838,1132],[862,1095],[904,1100],[987,1119],[957,1143],[910,1129],[882,1158],[854,1186],[810,1178],[783,1208],[752,1231],[711,1229],[677,1244],[646,1267],[616,1290],[574,1287],[542,1308],[514,1336],[471,1330],[438,1348],[410,1376],[371,1379],[493,1402],[522,1378],[552,1352],[597,1362],[627,1338],[651,1299],[693,1302],[727,1285],[754,1254],[790,1245],[834,1253],[862,1222],[891,1196],[934,1201],[963,1174],[993,1149],[1036,1154],[1085,1191],[1040,1181],[1017,1219],[987,1244],[942,1233],[907,1246],[883,1282],[844,1287],[805,1289],[781,1327],[748,1342],[706,1340],[678,1368],[647,1388],[605,1384],[571,1399],[619,1434],[655,1423],[693,1418],[729,1408],[751,1365],[793,1371],[831,1365],[853,1324],[892,1319],[931,1316],[956,1282],[989,1265],[1031,1268],[1065,1254],[1089,1216],[1094,1279],[1055,1288],[1030,1327],[986,1325],[950,1339],[926,1380],[883,1380],[841,1382],[816,1422],[783,1445],[734,1431],[775,1471],[818,1473],[851,1451],[876,1414],[922,1422],[964,1421],[988,1379],[1027,1371],[1069,1371],[1098,1340],[1099,1397],[1071,1429],[1025,1419],[990,1435],[966,1476],[915,1457],[880,1473],[855,1513],[815,1518],[544,1706],[574,1678],[602,1649],[652,1668],[684,1644],[708,1606],[751,1608],[788,1598],[816,1568],[850,1551],[896,1560],[919,1518],[953,1501],[996,1503],[1027,1480],[1058,1456],[1095,1445],[1103,1521],[1058,1510],[1027,1532],[1000,1561],[961,1563],[919,1559],[898,1604],[860,1608],[821,1611],[795,1642],[764,1665],[719,1653],[694,1689],[668,1721],[775,1699],[806,1672],[851,1677],[889,1665],[917,1632],[952,1616],[994,1613],[1020,1575],[1057,1561],[1099,1562],[1096,1601],[1055,1620],[1026,1667],[975,1664],[928,1670],[895,1709]];
FX.def("cs_scribble-out", {
  name: "Scribble Out", cat: "person",
  desc: "A child's waxy brick-red crayon scribble scrubs him out of the shot in loopy back-and-forth rows, leaving only the empty chair behind faint wax marks, then the scribble rewinds up its own path and he comes back.",
  use: "Jokes, 'forget I said that', disappearing acts and playful exits; anywhere a hand-made, kid-like erase fits.",
  needs: ["plate"],
  params: { crayon: "#B9492C" },
  pre: 0.0, post: 0.08,
  sfx: [["paper", 0.02, -14, -0.2], ["paper", 0.2, -16, 0.2], ["paper", 0.36, -17, 0], ["pv-pop3", 0.5, -22], ["pv-reverse", 0.7, -18], ["paper", 0.8, -18, 0.2]],
  setup(L) {
    const cv = el("canvas", "", L.IF); cv.width = 1080; cv.height = 1920;
    const M = document.createElement("canvas"); M.width = 1080; M.height = 1920;
    const X = document.createElement("canvas"); X.width = 1080; X.height = 1920;
    // wax tooth: speckle that will be knocked out of the crayon strokes
    const T = document.createElement("canvas"); T.width = T.height = 256;
    const tg = T.getContext("2d"), r = rng(41);
    for (let i = 0; i < 1500; i++) { tg.fillStyle = `rgba(0,0,0,${(0.35 + r() * 0.6).toFixed(2)})`;
      const w = 1 + r() * 5; tg.save(); tg.translate(r() * 256, r() * 256); tg.rotate(-0.42 + (r() - .5) * .3); tg.fillRect(0, 0, w * 2.2, 1 + r() * 1.6); tg.restore(); }
    const img = new Image(); img.src = L.plateUrl;
    // cumulative length so progress is even along the path
    const P = CS_SCRIB, cum = [0];
    for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    return { cv, g: cv.getContext("2d"), M, m: M.getContext("2d"), X, x: X.getContext("2d"), T, tooth: null, img, P, cum, len: cum[cum.length - 1] };
  },
  // point at arc length a along the scribble
  at(s, a) { const { P, cum } = s; let i = 1; while (i < P.length - 1 && cum[i] < a) i++;
    const f = clamp((a - cum[i - 1]) / Math.max(1e-3, cum[i] - cum[i - 1]));
    return [lerp(P[i - 1][0], P[i][0], f), lerp(P[i - 1][1], P[i][1], f), i]; },
  frame(k, L, s) {
    const lt = k.lt, d = k.d, g = s.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920);
    L.need(L.plateUrl);
    // progress of the scribble head along its path (0..1): scrub down, hold, rewind
    const tOn = 0.03, tFull = 0.5, tBack = 0.7, tEnd = d - 0.06;
    let f, rewinding = lt > tBack;
    if (lt < tFull) f = ioSine(clamp((lt - tOn) / (tFull - tOn)));
    else if (lt < tBack) f = 1;
    else f = 1 - ioCubic(clamp((lt - tBack) / (tEnd - tBack)));
    if (f <= 0.0005) return;
    const head = f * s.len;
    // wobble the stroke a touch so it feels hand-held (deterministic)
    const path = (ctx, upto, jit, seed) => {
      ctx.beginPath(); const P = s.P; const r = rng(seed);
      ctx.moveTo(P[0][0], P[0][1]);
      for (let i = 1; i < P.length; i++) {
        const jx = (r() - .5) * jit, jy = (r() - .5) * jit;
        if (s.cum[i] >= upto) { const [hx, hy] = this.at(s, upto); ctx.lineTo(hx + jx * 0.3, hy + jy * 0.3); break; }
        ctx.lineTo(P[i][0] + jx, P[i][1] + jy);
      }
    };
    // 1) eraser mask = thick scribble, plate shows through it
    const m = s.m; m.setTransform(1, 0, 0, 1, 0, 0); m.globalCompositeOperation = "source-over"; m.clearRect(0, 0, 1080, 1920);
    m.lineCap = m.lineJoin = "round"; m.strokeStyle = "#000";
    m.lineWidth = 92; path(m, head, 10, 5); m.stroke();
    m.lineWidth = 70; path(m, head, 26, 9); m.stroke();
    if (s.img.complete && s.img.naturalWidth) {
      m.globalCompositeOperation = "source-in"; m.drawImage(s.img, 0, 0, 1080, 1920);
      m.globalCompositeOperation = "source-over";
    }
    g.drawImage(s.M, 0, 0);
    // 2) the wax: two loose crayon lines along the scribble, brightest at the moving tip, faint residue behind
    const x = s.x; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, 1080, 1920);
    x.lineCap = x.lineJoin = "round";
    const hold = lt > tFull && lt <= tBack ? oCubic(clamp((lt - tFull) / 0.16)) : rewinding ? 1 : 0;
    const resid = rewinding ? 0.1 : 0.3 - 0.24 * hold;
    const seg = 60;                       // px of path per drawing chunk
    for (let a = 0; a < head; a += seg) {
      const b = Math.min(head, a + seg + 4), behind = head - b;
      const al = resid + (1 - resid) * Math.exp(-behind / (rewinding ? 260 : 520)) * (lt > tFull && !rewinding ? 1 - hold : 1);
      x.globalAlpha = clamp(al);
      for (const [w, jit, sd, col] of [[22, 30, 21, this.params.crayon], [12, 46, 33, "#9C3A22"]]) {
        x.beginPath(); const r = rng(sd + Math.floor(a / seg) * 7);
        const [ax, ay] = this.at(s, a); x.moveTo(ax + (r() - .5) * jit * .4, ay + (r() - .5) * jit * .4);
        for (let q = a + 12; q <= b; q += 12) { const [qx, qy] = this.at(s, q); x.lineTo(qx + (r() - .5) * jit * .5, qy + (r() - .5) * jit * .5); }
        x.lineWidth = w; x.strokeStyle = col; x.stroke();
      }
    }
    x.globalAlpha = 1;
    if (!s.tooth) s.tooth = x.createPattern(s.T, "repeat");
    x.globalCompositeOperation = "destination-out"; x.fillStyle = s.tooth; x.fillRect(0, 0, 1080, 1920);
    x.globalCompositeOperation = "source-over";
    // soft waxy lift + a faint warm shadow so the crayon sits on the "paper" of the frame
    g.save(); g.shadowColor = "rgba(40,18,6,.35)"; g.shadowBlur = 3; g.shadowOffsetX = -1; g.shadowOffsetY = 2;
    g.globalAlpha = 0.95; g.drawImage(s.X, 0, 0); g.restore();
    // crayon tip: a fat waxy dab where the hand is right now
    if (lt < tFull - 0.02 || (rewinding && f < 0.995 && f > 0.005)) {
      const [hx, hy] = this.at(s, head);
      g.fillStyle = this.params.crayon; g.globalAlpha = 0.9; g.beginPath(); g.ellipse(hx, hy, 14, 11, -0.4, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
    }
  },
});
