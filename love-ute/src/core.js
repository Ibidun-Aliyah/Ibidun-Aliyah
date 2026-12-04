/* ================= helpers ================= */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const add=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return key(d)};
const diff=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const today=()=>key(new Date());
const MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MONL=['January','February','March','April','May','June','July','August','September','October','November','December'];
const WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fmt=s=>{const d=parse(s);return MON[d.getMonth()]+' '+d.getDate()};
const fmtW=s=>{const d=parse(s);return WD[d.getDay()]+', '+MON[d.getMonth()]+' '+d.getDate()};
const fmtY=s=>{const d=parse(s);return MON[d.getMonth()]+' '+d.getDate()+', '+d.getFullYear()};
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const sd=a=>{if(a.length<2)return 0;const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
const pl=(n,w,ws)=>n+' '+(n===1?w:(ws||w+'s'));
const range=(a,b)=>{const r=[];for(let d=a;d<=b;d=add(d,1))r.push(d);return r};
const hsh=s=>{let h=0;for(const ch of s)h=(h*31+ch.charCodeAt(0))|0;return Math.abs(h)};
const rng=seed=>{let s=(seed%2147483646)+1;return()=>(s=s*16807%2147483647)/2147483647};
const pick=(a,r)=>a[Math.floor(r()*a.length)];

/* ================= log schema ================= */
const CATS=[
 {k:'flow',t:'Go With the Flow',one:true,opts:['spotting','light','medium','heavy']},
 {k:'pain',t:'Body Gossip: pain',opts:['cramps','headache','migraine','ovulation pain','tender breasts','lower back pain','joint pain']},
 {k:'mood',t:'Mood Ring',opts:['happy','calm','sensitive','sad','anxious','irritable','mood swings','low motivation']},
 {k:'energy',t:'Energy',one:true,opts:['exhausted','low','normal','high']},
 {k:'sleep',t:'Sleep',one:true,opts:['trouble sleeping','poor','okay','good']},
 {k:'digest',t:'Digestion',opts:['bloating','nausea','constipation','diarrhea','gas']},
 {k:'skin',t:'Skin',opts:['acne','oily','dry','good skin']},
 {k:'crave',t:'Cravings',opts:['sweet','salty','carbs','chocolate']},
 {k:'other',t:'Other symptoms',opts:['fatigue','dizziness','hot flashes','night sweats','brain fog','increased appetite']},
 {k:'sex',t:'Between the Sheets',opts:['protected sex','unprotected sex','masturbation','high sex drive','low sex drive'],v:1},
 {k:'fluid',t:'Discharge / cervical fluid',one:true,opts:['dry','sticky','creamy','watery','egg white','unusual'],f:1},
 {k:'opk',t:'Ovulation test',one:true,opts:['negative','positive'],f:1},
 {k:'preg',t:'Pregnancy test',one:true,opts:['negative','positive']},
 {k:'ex',t:'Exercise',opts:['walking','running','yoga','gym','cycling','swimming','dance']},
 {k:'meds',t:'Pill Pal: medication',opts:['painkiller','iron','vitamins','antibiotics','other']}
];
const SYMCATS=['pain','mood','digest','skin','crave','other'];
const CAT=Object.fromEntries(CATS.map(c=>[c.k,c]));
const BLEED=['light','medium','heavy'];
const CRAMPW=['none','barely there','mild','mild','noticeable','moderate','moderate','strong','severe','severe','worst ever'];

/* ================= state & storage ================= */
const LSK='period-app-v1';
const blank=()=>({v:2,setup:false,name:'',cycle:28,period:5,luteal:14,goal:'track',lmp:null,pill:{on:false,type:'21',start:null},rem:{period:true,fertile:true,pms:true,pill:true,log:false},units:{temp:'C',weight:'kg'},deviceOnly:false,pin:null,tags:[],logs:{},seed:null,demo:false,nudged:false,look:'art',cozy:false,cozyLook:'night',points:0,earned:{},letters:{},chat:[],chatDays:{},glow:[],doors:{},rs:{},stars:{},garden:[null,null,null,null,null,null],plays:0,sos:[],muslim:{on:false,madhhab:'hanafi',adj:0,birth:null,owed:0,qada:[],ghusl:[],tasbih:0,tday:null},updated:0});
const merge=x=>{const b=blank(),o=Object.assign(b,x||{});for(const k of ['pill','rem','units'])o[k]=Object.assign(blank()[k],(x&&x[k])||{});if(!Array.isArray(o.garden)||o.garden.length!==6)o.garden=blank().garden;o.muslim=Object.assign(blank().muslim,(x&&x.muslim)||{});return o};
let S=blank();
try{const t=localStorage.getItem(LSK);if(t)S=merge(JSON.parse(t))}catch(e){}
let docRef=null,saveT,busy=false,again=false;
function save(){S.updated=Date.now();try{localStorage.setItem(LSK,JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(flush,800);if(typeof scheduleNotifs==='function')scheduleNotifs()}
async function flush(){if(!docRef||S.deviceOnly)return;if(busy){again=true;return}busy=true;try{await docRef.set({json:JSON.stringify(S),updated:S.updated})}catch(e){}busy=false;if(again){again=false;flush()}}
async function dropRemote(){try{if(docRef)await docRef.delete()}catch(e){}}
const claudeApi={};
(async()=>{try{if(!window.claude||!window.claude.use)return;
 window.claude.use('sample').then(x=>{claudeApi.sample=x;if(view==='more'&&sub==='ask')render()}).catch(()=>{});
 window.claude.use('downloads').then(x=>claudeApi.dl=x).catch(()=>{});
 const [d,u]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);if(!d||!u)return;const id=await u.id();if(!id)return;
 docRef=d.collection('data/users/'+id).doc('periodapp');
 if(S.deviceOnly)return;
 const sn=await docRef.get(),x=sn.exists?sn.data():null;
 if(x&&typeof x.json==='string'&&(x.updated||0)>(S.updated||0)){S=merge(JSON.parse(x.json));try{localStorage.setItem(LSK,x.json)}catch(e){}boot()}else if(S.setup)flush();
}catch(e){}})();

/* ================= cycle engine ================= */
function periodsAll(){
 const ds=Object.keys(S.logs).filter(k=>BLEED.includes(S.logs[k].flow)).sort(),g=[];
 for(const d of ds){const l=g[g.length-1];if(l&&diff(l.end,d)<=2)l.end=d;else g.push({start:d,end:d})}
 if(S.seed&&!g.some(p=>Math.abs(diff(p.start,S.seed))<=12)){g.push({start:S.seed,end:add(S.seed,S.period-1),seed:true});g.sort((a,b)=>a.start<b.start?-1:1)}
 g.forEach(p=>p.len=diff(p.start,p.end)+1);return g;
}
function bbtShift(start,end){
 const ds=range(start,end).filter(d=>S.logs[d]&&+S.logs[d].bbt>0);if(ds.length<9)return null;
 const t=ds.map(d=>+S.logs[d].bbt),thr=S.units.temp==='F'?.18:.1,thr2=S.units.temp==='F'?.36:.2;
 for(let i=6;i+2<t.length;i++){const cl=Math.max(...t.slice(i-6,i));if(t[i]>cl&&t[i+1]>cl&&t[i+2]>cl&&(t[i+2]-cl>=thr2||(t[i]-cl>=thr&&t[i+1]-cl>=thr&&t[i+2]-cl>=thr)))return{ov:add(ds[i],-1),cover:cl,first:ds[i]}}
 return null;
}
function ovFromTests(start,end){const p=range(start,end).find(d=>S.logs[d]&&S.logs[d].opk==='positive');return p?add(p,1):null}
let _C=null,_CK='';
function C(){
 const ck=S.updated+'|'+today()+'|'+S.goal;if(_C&&_CK===ck)return _C;
 const T=today(),all=periodsAll().filter(p=>p.start<=T);
 const cycles=[];for(let i=0;i+1<all.length;i++){const len=diff(all[i].start,all[i+1].start);cycles.push({start:all[i].start,end:add(all[i+1].start,-1),len,plen:all[i].len,seed:all[i].seed})}
 const valid=cycles.filter(c=>c.len>=15&&c.len<=60).slice(-12),recent=valid.slice(-6).map(c=>c.len);
 const avg=recent.length?mean(recent):S.cycle,dev=recent.length>=2?sd(recent):2;
 const plens=all.slice(0,-1).filter(p=>!p.seed&&p.len<=12).map(p=>p.len).slice(-6);
 const avgP=plens.length?Math.round(mean(plens)):S.period;
 const r={T,all,cycles,valid,avg:Math.round(avg),dev,avgP,n:recent.length,last:all[all.length-1]||null};
 cycles.forEach(c=>{const tests=ovFromTests(c.start,c.end),b=bbtShift(c.start,c.end);c.ov=tests||(b&&b.ov)||null;c.ovSrc=tests?'test':b?'bbt':null;c.luteal=c.ov?diff(c.ov,add(c.end,1)):null});
 const lut=cycles.map(c=>c.luteal).filter(x=>x&&x>=8&&x<=18);r.luteal=lut.length>=2?Math.round(mean(lut.slice(-6))):S.luteal;
 if(!r.last){r.none=true;_C=r;_CK=ck;return r}
 const L=r.last;r.day=diff(L.start,T)+1;
 const ended=Object.keys(S.logs).some(k=>k>L.end&&k<=T&&S.logs[k].flow==='none');
 const tf=S.logs[T]&&S.logs[T].flow;
 r.inPeriod=!ended&&tf!=='none'&&(BLEED.includes(tf)||(r.day<=Math.max(avgP,L.len)&&diff(L.end,T)<=Math.max(1,avgP-L.len)));
 r.spread=Math.min(5,Math.max(1,Math.round(dev*(S.goal==='peri'?2:1))));
 r.next=add(L.start,r.avg);r.nextLo=add(r.next,-r.spread);r.nextHi=add(r.next,r.spread);r.late=diff(r.next,T);
 const curTests=ovFromTests(L.start,T),curB=bbtShift(L.start,T);
 r.ovConfirmed=curTests||(curB&&curB.ov)||null;r.ovSrc=curTests?'test':curB?'bbt':null;r.bbt=curB;
 r.ov=r.ovConfirmed||add(r.next,-r.luteal);
 if(r.ovConfirmed){r.next=add(r.ovConfirmed,r.luteal);r.nextLo=add(r.next,-1);r.nextHi=add(r.next,1);r.late=diff(r.next,T)}
 r.fertS=add(r.ov,-5);r.fertE=add(r.ov,1);r.pmsS=add(r.next,-5);r.pmsE=add(r.next,-1);
 r.pEnd=add(L.start,Math.max(avgP,L.len)-1);
 const dov=diff(r.ov,T);r.dov=dov;
 r.phase=r.inPeriod?'period':r.late>r.spread?'late':(T>=r.fertS&&T<=r.fertE)?'fertile':T<r.fertS?'follicular':(T>=r.pmsS?'pms':'luteal');
 r.fchance=r.inPeriod?'low':dov===-2||dov===-1?'peak':dov===0||dov===-3?'high':dov===-4||dov===-5?'medium':'low';
 const pred=new Set(),fer=new Set(),ovs=new Set(),pms=new Set();
 if(r.inPeriod)for(let d=add(T,1);d<=r.pEnd;d=add(d,1))pred.add(d);
 range(r.fertS,r.fertE).forEach(d=>fer.add(d));ovs.add(r.ov);range(r.pmsS,r.pmsE).forEach(d=>pms.add(d));
 const base=r.late>0?add(T,1):r.next;r.starts=[];r.ovList=[r.ov];
 for(let k=0;k<6;k++){const s=add(base,k*r.avg);r.starts.push(s);for(let i=0;i<avgP;i++)pred.add(add(s,i));if(S.goal!=='pregnant'){const o=add(s,r.avg-r.luteal);r.ovList.push(o);range(add(o,-5),add(o,1)).forEach(d=>fer.add(d));ovs.add(o);range(add(s,r.avg-5),add(s,r.avg-1)).forEach(d=>pms.add(d))}}
 cycles.forEach(c=>{const o=c.ov||add(c.end,-(r.luteal-1));if(o>c.start){range(add(o,-5),add(o,1)).forEach(d=>{if(d<=c.end)fer.add(d)});ovs.add(o)}});
 Object.assign(r,{pred,fer,ovs,pms});_C=r;_CK=ck;return r;
}
const PH={period:['Period','Shedding season'],follicular:['Follicular phase','Fresh start'],fertile:['Fertile window','Glow days'],luteal:['Luteal phase','Cozy season'],pms:['PMS window','Handle with care'],late:['Period late','Fashionably late']};

/* ================= patterns & flags ================= */
function patterns(c){
 const done=c.cycles.filter(x=>!x.seed&&x.len>=15&&x.len<=60).slice(-6);if(done.length<2)return[];
 const hits={},need=Math.max(2,Math.ceil(done.length*.5));
 done.forEach((cy,ci)=>{range(cy.start,cy.end).forEach(d=>{const l=S.logs[d];if(!l)return;const rel=diff(d,add(cy.end,1)),dc=diff(cy.start,d)+1;
  const push=id=>((hits[id]||(hits[id]={}))[ci]=(hits[id][ci]||[]).concat([{rel,dc}]));
  SYMCATS.forEach(k=>(l[k]||[]).forEach(v=>{if(!['happy','calm','good skin'].includes(v))push(k+':'+v)}));
  if(l.energy==='exhausted'||l.energy==='low')push('energy:low energy');
  if((+l.cramp||0)>=6)push('cramp:strong cramps')})});
 const out=[];
 for(const [id,byC] of Object.entries(hits)){
  const cs=Object.values(byC);if(cs.length<need)continue;
  const pre=cs.filter(a=>a.some(x=>x.rel>=1&&x.rel<=7)).length,per=cs.filter(a=>a.some(x=>x.dc<=5)).length,name=id.split(':')[1];
  if(pre>=need){const v=cs.flatMap(a=>a.filter(x=>x.rel>=1&&x.rel<=7).map(x=>x.rel));out.push({name,when:'pms',lo:Math.min(...v),hi:Math.max(...v),freq:pre,of:done.length})}
  else if(per>=need){const v=cs.flatMap(a=>a.filter(x=>x.dc<=5).map(x=>x.dc));out.push({name,when:'period',lo:Math.min(...v),hi:Math.max(...v),freq:per,of:done.length})}
 }
 return out.sort((a,b)=>b.freq/b.of-a.freq/a.of).slice(0,8);
}
function crampStats(c){
 const T=today(),ds=Object.keys(S.logs).filter(k=>diff(k,T)<=180&&(+S.logs[k].cramp||0)>0);
 const vals=ds.map(d=>+S.logs[d].cramp),sev=ds.filter(d=>+S.logs[d].cramp>=7);
 const byDay={};c.cycles.concat(c.last?[{start:c.last.start,end:T}]:[]).forEach(cy=>range(cy.start,cy.end).forEach(d=>{const v=+(S.logs[d]&&S.logs[d].cramp)||0;if(!v)return;const dc=diff(cy.start,d)+1;(byDay[dc]||(byDay[dc]=[])).push(v)}));
 const worst=ds.reduce((a,d)=>!a||+S.logs[d].cramp>+S.logs[a].cramp?d:a,null);
 const sevCycles=new Set(sev.map(d=>{const p=c.all.filter(x=>x.start<=d).pop();return p?p.start:d})).size;
 return{days:ds.length,avg:vals.length?mean(vals):0,sev:sev.length,sevCycles,worst,byDay};
}
function flags(c){
 const f=[],lens=c.valid.slice(-6).map(x=>x.len),pls=c.cycles.filter(x=>!x.seed).slice(-6).map(x=>x.plen),T=c.T;
 if(lens.length>=3){const v=Math.max(...lens)-Math.min(...lens);if(v>(S.goal==='peri'?14:7))f.push(['Cycle length varies a lot',`Your last ${lens.length} cycles ranged from ${Math.min(...lens)} to ${Math.max(...lens)} days. A difference of more than 7–9 days is called irregular. Stress, illness and travel can cause it, and so can PCOS or thyroid issues.`]);
  else f.push(['Cycle length is regular',`Your recent cycles vary by ${pl(v,'day')}, which is within the typical range.`,1]);
  const avg=mean(lens);if(avg<21)f.push(['Cycles are shorter than typical',`Your average is ${Math.round(avg)} days. Under 21 days is considered short for adults.`]);if(avg>35&&S.goal!=='peri')f.push(['Cycles are longer than typical',`Your average is ${Math.round(avg)} days. Over 35 days is considered long for adults.`])}
 if(pls.length>=2){const lp=pls.filter(x=>x>7).length;if(lp)f.push(['Long periods',`${pl(lp,'period')} lasted more than 7 days. Bleeding for over a week regularly is worth mentioning to a doctor.`])}
 const cs=crampStats(c);
 if(cs.sev>=3&&cs.sevCycles>=2)f.push(['Severe cramps keep coming back',`You logged cramps of 7/10 or worse on ${pl(cs.sev,'day')} across ${pl(cs.sevCycles,'cycle')} in the last 6 months. Period pain this strong isn't something you have to just live with. It can be a sign of endometriosis or adenomyosis, which are common and treatable. Your doctor report includes these numbers.`]);
 const heavy=Object.keys(S.logs).filter(k=>diff(k,T)<=180&&S.logs[k].flow==='heavy');
 if(c.cycles.length>=2){const perC=heavy.length/Math.min(6,Math.max(1,c.cycles.filter(x=>!x.seed).length));if(perC>=3)f.push(['Frequent heavy flow',`About ${Math.round(perC)} heavy days per period. If you soak a pad or tampon every 1–2 hours, pass large clots, or feel tired and dizzy, ask a doctor about heavy bleeding and iron.`])}
 const spot=Object.keys(S.logs).filter(k=>diff(k,T)<=180&&S.logs[k].flow==='spotting'&&!c.all.some(p=>k>=add(p.start,-2)&&k<=add(p.end,2)));
 if(spot.length>=3)f.push(['Spotting between periods',`Spotting outside your period on ${pl(spot.length,'day')} in the last 6 months. Occasional spotting can be normal, but frequent spotting is worth checking.`]);
 if(c.last&&c.phase==='late'&&c.day-1>=60)f.push(['No period for a long time',`It's been ${c.day-1} days since your last period started. If you're not pregnant, breastfeeding or in perimenopause, that's worth checking with a doctor.`]);
 return f;
}
function symptomWarnings(c){if(c.none||S.goal==='pregnant')return[];return patterns(c).filter(p=>{if(p.when==='pms'){const a=add(c.next,-p.hi),b=add(c.next,-p.lo);return c.T<=b&&diff(c.T,a)<=4}return p.when==='period'&&diff(c.T,c.next)<=3&&diff(c.T,c.next)>=0}).map(p=>p.name)}

/* ================= points, toast, sheets ================= */
function earn(k,n,why){if(S.earned[k])return false;S.earned[k]=1;S.points+=n;toast('+'+n+' Period Points'+(why?' · '+why:''));return true}
let toastT,undoFn=null;
function toast(t,undo){const e=$('#toast');undoFn=undo||null;e.innerHTML=esc(t)+(undo?'<button id="undo">Undo</button>':'');e.style.pointerEvents=undo?'auto':'none';e.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{e.hidden=true;undoFn=null},undo?5000:2400)}
const snap=d=>{const o=S.logs[d]?JSON.parse(JSON.stringify(S.logs[d])):null;return()=>{if(o)S.logs[d]=o;else delete S.logs[d];save();render()}};
let sheetCleanup=null;
function openSheet(title,html,mount){if(sheetCleanup){sheetCleanup();sheetCleanup=null}const s=$('#sheet'),st=$('#sheetw').hidden?0:s.scrollTop;s.innerHTML=`<div class="grab"></div><div class="sh"><h2>${title}</h2><button class="ib" data-act="close" aria-label="Close">✕</button></div>${html}`;$('#sheetw').hidden=false;s.scrollTop=st;if(mount)sheetCleanup=mount(s)||null}
function closeSheet(){if(sheetCleanup){sheetCleanup();sheetCleanup=null}$('#sheetw').hidden=true;logDate=null;render()}
const lg=d=>S.logs[d]||(S.logs[d]={});
function clean(d){const l=S.logs[d];if(!l)return;for(const k of Object.keys(l)){const v=l[k];if(v===''||v==null||v===false||v===0||(Array.isArray(v)&&!v.length))delete l[k]}if(!Object.keys(l).length)delete S.logs[d]}
function afterLog(d){clean(d);if(S.logs[d])earn('log:'+d,5,'logged a day');save()}
