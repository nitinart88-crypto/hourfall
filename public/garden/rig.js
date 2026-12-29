// มอนสเตอร์แบบข้อต่อ: ภาพวาดต้นฉบับแยกชิ้น ดัดด้วยกระดูกทุกเฟรมจอ ไม่สลับภาพ · ข้อมูลใน rig/<k>.json + rig/<k>.webp สร้างจาก out/rig/parts2.py
// วาดทุกตัวรวมลงผ้าใบ WebGL ผืนเดียวครั้งเดียวต่อเฟรม (frame) แล้วเกมค่อยแปะทีละตัว (put)
window.RIG=(()=>{
const IDS=[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84],V='26',D={},SZ=2048
let C,gl,pr,ap,au,ac,uv,bad=false
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
function init(){if(gl||bad)return!bad;C=document.createElement('canvas');C.width=C.height=SZ;const o={premultipliedAlpha:true,antialias:false,alpha:true,depth:false,stencil:false,preserveDrawingBuffer:true};gl=C.getContext('webgl2',o);if(!gl){bad=true;return false}
 C.addEventListener('webglcontextlost',e=>{e.preventDefault();bad=true});C.addEventListener('webglcontextrestored',()=>{for(const k in D)D[k].job=D[k].ok=null;setup();bad=false})
 setup();return true}
function setup(){pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,u,c;uniform vec4 v;varying vec2 q,k;void main(){q=u;k=c;gl_Position=vec4(p*v.xy+v.zw,0.,1.);}'));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform sampler2D s;varying vec2 q,k;void main(){vec4 c=texture2D(s,q,-.9);gl_FragColor=vec4(c.rgb*k.x,c.a)*k.y;}'));gl.linkProgram(pr);gl.useProgram(pr);ap=gl.getAttribLocation(pr,'p');au=gl.getAttribLocation(pr,'u');ac=gl.getAttribLocation(pr,'c');uv=gl.getUniformLocation(pr,'v');for(const a of[ap,au,ac])gl.enableVertexAttribArray(a);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true)}
const load=k=>{k=+k;if(!IDS.includes(k)||!init())return Promise.resolve();const d=D[k]||(D[k]={});return d.job||=(async()=>{const[j,b]=await Promise.all([fetch('rig/'+k+'.json?v='+V).then(r=>{if(!r.ok)throw r.status;return r.json()}),fetch('rig/'+k+'.webp?v='+V).then(r=>{if(!r.ok)throw r.status;return r.blob()})]),im=await createImageBitmap(b,{premultiplyAlpha:'premultiply'}).catch(()=>createImageBitmap(b));Object.assign(d,j)
 d.tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,d.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v);const aw=im.width,ah=im.height;im.close()
 if(d.an==='film'){d.aw=aw;d.ah=ah;d.ub=gl.createBuffer();d.pb=gl.createBuffer();d.cb=gl.createBuffer();d.ib=null;const T=d.cl;d.A={dur:{idle:T.idle[2],walk:T.walk[2],attack:T.attack[2]},hit:d.ht*T.attack[2],speed:d.sp,mx:3.6};d.ok=true;return}
 let n=0;for(const p of d.parts)n+=(p.nx+1)*(p.ny+1);const U=new Float32Array(n*2),I=[];d.n=n;d.out=new Float32Array(n*2);d.col=new Float32Array(n*2);let o=0
 for(const p of d.parts){const[x0,y0,x1,y1]=p.box,N=(p.nx+1)*(p.ny+1);p.o=o;p.v=new Float32Array(N*2);let i=0;for(let r=0;r<=p.ny;r++)for(let q=0;q<=p.nx;q++){const x=(x1-x0)*q/p.nx,y=(y1-y0)*r/p.ny;p.v[i]=x0+x;p.v[i+1]=y0+y;U[(o<<1)+i]=(p.at[0]+x)/aw;U[(o<<1)+i+1]=(p.at[1]+y)/ah;i+=2}
  for(let r=0;r<p.ny;r++)for(let q=0;q<p.nx;q++)if(p.use[r*p.nx+q]==='1'){const k=o+r*(p.nx+1)+q;I.push(k,k+1,k+p.nx+1,k+1,k+p.nx+2,k+p.nx+1)}
  o+=N}
 d.ni=I.length;const B=(t,a,u)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,a,u);return b};d.ub=B(gl.ARRAY_BUFFER,U,gl.STATIC_DRAW);d.ib=B(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.STATIC_DRAW);d.pb=gl.createBuffer();d.cb=gl.createBuffer();d.A=AN[d.an](d);d.ok=true})().catch(e=>{d.job=null;console.warn('[RIG]',k,e)})}
