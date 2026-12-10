# Beat list per ad. vo = narration line; h = (line1, accent line2); s = scene dict; same=True keeps previous scene running.
TEXT=["rd_foil-emboss","rd_letter-window","pu_word-morph","rd_wax-drip","pk_gold-signature","rd_slice-type"]
UI=["pu_lock-screen","pk_not-a-robot","rd_system-alert","pk_settings-toggle","rd_now-playing","pu_tap-to-pay"]
DATA=["pu_candlestick","pu_bubble-chart","rd_speed-gauge","pu_funnel","rd_leaderboard","pk_donut-split"]
PERSON=["rd_liquid-chrome","rd_thermal-vision","pu_kaleidoscope","rd_glass-shatter","sc_low-poly","ls_stained-glass"]
WALL=["rd_glass-shatter","pk_peony-bloom","pu_mirror-ball","sc_point-cloud","rd_marquee-bulbs","pk_envelope","pu_dot-wipe","rd_vinyl",
      "ls_light-painting","pu_pop-art-quad","rd_snow-globe","pk_jigsaw","pu_searchlights","rd_slot-machine","sc_watercolour","pk_vanity-mirror",
      "pu_slide-mount","rd_velvet-curtain","pk_string-lights","pu_aurora","rd_gilded-frame","cs_kintsugi","pu_triverse-grid","rd_nine-grid",
      "pk_marble-statue","pu_wireframe-scan","rd_electric-arcs","pk_halftone-portrait","rd_pixel-sort","cs_drawing-alive","pu_glass-figure","rd_tarot-card"]
SLOP=["rd_nine-grid","pk_jigsaw","pu_aurora","rd_vinyl","pk_envelope","pu_searchlights"]
SCENES=[("pk_peony-bloom","Blush"),("rd_marquee-bulbs","Rouge"),("pu_mirror-ball","Violet"),("cs_kintsugi","Creative studio"),("ls_stained-glass","Lounge"),("sc_point-cloud","Studio chair")]
FAN=["rd_liquid-chrome","pk_peony-bloom","pu_kaleidoscope","ls_light-painting","rd_glass-shatter"]
CTA_VO="Comment VIBEFX and I'll send it straight to your DMs. Or just tap the link below."
END={"type":"end","clips":["rd_glass-shatter","pk_peony-bloom","pu_kaleidoscope","ls_stained-glass","rd_liquid-chrome"]}

