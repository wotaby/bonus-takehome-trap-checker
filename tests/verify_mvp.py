import json, math, os, re, subprocess, sys
from decimal import Decimal, ROUND_HALF_UP
D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def rhu(x): return int(Decimal(str(x)).quantize(Decimal('1'), rounding=ROUND_HALF_UP))
KOU=[(0,[82,107,143,181,218,251,284,317]),(2.042,[94,250,276,300,300,304,343,383]),(4.084,[260,289,321,354,387,412,438,463]),(6.126,[309,346,377,405,431,457,483,508]),(8.168,[342,373,400,424,452,479,505,529]),(10.21,[372,401,426,452,477,503,527,552]),(12.252,[402,430,457,484,509,531,553,578]),(14.294,[433,463,492,517,540,564,589,614]),(16.336,[520,520,525,550,577,604,630,657]),(18.378,[605,621,636,651,666,681,697,708]),(20.42,[684,705,728,751,774,798,821,845]),(22.462,[715,739,764,788,813,838,862,887]),(24.504,[752,778,804,830,856,881,907,933]),(26.546,[795,821,848,876,903,930,957,985]),(28.588,[854,882,910,938,966,994,1022,1051]),(30.63,[922,952,983,1013,1044,1074,1104,1135]),(32.672,[1318,1342,1367,1391,1416,1440,1464,1489]),(35.735,[1521,1526,1526,1538,1555,1555,1555,1583]),(38.798,[2621,2645,2669,2693,2716,2740,2764,2788]),(41.861,[3495,3527,3559,3590,3622,3654,3685,3717])]
OTSU=[(10.21,224),(20.42,295),(30.63,527),(38.798,1118)]
def rate(prev,deps,col):
    k=Decimal(prev)/1000
    if col=='otsu':
        for r,l in OTSU:
            if k<l: return Decimal(str(r))
        return Decimal('45.945')
    for r,l in KOU:
        if k<l[min(7,deps)]: return Decimal(str(r))
    return Decimal('45.945')
def calc(p,mid=False):
    std=math.floor(p['bonus']/1000)*1000; sh=min(std,max(0,5730000-p['prevBonusYtd'])); sp=min(std,1500000)
    s=lambda b,pct: rhu(Decimal(b)*Decimal(str(pct))/Decimal(200))
    h=c=ca=pe=0
    if not mid:
        h=s(sh,p['healthRate']);c=s(sh,p['childRate']);ca=s(sh,p['careRate']) if p['isCare'] else 0;pe=s(sp,p['pensionRate'])
    em=rhu(Decimal(p['bonus'])*Decimal(str(p['empRate']))/Decimal(100)); soc=h+c+ca+pe+em; tx=max(0,p['bonus']-soc)
    r=rate(p['prevTaxableSalary'],p['deps'],p['column']); wh=math.floor(Decimal(tx)*r/100)
    return dict(stdHealth=sh,stdPension=sp,social=soc,taxable=tx,rate=float(r),tax=wh,net=p['bonus']-soc-wh,ten=(p['prevTaxableSalary']<=0 or tx>p['prevTaxableSalary']*10),resident=rhu(Decimal(tx)*Decimal('0.1')))
ok=True
for case in json.load(open(os.path.join(D,'tests/cases.json'))):
    p=case['p'];e=case['exp'];g=calc(p)
    if 'diff' in e:
        b=calc(p,True); g.update(B_social=b['social'],B_taxable=b['taxable'],B_tax=b['tax'],B_net=b['net'],diff=b['net']-g['net'])
    bad=[k for k in e if g[k]!=e[k]]
    print(case['id'],'PASS(python)' if not bad else 'FAIL '+str(bad)); ok&=not bad
js="""const C=require('./calc.js');let bad=0;for(const c of require('./tests/cases.json')){const r=C.calc(c.p),e=c.exp;const g={stdHealth:r.stdHealth,stdPension:r.stdPension,social:r.totalSocial,taxable:r.taxable,rate:r.rate,tax:r.withholding,net:r.net,ten:r.tenTimesAlert};if(e.resident)g.resident=r.residentEst;
if(e.diff!==undefined){const k=C.compare(c.p);Object.assign(g,{B_social:k.B.totalSocial,B_taxable:k.B.taxable,B_tax:k.B.withholding,B_net:k.B.net,diff:k.diff});}
for(const k of Object.keys(e))if(g[k]!==e[k]){bad++;console.log('JS FAIL',c.id,k,g[k],e[k])}}
const t21=new Set();process.exit(bad?1:0)"""
r=subprocess.run(['node','-e',js],cwd=D); print('JS calc.js vs cases:','PASS' if r.returncode==0 else 'FAIL'); ok&=r.returncode==0
src=open(os.path.join(D,'calc.js'),encoding='utf-8').read()
n_rates=len(re.findall(r'^\s*(?:\[\d+, \[|\[0, \[)',src,re.M))+0
rates=set(re.findall(r'\[(\d+), \[',src)); print('kou rate rows (excl 45.945):',len(rates),'+1 =',len(rates)+1,'steps'); ok&=(len(rates)+1==21)
html=open(os.path.join(D,'index.html'),encoding='utf-8').read()+open(os.path.join(D,'app.js'),encoding='utf-8').read()
chk={'badge':'参考目安（2026年12月時点・令和8年度基準）' in html,'note link':'https://note.com/wotaby' in html,'amazon tag':'henachokoo09-22' in html,'ls key':'bonus_takehome_trap_checker_v1' in html,
 'no a8':'a8sns' not in html and 'px.a8.net' not in html,'no x/hatena':not re.search(r'twitter\.com|x\.com|hatenablog',html),'no old url':'henachokoo.github' not in html,'disclaimer':'免責' in html,
 'sources':all(s in html for s in ['国税庁','協会けんぽ','厚生労働省','日本年金機構'])}
for k,v in chk.items(): print('static',k,'PASS' if v else 'FAIL'); ok&=v
print('ALL PASS' if ok else 'SOME FAIL'); sys.exit(0 if ok else 1)
