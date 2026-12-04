/* ================= Muslimah mode: hayd, istihada, nifas, ghusl, Ramadan qada ================= */
/* Day-count approximations of the commonly taught limits in each school. A guide for the log, not a fatwa. */
const MAD={
 hanafi:{n:'Hanafi',min:3,max:10,tuhr:15,nifas:40,minTxt:'3 days',maxTxt:'10 days'},
 maliki:{n:'Maliki',min:1,max:15,tuhr:15,nifas:60,minTxt:'no set minimum',maxTxt:'15 days'},
 shafii:{n:"Shafi'i",min:1,max:15,tuhr:15,nifas:60,minTxt:'1 day and night',maxTxt:'15 days'},
 hanbali:{n:'Hanbali',min:1,max:15,tuhr:13,nifas:40,minTxt:'1 day and night',maxTxt:'15 days'}};
const HM=['Muharram','Safar',"Rabi' al-Awwal","Rabi' al-Thani",'Jumada al-Ula','Jumada al-Akhirah','Rajab',"Sha'ban",'Ramadan','Shawwal',"Dhu al-Qa'dah",'Dhu al-Hijjah'];
const MM=()=>S.muslim||{};
const mOn=()=>!!(S.muslim&&S.muslim.on);
const mRule=()=>MAD[MM().madhhab]||MAD.hanafi;
let _hf=null;const _hc=new Map();
function hijri(d){const k=d+'|'+(MM().adj||0);if(_hc.has(k))return _hc.get(k);let r=null;try{_hf=_hf||new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric',year:'numeric'});const p=_hf.formatToParts(parse(add(d,MM().adj||0)));const g=t=>+String((p.find(x=>x.type===t)||{}).value||'').replace(/\D/g,'');r={d:g('day'),m:g('month'),y:g('year')};if(!r.m)r=null}catch(e){}_hc.set(k,r);return r}
const hijriTxt=d=>{const h=hijri(d);return h?`${h.d} ${HM[h.m-1]} ${h.y}`:''};
const isRamadan=d=>{const h=hijri(d);return !!h&&h.m===9};
function ramadanAround(T){ // current or next Ramadan {start,end,now}
 let s=null;if(isRamadan(T)){s=T;while(isRamadan(add(s,-1)))s=add(s,-1)}else{for(let i=1;i<=400;i++){const d=add(T,i);if(isRamadan(d)){s=d;break}}}
 if(!s)return null;let e=s;while(isRamadan(add(e,1)))e=add(e,1);return{start:s,end:e,now:T>=s&&T<=e};
}
/* classify each logged bleeding episode */
function mEpisodes(){
 const R=mRule(),T=today(),birth=MM().birth,ps=periodsAll().filter(p=>!p.seed),out=[];let lastEnd=null;
 ps.forEach(p=>{
  const ongoing=p.end>=add(T,-1);let kind='hayd',note='';
  if(birth&&p.start>=birth&&diff(birth,p.start)<R.nifas){kind='nifas';const hEnd=[p.end,add(birth,R.nifas-1)].sort()[0];out.push({...p,kind,ongoing,hEnd,over:p.end>hEnd,gap:null});lastEnd=hEnd;return}
  const gap=lastEnd?diff(lastEnd,p.start)-1:null;
  if(gap!=null&&gap<R.tuhr){kind='early';note=`Only ${pl(gap,'day')} of purity since your last hayd ended (the ${R.n} minimum is ${R.tuhr}).`}
  else if(p.len<R.min&&!ongoing){kind='short';note=`Bleeding lasted ${pl(p.len,'day')}, under the ${R.n} minimum of ${R.minTxt}.`}
  const hEnd=kind==='hayd'?add(p.start,Math.min(p.len,R.max)-1):null;
  out.push({...p,kind,note,ongoing,hEnd,over:kind==='hayd'&&p.len>R.max,gap});
  if(kind==='hayd')lastEnd=hEnd;
 });
 return out;
}
function mDayStatus(d,eps){
 eps=eps||mEpisodes();const e=eps.find(x=>d>=x.start&&d<=x.end);if(!e)return'pure';
 if(e.kind==='hayd'||e.kind==='nifas')return d<=e.hEnd?e.kind:'istihada';return'istihada';
}
/* today's status, including predicted continuation of an ongoing period that isn't logged yet */
function mToday(c){
 const T=c.T,R=mRule(),eps=mEpisodes(),l=S.logs[T]||{};let kind=mDayStatus(T,eps),ep=eps.find(x=>T>=x.start&&T<=x.end),day=ep?diff(ep.start,T)+1:0;
 if(kind==='pure'&&c.inPeriod&&!(l.flow==='none')){const L=eps[eps.length-1];if(L){ep=L;day=diff(L.start,T)+1;kind=(L.kind==='hayd'||L.kind==='nifas')?(day<=(L.kind==='nifas'?R.nifas:R.max)?L.kind:'istihada'):'istihada'}}
 const last=[...eps].reverse().find(x=>x.kind==='hayd'||x.kind==='nifas');
 let ghusl=false,ghuslFrom=null;
 if(last){const endOfHayd=last.over?last.hEnd:last.end;const finished=kind!=='hayd'&&kind!=='nifas'&&T>endOfHayd;
  if(finished&&!(MM().ghusl||[]).some(g=>g>endOfHayd)&&diff(endOfHayd,T)<=7){ghusl=true;ghuslFrom=endOfHayd}}
 return{kind,ep,day,ghusl,ghuslFrom,R,eps};
}
/* Ramadan fasts missed to hayd/nifas, from the log (last ~2 years) plus today if predicted */
function mMissed(){
 const T=today(),eps=mEpisodes(),out=[];
 Object.keys(S.logs).filter(d=>BLEED.includes(S.logs[d].flow)&&diff(d,T)<=760&&d<=T).forEach(d=>{const st=mDayStatus(d,eps);if((st==='hayd'||st==='nifas')&&isRamadan(d))out.push(d)});
 const c=C();if(!c.none&&!out.includes(T)&&isRamadan(T)){const st=mToday(c);if(st.kind==='hayd'||st.kind==='nifas')out.push(T)}
 return out.sort();
}
function mQada(){const missed=mMissed(),made=(MM().qada||[]).length,owed=+MM().owed||0;return{missed,made,owed,left:Math.max(0,owed+missed.length-made)}}
/* ---------- Today card ---------- */
function muslimToday(c){
 if(!mOn()||c.none||S.goal==='pregnant')return '';
 const T=c.T,st=mToday(c),R=st.R,ram=ramadanAround(T),q=mQada(),h=hijri(T);
 let body='';
 if(st.kind==='hayd'||st.kind==='nifas'){const mx=st.kind==='nifas'?R.nifas:R.max;
  body=`<h3>${st.kind==='nifas'?'Nifas':'Hayd'} · day ${st.day} <span class="mut sm" style="font-weight:400">(${R.n} maximum ${pl(mx,'day')})</span></h3><p class="sm" style="margin:4px 0 0">Salah is paused and isn't made up. Fasting is paused, and any Ramadan days you miss are made up later.${ram&&ram.now?' <b>Today has been added to your qada list.</b>':''}</p>`}
 else if(st.kind==='istihada'){const ep=st.ep;const why=ep&&ep.kind==='hayd'&&ep.over?`Bleeding has gone past the ${R.n} maximum of ${R.maxTxt}.`:ep&&ep.note?ep.note:'This bleeding falls outside hayd by your madhhab\'s limits.';
  body=`<h3>Istihada (non-menstrual bleeding)</h3><p class="sm" style="margin:4px 0 0">${esc(why)} Pray and fast as usual. Make wudu for each prayer after its time begins.</p>`}
 if(st.ghusl)body+=`<div style="margin-top:${body?'10px':'0'}"><h3>Your hayd has ended</h3><p class="sm" style="margin:4px 0 8px">Ghusl is due before your next prayer. Salah resumes once you're pure.</p><div class="row wrap"><button class="btn sm" data-act="mGhusl">Ghusl done</button><button class="btn sm sec" data-act="mGhuslHow">How to do ghusl</button></div></div>`;
 const qline=q.left?`<p class="sm" style="margin:10px 0 0"><b>${pl(q.left,'qada fast')}</b> to make up${ram&&!ram.now?` before Ramadan (${fmt(ram.start)})`:''}. <button class="link" data-act="mQadaDone" style="padding:0">I fasted one today</button></p>`:'';
 return `<div class="card" style="border-left:4px solid var(--fer)"><div class="row between"><span class="mut sm">${h?hijriTxt(T):''}</span>${ram?`<span class="pill p-fertile">${ram.now?`Ramadan · day ${diff(ram.start,T)+1}`:`Ramadan in ${pl(diff(T,ram.start),'day')}`}</span>`:''}</div>${body?`<div style="margin-top:8px">${body}</div>`:''}${qline}</div>`;
}
/* ---------- Escape: worship you can still do ---------- */
const DUAS=[["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.","Quran 2:201","For good in this life and the next"],
 ["لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ","There is no god but You. Glory be to You. Indeed, I have been of the wrongdoers.","Quran 21:87","The du'a of Yunus, for hard moments"],
 ["حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ","Allah is sufficient for us, and He is the best Disposer of affairs.","Quran 3:173","Hasbunallah, when it feels like too much"],
 ["اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ","O Allah, I ask You for well-being.","Sunan Ibn Majah","For well-being and ease"]];
const TASB=[['سُبْحَانَ اللَّهِ','SubhanAllah'],['الْحَمْدُ لِلَّهِ','Alhamdulillah'],['اللَّهُ أَكْبَرُ','Allahu Akbar']];
function muslimEscape(c){
 if(!mOn())return '';const st=c.none?{kind:'pure'}:mToday(c),n=MM().tasbih||0,ph=TASB[Math.floor(n/33)%3];
 const ar='font-family:Amiri,"Noto Naskh Arabic","Geeza Pro",serif;direction:rtl;text-align:right';
 return `<h2>${st.kind==='hayd'||st.kind==='nifas'?'Worship you can still do':'Dhikr & du\'a'}</h2>
 <div class="card">${st.kind==='hayd'||st.kind==='nifas'?`<p class="sm" style="margin:0 0 8px">Your hayd doesn't cut you off. "This is something Allah has decreed for the daughters of Adam" (Sahih al-Bukhari 294). Dhikr, du'a, istighfar, salawat on the Prophet ﷺ, listening to Quran, learning and sadaqah are all open to you.</p>`:''}
 <button class="tasb" data-act="mTasbih" style="width:100%;border:1.5px solid var(--line);background:var(--ferS);border-radius:var(--r);padding:16px;cursor:pointer;text-align:center"><div style="${ar};text-align:center;font-size:30px;line-height:1.6">${ph[0]}</div><div class="sm">${ph[1]} · tap to count</div><div style="font:var(--dw) 36px var(--fd);color:var(--fer)">${n%33} <span class="mut sm">/ 33</span></div></button>
 <p class="mut xs" style="margin:6px 0 0">${n} today · <button class="link" data-act="mTasbihReset" style="padding:0;font-size:12.5px">reset</button></p></div>
 ${DUAS.map(([a,e,s,t])=>`<details class="art"><summary>${esc(t)}</summary><p style="${ar};font-size:24px;line-height:1.8">${a}</p><p class="sm">${esc(e)}</p><p class="mut xs">${esc(s)}</p></details>`).join('')}
 <p class="mut xs">Scholars differ on reciting Quran from memory or a phone, and on touching the mushaf, during hayd. Follow your madhhab or a scholar you trust.</p>`;
}
/* ---------- Analysis section ---------- */
function muslimAnalysis(){
 if(!mOn())return '';const eps=mEpisodes().slice(-6).reverse(),R=mRule(),q=mQada();
 const lab={hayd:['Hayd','p-period'],nifas:['Nifas','p-period'],early:['Istihada (early)','p-pms'],short:['Istihada (too short)','p-pms']};
 return `<h2>Hayd log · ${R.n}</h2><div class="card">${eps.length?`<ul class="list">${eps.map(e=>`<li style="align-items:flex-start"><div style="flex:1"><b>${fmt(e.start)}</b> · ${pl(e.len,'day')}${e.gap!=null?` · ${e.gap} pure days before`:''}<div class="mut sm">${e.over?`Days after ${fmt(e.hEnd)} were istihada (past the ${R.maxTxt} maximum).`:esc(e.note||'')}</div></div><span class="pill ${lab[e.kind][1]}">${lab[e.kind][0]}</span></li>`).join('')}</ul>`:'<p class="mut sm" style="margin:0">Log a period to see how it is classified.</p>'}
 <p class="mut xs" style="margin:8px 0 0">${q.missed.length?`${pl(q.missed.length,'Ramadan fast')} missed to hayd or nifas in your log. `:''}Counted in whole days using the ${R.n} limits (minimum ${R.minTxt}, maximum ${R.maxTxt}, at least ${R.tuhr} days of purity between). A guide, not a fatwa.</p></div>`;
}
/* ---------- Settings screen ---------- */
function vMuslim(){
 const m=MM(),R=mRule(),q=mQada(),ram=ramadanAround(today());
 return `${back}<div class="card"><div class="set" style="cursor:default"><span class="t"><b style="font-weight:600">Muslimah mode</b><br><span class="mut sm">Hayd and istihada status, ghusl reminders, Ramadan qada tracker, Hijri date, dhikr</span></span><button class="sw" role="switch" data-act="mToggle" aria-checked="${!!m.on}" aria-label="Muslimah mode"></button></div></div>
 ${m.on?`<div class="card"><label class="f" for="mm-madhhab" style="margin-top:0">Madhhab</label><select id="mm-madhhab">${Object.entries(MAD).map(([k,v])=>`<option value="${k}" ${k===(m.madhhab||'hanafi')?'selected':''}>${v.n}</option>`).join('')}</select>
 <ul class="list sm" style="margin-top:8px"><li><span class="mut" style="width:150px;flex:none">Shortest hayd</span>${R.minTxt}</li><li><span class="mut" style="width:150px;flex:none">Longest hayd</span>${R.maxTxt}</li><li><span class="mut" style="width:150px;flex:none">Purity between</span>at least ${R.tuhr} days</li><li><span class="mut" style="width:150px;flex:none">Longest nifas</span>${R.nifas} days</li></ul></div>
 <div class="card"><h3>Ramadan qada</h3><p class="sm" style="margin:4px 0 8px">${pl(q.missed.length,'fast')} missed in your log, ${q.made} made up, <b>${q.left} left</b>${ram&&!ram.now?` before Ramadan starts around ${fmtY(ram.start)}`:''}.</p>
 <label class="f" for="mm-owed">Fasts you already owed before using this app</label><input type="number" id="mm-owed" min="0" max="400" value="${+m.owed||0}">
 <div class="row wrap" style="margin-top:10px"><button class="btn sm" data-act="mQadaDone">I fasted one today</button>${q.made?'<button class="btn sm sec" data-act="mQadaUndo">Undo last</button>':''}</div>${(m.qada||[]).length?`<p class="mut xs" style="margin:8px 0 0">Made up: ${m.qada.slice(-8).map(fmt).join(', ')}${m.qada.length>8?'…':''}</p>`:''}</div>
 <div class="card"><h3>Hijri date</h3><p class="sm" style="margin:4px 0 8px">Today is ${hijriTxt(today())} (Umm al-Qura calendar). If your local moon sighting differs, adjust it.</p><select id="mm-adj">${[-2,-1,0,1,2].map(v=>`<option value="${v}" ${v===(+m.adj||0)?'selected':''}>${v>0?'+':''}${v} day${Math.abs(v)===1?'':'s'}</option>`).join('')}</select></div>
 <div class="card"><h3>After giving birth (nifas)</h3><p class="sm" style="margin:4px 0 8px">Bleeding after birth is counted as nifas, up to ${R.nifas} days in the ${R.n} school.</p><label class="f" for="mm-birth" style="margin-top:0">Date you gave birth</label><input type="date" id="mm-birth" value="${m.birth||''}" max="${today()}">${m.birth?'<button class="link" data-act="mBirthClear">clear</button>':''}</div>`:''}
 <p class="mut xs">These are the commonly taught limits of each school, counted in whole days rather than hours. They organise your log; they aren't a fatwa. For anything unclear, especially irregular bleeding, ask a qualified scholar you trust.</p>`;
}
const GHUSL_HOW=`<ol class="sm" style="padding-left:20px;margin:0"><li>Make the intention (niyyah) in your heart to purify yourself from hayd.</li><li>Say Bismillah and wash your hands.</li><li>Wash the private parts and remove any traces of blood.</li><li>Make wudu as you would for prayer.</li><li>Pour water over your head three times, making sure it reaches the roots of your hair.</li><li>Wash your whole body, starting with the right side, so that no part stays dry.</li></ol><p class="mut sm" style="margin-top:10px">The essential part is water reaching the whole body (the Hanafi school also requires rinsing the mouth and nose). After hayd it's recommended to use a little fragrance on a piece of cloth or cotton for the area where the blood was (Sahih al-Bukhari 314).</p>`;
const MUSLIM_ACT={
 mToggle:()=>{S.muslim=Object.assign({on:false,madhhab:'hanafi',adj:0,birth:null,owed:0,qada:[],ghusl:[],tasbih:0,tday:null},S.muslim||{});S.muslim.on=!S.muslim.on;save();render();if(S.muslim.on)toast('Muslimah mode on')},
 mGhusl:()=>{(S.muslim.ghusl=S.muslim.ghusl||[]).push(today());save();render();toast('Ghusl noted. May Allah accept your prayers.')},
 mGhuslHow:()=>openSheet('How to do ghusl',GHUSL_HOW),
 mQadaDone:()=>{const T=today();const a=S.muslim.qada=S.muslim.qada||[];if(a.includes(T)){toast('Already marked for today');return}a.push(T);save();render();toast('Qada fast noted. May Allah accept it.')},
 mQadaUndo:()=>{(S.muslim.qada||[]).pop();save();render()},
 mTasbih:()=>{const T=today();if(S.muslim.tday!==T){S.muslim.tday=T;S.muslim.tasbih=0}S.muslim.tasbih=(S.muslim.tasbih||0)+1;if(S.muslim.tasbih%33===0)blip(880);save();render()},
 mTasbihReset:()=>{S.muslim.tasbih=0;save();render()},
 mBirthClear:()=>{S.muslim.birth=null;save();render()}
};
$('#app').addEventListener('change',e=>{
 const id=e.target.id;if(!id||!id.startsWith('mm-'))return;const m=S.muslim;
 if(id==='mm-madhhab')m.madhhab=e.target.value;
 if(id==='mm-owed'){const v=Math.round(+e.target.value);m.owed=v>=0&&v<=400?v:0}
 if(id==='mm-adj'){m.adj=+e.target.value;_hc.clear()}
 if(id==='mm-birth')m.birth=e.target.value||null;
 save();render();
});
