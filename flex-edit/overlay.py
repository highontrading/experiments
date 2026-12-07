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

# ---------- v2 elements: only neon script ----------
from timeline import S, BEAT
made=neon_script("made for lovin' you",190)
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


FLASH=[(DROP,1.0)]
for i,sg in enumerate(S):
    if sg['t']<=DROP or sg['src']=='BLACK': continue
    if sg['punch']>=0.3: FLASH.append((sg['t'],0.6))
    elif sg['n']<=15: FLASH.append((sg['t'],0.18))
flare=[sg for sg in S if sg['src']=='DJI_0302' and abs(sg['sin']-6.86)<0.01][0]
FLASH.append((flare['t']+2*BEAT,0.75))
WARM={round(flare['t']+2*BEAT,3)}
LEAKS=[(sg['t']-0.1,0.5) for sg in S if sg['punch']>=0.3 and sg['t']>DROP]
fly=[sg for sg in S if sg['src']=='DJI_0293' and abs(sg['sin']-31.3)<0.01][0]
FLICK=[1,0,0,1,1,0,1,1,1,0,1,1,1,1,0.5,1]
def frame(f):
    t=f/FPS; fr=Image.new('RGBA',(W,Hh),(0,0,0,0))
    if t<7.2: place(fr,LEAK,200+t*180,300,1.2,0.18)
    for t0,a in LEAKS:
        if t0<=t<t0+0.6: u=(t-t0)/0.6; place(fr,LEAK,-400+u*2700,540,1.4,a*math.sin(math.pi*u))
    # neon line on the fly-off
    if fly['t']+0.15<=t<fly['end']-0.05:
        lt=t-fly['t']-0.15; k=int(lt*FPS); a=FLICK[k] if k<len(FLICK) else 1.0
        a*=min(1,(fly['end']-0.05-t)/0.3); hum=1-0.06*(0.5+0.5*math.sin(lt*55))
        place(fr,made,960,520+5*math.sin(lt*2.2),1.0+0.015*lt,a*hum)
    for t0,sv in FLASH:
        if t0<=t<t0+0.2:
            al=sv*math.exp(-(t-t0)/0.05)
            col=(255,190,120) if round(t0,3) in WARM else (255,240,250)
            fr.alpha_composite(Image.new('RGBA',(W,Hh),col+(int(255*al),)))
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
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{Hh}','-r','30','-i','-','-c:v','qtrle','../overlay2.mov'],stdin=subprocess.PIPE)
    for f in range(N):
        p.stdin.write(frame(f).tobytes())
        if f%100==0: print(f,flush=True)
    p.stdin.close(); p.wait(); print('done')
