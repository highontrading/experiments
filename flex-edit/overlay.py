import numpy as np, math, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
from timeline import FPS, TOTAL, DROP, BAR, bar, H
W,Hh=1920,1080
FD='../fonts/'
def F(name,size): return ImageFont.truetype(FD+name,size)
SUNSET=[(0.0,(255,214,120)),(0.38,(255,120,90)),(0.68,(255,45,150)),(1.0,(150,40,255))]
PINK=(255,60,170); DEEP=(40,8,70)

def vgrad(w,h,stops):
    y=np.linspace(0,1,h); col=np.zeros((h,3))
    for i in range(len(stops)-1):
        a,ca=stops[i]; b,cb=stops[i+1]; m=(y>=a)&(y<=b); t=((y[m]-a)/(b-a))[:,None]
        col[m]=np.array(ca)*(1-t)+np.array(cb)*t
    return Image.fromarray(np.repeat(col[:,None,:],w,1).astype(np.uint8),'RGB')

def text_mask(text,font,tracking=0,stroke=0):
    asc,desc=font.getmetrics()
    widths=[font.getlength(c) for c in text]
    w=int(sum(widths)+tracking*(len(text)-1)+stroke*2+4+font.size*0.4); h=asc+desc+stroke*2+4
    m=Image.new('L',(max(w,1),h),0); d=ImageDraw.Draw(m); x=stroke+2+int(font.size*0.1)
    for c,cw in zip(text,widths):
        d.text((x,stroke+2),c,font=font,fill=255,stroke_width=stroke,stroke_fill=255); x+=cw+tracking
    return m

def pad(img,p):
    out=Image.new(img.mode,(img.width+2*p,img.height+2*p),0); out.paste(img,(p,p)); return out

def skew(img,k):
    w,h=img.size; extra=int(abs(k)*h)
    return img.transform((w+extra,h),Image.AFFINE,(1,k,-extra if k>0 else 0,0,1,0),resample=Image.BICUBIC)

def glow_layer(mask,color,radius,strength=1.0):
    b=mask.filter(ImageFilter.GaussianBlur(radius))
    a=b.point(lambda v:min(255,int(v*strength)))
    lay=Image.new('RGBA',mask.size,color+(0,)); lay.putalpha(a); return lay

