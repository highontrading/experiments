export default [
	{ set: 'lake', eye: [8, 15, 38], target: [-5, 9.2, -40], fov: 50, enter: w => w.night(2) },
	{ set: 'lake', opt: { sky: 'day' }, eye: [2, 2.6, -8], target: [-12, 3.4, -45], fov: 45, enter: w => w.night(10, 0) },
];
