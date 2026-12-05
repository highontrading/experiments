import subprocess, sys, numpy as np, onnxruntime as ort, os, json
src=sys.argv[1]; model=sys.argv[2]
MW,MH=384,672
sess=ort.InferenceSession(model,providers=["CPUExecutionProvider"]); iname=sess.get_inputs()[0].name
dec=subprocess.Popen(["ffmpeg","-v","error","-i",src,"-vf",f"scale={MW}:{MH}","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
i=0; res=[]
while True:
    b=dec.stdout.read(MW*MH*3)
    if len(b)<MW*MH*3: break
    if i%6==0:
        img=np.frombuffer(b,np.uint8).reshape(MH,MW,3).astype(np.float32)
        m=sess.run(None,{iname:((img/255-0.5)/0.5).transpose(2,0,1)[None]})[0][0,0]
        on=m>0.5; rows=np.where(on.any(1))[0]; top=rows[0]
        def ext(y):
            c=np.where(on[min(y,MH-1)])[0]; return (c[0],c[-1]) if len(c) else (0,0)
        sx=1080/MW
        r={"t":round(i/30,2),"top":round(top*sx)}
        for d in (60,120,180,240,330):  # output px below top
            y=top+int(d/sx); a,bb=ext(y); r[d]=(round(a*sx),round(bb*sx))
        res.append(r)
    i+=1
json.dump([[r["t"],r["top"]] for r in res],open(sys.argv[3],"w"))
