exec(open('/home/claude/out/stage/ashen.py').read().split("C={}\n")[0])
C={}
I,k=frames('30c800fa');T=tween(I);C['Idle']=save(T,'sile-idle')
im=Image.open('/home/claude/out/sile-still.png');c=clean(np.asarray(im.convert('RGBA')).copy());im=Image.fromarray(c);im=im.crop(im.getbbox());x0,x1,b=feet(np.asarray(im));print('ภาพนิ่ง',im.size,'จุดเท้า',(x0+x1)/2/im.width);im.resize((round(im.width*620/im.height),620),Image.LANCZOS).save(A+'heroes/sile-chibi.webp',quality=90)
def tip(c): # ปลายนิ้วหน้า จุดที่ผีเสื้อเกาะ
    al=np.asarray(c)[:,:,3]>150;X=np.where(al.any(0))[0].max();y=np.where(al[:,X-26:X-6].any(1))[0].min();return [int(X-20-CX),int(GY-y)]
W,k=frames('e0288775');head=lambda c:(lambda al,t:np.where(al[t:t+90].any(0))[0].max())(c[:,:,3]>120,int(np.where((c[:,:,3]>120).any(1))[0].min()))
m=[head(c) for c in W];r0=head(I[0]);print('หัว',m,r0);W=[np.roll(c,round(r0-v),1) for c,v in zip(W,m)];C['Walk']=save(W,'sile-walk',W=2600,q=90);C['orbW']=[tip(c) for c in W];print('นิ้ว',C['orbW'])
def sm(v):v=np.array(v,float);return [[round(float(q),1) for q in (np.roll(v,1,0)+2*v+np.roll(v,-1,0))[i]/4] for i in range(len(v))]
At,_=frames('50b16618');C['Attack']=save(At,'sile-attack',W=2600,q=90);print('นิ้วโจมตี',[tip(c) for c in At])
S1,_=frames('b63220a4');C['Skill1']=save(S1,'sile-skill1',W=2600,q=90)
S2,_=frames('a61f927e');C['Skill2']=save(S2,'sile-skill2',W=2600,q=90)
from fringe import fix;U1,_=frames(fix('91441896','91fix000',40,200,1));U2,_=frames(fix('33d0bbde','33fix000'),ref=7,ax={0:240,1:692,2:1120,3:1520,4:250,5:656});C['Ultimate']=save(U1+U2,'sile-ult',W=3000,q=90)
C['orbI']=sm([tip(x) for x in T]);print(C['orbI'][::4]);json.dump(C,open('/tmp/mm/sile.json','w'))
al=np.array([np.asarray(x)[...,3]>128 for x in T]);d=[(al[i]^al[(i+1)%len(al)]).sum()/al[0].sum() for i in range(len(al))];print('ต่างกันต่อเฟรม %',[round(v*100,1) for v in d]);print('เท้าขยับ %',round((al[:,455:510]^al[0,455:510]).mean()*100,2))
def sheetck(L,out,r=1):
    O=Image.new('RGBA',(2480,1040),(62,56,118,255));d_=__import__('PIL.ImageDraw',fromlist=['x']).Draw(O)
    for n,i in enumerate(L):
        f=style(Image.fromarray(i));X,Y=n%4*620,n//4*520;O.alpha_composite(f.crop((100,20,720,540)),(X,Y))
        for x in range(-300,400,100):d_.line([(X+330+x,Y+490),(X+330+x,Y+505)],fill='red',width=2)
        for y in range(0,401,100):d_.line([(X,Y+490-y),(X+14,Y+490-y)],fill='yellow',width=2)
    O.convert('RGB').save(out)
sheetck(U1,'/tmp/mm/si.jpg');sheetck(U2,'/tmp/mm/si2.jpg')
O=Image.new('RGB',(1800,1200))
for n,(f,b) in enumerate((('si',(230,80,430,280)),('si',(1300,590,1500,790)),('si2',(230,80,430,280)),('si2',(2010,130,2210,330)),('si2',(1450,600,1650,800)),('si2',(100,620,300,820)))):O.paste(Image.open(f'/tmp/mm/{f}.jpg').crop(b).resize((600,600)),(n%3*600,n//3*600))
O.save('/tmp/mm/z.png')
