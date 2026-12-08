// VIBE FX end card: the reel's last frame softens away and a comment-to-DM call to action plays out.
// Same contract as a reel page for engine/render.js: window.ready, window.renderAt(t), window.CFG.T.
// CFG: { fps, T, vol: "01", n: 12, next: "02", key: "VIBE", bg: "/build/r01/frames/00450.jpg" }
"use strict";
(() => {
const CFG = window.CFG, W = 1080, H = 1920;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const prog = (t, t0, d) => clamp((t - t0) / d);
const oCubic = p => 1 - Math.pow(1 - p, 3), oExpo = p => p >= 1 ? 1 : 1 - Math.pow(2, -10 * p);
const ioCubic = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
function spring(s, z = 0.7, w = 14) { if (s <= 0) return 0; const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * s) * (Math.cos(wd * s) + (z * w / wd) * Math.sin(wd * s)); }
function rng(seed) { let s = Math.floor(seed) % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const $ = (id) => document.getElementById(id);
const op = (e, o) => { e.style.opacity = clamp(o).toFixed(4); };
const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen"];

// ---------------------------------------------------------------- build
const KEY = CFG.key, N = CFG.n;
document.body.innerHTML = `
<div id="frame">
  <img id="bg" src="${CFG.bg}">
  <div id="shade"></div>
  <div id="glow"></div>
  <div id="hud"><div id="bar">${"<i></i>".repeat(N)}</div>
    <div id="top"><div id="brand"><span class="dot"></span>VIBE FX</div><div id="count">VOL.${CFG.vol} — <b>${String(N).padStart(2, "0")}</b> / ${String(N).padStart(2, "0")}</div>
      <div id="count2">VOL.${CFG.vol} — <b>COMPLETE</b></div></div></div>
  <div id="head">
    <div class="ln"><span id="l1">Comment <i>${KEY}</i></span></div>
    <div class="ln"><span id="l2">and I’ll <i>DM you</i></span></div>
  </div>
  <p id="sub">All ${N} effects from this reel,<br>straight to your inbox.</p>
  <div id="comp" class="glass">
    <div class="av">Y</div>
    <div id="field"><span id="ph">Add a comment…</span><span id="typed"></span><span id="caret"></span></div>
    <div id="send"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></div>
  </div>
  <div id="post" class="glass">
    <div class="av">Y</div>
    <div class="pt"><div class="who">you <span>now</span></div><div class="kw">${KEY}</div></div>
    <div id="heart"><svg viewBox="0 0 24 24" width="46" height="46"><path id="hp" d="M12 20.3s-7.6-4.6-9.4-9.3C1.4 7.6 3.6 4.4 7 4.4c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.2 4.4 6.6-1.8 4.7-9.4 9.3-9.4 9.3Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></div>
  </div>
  <div id="dm" class="glass">
    <div class="ic"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M21.5 2.5 10.6 13.4M21.5 2.5l-7 19-3.9-8.1-8.1-3.9 19-7Z" fill="none" stroke="#121820" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
    <div class="dt"><div class="t1">VIBE FX sent you a message</div><div class="t2">Vol. ${CFG.vol} · all ${N} effects, ready to use</div></div>
    <div class="tm">now</div>
  </div>
  <div id="follow" class="pill">Follow for Vol. ${CFG.next} <span class="ar">→</span></div>
  <div id="vig"></div><div id="wm" class="on-dark">@ideabro.studio</div><canvas id="grain" width="${W}" height="${H}"></canvas>
</div>`;
const st = document.createElement("style");
st.textContent = `
:root{--faint:rgba(240,244,246,.34);--muted:rgba(240,244,246,.6);--hair:rgba(240,244,246,.2);--glass:rgba(20,28,36,.58);--glass-border:rgba(240,244,246,.2);--glass-hi:rgba(255,255,255,.08);--ember:#C8834F;--copper:#C8834F}
body{color:var(--ivory)} .glass,.pill{color:var(--ivory)}
#bg{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:50% 42%}
#shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,20,26,.55) 0%,rgba(14,20,26,.3) 45%,rgba(14,20,26,.66) 100%)}
#glow{position:absolute;left:110px;top:780px;width:800px;height:560px;border-radius:50%;background:radial-gradient(closest-side,rgba(200,131,79,.16),transparent);filter:blur(30px)}
#hud{position:absolute;inset:0}
#bar{position:absolute;left:72px;right:72px;top:132px;height:3px;display:flex;gap:6px}
#bar i{flex:1;height:3px;border-radius:2px;background:var(--ivory)}
#top{position:absolute;left:72px;right:72px;top:160px;height:30px}
#brand{position:absolute;left:0;top:0;font:700 22px var(--mono);letter-spacing:.28em;color:var(--ivory);display:flex;align-items:center;gap:14px}
#count,#count2{position:absolute;right:0;top:0;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap}
#count b,#count2 b{color:var(--ivory);font-weight:700}
#head{position:absolute;left:84px;right:60px;top:318px}
.ln{overflow:hidden;height:150px;padding-left:4px}
.ln span{display:block;font:400 140px/1.02 var(--serif);letter-spacing:-.02em;color:var(--ivory);white-space:nowrap}
.ln i{font-style:italic}#l1 i{color:var(--saffron)}
#sub{position:absolute;left:88px;width:820px;top:660px;font:500 38px/1.35 var(--sans);color:var(--bone)}
#comp{position:absolute;left:84px;width:836px;top:872px;height:136px;border-radius:68px;display:flex;align-items:center;gap:26px;padding:0 22px 0 26px}
.av{flex:none;width:84px;height:84px;border-radius:50%;background:linear-gradient(150deg,#26313B,#151C23);border:1px solid var(--hair);display:flex;align-items:center;justify-content:center;font:600 34px var(--sans);color:var(--bone)}
#field{flex:1;position:relative;height:84px;display:flex;align-items:center;white-space:nowrap}
#ph{position:absolute;left:0;font:500 40px var(--sans);color:var(--faint)}
#typed{font:800 60px var(--sans);letter-spacing:.06em;color:var(--ivory)}
#caret{display:inline-block;width:5px;height:62px;margin-left:8px;border-radius:3px;background:var(--ember)}
#send{flex:none;width:96px;height:96px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#26313B;color:rgba(240,244,246,.4);box-shadow:0 0 0 rgba(200,131,79,0)}
#post{position:absolute;left:84px;width:836px;top:1040px;height:156px;display:flex;align-items:center;gap:26px;padding:0 34px 0 26px;border-radius:34px}
.pt{flex:1}.who{font:600 28px var(--sans);color:var(--bone)}.who span{color:var(--faint);font-weight:500;margin-left:12px}
.kw{font:800 50px/1.1 var(--sans);letter-spacing:.06em;color:var(--ivory);margin-top:4px}
#heart{flex:none;width:64px;height:64px;display:flex;align-items:center;justify-content:center;color:var(--muted)}
#dm{position:absolute;left:84px;width:836px;top:1224px;height:150px;display:flex;align-items:center;gap:26px;padding:0 34px 0 26px;border-radius:34px}
.ic{flex:none;width:84px;height:84px;border-radius:50%;background:var(--ember);display:flex;align-items:center;justify-content:center;box-shadow:0 0 40px rgba(200,131,79,.35)}
.dt{flex:1}.t1{font:700 32px var(--sans);color:var(--ivory)}.t2{font:500 28px var(--sans);color:var(--muted);margin-top:6px}
.tm{font:500 22px var(--mono);letter-spacing:.14em;color:var(--faint);text-transform:uppercase}
#follow{position:absolute;left:502px;top:1424px;transform:translateX(-50%);font:600 34px var(--sans);color:var(--ivory);padding:24px 44px;white-space:nowrap}
#follow .ar{color:var(--ember);font-weight:700}
#vig{position:absolute;inset:0;background:radial-gradient(120% 85% at 50% 42%,transparent 55%,rgba(10,16,22,.5) 100%)}
#grain{position:absolute;left:0;top:0;mix-blend-mode:overlay;opacity:.2}`;
document.head.appendChild(st);

// grain: the same seeded tiles as the reel runtime, so the texture carries across the cut
const GT = [0, 1, 2, 3].map(s => { const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), im = g.createImageData(256, 256), r = rng(101 + s * 977);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - .5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return c; });
const gx = $("grain").getContext("2d");
function grain(F) { gx.clearRect(0, 0, W, H); const r = rng(F * 13 + 7), ox = Math.floor(r() * 256), oy = Math.floor(r() * 256), tile = GT[F % 4];
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) gx.drawImage(tile, x, y); }

