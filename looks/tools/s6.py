import numpy as np, glob; from PIL import Image
H='/tmp/claude-0/s/841488261799/scratchpad/w/'; import os; os.makedirs(H+'rk',exist_ok=True)
U={'bare':(5.8,5.12),'lid':(6.6,6.07)}
for p in glob.glob(H+'rc/*.png'):
    n=os.path.basename(p)[:-4]; half,rim=U.get(n,(6.0,5.12)); a=np.asarray(Image.open(p).convert('RGBA'),'f4'); N=a.shape[0]; y,x=np.mgrid[0:N,0:N]; X,Y=(x+.5)/N*2-1,(y+.5)/N*2-1; r=np.hypot(X,Y)*half
    m=np.maximum(abs(X),abs(Y)); f=np.clip((1-m)/.16,0,1); f=f*f*(3-2*f); d=np.clip((r-rim)/(half*1.30-rim),0,1); s=np.where(r>rim+.02,f*(1-d)**1.1,1); a[...,3]*=s
    if n not in ('bare','lid'): a[...,:3]=np.where((r<rim)[...,None],np.clip(a[...,:3]*1.10,0,255),a[...,:3])
    Image.fromarray(a.round().astype('u1')).save(H+'rk/'+n+'.png')
