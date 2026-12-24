// The lake from the watch-room window, one picture for every night, then dusk, dawn and storm: see backdrops.py
const S = (sky, n) => ({ set: 'lake', opt: { sky }, eye: [8, 15, 38], target: [-5, 9.2, -40], fov: 50, aperture: .01, focus: 60, shadow: 78, length: 1, enter: w => w.night(n) });
export default [...Array.from({ length: 11 }, (_, n) => S('night', n)), S('dusk', 4), S('dawn', 1), S('storm', 9)];
