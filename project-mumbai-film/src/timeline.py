"""Single source of truth: shots, overlays, VO and SFX placement for
'Who Gives Back to Mumbai?' - a Project Mumbai impact film (presented by Attention Labs)."""
import os
SCR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = f'{SCR}/src/site/img'
PL = f'{SCR}/film/plates'
CC = f'{SCR}/src/cc'
MIX = f'{SCR}/src/mix'

END = 96.4
TURN = 30.85        # music hit after the question; letterbox opens
IMPACT = 65.15      # anthem peak; numbers
FINAL = 78.87       # last big hit

# ---- grades
G_DAWN = dict(exposure=0.05, contrast=1.06, sat=1.05, temp=0.55, lift=(0.012, 0.016, 0.03), gain=(1.0, 0.97, 0.92))
G_CITY = dict(exposure=0.0, contrast=1.08, sat=0.95, temp=0.25, lift=(0.01, 0.014, 0.026), gain=(1.0, 0.98, 0.95))
G_NIGHT = dict(exposure=0.35, contrast=1.1, sat=1.1, temp=0.2, lift=(0.008, 0.012, 0.03), gain=(1.0, 0.97, 0.93))
G_WEIGHT = dict(exposure=-0.15, contrast=1.1, sat=0.5, temp=-0.55, lift=(0.012, 0.02, 0.035), gain=(0.95, 0.98, 1.0))
G_BW = dict(exposure=-0.1, contrast=1.15, bw=True, lift=(0.01, 0.012, 0.02), gain=(0.95, 0.96, 0.98))
G_HOPE = dict(exposure=0.08, contrast=1.07, sat=1.06, temp=0.28, lift=(0.012, 0.014, 0.022), gain=(1.0, 0.985, 0.95))
G_NUM = dict(exposure=-1.9, contrast=1.0, sat=0.45, temp=0.2, lift=(0.012, 0.008, 0.008), gain=(1.0, 0.9, 0.88))

def P(path, key=None, crop=None):
    k = key or os.path.splitext(os.path.basename(path))[0]
    return dict(path=path, key=k, crop=crop)

# camera presets
def push(z0=1.03, z1=1.13, cx0=.5, cx1=.5, cy0=.5, cy1=.5, dolly=0.07, px=0.0, py=0.0):
    return dict(z0=z0, z1=z1, cx0=cx0, cx1=cx1, cy0=cy0, cy1=cy1, dolly=dolly, px=px, py=py)
def truck(cx0=.44, cx1=.56, z=1.14, dolly=0.02, px=0.10, cy=.5):
    return dict(z0=z, z1=z + .03, cx0=cx0, cx1=cx1, cy0=cy, cy1=cy, dolly=dolly, px=px)

S = []   # shots
def shot(t0, t1, kind, xin=0.0, **kw):
    S.append(dict(t0=t0, t1=t1, kind=kind, xin=xin, **kw))

