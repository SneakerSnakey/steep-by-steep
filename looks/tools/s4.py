from brush import *
O=H+'/ink/'
for i,ch in enumerate('千江有水月'): k=Ink(240,240); hanzi(k,ch,120,120,200,face='msz',dry=.34,seed=45+i); k.save(O+f'n{i}.png')
for i,ch in enumerate('行云流水'): k=Ink(300,300); hanzi(k,ch,150,150,250,face='msz',dry=.12,seed=60+i); k.save(O+f'c{i}.png')
# night: body light in red, tea light in green, one picture per pose
os.makedirs(H+'/np',exist_ok=True)
import glob
for p in sorted(glob.glob(H+'/rn/*_a.png')):
    n=os.path.basename(p)[:-6]; g=p[:-6]+'_g.png'
    if not os.path.exists(g): continue
    a=np.asarray(Image.open(p),'f4')/255; b=np.asarray(Image.open(g),'f4')/255; lum=a[...,:3]@[.3,.5,.2]; gl=b[...,:3]@[.3,.5,.2]
    Image.fromarray((np.dstack([lum,np.clip(gl/.62,0,1),np.zeros_like(lum),a[...,3]])*255).round().astype('u1')).save(H+f'/np/{n}.png')
