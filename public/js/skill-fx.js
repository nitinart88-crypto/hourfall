// Canvas effects for skills and attacks (cast animations, signature moves).
const body29=["assets/heroes/body-01-kiran.png?v=k2","assets/heroes/body-02-mava.png?v=retro1","assets/heroes/body-03-oren.png?v=retro1","assets/heroes/body-04-lumi.png?v=retro1","assets/heroes/body-05-tev.png?v=retro1","assets/heroes/body-06-veyra.png?v=retro1","assets/heroes/body-07-bron.png?v=retro1","assets/heroes/body-08-nima.png?v=retro1","assets/heroes/body-09-roux.png?v=retro1","assets/heroes/body-10-sile.png?v=retro1","assets/heroes/body-11-ashen.png?v=retro1","assets/heroes/body-12-tala.png?v=retro1","assets/heroes/body-13-pico.png?v=retro1","assets/heroes/body-14-senna.png?v=retro1","assets/heroes/body-15-voss.png?v=retro1"].map(src=>lateImg(src))
const base29='blade bash magic magic bow magic hammer magic twin magic magic bash bow magic magic bow bash magic magic magic fist magic magic magic blade twin hammer magic magic drum'.split(' ')
const labels29={blade:'ฟันดาบ',twin:'ฟันคู่',bash:'กระแทกโล่',hammer:'ทุบหนัก',fist:'หมัด',bow:'ยิงธนู',magic:'เวทมนตร์',drum:'คลื่นกลอง'}
const theme29=[
 'sunder clock pierce','bell stun ward','paper freeze wave','heal mend mend','bolt crush haste','freeze ward ice','crush hammer stone','blizzard dream dream','sunder twin hunt','poison drain spores','sun burn dawn','front bash ward','drill repair repair','venom leaf leaf','seal drain revive',
 'letter sunder wind','front stun mend','freeze blizzard ward','honey nectar ward','weaken veil strings','burn sun dawn','pearl guard mend','mark nova orbit','cleanse revive ward','crush eclipse ward','twin fan wind','anchor guard cleanse','spores poison spores','sand oasis mend','rhythm haste drum'
].map(r=>r.split(' '))
const build29='hit triple wave hasteHit mend ward haste heal slow bash guard root double sunder cleanse sleep burn drain purge heart cleanse'.split(' ')
const support29=new Set('ward front guard bell pearl heal mend dream repair leaf revive dawn honey nectar cleanse heart oasis sand veil haste rhythm stone'.split(' '))
const range29=k=>!['blade','twin','hammer','bash','fist','sunder','double','triple','hunt','eclipse','hasteHit'].includes(k)
function normal29(i){
 let art=rareLike(i)?frame().main29?.(i,H.buildFor(i)):null
 return ({0:'magic',6:'magic',12:'bash',18:'magic',24:'twin',30:'magic'})[art]||base29[i]
}
function style29(i,j){return j<0?normal29(i):theme29[i][j]}
function bodyFrame29(g,i,f,x,y,k){
 g.imageSmoothingEnabled=!i // Kiran ใหม่เป็นภาพวาด ไม่ใช่พิกเซล
 let img=body29[i];if(!img?.naturalWidth)return;const c=img.naturalWidth/10,ax=c/2,ay=c===64?62:88 // Rare retro bodies use 96px cells
 g.drawImage(img,f%10*c,Math.floor(f/10)*c,c,c,Math.round(x-ax*k),Math.round(y-ay*k),c*k,c*k)
}
function art29(g,key,p,x,y,r,c,seed=0){
 if(p<0||p>1)return
 const {sin,cos,PI}=Math,T=2*PI,q=1-(1-p)**3,d='#fffbea',a=sin(p*PI)**.55
 g.save();g.translate(x,y);g.scale(r,r);g.globalAlpha*=a;g.lineJoin=g.lineCap='round'
 const line=(arr,col,w=2,fill=false)=>{g.beginPath();for(let k=0;k<arr.length;k+=2)g.lineTo(arr[k],arr[k+1]);g.lineWidth=w;g.strokeStyle=col;if(fill){g.closePath();g.fillStyle=fill;g.fill()}g.stroke()}
 const ring=(x,y,rx,ry,col,w=2,rot=0,from=0,to=T,fill=false)=>{g.beginPath();g.ellipse(x,y,rx,ry,rot,from,to);g.lineWidth=w;g.strokeStyle=col;if(fill){g.fillStyle=fill;g.fill()}g.stroke()}
 const star=(x,y,l,col,n=4)=>{let v=[];for(let j=0;j<n*2;j++){let f=j*PI/n-PI/2,h=j%2?l*.38:l;v.push(x+h*cos(f),y+h*sin(f))}line(v,d,1,col)}
 const glow=(x,y,size,col)=>{let z=g.createRadialGradient(x,y,0,x,y,size);z.addColorStop(0,col+'aa');z.addColorStop(1,col+'00');g.fillStyle=z;g.fillRect(x-size,y-size,2*size,2*size)}
 const shield=['ward','bell','pearl','guard','front','stone','sunder','crush','drill'].includes(key),heal=['heal','mend','dream','repair','leaf','revive','dawn','honey','nectar','cleanse','heart','sand','oasis'].includes(key),broken=['crush','sunder','drill'].includes(key)
 let col=heal?'#48ff97':shield?broken?'#ff774e':'#56daff':c
 let basic=!!labels29[key]
 if(!basic)ring(0,31,22+q*25,6+q*6,col,2)
 for(let j=0;j<(basic?6:11);j++){
 let f=j*2.4+seed*.9,h=(basic?13:23)+q*(basic?14:31)
 if(j%3===0)star(h*cos(f),h*sin(f),3+seed%3,col)
 else line([h*cos(f),h*sin(f),(h+5)*cos(f),(h+5)*sin(f)],col,2)}
 if(shield){
 g.scale(.65+.36*q,.65+.36*q)
 let path=[0,-38,31,-26,27,6,20,21,0,38,-20,21,-27,6,-31,-26]
 line(path,col,6,col+'44');line(path,d,2)
 if(broken){line([5,-38,-7,-10,4,-5,-8,12,1,36],'#411427',6);line([5,-38,-7,-10,4,-5,-8,12,1,36],d,2);line([17,-10,17,16,9,8,17,16,25,8],col,4)}
 else{star(0,-2,14,d);if(key==='pearl')ring(0,0,18,18,d,3);if(key==='front')for(let l of [-1,1])line([l*38,-20,l*36,10,l*29,22],d,3)
 if(key==='bell')for(let k=0;k<3;k++)ring(0,15,34+q*16,9+k*5,'#ffde76',1.6)
 if(key==='guard'||key==='stone')ring(0,0,39,42,c,3)}
 }else if(heal){
 let z=9-21*p;glow(0,z,34,col)
 for(let j=0;j<5;j++){
 let f=j*T/5+p*2,h=25+7*q,l=h*cos(f),v=29-((p*65+14*j)%67)
 if(['leaf','oasis','dream','nectar','dawn'].includes(key)||j%2){
 g.save();g.translate(l,v);g.rotate(f);line([-3,3,0,-5,9,-8,7,1,1,5],d,1,j%2?'#8afd5e':c);line([-3,4,5,-3],'#157f50',1);g.restore()
 }else{line([l-4,v,l+4,v],d,2);line([l,v-4,l,v+4],d,2)}}
 for(let [color,size] of [['#0d9256',13],[d,10],[col,6]]){line([-13,z,13,z],color,size);line([0,z-13,0,z+13],color,size)}
 if(key==='repair'||key==='honey')ring(0,z,23,23,'#ffce4b',3)
 if(['revive','cleanse','sand'].includes(key))for(let l of [-1,1])for(let j=0;j<4;j++)line([l*14,z+6+j*3,l*(44-j*5),z-19+j*9],d,3)
 }else if(['freeze','ice','blizzard','seal'].includes(key)){
 for(let j=-2;j<=2;j++){let l=j*14,h=29-(75-Math.abs(j)*14)*q;line([l-11,30,l+j*6,h,l+10,30],d,1.6,'#50beffb0');line([l,28,l+j*6,h],'#adfdff',2)}
 for(let j=0;j<6;j++){let f=j*PI/3+p;line([0,-15,19*cos(f),-15+19*sin(f)],d,3)}
 }else if(['stun','clock','bolt','eclipse','sleep','slow'].includes(key)){
 ring(0,-30,31,9,'#ffcd36',2)
 for(let j=0;j<3;j++){let f=p*6+j*T/3;star(31*cos(f),-30+9*sin(f),10,'#ffcb20',5)}
 if(['clock','slow'].includes(key)){ring(0,0,24,24,c,3);line([0,-16,0,0,14*cos(T*p),14*sin(T*p)],d,3)}
 if(['bolt','eclipse'].includes(key))line([14,-50,-10,-16,5,-17,-14,24],d,5)
 }else if(['poison','venom','spores','weaken'].includes(key)){
 for(let j=0;j<8;j++){let l=sin(j*4+p*3)*30,v=29-((p*67+j*16)%67);ring(l,v,3+j%6,3+j%6,'#d4ff87',1,0,0,T,'#90ee3855')}
 let z=6-14*p;ring(0,z,18,15,d,2,0,0,T,'#a8ff52');for(let l of [-1,1])ring(l*7,z,4,5,'#142737',1,0,0,T,'#142737')
 for(let j=-1;j<=1;j++)line([j*6,z+12,j*6,z+18],'#caff77',4)
 }else if(['sun','burn'].includes(key)){
 for(let j=0;j<9;j++){let l=sin(j*2)*27;line([l-6,21,l+9*sin(j+p*9),-14-26*sin(j*3+p*4)**2,l+6,21],'#ff852a',1,j%2?'#ff4519':'#ffdc43')}
 glow(0,0,29,'#ff7700')
 }else if(['haste','rhythm','veil','wind','purge','hasteHit'].includes(key)){
 for(let j=0;j<3;j++){let v=30-35*p-j*16;line([-17,v,0,v-11,17,v],c,7);line([-17,v,0,v-11,17,v],d,2)}
 }else if(['wave','drum','paper','fan','nova','orbit','mark','letter','anchor','strings','root'].includes(key)){
 for(let j=0;j<3;j++)ring(0,0,9+j*9+13*q,9+j*9+13*q,j===1?d:c,2,j*.9)
 for(let j=0;j<6;j++){let f=T*j/6+p*3,l=cos(f)*32,v=sin(f)*32
 if(['letter','paper','fan'].includes(key))line([l-10,v-5,l+8,v,l-4,v+9,l-3,v],c,1,d)
 else if(['strings','anchor','root'].includes(key))line([l,35,-l,-35],c,2)
 else star(l,v,7,c)}
 }else if(key==='drain'){
 for(let j=0;j<5;j++)ring(0,0,5+j*7,5+j*7,j%2?d:'#ff70be',3,0,j+p*6,j+p*6+2.8)
 }else{
 let n=key==='triple'?3:['twin','double','hunt'].includes(key)?2:1
 if(['hammer','fist','bash'].includes(key)){ring(0,15,18+q*20,6+q*12,c,3);star(0,0,26,c,7)}
 else if(key==='magic'||key==='bow'){glow(0,0,22,c);star(0,0,14,c)}
 else for(let j=0;j<n;j++){let v=(j-(n-1)/2)*11;g.save();g.translate(0,v);g.rotate((j%2?-1:1)*(-.68+.17*(seed%3)));line([-40,3,4,-5,42,2,4,2],c,3,c);line([-30,2,4,-3,35,1],d,2);g.restore()}
 }
 if(!basic){
 // Signature accents follow the skill slot, independent of the shared status symbol.
 let phase=seed*2.4+q*1.8
 if(key==='drill')for(let n=0;n<4;n++)ring(-34+n*8,0,4,20-4*n,d,2,-.2)
 if(key==='crush')for(let n=-1;n<=1;n++)line([n*8,31,n*22,38,n*17+4,43,n*41,49],c,2)
 if(key==='seal'||key==='mark')line([0,-46,42,0,0,46,-42,0,0,-46],d,2)
 if(key==='dream'||key==='sun')ring(0,-12,29,29,'#fff4a8',5,0,phase,phase+(key==='sun'?T:3.8))
 if(key==='blizzard')for(let j=0;j<10;j++)star(j*10-47,(j*17+p*96)%90-52,4,d)
 if(key==='venom'||key==='spores')for(let n=0;n<7;n++)ring(39*cos(phase+n*.9),39*sin(phase+n*.9),8,3,c,2,phase+n*.9)
 if(key==='mend')for(let n=-1;n<=1;n+=2)line([-32,n*12,-15,n*6,0,n*13,15,n*6,32,n*12],'#ffe584',2)
 if(key==='poison'||key==='drain')for(let n of [-1,1]){ring(n*26,-9,17,9,'#ffbaff',2,-n*.7,0,T,'#923ed077');ring(n*23,9,12,6,d,1,n*.7)}
 for(let n=0;n<3+seed%4;n++){let t=phase+n*T/(3+seed%4);star(cos(t)*44,sin(t)*44,4,c)}
 }
 g.restore()
}
function cast29(g,key,i,p,sx,sy,tx,ty,size=1,seed=0,foe=false){
 let c=ecol[foe?beasts[i]:affinity[i]],dx=tx-sx,dy=ty-sy,dist=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)
 let q=Math.min(1,Math.max(0,(p-.18)/.47)),a=Math.min(1,p*7,(1-p)*9)
 g.save();g.translate(sx,sy);g.rotate(ang);g.scale(size,size);dist/=size
 g.globalAlpha*=Math.max(0,a);g.lineJoin=g.lineCap='round'
 function l(x,y,X,Y,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function arc(x,y,r,from,to,col,w){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,from,to);g.stroke()}
 let w='#fffdeb',z=18+(dist-18)*q
 if(key==='bow'){
 arc(0,0,32,-1.05,1.05,c,4)
 let pull=q>0?20:18-31*p/.18
 l(16,-27,pull,0,w,1.5);l(16,27,pull,0,w,1.5)
 if(q<1){let h=q?z+14:pull+33;l(h-33,0,h,0,c,4);l(h-31,0,h,0,w,1.5);for(let k of [-1,1]){l(h,0,h-9,k*5,c,3);l(h-26,0,h-33,k*4,c,3)}}
 }else if(range29(key)&&dist>20){
 if(q<1){
 let r=key==='magic'?7:10
 for(let j=0;j<5;j++){let x=z-j*4;g.fillStyle=j?c+'88':c;g.beginPath();g.arc(x,Math.sin(j*.5)*2,r-j*1.4,0,7);g.fill()}
 arc(z,0,r*.6,0,7,w,3)
 if(key!=='magic')for(let j=0;j<3;j++){let f=p*12+j*2.094;l(z-4,13*Math.sin(f),z-12,11*Math.sin(f-.6),c,2)}
 }
 }else if(!support29.has(key)&&dist>5){
 let heavy=['hammer','bash','fist'].includes(key),angle=-1.55+q*2.44
 for(let j=0;j<(key==='twin'?2:1);j++){
 g.save();if(j)g.scale(1,-1)
 if(q>.05){arc(0,0,heavy?32:43,angle-q*2,angle,c,6);arc(0,0,heavy?32:43,angle-q*2,angle,w,2)}
 g.rotate(angle);l(8,0,39,0,c,5);l(12,0,40,0,w,2)
 if(heavy){g.fillStyle=c;g.fillRect(29,-11,12,22);g.strokeStyle=w;g.lineWidth=1.5;g.strokeRect(29,-11,12,22)}g.restore()
 }
 }
 if(key==='drain'&&p>.59){for(let j=0;j<4;j++){let t=Math.min(1,Math.max(0,(p-.59-j*.03)/.32));arc(dist*(1-t),-26*Math.sin(t*Math.PI),5-j*.8,0,7,j?'#fd90be':'#adffcb',3)}}
 g.restore()
 if(support29.has(key)||p>=.54)art29(g,key,support29.has(key)?p:(p-.54)/.46,tx,ty,size,c,seed)
}
const patterns30=[
 'mail courier tailwind','engine chime ticket','ink scroll frost','honey garden hive','puppet curtain clap',
 'punch solar sunrise','pearl tide shell','mark nova orbit','harp phoenix echo','eclipse oath shards',
 'fans moon step','anchor pressure air','spores vial seed','glass oasis grain','beat tempo chorus'
].map(s=>s.split(' '))
function friendly30(i,j){return ['000','101','001','111','010','001','111','000','111','001','001','011','000','111','100'][i-15][j]==='1'}
function signature30(g,i,j,p,x,y,X,Y){
 const k=patterns30[i-15][j],ss=i>=20&&i<=24,[c,d]=magic28[gn(i)],w='#fffce8',T=2*Math.PI,{sin,cos}=Math
 const unit=t=>Math.min(1,Math.max(t,0)),ramp=(a,b)=>unit((p-a)/(b-a)),peak=[.47,.59,.48][j],q=ramp(.12,peak),h=ramp(peak-.08,.85),t=T*p
 const friendly=friendly30(i,j),A=x-X,B=y-Y
 g.save();g.translate(X,Y);g.globalAlpha=Math.min(1,p*7,(1-p)*6);g.lineCap=g.lineJoin='round'
 function line(v,col=d,b=3,fill){g.beginPath();for(let n=0;n<v.length;n+=2)g.lineTo(v[n],v[n+1]);g.strokeStyle=col;g.lineWidth=b;if(fill){g.closePath();g.fillStyle=fill;g.fill()}g.stroke()}
 function ring(a,b,r,l=r,col=d,z=3,rot=0,start=0,end=T,fill){g.beginPath();g.ellipse(a,b,r,l,rot,start,end);g.strokeStyle=col;g.lineWidth=z;if(fill){g.fillStyle=fill;g.fill()}g.stroke()}
 function halo(a,b,r,col=c){let m=g.createRadialGradient(a,b,0,a,b,r);m.addColorStop(0,col+'cc');m.addColorStop(1,col+'00');g.fillStyle=m;g.fillRect(a-r,b-r,r*2,r*2)}
 function star(a,b,r,col=w,n=4,rot=0,inner=.28){let v=[];for(let m=0;m<2*n;m++){let f=rot+m*Math.PI/n,l=r*(m%2?inner:1);v.push(a+l*cos(f),b+l*sin(f))}line(v,w,1,col)}
 function each(n,fn){for(let m=0;m<n;m++)fn(m,m*T/n)}
 function note(a,b){ring(a,b,8,5,w,2,-.4,0,T,d);line([a+7,b,a+7,b-29,a+19,b-21],d,4)}
 function plus(a,b){for(let col of ['#0ba978',w]){line([a-11,b,a+11,b],col,col===w?5:10);line([a,b-11,a,b+11],col,col===w?5:10)}}
 function ward(a,b,r){line([a,b-r,a+r*.83,b-r*.67,a+r*.69,b+r*.4,a,b+r,a-r*.69,b+r*.4,a-r*.83,b-r*.67],d,3,c+'55')}
 function ray(a,b,l,m,width=5){line([a,b,l,m],c,width*2);line([a,b,l,m],w,width*.54)}
 const ax=A*(1-q),ay=B*(1-q)-62*sin(q*Math.PI)
 halo(A,B+48,85,c);ring(A,65,54+35*q,12+7*q,c,3)
 if(ss){ring(A,65,65+36*q,16+8*q,d,1.5);each(12,(m,f)=>star(A+(65+36*q)*cos(f+t),65+(16+8*q)*sin(f+t),4,d))}
 if(!friendly&&q<1){
 let v=Math.max(0,q-.18)
 ray(A*(1-v),B*(1-v)-62*sin(v*Math.PI),ax,ay,4);halo(ax,ay,31);star(ax,ay,13,d,4,t)
 }
 if(q>.7){g.save();g.globalAlpha*=unit((q-.7)/.3);halo(0,0,ss?126:86)
 let R=56+43*h
 switch(k){
 case 'punch':each(6,(m,f)=>{let a=f+.3*t;ray(-32,0,cos(a)*R,sin(a)*R,5)});star(0,0,50,d,9,t);break
 case 'solar':{let b=-144+111*h;halo(0,b,154);ring(0,b,57,57,w,4,0,0,T,c);each(16,(m,f)=>{let a=f+t;line([55*cos(a),b+55*sin(a),94*cos(a+.3),b+94*sin(a+.3),56*cos(a+.22),b+56*sin(a+.22)],d,2,d)});ring(0,56,140*h,25*h,d,5);break}
 case 'sunrise':each(11,(m,f)=>line([0,45,124*cos(f/2),45-124*sin(f/2)],d,3));ring(0,45,42,42,w,4,0,Math.PI,T,c);plus(0,-42*h);break
 case 'pearl':ward(0,0,93);each(9,(m,f)=>{let a=f+t;ring(72*cos(a),75*sin(a),8,8,d,2,0,0,T,w)});break
 case 'tide':each(5,m=>{let v=[];for(let l=-125;l<=125;l+=4)v.push(l,40-m*19+21*sin(l/34-t*2+m*.45));line(v,m%2?d:c,6)});ward(0,0,42);break
 case 'shell':each(8,m=>{let a=m*.38+.22;line([0,46,86*cos(a),46-86*sin(a)],d,6)});ring(0,-54*h,17,17,d,3,0,0,T,w);plus(0,-54*h);break
 case 'mark':each(3,m=>ring(0,0,84,27,m===1?w:d,3,t*.3+m*1.047));star(0,0,39,c,5,t);break
 case 'nova':each(7,m=>{let a=m*36-118,b=-208+((h*256+m*59)%256);ray(a-40,b-69,a,b,5);star(a,b,17,d)});star(0,0,82*h,w,8,t);break
 case 'orbit':each(2,m=>{let f=t*1.6+m*3.14;ring(0,0,93,61,d,2,.1,f-1.6,f);star(93*cos(f),61*sin(f),26,d,5,t)});break
 case 'harp':each(5,m=>{let v=[];for(let a=-135;a<=135;a+=5)v.push(a,24*sin(a/51+t)+m*9-26);line(v,d,2)});each(6,m=>note(m*44-111,25*sin(t+m)-18));plus(0,-73);break
 case 'phoenix':for(let s of [-1,1])each(8,m=>{let a=s*(151-m*11),b=-58-74*h+m*19;line([0,23,a,b,a*.67,b+38,0,38],d,2,m%2?c+'aa':w+'cb')});ring(0,-99,44,11,d,5);plus(0,-48*h);break
 case 'echo':each(3,m=>{let r=43+((m*26+84*h)%78);ring(0,0,r,r,d,2);note(r*cos(t+m*2),r*sin(t+m*2))});ward(0,0,51);break
 case 'eclipse':ring(0,-54,61,61,d,6,0,0,T,c);ring(40*(1-h),-57,54,54,w,1,0,0,T,'#130e29');each(5,m=>line([m*32-66,13,m*32-77,37,m*32-66,65],d,3));break
 case 'oath':ward(0,0,69);ray(-90,80,85,-92,10);ray(-73,-87,79,66,4);each(3,(m,f)=>star(52*cos(t+f),-71+12*sin(t+f),15,'#ffdc74',5));break
 case 'shards':each(9,(m,f)=>ring(0,0,R,R,m%2?d:w,6,0,f+t,f+t+.43));ward(0,0,49);break
 case 'mail':line([-43,-29,43,-29,43,29,-43,29],d,4,c);line([-43,-29,0,6,43,-29],w);star(0,7,10);break
 case 'courier':each(4,m=>ray(-117,m*20-27,44-m*12,m*20-49));line([-8,-63,61,-43,2,29,17,-27],d,3,w);break
 case 'tailwind':each(3,m=>ring(-25,m*21-16,76,19,d,4,-.35,t,t+4));break
 case 'engine':ward(0,0,85);each(2,m=>{let a=m*60-30;ring(a,17,25);star(a,17,25,d,8,t,.7)});break
 case 'chime':line([-38,8,-28,-6,-22,-44,0,-57,22,-44,28,-6,38,8],w,3,c);ring(0,18,8);each(3,(m,f)=>star(51*cos(f+t),-63+13*sin(f+t),12,d,5));break
 case 'ticket':line([-48,-28,48,-28,48,28,-48,28],w,3,c);each(5,m=>line([26,m*10-22,26,m*10-18],d));plus(-9,0);break
 case 'ink':each(6,(m,f)=>{ray(0,0,75*cos(f),75*sin(f));star(48*cos(f),48*sin(f),14,d,4,f)});break
 case 'scroll':line([-56,-81,56,-81,56,49,-56,49],w,3,c+'77');for(let a of [-81,49])line([-68,a,68,a],d,8);each(12,m=>star(m*67%94-47,(m*39+h*110)%110-70,7));break
 case 'frost':ward(0,0,77);star(0,0,47,d,6,t);break
 case 'honey':line([0,-77,27,-8,22,21,0,31,-22,21,-27,-8],w,3,c);plus(0,4);break
 case 'garden':each(8,(m,f)=>ring(51*cos(f),51*sin(f),22,11,w,2,f+t,0,T,d));plus(0,0);break
 case 'hive':each(6,(m,f)=>star(46*cos(f),46*sin(f),26,c,3,0,1));ward(0,0,23);break
 case 'puppet':each(5,m=>line([m*39-80,-119,m*22-44,28*sin(t+m)],d,2));line([-26,15,0,43,26,15],w,6);break
 case 'curtain':for(let a of [-1,1])each(6,m=>line([a*m*15,-100,a*(43*h+m*10),43,a*(65*h+m*10),76],m%2?c:d,6));break
 case 'clap':for(let a of [-1,1])each(3,m=>line([a*(89+m*12-49*h),-37,a*(59+m*12-49*h),0,a*(89+m*12-49*h),37],d,4));star(0,0,36,w,8);break
 case 'fans':for(let a of [-1,1])each(9,m=>{let f=m*.21+t*.33;line([0,12,a*75*cos(f),12-75*sin(f)],m%2?c:d,6)});break
 case 'moon':ring(0,-36,59,59,w,4,0,0,T,d);ray(-94,27,91,-49);break
 case 'step':each(3,m=>ring(m*51-55,41-m*18,18,6,w,4,-.33));break
 case 'anchor':ring(0,-67,12);line([0,-54,0,46,-52,4,0,46,52,4],d,8);line([-33,-29,33,-29],w,6);break
 case 'pressure':each(4,m=>ring(0,0,90-m*10,89-m*10,d,3,t+m,0,4.7));ward(0,0,37);break
 case 'air':each(13,m=>ring(77*sin(m*3),54-(m*31+130*h)%156,5+m%8,m%8+5,w,2));plus(0,0);break
 case 'spores':each(6,(m,f)=>{let a=R*cos(f),b=R*sin(f);ring(a,b,17,16,d,3,0,Math.PI,T,c);line([a,b,a,b+12],w,5)});break
 case 'vial':line([-11,-51,-11,-17,-39,27,38,27,11,-17,11,-51],w,3,d+'99');each(5,m=>ring(16*sin(t+m),-40-m*11,6));break
 case 'seed':each(8,m=>{let a=m*24-116,b=26*sin(t+m*.6);ring(a,b,11,6,d,2,t+m,0,T,c)});break
 case 'glass':line([-39,-60,39,-60,-39,60,39,60,-39,-60],d,4,c+'66');line([0,0,0,45],w,2);plus(0,42);break
 case 'oasis':each(4,m=>ring(0,31+m*9,58+15*m,17,d,3));each(5,m=>plus(83*sin(m*4),-m*16));break
 case 'grain':each(37,(m,f)=>star(67*cos(f+t)*(1-h),60*sin(f+t)*(1-h),4,d));plus(0,0);break
 case 'beat':each(4,m=>note(m*42-67,-42+21*sin(t+m)));star(0,17,33,d,5);break
 case 'tempo':ring(0,0,52);line([0,-39,0,0,40*cos(t),40*sin(t)],w,4);note(42,-42);break
 case 'chorus':each(3,m=>ring(-56+m*53,0,29+h*25,57,d,4));each(27,m=>{let a=6+23*Math.abs(sin(m+t*3));line([m*9-117,-a,m*9-117,a],w,3)});break
 }
 each(ss?24:12,(m,f)=>{let a=f+p*.65,r=R+13*(m%4);star(r*cos(a),r*sin(a),m%3?2:5,m%2?w:d)})
 g.restore()}
 g.restore()
}

