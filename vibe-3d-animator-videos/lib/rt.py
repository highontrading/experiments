"""Render frames for one scene: blender -b X.blend -P rt.py -- START END STEP OUTDIR W H SAMPLES. Skips frames already done."""
import bpy, sys, os, time
a = sys.argv[sys.argv.index('--') + 1:]; s, e, st, out, w, h, smp = int(a[0]), int(a[1]), int(a[2]), a[3], int(a[4]), int(a[5]), int(a[6])
sc = bpy.context.scene; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.render.resolution_percentage = 100
sc.cycles.samples = smp; sc.cycles.adaptive_threshold = 0.04; sc.cycles.adaptive_min_samples = 8
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_depth = '8'; sc.render.image_settings.compression = 15; sc.render.dither_intensity = 1.0
os.makedirs(out, exist_ok=True)
for f in range(s, e + 1, st):
    p = os.path.abspath(f'{out}/f_{f:04d}.png')
    if os.path.exists(p) and os.path.getsize(p) > 1000: continue
    t = time.time(); sc.frame_set(f); sc.render.filepath = p[:-4] + '.part.png'; bpy.ops.render.render(write_still=True); os.rename(p[:-4] + '.part.png', p); print(f'FRAME {f} {time.time() - t:.1f}', flush=True)
