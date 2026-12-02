"""The edit plan: every beat, its timing (seconds), and where it lives on the timeline."""

DUR = 836 / 30.0

# 3D text rings around the head: words land one by one, older words dim; the camera flies through at fly.
RINGS = [
    dict(words=[(0.00, 'are'), (0.22, 'you'), (0.46, 'looking'), (0.70, 'to')], t_out=1.35, fly=0.98),
    dict(words=[(12.45, 'all'), (12.58, 'VAs'), (12.92, 'are')], t_out=13.55, fly=13.18),
]

# Hero words: B = behind the head (needs the matte), F = in front on the shirt.
HEROES = [
    dict(text='hire', t_in=0.96, t_out=1.92, layer='B', anim='blur'),
    dict(text='assistant?', t_in=1.98, t_out=2.80, layer='F', anim='rise'),
    dict(text='trained', t_in=4.02, t_out=5.20, layer='B', anim='slide'),
    dict(text='industry', t_in=6.02, t_out=6.40, layer='F', anim='rise'),
    dict(text='fees', t_in=10.54, t_out=11.40, layer='B', anim='blur', strike=10.95),
    dict(text='contracts', t_in=11.68, t_out=12.42, layer='F', anim='rise', strike=12.12),
    dict(text='bilingual', t_in=13.16, t_out=14.25, layer='B', anim='slide'),
    dict(text='US hours', t_in=14.30, t_out=15.46, layer='F', anim='rise'),
    dict(text='everything', t_in=19.18, t_out=23.30, layer='B', anim='slide'),
    dict(text='call', t_in=24.90, t_out=25.62, layer='B', anim='blur'),
    dict(text='candidates', t_in=26.14, t_out=27.22, layer='B', anim='slide'),
    dict(text='free.', t_in=27.32, t_out=99, layer='F', anim='rise'),
]

# Small supporting words (thin navy). pos: 'top' = above the behind-head hero, 'front' = above the shirt hero.
SMALLS = [
    dict(words=[(1.40, 'a'), (1.56, 'virtual')], t_out=2.80, pos='front'),
    dict(words=[(2.86, "we'll"), (3.04, 'hire'), (3.28, 'you'), (3.50, 'a'), (3.72, 'highly')], t_out=5.20, pos='top'),
    dict(words=[(4.40, 'virtual'), (4.68, 'assistant'), (5.26, 'in'), (5.74, 'your')], t_out=6.40, pos='front'),
    dict(words=[(10.44, 'no')], t_out=11.40, pos='top'),
    dict(words=[(11.42, 'no')], t_out=12.42, pos='front'),
    dict(words=[(13.88, 'work'), (14.06, 'in')], t_out=15.46, pos='front'),
    dict(words=[(18.60, 'we'), (18.76, 'handle')], t_out=23.30, pos='top'),
    dict(words=[(23.42, 'click'), (23.58, 'the')], t_out=24.40, pos='top'),
    dict(words=[(24.40, 'to'), (24.58, 'book'), (24.78, 'a')], t_out=25.62, pos='top'),
    dict(words=[(25.68, 'interview')], t_out=27.22, pos='top'),
    dict(words=[(26.74, 'for')], t_out=99, pos='front'),
]

# Orbiting cards around the waist (depth-sorted in front of / behind him).
ORBITS = [
    dict(kind='stock', items=['24060', '23729', '24213', '21401'], t_in=0.0, t_out=1.38),
    dict(kind='chip', items=['English', 'Español', 'Bilingual ✓', 'US-based'], t_in=12.50, t_out=14.20),
    dict(kind='stock', items=['10446', '4844', '21377', '24060'], t_in=25.60, t_out=27.20),
]

# Abstract scenes reached through a lens-distortion cut.
SCENES = [
    dict(name='price', t_in=6.40, t_out=10.18),
    dict(name='tools', t_in=15.50, t_out=18.30),
]
TRANS = 0.20  # half-length of each lens-warp cut

CHECKLIST = dict(t_in=19.90, t_out=23.30, items=[('payroll', 20.06), ('compliance', 20.50), ('ongoing coaching', 22.08)])
BUTTON = dict(t_in=23.55, t_out=24.40, click=23.92)

