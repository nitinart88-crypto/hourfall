exec(open('/home/claude/out/stage/ashen.py').read().split("C={}\n")[0])
from PIL import Image as _I
C={}
I,k=frames('13a3113f',H=402);T=tween(I);C['Idle']=save(T,'oren-idle')
im=Image.open('/home/claude/out/oren-still.png');c=clean(np.asarray(im.convert('RGBA')).copy());im=Image.fromarray(c);im=im.crop(im.getbbox());x0,x1,b=feet(np.asarray(im));print('ภาพนิ่ง',im.size,'จุดเท้า',(x0+x1)/2/im.width);im.resize((round(im.width*620/im.height),620),Image.LANCZOS).save(A+'heroes/oren-chibi.webp',quality=90)
def tip(c): # กลางฝ่ามือหน้า จุดที่กระเรียนลอย
    al=np.asarray(c)[:,:,3]>150;X=np.where(al.any(0))[0].max();y=np.where(al[:,X-42:X-6].any(1))[0].min();return [int(X-28-CX),int(GY-y)]
def sm(v):v=np.array(v,float);return [[round(float(q),1) for q in (np.roll(v,1,0)+2*v+np.roll(v,-1,0))[i]/4] for i in range(len(v))]
W,k=frames('3f82ad84');hw=lambda c:(lambda al,t:np.ptp(np.where(al[t:t+90].any(0))[0]))(c[:,:,3]>120,int(np.where((c[:,:,3]>120).any(1))[0].min()));head=lambda c:(lambda al,t:np.where(al[t:t+90].any(0))[0].max())(c[:,:,3]>120,int(np.where((c[:,:,3]>120).any(1))[0].min()))
print('ความกว้างหัว ยืน',[hw(c) for c in I],'เดิน',[hw(c) for c in W]);m=[head(c) for c in W];r0=head(I[0]);W=[np.roll(c,round(r0-v),1) for c,v in zip(W,m)];C['Walk']=save(W,'oren-walk',W=2600,q=90);C['orbW']=[tip(c) for c in W];C['orbI']=sm([tip(x) for x in T]);print(C['orbW'],C['orbI'][::4]);At,_=frames('43e68e63',H=402);C['Attack']=save(At,'oren-attack',W=2600,q=90)
S1,_=frames('0a4c506c',H=402);C['Skill1']=save(S1,'oren-skill1',W=2600,q=90)
S2,_=frames('46bdfix0',H=402);C['Skill2']=save(S2,'oren-skill2',W=2600,q=90)
from fringe import fix;U1,_=frames(fix('5c063017','5cfix000',40,200,1),H=402);U2,_=frames(fix('3be4706e','3bfix000',40,200,1),H=402,ref=7,ax={0:255,1:694,2:1116,3:1538,4:250,5:662});C['Ultimate']=save(U1+U2,'oren-ult',W=3000,q=90)
print('หัวโจมตี',[hw(c) for c in At]);json.dump(C,open('/tmp/mm/oren.json','w'))
al=np.array([np.asarray(x)[...,3]>128 for x in T]);print('เท้าขยับ %',round((al[:,465:510]^al[0,465:510]).mean()*100,2))
def sheetck(L,out,r=1):
    O=Image.new('RGBA',(2480,1040),(62,56,118,255));d_=__import__('PIL.ImageDraw',fromlist=['x']).Draw(O)
    for n,i in enumerate(L):
        f=style(Image.fromarray(i));X,Y=n%4*620,n//4*520;O.alpha_composite(f.crop((100,20,720,540)),(X,Y))
        for x in range(-300,400,100):d_.line([(X+330+x,Y+490),(X+330+x,Y+505)],fill='red',width=2)
        for y in range(0,401,100):d_.line([(X,Y+490-y),(X+14,Y+490-y)],fill='yellow',width=2)
    O.convert('RGB').save(out)
sheetck(U1,'/tmp/mm/oi.jpg');sheetck(U2,'/tmp/mm/oi2.jpg')
