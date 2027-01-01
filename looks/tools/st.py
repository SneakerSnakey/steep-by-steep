"""The pour: one unbroken axis, lip to cup. And the small things: dabs, pools of liquor, the one action, seals."""
from brush import *
O=H+'/ink/'
q=Ink(460,1880); X=230
def ends(ch,x,y,size,face='zmx'):
    f=font(face,size); im=Image.new('L',(size*2,size*2)); ImageDraw.Draw(im).text((size,size),ch,255,font=f,anchor='mm'); b=im.getbbox()
    M=[np.array(m,float)*[1,-1] for m in json.load(open(f'{NM}hanzi-writer-data/{ch}.json'))['medians']]; V=np.vstack(M); lo,hi=V.min(0),V.max(0)
    to=lambda p:(np.array(p)-lo)/(hi-lo)*[b[2]-b[0],b[3]-b[1]]+[b[0]-size+x,b[1]-size+y]; return [[to(m[0]),to(m[-1])] for m in M]
cs='上善若水'; ys=[330,650,985,1310]; sz=[300,330,330,320]; xs=[238,226,236,228]
E=[ends(c,x,y,s) for c,x,y,s in zip(cs,xs,ys,sz)]
# the thread leaves the lip, falls and becomes the first vertical
a=E[0][0][0]; q.stroke([(X-34,6,7),(X+2,18,9),(X+8,70,6),(a[0]+2,a[1]-60,4.5),(a[0],a[1]+10,7)],dry=.25,base=0,dur=.25)
for i,ch in enumerate(cs):
    hanzi(q,ch,xs[i],ys[i],sz[i],face='zmx',dry=.14,speed=2.4,seed=20+i)
    if i<3:
        a=E[i][-1][1]; b=E[i+1][0][0]; h=b[1]-a[1]; q.stroke([(a[0]-4,a[1]-4,7),(a[0]-26,a[1]+h*.35,5),(b[0]+26,b[1]-h*.35,3.5),(b[0],b[1]+4,6)],dry=.2,base=0,dur=.07,gap=.01)
a=E[3][0][1]; y0=max(a[1],1400); q.stroke([(E[3][0][1][0]+10,a[1]-6,6),(X,y0+60,5),(X,y0+130,4),(X,y0+190,3)],dry=.15,base=0,dur=.1,gap=.02)
for y,r in [(y0+226,7),(y0+272,8.5),(y0+322,7),(y0+384,9),(y0+452,7.5)]:
    if y<1985: q.stroke([(X,y-r*.9,r*.55),(X,y,r),(X,y+r*.5,r*.8)],dry=0,base=0,dur=.03,gap=.03)
q.save(O+'stream.png'); print('stream end',y0+452)
# pools of liquor: eight drops of tea on paper, pale inside, dark where they dried
def pool(name,i,rx,ry,parts=(),dens=.5,w=300,h=240):
    yy,xx=np.mgrid[0:h,0:w].astype('f4'); n1=norm(noise((h,w),34,300+i)); n2=norm(noise((h,w),11,320+i)); n3=norm(noise((h,w),5,340+i))
    def d(cx,cy,a,b): return (np.hypot((xx-cx)/a,(yy-cy)/b)-1)*min(a,b)
    D=d(w*.5,h*.5,rx,ry)
    for cx,cy,a,b in parts: E=d(cx,cy,a,b); k=10; D=-k*np.log(np.exp(-np.clip(D/k,-50,50))+np.exp(-np.clip(E/k,-50,50)))
    D=D+(n1-.5)*26+(n2-.5)*7+(n3-.5)*1.6; ins=np.clip(.5-D/1.6,0,1); too=TOOTH[:h,:w]
    a=ins*(dens*(.55+.5*n1)+.07*(too-.5)+(1-dens)*(.75*np.exp(-((D+2.2)/2.2)**2)+.30*np.exp(-np.clip(-D,0,99)/11)))
    t=np.clip(1+D/max(rx,ry),0,1); Image.fromarray(np.dstack([a.clip(0,1)*255,t*250,0*a]).round().astype('u1')).save(O+name+'.png')
P=[(74,58,[(232,92,12,10)],.34),(98,62,[],.42),(66,66,[(90,178,16,14),(66,150,7,6)],.24),(72,54,[(222,148,34,28)],.38),(104,56,[(70,96,40,30)],.52),(80,70,[(214,70,24,20)],.58),(112,44,[],.46),(92,78,[(228,170,20,16)],.74)]
for i,(rx,ry,pt,de) in enumerate(P): pool(f'po{i}',i,rx,ry,pt,de)
# one ink dab rides each hairline
for i,pts in enumerate([[(16,46,8),(40,38,20),(66,40,15),(84,46,4)],[(18,36,7),(44,42,21),(68,38,13),(84,34,4)],[(16,40,9),(38,44,19),(64,38,17),(86,40,4)]]):
    k=Ink(100,80); k.stroke(pts,dry=.3,base=0,dur=.1,seed=400+i); k.save(O+f'dab{i}.png')
# the one action: same brush, never the same mark
for i,(pts,kw) in enumerate([([(58,112,26),(108,98,78),(330,92,83),(640,108,84),(850,104,76),(962,92,40)],dict(dry=.78,load=3.4,seed=61)),
  ([(50,86,16),(96,104,66),(300,110,84),(560,96,80),(720,98,60),(820,110,30),(880,118,8)],dict(dry=.5,load=4,seed=64)),
  ([(64,120,40),(120,108,80),(340,98,76),(600,104,82),(760,112,84),(900,112,78)],dict(dry=.9,load=5,seed=67))]):
    k=Ink(1000,210); k.stroke(pts,base=0,dur=.5,**kw); k.save(O+f'bar{i}.png')
def sheet(names,w,cols,out):
    ims=[Image.eval(Image.open(O+n+'.png').getchannel(0),lambda v:255-v) for n in names]; ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; rows=[ims[r:r+cols] for r in range(0,len(ims),cols)]; S=Image.new('L',(w*cols,sum(max(i.height for i in r) for r in rows)),255); y=0
    for r in rows:
        for k,i in enumerate(r): S.paste(i,(k*w,y))
        y+=max(i.height for i in r)
    S.save(out)
sheet([f'po{i}' for i in range(8)]+['bar0','bar1','bar2','dab0','dab1','dab2'],300,4,'see_p.png'); sheet(['stream'],460,1,'see_s.png')
