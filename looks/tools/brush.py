"""One brush for everything: ink strokes with bristles, pressure, dry 'flying white' and an arrival-time map."""
import numpy as np, json, os, io
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, zoom, distance_transform_edt, map_coordinates
from scipy.interpolate import CubicSpline
from PIL import Image, ImageDraw, ImageFont
H=os.path.dirname(os.path.abspath(__file__)); NM=H+'/n/node_modules/'
def noise(shape,sig,seed):
    r=np.random.default_rng(seed).standard_normal(shape); g=gaussian_filter(r,sig,mode='wrap'); g-=g.min(); return g/g.max()
def norm(a):  # to uniform-ish 0..1
    s=np.sort(a.ravel()); return np.searchsorted(s,a)/a.size
TOOTH=norm(noise((1024,1024),(1.1,1.5),1)*.7+noise((1024,1024),4,2)*.3).astype('f4')
STREAK=None
def streaks(seed):
    r=np.random.default_rng(seed); a=gaussian_filter(r.standard_normal((1024,256)),(44,1.0),mode='wrap')*8+gaussian_filter(r.standard_normal((1024,256)),(90,2.2),mode='wrap')*26
    return norm(a).astype('f4')
class Ink:
    def __init__(s,w,h): s.a=np.zeros((h,w),'f4'); s.t=np.ones((h,w),'f4')*9; s.w,s.h=w,h; s.clock=0.; s.n=0
    def stroke(s,pts,dry=.15,load=1.,tone=1.,dur=None,gap=.12,seed=None,spline=True,rough=1.,base=.35,side=0.,wob=0.,nib=None,split=1,taper=None):
        """pts: (x,y,half width). dry: 0 wet .. 1 very dry; load: how long the ink lasts (bigger = longer). base: dryness at the very start, as a share.
        side: a brush held on its side, one edge crisp and the other breaking up (the sign picks the edge)."""
        s.n+=1; seed=seed or s.n*17+3
        P=np.array(pts,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))]
        L=d[-1]; n=max(8,int(L/1.5)); u=np.linspace(0,L,n)
        if spline and len(P)>2: C=CubicSpline(d,P[:,:2],bc_type='natural')(u); W=np.interp(u,d,P[:,2]); W=gaussian_filter(W,n/len(P)/6,mode='nearest')
        else: C=np.c_[np.interp(u,d,P[:,0]),np.interp(u,d,P[:,1])]; W=np.interp(u,d,P[:,2])
        if wob: R0=np.random.default_rng(seed+900); C=C+gaussian_filter(R0.standard_normal((n,2)),(min(n/5,70),0),mode='reflect')*wob*np.sqrt(min(n/5,70))*1.9*np.sin(np.pi*np.linspace(0,1,n))[:,None]**.5; W=W*(1+gaussian_filter(R0.standard_normal(n),min(n/6,45),mode='reflect')*np.sqrt(min(n/6,45))*.84*wob)
        T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; N=np.c_[-T[:,1],T[:,0]]
        if nib: lo,an=nib; f=np.clip(T@np.array([np.cos(np.radians(an)),np.sin(np.radians(an))]),0,1); W=W*gaussian_filter(lo+(1-lo)*f**1.3,min(n/12,14),mode='nearest')
        if taper: pr=np.linspace(0,1,n); W=W*np.clip(.5+.5*np.sqrt(pr/taper[0]),0,1)*np.clip(.08+.92*((1-pr)/taper[1])**.8,0,1)
        m=W.max()*1.4+6; x0,y0=np.maximum(0,(C.min(0)-m).astype(int)); x1,y1=np.minimum([s.w,s.h],(C.max(0)+m).astype(int)+1)
        yy,xx=np.mgrid[y0:y1,x0:x1]; q=np.c_[xx.ravel(),yy.ravel()]
        QQ=q; cut=np.linspace(0,n,split+1).astype(int)
        for c0,c1 in zip(cut[:-1],cut[1:]):
            q=QQ; D,i=cKDTree(C[c0:c1]).query(q,distance_upper_bound=m); ok=np.isfinite(D); i=i[ok]+c0; D=D[ok]; q=q[ok]
            v=((q-C[i])*N[i]).sum(1)/np.maximum(W[i],.6)        # across, -1..1
            al=((q-C[i])*T[i]).sum(1)                            # beyond the ends
            S=streaks(seed); R=np.random.default_rng(seed)
            row=(u[i]*.9+al)%1023; col=(v*.5+.5)*np.clip(W[i]*.9,7,90)+40*(seed%3)
            st=map_coordinates(S,[row,col%255],order=1,mode='wrap')
            too=TOOTH[q[:,1]%1024,(q[:,0]+seed*31)%1024]
            e1=map_coordinates(S,[(u[i]*2.2)%1023,np.where(v>0,200.,230.)],order=1,mode='wrap')
            prog=u[i]/L
            dr=dry*(base+(1.45-base)*prog**(1.2*load))+(.25*dry*np.clip(1-np.gradient(u)[0],0,1) if base>.3 else 0)
            if side: dr=dr+abs(side)*np.clip((v*np.sign(side)+.35)/1.35,0,1)**1.5*np.clip(prog/.12,0,1)*(.55+.6*prog)
            edge=1-.10*rough*(e1-.3)-.16*rough*dr*st
            dd=D/np.maximum(W[i],.6)
            soft=np.maximum(1.1/np.maximum(W[i],1.),.012)
            body=np.clip((edge-dd)/soft,0,1)
            # flying white: bristles out of ink, only the paper's tooth still takes it
            th=dr*1.05; k=np.clip((st*.82+too*.18-th*.80)/.10,0,1); k=np.where(dr<.06,1,k)
            ink=body*k*(tone*(.86+.14*st))*(.93+.1*np.abs(v).clip(0,1)**3)
            dur=dur if dur is not None else L**.62/60
            t=s.clock+dur*np.clip(prog+.03*np.abs(v)*(R.random(1)[0]),0,1)
            A=s.a[q[:,1],q[:,0]]; s.a[q[:,1],q[:,0]]=np.maximum(A,1-(1-A)*(1-ink*.9)) if tone<1 else np.maximum(A,ink)
            new=(ink>.04)&(s.t[q[:,1],q[:,0]]>8); s.t[q[new,1],q[new,0]]=t[new]
        s.clock+=dur+gap; return s
    def save(s,path,bleed=.45):
        a=np.clip(gaussian_filter(s.a,bleed),0,1); t=np.where(s.t>8,1,s.t/max(s.clock,1e-6)).clip(0,1)
        # the time map must be valid under the soft edge too
        idx=distance_transform_edt(s.t>8,return_distances=False,return_indices=True); t=t[idx[0],idx[1]]
        Image.fromarray(np.dstack([a*255,t*255,np.zeros_like(a)]).round().astype('u1')).save(path); return s
