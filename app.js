(function(){'use strict';
var KEY='bonus_takehome_trap_checker_v1';
var F=[
['A','bonus','賞与支給額（額面・円）',600000,0],
['A','prevTaxableSalary','前月の社会保険料等控除後の給与等（円）',250000,0],
['A','deps','扶養親族等の数（0〜7人以上）',0,0,{0:'0人',1:'1人',2:'2人',3:'3人',4:'4人',5:'5人',6:'6人',7:'7人以上'}],
['A','column','扶養控除等申告書の提出',"kou",0,{kou:'提出あり（甲欄）',otsu:'提出なし（乙欄）'}],
['A','isCare','年齢区分（介護保険）',"0",0,{"0":'40歳未満／65歳以上（介護なし）',"1":'40〜64歳（介護保険あり）'}],
['A','prevBonusYtd','今年度（4月〜）の既支給賞与累計額（円）',0,0],
['B','healthRate','健康保険料率（%）',9.85,1],['B','childRate','子ども・子育て支援金率（%）',0.23,1],
['B','careRate','介護保険料率（%・40〜64歳）',1.62,1],['B','pensionRate','厚生年金保険料率（%）',18.3,1],
['B','empRate','雇用保険料率・労働者負担（%・一般0.5／建設農林等0.6）',0.5,1]];
var st={};F.forEach(function(f){st[f[1]]=f[3];});
try{var s=JSON.parse(localStorage.getItem(KEY)||'null');if(s){Object.keys(st).forEach(function(k){if(k in s)st[k]=s[k];});}}catch(e){}
var midInit=false;try{var s2=JSON.parse(localStorage.getItem(KEY)||'null');midInit=!!(s2&&s2.__mid);}catch(e){}
function build(){F.forEach(function(f){var box=document.getElementById(f[0]==='A'?'secA':'secB');var l=document.createElement('label');l.textContent=f[2];
 if(f[4]){var b=document.createElement('span');b.className='badge';b.textContent='参考目安（2026年12月時点・令和8年度基準）';l.appendChild(b);}
 var el;if(f[5]){el=document.createElement('select');Object.keys(f[5]).forEach(function(k){var o=document.createElement('option');o.value=k;o.textContent=f[5][k];el.appendChild(o);});}
 else{el=document.createElement('input');el.type='number';el.inputMode='decimal';el.step='any';el.min='0';}
 el.id=f[1];el.value=st[f[1]];el.addEventListener('input',render);l.appendChild(el);box.appendChild(l);});
 var m=document.getElementById('midResign');m.checked=midInit;m.addEventListener('change',render);}
function read(){var p={};F.forEach(function(f){var v=document.getElementById(f[1]).value;
 if(f[1]==='column')p.column=v;else if(f[1]==='isCare')p.isCare=v==='1';else{var n=parseFloat(v);p[f[1]]=isFinite(n)&&n>=0?n:0;}});
 p.midMonthResign=document.getElementById('midResign').checked;return p;}
function yen(n){return n.toLocaleString('ja-JP')+'円';}
function T(id,v){document.getElementById(id).textContent=v;}
function render(){var p=read();var r=Calc.calc(p),c=Calc.compare(p);
 T('rBonus',yen(p.bonus));T('rStd',yen(r.stdHealth)+' / '+yen(r.stdPension));T('rSocial',yen(r.totalSocial));T('rTaxable',yen(r.taxable));
 T('rRate',r.rate.toFixed(3)+'%');T('rTax',yen(r.withholding));T('rNet',yen(r.net));T('rEff',r.effective.toFixed(2)+'%');T('rRes',yen(r.residentEst));
 T('cA',yen(c.A.net));T('cB',yen(c.B.net));T('cD',(c.diff>=0?'+':'')+yen(c.diff));
 var max=Math.max(c.A.net,c.B.net,1),w=230;
 document.getElementById('chart').innerHTML='<text x="2" y="16" font-size="11" fill="#1b2a41">A</text><rect x="20" y="4" width="'+Math.round(c.A.net/max*w)+'" height="18" fill="#456"/>'+
 '<text x="2" y="50" font-size="11" fill="#1b2a41">B</text><rect x="20" y="38" width="'+Math.round(c.B.net/max*w)+'" height="18" fill="#2e8b57"/>';
 var W=[];
 if(r.tenTimesAlert)W.push('① 前月給与が0円、または賞与（社保控除後）が前月給与の10倍超です。算出率表ではなく「月額表」で源泉徴収する特例計算になるため、この税額は目安です。');
 if(p.prevBonusYtd+r.stdBase>5730000||r.stdBase>1500000)W.push('② 標準賞与額の上限（厚生年金は1回150万円・健康保険は年度累計573万円）に達しています。上限超過分には保険料がかかりません。');
 W.push('③ 賞与月に月末より前で退職すると当月賞与の健保・厚年が免除されますが、就業規則の月末在籍要件や、同月内に転職しない場合の国保・国民年金への切替負担、将来の厚生年金期間への影響も確認してください。');
 W.push('④ 賞与からは住民税は天引きされませんが、翌年6月以降の住民税に約'+yen(r.residentEst)+'（課税対象賞与×10%の目安）加算されます。');
 W.push('⑤ 令和9年（2027年）1月分以後は防衛特別所得税の導入により源泉税率が改定される予定です。最新の算出率表を確認してください。');
 var w2=document.getElementById('warn');w2.innerHTML='';W.forEach(function(t){var e=document.createElement('p');e.textContent=t;w2.appendChild(e);});
 try{var o=Object.assign({},p);o.__mid=p.midMonthResign;localStorage.setItem(KEY,JSON.stringify({bonus:p.bonus,prevTaxableSalary:p.prevTaxableSalary,deps:p.deps,column:p.column,isCare:p.isCare?'1':'0',prevBonusYtd:p.prevBonusYtd,healthRate:p.healthRate,childRate:p.childRate,careRate:p.careRate,pensionRate:p.pensionRate,empRate:p.empRate,__mid:p.midMonthResign}));}catch(e){}}
build();render();
document.getElementById('reset').addEventListener('click',function(){F.forEach(function(f){document.getElementById(f[1]).value=f[3];});document.getElementById('midResign').checked=false;try{localStorage.removeItem(KEY);}catch(e){}render();});
document.getElementById('copy').addEventListener('click',function(){var t=document.getElementById('cl').textContent;var d=function(){T('copied','コピーしました');};
 if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(d,d);}else d();});
})();
