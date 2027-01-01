"""python pack.py <out.js> name=path[:maxsize][:lossy] ..."""
import sys,base64,io
from PIL import Image
out=[]
for a in sys.argv[2:]:
    k,v=a.split('='); p=v.split(':'); im=Image.open(p[0]); m=int(p[1]) if len(p)>1 and p[1] else 0
    if m and max(im.size)>m: s=m/max(im.size); im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    b=io.BytesIO(); q=len(p)>2
    im.save(b,'WEBP',lossless=not q,quality=int(p[2]) if q else 80,method=4,exact=True); out.append(f"{k!r}:'data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()}'")
s='window.ART={'+',\n'.join(out)+'};\n'; open(sys.argv[1],'w').write(s); print(sys.argv[1],len(s)//1024,'KB')
