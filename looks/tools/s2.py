from brush import *
O=H+'/ink/'
# title: one hand, letter skeletons in a unit box (x 0..1, y 0 = x-height top, 1 = baseline)
A={'S':[[(.92,-.28,.5),(.62,-.52,.8),(.2,-.34,1.1),(.3,.06,1.15),(.72,.36,1.3),(.66,.86,1.2),(.24,1.0,.9),(-.04,.84,.5)]],
's':[[(.74,.12,.5),(.48,-.02,.8),(.16,.14,1.05),(.28,.42,1.1),(.64,.62,1.2),(.56,.94,1.1),(.2,1.0,.8),(-.04,.86,.4)]],
't':[[(.42,-.46,.5),(.36,.1,1.1),(.33,.66,1.2),(.5,.98,.9),(.78,.84,.35)],[(.02,.10,.6),(.36,.06,.9),(.84,-.02,.4)]],
'e':[[(.08,.58,.45),(.46,.50,.8),(.76,.28,.8),(.58,.02,.75),(.22,.2,1.1),(.08,.58,1.2),(.28,.95,1.1),(.62,.94,.8),(.9,.74,.3)]],
'p':[[(.2,.02,.5),(.24,.5,1.15),(.2,1.1,1.2),(.12,1.66,.6),(.1,1.74,.2)],[(.22,.34,.4),(.52,.02,.9),(.86,.24,1.2),(.78,.72,1.15),(.46,.96,.8),(.24,.82,.35)]],
'b':[[(.26,-.72,.5),(.22,-.1,1.15),(.2,.5,1.1),(.22,.86,.7)],[(.22,.44,.35),(.52,.12,.8),(.84,.38,1.2),(.74,.80,1.15),(.44,1.0,1.0),(.16,.92,.7)]],
'y':[[(.1,.04,.5),(.16,.5,1.1),(.38,.82,.95),(.66,.6,.6),(.8,.1,.35)],[(.84,.0,.7),(.76,.6,1.15),(.62,1.2,1.1),(.3,1.64,.8),(.0,1.52,.3)]]}
WD={'s':.84,'S':.98,'t':.78,'e':.90,'p':1.02,'b':1.0,'y':.98,' ':.55}
def word(ink,txt,x,y,sz,w,slope=.03,dry=.3,seed=0):
    for n,ch in enumerate(txt):
        if ch!=' ':
            j=np.random.default_rng(seed+n); dy=j.normal(0,.03); k=1+j.normal(0,.03)
            for m,s in enumerate(A[ch]): ink.stroke([(x+p[0]*sz*.82*k+.10*sz*(1-p[1]),y+(p[1]*k+dy)*sz-slope*(x),p[2]*w) for p in s],dry=dry+j.random()*.2,load=.9,gap=.03,seed=seed*50+n*7+m+1,dur=.1+.02*len(s))
        x+=WD[ch]*sz*.82
    return x
t=Ink(1150,800); word(t,'Steep',40,150,178,17,seed=3); word(t,'by steep',190,470,160,15,seed=12); t.save(O+'title.png')
t2=Ink(1700,420); None; t2.save(O+'titlew.png')
# broad strokes: the button, list swatches, sliders
def bar(name,w,h,dry,seed,load=.9,hw=.40,bend=.06):
    k=Ink(w,h); y=h/2; k.stroke([(h*.30,y+h*.05,h*.16),(h*.5,y-h*.02,h*hw),(w*.35,y-h*bend,h*hw*.98),(w*.7,y+h*bend*.4,h*hw),(w-h*.75,y-h*.02,h*hw*.9),(w-h*.42,y-h*.06,h*.2)],dry=dry,load=load,dur=.5,seed=seed); k.save(O+name+'.png')
bar('bar',1000,210,.22,61,load=1.8)
for i in range(4): bar(f'sw{i}',900,150,.5+.06*i,70+i,load=.9,hw=.38)
bar('sl',1000,90,.3,81,load=1.5,hw=.36)
# the written line, and the stream it becomes
for i,ch in enumerate('上善若水'): k=Ink(360,360); hanzi(k,ch,180,180,300,dry=.42,seed=5+i); k.save(O+f'h{i}.png')
q=Ink(420,1500); y=60
q.stroke([(90,10,3),(150,16,6),(190,50,7),(206,110,4)],dry=.1,dur=.15)
cs='上善若水'; ys=[240,540,840,1120]; sz=[230,250,240,220]; xs=[214,196,222,204]
for i,ch in enumerate(cs):
    hanzi(q,ch,xs[i],ys[i],sz[i],face='zmx',dry=.22,speed=2.2,seed=20+i)
    if i<3: q.stroke([(xs[i]+4,ys[i]+sz[i]*.44,4),(xs[i]-16,(ys[i]+ys[i+1])/2,6),(xs[i+1]+6,ys[i+1]-sz[i+1]*.46,3)],dry=.2,dur=.06,gap=.02)
for y,r in [(1262,8),(1306,6.5),(1344,7.5),(1390,5),(1440,6)]: q.stroke([(206,y-r*.6,r*.7),(205,y,r),(205,y+r*.7,r*.6)],dry=.0,dur=.03,gap=.03)
q.save(O+'stream.png')
# red seals: carved, pressed unevenly. 1-3 count the steeps, 茶 is the maker's
def seal(name,ch,size=220,seed=1):
    f=font('msz',int(size*.74)); im=Image.new('L',(size,size)); d=ImageDraw.Draw(im); d.rounded_rectangle((8,8,size-9,size-9),14,fill=255); d.text((size/2,size/2),ch,0,font=f,anchor='mm')
    a=np.asarray(im,'f4')/255; n1=noise((size,size),9,seed); n2=noise((size,size),1.3,seed+1); wob=gaussian_filter(a,1.6)+(n2-.5)*.5; a=np.clip((wob-.5)/.10,0,1)*np.clip(.72+.5*n1-(n2>.74)*.7,0,1)
    Image.fromarray(np.dstack([a*255,np.zeros_like(a),np.zeros_like(a)]).astype('u1')).save(O+name+'.png')
for n,ch in [('s1','一'),('s2','二'),('s3','三'),('sm','茶')]: seal(n,ch,seed=ord(ch)%97)
def sheet(names,w,out):
    ims=[Image.eval(Image.open(O+n+'.png').getchannel(0),lambda v:255-v) for n in names]; ims=[i.resize((w,int(i.height*w/i.width))) for i in ims]; S=Image.new('L',(w*4,sum(max(i.height for i in ims[r:r+4]) for r in range(0,len(ims),4))),255); y=0
    for r in range(0,len(ims),4):
        for k,i in enumerate(ims[r:r+4]): S.paste(i,(k*w,y))
        y+=max(i.height for i in ims[r:r+4])
    S.save(out)
sheet(['title','titlew','bar','sl','sw0','sw1','sw2','sw3','h0','h1','h2','h3','s1','s2','sm','stream'],420,'see2.png')
