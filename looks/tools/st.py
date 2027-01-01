"""The pour: one unbroken axis, lip to cup. And the small things: dabs, pools of liquor, the one action, seals."""
from brush import *
O=H+'/ink/'
q=Ink(460,1640); X=230
def ends(ch,x,y,size,face='zmx'):
    f=font(face,size); im=Image.new('L',(size*2,size*2)); ImageDraw.Draw(im).text((size,size),ch,255,font=f,anchor='mm'); b=im.getbbox()
    M=[np.array(m,float)*[1,-1] for m in json.load(open(f'{NM}hanzi-writer-data/{ch}.json'))['medians']]; V=np.vstack(M); lo,hi=V.min(0),V.max(0)
    to=lambda p:(np.array(p)-lo)/(hi-lo)*[b[2]-b[0],b[3]-b[1]]+[b[0]-size+x,b[1]-size+y]; return [[to(m[0]),to(m[-1])] for m in M]
cs='上善若水'; ys=[330,650,985,1310]; sz=[300,330,330,320]; xs=[238,226,236,228]
E=[ends(c,x,y,s) for c,x,y,s in zip(cs,xs,ys,sz)]
# the thread leaves the lip, falls and becomes the first vertical
a=E[0][0][0]; q.stroke([(X-30,8,10),(X-8,26,17),(X+6,70,14),(a[0]+6,a[1]-50,8),(a[0],a[1]+10,8)],dry=.3,base=0,dur=.25)
for i,ch in enumerate(cs):
    hanzi(q,ch,xs[i],ys[i],sz[i],face='zmx',dry=.14,speed=2.4,seed=20+i)
    if i<3:
        a=E[i][-1][1]; b=E[i+1][0][0]; h=b[1]-a[1]; q.stroke([(a[0]-4,a[1]-4,7),(a[0]-26,a[1]+h*.35,5),(b[0]+26,b[1]-h*.35,3.5),(b[0],b[1]+4,6)],dry=.2,base=0,dur=.07,gap=.01)
a=E[3][0][1]; y0=max(a[1],1400); q.stroke([(E[3][0][1][0]+10,a[1]-6,6),(X,y0+40,5),(X,y0+80,3)],dry=.15,base=0,dur=.1,gap=.02)
for y,r in [(y0+112,8),(y0+150,9.5),(y0+194,8)]:
    if y<1630: q.stroke([(X,y-r*.9,r*.55),(X,y,r),(X,y+r*.5,r*.8)],dry=0,base=0,dur=.03,gap=.03)
q.save(O+'stream.png'); print('stream end',y0+194)
# washes of liquor, light to dark: pigment sinks to one side, the edge dries dark here and stays wet there
def pool(name,i,rx,ry,dens,ang,bloom=None,w=520,h=440,rough=1):
    yy,xx=np.mgrid[0:h,0:w].astype('f4'); N=lambda s,k:norm(noise((h,w),s,k+i)); n1,n2,n3,n4=N(70,300),N(22,320),N(6,340),N(50,360)
    x=xx-w/2; y=yy-h/2; D=(np.hypot(x/rx,y/ry)-1)*min(rx,ry)+((n1-.5)*58+(n2-.5)*12+(n3-.5)*2)*rough
    g=np.clip(.5+.5*(x*np.cos(ang)+y*np.sin(ang))/min(rx,ry),0,1); soft=np.clip((n4-.58)/.3,0,1)*(rough>.5); wd=1.2+16*soft; ins=np.clip(.5-D/(2*wd),0,1); ins=ins*ins*(3-2*ins); too=TOOTH[:h,:w]; Z=np.clip(-D,0,999)
    line=(1-.85*soft)*(.35+.65*g); a=dens*(.34+.50*g**1.5+.30*(n2-.5))+line*(1-dens*.5)*(.55*np.exp(-((D+3)/3)**2)+.34*np.exp(-Z/20))*(.5+dens)+.10*(too-.5)
    if bloom: bx,by,br=bloom; B=np.hypot(x-bx,y-by)-br+(n2-.5)*34+(n3-.5)*8; a=a*(1-.42*np.clip(.5-B/10,0,1))+.22*dens*np.exp(-((B-2)/4)**2)
    a=(a*ins).clip(0,1); t=np.clip(1+D/max(rx,ry),0,1); Image.fromarray(np.dstack([a*255,t*250,0*a]).round().astype('u1')).save(O+name+'.png')
P=[(168,132,.50,.9,None),(186,128,.62,.5,None),(160,140,.70,1.2,None),(190,122,.74,2.2,None),(170,136,.78,.7,None),(192,134,.84,.4,None),(172,140,.90,1.0,None),(186,138,1.0,.8,None)]
for i,(rx,ry,de,an,bl) in enumerate(P): pool(f'po{i}',i,rx,ry,de,an,bl)
pool('liq',9,230,190,.62,.6,None,500,420,.14)
# one ink dab rides each hairline
for i,pts in enumerate([[(16,46,8),(40,38,20),(66,40,15),(84,46,4)],[(18,36,7),(44,42,21),(68,38,13),(84,34,4)],[(16,40,9),(38,44,19),(64,38,17),(86,40,4)]]):
    k=Ink(100,80); k.stroke(pts,dry=.3,base=0,dur=.1,seed=400+i); k.save(O+f'dab{i}.png')
# the one action: short, the same brush, never the same mark
for i,(pts,kw) in enumerate([([(44,126,24),(96,112,82),(300,104,90),(480,112,88),(600,106,78),(672,96,44)],dict(dry=.8,load=5,seed=61)),
  ([(40,92,18),(88,112,74),(280,118,92),(450,106,86),(580,106,56),(664,120,12)],dict(dry=.5,load=5,seed=64)),
  ([(52,124,42),(110,114,86),(300,106,84),(480,112,90),(640,118,82)],dict(dry=.9,load=6,seed=67))]):
    k=Ink(700,220); k.stroke(pts,base=0,dur=.5,**kw); k.save(O+f'bar{i}.png')
def sheet(names,w,cols,out):
    ims=[Image.eval(Image.open(O+n+'.png').getchannel(0),lambda v:255-v) for n in names]; ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; rows=[ims[r:r+cols] for r in range(0,len(ims),cols)]; S=Image.new('L',(w*cols,sum(max(i.height for i in r) for r in rows)),255); y=0
    for r in rows:
        for k,i in enumerate(r): S.paste(i,(k*w,y))
        y+=max(i.height for i in r)
    S.save(out)
sheet([f'po{i}' for i in range(8)]+['bar0','bar1','bar2','dab0','dab1','dab2'],300,4,'see_p.png'); sheet(['stream'],460,1,'see_s.png')
