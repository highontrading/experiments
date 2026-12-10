from PIL import ImageFont
F='/home/user/ads/fonts/'
def font(name,size): return ImageFont.truetype(F+name,size)
SERIF=lambda s: font('InstrumentSerif-Regular.ttf',s)
SERIF_I=lambda s: font('InstrumentSerif-Italic.ttf',s)
MONO=lambda s: font('IBMPlexMono-Regular.ttf',s)
MONO_M=lambda s: font('IBMPlexMono-Medium.ttf',s)
MONO_SB=lambda s: font('IBMPlexMono-SemiBold.ttf',s)
EMBER=(255,90,31)
PAL={
 'red':   dict(label='ROUGE', ink=(244,238,230), dim=(244,238,230,70), accent=(242,237,227), dot=(242,237,227),
               bg0=(34,6,10), bg1=(92,16,26), card=(255,255,255,18), cardline=(255,255,255,40), sub=(236,214,200), btn=(244,238,230), btntext=(40,8,12)),
 'pink':  dict(label='BLUSH', ink=(43,13,22), dim=(43,13,22,70), accent=(122,24,58), dot=EMBER,
               bg0=(232,176,182), bg1=(246,214,216), card=(255,255,255,120), cardline=(122,24,58,50), sub=(92,30,48), btn=(58,14,30), btntext=(250,232,234)),
 'purple':dict(label='VIOLET', ink=(244,240,255), dim=(244,240,255,70), accent=(255,176,120), dot=EMBER,
               bg0=(18,14,44), bg1=(58,46,120), card=(255,255,255,18), cardline=(255,255,255,40), sub=(214,206,240), btn=(244,240,255), btntext=(30,22,70)),
}
def spaced(draw,xy,text,fnt,fill,track=0.18,anchor_right=False):
    # letter-spaced text; returns width
    w=sum(draw.textlength(ch,font=fnt) for ch in text)+track*fnt.size*(len(text)-1)
    x,y=xy
    if anchor_right: x=x-w
    for ch in text:
        draw.text((x,y),ch,font=fnt,fill=fill)
        x+=draw.textlength(ch,font=fnt)+track*fnt.size
    return w
