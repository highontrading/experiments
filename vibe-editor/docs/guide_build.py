#!/usr/bin/env python3
"""Generate the Vibe Editor user guide (slide-style HTML → PDF)."""
import os

D = os.path.dirname(os.path.abspath(__file__))

ICONS = {
    "video": '<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10.5l5-3v9l-5-3z"/>',
    "chat": '<path d="M4 5h16v11H9l-5 4z"/>',
    "spark": '<path d="M12 3v6M12 15v6M3 12h6M15 12h6M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3"/>',
    "folder": '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    "laptop": '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2 19h20"/>',
    "key": '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M18 12v3M21 12v2"/>',
    "code": '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14"/>',
    "wifi": '<path d="M2 9a15 15 0 0 1 20 0M5 12.5a10 10 0 0 1 14 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
    "upload": '<path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
    "terminal": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9l3 3-3 3M12 15h5"/>',
    "check": '<path d="M5 12l5 5 9-10"/>',
    "palette": '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 2-2s-1-2 0-3 3 0 4-1 2-2 2-4a8 8 0 0 0-8-8z"/><circle cx="8" cy="10" r="1"/><circle cx="12" cy="7" r="1"/><circle cx="16" cy="10" r="1"/>',
    "globe": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
    "mega": '<path d="M3 10v4l11 5V5zM14 8h3a3 3 0 0 1 0 8h-3M6 14l1 5h3"/>',
    "music": '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    "type": '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    "wave": '<path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 7v10M21 12h0"/>',
    "image": '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
    "layers": '<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',
    "search": '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
    "star": '<path d="M12 3l2.7 6 6.3.6-4.8 4.2 1.4 6.2L12 17l-5.6 3 1.4-6.2L3 9.6 9.3 9z"/>',
    "alert": '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17v.5"/>',
    "shield": '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    "refresh": '<path d="M20 11a8 8 0 0 0-14-5L4 8M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4"/>',
    "phone": '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
    "grid": '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    "scissors": '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 7.5L20 18M8.5 16.5L20 6"/>',
    "eye": '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    "film": '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4M3 13h4M3 18h4M17 8h4M17 13h4M17 18h4"/>',
    "zap": '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    "user": '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    "bulb": '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    "mic": '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    "sun": '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "lock": '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    "wand": '<path d="M4 20L16 8M14 4v2M18 8h2M17 5l1.5-1.5M19 11l1 1M11 3l1 1"/>',
    "copy": '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    "box": '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    "frame": '<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9h16"/>',
}


def ic(name, size=26, stroke=None, cls="ic"):
    s = f' stroke="{stroke}"' if stroke else ""
    return (f'<svg class="{cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none"{s} '
            f'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>')


ARROW = ('<span class="arrow"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" '
         'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg></span>')

LOGO = ('<div class="logo"><svg width="52" height="22" viewBox="0 0 52 22" fill="none" stroke="#151515" stroke-width="3.2">'
        '<rect x="2" y="3" width="20" height="16" rx="8"/><rect x="15" y="3" width="20" height="16" rx="8"/>'
        '<rect x="28" y="3" width="20" height="16" rx="8"/></svg><div class="logo-t">Vibe Editor<br><span>User Guide</span></div></div>')

SQUIG = {
    "a": '<svg class="squig" viewBox="0 0 1280 720"><path d="M520 -40 C 600 120, 760 60, 820 160 S 700 380, 860 360 S 1100 200, 1180 320 S 1240 560, 1320 600"/></svg>',
    "b": '<svg class="squig" viewBox="0 0 1280 720"><path d="M-40 520 C 120 420, 260 640, 380 560 S 420 300, 560 330 S 760 520, 820 760"/></svg>',
    "c": '<svg class="squig" viewBox="0 0 1280 720"><path d="M760 -40 C 720 140, 980 120, 940 260 S 760 300, 820 420 S 1080 420, 1060 560 S 1180 700, 1320 680"/></svg>',
}


def corner(color, pos="tr"):
    return f'<div class="sq {pos}" style="background:{color}"></div>'


def pill(text, kind="purple"):
    return f'<span class="pill {kind}">{text}</span>'


def footer(n):
    return f'<div class="foot"><span>Vibe Editor · User Guide</span><span>{n:02d}</span></div>'


PAGES = []


def page(html, n, squig=None, cornerspec=None):
    extra = SQUIG.get(squig, "") if squig else ""
    c = corner(*cornerspec) if cornerspec else ""
    PAGES.append(f'<section class="slide">{extra}{c}{html}{footer(n)}</section>')


def cmd(text, small=False):
    return f'<div class="cmd{" small" if small else ""}"><span class="dot"></span><code>{text}</code></div>'


# ---------------------------------------------------------------- 1 cover
page(f'''
<div class="cover-left">
  <div class="pills">{pill("INSTALL", "purple")}{pill("SET UP", "lime")}{pill("EDIT", "orange")}{pill("STYLE", "purple")}{pill("EFFECTS", "lime")}</div>
  <h1 class="mega">Vibe<br>Editor.</h1>
  <p class="lead">Your AI reel editor inside Claude. This guide takes you from a raw phone video to a finished reel, one step at a time.</p>
  <div class="meta"><b>Version 2.0</b><span>For Claude desktop · Claude Code &amp; Cowork</span></div>
</div>
<div class="cover-right">
  <div class="card lime stat-card c1"><div class="big">10 min</div><div class="sm">to your first reel after setup</div></div>
  <img class="phone p1" src="img/cover.jpg">
  <img class="phone p2" src="img/f_6.4.jpg">
  <div class="card orange stat-card c2"><div class="big">93</div><div class="sm">motion effects ready to use</div></div>
</div>''', 1, "a", ("#FF6A1F", "tr"))

# ---------------------------------------------------------------- 2 index
rows = [
    ("What Vibe Editor does", "How it works · What you need"),
    ("Install &amp; set up", "Upload the plugin · Open your folder · Run setup"),
    ("Your folder &amp; style", "Folder map · Your style profile"),
    ("Make your first reel", "Record · Brief · Storyboard · Notes · Render"),
    ("Wow effects &amp; the library", "AI cut-out · 93 effects · Real examples"),
    ("Make it yours", "Copy a reference · Your fonts, sounds, looks · New effects"),
    ("Commands &amp; prompt ideas", "Cheat sheet · Ready-to-use prompts · Formats &amp; batch"),
    ("Help", "Recording tips · Troubleshooting · Privacy"),
]
page(f'''
<div class="index-head"><h1 class="title-xl">Index.</h1>
<div class="pills wrap">{pill("GETTING STARTED", "purple")}{pill("EDITING", "lime")}{pill("CUSTOMISING", "purple")}{pill("LIBRARY", "lime")}{pill("HELP", "orange")}</div></div>
<div class="index-logo">{LOGO}</div>
<div class="index-list">
{"".join(f'<div class="irow"><span class="inum">{i + 1}.</span><span class="iname">{a} <span class="ring">↗</span></span><span class="idesc">{b}</span></div>' for i, (a, b) in enumerate(rows))}
</div>''', 2, "c")

