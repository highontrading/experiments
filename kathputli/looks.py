"""KATHPUTLI - lighting looks (ENGINE). A shot picks one with @shot(..., look="night") or a dict.
Lights registered while drawing (P.darkness / shotkit.light) become the look's point lights."""
LIGHTS = []      # (x, y, r, gain) world coords, filled while a shot draws

LOOKS = {
    # low warm sun behind the village, cool sky fill, long shadows toward camera
    "dawn": dict(ambient=(0.5, 0.52, 0.68), key=(0.95, 0.66, 0.4), haze=(0.93, 0.74, 0.55), sun=(1180, 1080),
                 set_key=0.6, shadow=(-1.1, 0.22), shadow_op=0.5, rays=0.25, ray_thresh=0.8, motes=40, mote_r=700,
                 exposure=0.62, glow=0.03, rim=1.4, sat=1.15, fg_shade=0.5),
    # full morning: brighter, less drama
    "day": dict(ambient=(0.66, 0.66, 0.74), key=(0.8, 0.66, 0.48), haze=(0.9, 0.8, 0.66), sun=(1300, 300),
                set_key=0.55, shadow=(-0.6, 0.18), shadow_op=0.4, rays=0.12, ray_thresh=0.85, motes=25, mote_r=700,
                exposure=0.6, glow=0.02, rim=0.9, sat=1.12, fg_shade=0.25),
    # outdoors at night: indigo ambient, warm lamps / footlights / torches
    "night": dict(ambient=(0.22, 0.27, 0.45), key=(1.7, 1.0, 0.45), haze=(0.18, 0.24, 0.4),
                  rays=0.3, ray_thresh=0.62, ray_src=220, motes=60, mote_r=500, back_rim=0.3, exposure=0.8,
                  glow=0.07, rim=1.5, lz=180, bloom_thresh=0.95, sat=1.08),
    # dusk at the house, a lamp in the niche
    "dusk": dict(ambient=(0.34, 0.35, 0.5), key=(1.6, 1.0, 0.5), haze=(0.7, 0.55, 0.52),
                 rays=0.25, ray_thresh=0.7, ray_src=160, motes=40, mote_r=380, back_rim=0.45,
                 back_rim_col=(0.6, 0.5, 0.65), exposure=0.75, glow=0.03, shadow=(1.2, 0.12), shadow_op=0.35,
                 bloom_thresh=0.95, sat=1.1),
    # dark interiors lit by one small flame
    "lamp": dict(ambient=(0.14, 0.16, 0.3), key=(2.0, 1.05, 0.48), haze=(0.08, 0.08, 0.14), lz=200, rays=0.3,
                 ray_thresh=0.75, ray_src=130, motes=40, mote_r=500, back_rim=0.55, exposure=0.62, glow=0.05,
                 rim=1.1, bloom_thresh=0.92, sat=1.05),
    # paper / documents on a table under a lamp
    "paper": dict(ambient=(0.55, 0.5, 0.5), key=(1.2, 0.9, 0.6), haze=(0.3, 0.25, 0.2), rays=0.0, motes=20,
                  mote_r=600, exposure=0.7, glow=0.02, rim=0.4, bloom_thresh=1.0, sat=1.05, sel_lines=False),
    # 1912 flashback: fire light, smoke
    "fire": dict(ambient=(0.2, 0.14, 0.16), key=(2.2, 0.95, 0.35), haze=(0.35, 0.2, 0.15), rays=0.35,
                 ray_thresh=0.6, ray_src=300, motes=120, mote_r=700, mote_col=(1.0, 0.55, 0.2), back_rim=0.2,
                 exposure=0.75, glow=0.1, rim=1.6, lz=160, bloom_thresh=0.9, sat=1.1),
    # the workshop above the sky: cold moonlight + one lamp
    "sky": dict(ambient=(0.2, 0.24, 0.42), key=(1.6, 1.05, 0.6), haze=(0.25, 0.3, 0.5), rays=0.35, ray_thresh=0.6,
                ray_src=260, motes=70, mote_r=700, mote_col=(0.8, 0.85, 1.0), back_rim=0.6, exposure=0.75,
                glow=0.06, rim=1.3, bloom_thresh=0.95, sat=1.05),
}


def get(name_or_dict, lights):
    lk = dict(LOOKS[name_or_dict]) if isinstance(name_or_dict, str) else dict(name_or_dict)
    if lights and "sun" not in lk:
        lk["lights"] = [l if len(l) == 4 else (l[0], l[1], l[2], 1.3 if k == 0 else 1.0) for k, l in enumerate(lights)]
    elif not lights and "sun" not in lk and "lights" not in lk:
        lk["lights"] = [(540, 600, 1400, 0.6)]
    return lk
