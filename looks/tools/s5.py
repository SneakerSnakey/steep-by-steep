from brush import *
O=H+'/ink/'; T='/root/.claude/projects/-home-user/68ce1fed-2997-5417-a119-a072628bd4a1/tool-results/'
# leaves: lift the photo off its white ground
for n,f in [('dry','mcp-Canva-blob-1798805099228-rd849a.png'),('half','mcp-Canva-blob-1798805100685-zdej4p.png'),('open','mcp-Canva-blob-1798805098719-7z7hqo.png')]:
    im=Image.open(T+f).convert('RGB').resize((400,400),Image.LANCZOS); a=np.asarray(im,'f4')/255; m=a.min(2); al=np.clip((.93-m)/.22,0,1)
    from scipy.ndimage import binary_fill_holes
    fill=gaussian_filter(binary_fill_holes(al>.5).astype('f4'),1.0); al=np.maximum(al,fill)*np.clip(gaussian_filter((al>.3).astype('f4'),1.2)*1.6-.2,0,1); col=np.clip((a-(1-al[...,None]))/np.maximum(al[...,None],.15),0,1)
    Image.fromarray((np.dstack([col,al])*255).round().astype('u1')).save(O+f'leaf_{n}.png')
# indigo cloth: plain weave, uneven yarn, dye thinner on the crowns
n=768; p=4; r=np.random.default_rng(3); y,x=np.mgrid[0:n,0:n]; k=n//p
wx=gaussian_filter(r.standard_normal((n,k)),(40,0),mode='wrap')*6; wy=gaussian_filter(r.standard_normal((k,n)),(0,40),mode='wrap')*6
tx=r.normal(0,.5,k); ty=r.normal(0,.5,k); cx,cy=x//p,y//p; fx,fy=(x%p+.5)/p-.5,(y%p+.5)/p-.5; up=(cx+cy)%2
warp=(1-3.2*fx**2)*(1-1.2*fy**2)*(1+.13*tx[cx]+.12*wx[y,cx]); weft=(1-3.2*fy**2)*(1-1.2*fx**2)*(1+.13*ty[cy]+.12*wy[cy,x]); h=np.where(up==1,warp,weft*.94)
h=gaussian_filter(h,.6,mode='wrap'); blot=(norm(noise((n,n),70,5))-.5)*.16+(norm(noise((n,n),(.8,.8),6))-.5)*.10
v=np.clip((h-.45)*.85+blot+.34,0,1.2)[...,None]; c=np.array([19,30,62])*(1-v)+np.array([58,80,132])*v
Image.fromarray(c.clip(0,255).astype('u1')).save(O+'cloth.png')
S=Image.new('RGB',(1968,768),(240,240,238)); 
for i,q in enumerate(('dry','half','open')): im=Image.open(O+f'leaf_{q}.png'); S.paste(im,(i*400,0),im)
S.paste(Image.open(O+'cloth.png'),(1200,0)); S.save('see5.png')
