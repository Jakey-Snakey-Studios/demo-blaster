import json,sys
from PIL import Image,ImageDraw
F=json.load(open(sys.argv[1])); x0,x1=(float(sys.argv[3]),float(sys.argv[4])) if len(sys.argv)>4 else (-46,46); n=int(sys.argv[5]) if len(sys.argv)>5 else 3; S=1560/n/(x1-x0); H=int(41*S)
COL=[(230,90,70),(80,160,240),(110,200,110),(240,200,70),(190,120,230),(90,210,210),(240,140,190),(170,170,170)]
rows=(len(F)+n-1)//n; im=Image.new('RGB',(1560,rows*H),(24,26,30)); d=ImageDraw.Draw(im)
for k,f in enumerate(F):
    ox=(k%n)*(1560//n); oy=(k//n)*H; P=lambda x,y:(ox+(x-x0)*S,oy+H-6-y*S)
    for x,w,h,i in f['st']: d.rectangle([P(x,h),P(x+w,0)],outline=COL[i%8],fill=tuple(c//4 for c in COL[i%8]))
    for i,p,st in f['r']: d.polygon([P(*q) for q in p],outline=(20,20,20),fill=tuple(int(c*(.6 if st else .9)) for c in COL[i%8]))
    d.line([P(x0,0),P(x1,0)],fill=(120,120,120)); d.text((ox+6,oy+4),f"{f['t']:.1f}s",fill=(255,255,255))
im.save(sys.argv[2])
