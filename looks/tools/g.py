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
shell(a,[(176,352,5),(206,380,10),(222,440,17),(238,530,36),(282,640,66),(366,736,92),(480,778,98),(600,772,80),(712,706,50),(786,604,26),(826,490,13),(846,400,8),(884,348,4)],s=1,dry=.5,base=.02,load=1.5,side=-1.0,dur=.9,seed=12)
a.stroke([(204,372,3),(300,410,8),(420,432,9),(540,436,5),(620,432,2)],dry=.5,base=0,dur=.3,seed=5,wob=.5)
a.stroke([(776,404,2),(826,386,5),(858,366,2.5)],dry=.1,dur=.1)
a.stroke([(256,368,4),(276,304,15),(350,234,30),(462,194,26),(580,198,13),(680,236,8),(752,298,5),(780,348,2)],dry=.62,base=.0,load=1.2,side=.8,dur=.6,seed=31,wob=.5)
knob(a,516,182,1.25)
a.stroke([(112,742,4),(184,806,17),(320,858,28),(500,876,25),(650,856,13),(736,826,4)],dry=.95,base=.0,load=.9,side=-.5,dur=.5,seed=23)
a.stroke([(884,758,2),(936,738,6),(984,716,2)],dry=.2,dur=.12)
a.save(O+'g1.png')
# 2 steep: close up, the page cuts it in half
b=Ink(1000,1100)
shell(b,[(92,410,7),(140,446,16),(158,530,28),(176,660,52),(236,800,86),(350,930,116),(520,1010,128),(700,1016,122),(860,968,110),(1020,870,96)],s=1,dry=.55,base=.03,load=1.25,side=-1.0,dur=1.0,seed=15)
b.stroke([(146,440,4),(270,492,12),(430,522,14),(600,530,8),(740,524,3)],dry=.5,base=0,dur=.35,seed=6,wob=.6)
b.stroke([(214,426,6),(236,344,22),(330,244,46),(480,186,50),(650,172,36),(820,198,26),(990,262,20)],dry=.7,base=.0,load=1.1,side=.9,dur=.7,seed=34,wob=.5)
knob(b,640,162,1.9,seed=8)
b.save(O+'g2.png')
# 3 setup: a small mark
c=Ink(620,420)
shell(c,[(40,132,4),(60,152,9),(72,210,26),(112,300,50),(190,356,62),(280,350,48),(348,280,24),(384,190,8),(404,130,3)],s=1,dry=.5,base=.02,load=1.5,side=-.9,dur=.5,seed=18)
c.stroke([(56,134,3),(130,106,7),(230,98,6),(320,106,3)],dry=.35,base=0,dur=.2,seed=3)
c.stroke([(408,350,4),(424,300,13),(478,262,20),(540,272,12),(580,326,4)],dry=.6,base=0,load=1.2,side=.7,dur=.3,seed=44)
c.stroke([(474,238,5),(496,228,9),(524,236,5)],dry=.1,dur=.08)
c.save(O+'g3.png')
# 4 pour: tipped over the axis. the lip is at (900,520)
d=Ink(1000,900); A=np.radians(47); px,py=900,520
def r(P,lx=742,ly=330): return [(px+(x-lx)*np.cos(A)-(y-ly)*np.sin(A),py+(x-lx)*np.sin(A)+(y-ly)*np.cos(A),w) for x,y,w in P]
shell(d,[(150,318,5),(180,344,12),(196,420,28),(226,540,62),(296,640,88),(410,694,92),(520,686,72),(610,616,42),(664,520,20),(692,420,13),(712,356,13),(746,322,8)],s=1,f=r,dry=.34,base=.02,load=1.7,side=-1.0,dur=.8,seed=19)
d.stroke(r([(178,338,3),(280,372,8),(400,386,8),(520,386,3)]),dry=.5,base=0,dur=.25,seed=9,wob=.5)
d.stroke(r([(196,318,4),(214,256,16),(290,190,30),(400,160,26),(510,172,12),(600,214,7),(650,270,3)]),dry=.6,base=0,load=1.2,side=.8,dur=.5,seed=35,wob=.5)
d.stroke(r([(396,160,4),(404,138,9),(400,118,6)]),dry=.1,dur=.08); d.stroke(r([(470,160,4),(462,138,7),(468,118,5)]),dry=.1,dur=.08)
d.stroke(r([(380,106,9),(406,86,13),(456,82,12),(492,98,8),(470,114,8),(426,118,9),(384,110,6)]),dry=.3,base=0,dur=.2,seed=10)
d.stroke(r([(330,706,4),(350,730,10),(430,742,12),(500,734,8),(520,706,3)]),dry=.5,base=0,dur=.15)
d.save(O+'g4.png')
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