# ------------------------------------------------------------------ ACT I - THE CITY (letterboxed)
shot(0.00, 5.55, 'plate', src=P(f'{SCR}/src/clean/mdrive_2.png'), cam=push(1.02, 1.12, .52, .55, .52, .5, 0.05, px=0.04), grade=G_DAWN, fade_in=(0.0, 1.8))
shot(5.55, 7.15, 'plate', src=P(f'{SCR}/src/clean/train_platform.png'), cam=push(1.06, 1.16, .46, .5, .52, .5, 0.08), grade=G_CITY)
shot(7.15, 8.60, 'plate', src=P(f'{SITE}/2021_12_pexels-sudhir-sharma-4602259-2.jpg'), cam=truck(.46, .54, 1.1, 0.03, 0.08), grade=G_CITY)
shot(8.60, 10.27, 'plate', src=P(f'{SCR}/src/clean/mdrive_evening.png'), cam=truck(.52, .46, 1.08, 0.03, -0.10, .55), grade=G_DAWN)
shot(10.27, 12.95, 'plate', src=P(f'{SCR}/src/clean/mdrive_night01.png'), cam=push(1.05, 1.13, .5, .5, .45, .45, 0.05), grade=G_NIGHT)
# ------------------------------------------------------------------ ACT II - THE WEIGHT
shot(12.95, 15.40, 'clip', xin=0.5, src=f'{MIX}/48004.mp4', start=3.0, speed=0.8, cam=dict(z0=1.0, z1=1.08), grade=G_WEIGHT)
shot(15.40, 17.25, 'clip', src=f'{MIX}/13887.mp4', start=2.0, speed=0.85, cam=dict(z0=1.04, z1=1.0), grade=G_WEIGHT)
shot(17.25, 19.40, 'clip', src=f'{MIX}/3031.mp4', start=4.0, speed=0.9, cam=dict(z0=1.0, z1=1.07), grade=G_WEIGHT)
shot(19.40, 22.95, 'plate', src=P(f'{SCR}/src/clean/train_inside.png'), cam=push(1.02, 1.12, .5, .52, .5, .5, 0.08), grade=G_BW, fade_out=(21.7, 22.95))
shot(22.95, TURN, 'black')
# ------------------------------------------------------------------ ACT III - THE ANSWER (full frame)
shot(TURN, 33.55, 'plate', src=P(f'{PL}/st_shore_woman.png'), cam=push(1.02, 1.12, .5, .52, .5, .48, 0.08), grade=G_HOPE)
shot(33.55, 35.75, 'plate', src=P(f'{PL}/st_sealink_cleanup.png'), cam=truck(.45, .55, 1.04, 0.03, 0.08), grade=G_HOPE)
shot(35.75, 37.85, 'plate', src=P(f'{SITE}/2025_05_jallosh-34-2.jpg'), cam=push(1.02, 1.1, .5, .5, .5, .5, 0.06), grade=G_HOPE)
MOSAIC = [P(f'{SITE}/{f}') for f in (
    '2024_04_jallosh-24-march-2024-featured.jpg', '2024_11_The-Smiling-School-Project-september-2024-3-1.jpg',
    '2021_10_AGNI-RAKSHAK-4.jpg', '2026_02_Zero-waste-school-group.jpg', '2021_09_IMG-20200915-WA0016.jpg',
    '2024_05_jallosh-children-featured-image-report.jpg', '2021_12_WHEELCHAIR-BASKETBALL4.jpg',
    '2024_03_Manaswin_Session_Photo_5-1.jpg', '2021_10_ph_5067_93067.jpg', '2026_02_Navi-Mumbai-Plastic2.webp',
    '2025_06_AB-de-Villiers-Joins-Project-Mumbai.jpg', '2021_10_IMG_20190301_102333.jpg',
    '2024_05_Featured-image_01.jpg', '2026_05_mcw-feb-2027-launch.jpeg', '2024_11_featured-image.jpg',
    '2021_09_72464435_2486787078217209_5544325419290853376_o.jpg', '2026_02_Zero-waste-img.jpg',
    '2024_03_Road-safety-week-Organ-donation-session-Andheri-RTO.jpg')] + [P(f'{PL}/{f}.png') for f in (
    'st_station_youth', 'st_corporate_bags', 'st_wheelchair_cheer', 'st_fire_demo', 'st_pedestrian_kids', 'st_para_group')]
