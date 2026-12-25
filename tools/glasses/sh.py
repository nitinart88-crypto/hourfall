import json,glob,math,sys,cut
from PIL import Image,ImageDraw
G=cut.run();T=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'trk.json'));EY=T['EY'];P=cut.__file__ and '/home/claude/hourfall/public/assets/heroes/'
def put(cv,g,b,x,y,ang,s):
    k=4;m=g.resize((round(g.width*s*k),round(g.height*s*k)),Image.LANCZOS);big=Image.new('RGBA',(200*k,200*k));big.paste(m,(round(100*k-b[2]*s*k),round(100*k-b[3]*s*k)));big=big.rotate(-ang,Image.BICUBIC).resize((200,200),Image.LANCZOS);t=Image.new('RGBA',cv.size);t.paste(big,(round(x-100),round(y-100)));cv.alpha_composite(t)
def frame(h,i,gi):
    S=SH[h];F=S.crop((i%10*256,i//10*256,i%10*256+256,i//10*256+256)).copy();r=T['R'][h][i]
    if not r:return None
    e=EY[h];d=math.hypot(e[2]-e[0],e[3]-e[1]);put(F,*G[gi],r[0],r[1],r[2],d/100*1.06);return F,r
SH=[Image.open(glob.glob(P+f'body-{h+1:02d}-*-hd.webp')[0]).convert('RGBA') for h in range(15)]
if __name__=='__main__':
    I=[0,15,18,22,24,26,28,30,32,35,38,41,44,47,50,53,56,59,62,66,70,74,75,76]
    for part in range(3):
        Z=Image.new('RGB',(24*84,5*2*84),(120,130,150))
        for j in range(5):
            h=part*5+j
            for a in range(80):pass
            L=[i for i in range(80) if T['R'][h][i] and i not in range(6,14)];L=[0]+L[6:];L=L[::max(1,len(L)//47)][:48]
            for n,i in enumerate(L):
                F,r=frame(h,i,(h+n//24)%6);x,y=r[0],r[1];q=F.crop((int(x)-50,int(y)-55,int(x)+50,int(y)+45)).resize((84,84));X,Y=n%24*84,(j*2+n//24)*84;Z.paste(q,(X,Y),q);ImageDraw.Draw(Z).text((X+2,Y+70),str(i),fill=(255,255,0))
        Z.save(f's{part}.png')
    Z=Image.new('RGB',(6*330,3*330),(120,130,150))
    for n in range(18):
        h=[0,1,2,6,9,11,12,13,14,3,4,5,7,8,10,0,0,0][n];F,r=frame(h,0,n%6);q=F.crop((r[0]-60,r[1]-60,r[0]+50,r[1]+50)).resize((330,330),0);Z.paste(q,(n%6*330,n//6*330),q)
    Z.save('big.png')