// ---------------------------------------------------------------- frame
const T_TYPE = 0.6, T_POST = 1.08, T_SENT = 1.15, T_HEART = 1.38, T_DM = 1.52, T_FOL = 1.72;
window.renderAt = async (t) => {
  const F = Math.round(t * CFG.fps);
  // 1. last frame softens and sinks back
  const b = ioCubic(prog(t, 0, 0.45));
  $("bg").style.transform = `scale(${(1 + 0.08 * b).toFixed(4)})`;
  $("bg").style.filter = `blur(${(30 * b).toFixed(2)}px) brightness(${(1 - 0.5 * b).toFixed(3)}) saturate(${(1 - 0.35 * b).toFixed(3)})`;
  op($("shade"), b); op($("glow"), oCubic(prog(t, 0.5, 0.8)) * (0.85 + 0.15 * Math.sin(t * 2.2)));
  // HUD row: identical to the reel's last frame, then the counter turns to COMPLETE
  const c = oCubic(prog(t, 0.3, 0.3));
  op($("count"), 1 - c); op($("count2"), c);
  $("count2").style.transform = `translateY(${((1 - oExpo(prog(t, 0.3, 0.4))) * 18).toFixed(1)}px)`;
  // 2. headline rises through its masks, line by line
  [["l1", 0.08], ["l2", 0.17]].forEach(([id, t0]) => { const p = oExpo(prog(t, t0, 0.62));
    $(id).style.transform = `translateY(${((1 - p) * 180).toFixed(1)}px)`; });
  const s = oCubic(prog(t, 0.3, 0.4)); op($("sub"), s); $("sub").style.transform = `translateY(${((1 - s) * 22).toFixed(1)}px)`;
  // 3. composer springs up, the keyword types in, Post fires
  const cp = spring(t - 0.36, 0.72, 13), cO = oCubic(prog(t, 0.36, 0.22));
  op($("comp"), cO); $("comp").style.transform = `translateY(${((1 - cp) * 60).toFixed(1)}px) scale(${(0.95 + 0.05 * cp).toFixed(4)})`;
  const nT = t >= T_SENT ? 0 : Math.min(KEY.length, Math.max(0, Math.floor((t - T_TYPE) / 0.07) + 1));
  $("typed").textContent = KEY.slice(0, nT);
  op($("ph"), nT ? 0 : 1);
  const blink = nT > 0 && nT < KEY.length ? 1 : (Math.floor(t * 2.6) % 2 ? 0.15 : 1);
  op($("caret"), t < 0.5 || t >= T_SENT ? 0 : blink);
  const ready = nT === KEY.length && t < T_SENT;
  const press = t >= T_POST && t < T_POST + 0.22 ? Math.sin(prog(t, T_POST, 0.22) * Math.PI) : 0;
  const sendEl = $("send");
  sendEl.style.background = ready ? "#C8834F" : "#26313B"; sendEl.style.color = ready ? "#121820" : "rgba(240,244,246,.4)";
  sendEl.style.transform = `scale(${(1 - 0.14 * press).toFixed(4)})`;
  sendEl.style.boxShadow = `0 0 ${(60 * press).toFixed(1)}px rgba(200,131,79,${(0.7 * press).toFixed(3)})`;
  // 4. the posted comment lands, gets a heart
  const pp = spring(t - T_SENT, 0.62, 14), pO = oCubic(prog(t, T_SENT, 0.2));
  op($("post"), pO); $("post").style.transform = `translateY(${((1 - pp) * -70).toFixed(1)}px) scale(${(0.96 + 0.04 * pp).toFixed(4)})`;
  const h = t >= T_HEART, hp = spring(t - T_HEART, 0.4, 18);
  $("hp").setAttribute("fill", h ? "#C8834F" : "none"); $("heart").style.color = h ? "#C8834F" : "rgba(240,244,246,.56)";
  $("heart").style.transform = `scale(${h ? (0.6 + 0.4 * hp).toFixed(4) : 1})`;
  // 5. the DM arrives
  const dp = spring(t - T_DM, 0.7, 13), dO = oCubic(prog(t, T_DM, 0.22));
  op($("dm"), dO); $("dm").style.transform = `translateY(${((1 - dp) * 80).toFixed(1)}px)`;
  // 6. follow pill
  const fp = spring(t - T_FOL, 0.6, 14), fO = oCubic(prog(t, T_FOL, 0.2));
  op($("follow"), fO); $("follow").style.transform = `translateX(-50%) scale(${(0.9 + 0.1 * fp).toFixed(4)})`;
  // slow drift on the whole card while it holds
  const drift = Math.max(0, t - 1.9) * 6;
  ["head", "sub", "comp", "post", "dm", "follow"].forEach(id => { $(id).style.marginTop = `${(-drift).toFixed(2)}px`; });
  grain(F);
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
};
window.ready = (async () => {
  await Promise.all(["400 168px Serif", "italic 400 168px Serif", "500 22px Mono", "700 22px Mono", "800 60px 'Inter Display'",
    "600 34px 'Inter Display'", "500 38px 'Inter Display'"].map(f => document.fonts.load(f).catch(() => {})));
  await document.fonts.ready;
})();
window.OUTRO_LINE = `Comment vibe F X, and I'll DM you.`;
})();
