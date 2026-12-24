import * as THREE from 'three';
import { BED, drowned, lakeside } from './village.js';
import { Room } from './room.js';
import { rainfall, skyDome } from './shore.js';
import { watchroom } from './watchroom.js';
import { bedroom, damFoot, hillRoad, houseInside, photoStudio, tunnel } from './inside.js';

const set = (kind, make) => Object.assign(make, { kind });

/** Everywhere the story goes. Each gives a world; see the notes on each file for what can be moved in it. */
export const SETS = {
	/** The lake, the shore and the dam. opt: { ruined, sky, street } */
	lake: set('lake', (film, renderer, opt) => lakeside(film, renderer, opt)),
	/** The street under forty feet of water. world.street.setLit(..) */
	street: set('lake', async (film, renderer, opt) => {
		const under = new Room(), street = await drowned(under, { lit: 5, ...opt });
		return { air: new THREE.Group(), under: under.root, dry: false, water: film.waterMesh(), ceiling: film.ceilingMesh(), lamps: street.lamps, glows: { air: [], water: street.glows },
			airLight: new THREE.Vector3(), waterLight: new THREE.Vector3(.0022, .0185, .0200), setTime: street.setTime, street, exposure: 2.8, BED };
	}),
	watch: set('room', (film, renderer, opt) => watchroom(opt)),
	/** Inside one of the houses. opt: { kind: 'joshi' | 'six' | 'dust' | 'ten', time } */
	house: set('lake', houseInside),
	bedroom: set('lake', bedroom), tunnel: set('lake', tunnel), foot: set('lake', damFoot), road: set('lake', hillRoad), photo: set('lake', photoStudio),
	/** The village street in air: opt { level } metres of water over it (0 is dry). For 1998 and for what Meera sees at the bottom. */
	village: set('lake', async (film, renderer, { level = 0, sky = 'night', ...opt } = {}) => {
		const air = new Room(), street = await drowned(air, { dry: true, lit: 10, haze: 3, ...opt, lift: -BED - level }), dome = skyDome(); air.root.add(dome.mesh, dome.sun, dome.sun.target, dome.fill); street.fill.visible = street.moon.visible = false;
		const world = { air: air.root, under: new THREE.Group(), room: air, stage: air.root, nowater: !(level > 0), water: film.waterMesh(), ceiling: film.ceilingMesh(), dome, street, lamps: street.lamps, glows: { air: street.glows, water: [] }, airLight: new THREE.Vector3(), waterLight: new THREE.Vector3(), moving: [], rain: rainfall(),
			/** The street floor is at y = -level; the water is y = 0. */
			level(h) { street.holder.position.y = -BED - h; street.holder.updateMatrixWorld(true); world.nowater = !(h > 0); world.h = h; street.refresh(); }, h: level,
			setTime(t) { dome.setTime(t); street.setTime(t); for (const f of world.moving) f(t); } };
		air.root.add(world.rain.mesh); dome.set(sky, world); world.reset = () => { street.setLit(10); world.level(level); world.rain.amount = 0; }; return world;
	}),
};
