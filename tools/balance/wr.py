import sys
exec(open('/tmp/mm/t.py').read())
with sync_playwright() as pw:
    b=pw.chromium.launch();c=b.new_context();p=c.new_page();p.on('pageerror',lambda e:E.append(str(e)[:200]))
    p.goto(U+'garden/pvp.html');p.wait_for_timeout(3000)
    r=p.evaluate("""()=>{const rg=World.rng(77),sh=()=>HERO.map((_,i)=>i).map(x=>[rg(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);const t=performance.now();const o=Game.sim(1200,()=>{const a=sh();return[a.slice(0,5),a.slice(5,10)]},1/40);return[HERO.map((h,i)=>h.name+(h.rg==='m'?'*':'')+' '+(o.v[i]/o.g[i]*100).toFixed(1)).join('  '),o.k/1200,(performance.now()-t)/1000]}""")
    print(r,E)
