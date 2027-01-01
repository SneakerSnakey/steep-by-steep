from brush import *
O=H+'/ink/'
from scipy.interpolate import PchipInterpolator
def shell(ink,P,s=1,f=None,**kw):
    '''P: the outer contour (x,y,half width); the brush is laid inside it. s: which side is inside.'''
    P=np.array(P,float); d=np.r_[0,np.cumsum(np.hypot(*np.diff(P[:,:2],axis=0).T))]; u=np.linspace(0,d[-1],160)
    C=CubicSpline(d,P[:,:2],bc_type='natural')(u); W=gaussian_filter(PchipInterpolator(d,P[:,2])(u),5,mode='nearest'); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.c_[T[:,1],-T[:,0]]*s
    Q=np.c_[C+N*W[:,None],W]; Q=[tuple(q) for q in Q]; ink.stroke(f(Q) if f else Q,spline=False,**kw)
def knob(ink,x,y,k,f=lambda P:P,seed=7):
    g=lambda P:f([(x+a*k,y+b*k,w*k) for a,b,w in P])
    ink.stroke(g([(-30,4,5),(-22,-16,9),(-26,-34,6)]),dry=.1,dur=.08); ink.stroke(g([(34,6,3),(26,-14,5),(32,-34,4)]),dry=.1,dur=.08)
    ink.stroke(g([(-46,-46,8),(-20,-64,12),(24,-66,11),(54,-52,7),(40,-38,7),(0,-33,9),(-38,-38,6)]),dry=.45,base=0,dur=.2,seed=seed)
# Five different drawings of the same gaiwan. Each is a few loaded strokes; the paper closes the form.
# 1 home: the whole bowl is one stroke, rim to rim
a=Ink(1100,1000)
shell(a,[(186,352,6),(212,376,12),(228,440,19),(244,530,36),(288,640,66),(370,732,92),(480,776,98),(600,772,80),(708,712,54),(782,612,32),(824,500,19),(842,410,13),(858,376,11),(892,348,5)],s=1,dry=.42,base=.02,load=1.9,side=-1.0,dur=.9,seed=12)
a.stroke([(214,374,3),(300,412,9),(420,436,10),(540,440,7),(660,428,4)],dry=.5,base=0,dur=.3,seed=5,wob=.5)
a.stroke([(716,418,3),(790,400,8),(850,374,6)],dry=.1,base=0,dur=.1); a.stroke([(836,452,7),(846,402,12),(862,372,12),(898,344,5)],dry=.15,base=0,dur=.1,seed=27)
a.stroke([(262,372,4),(280,306,15),(352,236,30),(462,196,26),(580,200,14),(684,240,10),(758,304,8),(790,360,3)],dry=.5,base=.0,load=1.3,side=.8,dur=.6,seed=31,wob=.5)
knob(a,516,184,1.25)
a.stroke([(396,790,4),(410,822,10),(520,838,13),(640,826,9),(656,792,3)],dry=.4,base=0,dur=.2,seed=26)
a.stroke([(96,752,4),(176,838,20),(330,900,34),(520,916,32),(720,886,20),(880,818,10),(960,752,3)],dry=.95,base=.0,load=1.3,side=-.6,dur=.6,seed=23)
a.save(O+'g1.png')
# 2 steep: close up, the page cuts it in half
b=Ink(1000,1100)
shell(b,[(92,410,7),(140,446,16),(158,530,28),(176,660,52),(236,800,86),(350,930,116),(520,1010,128),(700,1016,122),(860,968,110),(1020,870,96)],s=1,dry=.55,base=.03,load=1.25,side=-1.0,dur=1.0,seed=15)
b.stroke([(146,440,4),(270,492,12),(430,522,14),(600,530,8),(740,524,3)],dry=.5,base=0,dur=.35,seed=6,wob=.6)
b.stroke([(214,426,6),(236,344,22),(330,244,46),(480,186,50),(650,172,36),(820,198,26),(990,262,20)],dry=.7,base=.0,load=1.1,side=.9,dur=.7,seed=34,wob=.5)
knob(b,640,162,1.9,seed=8)
b.save(O+'g2.png')
# 3 setup: open and near, seen from a little above, so what goes in can be seen. here the saucer carries the weight
c=Ink(1000,860)
shell(c,[(116,172,5),(154,202,13),(168,290,27),(182,410,44),(246,536,48),(364,610,34),(470,628,13),(540,626,5)],s=1,dry=.4,base=.02,load=1.2,side=-.9,dur=.5,seed=18)
c.stroke([(826,170,4),(786,204,12),(772,296,12),(758,416,10),(694,542,13),(590,612,6)],dry=.55,base=.05,dur=.35,seed=19,wob=.5)
c.stroke([(172,222,3),(300,286,9),(470,308,11),(650,288,7),(794,204,3)],dry=.45,base=0,dur=.35,seed=13,wob=.4)
c.stroke([(176,166,3),(320,126,7),(480,116,8),(600,122,3)],dry=.45,base=0,dur=.25,seed=3,wob=.4); c.stroke([(676,130,2),(740,146,5),(786,170,2)],dry=.2,dur=.08)
c.stroke([(366,640,3),(384,664,9),(474,676,11),(566,662,8),(582,638,3)],dry=.4,base=0,dur=.15)
c.stroke([(40,610,4),(112,688,24),(280,760,42),(480,778,42),(690,748,28),(860,682,14),(948,606,4)],dry=.9,base=.0,load=1.4,side=-.8,dur=.6,seed=29)
c.save(O+'g3.png')
# 4 pour: tipped over, the lid held a little open; tea leaves through that gap. the lip is at (600,620)
d=Ink(820,780); A=np.radians(60); px,py=600,620
def r(P,lx=746,ly=322,a=A): return [(px+(x-lx)*np.cos(a)-(y-ly)*np.sin(a),py+(x-lx)*np.sin(a)+(y-ly)*np.cos(a),w) for x,y,w in P]
shell(d,[(160,310,5),(190,338,13),(206,420,24),(236,540,50),(304,634,70),(410,684,74),(520,674,62),(606,604,42),(660,510,27),(690,420,18),(712,362,15),(750,326,9)],s=1,f=r,dry=.42,base=.02,load=1.4,side=-1.0,dur=.8,seed=21)
d.stroke(r([(188,338,3),(290,374,8),(430,392,10),(580,382,8),(716,346,4)]),dry=.4,base=0,dur=.25,seed=9,wob=.4)
d.stroke(r([(652,470,5),(694,404,13),(718,354,14),(752,322,8)]),dry=.15,base=0,dur=.1,seed=37)
d.stroke(r([(206,320,5),(224,256,17),(296,186,31),(408,146,28),(520,148,17),(614,180,12),(678,228,11),(706,276,7)]),dry=.45,base=0,load=1.4,side=.8,dur=.5,seed=35,wob=.4)
d.stroke(r([(214,326,3),(340,342,6),(500,332,7),(640,300,6),(704,278,3)]),dry=.45,base=0,dur=.2,seed=36,wob=.4)
d.stroke(r([(400,142,4),(408,120,9),(400,100,6)]),dry=.1,dur=.08); d.stroke(r([(476,142,4),(468,120,7),(476,100,5)]),dry=.1,dur=.08)
d.stroke(r([(384,88,9),(410,68,13),(460,64,12),(498,78,9),(480,96,8),(432,100,9),(388,92,6)]),dry=.3,base=0,dur=.2,seed=10)
d.stroke(r([(340,694,4),(360,720,10),(430,730,12),(500,722,8),(520,694,3)]),dry=.5,base=0,dur=.15)
d.save(O+'g4.png')
# steam, in water with a little ink in it
for i,P in enumerate([[(70,390,5),(44,310,13),(86,230,18),(56,140,14),(84,50,4)],[(60,390,4),(92,300,12),(48,210,17),(88,120,12),(70,40,3)],[(80,390,5),(52,320,11),(80,250,15),(60,170,10),(78,110,3)]]):
    q=Ink(140,410); q.stroke(P,dry=.85,base=.35,load=.8,dur=.3,seed=260+i); q.save(O+f'ss{i}.png')
