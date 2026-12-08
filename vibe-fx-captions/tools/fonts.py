# Download the library's fonts (all open licence, Google Fonts) as latin woff2 -> assets/fonts + fonts.css
import json, os, re, urllib.request, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "assets", "fonts")
UA = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}
FAMILIES = """Inter|Archivo|Space Grotesk|Manrope|DM Sans|Sora|Syne|Unbounded|Bricolage Grotesque|Familjen Grotesk|Hanken Grotesk|Outfit|Plus Jakarta Sans|Montserrat|Poppins|Raleway|Lexend|Red Hat Display|Figtree|Josefin Sans|Tenor Sans|Instrument Sans|Schibsted Grotesk|Onest|Geist|
Big Shoulders Display|Anton|Bebas Neue|Oswald|League Gothic|Barlow Condensed|Archivo Black|Archivo Narrow|Tilt Warp|Rubik Mono One|Bowlby One|Alfa Slab One|Passion One|Fjalla One|Saira Condensed|Six Caps|
Playfair Display|Cormorant Garamond|Cormorant|DM Serif Display|Instrument Serif|Fraunces|Bodoni Moda|Libre Caslon Text|EB Garamond|Gloock|Abril Fatface|Young Serif|Italiana|Cinzel|Cinzel Decorative|Marcellus|Yeseva One|Limelight|Poiret One|Libre Bodoni|Newsreader|Noto Serif Display|Rozha One|Prata|Bagnard|Ultra|
JetBrains Mono|IBM Plex Mono|Space Mono|VT323|Major Mono Display|Courier Prime|Special Elite|Cutive Mono|Silkscreen|Press Start 2P|
Caveat|Pacifico|Dancing Script|Great Vibes|Allura|Homemade Apple|Rock Salt|Permanent Marker|Kalam|Mrs Saint Delafield|Parisienne|Monsieur La Doulaise|Shadows Into Light|Reenie Beanie|Nothing You Could Do|Sacramento|Pinyon Script|Alex Brush|Yellowtail|Satisfy|Marck Script|Gochi Hand|Patrick Hand|Covered By Your Grace|La Belle Aurore|Herr Von Muellerhoff|Birthstone|Ballet|
Monoton|Bungee|Bungee Shade|Bungee Inline|Righteous|Shrikhand|Rampart One|Climate Crisis|Nabla|Honk|Fascinate|Lobster|Chonburi|Orbitron|Audiowide|Michroma|Megrim|Zen Dots|Notable|Bagel Fat One|Rubik Bubbles|Modak|Titan One|Luckiest Guy|Bangers|UnifrakturMaguntia|Pirata One|Grenze Gotisch|Rubik Glitch|Rubik Wet Paint|Rubik Moonrocks|Train One|Codystar|Faster One|Kumar One Outline|Londrina Outline|Londrina Solid|Sixtyfour|Tourney|Big Shoulders Stencil Display|Stardos Stencil|Black Ops One|Gajraj One|Coda|Krona One|Syncopate|Wallpoet|Barrio|Sniglet|Fredoka|Chewy|Gluten|Bodoni Moda SC|Darker Grotesque|Teko|Exo 2|Russo One|Quantico|Oxanium|Chakra Petch|Turret Road|Bruno Ace SC|Monofett|Nosifer|Creepster|Eater|Frijole|Henny Penny|Emilys Candy|Mystery Quest|Sedgwick Ave Display|Knewave|Mr Dafoe|Kaushan Script|Lily Script One|Leckerli One|Cookie|Damion|Grand Hotel|Molle|Playball|Rye|Smokum|Ewert|Diplomata|Sancreek|Vast Shadow|Elsie|Federo|Gruppo|Hairline|Julius Sans One|Lekton|Montserrat Alternates|Comfortaa|Quicksand|Nunito|Baloo 2|Changa One|Rammetto One|Sigmar|Lilita One|Paytone One|Erica One|Spicy Rice|Slackey"""
FAMILIES = [f.strip() for f in FAMILIES.replace("\n", "").split("|") if f.strip()]

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()

meta = json.loads(get("https://fonts.google.com/metadata/fonts").decode().lstrip(")]}'\n"))
by = {f["family"]: f for f in meta["familyMetadataList"]}

def spec(fam):
    m = by.get(fam)
    if not m: return None
    axes = {a["tag"]: (a["min"], a["max"]) for a in m.get("axes", [])}
    fonts = m.get("fonts", {})
    ital = any(k.endswith("i") for k in fonts)
    if "wght" in axes:
        lo, hi = axes["wght"]; r = f"{int(lo)}..{int(hi)}"
        tags = ["ital"] if ital else []
        extra = [t for t in ("wdth",) if t in axes]
        allt = (["ital"] if ital else []) + ["wdth"] * bool(extra) + ["wght"]
        allt = sorted(set(allt), key=lambda s: (s.isupper(), s))  # ital,wdth,wght alphabetical lowercase
        def tup(i):
            v = []
            for t in allt:
                if t == "ital": v.append(str(i))
                elif t == "wdth": v.append(f"{axes['wdth'][0]:g}..{axes['wdth'][1]:g}")
                else: v.append(r)
            return ",".join(v)
        vals = ";".join(tup(i) for i in ([0, 1] if ital else [0]))
        return f"{fam.replace(' ', '+')}:{','.join(allt)}@{vals}"
    ws = sorted({int(k.rstrip('i')) for k in fonts})
    if ital:
        vals = ";".join([f"0,{w}" for w in ws] + [f"1,{w}" for w in ws if f"{w}i" in fonts])
        return f"{fam.replace(' ', '+')}:ital,wght@{vals}"
    return f"{fam.replace(' ', '+')}:wght@{';'.join(map(str, ws))}"

def fetch(fam):
    s = spec(fam)
    if not s: return fam, None, "not found"
    try:
        css = get(f"https://fonts.googleapis.com/css2?family={s}&display=block").decode()
    except Exception as e:
        return fam, None, f"css {e}"
    out = []
    for blk in re.findall(r"/\* (latin) \*/\s*(@font-face\s*{[^}]*})", css):
        b = blk[1]
        url = re.search(r"url\((.*?)\)", b).group(1)
        style = re.search(r"font-style: (\w+)", b).group(1)
        w = re.search(r"font-weight: ([\d ]+);", b).group(1)
        stretch = re.search(r"font-stretch: ([^;]+);", b)
        name = f"{fam.replace(' ', '')}-{style}-{w.replace(' ', '_')}.woff2"
        p = os.path.join(OUT, name)
        if not os.path.exists(p): open(p, "wb").write(get(url))
        out.append(f"@font-face{{font-family:'{fam}';font-style:{style};font-weight:{w};"
                   + (f"font-stretch:{stretch.group(1)};" if stretch else "")
                   + f"font-display:block;src:url(../assets/fonts/{name}) format('woff2');}}")
    return fam, out, "ok" if out else "no latin"

os.makedirs(OUT, exist_ok=True)
rules, bad, cats = [], [], {}
with cf.ThreadPoolExecutor(12) as ex:
    for fam, out, st in ex.map(fetch, FAMILIES):
        if out: rules += out; cats[fam] = by[fam].get("category")
        else: bad.append((fam, st))
open(os.path.join(HERE, "..", "engine", "fonts.css"), "w").write("\n".join(rules) + "\n")
json.dump(cats, open(os.path.join(HERE, "..", "engine", "fonts.json"), "w"), indent=0)
print(len(cats), "families,", len(rules), "faces; failed:", bad)
