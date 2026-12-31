# รวมช่องภาพของฮีโร่ทุกตัว (นอกจาก Kiran) → public/js/hero-clips.js
import json
J=lambda x:json.dumps(x,separators=(',',':'))
def seq(D):
    a=[0]
    for d in D:a.append(a[-1]+d)
    return a
s=json.load(open('/tmp/mm/senna.json'));v=json.load(open('/tmp/mm/voss.json'));vA=seq([4,8,14,4,10,10,12,8]);v1=seq([4,8,18,4,14,24,18,8]);v2=seq([4,8,10,8,14,34,10,8]);v3=seq([4,10,10,14,10,16,12,10,8,12,14,6,24,16,12,8]);print('voss',vA,v1,v2,v3);s0=json.load(open('/tmp/mm/ashen.json'));sA=seq([4,8,14,4,10,10,12,8]);s1=seq([4,8,8,14,10,18,20,8]);s3=seq([4,14,12,14,10,16,12,10,8,14,14,8,24,26,14,8]);s2=seq([4,10,14,10,10,32,10,8]);print('ashen',sA,s1,s2,s3);p0=json.load(open('/tmp/mm/pico.json'));pA=seq([4,8,14,4,10,10,12,8]);p1=seq([4,10,10,18,8,18,14,8]);p2=seq([4,10,14,18,8,30,10,8]);p3=seq([4,10,10,12,14,20,12,8,6,8,14,5,22,14,16,8]);print('pico',pA,p1,p2,p3);y0=json.load(open('/tmp/mm/veyra.json'));yA=seq([4,8,14,4,10,10,12,8]);y1=seq([4,10,12,8,14,20,14,8]);y2=seq([4,10,14,10,12,32,10,8]);y3=seq([4,12,12,10,12,12,14,8,10,14,14,8,26,12,14,8]);print('veyra',yA,y1,y2,y3);i0=json.load(open('/tmp/mm/sile.json'));iA=seq([4,8,14,4,10,10,12,8]);i1=seq([4,10,12,18,10,16,22,10]);i2=seq([4,12,10,14,10,24,16,8]);o0=json.load(open('/tmp/mm/oren.json'));o1=seq([4,12,12,10,14,20,20,10]);i3=seq([4,14,12,12,14,12,20,8,10,14,16,8,28,12,16,10]);print('sile ult',i3);o3=seq([4,14,14,10,12,14,20,8,10,14,16,10,28,12,16,10]);print('oren ult',o3);o2=seq([4,12,8,8,10,22,16,8]);print('sile',iA,i1,i2,'oren',o1);M=lambda n:f"'assets/story/models/{n}.webp?v=1'";U=.605
aA=seq([4,6,14,4,10,10,14,8]);q=[0,1,2,3,2,3,4,5,6,7];a1=seq([4,20,4,4,4,4,12,10,34,8]);H=[aA[4]+18,aA[4]+26];H1=[a1[7]+18,a1[7]+27,a1[7]+36];a2=seq([4,12,20,10,14,34,10,8]);q3=[0,1,2,3,4,5,6,7,8,9,10,9,10,11,12,13,14,15];a3=seq([4,14,20,8,10,8,12,8,7,10,5,5,5,14,6,16,30,8]);MV=[[0,0,0],[84,0,0],[91,25,60],[101,40,130],[116,45,165],[130,45,188],[136,70,0]];H3=[a3[15]+14,a3[15]+26,a3[15]+38];print('ult',a3,H3);print('s2',a2);print('atk',aA,H,'s1',a1,H1)
open('/home/claude/allwt/public/js/hero-clips.js','w').write(f"""// ท่าเคลื่อนไหวของฮีโร่ที่ใช้แผ่นภาพใหม่ (สร้างด้วย stage/heroclips.py) · รูปแบบเดียวกับ kiran-clip.js · เลขหน้า = ลำดับฮีโร่
// shot = จังหวะที่ปล่อยของออกจากมือ (ฮีโร่ตีไกล)
const HERO_CLIPS = {{
  13: {{ // Senna
    Idle: {{ src: {M('senna-idle')}, unit: {U}, step: 4, cells: {J(s['Idle'])} }},
    Walk: {{ src: {M('senna-walk')}, unit: {U}, step: 7, cells: {J(s['Walk'])} }},
    Run: {{ src: {M('senna-walk')}, unit: {U}, step: 5, cells: {J(s['Walk'])} }},
    Hit: {{ src: {M('senna-hit')}, unit: {U}, at: [0,3,14,25], len: 36, cells: {J(s['Hit'])} }},
    Death: {{ src: {M('senna-death')}, unit: {U}, at: [0,4,10,17,25,32,39,46], len: 96, cells: {J(s['Death'])} }},
    Attack: {{ src: {M('senna-attack')}, unit: {U}, at: {J(aA[:-1])}, len: {aA[-1]}, hits: {J(H)}, hx: 560, hy: [230, 230], fx: 1, shot: {aA[4]}, cells: {J(s['Attack'])} }},
    Skill2: {{ src: {M('senna-skill2')}, unit: {U}, at: {J(a2[:-1])}, len: {a2[-1]}, hits: [], hx: 560, hy: [], fx: 1, cells: {J(s['Skill2'])} }},
    Ultimate: {{ src: {M('senna-ult')}, unit: {U}, at: {J(a3[:-1])}, len: {a3[-1]}, hits: {J(H3)}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {a3[15]}, cast: {a3[15]+4}, move: {J(MV)}, cells: {J([s['Ultimate'][i] for i in q3])} }},
    Skill1: {{ src: {M('senna-skill1')}, unit: {U}, at: {J(a1[:-1])}, len: {a1[-1]}, hits: {J(H1)}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {a1[7]}, cells: {J([s['Skill1'][i] for i in q])} }}
  }},
  14: {{ // Voss
    Idle: {{ src: {M('voss-idle')}, unit: {U}, step: 4, cells: {J(v['Idle'])} }},
    Walk: {{ src: {M('voss-walk')}, unit: {U}, step: 8, cells: {J(v['Walk'])} }},
    Run: {{ src: {M('voss-walk')}, unit: {U}, step: 5, cells: {J(v['Walk'])} }},
    Hit: {{ src: {M('voss-hit')}, unit: {U}, at: [0,3,14,25], len: 36, cells: {J(v['Hit'])} }},
    Death: {{ src: {M('voss-death')}, unit: {U}, at: [0,4,10,17,25,32,39,46], len: 96, cells: {J(v['Death'])} }},
    Attack: {{ src: {M('voss-attack')}, unit: {U}, at: {J(vA[:-1])}, len: {vA[-1]}, hits: [50], hx: 560, hy: [230], fx: 1, shot: 30, cells: {J(v['Attack'])} }},
    Skill2: {{ src: {M('voss-skill2')}, unit: {U}, at: {J(v2[:-1])}, len: {v2[-1]}, hits: [], hx: 560, hy: [], fx: 1, cast: {v2[5]+4}, cells: {J(v['Skill2'])} }},
    Ultimate: {{ src: {M('voss-ult')}, unit: {U}, at: {J(v3[:-1])}, len: {v3[-1]}, hits: {J([v3[12]+16,v3[12]+30,v3[12]+44])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {v3[12]}, move: {J([[0,0,0],[v3[8],0,0],[v3[9],15,100],[v3[10],35,180],[v3[11],55,200],[v3[12],72,0],[v3[14],72,0],[v3[15],0,0]])}, cells: {J(v['Ultimate'])} }},
    Skill1: {{ src: {M('voss-skill1')}, unit: {U}, at: {J(v1[:-1])}, len: {v1[-1]}, hits: [48,61,74], hx: 560, hy: [230, 230, 230], fx: 1, shot: {v1[4]}, cells: {J(v['Skill1'])} }}
  }},
  10: {{ // Ashen (orb = ตำแหน่งดวงอาทิตย์เหนือมือ)
    Idle: {{ src: {M('ashen-idle')}, unit: {U}, step: 4, orb: {J(s0['orbI'])}, cells: {J(s0['Idle'])} }},
    Walk: {{ src: {M('ashen-walk')}, unit: {U}, step: 7, orb: {J(s0['orbW'])}, cells: {J(s0['Walk'])} }},
    Run: {{ src: {M('ashen-walk')}, unit: {U}, step: 5, orb: {J(s0['orbW'])}, cells: {J(s0['Walk'])} }},
    Hit: {{ src: {M('ashen-hit')}, unit: {U}, at: [0,3,14,25], len: 36, orb: 1, cells: {J(s0['Hit'])} }},
    Death: {{ src: {M('ashen-death')}, unit: {U}, at: [0,4,10,17,25,32,39,46], len: 96, orb: 1, cells: {J(s0['Death'])} }},
    Attack: {{ src: {M('ashen-attack')}, unit: {U}, at: {J(sA[:-1])}, len: {sA[-1]}, hits: [50], hx: 560, hy: [230], fx: 1, shot: {sA[4]}, cells: {J(s0['Attack'])} }},
    Ultimate: {{ src: {M('ashen-ult')}, unit: {U}, at: {J(s3[:-1])}, len: {s3[-1]}, hits: {J([s3[12]+18,s3[12]+32,s3[12]+44])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {s3[12]}, move: {J([[0,0,0],[s3[8],0,0],[s3[9],8,70],[s3[10],16,120],[s3[12],24,140],[s3[13]-5,34,120],[s3[13]+1,46,0],[s3[14],46,0],[s3[15]+2,0,0]])}, cells: {J(s0['Ultimate'])} }},
    Skill2: {{ src: {M('ashen-skill2')}, unit: {U}, at: {J(s2[:-1])}, len: {s2[-1]}, hits: [], hx: 560, hy: [], fx: 1, cast: {s2[5]+4}, cells: {J(s0['Skill2'])} }},
    Skill1: {{ src: {M('ashen-skill1')}, unit: {U}, at: {J(s1[:-1])}, len: {s1[-1]}, hits: [58,71,84], hx: 560, hy: [230, 230, 230], fx: 1, shot: {s1[5]}, cells: {J(s0['Skill1'])} }}
  }},
  12: {{ // Pico (orb = นกฮูกบินข้างตัว)
    Idle: {{ src: {M('pico-idle')}, unit: {U}, step: 4, orb: 1, cells: {J(p0['Idle'])} }},
    Walk: {{ src: {M('pico-walk')}, unit: {U}, step: 6, orb: 1, cells: {J(p0['Walk'])} }},
    Run: {{ src: {M('pico-walk')}, unit: {U}, step: 5, orb: 1, cells: {J(p0['Walk'])} }},
    Hit: {{ src: {M('pico-hit')}, unit: {U}, at: [0,3,14,25], len: 36, orb: 1, cells: {J(p0['Hit'])} }},
    Death: {{ src: {M('pico-death')}, unit: {U}, at: [0,4,10,17,25,32,39,46], len: 96, orb: 1, cells: {J(p0['Death'])} }},
    Attack: {{ src: {M('pico-attack')}, unit: {U}, at: {J(pA[:-1])}, len: {pA[-1]}, hits: [50], hx: 560, hy: [230], fx: 1, shot: {pA[4]}, cells: {J(p0['Attack'])} }},
    Ultimate: {{ src: {M('pico-ult')}, unit: {U}, at: {J(p3[:-1])}, len: {p3[-1]}, hits: {J([p3[12]+16,p3[12]+30,p3[12]+44])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {p3[12]}, move: {J([[0,0,0],[p3[8],0,0],[p3[9],15,90],[p3[10],35,185],[p3[11],55,205],[p3[12],72,0],[p3[14],72,0],[p3[15],0,0]])}, cells: {J(p0['Ultimate'])} }},
    Skill2: {{ src: {M('pico-skill2')}, unit: {U}, at: {J(p2[:-1])}, len: {p2[-1]}, hits: [], hx: 560, hy: [], fx: 1, cast: {p2[5]+4}, cells: {J(p0['Skill2'])} }},
    Skill1: {{ src: {M('pico-skill1')}, unit: {U}, at: {J(p1[:-1])}, len: {p1[-1]}, hits: {J([p1[5]+12,p1[5]+26,p1[5]+40])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {p1[5]}, cells: {J(p0['Skill1'])} }}
  }},
  5: {{ // Veyra (orb = เศษแก้วลอยข้างกระจก)
    Idle: {{ src: {M('veyra-idle')}, unit: {U}, step: 4, orb: 1, cells: {J(y0['Idle'])} }},
    Walk: {{ src: {M('veyra-walk')}, unit: {U}, step: 7, orb: 1, cells: {J(y0['Walk'])} }},
    Run: {{ src: {M('veyra-walk')}, unit: {U}, step: 5, orb: 1, cells: {J(y0['Walk'])} }},
    Ultimate: {{ src: {M('veyra-ult')}, unit: {U}, at: {J(y3[:-1])}, len: {y3[-1]}, hits: {J([y3[12]+16,y3[12]+30,y3[12]+44])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {y3[12]}, move: {J([[0,0,0],[y3[8],0,0],[y3[9],8,70],[y3[10],16,120],[y3[12],26,140],[y3[13]-5,30,125],[y3[13]+3,34,0],[y3[15],34,0],[y3[16],0,0]])}, cells: {J(y0['Ultimate'])} }},
    Hit: {{ src: {M('veyra-hit')}, unit: {U}, at: [0,3,14,25], len: 36, orb: 1, cells: {J(y0['Hit'])} }},
    Death: {{ src: {M('veyra-death')}, unit: {U}, at: [0,4,10,17,25,32,39,46], len: 96, orb: 1, cells: {J(y0['Death'])} }},
    Skill2: {{ src: {M('veyra-skill2')}, unit: {U}, at: {J(y2[:-1])}, len: {y2[-1]}, hits: [], hx: 560, hy: [], fx: 1, cast: {y2[5]+4}, cells: {J(y0['Skill2'])} }},
    Attack: {{ src: {M('veyra-attack')}, unit: {U}, at: {J(yA[:-1])}, len: {yA[-1]}, hits: [50], hx: 560, hy: [230], fx: 1, shot: {yA[4]}, cells: {J(y0['Attack'])} }},
    Skill1: {{ src: {M('veyra-skill1')}, unit: {U}, at: {J(y1[:-1])}, len: {y1[-1]}, hits: {J([y1[5]+14,y1[5]+28,y1[5]+42])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {y1[5]}, cells: {J(y0['Skill1'])} }}
  }},
  9: {{ // Sile (orb = ผีเสื้อเกาะปลายนิ้ว)
    Idle: {{ src: {M('sile-idle')}, unit: {U}, step: 4, orb: {J(i0['orbI'])}, cells: {J(i0['Idle'])} }},
    Walk: {{ src: {M('sile-walk')}, unit: {U}, step: 7, orb: {J(i0['orbW'])}, cells: {J(i0['Walk'])} }},
    Run: {{ src: {M('sile-walk')}, unit: {U}, step: 5, orb: {J(i0['orbW'])}, cells: {J(i0['Walk'])} }},
    Attack: {{ src: {M('sile-attack')}, unit: {U}, at: {J(iA[:-1])}, len: {iA[-1]}, hits: [50], hx: 560, hy: [230], fx: 1, shot: {iA[4]}, cells: {J(i0['Attack'])} }},
    Skill1: {{ src: {M('sile-skill1')}, unit: {U}, at: {J(i1[:-1])}, len: {i1[-1]}, hits: {J([i1[5]+12,i1[5]+26,i1[5]+40])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {i1[5]}, cells: {J(i0['Skill1'])} }},
    Skill2: {{ src: {M('sile-skill2')}, unit: {U}, at: {J(i2[:-1])}, len: {i2[-1]}, hits: {J([i2[4]+18,i2[4]+32])}, hx: 560, hy: [230, 230], fx: 1, shot: {i2[4]+2}, cells: {J(i0['Skill2'])} }},
    Ultimate: {{ src: {M('sile-ult')}, unit: {U}, at: {J(i3[:-1])}, len: {i3[-1]}, hits: {J([i3[12]+16,i3[12]+30,i3[12]+44])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {i3[12]}, move: {J([[0,0,0],[i3[8],0,0],[i3[9],10,80],[i3[10],18,130],[i3[12],28,145],[i3[13]-5,34,125],[i3[13]+3,38,0],[i3[15],38,0],[i3[16],0,0]])}, cells: {J(i0['Ultimate'])} }}
  }},
  2: {{ // Oren (orb = กระเรียนลอยเหนือฝ่ามือ)
    Idle: {{ src: {M('oren-idle')}, unit: {U}, step: 4, orb: {J(o0['orbI'])}, cells: {J(o0['Idle'])} }},
    Walk: {{ src: {M('oren-walk')}, unit: {U}, step: 7, orb: {J(o0['orbW'])}, cells: {J(o0['Walk'])} }},
    Run: {{ src: {M('oren-walk')}, unit: {U}, step: 5, orb: {J(o0['orbW'])}, cells: {J(o0['Walk'])} }},
    Attack: {{ src: {M('oren-attack')}, unit: {U}, at: {J(iA[:-1])}, len: {iA[-1]}, hits: [50], hx: 560, hy: [230], fx: 1, shot: {iA[4]}, cells: {J(o0['Attack'])} }},
    Skill1: {{ src: {M('oren-skill1').replace('v=1','v=2')}, unit: {U}, at: {J(o1[:-1])}, len: {o1[-1]}, hits: {J([o1[5]+12,o1[5]+26,o1[5]+40])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {o1[5]}, cells: {J(o0['Skill1'])} }},
    Skill2: {{ src: {M('oren-skill2')}, unit: {U}, at: {J(o2[:-1])}, len: {o2[-1]}, hits: {J([o2[5]+14,o2[5]+28])}, hx: 560, hy: [230, 230], fx: 1, shot: {o2[5]}, cells: {J(o0['Skill2'])} }},
    Ultimate: {{ src: {M('oren-ult')}, unit: {U}, at: {J(o3[:-1])}, len: {o3[-1]}, hits: {J([o3[12]+16,o3[12]+30,o3[12]+44])}, hx: 560, hy: [230, 230, 230], fx: 1, shot: {o3[12]}, move: {J([[0,0,0],[o3[8],0,0],[o3[9],10,85],[o3[10],18,140],[o3[12],26,155],[o3[13]-5,32,135],[o3[13]+3,36,0],[o3[15],36,0],[o3[16],0,0]])}, cells: {J(o0['Ultimate'])} }}
  }}
}}
""")