const free=keep=>{for(const k in D)if(!keep.has(+k)&&D[k].ok){const d=D[k];gl.deleteTexture(d.tx);for(const b of[d.ub,d.ib,d.pb,d.cb])gl.deleteBuffer(b);delete D[k]}}
// ---- กระดูก ----
const {sin,cos,PI,atan2,hypot,max,min,acos}=Math,TAU=PI*2,cl=(v,a=0,b=1)=>max(a,min(b,v)),sm=t=>(t=cl(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t
const EZ={io:sm,out:t=>1-(1-t)**3,in:t=>t*t*t,l:t=>t,back:t=>{const c=1.6;return 1+(c+1)*(t-1)**3+c*(t-1)**2}}
const kf=(t,K)=>{if(t<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(t<K[i][0]){const a=K[i-1],b=K[i];return mix(a[1],b[1],EZ[b[2]||'io']((t-a[0])/(b[0]-a[0])))}return K.at(-1)[1]}
class Pose{constructor(d){this.d=d;this.p={};this.m={}}
 set(b,o){this.p[b]=o;return this}
 get(b){if(this.m[b])return this.m[b];const[pa,x,y]=this.d.bones[b],o=this.p[b]||{},A=pa?this.get(pa):[1,0,0,1,0,0],X=x+(o.x||0),Y=y+(o.y||0),wx=A[0]*X+A[2]*Y+A[4],wy=A[1]*X+A[3]*Y+A[5];let a,c,e,f
  const s=o.s||1,sx=(o.sx||1)*s,sy=(o.sy||1)*s
  if(o.R!=null){const q=cos(o.R),w=sin(o.R);a=q*sx;c=w*sx;e=-w*sy;f=q*sy}else{const q=cos(o.r||0),w=sin(o.r||0),B=[q*sx,w*sx,-w*sy,q*sy];a=A[0]*B[0]+A[2]*B[1];c=A[1]*B[0]+A[3]*B[1];e=A[0]*B[2]+A[2]*B[3];f=A[1]*B[2]+A[3]*B[3]}
  return this.m[b]=[a,c,e,f,wx-a*x-e*y,wy-c*x-f*y]}
 pt(b,x,y){const m=this.get(b);return[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]}
 // ขา 2 ท่อน ให้ปลายไปถึงเป้า · bend = ด้านที่ข้องอ
 ik(u,l,e,tx,ty,bend){const B=this.d.bones,[pa,x,y]=B[u],[,kx,ky]=B[l],[,ex,ey]=B[e],of=((kx-x)*(ey-y)-(ky-y)*(ex-x))/hypot(ex-x,ey-y);if(abs(of)>3)bend=of>0?-1:1;const H=this.pt(pa,x,y),L1=hypot(kx-x,ky-y),L2=hypot(ex-kx,ey-ky),dx=tx-H[0],dy=ty-H[1],d0=hypot(dx,dy),d=softd(d0,L1,L2),a=acos(cl((L1*L1+d*d-L2*L2)/(2*L1*d),-1,1)),A=atan2(dy,dx)+bend*a,K=[H[0]+L1*cos(A),H[1]+L1*sin(A)],q=d/d0,T=[H[0]+dx*q,H[1]+dy*q]
  this.set(u,{R:A-atan2(ky-y,kx-x)});this.set(l,{R:atan2(T[1]-K[1],T[0]-K[0])-atan2(ey-ky,ex-kx)})}}
const abs=Math.abs,softd=(d,a,b)=>{const m=a+b-.3,o=m*.035,k=m-o;if(d>k)return k+o*(1-Math.exp((k-d)/o));const n=max(abs(a-b)*1.03+1,m*.5),j=m*.12;return d<n+j?n+j*Math.exp((d-n-j)/j):d},rot=(x,y,r)=>[x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)]
// รอบก้าว: คืน x (-1 หน้า..1 หลัง) · ยก · มุมเท้า
const gait=(f,duty)=>{f=((f%1)+1)%1;if(f<duty){const u=f/duty;return{x:-1+2*u,l:0,u,st:1}}const u=(f-duty)/(1-duty);const m=2*(1-duty)/duty,v=u*u,w=v*u;return{x:(2*w-3*v+1)+(w-2*v+u)*m-(3*v-2*w)+(w-v)*m,l:sin(PI*u)**1.35,u,st:0}}
// มุมเท้าต่อเนื่องทั้งรอบ: วางส้น → ราบ → ยกส้น → พับ → เหยียดรอวาง
const FR=(g,a,b,c,p=.36)=>g.st?kf(g.u,[[0,a],[.2,0],[.62,0],[1,b]]):kf(g.u,[[0,b],[p,c],[.94,a],[1,a]])
// ระยะย่อตัวน้อยสุดที่ขายังไม่เหยียดตึง
const reach=(h,hx,L,st)=>{const m=L*.975,z=x=>m*m-x*x>0?h-Math.sqrt(m*m-x*x):h*.3;return max(z(hx-st),z(hx+st*.72))}
const chain=(c0,P,a,t,T,W,S)=>{const w=a==='walk'?1:0,at=a==='attack'?1:0
  for(const m of c0.chains||[])m.b.forEach((n,i)=>P.set(n,{r:(m.o?.[i]??0)*(at?1-.5*(W+S):1)+(m.a??.07)*(1+i*(m.g??.3))*(w?m.wk??1.3:at?1.4:1)*sin(T*(m.f||2)*(at?1.5:1)-i*(m.l??.8)+(m.ph||0))+w*(m.d||0)*(i?.5:1)+W*(m.W?.[i]??m.W0??0)+S*(m.S?.[i]??m.S0??0)}))}
const cloth=(c0,cx,q,a,T,W,S)=>{const w=a==='walk'?1:0,at=a==='attack'?1:0,cl0=c0.cloth||{}
  const am=(cl0.am??5)*(w?1.5:at?1.7:1)*q,dr=(w*(cl0.drag??10)+S*(cl0.kick??26)-W*8)*q,fl=(S*1-W*.4)*(cl0.flare||0)*q,lf=cl0.lift??.4;return{body:(X,Y,s,s2)=>{const e=s*s,u=(X-cx)/cx,h=s2||0;return[e*(dr*(.7+.3*u)+am*sin(T*2-Y*.02/q-X*.008/q)+u*fl)+h*(dr*.35+am*.7*sin(T*2.3-Y*.03/q-X*.02/q)),e*am*lf*sin(T*2.2-X*.03/q)+h*am*.6*sin(T*2.4-X*.035/q)]}}}
const ENV=(a,t)=>a==='attack'?[kf(t,[[0,0],[.42,1,'io'],[.53,1.08],[.63,0,'in']]),kf(t,[[.52,0],[.64,1,'out'],[.84,.94],[1.3,0]])]:[0,0]
const AN={
knight(d){return{dur:{idle:4,walk:1.16,attack:1.25},hit:.62,speed:2*50/(.6*1.16),pose(P,a,t,T){
 const S=this,W={};let px=0,py=0,tr=0,hr=0,sh=0,el=0,sw=0,cw=0,ca=4,fN,fF
 const foot=(id,x,l,R)=>{const c=R<0?[214,427]:[283,427],v=rot(246-c[0],388-c[1],R);P.set('ft'+id,{R});return[x+c[0]-246+v[0],c[1]-l+v[1]]}
 if(a==='walk'){const f=t/S.dur.walk,st=(id,ph,cx)=>{const g=gait(f+ph,.6),R=g.st?(g.u<.18?.3*(1-g.u/.18):g.u>.6?-.55*sm((g.u-.6)/.4):0):mix(-.55,.3,sm(g.u*1.1));return foot(id,cx+g.x*50,g.l*20,R)}
  fN=st('N',0,238);fF=st('F',.5,220);const c=TAU*f;py=9-4*cos(2*c+.5);px=-2;tr=-.05+.015*sin(2*c);hr=.03*sin(2*c-.7);sh=.05*sin(c);el=.05*sin(c-.6);sw=.05*sin(c-.4)+.02*sin(2*c);cw=16;ca=8;P.set('hipN',{});W.cs=2*c}
 else if(a==='attack'){const k=(K)=>kf(t,K)
  px=k([[0,0],[.42,14,'out'],[.52,16],[.63,-26,'out'],[.85,-24],[1.25,0]]);py=k([[0,1],[.42,12,'out'],[.54,14],[.64,26,'out'],[.85,24],[1.25,1]])
  tr=k([[0,0],[.42,.17,'out'],[.53,.2],[.64,-.44,'out'],[.85,-.4],[1.25,0]]);hr=k([[0,0],[.42,-.1],[.55,-.12],[.68,.3,'out'],[.85,.26],[1.25,0]])
  sh=k([[0,0],[.42,2.02,'io'],[.53,2.15],[.64,.62,'out'],[.7,.5],[.86,.46],[1.25,0]]);el=k([[0,0],[.42,.42],[.53,.5],[.62,-.1,'out'],[.86,0],[1.25,0]]);sw=k([[0,0],[.2,1.2],[.42,3.5],[.53,3.72],[.645,-.02,'l'],[.74,-.16,'out'],[.88,-.12],[1.25,0]])
  cw=k([[0,0],[.42,-10],[.53,-6],[.68,46,'out'],[1.25,0]]);ca=6;const s1=k([[0,0],[.42,0],[.5,0],[.62,-34,'out'],[.95,-34],[1.2,0]]),lf=k([[.5,0],[.56,12],[.62,0,'in']])+k([[.95,0],[1.07,9],[1.2,0]]),s2=k([[0,0],[.2,8],[.4,22],[1,22],[1.25,0]]),l2=k([[0,0],[.2,7],[.4,0]])+k([[.98,0],[1.1,7],[1.25,0]])
  fN=foot('N',246+s2,l2,-k([[.5,0],[.64,.34],[.9,.3],[1.1,0]]));fF=foot('F',164+s1,lf,0)}
 else{const b=sin(TAU*t/4),b2=sin(TAU*t/4-.7);py=1.2+1.2*b;tr=.012*b;hr=-.022*b2;sh=.018*b2;el=.012*b;sw=-.012*b2;cw=3+3*sin(TAU*t/4-1.2);fN=foot('N',246,0,0);fF=foot('F',164,0,0);W.br=b}
 P.set('pel',{x:px,y:py,r:tr*.25}).set('tor',{r:tr*.75,sy:1+.008*(W.br||0),sx:1+.006*(W.br||0)}).set('hd',{r:hr,y:-(W.br||0)*.6}).set('hipF',{x:-30})
 P.ik('hipN','knN','ftN',fN[0],fN[1],1);P.ik('hipF','knF','ftF',fF[0],fF[1],1)
 P.set('shN',{r:sh}).set('elN',{r:el});{let R=sw+(a==='walk'?.07:0);for(let i=0;i<40;i++){delete P.m.sw;P.set('sw',{R});const q=P.pt('sw',4,416)[1]-427;if(q<=0||R>1.2)break;R+=max(.002,q/300)}}
 // มือไกลจับด้ามดาบเสมอ
 const g=P.pt('sw',167,245),o=P.pt('tor',192,122),q=[167-192,245-122],r=hypot(g[0]-o[0],g[1]-o[1])/hypot(...q),A=atan2(g[1]-o[1],g[0]-o[0])-atan2(q[1],q[0]);P.set('shF',{R:A,s:cl(r,.72,1.35)})
 P.set('cp',{r:-cw*.004}).set('tb',{r:-(tr*.8)+(a==='walk'?.05*sin(W.cs):0)}).set('pm',{r:.03*sin(T*2.1)-hr*.6})
 return{cape:(x,y,s)=>[s*s*(cw+ca*sin(T*2.3-y*.022+x*.01)),s*s*(-abs(cw)*.18+ca*.35*sin(T*2.3-x*.05))],tab:(x,y,s)=>[s*s*((a==='walk'?6*sin(W.cs-1):0)+2.4*sin(T*2-y*.03)+cw*.22),0],plume:(x,y,s)=>[s*2*sin(T*2.4-x*.03),s*s*(cw*.12+5*sin(T*2.6-x*.045))]}},
 trail:[[4,415],[70,350]],trailT:[.53,.8]}},
queen(d){return{dur:{idle:4.5,walk:2.6,attack:1.35},hit:.6,speed:120,pose(P,a,t,T){
 const K=.7,k=Q=>kf(t,Q),c=a==='walk'?TAU*t/2.6:TAU*t/4.5;let x=0,y=0,tr=0,hr=0,A1=0,A2=0,A3=0,B1=0,B2=0,B3=0,fl=0,am=6,dr=0
 if(a==='attack'){x=k([[0,0],[.45,26,'out'],[.55,28],[.68,-46,'out'],[.9,-42],[1.35,0]]);y=k([[0,-4],[.45,-22,'out'],[.55,-22],[.7,2,'in'],[1.35,-4]]);tr=k([[0,0],[.45,.36,'out'],[.55,.4],[.68,-.12,'out'],[.9,-.1],[1.35,0]]);hr=k([[0,0],[.45,.16],[.55,.16],[.7,-.14,'out'],[1.35,0]])
  A1=k([[0,0],[.45,.5,'out'],[.55,.56],[.68,-.02,'out'],[.9,.05],[1.35,0]]);A2=k([[0,0],[.42,.5],[.55,.58],[.7,.08,'out'],[1.35,0]]);A3=k([[0,0],[.45,.6],[.56,.7],[.72,-.35,'out'],[1.35,0]]);B1=k([[0,0],[.45,-.75,'out'],[.55,-.8],[.7,.2,'out'],[1.35,0]]);B2=k([[0,0],[.45,-.5],[.56,-.55],[.73,.25,'out'],[1.35,0]]);B3=k([[0,0],[.48,-.5],[.75,.3,'out'],[1.35,0]]);fl=k([[0,0],[.45,-.6],[.55,-.7],[.75,1.5,'out'],[1.35,0]]);am=9;dr=k([[.5,0],[.72,40,'out'],[1.35,0]])}
 else{const w=a==='walk',q=w?1:.75;y=-5-4*sin(c);tr=(w?-.07:0)+.03*q*sin(c-.4);hr=(w?.05:0)+.035*sin(c-1.1);A1=.09*sin(c-.9)+(w?.1:0);A2=.12*sin(c-1.5);A3=.2*sin(c-2.2);B1=.08*sin(c-.7)+(w?.14:0);B2=.1*sin(c-1.4);B3=.2*sin(c-2.1);dr=w?16:0;am=w?10:6}
 P.set('root',{x,y,sx:1+.02*fl}).set('pel',{x:dr*-.12,r:tr*.18}).set('tor',{r:tr,sy:1+.008*sin(c)}).set('hd',{r:hr}).set('aF',{r:A1}).set('bF',{r:A2}).set('hF',{r:A3}).set('aB',{r:B1}).set('bB',{r:B2}).set('hB',{r:B3})
 return{body:(X,Y,s)=>{const e=s*s,u=(X-340)/340;return[e*(dr*(.6+.5*u)+am*sin(T*1.9-Y*.014-X*.006)+u*26*fl),e*(am*.55*sin(T*2.2-X*.021)-8*max(0,fl)*abs(u))]}}}}},
// แม่แบบสี่ขา: d.cfg = ข้อขา ปลายเท้า ส้นเท้า ระยะก้าว ทิศข้อหน้า และแบบท่าตี
quad(d){const c0=d.cfg,q0=d.ground/288,L=c0.L,E_=c0.E,st=c0.st||30*q0,fb=c0.fb||-1,wd=c0.wd||1.1,off=c0.off||{},A={dur:{idle:4,walk:wd,attack:1.3},hit:c0.atk==='swipe'?.62:c0.atk==='ram'?.6:.5,speed:2*st/(.64*wd),legs:true}
 const WO={},LF={};let DP=5*q0*(c0.dip??1);for(const id in L){const l=L[id],fr=id[1]==='F',hx=l[4]-l[0],LL=hypot(l[2]-l[0],l[3]-l[1])+hypot(l[4]-l[2],l[5]-l[3]);LF[id]=min(1,LL/(92*q0))**1.3;WO[id]=(off[id]||0)-(l[6]-l[0])*(fr?.6:.35);DP=max(DP,reach(l[5]-l[1],hx+WO[id],LL,st))}DP=min(DP,17*q0)
 A.pose=(P,a,t,T)=>{const F={};let px=0,py=0,pr=0,cr=0,cy=0,hr=0,hy=0,ta=.05,tb=0,ro=0
 const foot=(id,x,y,R)=>{const l=L[id],e=E_[id][R<0?0:1],v=rot(e-l[4],l[7]-l[5],R);F[id]=[e+x-v[0],l[7]+y-v[1]];P.set('c'+id,{R})},k=K=>kf(t,K),s=q0
 if(a==='walk'){const f=t/wd,c=TAU*f;for(const[id,ph]of[['NH',0],['NF',.76],['FH',.5],['FF',.26]]){const g=gait(f+ph,.64),fr=id[1]==='F',cu=c0.curl??1,R=fr?FR(g,.06,-.3,-.35-.6*cu):g.st?kf(g.u,[[0,.1],[.62,-.07],[1,-.36]]):kf(g.u,[[0,-.36],[.34,-.6],[.94,.1],[1,.1]]);foot(id,WO[id]+g.x*st*(A.sk||1)-g.l*2*s,-g.l*(fr?16:12)*s*LF[id],g.st?R:R*mix(1,LF[id],sin(PI*g.u)))}
  const h1=cos(2*(c-TAU*.32)),h2=cos(2*(c-TAU*.56));py=DP-1.5*s*h1;cy=-(h2-h1)*1.5*s;pr=.012*sin(2*c-.9);cr=-.01*sin(2*c-.6);hr=-.04+.028*sin(2*(c-TAU*.56)+.5);hy=(7+1.6*h2)*s*(c0.hy??1);ta=.1;tb=c}
 else if(a==='attack'){tb=T*5
  if(c0.atk==='swipe'){// ยกตัวขึ้นแล้วตะปบลง
   px=k([[0,0],[.4,16,'out'],[.5,18],[.62,-44,'out'],[.85,-42],[1.3,0]])*s;pr=k([[0,0],[.4,.42,'io'],[.5,.46],[.62,-.09,'out'],[.75,-.04],[1.3,0]]);py=k([[0,1],[.4,16,'io'],[.5,17],[.62,15,'out'],[.9,9],[1.3,1]])*s;cy=k([[0,0],[.4,-6],[.62,10,'out'],[1,0]])*s;hr=k([[0,0],[.4,-.22],[.5,-.26],[.62,.02,'out'],[.75,-.12],[1.3,0]])
   const u1=k([[0,0],[.12,0],[.38,1,'out'],[.5,1.06],[.62,0,'in']]),u2=k([[0,0],[.08,0],[.34,1,'out'],[.52,1],[.67,0,'in']]),bx=k([[.5,0],[.62,1,'out'],[.92,1],[1.2,0]]),lb=k([[.92,0],[1.06,1],[1.2,0]]);foot('NF',(-92*u1-52*bx)*s,(-104*u1-12*lb)*s,.75*u1-.5*lb);foot('FF',(-26*u2-40*bx)*s,(-86*u2-10*lb)*s,.25*u2-.5*lb);foot('NH',0,0,0);foot('FH',0,0,0)}
  else if(c0.atk==='ram'){// ก้มเขา ถอย แล้วพุ่งขวิด
   px=k([[0,0],[.42,34,'out'],[.5,36],[.62,-74,'out'],[.78,-70],[1.3,0]])*s;py=k([[0,1],[.42,18,'out'],[.5,20],[.57,-8,'out'],[.68,12,'in'],[1.3,1]])*s;pr=k([[0,0],[.42,-.1],[.5,-.11],[.58,.1,'out'],[.7,-.05],[1.3,0]]);cy=k([[0,0],[.42,8],[.62,4],[1,0]])*s;hr=k([[0,0],[.42,-.5,'io'],[.52,-.54],[.63,-.3,'out'],[.72,-.02,'out'],[.9,.06],[1.3,0]]);hy=k([[0,0],[.42,26],[.52,28],[.64,14,'out'],[.9,0]])*s
   const X=k([[.5,0],[.62,-74,'out'],[.9,-72],[1.05,-34],[1.2,0]])*s,bk=k([[.9,0],[1.05,1],[1.2,0]]),j=k([[.5,0],[.56,1,'out'],[.66,0,'in']]),w=k([[0,0],[.14,1],[.28,0]]),wx=k([[0,0],[.28,18],[.5,18],[.6,0]])*s;foot('NF',X-26*s*j+wx,(-34*j-13*bk-10*w)*s,-.5*j-.6*bk);foot('FF',(off.FF||0)+X-34*s*j+wx,(-26*j-11*bk)*s,-.4*j-.6*bk);foot('NH',X+30*s*j+wx,(-14*j-11*bk)*s,-.6*j-.4*bk);foot('FH',(off.FH||0)+X+34*s*j+wx,(-10*j-10*bk-8*w)*s,-.6*j-.4*bk)}
  else{px=k([[0,0],[.34,20,'out'],[.42,22],[.56,-62,'out'],[.7,-66],[.86,-60],[1.3,0]])*s;py=k([[0,1],[.34,26,'out'],[.42,28],[.53,-26,'out'],[.68,14,'in'],[.8,8],[1.05,-8],[1.3,1]])*s;pr=k([[0,0],[.34,-.05],[.42,-.04],[.52,.3,'out'],[.68,-.1,'in'],[.85,0],[1.3,0]]);cy=k([[0,0],[.34,12],[.42,13],[.52,-6],[.68,10],[.9,0]])*s;hr=k([[0,0],[.34,.16],[.42,.18],[.54,-.32,'out'],[.7,-.2],[.95,0]]);hy=k([[0,0],[.34,12],[.5,0]])*s;ta=.16
   const X=k([[.42,0],[.56,-62,'out'],[.68,-66],[.9,-66],[1.05,-30],[1.2,0]]),bk=k([[.9,0],[1.05,1],[1.2,0]]),c1=k([[.42,0],[.5,1,'out'],[.56,1],[.64,0,'in']]),c2=k([[.45,0],[.54,1,'out'],[.6,1],[.68,0,'in']]),h=k([[.42,0],[.54,1,'out'],[.68,0]]),hi=sm((t-.44)/.12);foot('NF',(X-66*c1)*s,(-84*c1-14*bk)*s,.62*c1-.6*bk);foot('FF',(14+X-62*c2)*s,(-66*c2-12*bk)*s,.5*c2-.6*bk);foot('NH',mix(0,X+14,hi)*s+30*h*s,(-26*h-12*bk)*s,-.75*h-.4*bk);foot('FH',mix(8,X+20,hi)*s+34*h*s,(-20*h-10*bk)*s,-.75*h-.4*bk);ro=k([[.42,0],[.47,1],[.78,1],[.86,0]])}}
 else{const b=sin(TAU*t/4);py=(1+.8*b)*s;cy=.8*b*s;cr=.006*b;hr=.03*sin(TAU*t/4-.8)+.012*sin(TAU*t/2);hy=.8*b*s;for(const id in L)foot(id,0,0,0);ta=.13;tb=TAU*t/4*2}
 P.set('pel',{x:px,y:py,r:pr}).set('ch',{y:cy,r:cr,sy:1+(a==='idle'?.009*sin(TAU*t/4):0)}).set('hd',{r:hr,y:hy})
 P.ik('aNF','bNF','cNF',...F.NF,fb);P.ik('aFF','bFF','cFF',...F.FF,fb);P.ik('aNH','bNH','cNH',...F.NH,1);P.ik('aFH','bFH','cFH',...F.FH,1)
 const kk=c0.tail??1,w=tb;P.set('t1',{r:-.06*kk+ta*kk*sin(w)-(a==='attack'?.35*kk*sm(t/.4)*(1-sm((t-.8)/.4)):0)});if(d.bones.t2)P.set('t2',{r:ta*1.1*kk*sin(w-.8)});if(d.bones.t3)P.set('t3',{r:ta*1.5*sin(w-1.6)}).set('t4',{r:ta*2.1*sin(w-2.5)});const[W,S]=ENV(a,t);if(c0.chains)chain(c0,P,a,t,T,W,S);return{...(c0.cloth?cloth(c0,d.ax,s,a,T,W,S):{}),op:{roar:ro,chin:ro<.6?1:0}}};return A},
// แม่แบบชุดยาว/ลอย: กระดูกลำตัว หัว แขน + ผ้าและผมพลิ้ว
gown(d){const c0=d.cfg,H=d.ground,A={dur:{idle:4.5,walk:2.6,attack:1.35},hit:.62,speed:H*.2};A.pose=(P,a,t,T)=>{const k=Q=>kf(t,Q),w=a==='walk',c=w?TAU*t/2.6:TAU*t/4.5,q=H/600;let x=0,y=0,tr=0,hr=0,af=0,hf=0,ab=0,wp=0,fl=0,dr=w?c0.drag*.5:0,am=w?1.5:1
 if(a==='attack'){x=k([[0,0],[.45,24,'out'],[.55,26],[.68,-52,'out'],[.9,-46],[1.35,0]])*q;y=k([[0,-4],[.45,-22,'out'],[.55,-23],[.7,2,'in'],[1.35,-4]])*q*c0.fly;tr=k([[0,0],[.45,.17,'out'],[.55,.19],[.68,-.2,'out'],[.9,-.17],[1.35,0]]);hr=k([[0,0],[.45,.08],[.55,.08],[.7,.06,'out'],[1.35,0]]);af=k([[0,0],[.45,.62,'out'],[.55,.68],[.68,-.12,'out'],[.88,-.05],[1.35,0]]);hf=k([[0,0],[.4,.35],[.56,.5],[.7,-.7,'out'],[.95,.25],[1.35,0]]);ab=k([[0,0],[.45,-.3],[.7,.35,'out'],[1.35,0]]);wp=k([[0,0],[.45,1.25,'io'],[.55,1.35],[.68,.1,'out'],[.9,.04],[1.35,0]]);fl=k([[0,0],[.45,-.5],[.55,-.6],[.75,1.3,'out'],[1.35,0]]);dr=c0.drag*k([[.5,0],[.72,1,'out'],[1.35,0]]);am=1.6}
 else{y=(-5-5*sin(c))*q*c0.fly;tr=(w?-.06:0)+.016*sin(c-.4);hr=(w?.045:0)+.025*sin(c-1.1);af=.07*sin(c-.9)+(w?.06:0);hf=.14*sin(c-2)+(w?-.12:0);ab=.06*sin(c-1.2);wp=.02*sin(c-.8)}
 P.set('root',{x,y,sx:1+.02*fl}).set('pel',{r:tr*.3}).set('tor',{r:tr,sy:1+.007*sin(c)}).set('hd',{r:hr}).set('aF',{r:af}).set('hF',c0.hang?{R:-hf*1.1}:{r:hf-af*.8}).set('aB',{r:ab}).set('hB',c0.hang?{R:hf*.8}:{r:-hf*.7-ab*.8});if(d.bones.wp)P.set('wp',{R:wp+(w?.03:0)})
 const am0=c0.am*am,cx=c0.cx;return{body:(X,Y,s,s2)=>{const e=s*s,u=(X-cx)/cx;return[e*(dr*(.6+.5*u)+am0*sin(T*1.9-Y*.017/q-X*.007/q)+u*c0.flare*fl)+s2*(dr*.35+am0*.9*sin(T*2.2-X*.03/q-Y*.012/q)),e*(am0*.4*sin(T*2.2-X*.026/q)*c0.lift-6*q*max(0,fl)*abs(u)*c0.lift)+s2*am0*.8*sin(T*2.4-X*.035/q)]}}};return A},
// แม่แบบกลาง: ขากี่ข้างก็ได้ (IK) แขน โซ่/หาง/หนวด ปีก ผ้าพลิ้ว · ค่าอยู่ใน d.cfg
uni(d){const c0=d.cfg,q=d.ground/300,wd=c0.wd||1.1,st=(c0.st??26)*q,B={x0:14,x1:-46,y0:10,y1:6,r0:.1,r1:-.16,h0:.08,h1:.04,ln:-.04,bob:4,...c0.body},du=c0.du||.6,idl=c0.id||3.6,hov=c0.hov||0,A={dur:{idle:idl,walk:wd,attack:1.3},hit:.62,speed:c0.legs?2*st/(du*wd):d.ground*(c0.sp||.35),alt:(c0.alt||0)*q,legs:!!c0.legs}
 const cx=d.ax,cl0=c0.cloth||{},two=(c0.legs||[]).length===2;let DP=c0.dip??6;for(const l of c0.legs||[]){const m=l.H,n=l.b.length;l.wo=(l.off||0)*q-(two?(m[m.length-2]-m[0])*.5:0);if(n===3)DP=max(DP,reach(m[5]-m[1],m[4]-m[0]+l.wo,hypot(m[2]-m[0],m[3]-m[1])+hypot(m[4]-m[2],m[5]-m[3]),st*(l.k||1))/q-B.bob*.6)}DP=min(DP,20)
 A.pose=(P,a,t,T)=>{const w=a==='walk'?1:0,at=a==='attack'?1:0,c=TAU*t/wd,b=sin(TAU*t/idl),k=K=>kf(t,K),W=at?k([[0,0],[.42,1,'io'],[.53,1.08],[.63,0,'in']]):0,S=at?k([[.52,0],[.64,1,'out'],[.84,.94],[1.3,0]]):0,H=at?k([[.5,0],[.63,1],[.88,1],[1.12,0]]):0,hp=at?k([[.5,0],[.565,1],[.63,0]])+k([[.88,0],[1,.7],[1.12,0]]):0,hb=hov*(5*sin(w?TAU*t/(wd*2):TAU*t/idl)+4)
  const br=at?0:b,x=(W*B.x0+S*B.x1)*q,sk=c0.hop?1:A.sk||1,hu=((t/wd)%1+1)%1,ha=c0.hop&&w&&hu>du?sin(PI*(hu-du)/(1-du))*c0.hop:0,hc=c0.hop&&w&&hu<du?sin(PI*hu/du)**1.3*(c0.hc??16):0,y=(W*B.y0+S*B.y1-hb-(c0.alt||0)*(1+.12*W-.72*S)+(w?(c0.hop?6+hc-ha:c0.legs?DP+B.bob*.75*cos(2*c-.6):-B.bob*sin(c)):hov?0:1+.9*b))*q-(c0.jump||0)*q*hp,r=W*B.r0+S*B.r1+(w?B.ln*(1+(sk-1)*1.4)+(c0.hop?(B.wr||.09)*(hu>du?cos(PI*(hu-du)/(1-du)):-1+2*hu/du):(B.wr||.015)*sin(2*c)):.008*b)+(B.ri||0)*(1-S)
  P.set('pel',{x,y,r:r*(d.bones.tor?.4:1),sy:d.bones.tor?1:1+(c0.br||.01)*br,sx:d.bones.tor?1:1-(c0.br||.01)*.6*br});if(d.bones.tor)P.set('tor',{r:r*.6+(w?(B.tw||.02)*sin(c):0),sy:1+(c0.br||.01)*br});if(d.bones.hd)P.set('hd',{r:W*B.h0+S*B.h1-(w?r*.6:0)+(w?.025*sin(2*c-.8):.022*sin(TAU*t/idl-.8)),y:br*-.6*q})
  for(const l of c0.legs||[]){const m=l.H,n=l.b.length,[ex,ey]=m.slice(-2),R0=l.R??1;let fx=l.wo*w,ly=0,R=0;if(w){const g=gait(t/wd+(l.ph||0),du);fx+=g.x*st*(l.k||1)*sk;ly=(g.l*(l.lf??16)*(1+(sk-1)*.6)+ha*.94)*q;R=R0*FR(g,.2,-.46,-.62,.22)}else if(at){fx=(l.fs??.85)*B.x1*q*H+(l.wx||0)*W*q;ly=((12+(c0.jump||0)*.8)*hp*(l.k||1)+(l.up||0)*W)*q}
   const e=l.E[R<0?0:1],ax=m[m.length-4],ay=m[m.length-3];if(n===3){const v=rot(e-ax,ey-ay,R);P.set(l.b[2],{R});P.ik(l.b[0],l.b[1],l.b[2],e+fx-v[0],ey-ly-v[1],l.bend??1)}
   else if(n===2){const z=P.d.bones[l.b[1]],A0=P.pt(l.par,m[0],m[1]),L1=hypot(m[2]-m[0],m[3]-m[1]),L2=hypot(ex-m[2],ey-m[3]),tx=ex+fx-A0[0],ty=ey-ly-A0[1],d0=hypot(tx,ty),dd=softd(d0,L1,L2),be=l.bend??(((m[2]-m[0])*(ey-m[1])-(m[3]-m[1])*(ex-m[0]))>0?-1:1),th=atan2(ty,tx)+be*acos(cl((L1*L1+dd*dd-L2*L2)/(2*L1*dd),-1,1)),K=[A0[0]+L1*cos(th),A0[1]+L1*sin(th)];P.set(l.b[0],{R:th-atan2(m[3]-m[1],m[2]-m[0])});P.set(l.b[1],{R:atan2(A0[1]+ty-K[1],A0[0]+tx-K[0])-atan2(ey-m[3],ex-m[2])})}
   else{const A0=P.pt(l.par,m[0],m[1]),v=[ex-m[0],ey-m[1]],o=[ex+fx-A0[0],ey-ly-A0[1]];P.set(l.b[0],{R:atan2(o[1],o[0])-atan2(v[1],v[0]),s:cl(hypot(...o)/hypot(...v),.72,1.3)})}}
  for(const m of c0.arms||[])m.b.forEach((n,i)=>{const o={r:(at?0:(m.i??.03)*sin(TAU*t/idl-.6-i*.7))+w*((m.w??.22)*(i?.45:1)*sin(c+(m.ph||0)-i*.5)+(m.wb||0)*(i?0:1))+W*(m.W?.[i]||0)+S*(m.S?.[i]||0)};if(m.s&&i===0)o.s=1+m.s*S;P.set(n,o)})
  chain(c0,P,a,t,T,W,S)
  for(const m of c0.wings||[]){const f=T*(m.f||(w?9:6.5)),z=at?W*(m.W??.45)+S*(m.S??-.5):0;m.b.forEach((n,i)=>{const u=sin(f-i*.75+(m.ph||0));P.set(n,{r:(m.dir||1)*((m.o||0)*(i?.5:1)+(m.a??.3)*(at?.45:1)*(i?.6:1)*u+z*(i?.5:1)),sy:i?1:1-(m.q??.1)*(1+u)*.5})})}
  return cloth(c0,cx,q,a,T,W,S)};return A},
eye(d){const A={dur:{idle:3.6,walk:1.8,attack:1.2},hit:.55,speed:240};A.pose=(P,a,t,T)=>{const k=Q=>kf(t,Q),w=a==='walk',c=TAU*t/A.dur[w?'walk':'idle'];let x=0,y=-8*sin(c),r=w?-.1+.04*sin(c-.7):.035*sin(c-.8),sx=1+.008*sin(c),sy=1-.008*sin(c),dr=w?22:0,am=w?15:10
 if(a==='attack'){x=k([[0,0],[.42,34,'out'],[.5,36],[.6,-58,'out'],[.75,-46],[1.2,0]]);y=0;r=k([[0,0],[.42,.3],[.5,.32],[.6,-.12,'out'],[1.2,0]]);const z=k([[0,0],[.42,-1],[.5,-1.1],[.58,1.2,'out'],[.72,0]]);sx=1+.06*z;sy=1-.05*z;dr=k([[0,0],[.42,-26],[.5,-26],[.64,60,'out'],[1.2,0]]);am=14}
 P.set('b',{x,y,r,sx,sy});return{body:(X,Y,s)=>[s*(dr*s+am*.45*sin(T*2.6-s*3.4)),s*(am*sin(T*2.6-s*3.6-Y*.006)-dr*.25*s)]}};return A}}

// ---- วาดรวม ---- list: {k,a,t,T,s(พิกเซลจอต่อหน่วยภาพ),bl} → เติม q.r = [x,y,w,h,แกนx,แกนy] ในผ้าใบ
const R_={miss:0}
function mesh(d,P,W,Q,bk){for(const p of d.parts){const M=p.B.map(b=>Q?P.get(b).map((v,i)=>mix(Q[0].get(b)[i],v,bk)):P.get(b)),n=p.B.length,V=p.v,fn=p.s&&W[p.n],f2=p.s&&Q&&Q[1][p.n],op=W.op?.[p.n]??1,dk=p.dark||1,w=p.w;let o=p.o*2
 for(let i=0,k=0;i<V.length;i+=2,o+=2){let X=V[i],Y=V[i+1],u=0,v=0;if(fn||f2){const a=fn?fn(X,Y,p.s[i>>1],p.s2?.[i>>1]||0):[0,0];if(Q){const b=f2?f2(X,Y,p.s[i>>1],p.s2?.[i>>1]||0):[0,0];X+=mix(b[0],a[0],bk);Y+=mix(b[1],a[1],bk)}else{X+=a[0];Y+=a[1]}}
  for(let j=0;j<n;j++,k++){const z=w[k];if(z){const m=M[j];u+=z*(m[0]*X+m[2]*Y+m[4]);v+=z*(m[1]*X+m[3]*Y+m[5])}}d.out[o]=u;d.out[o+1]=v;d.col[o]=dk;d.col[o+1]=op}}}
const ready=k=>!bad&&D[k]?.ok
// ตัวที่ใช้ภาพเคลื่อนไหวจริง: เลือกเฟรมตามเวลา ท่ายืนเกลี่ยระหว่างเฟรมให้ลื่น
function cels(d,a,t,al){const[o,n,T]=d.cl[a],u=t/T*n;if(a==='attack'){let i=n-1;while(i>0&&d.ft[i]>t+1e-4)i--;return[[o+i,al]]};const v=((u%n)+n)%n,i=Math.floor(v),f=a==='walk'?0:v-i;return[[o+i,al],[o+(i+1)%n,al*f]]}
const QX=[0,1,0,1,1,0],QY=[0,0,1,0,1,1]
function film(d,q){const k=q.bl?q.bl.k:1,L=k<1?[...cels(d,q.bl.a,q.bl.t,min(1,2-2*k)),...cels(d,q.a,q.t,min(1,2*k))]:cels(d,q.a,q.t,1),R=L.filter(l=>l[1]>.02),n=R.length*6,P=new Float32Array(n*2),U=new Float32Array(n*2),K=new Float32Array(n*2);let j=0;for(const[i,al]of R){const[X,Y,w,h,ox,oy]=d.c[i];for(let m=0;m<6;m++,j+=2){P[j]=ox+QX[m]*w;P[j+1]=d.ground+oy+QY[m]*h;U[j]=(X+QX[m]*w)/d.aw;U[j+1]=(Y+QY[m]*h)/d.ah;K[j]=1;K[j+1]=al}}return[P,U,K,n]}
function frame(list){if(!gl||bad)return;let x=0,y=0,rh=0,any=false
 for(const q of list){q.r=null;const d=D[q.k];if(!d?.ok)continue;const s=q.s;let fm=null;if(d.an==='film'){fm=film(d,q);d.out=fm[0]}const po=(a,t)=>{d.A.sk=q.sk||1;const P=new Pose(d);return[P,d.A.pose(P,a,t,q.T)]},[P,W]=fm?[]:po(q.a,q.t),bk=q.bl?sm(q.bl.k):1;if(!fm)mesh(d,P,W,bk<1?po(q.bl.a,q.bl.t):null,bk)
  // กรอบพอดีตัวจากจุดจริง จึงรวมมอนสเตอร์ได้หลายสิบตัวในผ้าใบเดียว
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0,o=d.out;i<o.length;i+=2){const a=o[i],b=o[i+1];if(a<x0)x0=a;if(a>x1)x1=a;if(b<y0)y0=b;if(b>y1)y1=b}
  const pl=[2/s-x0,2/s-y0],w=Math.ceil((x1-x0)*s)+4,h=Math.ceil((y1-y0)*s)+4;if(x+w>SZ){x=0;y+=rh;rh=0}if(y+h>SZ||w>SZ){R_.miss++;continue}
  if(!any){any=true;gl.disable(gl.SCISSOR_TEST);gl.viewport(0,0,SZ,SZ);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.SCISSOR_TEST)}
  gl.scissor(x,SZ-y-h,w,h);gl.uniform4f(uv,2*s/SZ,-2*s/SZ,-1+2*(x+pl[0]*s)/SZ,1-2*(y+pl[1]*s)/SZ);const A=(b,a,data)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);if(data)gl.bufferData(gl.ARRAY_BUFFER,data,gl.STREAM_DRAW);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)};A(d.pb,ap,d.out);A(d.cb,ac,fm?fm[2]:d.col);A(d.ub,au,fm?.[1]);gl.bindTexture(gl.TEXTURE_2D,d.tx);if(fm)gl.drawArrays(gl.TRIANGLES,0,fm[3]);else{gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.ib);gl.drawElements(gl.TRIANGLES,d.ni,gl.UNSIGNED_SHORT,0)}
  q.r=[x,y,w,h,(pl[0]+d.ax)*s,(pl[1]+d.ground)*s];x+=w;rh=max(rh,h)}}
