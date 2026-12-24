const W = o => ({ set: 'watch', fov: 45, ...o });
export default [
	W({ eye: [.34, 1.36, 1.9], target: [.21, 1.17, -.4], cast: { meera: t => ({ at: [.30, 0, -.62], hips: [.30, .50, -.62], feet: [[.40, 0, -.22], [.20, 0, -.22]], handL: { at: [.46, .80, -.10], palm: [0, -1, 0], dir: [-.3, 0, 1] }, handR: { at: [.12, .80, -.10], palm: [0, -1, 0], dir: [.3, 0, 1] } }) } }),
	W({ eye: [-.2, 1.4, .9], target: [.5, 1.0, -.7], enter: w => { w.tea.visible = w.steam.visible = true; } }),
	W({ eye: [.05, 1.12, -.36], target: [.03, .78, .03], fov: 34, focus: .42, aperture: .004, enter: w => { w.book.visible = true; } }),
	W({ eye: [.55, 1.08, .75], target: [.36, .9, .1], fov: 40, enter: (w, a) => { a.meera.hold('R', w.phone.hand); }, cast: { meera: t => ({ at: [.1, 0, -.45], turn: .4, handR: { at: [.02, 1.36, -.36], dir: [.2, .9, .2], palm: [.9, 0, .2], curl: 1.0, elbow: [-.7, -1, .2] } }) } }),
];
