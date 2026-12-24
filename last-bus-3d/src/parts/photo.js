import { anklet } from '../props.js';
// Mother and daughter in 1998: make-backdrops.sh turns this into baked/photo.jpg, which hangs in house ten
const adorn = who => { for (const s of ['L', 'R']) who.attach('foot.' + s, anklet(who.name === 'meeru' ? .030 : .040, false), { at: [0, .03, -.01] }); };
export default [{ set: 'photo', length: 1, eye: [0, .98, 3.0], target: [.03, .70, 0], fov: 32, aperture: .003, enter: (w, a) => { adorn(a.meeru); a.meeru.group.scale.setScalar(.94); },
	cast: { aai: t => ({ hips: [-.10, .46, -.10], at: [-.10, 0, -.10], turn: .10, feet: [[.06, 0, .36], [-.18, 0, .36]], look: [0, .98, 3], handL: { at: [.22, .74, .12], dir: [.5, -.2, .6], palm: [.2, -1, .2] }, handR: { at: [-.20, .56, .22], dir: [.5, -.1, 1], palm: [0, -1, 0] }, face: { smile: .55 }, still: true }),
		meeru: t => ({ at: [.24, 0, .16], turn: -.18, look: [0, .98, 3], face: { smile: .8 }, still: true }) } }];