ADS={
"ad1-ai-slop":{"bg":"water","beats":[
 dict(vo="Everyone's feed looks exactly the same right now.", h=("everyone's feed","looks the same."), s={"type":"slop","clips":SLOP}),
 dict(vo="Same AI templates. Same cheap edits. Same scroll past.", h=("same ai slop.","same scroll past."), same=True, s={"strike":True}),
 dict(vo="So I built something different.", h=("so i built","something different."), s={"type":"folder","clips":FAN[:4],"count":False}),
 dict(vo="This is VIBE FX. Seven hundred and twenty two premium video effects, in one library.", h=("this is vibe fx.","722 premium effects."), same=True, s={"count":True}),
 dict(vo="Glass shatter.", h=("glass shatter.",""), s={"type":"hero","clips":["rd_glass-shatter"]}, minDur=1.2),
 dict(vo="Liquid chrome.", h=("liquid chrome.",""), same=True, s={"clips":["rd_liquid-chrome"]}, minDur=1.2),
 dict(vo="Kaleidoscope.", h=("kaleidoscope.",""), same=True, s={"clips":["pu_kaleidoscope"]}, minDur=1.2),
 dict(vo="Stained glass.", h=("stained glass.",""), same=True, s={"clips":["ls_stained-glass"]}, minDur=1.2),
 dict(vo="Every single one designed frame by frame. None of it spat out by an AI model.", h=("designed frame by frame.","not spat out by ai."), s={"type":"compare","clip":"sc_low-poly"}),
 dict(vo="You might think premium edits take hours.", h=("you might think it takes","hours."), s={"type":"timer"}),
 dict(vo="They don't. Download the pack, pick an effect, drop in your clip, and export.", h=("it doesn't.","four steps. done."), s={"type":"steps","title":"VIBE FX  ·  workflow","items":["Download the pack","Pick an effect","Drop in your clip","Export in 9:16"]}),
 dict(vo="They're reusable templates, so your next reel never looks like your last one.", h=("reusable templates.","never the same reel twice."), s={"type":"fan","clips":FAN,"pills":["Glass","Chrome","Kaleido","Light paint","Shatter"]}),
 dict(vo="Seven scenes. Every effect colour matched and ready for nine by sixteen.", h=("7 scenes. 722 effects.","colour-matched, 9:16 ready."), s={"type":"wall","clips":WALL}),
 dict(vo=CTA_VO, h=("",""), s=END, hold=3.2),
]},
"ad2-whats-inside":{"bg":"stars","beats":[
 dict(vo="I packed seven hundred and twenty two video effects into one folder.", h=("722 video effects.","one folder."), s={"type":"folder","clips":FAN[:4],"count":True}),
 dict(vo="Here's exactly what you get.", h=("here's exactly","what you get."), s={"type":"wall","clips":WALL[8:]+WALL[:8]}),
 dict(vo="Text effects that move like a film title.", h=("text effects","that move like a film title."), chip="text", s={"type":"hero","clips":TEXT[:3]}),
 dict(vo="UI mockups. Lock screens, alerts, toggles.", h=("ui mockups","lock screens, alerts, toggles."), chip="ui", s={"type":"hero","clips":UI[:3]}),
 dict(vo="Charts and data that build themselves.", h=("charts & data","that build themselves."), chip="data", s={"type":"hero","clips":DATA[:3]}),
 dict(vo="And effects on you. Liquid chrome, thermal vision, low poly, stained glass.", h=("effects on you.","chrome, thermal, low poly."), chip="person", s={"type":"hero","clips":["rd_liquid-chrome","rd_thermal-vision","sc_low-poly","ls_stained-glass"]}),
 dict(vo="Seven scenes, and every effect is colour matched to its background.", h=("7 scenes.","every effect colour-matched."), s={"type":"scenes","tiles":SCENES}),
 dict(vo="Using it is simple. Open the library, search an effect, swap in your clip, and export.", h=("using it is","simple."), s={"type":"library","query":"liquid chrome","pick":"rd_liquid-chrome","grid":["pu_kaleidoscope","pk_peony-bloom","rd_liquid-chrome","sc_point-cloud","rd_glass-shatter","ls_light-painting","pu_mirror-ball","pk_marble-statue","rd_vinyl"]}),
 dict(vo="No editing skills. No generic AI look. Just premium edits that stop the scroll.", h=("no generic ai look.","just premium edits."), s={"type":"compare","clip":"ls_light-painting"}),
 dict(vo=CTA_VO, h=("",""), s=END, hold=3.2),
]},
"ad3-three-steps":{"bg":"dots","beats":[
 dict(vo="Do your edits look like AI slop?", h=("your edits look like","ai slop?"), s={"type":"slop","clips":SLOP[::-1]}),
 dict(vo="Here's the fix, in three steps.", h=("here's the fix.","three steps."), same=True, s={"strike":True}),
 dict(vo="Step one. Comment VIBEFX, or tap the link below. The full bundle lands in your DMs.", h=("comment vibefx.","it lands in your dms."), chip="step 1 / 3", s={"type":"dm"}),
 dict(vo="Step two. Download it and open the VIBE FX folder. That's the whole install.", h=("download & open.","that's the whole install."), chip="step 2 / 3", s={"type":"install"}),
 dict(vo="Step three. Pick any of seven hundred and twenty two effects, drop in your clip, and export.", h=("pick an effect.","drop in your clip."), chip="step 3 / 3", s={"type":"library","query":"glass shatter","pick":"rd_glass-shatter","grid":["pu_mirror-ball","rd_glass-shatter","pk_envelope","sc_watercolour","pu_dot-wipe","rd_snow-globe","pk_halftone-portrait","pu_searchlights","rd_marquee-bulbs"]}),
 dict(vo="Here's a taste of what's inside.", h=("a taste of","what's inside."), s={"type":"hero","clips":["pk_peony-bloom","rd_electric-arcs","pu_mirror-ball","sc_point-cloud","rd_snow-globe","pk_marble-statue","pu_pop-art-quad","ls_light-painting"],"fast":True}, minDur=5.6),
 dict(vo="Every effect is hand designed, colour matched, and reusable, so no two reels look the same.", h=("hand designed. reusable.","no two reels the same."), s={"type":"fan","clips":["pu_wireframe-scan","rd_marquee-bulbs","pk_halftone-portrait","sc_watercolour","rd_pixel-sort"],"pills":["Wireframe","Marquee","Halftone","Watercolour","Pixel sort"]}),
 dict(vo="Premium edits in minutes, not hours.", h=("premium edits","in minutes, not hours."), s={"type":"timer"}),
 dict(vo=CTA_VO, h=("",""), s=END, hold=3.2),
]},
}