# 5 rest: the lid is off, seen a little from above; the weight is on the other side
e=Ink(900,640)
shell(e,[(840,120,4),(812,150,11),(800,230,28),(762,350,60),(680,450,86),(560,506,90),(430,500,70),(310,436,38),(232,330,18),(192,220,10),(150,128,4)],s=-1,dry=.5,base=.02,load=1.6,side=1.0,dur=.8,seed=22)
e.stroke([(182,150,3),(300,206,8),(470,228,9),(640,214,5),(770,170,2)],dry=.4,base=0,dur=.3,seed=13,wob=.5)
e.stroke([(250,98,2),(370,70,6),(520,62,8),(680,78,5),(800,118,2)],dry=.5,base=0,dur=.3,seed=14,wob=.5)
e.stroke([(330,560,3),(450,596,14),(600,594,15),(740,556,3)],dry=.7,base=0,dur=.2,seed=16)
e.save(O+'g5.png')
# the cup that catches it
k=Ink(560,400)
shell(k,[(48,86,4),(66,140,18),(112,240,46),(190,330,62),(290,346,54),(380,286,28),(434,190,11),(468,86,3)],s=1,dry=.55,base=.02,load=1.4,side=-.9,dur=.4,seed=41)
k.stroke([(70,92,3),(170,62,6),(300,54,7),(420,70,3)],dry=.3,base=0,dur=.2); k.stroke([(206,366,3),(270,378,9),(340,366,3)],dry=.2,dur=.1)
k.save(O+'cup.png')
# four leaves, one decisive touch each: dry, then opened
for i,P in enumerate([[(20,84,3),(64,52,17),(120,44,12),(172,58,2)],[(24,30,3),(70,62,13),(126,70,10),(170,44,2)],[(30,90,3),(70,44,12),(104,24,9),(150,20,2)]]):
    q=Ink(190,110); q.stroke(P,dry=.3,base=0,dur=.1,seed=200+i); q.save(O+f'lf{i}.png')
for i,P in enumerate([[(20,110,3),(74,82,24),(146,58,34),(216,44,19),(272,20,2)],[(18,34,3),(78,62,26),(150,80,32),(218,74,16),(274,48,2)],[(24,96,3),(82,62,22),(140,56,30),(200,76,20),(264,108,2)]]):
    q=Ink(290,130); q.stroke(P,dry=.5,base=.1,side=[.7,-.7,.7][i],dur=.2,seed=231+i); q.save(O+f'lw{i}.png')
def sh(names,W,out):
    ims=[Image.eval(Image.open(O+n+'.png').getchannel(0),lambda v:255-v) for n in names]; S=Image.new('L',(W*3,1400),255)
    for i,im in enumerate(ims): im.thumbnail((W-20,680)); S.paste(im,(i%3*W,i//3*700))
    S.save(out)
if __name__=='__main__': sh(['g1','g2','g3','g4','g5','cup'],680,'see_g.png')
