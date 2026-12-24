import * as THREE from 'three';
import { FilmCamera } from './film.js';
import { PASS, halton } from './util.js';

const SHUTTER = 0.5;

/**
 * The film camera for rooms: no fog or wet road, but any number of lamps with a real size.
 * Every pass moves each lamp to another point on its own surface, so shadows soften with distance.
 */
export class StageCamera extends FilmCamera {
	/** world.lamps: [{ light, home, size }] with size a radius or [x, y, z] half extents; world.setTime(t, shot, pass, passes) moves everything. */
	expose(world, shot, time, frame, samples, fps) {
		const { renderer, scene, camera } = this;
		renderer.autoClear = false;
		renderer.setRenderTarget(this.sum);
		renderer.setClearColor(0x000000, 0);
		renderer.clear();
		for (let s = 0; s < samples; s++) {
			const n = s + 1 + (frame % 32) * 7, t = time + (s + halton(n, 7)) * SHUTTER / fps / samples;
			const r = shot.aperture * Math.sqrt(halton(n, 2)), a = 2 * Math.PI * halton(n, 3);
			world.setTime(t, shot, s, samples);
			PASS.n = s;
			world.lamps.forEach(({ light, home, size }, i) => {
				// Lamps take turns to move and redraw their shadows, which halves the shadow work.
				light.shadow.autoUpdate = false;
				if (s && (s + i) % 2) return;
				light.shadow.needsUpdate = true;
				// The same places on the lamp in every frame: places that change with the frame made the walls flicker.
				const k = (s >> 1) + 1 + i * 17, y = 1 - 2 * halton(k, 5), turn = 2 * Math.PI * halton(k, 2), q = Math.sqrt(1 - y * y) * size;
				if (size.length) light.position.set(home.x + size[0] * (2 * halton(k, 2) - 1), home.y + size[1] * y, home.z + size[2] * (2 * halton(k, 3) - 1));
				else light.position.set(home.x + q * Math.cos(turn), home.y + y * size, home.z + q * Math.sin(turn));
			});
			this.aim(shot.camera(t), shot.fov, r * Math.cos(a), r * Math.sin(a), halton(n, 5) - .5, halton(n, 7) - .5);
			renderer.shadowMap.needsUpdate = true;
			renderer.setRenderTarget(this.main);
			renderer.clear();
			renderer.render(scene, camera);
			this.add.material.uniforms.colour.value = this.main.texture;
			this.add.material.uniforms.weight.value = 1 / samples;
			this.pass(this.add, this.sum);
		}
		this.finish(shot, time, frame, world.fade?.(time) ?? 1);
	}
}
