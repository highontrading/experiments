import sys, json, subprocess, numpy as np
sys.path.insert(0,'/home/user/ads/src')
from PIL import Image, ImageDraw, ImageFilter
from patch import clean_header
from style import *
from sel import load, REEL
W,H,FPS=1080,1920,30

def header_overlay(col, idx, n):
    p=PAL[col]
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    x0,x1,y=72,1008,129; gap=5
    sw=(x1-x0-gap*(n-1))/n
    for i in range(n):
        xa=x0+i*(sw+gap)
        c=p['ink']+(235,) if i<idx else (p['ink']+(255,) if i==idx else p['dim'])
        h=3 if i!=idx else 4
        d.rectangle([xa,y,xa+sw,y+h-1],fill=c)
    f=MONO(24); fb=MONO_SB(24)
    # right-aligned counter: LABEL — 07 / 24
    tot=f'{n:02d}'; cur=f'{idx+1:02d}'
    parts=[(p['label']+' — ',f,p['dim'][:3]+(150,)),(cur,fb,p['ink']+(255,)),(' / '+tot,f,p['dim'][:3]+(150,))]
    def width(t,fn): return sum(d.textlength(ch,font=fn) for ch in t)+0.18*fn.size*(len(t))
    total=sum(width(t,fn) for t,fn,_ in parts)
    x=1008-total+0.18*24
    for t,fn,c in parts:
        x+=spaced(d,(x,160),t,fn,c)+0.18*fn.size
    # watermark  • @ideabro.studio  (same as earlier reels)
    fw=MONO(21)
    wtxt='@ideabro.studio'
    ww=spaced(d,(0,-100),wtxt,fw,(0,0,0,0),track=0.12)
    wx=1008-ww
    spaced(d,(wx,317),wtxt,fw,p['ink']+(150,),track=0.12)
    d.ellipse([wx-22,327,wx-14,335],fill=p['dot']+(230,))
    return np.array(im)

def comp(base, ov):
    a=ov[...,3:4].astype(np.float32)/255
    return (base.astype(np.float32)*(1-a)+ov[...,:3].astype(np.float32)*a).astype(np.uint8)

def read_seg(path, start, nframes):
    cmd=['ffmpeg','-v','error','-ss',f'{start:.3f}','-i',path,'-frames:v',str(nframes),'-f','rawvideo','-pix_fmt','rgb24','-']
    raw=subprocess.run(cmd,capture_output=True,check=True).stdout
    fr=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3)
    if len(fr)<nframes: fr=np.concatenate([fr]+[fr[-1:]]*(nframes-len(fr)))
    return fr

def ease(t): t=min(max(t,0),1); return 1-(1-t)**3
def rrect(d,box,r,fill=None,outline=None,width=1): d.rounded_rectangle(box,r,fill=fill,outline=outline,width=width)

HOOK={'red':('VIBE FX · ROUGE EDITION','24 effects.','One red wall.'),
      'pink':('VIBE FX · BLUSH EDITION','Pink, but','make it premium.'),
      'purple':('VIBE FX · VIOLET EDITION','24 effects.','Under 30 seconds.')}

def hook_frame(base, col, t):
    """glass card with hook copy, t seconds since start; visible 0.08..2.6"""
    tin, tout = 0.08, 2.55
    if t>tout+0.25: return base
    a_in=ease((t-tin)/0.35); a_out=1-ease((t-tout)/0.25)
    a=a_in*a_out
    if a<=0.001: return base
    p=PAL[col]
    y0=1040+int(40*(1-a_in)); x0,x1=110,970; y1=y0+250
    img=Image.fromarray(base)
    crop=img.crop((x0,y0,x1,y1)).filter(ImageFilter.GaussianBlur(26))
    tint=Image.new('RGB',crop.size,p['bg0'] if col!='pink' else (250,226,228))
    crop=Image.blend(crop,tint,0.55)
    mask=Image.new('L',crop.size,0); ImageDraw.Draw(mask).rounded_rectangle([0,0,crop.size[0]-1,crop.size[1]-1],34,fill=int(255*a))
    img.paste(crop,(x0,y0),mask)
    ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
    rrect(d,[x0,y0,x1,y1],34,outline=p['ink']+(int(60*a),),width=2)
    kick,l1,l2=HOOK[col]
    fk=MONO_M(22); w=spaced(d,(0,-200),kick,fk,(0,0,0,0))
    spaced(d,((W-w)/2+10,y0+34),kick,fk,p['ink']+(int(170*a),))
    d.ellipse([(W-w)/2-14,y0+44,(W-w)/2-4,y0+54],fill=EMBER+(int(255*a),))
    f1=SERIF(92); f2=SERIF_I(92)
    tw=d.textlength(l1,font=f1); d.text(((W-tw)/2,y0+70),l1,font=f1,fill=p['ink']+(int(255*a),))
    a2=ease((t-tin-0.25)/0.35)*a_out
    tw=d.textlength(l2,font=f2); d.text(((W-tw)/2,y0+150+int(14*(1-a2))),l2,font=f2,fill=(p['accent'] if col=='pink' else p['ink'])+(int(255*a2),))
    return comp(np.array(img),np.array(ov))

