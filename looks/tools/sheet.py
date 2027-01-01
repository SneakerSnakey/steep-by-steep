import sys,glob; from PIL import Image
d=sys.argv[1]
for w in sys.argv[2].split(','):
    f=sorted(glob.glob(f'{d}/{w}-[0-9]*.png')); im=[Image.open(x).convert('RGB') for x in f]; c=len(im) if int(w)<700 else 2; W,H=im[0].size; r=-(-len(im)//c); S=Image.new('RGB',(c*(W+12)-12,r*(H+12)-12),(128,128,128))
    for i,x in enumerate(im): S.paste(x,(i%c*(W+12),i//c*(H+12)))
    S.save(f'{d}/sheet-{w}.png')
