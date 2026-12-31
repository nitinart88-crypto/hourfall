# เอฟเฟกต์ Oren: กระเรียนกระดาษ ยันต์ดาวเข็มทิศ
import re
src=open('/home/claude/out/stage/kiranfx.py').read();src=src[:src.index('# แผ่นตรวจ')];src=re.sub(r"^(sheet\(|ck=|a,b=hand|json\.dump).*$",'',src,flags=re.M);exec(src)
VI=[(0,(2,12,52)),(.2,(8,48,138)),(.42,(24,136,240)),(.62,(98,204,255)),(.8,(198,240,255)),(.93,(243,252,255)),(1,(255,255,255))]
PK=[(0,(54,24,0)),(.2,(138,76,6)),(.42,(238,162,30)),(.62,(255,212,96)),(.8,(255,238,178)),(.93,(255,251,236)),(1,(255,255,255))]
def sheet(name,fr,cols):
    w,h=fr[0].size;S=Image.new('RGBA',(w*cols,h*((len(fr)+cols-1)//cols)))
    for i,f in enumerate(fr):S.paste(f,(i%cols*w,i//cols*h))
    S.save(O+f'oren-{name}.webp',quality=84,method=6);print(name,S.size,os.path.getsize(O+f'oren-{name}.webp')//1024,'KB')
sheet('slash-c',slash(VI,.13),3);sheet('slash-s',slash(PK,.57),3);sheet('hit-c',hit(VI,3),6);sheet('hit-s',hit(PK,11),6);sheet('beam-c',pillar(VI),6);sheet('beam-s',pillar(PK),6)
CU,SI=VI,PK;sheet('aura',aura(),4);sheet('lance',lance(),2);sheet('erupt',erupt(),3);SI=VI;sheet('wave',wave(),6)
v=open('/home/claude/out/stage/vossfx.py').read();sl=v[v.index('MG=('):v.index('s=seal()')];i=sl.index('    for k in range(6):');j=sl.index('    for k in range(8):')
sl=sl[:i]+'''    for k in range(6): # กระเรียน 6 ตัวในวง
        a=k*np.pi/3;f=lambda u,v:(c+(np.sin(a)*(.52+v)+np.cos(a)*u)*c,c-(np.cos(a)*(.52+v)-np.sin(a)*u)*c)
        for s_ in(-1,1):d.polygon([f(0,.05),f(s_*.17,.075),f(s_*.06,-.03),f(0,-.06)],fill=13);d.line([f(0,.02),f(s_*.14,.066)],fill=5,width=4*SS)
        d.polygon([f(-.022,.04),f(0,.165),f(.022,.04)],fill=17);d.polygon([f(-.03,-.03),f(0,-.15),f(.03,-.03)],fill=15)
        b=a+np.pi/6;d.polygon([P(b,.69),P(b-.055,.55),P(b,.34),P(b+.055,.55)],fill=10);d.line([P(b-.13,.52),P(b+.13,.52)],fill=10,width=5*SS)
'''+sl[j:]
sl=sl.replace('78+80*n,6+12*n,20+24*n','14+20*n,34+34*n,92+60*n');exec(sl);seal().save(O+'oren-clock.webp',quality=90,method=6)
def ofuda(W=130,H=230): # ยันต์กระดาษลายดาวเข็มทิศ
    k=SS*2;w,h=W*k,H*k;im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im);R=lambda m,f,r=8:d.rounded_rectangle((m*k,m*k,w-m*k,h-m*k),r*k,fill=f)
    R(3,(16,22,66,255));R(7,(250,242,220,255),5);R(12,(214,150,36,255),3);R(15,(252,246,230,255),3)
    cx,cy=w/2,h*.40;st=lambda x,y,r,q,n,c,o=0:d.polygon([(x+np.sin(o+i*np.pi/n)*(r if i%2==0 else q)*k,y-np.cos(o+i*np.pi/n)*(r if i%2==0 else q)*k) for i in range(2*n)],fill=c)
    for r,c,wd in((40,(26,40,110,255),3),(33,(214,150,36,255),2)):d.ellipse((cx-r*k,cy-r*k,cx+r*k,cy+r*k),outline=c,width=int(wd*k))
    st(cx,cy,26,8,4,(214,150,36,255),np.pi/4);st(cx,cy,38,9,4,(26,40,110,255));st(cx,cy,14,5,4,(110,214,255,255))
    for y,l in((150,34),(162,26),(174,34)):d.line((cx-l*k,y*k,cx+l*k,y*k),fill=(26,40,110,255),width=int(3.4*k))
    st(cx,197*k,12,4,4,(214,150,36,255));a=np.asarray(im).astype(np.float32).copy();yy,xx=np.mgrid[0:h,0:w]/k;a[...,:3]*=(.90+.12*samp(noise(256,256,10,10),yy/160,xx/160))[...,None]*(1-.10*ss(60,130,xx+yy*.2))[...,None];return Image.fromarray(a.clip(0,255).astype(np.uint8)).resize((W,H),Image.LANCZOS)
ofuda().save(O+'oren-card.webp',quality=92,method=6)
im=Image.open('/home/claude/out/stage/pets/oren.png');print(im.size);im.save(O+'oren-fly.webp',quality=92,method=6)
T=Image.new('RGB',(2200,1250),(110,118,140));X=Y=rh=0
for f in('card','clock','aura','lance','erupt','slash-c','hit-c','hit-s','wave'):
    i=Image.open(O+f'oren-{f}.webp').convert('RGBA');k=min(700/i.width,600/i.height);i=i.resize((int(i.width*k),int(i.height*k)))
    if X+i.width>2200:X=0;Y+=rh+8;rh=0
    T.paste(i,(X,Y),i);X+=i.width+10;rh=max(rh,i.height)
T.save('/tmp/mm/fx9.png')
