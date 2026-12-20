// Monster sprite renderer and skill effects from the Hourfall-Monsters pack (unchanged). Sheets: 128px cells, 8 columns, feet at (64,112), facing left.
// HOURFALL | zero-based IDs, horizontal anchors at feet, normalized time.
const MonsterMotion=(()=>{
 const clips={idle:[0,6,7],walk:[6,8,10],run:[14,8,16],attack:[22,12,18],skill:[34,14,14]}
 const effects=['rain','thorns','feathers','sun','horn','talons','gems','chime','wall','vortex','fangs','ink','starlight','howl','soul','embers','sting','magma','charge','drill','judgement','clock','comets','citadel','eclipse']
 const colors='65dfff ff688e ffe68c ffac40 519aff f2c262 ff3c62 ffea95 c1cbe2 60ffe5 cb7bff b77bff 75adff bfc7ff b24aff ff732a ff3268 ff703e f7aa53 fd9846 fff4a1 ffc048 d158ff ff4917 8b85ff'.split(' ').map(c=>'#'+c)
 const ranged=[0,3,7,9,10,11,12,14,22,24],float=[0,3,7,9,10,11,12,14,22,24]
 function fx(g,i,p,x,y,X,Y,s=1,basic=false){
 const {sin,cos,PI}=Math,T=PI*2,c=colors[i],w='#fff9da',k=effects[i],boss=i>=20
 const rate=t=>Math.max(0,Math.min(1,t)),q=rate((p-.23)/.34),h=rate((p-.46)/.51),a=p*T
 g.save();g.translate(X,Y);g.scale(s,s);g.globalAlpha*=Math.min(1,p*6,(1-p)*6);g.lineJoin=g.lineCap='round'
 function line(v,col=c,width=3,fill){g.beginPath();for(let j=0;j<v.length;j+=2)g.lineTo(v[j],v[j+1]);g.strokeStyle=col;g.lineWidth=width;if(fill){g.closePath();g.fillStyle=fill;g.fill()}g.stroke()}
 function oval(u,v,r,b=r,col=c,z=2,rot=0,from=0,to=T,fill){g.beginPath();g.ellipse(u,v,r,b,rot,from,to);if(fill){g.fillStyle=fill;g.fill()}g.strokeStyle=col;g.lineWidth=z;g.stroke()}
 function burst(u,v,r,n=4,col=c,rot=0){let ls=[];for(let j=0;j<n*2;j++){let f=j*PI/n+rot,l=j%2?r*.32:r;ls.push(u+l*cos(f),v+l*sin(f))}line(ls,w,1,col)}
 function loop(n,fn){for(let j=0;j<n;j++)fn(j,j*T/n)}
 function ray(x,y,X,Y,b=4){line([x,y,X,Y],c,b*2);line([x,y,X,Y],w,b*.6)}
 function glow(x,y,r){let z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,c+'bf');z.addColorStop(1,c+'00');g.fillStyle=z;g.fillRect(x-r,y-r,2*r,2*r)}
 let dx=(x-X)/s,dy=(y-Y)/s
 if(!basic){
 glow(dx,dy,44)
 loop(boss?12:6,(j,f)=>{let r=25+17*sin(PI*p);burst(dx+r*cos(f+a),dy+r*sin(f+a),j%2?3:5)})
 if(boss){oval(dx,dy,43,12,c,2,a);oval(dx,dy,48,17,w,1,-a)}
 }
 if(!basic||ranged.includes(i)){
 if(q<1)loop(5,j=>{let l=1-rate(q-j*.034),u=l*dx,v=l*dy-31*sin(l*PI);oval(u,v,7-j,7-j,j?w:c,2,0,0,T,j?c+'88':w)})
 }else if(p>.19){let f=1.6+q*2.9;oval(21,0,36,40,c,5,0,f-q*2,f);oval(21,0,33,37,w,2,0,f-q*2,f)}
 if(h>0){
 g.globalAlpha*=rate(h*7);let r=14+39*h
 if(basic)burst(0,0,18*sin(h*PI),6)
 else{
 glow(0,0,boss?78:49)
 loop(boss?17:8,(j,f)=>burst((r+8*(j%3))*cos(f),(r+8*(j%3))*sin(f),j%2?2:4))
 switch(k){
 case 'rain':loop(7,j=>{let xx=j*13-39,yy=(h*100+29*j)%96-62;line([xx,yy,xx+5,yy-18,xx+8,yy],w,1,c)});break
 case 'thorns':loop(3,j=>{let v=28-j*22;oval(0,v,43,9,'#4fc479',3,-.23);burst(25-j*21,v-6,14,6)});break
 case 'feathers':loop(5,(j,f)=>{let x=r*cos(a+f),y=r*sin(a+f);line([x,y,x+20,y-25,x+6,y-4],c,2,w)});break
 case 'sun':burst(0,0,44,9,c,a);oval(0,0,14,14,w,3,0,0,T,c);break
 case 'horn':line([46,-22,-47,3,39,16,15,0],w,2,c);break
 case 'talons':loop(3,j=>ray(-40+14*j,29,7+j*14,-37,3));break
 case 'gems':loop(6,(j,f)=>line([0,0,r*cos(f),r*sin(f),15*cos(f+.4),15*sin(f+.4)],w,1,c));break
 case 'chime':loop(3,j=>oval(0,0,r+8*j,r+8*j,j===1?w:c,2));break
 case 'wall':loop(4,j=>{let x=j*22-42,y=25-65*h+j%2*19;line([x,32,x,y,x+18,y-5,x+19,32],w,1,'#778fb1')});break
 case 'vortex':loop(6,j=>oval(0,j*12-37,45-j*6,10,j%2?c:w,3,-.25,a+j,a+j+4.8));break
 case 'fangs':for(let l of [-1,1])line([l*27,-40,l*15,26,l*6,-28],c,2,w);break
 case 'ink':loop(11,(j,f)=>oval(r*.8*cos(f),r*.8*sin(f),6,13,c,1,f,0,T,'#511674'));burst(0,0,30,5);break
 case 'starlight':loop(6,(j,f)=>burst(38*cos(f+a),38*sin(f+a),11));burst(0,0,24);break
 case 'howl':loop(4,j=>oval(37,0,26+j*15,36+j*11,c,3,0,2.28,4.02));break
 case 'soul':loop(7,j=>{let l=rate(1.6*h-j*.1);burst(l*dx,l*dy+15*sin(l*T),9-j)});break
 case 'embers':loop(7,j=>{let b=11*j-33;line([b-8,27,b+5*sin(j+a),-19-j%3*12,b+9,27],c,2,j%2?w:c)});break
 case 'sting':line([41,-48,6,0,22,-5,-17,37,-6,7,-22,13],w,2,c);loop(4,j=>oval(j*15-30,30-h*58+j*4,5));break
 case 'magma':loop(5,j=>oval(0,0,9+j*9,9+j*9,j%2?c:w,4,0,a+j,a+j+4));break
 case 'charge':loop(5,j=>ray(65-j*5,j*13-29,-18-j*7,j*12-15,2));burst(-20,0,26,7);break
 case 'drill':loop(6,j=>oval(j*12-35,0,7,4+j*6,j%2?w:c,3,.15));break
 case 'judgement':loop(5,j=>ray(j*18-36,-155,j*18-36,32,3));burst(0,0,62,8,c,a);break
 case 'clock':oval(0,0,51,51,w,3);loop(12,(j,f)=>line([42*cos(f),42*sin(f),50*cos(f),50*sin(f)]));ray(0,-32,0,0);ray(0,0,37*cos(h*T),37*sin(h*T));break
 case 'comets':loop(7,j=>{let u=j*19-61,v=(h*190+47*j)%168-120;ray(u+36,v-73,u,v);burst(u,v,14)});break
 case 'citadel':loop(5,j=>{let b=23*j-48;line([b-10,40,b,-24-(j%2?12:46)*h,b+10,40],c,3,'#371839')});oval(0,32,76,14,w);break
 case 'eclipse':oval(0,-10,41,41,'#ff7030',6,0,0,T,'#100d31');loop(12,(j,f)=>burst(54*cos(f+a),-10+54*sin(f+a),9,4,j%2?c:'#ff9534'));break
 }
 }
 }
 g.restore()
 }
 return {clips,effects,fx,ranged,float,colors}
})()