shot(37.85, 40.10, 'mosaic', tiles=MOSAIC, grade=G_HOPE)
shot(40.10, 42.30, 'plate', src=P(f'{PL}/st_skyline_cleanup.png'), cam=truck(.44, .56, 1.03, 0.02, 0.06), grade=G_HOPE, scrim=True)
shot(42.30, 44.20, 'plate', src=P(f'{SITE}/2024_04_jallosh-24-march-2024-featured.jpg'), cam=push(1.04, 1.12, .5, .5, .5, .48, 0.08), grade=G_HOPE, scrim=True)
shot(44.20, 46.40, 'plate', src=P(f'{PL}/st_school_bags.png'), cam=push(1.03, 1.1, .5, .52, .45, .45, 0.06), grade=G_HOPE, scrim=True)
shot(46.40, 48.70, 'plate', src=P(f'{SITE}/2024_11_The-Smiling-School-Project-september-2024-3-1.jpg'), cam=push(1.03, 1.12, .5, .5, .45, .45, 0.07), grade=G_HOPE, scrim=True)
shot(48.70, 50.20, 'plate', src=P(f'{SITE}/2024_03_Manaswin_Session_Photo_5-1.jpg'), cam=push(1.02, 1.08, .5, .5, .45, .45, 0.06), grade=G_HOPE, scrim=True)
shot(50.20, 51.90, 'plate', src=P(f'{SITE}/2021_10_IMG_20190301_102333.jpg'), cam=push(1.03, 1.1, .5, .5, .42, .42, 0.06), grade=G_HOPE, scrim=True)
shot(51.90, 54.90, 'plate', src=P(f'{SITE}/2021_10_AGNI-RAKSHAK-4.jpg'), cam=push(1.02, 1.1, .55, .5, .5, .5, 0.08), grade=G_HOPE, scrim=True)
shot(54.90, 56.45, 'plate', src=P(f'{PL}/st_pedestrian_kids.png'), cam=push(1.02, 1.08, .5, .5, .42, .42, 0.06), grade=G_HOPE, scrim=True)
shot(56.45, 59.60, 'plate', src=P(f'{SITE}/2024_03_Road-safety-week-Organ-donation-session-Andheri-RTO.jpg'), cam=truck(.46, .54, 1.04, 0.03, 0.07), grade=G_HOPE, scrim=True)
shot(59.60, 61.00, 'plate', src=P(f'{SITE}/2026_05_mcw-feb-2027-launch.jpeg'), cam=push(1.02, 1.08, .5, .5, .5, .5, 0.05), grade=G_HOPE, scrim=True)
shot(61.00, 62.00, 'plate', src=P(f'{PL}/st_corporate_bags.png'), cam=push(1.02, 1.08, .5, .5, .5, .5, 0.06), grade=G_HOPE, scrim=True)
shot(62.00, 63.40, 'plate', src=P(f'{PL}/st_station_youth.png'), cam=push(1.02, 1.08, .5, .5, .5, .5, 0.06), grade=G_HOPE, scrim=True)
shot(63.40, IMPACT, 'plate', src=P(f'{PL}/st_para_group.png'), cam=push(1.02, 1.1, .5, .5, .5, .5, 0.07), grade=G_HOPE, scrim=True)
# ------------------------------------------------------------------ ACT IV - THE IMPACT
shot(IMPACT, 70.10, 'plate', src=P(f'{PL}/st_skyline_cleanup.png'), cam=push(1.06, 1.16, .5, .5, .5, .5, 0.05), grade=G_NUM, blur=10)
shot(70.10, 75.40, 'plate', xin=0.8, src=P(f'{PL}/st_station_youth.png'), cam=push(1.06, 1.14, .5, .5, .5, .5, 0.05), grade=G_NUM, blur=10)
shot(75.40, 79.00, 'plate', xin=0.6, src=P(f'{SITE}/2024_11_Featured-image.png'), cam=push(1.02, 1.1, .5, .5, .5, .5, 0.07), grade=G_HOPE, scrim=True)
# ------------------------------------------------------------------ ACT V - KINDNESS
shot(79.00, 82.95, 'plate', xin=0.5, src=P(f'{SITE}/2024_05_jallosh-children-featured-image-report.jpg'), cam=push(1.02, 1.1, .5, .5, .42, .42, 0.07), grade=G_HOPE, scrim=True)
shot(82.95, 86.40, 'plate', xin=0.6, src=P(f'{SITE}/2021_10_ph_5067_93067.jpg'), cam=push(1.02, 1.09, .5, .5, .5, .5, 0.06), grade=G_HOPE, scrim=True)
shot(86.40, 93.10, 'endcard', xin=0.8)
shot(93.10, END, 'credit')

