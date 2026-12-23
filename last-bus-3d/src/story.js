import * as THREE from 'three';
import { clamp, mix, smooth, noise2 } from './util.js';

/** Shared blocking: where things stand and what happens when. Metres and seconds. +z is towards Ghatmali. */
export const DURATION = 10;
export const FPS = 24;
export const STONE = new THREE.Vector3(4.02, 0, 0);
export const WOMAN = new THREE.Vector3(3.42, 0.045, 2.1);
export const LANE = 1.35;              // the bus drives on the left, which is +x here
export const BEND = -26;               // the road bends towards the hill before this z

export const roadCentre = z => z < BEND ? -0.0125 * (BEND - z) ** 2 : 0;

// Distance of the bus front from its stopping point, eased to a halt.
const STOP_Z = -8.4;
export function busState(t) {
	const stopAt = 8.35, brake = 3.1, speed = 9.2;
	let d;
	if (t > stopAt) d = 0;
	else if (t > stopAt - brake) d = speed * (stopAt - t) ** 2 / (2 * brake);
	else d = speed * brake / 2 + speed * (stopAt - brake - t);
	const z = STOP_Z - d;
	const x = roadCentre(z) + LANE;
	const heading = Math.atan2(roadCentre(z + 0.5) - roadCentre(z - 0.5), 1);
	const v = t > stopAt ? 0 : t > stopAt - brake ? speed * (stopAt - t) / brake : speed;
	const rough = v / speed;
	const settle = t > stopAt ? Math.exp(-(t - stopAt) * 4) * Math.sin((t - stopAt) * 11) : 0;
	return {
		x, z, heading,
		pitch: 0.010 * smooth(stopAt - brake, stopAt - 1, t) * (t < stopAt ? 1 : 0) + 0.010 * settle
			+ 0.0035 * rough * (noise2(t * 5.1, 3) - 0.5),
		roll: 0.008 * rough * (noise2(t * 3.3, 9) - 0.5) + 0.0008 * Math.sin(t * 70),
		lift: 0.03 * rough * (noise2(t * 6.7, 5) - 0.5) + 0.0015 * Math.sin(t * 63),
	};
}

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

/** A camera operator's hands: small, slow, never repeating. */
function handheld(t, amount, seed) {
	const n = k => (noise2(t * 0.9 + k * 13.7, seed) - 0.5) + 0.35 * (noise2(t * 2.7 + k * 7.1, seed + 40) - 0.5);
	return v3(n(1), n(2), n(3)).multiplyScalar(amount);
}

export const SHOTS = [
	{
		name: 'stone', start: 0, end: 3.7, fov: 27, aperture: 0.030, busLead: 1.45, night: 1, clearing: 4, moon: 0.10,
		exposure: () => 2.0,
		camera(t) {
			const k = smooth(-0.6, 4.4, t);
			return { eye: v3(3.42, mix(0.58, 0.62, k), mix(-5.3, -4.7, k)).add(handheld(t, 0.010, 1)),
				target: v3(3.70, 0.72, 0).add(handheld(t, 0.008, 2)), focus: mix(5.2, 4.6, k) };
		},
	},
	{
		name: 'bus', start: 3.7, end: 7.7, fov: 36, aperture: 0.013, night: 4, clearing: 9, moon: 0,
		exposure: t => mix(0.62, 0.24, smooth(3.6, 7.6, t)),
		camera(t) {
			const k = smooth(3.2, 8.4, t);
			return { eye: v3(3.02, mix(1.02, 1.08, k), mix(8.5, 7.7, k)).add(handheld(t, 0.02, 3)),
				target: v3(3.06, 1.42, 0).add(handheld(t, 0.02, 4)), focus: mix(6.4, 5.6, k) };
		},
	},
	{
		name: 'woman', start: 7.7, end: DURATION, fov: 25, aperture: 0.020, night: 2, clearing: 7, moon: 0.34,
		exposure: () => 0.68,
		camera(t) {
			const k = smooth(7.2, 10.6, t);
			return { eye: v3(2.62, 1.36, mix(-5.7, -4.9, k)).add(handheld(t, 0.016, 5)),
				target: v3(3.55, 1.02, 2.1).add(handheld(t, 0.012, 6)), focus: mix(7.75, 6.95, k) };
		},
	},
];

export const shotAt = t => SHOTS.find(s => t < s.end) ?? SHOTS[SHOTS.length - 1];
export const clampTime = t => clamp(t, 0, DURATION);