# ---------------------------------------------------------------- 3 how it works
page(f'''
{LOGO}
<h2 class="center-title">How it works</h2>
<p class="center-sub">You talk to Claude like you would brief a human editor. The editing engine on your computer does the heavy work.</p>
<div class="three">
  <div class="card orange tall">{ic("video", 34, "#fff")}<h3>Drop a raw video</h3><p>Record on your phone. Pauses, "umm"s and retakes are fine: they get cut automatically.</p>{ARROW}</div>
  <div class="card purple tall">{ic("chat", 34, "#fff")}<h3>Say what you want</h3><p>One line is enough. Claude plans the edit and shows you a storyboard before anything is rendered.</p>{ARROW}</div>
  <div class="card lime tall">{ic("spark", 34, "#151515")}<h3>Get a finished reel</h3><p>Captions, motion graphics, sound, colour, a cover and a post caption, ready to upload.</p>{ARROW}</div>
</div>''', 3, None, ("#151515", "tr"))

# ---------------------------------------------------------------- 4 what you need
need = [("laptop", "orange", "A Mac or Windows computer", "8 GB RAM works, more is faster. About 4 GB free space. Phones, tablets and Chromebooks can't run it."),
        ("key", "purple", "A paid Claude plan", "Pro is enough to start, Max if you edit a lot. Use the Claude desktop app (Code tab or Cowork)."),
        ("code", "lime", "Python 3.9 or newer", "Macs usually have it. On Windows install it from python.org and tick “Add Python to PATH”."),
        ("wifi", "black", "Internet, once", "Setup downloads the speech engine and AI models (~600 MB). After that, editing runs on your computer.")]
page(f'''
<div class="split-left">
  <span class="tag black">BEFORE YOU START</span>
  <h2>What you need</h2>
  <p class="body">Four things. If any of them is missing, the setup step tells you exactly what to fix.</p>
  <div class="note">{ic("bulb", 22)}<span>Not sure about Python? Skip ahead: <b>/vibe-editor:doctor</b> checks everything for you.</span></div>
</div>
<div class="grid2">
{"".join(f'<div class="card {c} need">{ic(i, 30, "#fff" if c in ("orange", "purple", "black") else "#151515")}<h4>{t}</h4><p>{d}</p></div>' for i, c, t, d in need)}
</div>''', 4, "b", ("#CDF45E", "tl"))

# ---------------------------------------------------------------- 5 step 1 install
page(f'''
<div class="split-left">
  <span class="tag black">STEP 1</span>
  <h2>Install the plugin</h2>
  <p class="body">You get one file: <b>vibe-editor.zip</b>. Don't unzip it. Upload it once in the Claude desktop app.</p>
  <div class="kv"><span>FILE</span><b>vibe-editor.zip</b></div>
  <div class="kv"><span>WHERE</span><b>Claude desktop app → Customize</b></div>
  <div class="kv"><span>TIME</span><b>About 1 minute</b></div>
</div>
<div class="flow">
  <div class="fstep"><span class="fn">1</span><div><b>Open Customize</b><p>In the Claude desktop app, open <b>Customize</b> from the sidebar.</p></div></div>
  <div class="fstep"><span class="fn">2</span><div><b>Go to Plugins → Add</b><p>Choose <b>Upload plugin</b>.</p></div></div>
  <div class="fstep"><span class="fn">3</span><div><b>Pick vibe-editor.zip</b><p>The plugin installs on this computer. You'll see Vibe Editor in your plugin list.</p></div></div>
  <div class="card orange fcallout">{ic("refresh", 26, "#fff")}<div><b>Getting an update?</b><p>Upload the new zip the same way. It replaces the old version; your folder and saved styles stay.</p></div></div>
</div>''', 5, None, ("#FF6A1F", "tr"))

# ---------------------------------------------------------------- 6 step 2 folder
page(f'''
<div class="split-left">
  <span class="tag black">STEP 2</span>
  <h2>Open your folder</h2>
  <p class="body">Vibe Editor works on files in a folder on your computer. Claude can only see what's inside the folder you open, so this step matters.</p>
  <div class="card white mini">{ic("folder", 28)}<div><b>Make a folder first</b><p>For example <code>Documents/Vibe Editor</code>.</p></div></div>
</div>
<div class="grid2 tallgrid">
  <div class="card purple opt">{ic("terminal", 30, "#fff")}<span class="tag light">CLAUDE CODE (DESKTOP APP)</span><h4>Start a new session in that folder</h4><p>Open the Code tab, start a new session and choose your Vibe Editor folder as the working folder.</p></div>
  <div class="card lime opt">{ic("layers", 30, "#151515")}<span class="tag dark">COWORK</span><h4>Share the folder with the task</h4><p>Start a new task and share your Vibe Editor folder when Claude asks for access.</p></div>
  <div class="card black opt wide">{ic("alert", 26, "#CDF45E")}<div><b>Don't attach videos in the chat.</b><p>Videos are big, and chat attachments aren't saved where the editor can reach them. Always put videos in the folder.</p></div></div>
</div>''', 6, "c", ("#151515", "bl"))