def font(name,size):
    sub={'msz':'ma-shan-zheng','zmx':'zhi-mang-xing','ljm':'liu-jian-mao-cao','lc':'long-cang'}[name]
    p=f'{H}/{name}.ttf'
    if not os.path.exists(p):
        from fontTools.ttLib import TTFont
        f=TTFont(f'{NM}@fontsource/{sub}/files/{sub}-chinese-simplified-400-normal.woff2'); f.flavor=None; f.save(p)
    return ImageFont.truetype(p,size)
def hanzi(ink,ch,x,y,size,face='msz',dry=.25,speed=1.,tone=1.,seed=5):
    """A character in a brush face, inked stroke by stroke in its real order. x,y: centre."""
    f=font(face,int(size*4)//4); im=Image.new('L',(size*2,size*2)); ImageDraw.Draw(im).text((size,size),ch,255,font=f,anchor='mm')
    g=np.asarray(im,'f4')/255; ys,xs=np.nonzero(g>.5); bx=(xs.min(),ys.min(),xs.max(),ys.max())
    med=json.load(open(f'{NM}hanzi-writer-data/{ch}.json'))['medians']; M=np.vstack([np.array(m,float) for m in med]); M[:,1]*=-1
    lo,hi=M.min(0),M.max(0); pad=size*.03
    fit=lambda m:(np.array(m,float)*[1,-1]-lo)/(hi-lo)*[bx[2]-bx[0]-2*pad,bx[3]-bx[1]-2*pad]+[bx[0]+pad,bx[1]+pad]
    C,I,U,N,TT=[],[],[],[],[]; clock=0
    for k,m in enumerate(med):
        m=fit(m); d=np.r_[0,np.cumsum(np.hypot(*np.diff(m,axis=0).T))]; u=np.linspace(0,d[-1],max(6,int(d[-1]))); c=np.c_[np.interp(u,d,m[:,0]),np.interp(u,d,m[:,1])]
        t=np.gradient(c,axis=0); t/=np.linalg.norm(t,axis=1)[:,None]+1e-9; C.append(c); N.append(np.c_[-t[:,1],t[:,0]]); U.append(u); I.append(np.full(len(u),k)); TT.append(clock+u/d[-1]*(d[-1]/size+.12)); clock+=d[-1]/size+.12+.1
    C,I,U,N,TT=map(np.concatenate,(C,I,U,N,TT)); q=np.c_[xs,ys]; gs=np.nonzero(g>.02); q=np.c_[gs[1],gs[0]]
    D,i=cKDTree(C).query(q); v=((q-C[i])*N[i]).sum(1); S=streaks(seed+ord(ch)); st=map_coordinates(S,[(U[i]*1.1+I[i]*97)%1023,(v*.55+I[i]*31)%255],order=1,mode='wrap')
    X=(q[:,0]-size+int(x)); Y=(q[:,1]-size+int(y)); ok=(X>=0)&(Y>=0)&(X<ink.w)&(Y<ink.h); X,Y,q,i,st=X[ok],Y[ok],q[ok],i[ok],st[ok]
    too=TOOTH[Y%1024,(X+seed*77)%1024]; L=np.array([U[I==k].max() for k in range(len(med))])[I[i]]
    th=dry*(.2+1.0*(U[i]/L)**1.6); k=np.clip((st*.8+too*.2-th*.8)/.10,0,1)
    a=g[q[:,1],q[:,0]]*k*tone*(.88+.12*st); ink.a[Y,X]=np.maximum(ink.a[Y,X],a); ink.t[Y,X]=np.minimum(ink.t[Y,X],ink.clock+TT[i]/speed); ink.clock+=clock/speed; return ink