# ------------------------------------------------------------------ overlays
# type, args. Lower third system: eyebrow y=812, title baseline 900, caption baseline 952 (x=120)
LX = 120
O = []
def line(t_in, t_out, text, x=LX, y=880, **kw): O.append(('line', dict(t_in=t_in, t_out=t_out, text=text, x=x, baseline=y, **kw)))
def label(t_in, t_out, text, x=LX, y=812, **kw): O.append(('label', dict(t_in=t_in, t_out=t_out, text=text, x=x, y=y, **kw)))
def lower(t_in, t_out, eyebrow, title, caption=None):
    label(t_in, t_out, eyebrow)
    line(t_in + 0.05, t_out, title, y=900, fname='InterDisplay-SemiBold', size=78)
    if caption: line(t_in + 0.3, t_out, caption, y=952, fname='Inter-Regular', size=28, tracking=0, stagger=0.025, dur=0.6, opacity=0.86)

AB = 1.0  # act I/II lower text baseline (inside 2.39 letterbox: content 138..942)
label(1.2, 3.35, 'Mumbai  ·  18.94° N  72.83° E', y=860)
line(3.70, 5.15, 'Two crore stories.', y=868, fname='InterDisplay-Medium', size=70)
line(5.72, 6.95, 'It carries us.', y=868, fname='InterDisplay-Medium', size=70)
line(7.26, 8.40, 'It feeds us.', y=868, fname='InterDisplay-Medium', size=70)
line(8.78, 10.05, 'It never stops.', y=868, fname='InterDisplay-Medium', size=70)
line(10.44, 12.45, 'It gives us everything.', x=960, y=575, fname='InterDisplay-SemiBold', size=96, align='center')
line(15.46, 17.05, 'A heavy load.', y=868, fname='InterDisplay-Medium', size=70)
line(17.30, 19.20, 'Plastic on its shores.', y=868, fname='InterDisplay-Medium', size=70)
line(19.58, 21.75, 'Silent struggles in young minds.', y=868, fname='InterDisplay-Medium', size=70)
line(25.50, 30.50, 'So who gives back', x=960, y=520, fname='InterDisplay-SemiBold', size=104, align='center', exit_dur=0.3)
line(27.10, 30.50, 'to Mumbai?', x=960, y=648, fname='InterDisplay-SemiBold', size=104, align='center', highlight={'Mumbai'}, exit_dur=0.3)
# act III
label(31.40, 35.60, 'Since 2018')
line(33.62, 35.60, 'Project Mumbai', y=900, fname='InterDisplay-SemiBold', size=96)
label(35.95, 37.55, 'Public · Private · People')
line(35.95, 37.55, "The city's greatest force.", y=900, fname='InterDisplay-SemiBold', size=96)
line(38.04, 39.85, 'Its own citizens.', x=960, y=585, fname='InterDisplay-SemiBold', size=124, align='center')
lower(40.30, 44.05, 'Environment', 'Jallosh: Clean Coasts', 'Volunteers restoring Mumbai’s beaches and mangroves')
O.append(('stat', dict(t_in=44.35, t_out=46.20, eyebrow='The Project Mumbai Plastic Recyclothon', big='2–2.5 tonnes', caption='of plastic collected for recycling, every week')))
lower(46.50, 48.55, 'Mental Health', 'The Smiling Schools Project', 'Social and emotional learning in BMC schools')
lower(48.78, 50.05, 'Mental Health', 'Manaswin', 'Emotional support for uniformed personnel')
lower(50.28, 51.75, 'Mental Health', 'Samvaad', 'Toll-free helpline for adolescents  ·  1800-212-0362')
lower(52.00, 54.75, 'Volunteering', 'Agni Rakshak', 'Citizens trained in fire safety with the Mumbai Fire Brigade')
lower(55.00, 56.30, 'Volunteering', 'Naksha', 'Citizen-led walkability mapping of Mumbai’s streets')
lower(56.55, 59.40, 'Volunteering', 'Har Ghar Hai Donor', 'Organ donation awareness and pledges')
line(59.72, 60.85, 'Government.', x=960, y=585, fname='InterDisplay-SemiBold', size=124, align='center', exit_dur=0.15)
line(61.00, 61.85, 'Corporates.', x=960, y=585, fname='InterDisplay-SemiBold', size=124, align='center', exit_dur=0.15)
line(62.04, 63.25, 'People.', x=960, y=585, fname='InterDisplay-SemiBold', size=124, align='center', exit_dur=0.15, highlight={'People'})
line(63.45, 64.95, 'Working as one.', x=960, y=585, fname='InterDisplay-SemiBold', size=124, align='center', exit_dur=0.2)
label(63.70, 64.95, 'A public–private–people partnership', x=960, y=668, align='center')
# act IV numbers
O.append(('counter', dict(t_in=65.40, t_roll=(65.45, 68.0), t_out=69.85, value=17000000, label='Lives touched', label_in=68.10)))
O.append(('counter', dict(t_in=70.15, t_roll=(70.20, 72.20), t_out=73.55, value=170000, label='Citizen volunteers', label_in=72.25)))
O.append(('row', dict(t_in=73.75, t_out=75.15, items=[('170+', 'Initiatives'), ('170+', 'Partnerships'), ('27+', 'Awards')], eyebrow='2018 – 2025')))
line(75.80, 78.85, 'A city thrives', x=960, y=520, fname='InterDisplay-SemiBold', size=104, align='center')
line(77.52, 78.85, 'when its people come together.', x=960, y=640, fname='InterDisplay-Medium', size=72, align='center')
# act V
line(80.18, 82.80, 'Our brand is the citizens of Mumbai.', y=900, fname='InterDisplay-SemiBold', size=80)
line(83.68, 86.05, 'Our language is kindness.', y=900, fname='InterDisplay-SemiBold', size=80)

