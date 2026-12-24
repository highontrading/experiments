import { anklet } from '../props.js';

// The photograph that hangs in house ten, from head to feet, so that the anklets are in it. photo-07.py renders this, ages it and writes src/parts/07-photo.jpg.
const adorn = (who, R) => { for (const s of ['L', 'R']) { const a = who.attach('foot.' + s, anklet(R, false), { at: [0, .030, .004], rot: [.12, 0, 0] }); a.scale.set(1.0, 1.5, 1.0); } };
export default [{ set: 'photo', length: 1, eye: [.0, .84, 4.2], target: [.0, .585, 0], fov: 24.8, aperture: .003, enter: (w, a) => { adorn(a.meeru, .034); },
	cast: { aai: t => ({ hips: [-.14, .46, -.10], at: [-.14, 0, -.10], turn: .16, feet: [[.0, 0, .30], [-.22, 0, .28]], look: [.04, .98, 4], handL: { at: [.20, .62, .06], dir: [.3, -.4, .8], palm: [-1, 0, 0], curl: .35, elbow: [.1, -1, -.2] }, handR: { at: [.02, .565, .27], dir: [.9, -.12, .2], palm: [.2, -.6, -.6], curl: .35, elbow: [-.15, -1, 0] }, face: { smile: .55 }, still: true }),
		meeru: t => ({ at: [.185, 0, .24], turn: -.14, look: [.04, .98, 4], face: { smile: .45 }, still: true }) } }];