def endcard_bg(last, col):
    p=PAL[col]
    img=Image.fromarray(last).filter(ImageFilter.GaussianBlur(40))
    g=np.zeros((H,W,3),np.float32)
    yy=np.linspace(0,1,H)[:,None,None]
    g[:]=np.array(p['bg1'],np.float32)*(1-yy)+np.array(p['bg0'],np.float32)*yy
    b=np.array(img).astype(np.float32)*0.28+g*0.72
    # vignette
    Y,X=np.mgrid[0:H,0:W]; r=np.sqrt(((X-W/2)/W)**2+((Y-H*0.4)/H)**2)
    b*= (1-0.35*np.clip(r-0.2,0,1))[...,None]
    return b.clip(0,255).astype(np.uint8)

def endcard_frame(bg, col, t, last_frame=None):
    p=PAL[col]
    # crossfade in from last effect frame over 0.25s
    ov=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
    ink=p['ink']
    def A(t0,dur=0.4): return ease((t-t0)/dur)
    # kicker
    a=A(0.15)
    fk=MONO_M(24); k='VIBE FX · 700+ PREMIUM EFFECTS'
    w=spaced(d,(0,-200),k,fk,(0,0,0,0)); spaced(d,((W-w)/2+12,300-10*(1-a)),k,fk,ink+(int(180*a),))
    d.ellipse([(W-w)/2-14,311-10*(1-a),(W-w)/2-2,323-10*(1-a)],fill=EMBER+(int(255*a),))
    # headline
    a=A(0.25,0.5); f1=SERIF(150); f2=SERIF_I(150)
    l1,l2='Want all ','700+?'
    w1=d.textlength(l1,font=f1); w2=d.textlength(l2,font=f2); x=(W-w1-w2)/2; y=350+30*(1-a)
    d.text((x,y),l1,font=f1,fill=ink+(int(255*a),))
    d.text((x+w1,y),l2,font=f2,fill=(p['accent'] if col!='red' else ink)+(int(255*a),))
    # sub copy (the CTA in words)
    a=A(0.5); fs=font('IBMPlexMono-Regular.ttf',31)
    fsb=font('IBMPlexMono-SemiBold.ttf',31)
    lines=[[('Comment ',fs),('VIBEFX',fsb),(" and I'll send it",fs)],[('in your DM, or tap the link below.',fs)]]
    for i,ln in enumerate(lines):
        tw=sum(d.textlength(s,font=f) for s,f in ln); x=(W-tw)/2; y=555+i*46+12*(1-a)
        for s,f in ln:
            d.text((x,y),s,font=f,fill=(ink if f is fsb else p['sub'])+(int(255*a),)); x+=d.textlength(s,font=f)
    # comment box with typing
    a=A(0.8); bx0,bx1=120,960; by=700+20*(1-a)
    rrect(d,[bx0,by,bx1,by+104],52,fill=p['card'][:3]+(int(p['card'][3]*a*1.0),),outline=p['cardline'][:3]+(int(p['cardline'][3]*a),),width=2)
    d.ellipse([bx0+22,by+22,bx0+82,by+82],outline=ink+(int(120*a),),width=2)
    fa=MONO_M(26); d.text((bx0+43,by+35),'Y',font=fa,fill=ink+(int(200*a),))
    typed='VIBEFX'; nt=int(np.clip((t-1.25)/0.09,0,len(typed)))
    if nt==0: d.text((bx0+110,by+30),'Add a comment…',font=MONO(30),fill=ink+(int(110*a),))
    else:
        ft=font('IBMPlexMono-SemiBold.ttf',36); d.text((bx0+110,by+27),typed[:nt],font=ft,fill=ink+(int(255*a),))
        if nt<len(typed) or int(t*3)%2==0:
            cx=bx0+110+d.textlength(typed[:nt],font=ft)+4; d.rectangle([cx,by+32,cx+3,by+72],fill=EMBER+(int(255*a),))
    # send button pulse once typed
    sent=t>1.25+0.09*6+0.25
    sc=EMBER if sent else ink
    d.ellipse([bx1-82,by+22,bx1-22,by+82],fill=sc+(int((255 if sent else 40)*a),))
    d.polygon([(bx1-62,by+40),(bx1-38,by+52),(bx1-62,by+64),(bx1-58,by+52)],fill=((255,255,255) if sent else ink)+(int(255*a),))
    # posted comment row
    a=A(2.05,0.35)
    if a>0:
        by2=830+20*(1-a)
        rrect(d,[bx0,by2,bx1,by2+110],30,fill=p['card'][:3]+(int(p['card'][3]*a),),outline=p['cardline'][:3]+(int(p['cardline'][3]*a),),width=2)
        d.text((bx0+40,by2+18),'you · now',font=MONO(22),fill=ink+(int(140*a),))
        d.text((bx0+40,by2+48),'VIBEFX',font=font('IBMPlexMono-SemiBold.ttf',38),fill=ink+(int(255*a),))
        hs=1+0.35*np.exp(-((t-2.35)/0.12)**2)
        hx,hy=bx1-70,by2+55; r=18*hs
        d.ellipse([hx-r,hy-r*0.9,hx,hy+r*0.1],fill=EMBER+(int(255*a),)); d.ellipse([hx,hy-r*0.9,hx+r,hy+r*0.1],fill=EMBER+(int(255*a),))
        d.polygon([(hx-r*0.98,hy-r*0.25),(hx+r*0.98,hy-r*0.25),(hx,hy+r*1.05)],fill=EMBER+(int(255*a),))
    # DM row
    a=A(2.55,0.35)
    if a>0:
        by3=970+20*(1-a)
        rrect(d,[bx0,by3,bx1,by3+110],30,fill=p['card'][:3]+(int(p['card'][3]*a*1.4),),outline=EMBER+(int(120*a),),width=2)
        d.ellipse([bx0+24,by3+25,bx0+84,by3+85],fill=EMBER+(int(255*a),))
        cx,cy=bx0+54,by3+55
        d.polygon([(cx-16,cy-2),(cx+16,cy-14),(cx+4,cy+16),(cx,cy+3)],fill=(255,255,255,int(255*a)))
        d.text((bx0+108,by3+20),'VIBE FX sent you a message',font=font('IBMPlexMono-SemiBold.ttf',27),fill=ink+(int(255*a),))
        d.text((bx0+108,by3+60),'Your 700+ effects, ready to use',font=MONO(24),fill=ink+(int(150*a),))
    # link button
    a=A(3.1,0.35)
    if a>0:
        by4=1120+20*(1-a)
        rrect(d,[260,by4,820,by4+96],48,fill=p['btn']+(int(255*a),))
        fb=font('IBMPlexMono-SemiBold.ttf',30); s='Tap the link below'
        tw=d.textlength(s,font=fb); x=(W-tw-40)/2
        d.text((x,by4+28),s,font=fb,fill=p['btntext']+(int(255*a),))
        bob=6*np.sin((t-3.1)*7)
        ax=x+tw+30; ay=by4+48+bob
        d.line([(ax,ay-14),(ax,ay+12)],fill=p['btntext']+(int(255*a),),width=4)
        d.polygon([(ax-10,ay+4),(ax+10,ay+4),(ax,ay+18)],fill=p['btntext']+(int(255*a),))
    # watermark bottom (same style)
    fw=MONO(21); wt='@ideabro.studio'; ww=spaced(d,(0,-300),wt,fw,(0,0,0,0),track=0.12)
    wx=(W-ww)/2+10; spaced(d,(wx,1270),wt,fw,ink+(150,),track=0.12); d.ellipse([wx-22,1280,wx-14,1288],fill=p['dot']+(230,))
    out=comp(bg,np.array(ov))
    if last_frame is not None and t<0.25:
        k=ease(t/0.25); out=(last_frame.astype(np.float32)*(1-k)+out.astype(np.float32)*k).astype(np.uint8)
    return out
