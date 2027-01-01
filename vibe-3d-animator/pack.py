"""Packs plugin/ into the ZIP that buyers install: python3 pack.py OUT.zip"""
import zipfile,sys,os
src,dst=os.path.join(os.path.dirname(os.path.abspath(__file__)),'plugin'),sys.argv[1]; n=0
with zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for d,ds,fs in os.walk(src):
        ds[:]=sorted(x for x in ds if x!='__pycache__')
        for f in sorted(fs):
            p=os.path.join(d,f); z.write(p,'vibe-3d-animator/'+os.path.relpath(p,src)); n+=1
print(n,'files',os.path.getsize(dst)//1024,'KB')