# Camera punch-ins (also drawn as keyframe diamonds on the CAMERA track).
PUNCHES = [h['t_in'] for h in HEROES] + [r['fly'] for r in RINGS]

# Status pill under PROGRAM: (time, tag, text)
STATUS = [
    (0.00, 'cam', '3D camera pull-out · matte'),
    (0.20, '3d', '"are you looking to" on the 3D ring'),
    (0.96, 'text', '"hire" behind his head'),
    (1.98, 'text', '"assistant?" in front on his shirt'),
    (2.86, 'text', '"trained" slides in behind his head'),
    (5.26, 'text', '"industry" rises on his shirt'),
    (6.30, 'cut', 'distort cut → price scene'),
    (7.44, 'card', '$8/hr counter lands · VA card'),
    (10.10, 'cut', 'cut back · "no fees" strike'),
    (12.45, '3d', '"all VAs are" ring + chips'),
    (13.88, 'text', '"US hours" in front on his shirt'),
    (15.40, 'cut', 'distort cut → tools scene'),
    (18.22, 'text', '"everything" behind his head'),
    (19.90, 'card', 'checklist ticks on · ✓ ✓ ✓'),
    (23.42, 'ui', '"Learn More" button · cursor click'),
    (24.90, 'text', '"call" + interview cards'),
    (27.10, 'mix', 'voice + sfx · –14 LUFS ✓'),
    (27.55, 'render', 'render 1080×1920 · 30p ✓'),
]

TAG_COLORS = {
    'cam': (88, 150, 245), '3d': (88, 150, 245), 'text': (240, 196, 64), 'cut': (240, 120, 80),
    'card': (160, 120, 245), 'ui': (160, 120, 245), 'mix': (150, 110, 240), 'render': (110, 110, 120),
}

TRACKS = ['3D TEXT', 'TEXT', 'FRONT', 'SCENE', 'CARDS', 'MATTE', 'VIDEO', 'CAMERA', 'MIX']
TRACK_COLORS = {
    '3D TEXT': (120, 180, 245), 'TEXT': (240, 200, 70), 'FRONT': (240, 200, 70), 'SCENE': (160, 125, 245),
    'CARDS': (160, 125, 245), 'MATTE': (235, 235, 240), 'VIDEO': (240, 160, 130),
}
CURSOR_NAMES = {'3D TEXT': 'AI · 3d', 'TEXT': 'AI · text', 'FRONT': 'AI · badge', 'SCENE': 'AI · scene',
                'CARDS': 'AI · card', 'CAMERA': 'AI · camera', 'MIX': 'AI · mix'}


def clips():
    out = []
    for r in RINGS:
        for i, (t, w) in enumerate(r['words']):
            t1 = r['words'][i + 1][0] if i + 1 < len(r['words']) else r['fly']
            out.append(('3D TEXT', w.upper(), t, max(t1, t + 0.18)))
        out.append(('3D TEXT', 'FLY-THROUGH', r['fly'], r['t_out']))
    for h in HEROES:
        tr = 'TEXT' if h['layer'] == 'B' else 'FRONT'
        out.append((tr, h['text'].upper(), h['t_in'], min(h['t_out'], DUR)))
    for s in SCENES:
        out.append(('SCENE', 'ABSTRACT · ' + s['name'].upper(), s['t_in'] - TRANS, s['t_out'] + TRANS))
    for o in ORBITS:
        out.append(('CARDS', 'ORBIT · ' + ('STOCK' if o['kind'] == 'stock' else 'CHIPS'), o['t_in'], o['t_out']))
    out.append(('CARDS', 'CHECKLIST', CHECKLIST['t_in'], CHECKLIST['t_out']))
    out.append(('CARDS', 'BUTTON', BUTTON['t_in'], BUTTON['t_out']))
    out.append(('MATTE', 'HIM · KEY', 0.0, DUR))
    out.append(('VIDEO', 'raw.mp4 · va_ad', 0.0, DUR))
    return out