# ---------------------------------------------------------------- 7 step 3 setup
page(f'''
<div class="split-left">
  <span class="tag black">STEP 3</span>
  <h2>Run setup, once</h2>
  <p class="body">Type this in the chat and press Enter:</p>
  {cmd("/vibe-editor:setup")}
  <div class="card orange mini white-text">{ic("shield", 28, "#fff")}<div><b>Permission prompts</b><p>Claude asks before running commands like <code>python3 …</code>. Choose <b>Always allow</b> so it stops asking every time.</p></div></div>
</div>
<div class="steps3">
  <div class="srow"><span class="badge">1</span><div><b>Installs the editing engine</b><p>Speech engine, video tools, font tools and the AI cut-out model. A few minutes the first time only.</p></div></div>
  <div class="srow"><span class="badge">2</span><div><b>Creates your folders</b><p>inbox, output, brand, broll, music, references, fonts, sounds, looks and styles, inside your folder.</p></div></div>
  <div class="srow"><span class="badge">3</span><div><b>Asks about your style</b><p>Niche, vibe, language, caption script, colours and call-to-action. Takes a minute; answer in Hinglish if you like.</p></div></div>
  <div class="srow"><span class="badge">4</span><div><b>Checks everything works</b><p>It runs a quick self-test and tells you when you're ready to edit.</p></div></div>
</div>''', 7, "b", ("#CDF45E", "tr"))

# ---------------------------------------------------------------- 8 folder map
folders = [("inbox", "orange", "Put your raw videos here."), ("output", "lime", "Finished reels, covers and captions appear here."),
           ("brand", "white", "Your style file (brand.json) and logo."), ("broll", "white", "Extra clips or images to cut away to."),
           ("music", "white", "Background music you're allowed to use."), ("references", "purple", "Reels or screenshots you love."),
           ("fonts", "white", "Your own fonts (.ttf / .otf)."), ("sounds", "white", "Your own sound effects (.wav / .mp3)."),
           ("looks", "white", "Your own colour grades (.cube)."), ("styles", "white", "Saved caption styles, looks and effects.")]
page(f'''
{LOGO}
<h2 class="center-title">Your Vibe Editor folder</h2>
<p class="center-sub">Setup creates these folders. You only ever need two of them day to day: <b>inbox</b> and <b>output</b>.</p>
<div class="folders">
{"".join(f'<div class="card {c} fold">{ic("folder", 26, "#fff" if c in ("orange", "purple") else "#151515")}<b>{n}/</b><p>{d}</p></div>' for n, c, d in folders)}
</div>''', 8, "a", ("#9B6BF2", "tr"))

# ---------------------------------------------------------------- 9 style profile
page(f'''
<div class="goals-left">
  <h2>Your style<br>profile</h2>{pill("ANSWER ONCE", "purple")}
  <p class="body sm">Every reel follows it automatically. Change it any time: “make my captions purple from now on”.</p>
</div>
<div class="goals-grid">
  <div class="card purple g">{ic("user", 28, "#fff")}<b>Niche</b><p>What your videos are about: study tips, finance, fitness…</p></div>
  <div class="card black g">{ic("zap", 28, "#fff")}<b>Vibe</b><p>Energetic, calm &amp; premium, funny, techy, aesthetic.</p></div>
  <div class="card purple g">{ic("globe", 28, "#fff")}<b>Language</b><p>English, Hindi, Tamil, Telugu, Bengali, Marathi + 50 more.</p></div>
  <div class="card orange g">{ic("type", 28, "#fff")}<b>Caption script</b><p>Roman (“Exam se pehle”) or native script (“परीक्षा से पहले”).</p></div>
  <div class="card white g">{ic("palette", 28)}<b>Colours</b><p>Your brand colours, or let Claude pick high-contrast ones.</p></div>
  <div class="card orange g">{ic("mega", 28, "#fff")}<b>Call-to-action</b><p>“Follow for more”, “Comment GUIDE”, “Save this”.</p></div>
</div>''', 9, None, ("#FF6A1F", "bl"))

# ---------------------------------------------------------------- 10 first reel overview
steps = [("Record", "Film on your phone. 20–60 seconds is perfect for a first try."),
         ("Drop it in inbox", "Copy the file into your folder's inbox using Finder or File Explorer."),
         ("Brief Claude", "Type /vibe-editor:edit and say what you want in one line."),
         ("Check the storyboard", "Claude shows what appears at each moment, before rendering."),
         ("Give notes", "“Title bigger”, “remove where I laugh”. Watch the quick preview."),
         ("Render &amp; post", "Say “render it”. Reel, cover and caption land in output.")]
page(f'''
<h2 class="center-title">Make your first reel</h2>
<p class="center-sub">Six steps, about ten minutes. The next pages walk through each one.</p>
<div class="impl">
{"".join(f'<div class="cell"><span class="badge">{i + 1}</span><b>{t}</b><p>{d}</p></div>' for i, (t, d) in enumerate(steps))}
</div>''', 10, "c", ("#FF6A1F", "tr"))

# ---------------------------------------------------------------- 11 record + inbox
page(f'''
<div class="split-left">
  <span class="tag black">STEP 4</span>
  <h2>Record and drop<br>your video</h2>
  <p class="body">Record vertically on your phone, then copy the file into <b>Vibe Editor/inbox</b> on your computer (AirDrop, USB, Google Drive, anything works).</p>
  <div class="kv"><span>FORMATS</span><b>.mp4 .mov .mkv .webm</b></div>
  <div class="kv"><span>LENGTH</span><b>Any; 20–90 s is ideal for reels</b></div>
  <div class="kv"><span>MISTAKES</span><b>Keep going, restart the sentence</b></div>
</div>
<div class="grid2">
  <div class="card lime need">{ic("scissors", 30, "#151515")}<h4>Retakes are fine</h4><p>Say the line again if you mess up. Claude spots the restart and cuts the bad take.</p></div>
  <div class="card purple need">{ic("mic", 30, "#fff")}<h4>Pauses get cut</h4><p>Silences, “umm”s and dead air are removed automatically, so you can think between points.</p></div>
  <div class="card orange need">{ic("user", 30, "#fff")}<h4>Leave headroom</h4><p>Keep some space above your head: titles (and text behind you) sit there.</p></div>
  <div class="card black need">{ic("folder", 30, "#fff")}<h4>Several videos?</h4><p>Drop them all in inbox. You can edit them one by one or all at once.</p></div>
</div>''', 11, "b", ("#151515", "tr"))

