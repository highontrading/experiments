// VIBE FX · PINK end card (~2.6 s): the last frame melts into a blush veil, "Comment VIBEFX / and I'll DM you"
// sets in serif, the keyword types into a cream comment box, posts, gets a heart, and the DM lands.
// Same contract as a reel page for engine/render.js: window.ready, window.renderAt(t), window.CFG.T.
// CFG: { fps, T, vol, n, key: "VIBEFX", bg: "/build/pk_r01/frames/00372.jpg" }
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
const KEY = CFG.key, N = CFG.n;
const HEART = `<path d="M12 20.3s-7.6-4.6-9.4-9.3C1.4 7.6 3.6 4.4 7 4.4c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.2 4.4 6.6-1.8 4.7-9.4 9.3-9.4 9.3Z" stroke-width="1.8" stroke-linejoin="round"/>`;
document.body.innerHTML = `
<div id="frame">
  <img id="bg" src="${CFG.bg}"><div id="veil"></div><div id="bloom"></div>
  <div id="hud"><div id="bar">${"<i></i>".repeat(N)}</div>
    <div id="top"><div id="brand"><span class="dot"></span>VIBE FX</div>
      <div id="count">${CFG.vol} — <b>${String(N).padStart(2, "0")}</b> / ${String(N).padStart(2, "0")}</div>
      <div id="count2">${CFG.vol} — <b>COMPLETE</b></div></div></div>
  <div id="head">
    <div class="ln"><span id="l1">Comment</span></div>
    <div class="ln k"><span id="l2">${KEY}<em class="dt"></em></span></div>
    <div class="ln"><span id="l3"><i>and I’ll DM you</i></span></div>
  </div>
  <div id="comp" class="glass"><div class="av">Y</div>
    <div id="field"><span id="ph">Add a comment…</span><span id="typed"></span><span id="caret"></span></div>
    <div id="send">Post</div></div>
  <div id="post" class="glass"><div class="av av2">Y</div>
    <div class="pt"><div class="who">you <span>· now</span></div><div class="kw">${KEY}</div></div>
    <div id="heart"><svg viewBox="0 0 24 24" width="50" height="50"><g id="hp" fill="none" stroke="currentColor">${HEART}</g></svg></div></div>
  <div id="dm" class="card-wine"><div class="ic"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M21.5 2.5 10.6 13.4M21.5 2.5l-7 19-3.9-8.1-8.1-3.9 19-7Z" fill="none" stroke="#FFF7F0" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
    <div class="dtx"><div class="t1">VIBE FX sent you a message</div><div class="t2">All ${N} effects, ready to use</div></div><div class="tm">now</div></div>
  <div id="vig"></div><canvas id="grain" width="${W}" height="${H}"></canvas>
</div>`;
const st = document.createElement("style");
st.textContent = `
#bg{position:absolute;left:0;top:0;width:${W}px;height:${H}px;transform-origin:50% 42%}
#veil{position:absolute;inset:0;background:linear-gradient(180deg,rgba(250,224,226,.50) 0%,rgba(246,212,216,.36) 50%,rgba(236,186,194,.62) 100%)}
#bloom{position:absolute;left:60px;top:560px;width:960px;height:700px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,247,240,.75),rgba(255,247,240,0));filter:blur(20px)}
#hud{position:absolute;inset:0}
#bar{position:absolute;left:72px;right:72px;top:132px;height:3px;display:flex;gap:6px}
#bar i{flex:1;height:3px;border-radius:2px;background:var(--ink)}
#top{position:absolute;left:72px;right:72px;top:160px;height:30px}
#brand{position:absolute;left:0;top:0;font:700 22px var(--mono);letter-spacing:.28em;color:var(--ink);display:flex;align-items:center;gap:14px}
#count,#count2{position:absolute;right:0;top:0;font:500 22px var(--mono);letter-spacing:.2em;color:var(--muted);white-space:nowrap}
#count b,#count2 b{color:var(--ink);font-weight:700}
#head{position:absolute;left:0;right:0;top:330px;text-align:center}
.ln{overflow:hidden;height:150px}
.ln span{display:inline-block;font:400 146px/1.02 var(--serif);letter-spacing:-.02em;color:var(--ink);white-space:nowrap}
.ln i{font-style:italic;color:var(--wine)}
.ln.k{height:196px}.ln.k span{font:800 176px/1.05 var(--sans);letter-spacing:.02em;color:var(--wine);position:relative}
.dt{position:absolute;right:-30px;top:30px;width:22px;height:22px;border-radius:50%;background:var(--ember)}
#comp{position:absolute;left:110px;width:860px;top:900px;height:132px;border-radius:66px;display:flex;align-items:center;gap:24px;padding:0 20px 0 24px}
.av{flex:none;width:84px;height:84px;border-radius:50%;background:linear-gradient(150deg,#F8DADD,#E6A3AC);border:1px solid rgba(255,255,255,.8);display:flex;align-items:center;justify-content:center;font:600 34px var(--sans);color:var(--wine)}
.av2{background:linear-gradient(150deg,#8E2440,#5A132A);color:var(--cream)}
#field{flex:1;position:relative;height:84px;display:flex;align-items:center;white-space:nowrap}
#ph{position:absolute;left:0;font:500 40px var(--sans);color:var(--faint)}
#typed{font:800 56px var(--sans);letter-spacing:.05em;color:var(--ink)}
#caret{display:inline-block;width:5px;height:58px;margin-left:8px;border-radius:3px;background:var(--ember)}
#send{flex:none;width:136px;height:88px;border-radius:44px;display:flex;align-items:center;justify-content:center;font:700 32px var(--sans);background:rgba(42,11,20,.07);color:var(--faint)}
#post{position:absolute;left:110px;width:860px;top:1066px;height:150px;display:flex;align-items:center;gap:24px;padding:0 34px 0 24px;border-radius:34px}
.pt{flex:1}.who{font:600 28px var(--sans);color:var(--muted)}.who span{color:var(--faint);font-weight:500}
.kw{font:800 50px/1.1 var(--sans);letter-spacing:.05em;color:var(--ink);margin-top:4px}
#heart{flex:none;width:64px;height:64px;display:flex;align-items:center;justify-content:center;color:var(--muted)}
#dm{position:absolute;left:110px;width:860px;top:1250px;height:150px;display:flex;align-items:center;gap:24px;padding:0 34px 0 24px;border-radius:34px}
.ic{flex:none;width:84px;height:84px;border-radius:50%;background:var(--ember);display:flex;align-items:center;justify-content:center}
.dtx{flex:1}.t1{font:700 32px var(--sans);color:var(--cream)}.t2{font:500 27px var(--sans);color:rgba(255,247,240,.66);margin-top:6px}
.tm{font:500 22px var(--mono);letter-spacing:.14em;color:rgba(255,247,240,.5);text-transform:uppercase}
#vig{position:absolute;inset:0;background:radial-gradient(120% 85% at 50% 42%,transparent 60%,rgba(96,22,42,.28) 100%)}
#grain{position:absolute;left:0;top:0;mix-blend-mode:overlay;opacity:.16}`;
document.head.appendChild(st);
const GT = [0, 1, 2, 3].map(s => { const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), im = g.createImageData(256, 256), r = rng(101 + s * 977);
  for (let i = 0; i < im.data.length; i += 4) { const v = 128 + (r() - .5) * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); return c; });
