import json
exec(open('/tmp/mm/t.py').read())
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--mute-audio']);p=page(b,lv=1);p.click('#wm .go');p.wait_for_function("()=>HFX.scr==='hud'",timeout=60000);p.set_default_timeout(560000)
    r=p.evaluate("""()=>{window.requestAnimationFrame=()=>0;const D0=[[59,44,87],[0,42,64],[240,153,145],[0,0,64],[118,93,0],[108,0,71],[96,55,0],[80,0,59],[102,88,116],[191,65,82],[222,260,206],[84,78,65],[181,0,107],[119,0,77],[101,66,80]];const ORDER=D0.map((v,h)=>[0,1,2].filter(i=>v[i]>0).sort((a,b)=>v[b]/Game.SPC[h][b]-v[a]/Game.SPC[h][a]));const S=HFX.S,mp0=S.mp,D=[25,50,80,110,150,190,230];S.quiet=true;
     const one=(h,i,n,d,pin,cr,prep)=>{Game.mapSetup(h,n);const m=S.me;S.quiet=true;S.mp={...mp0,calm:()=>true,kill(){},tick(){},hit(){},mod:()=>1};m.g={...GG.stat(h),cr:cr?1000:-1000,cd:0,atk:0,hp:0};m.d=HERO[h];m.full=m.hp=HERO[h].hp;m.x=700;m.y=World.groundY(700);m.s=0;m.f=1;m.sp=1e4;m.inv=0;const E=S.F.filter(f=>f!==m).slice(0,n);E.forEach((e,k)=>{Game.mapMon(e,{k:1,s:0,x:700+d+(k-(n>1?1:0))*28,lv:1,hp:1e7,atk:1});e.inv=0;e.elite=false});const X=E.map(e=>e.x);if(prep)prep(E,m);
       S.time=20;m.born=0;if(!(i<0)&&!Game.skill(i,m))return null;const h0=E.map(e=>e.hp);if(i<0){m.acd=0;m.ctl.atk=true}let last=0,first=0,hs=h0.slice(),hits=0;
       for(let t=0;t<(i<0?.6:10);t+=1/60){if(i>=0)m.ctl.atk=false;m.hp=m.full;Game.step(1/60);if(i<0)m.ctl.atk=m.ctl.atk&&!m.at;E.forEach((e,k)=>{if(pin){e.x=X[k];e.vx=0}if(e.hp<hs[k]-.5){hits++;last=t;hs[k]=e.hp}})}
       const L=E.map((e,k)=>h0[k]-e.hp);return{one:Math.max(...L),all:L.reduce((a,b)=>a+b,0),hits,last}};
     const best=(h,i,n,cr,prep)=>{let B={one:0,all:0,hits:0,last:0,d:0};for(const d of D)for(const pin of[0,1])for(let k=0;k<4;k++){const q=one(h,i,n,d,pin,cr,prep);if(q&&(n>1?q.all>B.all:q.one>B.one))B={...q,d}}return B};
     const P={'5-2':E=>E.forEach(e=>{e.fz=1;e.slow=3}),'7-2':E=>E.forEach(e=>{e.sl=1;e.st=3}),'9-1':(E,m)=>E.forEach(e=>{e.dots=[0,1,2].map(()=>({p:1,t:4,n:0,v:0,by:m,c:'#acff50'}))})};
     const P9=(E,m)=>E.forEach(e=>{e.dots=[0,1,2,3].map(()=>({v:.01,n:9,t:2,by:m,p:1,c:'#acff50'}))});
     const out={sile:best(9,1,1,1,P9).one,sileN:best(9,1,1,0,P9).one,roux:[0,1,2].map(i=>best(8,i,1,1,E=>E.forEach(e=>e.hp=4e6)).one)};
     // Kiran กดซ้ำ
     const _=Game.skill;out.dps=[];
     for(let h=0;h<15;h++){let t0=0,cnt=[0,0,0],hl=0;for(let rep=0;rep<3;rep++){Game.mapSetup(h,1);const m=S.me;S.quiet=true;m.g={...GG.stat(h),cr:0,cd:0,atk:0,hp:0,hf:0,ls:0};m.full=m.hp=HERO[h].hp;const dx=HERO[h].rg==='m'?70:150;m.x=700;m.s=0;m.y=World.groundY(700);m.sp=100;const e=S.F[1];Game.mapMon(e,{k:1,s:0,x:700+dx,lv:1,hp:1e7,atk:1});e.inv=0;S.mp={...mp0,calm:()=>true,kill(){},tick(dt){m.sp=Math.min(100,m.sp+3*dt)},hit(){m.sp=Math.min(100,m.sp+5)},mod:()=>1};m.heal=0;
       for(let t=0;t<60;t+=1/60){m.hp=m.full;if(!m.sq&&!m.fo&&!m.ss&&!m.at){m.x=700;m.f=1;m.s=0;m.y=World.groundY(700)}e.x=700+dx;e.vx=0;if(!m.at&&!m.sq&&!m.ss){for(const i of ORDER[h])if(Game.skill(i,m)){cnt[i]++;break}}m.ctl.atk=true;Game.step(1/60)}t0+=(1e7-e.hp)/60}out.dps.push([HERO[h].name,Math.round(t0/3),cnt.map(c=>Math.round(c/3))])}
     S.mp=mp0;return out}""")
    print(json.dumps(r,ensure_ascii=False));print(E[:3])
