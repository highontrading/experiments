// Runs inside the page: puts the scene into the exact state of one frame, then takes the picture.
window.director = (() => {
  let S, spec, T, cur = null; const ease = k => k * k * (3 - 2 * k), lerp = (a, b, k) => a + (b - a) * k;
  const path = (pts, k) => new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), false, 'centripetal').getPoint(k);
  return {
    setup(s) { spec = s; S = window.stage; T = S.ctx.THREE; window.HOLD = 1; S.renderer.setAnimationLoop(null); S.controls.enabled = false; S.controls.enableDamping = false; for (const p of S.live) { p.at = null; p.arrive(1); } S.ctx.env.calm = false; },
    shoot(s, i) {
      const env = S.ctx.env, P = S.ctx.parts, fps = spec.fps, dt = 1 / fps, n = Math.round(s.secs * fps), k = n > 1 ? i / (n - 1) : 0, rate = s.rate ?? 1;
      if (cur !== s.name + (i - 1)) { // jumped here: run the moving parts forward from the start of the shot, without drawing
        env.time = s.t0 ?? 100; env.rain = s.rain ?? 0; P.gulls.reset?.(); P.boat.sail?.(s.boat ?? -1);
        for (const id of ['lighthouse', 'cottage', 'jetty']) { S.ctx.state[id].on = true; }
        P.lighthouse.turn?.(s.beam ?? 0); P.cottage.seed?.();
        for (let j = -60; j < i; j++) { const go = j >= 0; if (go) env.time += dt * rate; S.setHour(hour(s, Math.max(0, j) / Math.max(1, n - 1))); for (const p of S.live) p.tick?.(go ? dt * rate : (p.id === 'cottage' ? .1 : p.id === 'boat' && (s.boat ?? -1) >= 0 ? dt : 0), env.time); }
        S.setHour(hour(s, k)); S.sky.film(sky(s, k), env.rain);
      }
      cur = s.name + i; env.time += dt * rate; const h = hour(s, k); S.setHour(h);
      for (const p of S.live) p.tick?.(dt * rate, env.time);
      if (s.lapse && i % (s.lapse.every ?? 1) === 0) S.sky.film(sky(s, k), env.rain);
      const e = s.linear ? k : lerp(k, ease(k), .6), cam = S.camera; let eye = path(s.eye, e), look = path(s.look, e);
      if (s.follow) { const b = P.boat.root.children[0].position; eye = eye.clone().add(new T.Vector3(b.x, 0, b.z)); look = look.clone().add(new T.Vector3(b.x, 0, b.z)); }
      cam.position.copy(eye); cam.lookAt(look); cam.fov = lerp(s.fov?.[0] ?? 45, s.fov?.[1] ?? s.fov?.[0] ?? 45, e); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); S.sky.dome.position.copy(cam.position);
      S.key.color.copy(env.light); S.key.intensity = 1 - env.rain * .82; S.renderer.toneMappingExposure = env.exposure * (1 + env.rain * .35) * (s.expose ?? 1); S.bloom.threshold = 1.5 / S.renderer.toneMappingExposure; S.renderer.shadowMap.needsUpdate = true;
      S.composer.render(); return document.getElementById('view').toDataURL('image/jpeg', .95);
    } };
  function hour(s, k) { return Array.isArray(s.hour) ? lerp(s.hour[0], s.hour[1], k) : s.hour; }
  function sky(s, k) { return (s.sky ?? 400) + (s.lapse ? s.lapse.wind * k : 0); }
})();