// แปะตัวที่วาดไว้ลงฉาก ณ จุดยืน (0,0) ของ g · Z = พิกเซลจอต่อหน่วยโลก · ภาพหันซ้าย
function put(g,q,Z,im=C,sx=q.r[0],sy=q.r[1]){const[,,w,h,ax,ay]=q.r;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(im,sx,sy,w,h,-ax/Z,-ay/Z,w/Z,h/Z)}
// รอยอาวุธ คำนวณจากตำแหน่งจริงย้อนหลัง
function trail(g,q,s){const d=D[q.k],A=d.A,t=q.t;if(q.a!=='attack'||!A.trail||t<A.trailT[0]||t>A.trailT[1]+.12)return;const R=[];for(let i=0;i<=16;i++){const u=min(t,.7)-i*.0075;if(u<.53)break;const P=new Pose(d);A.pose(P,'attack',u,q.T);R.push([P.pt('sw',...A.trail[0]),P.pt('sw',...A.trail[1])])}const fade=1-cl((t-.68)/.2);g.save();g.scale(s,s);g.translate(-d.ax,-d.ground);g.globalCompositeOperation='lighter';for(let i=0;i+1<R.length;i++){const[a1,b1]=R[i],[a2,b2]=R[i+1],k=(1-i/16)**1.6*fade;g.fillStyle=`rgba(214,222,255,${.34*k})`;g.beginPath();g.moveTo(...a1);g.lineTo(...a2);g.lineTo(...b2);g.lineTo(...b1);g.fill()}g.restore()}
return{IDS,D,pose:d=>new Pose(d),stat:R_,load,free,ready,frame,put,trail,get cv(){return C},get bad(){return bad}}})()
