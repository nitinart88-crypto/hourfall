# ไอคอนสกิลสวน 12 รูปของ Tev Veyra Roux Tala ในแบบเดียวกับชุดเดิม (128px ต่อช่อง)
import subprocess,math,io
from PIL import Image
P='/home/claude/hourfall/public/garden/pvp/skills.webp'
S='stroke="#1b1436" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
def W(d,w=6):return f'<path d="{d}" fill="none" stroke="#1b1436" stroke-width="{w+6}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="#fff3dc" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def wheel(x,y,r):
    a=''.join(f'<path transform="translate({x} {y}) rotate({i*120}) scale({r/16})" d="M6-13 Q22-26 3-25 Q-11-22-11-10Z" fill="#ffb52e" {S}/>' for i in range(3))
    return a+f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#g)" {S}/><circle cx="{x}" cy="{y}" r="{r*.55}" fill="#fff6dc" stroke="#1b1436" stroke-width="3"/><path d="M{x} {y-r*.36}V{y}L{x+r*.28} {y+r*.14}" fill="none" stroke="#1b1436" stroke-width="3" stroke-linecap="round"/>'
def rib(d,c,w=11):return ''.join(f'<path d="{d}" fill="none" stroke="{k}" stroke-width="{v}" stroke-linecap="round" stroke-linejoin="round"/>' for k,v in(('#1b1436',w+9),(c,w),('#ffffffaa',2.5)))
shield='M64 {a} L94 {b} Q95 {c} 64 {d} Q33 {c} 34 {b}Z'
def sh(a=26,d=102):return shield.format(a=a,b=a+10,c=a+50,d=d)
def tornado(x,k):return ''.join(W(f'M{x-w*k} {y} Q{x} {y+9} {x+w*k} {y-2}',6) for y,w in((34,26),(50,20),(66,14),(82,8)))
def twin(x,f):return W(f'M{x-22} 26Q{x} 38 {x+22} 26C{x+30} 40 {x-26} 40 {x-15} 50Q{x} 58 {x+15} 49C{x+20} 62 {x-18} 62 {x-9} 72Q{x+2} 80 {x+9} 71C{x+12} 84 {x-6} 86 {x+f*4} 102',6)
K={
12:twin(42,-1)+twin(86,1),
13:W('M18 46h24M14 64h20M18 82h24',6)+wheel(80,64,27),
14:W('M64 100C24 100 22 34 62 30C100 28 104 74 72 78C50 80 46 54 64 54',7)+'<path d="M100 22l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" fill="#ffd45c" stroke="#1b1436" stroke-width="3"/>',
15:'<path d="M106 20L84 72 56 92 44 80 60 46Z" fill="url(#m)" '+S+'/><path d="M106 20L62 78M60 46l22 26" stroke="#fff" stroke-width="3" fill="none"/>'+W('M36 90L22 104M48 100l-8 8M26 78l-8 8',6),
16:'<path d="M64 96v14M50 112h28" stroke="#1b1436" stroke-width="13" stroke-linecap="round"/><path d="M64 96v14M50 112h28" stroke="#ffc845" stroke-width="7" stroke-linecap="round"/><ellipse cx="64" cy="58" rx="31" ry="41" fill="#ffc845" '+S+'/><ellipse cx="64" cy="58" rx="22" ry="32" fill="url(#m)" stroke="#1b1436" stroke-width="3.5"/><path d="M50 64L74 36M56 76L80 48" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="64" cy="16" r="6" fill="#ff4fa8" stroke="#1b1436" stroke-width="3.5"/>',
17:''.join(f'<path transform="translate({x} {y}) rotate({r}) scale({s})" d="M0-22L14-4 4 22-13 6Z" fill="url(#m)" {S}/>' for x,y,r,s in((34,34,20,.9),(70,30,-10,1.05),(100,44,25,.8),(46,72,-20,1.1),(84,76,12,1.25),(62,104,30,.7),(24,96,0,.6),(106,102,-15,.65))),
19:f'<path d="M20 84C10 34 70 4 108 44C78 28 46 44 44 82Z" fill="url(#m)" {S}/><path d="M28 72C28 42 60 26 88 32" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M78 56L106 64V84Q104 104 78 114Q52 104 50 84V64Z" fill="url(#m)" {S}/><path d="M78 66V102Q62 95 60 82V71Z" fill="#fff" fill-opacity=".45"/>',
24:W('M22 52h18M16 68h20M22 84h14',5)+rib('M48 98C40 70 78 74 66 48S88 22 104 34','#ff5fae',12)+'<path d="M104 34l-2-16 16 12z" fill="#ffc845" '+S+'/>',
25:rib('M20 78C34 30 60 30 64 64S98 100 108 46','#2fd0c8',11)+rib('M20 46C34 96 60 98 64 64S98 28 108 80','#ff5fae',11)+'<circle cx="64" cy="64" r="8" fill="#ffc845" stroke="#1b1436" stroke-width="4"/>',
26:''.join(rib(f'M30 98Q{30+(x-30)*.35} {98+(y-98)*.75} {x} {y}',c,9) for x,y,c in((32,24,'#ff5fae'),(60,24,'#2fd0c8'),(84,36,'#ff5fae'),(100,58,'#2fd0c8'),(106,86,'#ff5fae')))+'<circle cx="30" cy="98" r="10" fill="#ffc845" '+S+'/>',
33:W('M14 44h22M10 64h22M14 84h22',6)+f'<g transform="translate(14 0)"><path d="M34 64C34 26 92 22 100 64C92 106 34 102 34 64Z" fill="url(#g)" {S}/><path d="M50 40L66 64 50 88M72 34L88 64 72 94M36 64H98" fill="none" stroke="#1b1436" stroke-width="4" stroke-linejoin="round"/></g>',
34:f'<path d="M28 104V24h16v14h12V24h16v14h12V24h16v80Z" fill="url(#g)" {S}/><path d="M30 86h68M30 54h68" stroke="#8a5a14" stroke-width="3.500"/><circle cx="64" cy="70" r="15" fill="#fff6dc" stroke="#1b1436" stroke-width="4"/><path d="M64 61v9l7 4" fill="none" stroke="#1b1436" stroke-width="3.500" stroke-linecap="round"/>',
35:W('M18 100L44 70 62 88 78 62',5)+''.join(f'<rect x="-6" y="-31" width="12" height="13" rx="2" fill="#ffc845" stroke="#1b1436" stroke-width="4" transform="translate(84 44) rotate({i*45})"/>' for i in range(8))+f'<circle cx="84" cy="44" r="23" fill="url(#g)" {S}/><path transform="translate(84 45) scale(.36) translate(-64 -64)" d="{sh()}" fill="#fff6dc" stroke="#1b1436" stroke-width="9"/>'}
C={6:('#8d4be0','#1a0838'),4:('#2fbfae','#062a33'),5:('#8d55e0','#170a3a'),8:('#c23a86','#2a0a30'),11:('#b88426','#241539')}
sheet=Image.open(P).convert('RGBA')
for k,body in K.items():
    c,d=C[k//3]
    rays=''.join(f'<path d="M64 64L{64+math.cos(i*math.pi/6+.26)*100:.1f} {64+math.sin(i*math.pi/6+.26)*100:.1f}" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>' for i in range(12))
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="128" height="128"><defs><radialGradient id="b" r=".7"><stop offset="0" stop-color="{c}"/><stop offset=".45" stop-color="{c}" stop-opacity=".55"/><stop offset="1" stop-color="{d}"/></radialGradient><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="#ffe69a"/><stop offset="1" stop-color="#d28d22"/></linearGradient><linearGradient id="m" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#b487ff"/><stop offset=".75" stop-color="#b8fff0"/><stop offset="1" stop-color="#7a49d8"/></linearGradient></defs><rect width="128" height="128" fill="{d}"/><rect width="128" height="128" fill="url(#b)"/>{rays}{body}</svg>'
    im=Image.open(io.BytesIO(subprocess.run(['rsvg-convert'],input=svg.encode(),capture_output=True,check=True).stdout)).convert('RGBA')
    sheet.paste(im,(k*128,0))
sheet.save(P,quality=94,method=6)
o=Image.new('RGB',(128*9,256))
for i,k in enumerate([*K]):o.paste(sheet.crop((k*128,0,k*128+128,128)).convert('RGB'),(i%6*150,i//6*128))
o.crop((0,0,900,256)).resize((1800,512)).save('/tmp/ic/new.png')