# ---------------------------------------------------------------- 12 brief
page(f'''
<div class="split-left">
  <span class="tag black">STEP 5</span>
  <h2>Brief Claude</h2>
  <p class="body">Type the edit command and describe the reel in your own words. One line is enough; if you skip details, Claude decides from your style.</p>
  {cmd("/vibe-editor:edit my new video, energetic, Hinglish captions, big title behind me for the hook, follow CTA at the end")}
</div>
<div class="checks">
  <h4 class="checks-h">Good things to mention</h4>
  <div class="chk">{ic("check", 20, "#fff", "cic")}<div><b>The vibe</b><p>energetic · calm · premium · funny · techy</p></div></div>
  <div class="chk">{ic("check", 20, "#fff", "cic")}<div><b>Must-have moments</b><p>“zoom in when I say here's the thing”, “show a search bar when I say Google”</p></div></div>
  <div class="chk">{ic("check", 20, "#fff", "cic")}<div><b>Captions</b><p>language and script, e.g. “Hinglish in Roman script”</p></div></div>
  <div class="chk">{ic("check", 20, "#fff", "cic")}<div><b>Your call-to-action</b><p>“comment GUIDE at the end”</p></div></div>
  <div class="chk">{ic("check", 20, "#fff", "cic")}<div><b>A reference (optional)</b><p>“like the reel in my references folder”</p></div></div>
</div>''', 12, None, ("#9B6BF2", "tr"))

# ---------------------------------------------------------------- 13 storyboard
page(f'''
<div class="split-left narrow">
  <span class="tag black">STEP 6</span>
  <h2>Check the<br>storyboard</h2>
  <p class="body">Before rendering, Claude transcribes your video, cuts pauses and retakes, and shows a plan of every moment in plain words.</p>
  <p class="body">Say <b>“looks good”</b> or ask for changes.</p>
</div>
<div class="board card white">
  <div class="board-h"><b>Storyboard: “3 exam tips”</b><span class="pill lime">≈ 19 s</span></div>
  <div class="bl"><span>0:00</span><p>Hook title “STOP STUDYING <i>THE NIGHT BEFORE</i>” + whoosh</p></div>
  <div class="bl"><span>0:03</span><p>Search bar types “how to remember faster”</p></div>
  <div class="bl"><span>0:05</span><p>Tip card <b>TIP 1</b>: Sleep 7 hours</p></div>
  <div class="bl"><span>0:11</span><p>Checklist: the 3 rules tick on one by one</p></div>
  <div class="bl"><span>0:14</span><p>Counter 0 → 40% “higher scores” + cash sound</p></div>
  <div class="bl"><span>0:17</span><p>CTA “Follow for more <i>study hacks</i>”</p></div>
  <div class="board-f">Captions: classic-yellow · Look: punchy · Music: soft, ducked</div>
</div>
<img class="phone single" src="img/f_13.1.jpg">''', 13, "a", ("#CDF45E", "tr"))

# ---------------------------------------------------------------- 14 notes
notes = [("“Make the title bigger”", "The title size goes up a step."), ("“Remove the part where I laugh”", "Those words are cut from the video."),
         ("“Faster” / “more energy”", "Tighter cuts, more zooms, flashes, bolder captions."), ("“More premium”", "Calmer colours, softer captions, slow push-ins."),
         ("“Put SLEEP behind me”", "A huge word appears behind you (AI cut-out)."), ("“Captions lower”", "Captions move down; they always dodge graphics."),
         ("“Show a search bar when I say Google”", "A search-bar mockup types on at that moment."), ("“Use a warmer look”", "The colour grade changes to a warm look.")]
page(f'''
<h2 class="center-title">Give notes like an editor</h2>
<p class="center-sub">Ask for changes in plain words, English or Hinglish. Claude updates the edit, checks the frames itself and shows you a quick preview.</p>
<div class="notes">
{"".join(f'<div class="nrow"><b>{a}</b><span class="to">→</span><p>{b}</p></div>' for a, b in notes)}
</div>''', 14, "c", ("#151515", "bl"))

# ---------------------------------------------------------------- 15 render & results
page(f'''
<div class="results-dark">
  <img src="img/cover.jpg">
  <div class="rd-text"><span class="tag light">STEP 7</span><h2>Render<br>&amp; post</h2><p>Say <b>“render it”</b>. A quick preview first, then the full-quality reel.</p></div>
</div>
<div class="results-right">
  <div class="card orange rcard">{ic("film", 34, "#fff")}<div><div class="big">your-video.mp4</div><p>The finished reel: 1080×1920, 30 fps, loudness tuned for Instagram &amp; YouTube.</p></div>{ARROW}</div>
  <div class="card purple rcard">{ic("image", 34, "#fff")}<div><div class="big">your-video-cover.jpg</div><p>A scroll-stopping cover: your best frame with a punchy title.</p></div>{ARROW}</div>
  <div class="card indigo rcard">{ic("chat", 34, "#fff")}<div><div class="big">your-video-caption.txt</div><p>A ready-to-paste post caption with hook, CTA and hashtags.</p></div>{ARROW}</div>
  <p class="tiny">All three land in <b>Vibe Editor/output</b>. Want a YouTube version? Say “make a 16:9 version”.</p>
</div>''', 15, None, ("#CDF45E", "tl"))

# ---------------------------------------------------------------- 16 wow effects
wow = [("Text behind you", "A huge word sits behind your head, magazine-cover style.", "purple"),
       ("Sticker cut-out", "You freeze into a sticker with a white border.", "black"),
       ("Outline glow", "A clean line traces around you.", "purple"),
       ("Background swap", "Replace the room with a colour, blur or image.", "orange"),
       ("Clone row", "Copies of you fan out behind you.", "white"),
       ("Dolly zoom", "The background moves, you stay still. Vertigo!", "orange")]
page(f'''
<div class="goals-left">
  <h2>Wow moments</h2>{pill("AI CUT-OUT", "orange")}
  <p class="body sm">These cut you out of the background automatically. Use one to three per reel. Your face and body need to be clearly visible.</p>
  <p class="body sm">If a word placed behind you would be hidden, Vibe Editor moves it in front so it's always readable.</p>
</div>
<div class="goals-grid">
{"".join(f'<div class="card {c} g">{ic("wand", 28, "#fff" if c in ("orange", "purple", "black") else "#151515")}<b>{t}</b><p>{d}</p></div>' for t, d, c in wow)}
</div>''', 16, "b", ("#9B6BF2", "tr"))

# ---------------------------------------------------------------- 17 library stats
stats = [("93", "motion effect types", "orange"), ("40", "title animations", "purple"), ("47", "caption styles", "lime"),
         ("36", "colour looks", "white"), ("50", "original sounds", "white"), ("73", "fonts, 8 Indian scripts", "black")]
cats = ["UI mockups", "Charts & counters", "Cards & checklists", "Doodles & stickers", "Transitions", "Frames", "Zooms & shakes",
        "Freeze & impact", "B-roll & logo", "Music & SFX"]