function demo29(g,i,mode,p,c,j){
 const item=rareLike(i)&&j>=0?chosen30[j]:null
 if(rareLike(i)&&j>=0&&!item){return demo29(g,i,3,p,c,-1)}
 const key=item?item.key:style29(i,j),friendly=item?item.passive||support29.has(key):isLegend(i)&&j>=0?friendly30(i,j):support29.has(key),ranged=friendly||(!(i===20&&j===0||i===24&&j===1)&&range29(key)),col=ecol[affinity[i]]
 g.clearRect(0,0,600,600)
 let grad=g.createRadialGradient(300,300,0,300,300,317)
 grad.addColorStop(0,'#12102aff');grad.addColorStop(.72,'#0a1026f9');grad.addColorStop(1,'#120e2b00')
 g.fillStyle=grad;g.fillRect(0,0,600,600)
 let dash=ranged?0:Math.min(1,p/.31,(1-p)/.22)
 let x=friendly?300:156+dash*(isLegend(i)?143:181),y=367,tx=friendly?x:446
 g.save();g.imageSmoothingEnabled=false
 for(let xx of friendly?[x]:[x,tx]){
 g.strokeStyle=xx===x?col:'#ff8990';g.lineWidth=3;g.beginPath();g.ellipse(xx,y,74,14,0,0,7);g.stroke()}
 if(!friendly&&H.tiles[2]){let t=H.tiles[2];g.drawImage(t,tx-65,y-130,130,130)}
 let k=rareLike(i)?2.65:2.04
 if(isLegend(i)&&j>=0&&friendly)signature30(g,i,j,p,x,y-68,tx,y-66)
 g.drawImage(c,x-64*k,y-112*k,160*k,160*k)
 if(isLegend(i)&&j>=0){
 if(!friendly)signature30(g,i,j,p,x,y-68,tx,y-66)
 else if(p>.38){g.save();g.globalAlpha=Math.min(1,(p-.38)*6);let sign=({pearl:'◇',tide:'≈',echo:'◇',shards:'◇',engine:'◇',hive:'◇',frost:'◇',pressure:'◇',curtain:'✧',step:'↑',beat:'♪'})[patterns30[i-15][j]]||'✚'
 g.fillStyle=sign==='✚'?'#90ffb0':magic28[gn(i)][1];g.font='bold 35px sans-serif';g.textAlign='center';g.fillText(sign,x+74,y-97-p*48);g.restore()}
 }else cast29(g,key,i,p,x+24,y-68,tx,y-66,1.65,i*3+j)
 g.fillStyle='#ffdf97';g.textAlign='center';g.font='bold 23px system-ui'
 g.fillText(j<0?labels29[key]+' · '+enames[affinity[i]]:rareLike(i)?item.name:legends[i-15][[6,9,12][j]],300,466,380)
 g.restore()
}

