import json
exec(open('/tmp/mm/t.py').read())
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--mute-audio']);p=page(b,lv=1);p.click('#wm .go');p.wait_for_function("()=>HFX.scr==='hud'",timeout=60000);p.set_default_timeout(560000)
    r=p.evaluate("""()=>{window.requestAnimationFrame=()=>0;const S=HFX.S,mp0=S.mp,D=[25,50,80,110,150,190,230];S.quiet=true;
     const one=(h,i,n,d,pin,cr,prep)=>{Game.mapSetup(h,n);const m=S.me;S.quiet=true;S.mp={...mp0,calm:()=>true,kill(){},tick(){},hit(){},mod:()=>1};m.g={...GG.stat(h),cr:cr?1000:-1000,cd:0,atk:0,hp:0};m.d=HERO[h];m.full=m.hp=HERO[h].hp;m.x=700;m.y=World.groundY(700);m.s=0;m.f=1;m.sp=1e4;m.inv=0;const E=S.F.filter(f=>f!==m).slice(0,n);E.forEach((e,k)=>{Game.mapMon(e,{k:1,s:0,x:700+d+(k-(n>1?1:0))*28,lv:1,hp:1e7,atk:1});e.inv=0;e.elite=false});const X=E.map(e=>e.x);if(prep)prep(E,m);
       S.time=20;m.born=0;if(!(i<0)&&!Game.skill(i,m))return null;const h0=E.map(e=>e.hp);if(i<0){m.acd=0;m.ctl.atk=true}let last=0,first=0,hs=h0.slice(),hits=0;
       for(let t=0;t<(i<0?.6:10);t+=1/60){if(i>=0)m.ctl.atk=false;m.hp=m.full;Game.step(1/60);if(i<0)m.ctl.atk=m.ctl.atk&&!m.at;E.forEach((e,k)=>{if(pin){e.x=X[k];e.vx=0}if(e.hp<hs[k]-.5){hits++;last=t;hs[k]=e.hp}})}
       const L=E.map((e,k)=>h0[k]-e.hp);return{one:Math.max(...L),all:L.reduce((a,b)=>a+b,0),hits,last}};
     const best=(h,i,n,cr,prep)=>{let B={one:0,all:0,hits:0,last:0,d:0};for(const d of D)for(const pin of[0,1])for(let k=0;k<4;k++){const q=one(h,i,n,d,pin,cr,prep);if(q&&(n>1?q.all>B.all:q.one>B.one))B={...q,d}}return B};
     const P={'5-2':E=>E.forEach(e=>{e.fz=1;e.slow=3}),'7-2':E=>E.forEach(e=>{e.sl=1;e.st=3}),'9-1':(E,m)=>E.forEach(e=>{e.dots=[0,1,2].map(()=>({p:1,t:4,n:0,v:0,by:m,c:'#acff50'}))})};
     const out=[];for(let h=0;h<15;h++){const row={n:HERO[h].name,role:HERO[h].role,atk:best(h,-1,1,1).one,atk0:best(h,-1,1,0).one,sk:[]};for(let i=0;i<3;i++){const a=best(h,i,1,1),c=best(h,i,1,0),q=best(h,i,3,1),v={nm:SKILL[h][i].n,max:a.one,nor:c.one,hits:a.hits,last:a.last,d:a.d,grp:q.all};if(P[h+'-'+i]){try{v.prep=best(h,i,1,1,P[h+'-'+i]).one}catch(e){v.prep=String(e)}}row.sk.push(v)}out.push(row)}S.mp=mp0;return out}""")
    json.dump(r,open('/tmp/mm/dm.json','w'),ensure_ascii=False)
    for x in r:
        print(x['n'],'atk %d/%d'%(x['atk'],x['atk0']),' | '.join('%s max %d nor %d hits %d t%.1f d%d 3ตัว %d%s'%(s['nm'],s['max'],s['nor'],s['hits'],s['last'],s['d'],s['grp'],' prep %s'%s['prep'] if 'prep' in s else '') for s in x['sk']))
    print(E[:4])