page(f'''
<div class="split-left">
  <span class="tag black">THE LIBRARY</span>
  <h2>Everything<br>in the box</h2>
  <p class="body">A starting point, not a limit. Claude mixes, tweaks and combines these, and can design new ones.</p>
  <div class="pills wrap">{"".join(pill(c, k) for c, k in zip(cats, ["purple", "lime", "orange", "purple", "lime", "orange", "purple", "lime", "orange", "purple"]))}</div>
  {cmd("/vibe-editor:effects", True)}
</div>
<div class="stats">
{"".join(f'<div class="card {c} st"><div class="big">{n}</div><p>{t}</p></div>' for n, t, c in stats)}
</div>''', 17, "a", ("#FF6A1F", "tr"))

# ---------------------------------------------------------------- 18 real frames
shots = [("f_0.9.jpg", "Animated title"), ("f_3.6.jpg", "Search mockup"), ("f_6.4.jpg", "Tip card"), ("f_13.1.jpg", "Checklist"),
         ("f_15.9.jpg", "Counter"), ("f_18.1.jpg", "Call-to-action")]
page(f'''
{LOGO}
<div class="why-left"><h2>Real frames from<br>a Vibe Editor reel</h2><p class="body sm">Made from one raw clip and one line of instructions. Pauses cut, captions synced word by word, effects placed so they never cover each other.</p></div>
<div class="shots">
{"".join(f'<div class="shot"><img src="img/{f}"><span>{t}</span></div>' for f, t in shots)}
</div>''', 18, None, ("#FF6A1F", "bl"))

# ---------------------------------------------------------------- 19 make it yours
page(f'''
<h2 class="center-title">Make it yours</h2>
<p class="center-sub">Every creator is different. Bring your own references, fonts, sounds and colour grades, or invent effects that don't exist yet.</p>
<div class="three">
  <div class="card purple tall">{ic("copy", 34, "#fff")}<h3>Copy a style you love</h3><p>Drop a reel or screenshot into <b>references/</b>, then: “/vibe-editor:style make my edits look like this and save it as my style”.</p>{ARROW}</div>
  <div class="card lime tall">{ic("box", 34, "#151515")}<h3>Bring your own</h3><p>Fonts → <b>fonts/</b> · sounds → <b>sounds/</b> · colour grades (.cube) → <b>looks/</b>. Then mention them: “use my glitch font for titles”.</p>{ARROW}</div>
  <div class="card orange tall">{ic("wand", 34, "#fff")}<h3>Invent new effects</h3><p>“Make a new intro where my name spins in and a line draws under it. Save it as my intro.” Claude designs, tests and saves it.</p>{ARROW}</div>
</div>''', 19, "c", ("#151515", "tr"))

# ---------------------------------------------------------------- 20 commands
cmds = [("/vibe-editor:setup", "First-time install and your style profile.", "lime"),
        ("/vibe-editor:edit", "Edit a video into a reel, or all inbox videos at once.", "orange"),
        ("/vibe-editor:style", "Match a reference, save styles, add your fonts, sounds and looks.", "purple"),
        ("/vibe-editor:effects", "Browse and preview the whole library.", "white"),
        ("/vibe-editor:cover", "Cover image and post caption for any edit.", "white"),
        ("/vibe-editor:doctor", "Finds and fixes any problem.", "black")]
page(f'''
<div class="split-left">
  <span class="tag black">CHEAT SHEET</span>
  <h2>Commands</h2>
  <p class="body">Type a command at the start of your message. Or just talk normally (“edit my new video”) and Claude picks the right one.</p>
</div>
<div class="cmdgrid">
{"".join(f'<div class="card {c} cg"><code>{a}</code><p>{b}</p></div>' for a, b, c in cmds)}
</div>''', 20, "b", ("#CDF45E", "tr"))

# ---------------------------------------------------------------- 21 prompt ideas
prompts = [("Finance tip", "Edit my video. Calm and premium. Show the numbers as a counter and a bar chart, use the banknote frame when I say first salary, serif captions."),
           ("Study tips", "Edit my video, energetic. A checklist for the three tips, sticker cut-out of me on the punchline, comment CTA with keyword NOTES."),
           ("Tech / AI", "Edit my video with a typing AI prompt box when I explain the prompt, a live cursor on my face at the start, glitch transitions, mono-code captions."),
           ("Storytime", "Edit my video like a story: aesthetic serif captions, warm film look, freeze frame with a label on the twist, soft music."),
           ("Hindi creator", "Edit my video. Hindi captions in Devanagari, bold yellow highlight, big title at the start, follow CTA."),
           ("Batch week", "Edit all the videos in my inbox as a week of reels in my style. Vary the hooks so they don't look the same.")]
page(f'''
<h2 class="center-title">Prompt ideas</h2>
<p class="center-sub">Start with <b>/vibe-editor:edit</b> and copy any of these, changing the details to your video.</p>
<div class="prompts">
{"".join(f'<div class="card white pr"><span class="pill {k}">{t}</span><p>“{p}”</p></div>' for (t, p), k in zip(prompts, ["orange", "purple", "lime", "orange", "purple", "lime"]))}
</div>''', 21, "a", ("#FF6A1F", "tr"))

# ---------------------------------------------------------------- 22 formats & tips
page(f'''
<div class="split-left">
  <span class="tag black">BEST RESULTS</span>
  <h2>Recording tips</h2>
  <p class="body">Better footage means better captions, cleaner cut-outs and smoother edits.</p>
  <div class="formats"><span class="pill purple">9:16 Reels &amp; Shorts</span><span class="pill lime">16:9 YouTube</span><span class="pill orange">1:1 Square</span><span class="pill purple">4:5 Feed</span></div>
  <p class="tiny">After any edit: “make a 16:9 version” (or 1:1 / 4:5).</p>
</div>
<div class="grid3">
  <div class="card white tip">{ic("sun", 26)}<b>Face the light</b><p>A window in front of you beats any filter.</p></div>
  <div class="card white tip">{ic("mic", 26)}<b>Clear sound</b><p>Get close to the phone or use a clip-on mic.</p></div>
  <div class="card white tip">{ic("user", 26)}<b>Stay in frame</b><p>Head and shoulders visible for AI cut-outs.</p></div>
  <div class="card white tip">{ic("clock", 26)}<b>Pause between points</b><p>Easier cuts and cleaner effect timing.</p></div>
  <div class="card white tip">{ic("star", 26)}<b>Say your keywords</b><p>Effects anchor to words: say “Google”, get a search bar.</p></div>
  <div class="card white tip">{ic("phone", 26)}<b>Film vertically</b><p>9:16 straight from your phone is perfect.</p></div>
</div>''', 22, None, ("#9B6BF2", "tl"))

