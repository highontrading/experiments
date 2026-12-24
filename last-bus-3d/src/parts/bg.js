// Pictures used as views through windows and doors: see make-backdrops.sh
const S = (sky, o = {}) => ({ set: 'lake', opt: { sky }, fov: 60, aperture: .001, eye: (p, t, w) => w.front(6, -.95, 2.9, 1.9).toArray(), target: (p, t, w) => w.front(6, -.4, 14, .9).toArray(), enter: w => w.night(1), length: 1, ...o });
export default [S('dawn'), S('grey'), S('day'), S('dusk'), S('night')];
