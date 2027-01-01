import os,sys; import numpy as np; from PIL import Image
W=480; SAL=sys.argv[1]; IDS=[i for i in open('ids.txt').read().split()]; CIC={'plancha','cinta','bicicleta','eliptica','escaladora'}
yy,xx=np.mgrid[0:W,0:W]; fade=np.clip(np.minimum.reduce([xx,yy,W-1-xx,W-1-yy])/70.,0,1)**1.5
def limpia(f):
    a=np.array(Image.open(f).convert('RGBA')).astype(float); al=a[...,3]/255; s=(a[...,:3].max(2)<12)&(al<.75); al[s]=(np.clip(al-.03,0,1)*.75*fade)[s]; a[...,3]=al*255
    x=Image.fromarray(a.round().astype('uint8')); b=Image.new('RGB',(W,W),(255,255,255)); b.paste(x,(0,0),x); return b
n=0
for i in IDS:
    fs=[f'o/{i}_{k:02d}.png' for k in range(12)]
    if not all(os.path.exists(f) for f in fs): continue
    d=f'{SAL}/{i}.webp'
    if os.path.exists(d) and os.path.getmtime(d)>max(map(os.path.getmtime,fs)): continue
    q=[limpia(f) for f in fs]
    if i in CIC: du=[{'cinta':60,'plancha':170}.get(i,85)]*12
    else: q=q+q[-2:0:-1]; du=[400]+[75]*10+[250]+[75]*10
    q[0].save(d+'.tmp',format='WEBP',save_all=True,append_images=q[1:],duration=du,loop=0,quality=62,method=6); os.replace(d+'.tmp',d)
    q[0 if i in CIC or i=='press-banca' else 11].resize((200,200),Image.LANCZOS).save(f'{SAL}/{i}-mini.webp',quality=72,method=6); n+=1
print(n,'exportados')