# ---------------------------------------------------------------- 23 troubleshooting
fixes = [("“python3 not found”", "Install Python 3.10+ from python.org (Windows: tick “Add Python to PATH”), then run setup again."),
         ("Setup stopped halfway", "Check your internet and run /vibe-editor:setup again; it continues where it stopped."),
         ("A word is spelled wrong", "Tell Claude: “it's Notion, not notion”. It fixes the transcript and captions."),
         ("“Moved in front of you”", "A word behind you would have been hidden. Ask for it higher or bigger."),
         ("“Rendered in safe mode”", "One advanced effect didn't work, so it was left out. Claude tells you which one."),
         ("Rendering feels slow", "Normal: about 1–2× the video length. Previews are fast; the final render happens once.")]
page(f'''
<div class="split-left">
  <span class="tag black">HELP</span>
  <h2>If something<br>goes wrong</h2>
  <p class="body">Type this first. It checks Python, the video engine, the speech engine and the AI models, and fixes what it can.</p>
  {cmd("/vibe-editor:doctor")}
  <p class="tiny">Still stuck? Copy the error message and send it to support from your purchase email.</p>
</div>
<div class="fixes">
{"".join(f'<div class="fx"><span class="badge">{i + 1}</span><div><b>{a}</b><p>{b}</p></div></div>' for i, (a, b) in enumerate(fixes))}
</div>''', 23, "c", ("#FF6A1F", "tr"))

# ---------------------------------------------------------------- 24 closing
page(f'''
{LOGO}
<div class="close-left">
  <div class="pills">{pill("PRIVATE", "purple")}{pill("COMMERCIAL USE", "lime")}{pill("FREE UPDATES", "orange")}</div>
  <h1 class="mega small">You're<br>ready.</h1>
  <p class="lead">Drop a video in <b>inbox</b> and type:</p>
  {cmd("/vibe-editor:edit make my latest video a reel")}
</div>
<div class="close-right">
  <div class="card purple rcard">{ic("lock", 32, "#fff")}<div><div class="big">Private by design</div><p>Your videos are processed on your computer. Vibe Editor never uploads them.</p></div></div>
  <div class="card lime rcard">{ic("shield", 32, "#151515")}<div><div class="big">Safe for client work</div><p>Open-licence fonts, original sounds, Apache-2.0 AI model.</p></div></div>
  <div class="card black rcard">{ic("refresh", 32, "#fff")}<div><div class="big">Updates</div><p>Upload the new zip the same way. Your folder and saved styles stay.</p></div></div>
</div>''', 24, "a", ("#CDF45E", "tr"))


