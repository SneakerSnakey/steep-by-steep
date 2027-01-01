from brush import *
O=H+'/ink/'
# xuan paper: cloudy pulp and long mulberry fibres, seamless
n=1024; r=np.random.default_rng(4)
base=(norm(noise((n,n),60,9))-.5)*.022+(norm(noise((n,n),14,10))-.5)*.018+(norm(noise((n,n),(.7,.7),12))-.5)*.030+(norm(noise((n,n),(1.2,7),13))-.5)*.014
f=np.zeros((n,n),'f4')
for k in range(1500):
    L=r.integers(18,130); a=r.normal(0,.9); x,y=r.random(2)*n; c=r.normal(0,.016); v=r.choice([1,1,-1.2])*r.uniform(.2,1)
    for i in range(L):
        X,Y=int(x)%n,int(y)%n; f[Y,X]+=v*np.sin(np.pi*i/L); a+=c; x+=np.cos(a); y+=np.sin(a)
f=gaussian_filter(f,.75,mode='wrap')
g=1+base+f*.045
rgb=np.dstack([g*241,g*236,g*226]); Image.fromarray(rgb.clip(0,255).astype('u1')).save(O+'paper.png')
# a few twisted dry leaves, one brush touch each
for k,P in enumerate([[(20,70,2),(50,40,7),(90,52,9),(130,30,7),(170,44,2)],[(18,40,2),(60,58,8),(104,38,9),(150,60,6),(176,48,2)],[(22,60,3),(70,34,10),(120,58,9),(168,36,3)]]):
    q=Ink(190,100); q.stroke(P,dry=.3,dur=.1,seed=200+k); q.save(O+f'lf{k}.png')

# the same leaves once water has opened them: one pressed touch, a pointed tip, a vein left dry
for k,(P,V) in enumerate([([(20,104,3),(70,84,20),(140,62,31),(210,48,19),(268,26,2)],0),([(18,40,3),(74,60,22),(146,76,29),(214,70,17),(272,44,2)],0),([(24,90,3),(80,62,18),(136,58,26),(196,74,20),(262,100,2)],0)]):
    q=Ink(290,130); q.stroke(P,dry=.34,base=.3,side=[.5,-.5,.5][k],dur=.2,seed=231+k); q.save(O+f'lw{k}.png')