const gx = $("grain").getContext("2d");
function grain(F) { gx.clearRect(0, 0, W, H); const r = rng(F * 13 + 7), ox = Math.floor(r() * 256), oy = Math.floor(r() * 256), tile = GT[F % 4];
  for (let y = -oy; y < H; y += 256) for (let x = -ox; x < W; x += 256) gx.drawImage(tile, x, y); }

// cue times (seconds into the card); engine/build.py places the matching sounds
const T_TYPE = 0.6, STEP = 0.07, T_POST = 1.08, T_SENT = 1.16, T_HEART = 1.38, T_DM = 1.55;
window.renderAt = async (t) => {
  const F = Math.round(t * CFG.fps);
  const b = ioCubic(prog(t, 0, 0.45));
  $("bg").style.transform = `scale(${(1 + 0.06 * b).toFixed(4)})`;
  $("bg").style.filter = `blur(${(26 * b).toFixed(2)}px) saturate(${(1 - 0.12 * b).toFixed(3)})`;
  op($("veil"), b); op($("bloom"), oCubic(prog(t, 0.2, 0.6)));
  const c = oCubic(prog(t, 0.25, 0.3)); op($("count"), 1 - c); op($("count2"), c);
  [["l1", 0.06], ["l2", 0.14], ["l3", 0.24]].forEach(([id, t0]) => { const p = oExpo(prog(t, t0, 0.55));
    $(id).style.transform = `translateY(${((1 - p) * 200).toFixed(1)}px)`; });
  const ds = spring(t - 0.5, 0.45, 18); $("l2").querySelector(".dt").style.transform = `scale(${ds.toFixed(3)})`;
  const cp = spring(t - 0.36, 0.72, 13); op($("comp"), oCubic(prog(t, 0.36, 0.22)));
  $("comp").style.transform = `translateY(${((1 - cp) * 60).toFixed(1)}px) scale(${(0.95 + 0.05 * cp).toFixed(4)})`;
  const nT = t >= T_SENT ? 0 : Math.min(KEY.length, Math.max(0, Math.floor((t - T_TYPE) / STEP) + 1));
  $("typed").textContent = KEY.slice(0, nT); op($("ph"), nT ? 0 : 1);
  op($("caret"), t < 0.5 || t >= T_SENT ? 0 : (nT > 0 && nT < KEY.length ? 1 : (Math.floor(t * 3) % 2 ? 0.2 : 1)));
  const ready = nT === KEY.length && t < T_SENT;
  const press = t >= T_POST && t < T_POST + 0.18 ? Math.sin(prog(t, T_POST, 0.18) * Math.PI) : 0;
  const se = $("send"); se.style.background = ready ? "#FF5A1F" : "rgba(42,11,20,.07)"; se.style.color = ready ? "#FFF7F0" : "rgba(42,11,20,.3)";
  se.style.transform = `scale(${(1 - 0.12 * press).toFixed(4)})`;
  const pp = spring(t - T_SENT, 0.64, 15); op($("post"), oCubic(prog(t, T_SENT, 0.16)));
  $("post").style.transform = `translateY(${((1 - pp) * -64).toFixed(1)}px) scale(${(0.96 + 0.04 * pp).toFixed(4)})`;
  const h = t >= T_HEART, hp = spring(t - T_HEART, 0.4, 18);
  $("hp").setAttribute("fill", h ? "#FF5A1F" : "none"); $("heart").style.color = h ? "#FF5A1F" : "rgba(42,11,20,.5)";
  $("heart").style.transform = `scale(${h ? (0.6 + 0.4 * hp).toFixed(4) : 1})`;
  const dp = spring(t - T_DM, 0.7, 13); op($("dm"), oCubic(prog(t, T_DM, 0.18)));
  $("dm").style.transform = `translateY(${((1 - dp) * 80).toFixed(1)}px)`;
  const drift = Math.max(0, t - 1.8) * 6;
  ["head", "comp", "post", "dm"].forEach(id => { $(id).style.marginTop = `${(-drift).toFixed(2)}px`; });
  grain(F);
  await document.fonts.ready;
  await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
};
window.ready = (async () => {
  await Promise.all(["400 146px Serif", "italic 400 146px Serif", "500 22px Mono", "700 22px Mono", "800 60px 'Inter Display'",
    "600 34px 'Inter Display'", "500 38px 'Inter Display'"].map(f => document.fonts.load(f).catch(() => {})));
  await document.fonts.ready;
})();
})();