CSS = r"""
@font-face { font-family: "InterV"; src: url("fonts/Inter.ttf"); font-weight: 100 900; }
@page { size: 1280px 720px; margin: 0; }
:root { --bg:#F4F4F2; --ink:#151515; --muted:#5F5F64; --line:#DEDEDA; --orange:#FF6A1F; --purple:#9B6BF2;
        --lime:#CDF45E; --indigo:#6D6BF7; --card:#FFFFFF; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #E6E6E3; }
body { font-family: "InterV", "Inter", system-ui, sans-serif; color: var(--ink); -webkit-font-smoothing: antialiased; }
.slide { width:1280px; height:720px; position:relative; overflow:hidden; background:var(--bg); page-break-after:always;
         break-after: page; padding:56px 64px; }
.squig { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:0 !important; }
.slide > * { z-index:1; }
.center-title, .center-sub, .three, .folders, .impl, .notes, .prompts { position:relative; z-index:1; }
.squig path { fill:none; stroke:#E4E4E0; stroke-width:30; stroke-linecap:round; }
.sq { position:absolute; width:22px; height:22px; }
.sq.tr { top:0; right:0; } .sq.tl { top:0; left:0; } .sq.bl { bottom:0; left:0; } .sq.br { bottom:0; right:0; }
.foot { position:absolute; left:64px; right:64px; bottom:22px; display:flex; justify-content:space-between;
        font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:#9A9A9E; }
.logo { position:absolute; top:40px; right:64px; display:flex; align-items:center; gap:10px; z-index:3; }
.logo-t { font-size:10.5px; line-height:1.15; font-weight:650; } .logo-t span { font-weight:450; color:var(--muted); }
h1, h2, h3, h4 { font-weight:500; letter-spacing:-0.025em; }
h2 { font-size:46px; line-height:1.04; margin:14px 0 18px; }
h3 { font-size:24px; line-height:1.15; margin:16px 0 10px; }
h4 { font-size:19px; line-height:1.2; margin:12px 0 6px; }
p { font-size:14.5px; line-height:1.5; }
code { font-family: ui-monospace, "SFMono-Regular", Menlo, monospace; font-size:.92em; }
.body { color:var(--muted); font-size:16px; line-height:1.55; margin-bottom:16px; max-width:430px; }
.body.sm { font-size:14.5px; max-width:300px; margin-top:16px; }
.tiny { font-size:12.5px; color:var(--muted); margin-top:14px; }
.lead { font-size:19px; line-height:1.5; color:var(--muted); max-width:470px; margin:18px 0 22px; }
.pill { display:inline-block; font-size:11px; font-weight:600; letter-spacing:.06em; padding:6px 13px; border-radius:999px;
        margin:0 6px 8px 0; text-transform:uppercase; }
.pill.purple { background:var(--purple); color:#fff; } .pill.lime { background:var(--lime); color:#151515; }
.pill.orange { background:var(--orange); color:#fff; } .pill.black { background:#151515; color:#fff; }
.pills.wrap { display:flex; flex-wrap:wrap; max-width:420px; }
.tag { display:inline-block; font-size:10.5px; font-weight:650; letter-spacing:.1em; padding:6px 12px; border-radius:999px; }
.tag.black { background:#151515; color:#fff; } .tag.light { background:rgba(255,255,255,.22); color:#fff; }
.tag.dark { background:rgba(0,0,0,.1); color:#151515; }
.card { border-radius:22px; padding:24px; position:relative; }
.card.orange { background:var(--orange); color:#fff; } .card.purple { background:var(--purple); color:#fff; }
.card.lime { background:var(--lime); color:#151515; } .card.black { background:#151515; color:#fff; }
.card.white { background:#fff; border:1px solid var(--line); } .card.indigo { background:var(--indigo); color:#fff; }
.card p { opacity:.9; }
.arrow { position:absolute; right:18px; bottom:18px; width:52px; height:52px; border-radius:50%; background:#fff; color:#151515;
         display:flex; align-items:center; justify-content:center; border:2px solid #151515; }
.cmd { display:flex; align-items:center; gap:12px; background:#151515; color:#fff; border-radius:16px; padding:16px 20px;
       margin:8px 0 18px; max-width:460px; }
.cmd .dot { width:10px; height:10px; border-radius:50%; background:var(--lime); flex:none; }
.cmd code { font-size:15px; line-height:1.45; color:#fff; }
.cmd.small { padding:12px 16px; margin-top:12px; } .cmd.small code { font-size:13.5px; }
.note { display:flex; gap:12px; align-items:flex-start; background:#fff; border:1px solid var(--line); border-radius:16px;
        padding:14px 16px; max-width:430px; font-size:14px; color:var(--muted); }
/* cover */
.cover-left { position:absolute; left:64px; top:96px; width:560px; z-index:2; }
.mega { font-size:128px; line-height:.92; font-weight:600; letter-spacing:-0.05em; margin-top:22px; }
.mega.small { font-size:112px; }
.meta { display:flex; gap:16px; align-items:center; font-size:13px; color:var(--muted); margin-top:4px; }
.meta b { color:#151515; background:#fff; border:1px solid var(--line); padding:6px 12px; border-radius:999px; font-weight:600; }
.cover-right { position:absolute; right:56px; top:70px; width:600px; height:600px; }
.phone { border-radius:26px; box-shadow: 0 18px 40px rgba(0,0,0,.18); object-fit:cover; }
.p1 { position:absolute; left:120px; top:40px; width:230px; height:409px; z-index:2; }
.p2 { position:absolute; left:330px; top:120px; width:230px; height:409px; z-index:3; }
.stat-card { position:absolute; width:210px; } .stat-card .big { font-size:40px; font-weight:600; letter-spacing:-.03em; }
.stat-card .sm { font-size:13px; line-height:1.35; margin-top:6px; }
.c1 { left:0; top:300px; z-index:4; } .c2 { left:420px; top:-20px; z-index:4; width:170px; }
/* index */
.index-head { position:absolute; left:64px; top:56px; }
.title-xl { font-size:72px; font-weight:600; letter-spacing:-0.045em; margin-bottom:16px; }
.index-logo .logo { top:56px; }
.index-list { position:absolute; left:64px; right:64px; top:300px; }
.irow { display:grid; grid-template-columns:44px 380px 1fr; align-items:center; padding:9px 0; border-bottom:1px solid var(--line); }
.inum { font-weight:600; font-size:15px; } .iname { font-size:16px; font-weight:500; }
.ring { display:inline-block; width:20px; height:20px; border:1.5px solid #151515; border-radius:50%; font-size:11px;
        text-align:center; line-height:17px; margin-left:6px; }
.idesc { font-size:13px; color:var(--muted); }
/* centered */
.center-title { text-align:center; margin-top:44px; font-size:46px; }
.center-sub { text-align:center; color:var(--muted); font-size:15.5px; max-width:720px; margin:0 auto 34px; line-height:1.5; }
.three { display:grid; grid-template-columns:repeat(3,1fr); gap:24px; }
.card.tall { min-height:330px; padding:28px; } .card.tall p { font-size:15px; max-width:290px; }
/* split */
.split-left { position:absolute; left:64px; top:64px; width:470px; z-index:2; }
.split-left.narrow { width:330px; }
.kv { display:grid; grid-template-columns:110px 1fr; padding:10px 0; border-bottom:1px solid var(--line); font-size:14.5px; max-width:430px; }
.kv span { font-size:10.5px; letter-spacing:.12em; color:#8A8A8E; font-weight:600; padding-top:3px; }
.grid2 { position:absolute; right:64px; top:64px; width:600px; display:grid; grid-template-columns:1fr 1fr; gap:18px; }
.card.need { min-height:250px; } .card.need p { font-size:14px; }
.tallgrid .opt { min-height:330px; } .opt h4 { font-size:21px; margin-top:16px; } .opt .tag { margin-top:18px; }
.opt.wide { grid-column:1/3; min-height:0; display:flex; gap:16px; align-items:flex-start; }
.card.mini { display:flex; gap:14px; align-items:flex-start; max-width:430px; padding:18px; margin-top:6px; }
.card.mini b { font-size:15px; } .card.mini p { font-size:13.5px; margin-top:3px; }
.white-text p { opacity:.95; }
.flow { position:absolute; right:64px; top:64px; width:600px; display:flex; flex-direction:column; gap:14px; }
.fstep { display:flex; gap:18px; align-items:flex-start; background:#fff; border:1px solid var(--line); border-radius:20px; padding:20px 22px; }
.fstep b { font-size:18px; font-weight:550; } .fstep p { color:var(--muted); margin-top:4px; }
.fn { flex:none; width:40px; height:40px; border-radius:50%; background:var(--purple); color:#fff; font-weight:600;
      display:flex; align-items:center; justify-content:center; font-size:16px; }
.fcallout { display:flex; gap:16px; align-items:flex-start; } .fcallout b { font-size:17px; }
.steps3 { position:absolute; right:64px; top:64px; width:600px; display:flex; flex-direction:column; gap:12px; }
.srow { display:flex; gap:18px; align-items:flex-start; background:#fff; border:1px solid var(--line); border-radius:20px; padding:18px 22px; }
.srow b { font-size:17px; font-weight:550; } .srow p { color:var(--muted); margin-top:4px; font-size:14px; }
.badge { flex:none; width:30px; height:30px; border-radius:50%; background:var(--purple); color:#fff; font-size:13px; font-weight:600;
         display:inline-flex; align-items:center; justify-content:center; }
/* folders */
.folders { display:grid; grid-template-columns:repeat(5,1fr); gap:14px; margin-top:6px; }
.card.fold { padding:18px; min-height:150px; } .fold b { display:block; font-size:18px; font-weight:600; margin:12px 0 6px; }
.fold p { font-size:13px; line-height:1.4; }
/* goals */
.goals-left { position:absolute; left:64px; top:150px; width:300px; } .goals-left h2 { font-size:44px; }
.goals-grid { position:absolute; right:64px; top:64px; width:780px; display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
.card.g { min-height:262px; padding:22px; } .g b { display:block; font-size:19px; font-weight:550; margin:16px 0 8px; }
.g p { font-size:14px; }
/* impl grid */
.impl { display:grid; grid-template-columns:repeat(3,1fr); border-top:1px solid #CFCFCB; margin-top:4px; }
.cell { padding:24px 26px 30px; border-right:1px solid #CFCFCB; border-bottom:1px solid #CFCFCB; min-height:160px; }
.cell:nth-child(3n) { border-right:0; }
.cell b { display:block; font-size:19px; font-weight:550; margin:14px 0 6px; } .cell p { color:var(--muted); font-size:14px; }
/* checks */
.checks { position:absolute; right:64px; top:64px; width:580px; background:#fff; border:1px solid var(--line); border-radius:24px; padding:28px; }
.checks-h { margin:0 0 14px; font-size:20px; }
.chk { display:flex; gap:14px; align-items:flex-start; padding:12px 0; border-bottom:1px solid #EEEEEA; }
.chk:last-child { border-bottom:0; }
.cic { flex:none; background:var(--orange); border-radius:50%; padding:5px; width:30px; height:30px; }
.chk b { font-size:16px; font-weight:550; } .chk p { color:var(--muted); font-size:14px; margin-top:2px; }
/* storyboard */
.board { position:absolute; left:420px; top:64px; width:480px; padding:24px 26px; }
.board-h { display:flex; justify-content:space-between; align-items:center; margin-bottom:10px; font-size:17px; }
.bl { display:grid; grid-template-columns:58px 1fr; padding:11px 0; border-bottom:1px solid #EEEEEA; }
.bl span { font-weight:600; color:var(--purple); font-size:14px; } .bl p { font-size:14.5px; }
.board-f { margin-top:14px; font-size:12.5px; color:var(--muted); }
.phone.single { position:absolute; right:64px; top:76px; width:250px; height:444px; }
/* notes */
.notes { display:grid; grid-template-columns:1fr 1fr; gap:12px 26px; }
.nrow { display:grid; grid-template-columns:1fr 26px 1fr; align-items:center; background:#fff; border:1px solid var(--line);
        border-radius:16px; padding:16px 18px; gap:8px; }
.nrow b { font-size:15px; font-weight:550; } .nrow p { font-size:13.5px; color:var(--muted); }
.to { color:var(--orange); font-weight:700; font-size:18px; text-align:center; }
/* results */
.results-dark { position:absolute; left:64px; top:64px; width:520px; height:560px; border-radius:26px; overflow:hidden; background:#151515; }
.results-dark img { position:absolute; right:-20px; top:0; height:100%; width:auto; opacity:.85; filter:grayscale(100%) contrast(1.05); }
.results-dark::after { content:""; position:absolute; inset:0; background:linear-gradient(90deg, rgba(10,10,10,.95) 30%, rgba(10,10,10,.2)); }
.rd-text { position:absolute; left:32px; bottom:36px; z-index:2; color:#fff; width:300px; }
.rd-text h2 { font-size:56px; } .rd-text p { color:#d9d9d9; font-size:15px; }
.results-right { position:absolute; right:64px; top:64px; width:560px; display:flex; flex-direction:column; gap:16px; }
.rcard { display:flex; gap:18px; align-items:center; padding:24px 84px 24px 24px; min-height:150px; }
.rcard .big { font-size:24px; font-weight:550; letter-spacing:-.02em; margin-bottom:6px; } .rcard p { font-size:14px; }
.rcard .arrow { top:50%; transform:translateY(-50%); bottom:auto; }
/* stats */
.stats { position:absolute; right:64px; top:64px; width:600px; display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
.card.st { min-height:262px; display:flex; flex-direction:column; justify-content:space-between; }
.st .big { font-size:72px; font-weight:600; letter-spacing:-.05em; line-height:1; } .st p { font-size:15px; }
/* shots */
.why-left { position:absolute; left:64px; top:150px; width:300px; } .why-left h2 { font-size:38px; }
.shots { position:absolute; right:64px; top:110px; width:820px; display:grid; grid-template-columns:repeat(6,1fr); gap:12px; }
.shot { position:relative; } .shot img { width:100%; height:228px; object-fit:cover; border-radius:16px; display:block; }
.shot:nth-child(even) { margin-top:70px; }
.shot span { display:block; margin-top:10px; font-size:13px; font-weight:550; }
/* commands */
.cmdgrid { position:absolute; right:64px; top:64px; width:620px; display:grid; grid-template-columns:1fr 1fr; gap:14px; }
.card.cg { min-height:164px; } .cg code { font-size:17px; font-weight:600; display:block; margin-bottom:12px; } .cg p { font-size:14px; }
/* prompts */
.prompts { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
.card.pr { min-height:172px; } .pr p { font-size:14.5px; line-height:1.5; margin-top:6px; color:#2b2b2e; }
/* tips */
.formats { display:flex; flex-wrap:wrap; max-width:420px; margin-top:6px; }
.grid3 { position:absolute; right:64px; top:64px; width:620px; display:grid; grid-template-columns:repeat(3,1fr); gap:14px; }
.card.tip { min-height:190px; padding:22px; } .tip b { display:block; font-size:17px; font-weight:550; margin:14px 0 6px; }
.tip p { font-size:13.5px; color:var(--muted); }
/* fixes */
.fixes { position:absolute; right:64px; top:64px; width:600px; display:flex; flex-direction:column; gap:10px; }
.fx { display:flex; gap:16px; align-items:flex-start; background:#fff; border:1px solid var(--line); border-radius:16px; padding:15px 18px; }
.fx b { font-size:15.5px; font-weight:550; } .fx p { font-size:13.5px; color:var(--muted); margin-top:3px; }
.fx .badge { background:var(--orange); }
/* close */
.close-left { position:absolute; left:64px; top:96px; width:560px; }
.close-right { position:absolute; right:64px; top:120px; width:520px; display:flex; flex-direction:column; gap:16px; }
.close-right .rcard { padding-right:24px; min-height:136px; }
"""

html = f"""<!doctype html><html><head><meta charset="utf-8"><title>Vibe Editor User Guide</title><style>{CSS}</style></head>
<body>{''.join(PAGES)}</body></html>"""
with open(os.path.join(D, "guide.html"), "w", encoding="utf-8") as f:
    f.write(html)
print(f"{len(PAGES)} pages")