def dim(t_in, t_out, amt=0.45): O.append(('dim', dict(t_in=t_in, t_out=t_out, amt=amt)))
dim(10.35, 12.5, 0.22); dim(59.65, 65.05, 0.58); dim(75.7, 78.95, 0.58); dim(83.5, 86.1, 0.3); dim(80.0, 82.9, 0.2)
O.sort(key=lambda o: 0 if o[0] == 'dim' else 1)

LIGHT_LEAKS = [(TURN, 1.3, 0.55), (IMPACT, 1.0, 0.35), (10.27, 0.9, 0.18)]

# ------------------------------------------------------------------ audio
VO = {'L01': 1.6, 'L02': 5.7, 'L03': 10.4, 'L04': 13.3, 'L05': 17.3, 'L06': 25.4, 'L07': 31.3, 'L08': 38.0,
      'L09': 40.1, 'L10': 46.4, 'L11': 51.9, 'L12': 59.6, 'L13': 66.0, 'L14': 75.4, 'L15': 80.1, 'L16': 87.2}
# music edit: (out_start, src_start, src_end) on the 70bpm phrase grid (6.86 s)
MUSIC_EDIT = [(0.0, 0.0, 10.27), (10.27, 23.99, 58.29), (44.57, 51.43, 58.29), (51.43, 58.29, 95.0)]
# sfx: name, start, gain_db, fade_in, fade_out, (optional duration cap)
SFX = [('amb_dawn', 0.0, -19, 2.0, 2.0, 12.9), ('train_pass', 5.3, -21, 0.2, 0.6, 2.2),
       ('rain', 12.7, -21, 0.6, 1.5, 9.4), ('heartbeat', 19.3, -18, 0.8, 1.5, 6.0),
       ('riser', TURN - 3.9, -15, 0.3, 0.0, 3.9), ('impact', TURN - 0.02, -12.5, 0.0, 1.0, None),
       ('whoosh1', 37.65, -20, 0, 0.2, None), ('whoosh2', 59.5, -24, 0, 0.2, None), ('whoosh2', 60.92, -24, 0, 0.2, None),
       ('whoosh2', 61.95, -24, 0, 0.2, None), ('impact', IMPACT - 0.02, -18, 0.0, 1.0, None),
       ('tick', 65.45, -31, 0.05, 0.4, 2.5), ('tick', 70.2, -31, 0.05, 0.4, 2.0),
       ('crowd', 75.3, -24, 0.4, 1.2, 4.2), ('shimmer', 86.55, -17, 0.0, 1.5, None)]