def hero_text(text,size,font='anton.ttf',skw=-0.16,extrude=14,glow=True,stops=SUNSET,tracking=0):
    f=F(font,size); m=pad(text_mask(text,f,tracking),60)
    out=Image.new('RGBA',(m.width+extrude,m.height+extrude),(0,0,0,0))
    if glow: out.alpha_composite(glow_layer(m,PINK,26,1.1),(extrude//2,extrude//2))
    # extrusion
    ex=Image.new('RGBA',m.size,DEEP+(0,)); ex.putalpha(m)
    for k in range(extrude,0,-1): out.alpha_composite(ex,(k,k))
    # dark outline + gradient fill
    edge=m.filter(ImageFilter.MaxFilter(5)); ol=Image.new('RGBA',m.size,(25,5,45,0)); ol.putalpha(edge); out.alpha_composite(ol,(0,0))
    bb=m.getbbox(); g=vgrad(m.width,bb[3]-bb[1],stops); gg=Image.new('RGB',m.size,(0,0,0)); gg.paste(g,(0,bb[1]))
    fill=gg.convert('RGBA'); fill.putalpha(m); out.alpha_composite(fill,(0,0))
    # specular top highlight
    hl=Image.new('L',m.size,0); hd=ImageDraw.Draw(hl); hd.rectangle([0,bb[1],m.width,bb[1]+(bb[3]-bb[1])*0.18],fill=90)
    hlm=ImageChops.multiply(hl,m); white=Image.new('RGBA',m.size,(255,255,255,0)); white.putalpha(hlm); out.alpha_composite(white)
    return skew(out,skw) if skw else out

def outline_text(text,size,font='anton.ttf',skw=-0.16,color=(255,255,255),glowc=PINK,sw=5):
    f=F(font,size); m=pad(text_mask(text,f),60)
    inner=m.filter(ImageFilter.MinFilter(sw*2+1)); ring=ImageChops.subtract(m,inner)
    out=Image.new('RGBA',m.size,(0,0,0,0))
    out.alpha_composite(glow_layer(ring,glowc,16,2.2))
    c=Image.new('RGBA',m.size,color+(0,)); c.putalpha(ring); out.alpha_composite(c)
    return skew(out,skw) if skw else out

def neon_script(text,size,font='yellowtail.ttf',core=(255,235,245),glowc=PINK,rot=0):
    f=F(font,size); m=pad(text_mask(text,f),80)
    out=Image.new('RGBA',m.size,(0,0,0,0))
    out.alpha_composite(glow_layer(m,(170,40,255),40,1.4))
    out.alpha_composite(glow_layer(m,glowc,14,2.0))
    edge=m.filter(ImageFilter.MaxFilter(3)); e=Image.new('RGBA',m.size,glowc+(0,)); e.putalpha(edge); out.alpha_composite(e)
    c=Image.new('RGBA',m.size,core+(0,)); c.putalpha(m.filter(ImageFilter.MinFilter(3))); out.alpha_composite(c)
    return out.rotate(rot,resample=Image.BICUBIC,expand=True) if rot else out

def tracked(text,size,tracking,color=(255,255,255),font='michroma.ttf',glow=True):
    f=F(font,size); m=pad(text_mask(text,f,tracking),30)
    out=Image.new('RGBA',m.size,(0,0,0,0))
    if glow: out.alpha_composite(glow_layer(m,PINK,10,1.3))
    dk=Image.new('RGBA',m.size,(15,0,30,0)); dk.putalpha(m.filter(ImageFilter.GaussianBlur(9)).point(lambda v:min(255,int(v*2.2)))); out.alpha_composite(dk)
    sh=Image.new('RGBA',m.size,(20,0,40,0)); sh.putalpha(m.point(lambda v:v*0.6)); out.alpha_composite(sh,(2,3))
    c=Image.new('RGBA',m.size,color+(0,)); c.putalpha(m); out.alpha_composite(c); return out

# ---------- pre-built elements ----------
afro=hero_text('AFRO',330); house=hero_text('HOUSE',330)
script=neon_script('Sunset  Session',150,font='mr-dafoe.ttf',rot=8)
lock=Image.new('RGBA',(2400,1100),(0,0,0,0))
lock.alpha_composite(afro,(1200-afro.width//2+40,20))
lock.alpha_composite(house,(1200-house.width//2-20,300))
lock.alpha_composite(script,(1200+house.width//2-script.width+170,580))
lock=lock.crop(lock.getbbox())
crew=hero_text('THE CREW',200,skw=-0.14,extrude=10); crew_ol=outline_text('THE CREW',200,skw=-0.14,sw=3)
crew_sub=tracked('LIVE ON THE ROCKS',24,10)
words_light=[hero_text(w,360) for w in ['LIGHT','IT','UP!']]
words_feel=[outline_text(w,300) for w in ['FEEL','THE','RHYTHM']]
made=neon_script("made for lovin' you",175)
made_sub=tracked('AFRO HOUSE  ·  SUNSET SESSION',26,12)
end_lock=hero_text('AFRO HOUSE',150,extrude=8); end_script=neon_script('see you at sunset',90)
ep=tracked('—  EP. 01  —',22,14,color=(255,140,200))
hud_live=tracked('LIVE',20,6,glow=False); hud_tr=tracked('SUNSET SESSION — EP.01',18,5,glow=False)
hud_bpm=tracked('128 BPM',18,5,glow=False); hud_br=tracked('AFRO HOUSE',18,5,glow=False)

def leak(w=1100,h=1100,c1=(255,90,160),c2=(255,170,80)):
    y,x=np.mgrid[0:h,0:w]; r=np.sqrt(((x-w/2)/(w/2))**2+((y-h/2)/(h/2))**2)
    a=np.clip(1-r,0,1)**2
    col=np.zeros((h,w,4)); t=np.clip(x/w,0,1)[...,None]
    col[...,:3]=np.array(c1)*(1-t)+np.array(c2)*t; col[...,3]=a*255
    return Image.fromarray(col.astype(np.uint8),'RGBA')
LEAK=leak()

def eo(t): t=min(max(t,0),1); return 1-(1-t)**3
def eob(t,s=1.7): t=min(max(t,0),1)-1; return t*t*((s+1)*t+s)+1
def place(fr,img,cx,cy,scale=1.0,alpha=1.0,wipe=1.0):
    if alpha<=0.01 or scale<=0.01: return
    if scale!=1.0: img=img.resize((max(1,int(img.width*scale)),max(1,int(img.height*scale))),Image.BICUBIC)
    if wipe<1.0:
        img=img.copy(); cut=int(img.width*max(wipe,0)); a=img.getchannel('A'); d=ImageDraw.Draw(a); d.rectangle([cut,0,img.width,img.height],fill=0); img.putalpha(a)
    if alpha<1.0:
        a=img.getchannel('A').point(lambda v:int(v*alpha)); img=img.copy(); img.putalpha(a)
    fr.alpha_composite(img,(int(cx-img.width/2),int(cy-img.height/2)))
def place_tl(fr,img,x,y,alpha=1.0):
    if alpha<=0.01: return
    if alpha<1: img=img.copy(); img.putalpha(img.getchannel('A').point(lambda v:int(v*alpha)))
    fr.alpha_composite(img,(int(x),int(y)))

def kick_pulse(t,t0,hits):
    p=0
    for h in hits:
        if t>=t0+h: p=max(p,math.exp(-(t-t0-h)/0.08))
    return p

FLASH=[(7.5,1.0),(13.125,.45),(15.0,.55),(16.406,.75),(18.75,.5),(20.625,.3),(22.5,.6),(24.375,.35),(26.25,.5),(28.125,.3),(30.0,.6),(31.875,.35),(33.75,.75)]
LEAKS=[(13.0,.45),(22.4,.5),(29.9,.5),(33.6,.55),(18.6,.4)]
BEAT=0.46875
def frame(f):
    t=f/FPS; fr=Image.new('RGBA',(W,Hh),(0,0,0,0))
    # intro leak drift
    if t<7.2: place(fr,LEAK,200+t*180,300,1.2,0.20)
    for t0,a in LEAKS:
        if t0<=t<t0+0.7: u=(t-t0)/0.7; place(fr,LEAK,-400+u*2700,540,1.4,a*math.sin(math.pi*u))
    # A: title card
    if 0.25<=t<3.6:
        u=(t-0.25)/3.3; a=min(1,(t-0.25)/0.5)*min(1,(3.6-t)/0.35)
        place(fr,tracked('A SUNSET SESSION',46,int(6+24*eo(u))),960,700,1,a)
        place(fr,ep,960,635,1,a*min(1,max(0,(t-0.8)/0.4)))
    if 3.9<=t<5.55:
        u=(t-3.9)/1.65; a=min(1,(t-3.9)/0.3)*min(1,(5.55-t)/0.25)
        im=tracked('ABOVE THE CITY',40,int(14+14*u)); place(fr,im,960,720,1,a)
        d=ImageDraw.Draw(fr); L=int(220*eo(u*2)); col=(255,120,200,int(220*a))
        d.line([(960-im.width/2-30-L,720),(960-im.width/2-30,720)],fill=col,width=2)
        d.line([(960+im.width/2+30,720),(960+im.width/2+30+L,720)],fill=col,width=2)
    # C: main lockup
    if DROP<=t<11.25:
        lt=t-DROP; sc=1.0+0.6*(1-eob(lt/0.2))+0.05*kick_pulse(t,DROP,[0.703,1.406,1.875,2.578,3.281])
        a=min(1,lt/0.07)
        if t>10.95: u=(t-10.95)/0.3; sc*=1+0.35*eo(u); a*=1-u
        jx=(8*math.sin(lt*90)*math.exp(-lt/0.15))
        if kick_pulse(t,DROP,[0.703,1.406,1.875,2.578,3.281])>0.5 or lt<0.1:
            r=lock.copy(); r=Image.merge('RGBA',(r.getchannel('R'),Image.new('L',r.size,0),Image.new('L',r.size,40),r.getchannel('A')))
            place(fr,r,960+jx-16,540,sc*0.8,a*0.55)
        place(fr,lock,960+jx,540,sc*0.8,a)
    # D: crew
    if 13.2<=t<14.95:
        lt=t-13.2; x=-700+(900)*eob(lt/0.25); a=min(1,(14.95-t)/0.2)
        if t>14.75: x+= (t-14.75)*3000
        place_tl(fr,crew_ol,x+16-40,690+14,a*0.9); place_tl(fr,crew,x-40,690,a)
        place_tl(fr,crew_sub,x+40,690+crew.height-40,a*min(1,max(0,(lt-0.25)/0.2)))
    # E: LIGHT IT UP
    b4=bar(4)
    for i,(hs,he) in enumerate([(0,0.703),(0.703,1.406),(1.406,2.45)]):
        if b4+hs<=t<b4+he:
            lt=t-b4-hs; sc=1.0+0.35*(1-eo(lt/0.12)); a=1
            if i==2 and t>b4+2.2: u=(t-b4-2.2)/0.25; sc*=1+0.4*u; a=1-u
            place(fr,words_light[i],960,520,sc*0.85,a)
    # F: FEEL THE RHYTHM
    b10=bar(10)
    for i,(hs,he) in enumerate([(0,0.703),(0.703,1.406),(1.406,1.85)]):
        if b10+hs<=t<b10+he:
            lt=t-b10-hs; sc=1.0+0.3*(1-eo(lt/0.12)); a=min(1,(b10+he-t)/0.08) if i==2 else 1
            place(fr,words_feel[i],960,540,sc*0.8,a)
    # G: made for lovin you
    if 33.95<=t<37.45:
        lt=t-33.95; a=min(1,(37.45-t)/0.3); fl=1-0.25*(0.5+0.5*math.sin(lt*40))*math.exp(-lt/0.6)
        place(fr,made,960,500+6*math.sin(lt*2),1.0,a*fl,wipe=eo(lt/0.9))
        place(fr,made_sub,960,640,1,a*min(1,max(0,(lt-0.7)/0.4)))
    # H: outro
    if t>=37.6:
        a=min(1,(t-37.6)/0.4)
        place(fr,end_lock,960,500,0.9+0.04*(t-37.6),a); place(fr,end_script,960,610,1,a)
    # HUD
    if 11.25<=t<37.5:
        a=0.85*min(1,(t-11.25)/0.3)*min(1,(37.5-t)/0.3); d=ImageDraw.Draw(fr)
        bi=int((t-DROP)/BEAT); on=((t-DROP)%BEAT)<BEAT*0.5
        d.ellipse([64,62,80,78],fill=(255,50,120,int(255*a*(1 if on else .35))))
        place_tl(fr,hud_live,82,46,a); place_tl(fr,hud_tr,W-hud_tr.width-40,48,a)
        place_tl(fr,hud_bpm,40,Hh-90,a); place_tl(fr,hud_br,W-hud_br.width-40,Hh-90,a)
        for k in range(4):
            c=(255,60,170,int(255*a)) if k==bi%4 else (255,255,255,int(90*a))
            d.rectangle([215+k*22,Hh-70,215+k*22+14,Hh-56],fill=c)
    # flashes
    for t0,s in FLASH:
        if t0<=t<t0+0.2:
            al=s*math.exp(-(t-t0)/0.05)
            col=(255,190,120) if t0==16.406 else (255,240,250)
            fr.alpha_composite(Image.new('RGBA',(W,Hh),col+(int(255*al),)))
    # letterbox
    bh=0
    if t<DROP: bh=138
    elif t<DROP+0.25: bh=int(138*(1-eo((t-DROP)/0.25)))
    if t>=37.5: bh=int(138*eo((t-37.5)/0.4))
    if bh>0:
        d=ImageDraw.Draw(fr); d.rectangle([0,0,W,bh],fill=(0,0,0,255)); d.rectangle([0,Hh-bh,W,Hh],fill=(0,0,0,255))
    return fr

if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='test':
        for t in map(float,sys.argv[2:]): frame(round(t*FPS)).save(f'../ovtest_{t}.png')
        sys.exit()
    N=round(TOTAL*FPS)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{Hh}','-r','30','-i','-','-c:v','qtrle','../overlay.mov'],stdin=subprocess.PIPE)
    for f in range(N):
        p.stdin.write(frame(f).tobytes())
        if f%100==0: print(f,flush=True)
    p.stdin.close(); p.wait(); print('done')
