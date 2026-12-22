import json,sys,time,random,threading
from playwright.sync_api import sync_playwright
from PIL import Image
import io
B=sys.argv[1];Q=sys.argv[2];MODE=sys.argv[3];SEED=int(sys.argv[4]) if len(sys.argv)>4 else 1  # MODE fast|slow
random.seed(SEED)
d=json.load(open('/tmp/ch2e.json'));d['hf-epoch']='2026-12-18-chapter1'
s=json.loads(d['hf-expedition-1']);s['clear'][0]=76 if 'ch3' in Q else 60;s['login']={'last':99999999,'n':3};s['seen']={f'{n}{c}':1 for n in range(1,91) for c in 'ab'};d['hf-expedition-1']=json.dumps(s)
PAGES=['H.hub()','H.map(0)','H.map(1)','H.map(2)','H.party()','H.hero(-1)','H.openHero(-1)','H.archive&&H.archive()','H.summon()','H.book()','H.bridge()','H.smelt()','openBag()','skillCodex()','Gear.open()','Raid.open()','quest()','shop()','mail()','config()','Daily.open()','openBuild(0,0)','openGarden()',"openGarden('pvp')",'H.map(0,0,5)','H.start()','gallery&&window.gallery()','lyrics()',"window.fight&&0"]
ST="""(()=>{const v=e=>{if(!e||e.hidden)return false;const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>.05&&r.width>50&&r.height>50};
const o={load:v(document.getElementById('hfLoad')),loadParent:document.getElementById('hfLoad')?.parentNode?.id||'body',wait:panel.classList.contains('scWait'),small:panel.classList.contains('scSmall'),panel:panel.open,view:ttl.textContent,city:v(city),world:v(world),garden:v(document.getElementById('garden')),quest:v(document.getElementById('questLayer')),gal:v(document.getElementById('gallery')),story:!!window.Story?.open(),gd:document.body.classList.contains('gardenOn'),dlg:document.documentElement.classList.contains('dlgOpen'),bp:bodyPanel.innerHTML.length,bv:v(bodyPanel)};
o.ghost=!panel.open&&panel.getClientRects().length>0;o.layers=[o.world,o.garden,o.quest,o.gal].filter(Boolean).length+(o.panel?1:0);return o})()"""
BACK="""(()=>{const vis=e=>e&&e.offsetParent!==null&&!e.hidden;const g=document.getElementById('garden');const q=document.getElementById('questLayer');
if(!q.hidden){Quest.close();return'quest.close'}
if(!g.hidden){const f=g.querySelector('iframe');if(f){postMessage;f.contentWindow.parent.postMessage;f.remove?0:0;f.contentWindow.eval("parent.postMessage('garden:exit','*')");return'garden:exit'}g.querySelector('.gdBack').click();return'gdBack'}
if(window.Story?.open()){Story.skip();return'skip'}
if(!world.hidden){home();return'home(world)'}
if(panel.open){const c=[...panel.querySelectorAll('button')].filter(b=>vis(b)&&(/back|Back/.test(b.className+b.id)||/กลับ|ย้อน|เส้นทาง|แผนที่|ปิด/.test(b.textContent+(b.getAttribute('aria-label')||''))));if(c[0]){const t=c[0].outerHTML.slice(0,90);c[0].click();return t}home();return'home()'}
home();return'home'})()"""
BAD=[];SH=[]
def black(png):
    im=Image.open(io.BytesIO(png)).convert('L').resize((160,74));h=im.histogram();return sum(h[:14])/sum(h)
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--mute-audio']);p=b.new_page(viewport={'width':1200,'height':555});E=[];F=[]
    p.on('pageerror',lambda e:E.append((e.stack or str(e))[:260]));p.on('response',lambda r:r.status>=400 and F.append(r.url))
    p.add_init_script("if(top===window&&!sessionStorage.x){sessionStorage.x=1;const o="+json.dumps(d)+";for(const k in o)if(o[k]!=null)localStorage.setItem(k,o[k])}")
    if MODE=='slow':
        cdp=p.context.new_cdp_session(p);cdp.send('Network.enable');cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':350,'downloadThroughput':900*1024,'uploadThroughput':200*1024})
    p.goto(B+Q,wait_until='commit');p.wait_for_selector('#guestPlay:not([disabled])',timeout=120000);p.evaluate("enter(false);0");p.wait_for_timeout(6000)
    N=int(sys.argv[5]) if len(sys.argv)>5 else 40;seq=[]
    order=PAGES[:] if N<=0 else [random.choice(PAGES) for _ in range(N)]
    for i,x in enumerate(order):
        ne=len(E)
        try:p.evaluate(x+';0')
        except Exception as ex:E.append('CALL '+x+' '+str(ex)[:150])
        seq.append(x);p.wait_for_timeout(random.choice([60,250,700,2200]))
        nb=random.choice([0,1,1,2])
        for _ in range(nb):
            try:
                if random.random()<.5:
                    p.evaluate("dispatchEvent(new PointerEvent('pointerdown'));history.back();0");seq.append('  BROWSER-BACK')
                else:seq.append('  back:'+str(p.evaluate(BACK)))
            except Exception as ex:E.append('BACK '+x+' '+str(ex)[:150])
            p.wait_for_timeout(random.choice([60,300]))
        # settle
        for t in range(24):
            o=p.evaluate(ST)
            if not o['load'] and not o['wait']:break
            p.wait_for_timeout(500)
        p.wait_for_timeout(500);o=p.evaluate(ST);assert p.url.startswith(B[:20]),p.url;png=p.screenshot();k=black(png);why=[]
        if o['ghost']:why.append('GHOST')
        if o['load']:why.append('LOAD_STUCK')
        if o['wait']:why.append('WAIT_STUCK')
        if k>.8:why.append(f'BLACK{k:.2f}')
        if o['layers']>1:why.append('LAYERS')
        if o['layers']==0 and not o['city'] and not o['story']:why.append('NOTHING')
        if o['gd'] and not o['garden']:why.append('GD_CLASS')
        if len(E)>ne:why.append('ERR '+E[-1][:200])
        if why:
            BAD.append((i,why));n=f'/tmp/c3/bad-{SEED}-{MODE}-{i}.png';open(n,'wb').write(png);print(i,why,seq[-5:],{q:o[q] for q in o if o[q]},flush=True)
            p.evaluate("(()=>{try{Quest.close()}catch{};document.querySelector('#garden iframe')&&postMessage;home();panel.classList.remove('scWait')})();0");p.wait_for_timeout(500)
            if p.evaluate("document.body.classList.contains('gardenOn')"):p.evaluate("document.querySelector('#garden iframe')?.contentWindow.eval(\"parent.postMessage('garden:exit','*')\");document.querySelector('.gdBack').click();0")
    print('DONE',MODE,SEED,len(BAD),'errs',list(dict.fromkeys(E))[:8],'404',sorted(set(F))[:10])
