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
/* ---------- manuscript look: shared pieces ---------- */
const M_GOLD='#b08a3a',M_EM='#1f5c55',M_INK='#2b2420';
let _mid=0;
/* a band of eight-pointed stars (khatam) */
function mBand(h=16){const id='mk'+(++_mid);return `<svg class="mband" viewBox="0 0 320 ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="${id}" width="${h}" height="${h}" patternUnits="userSpaceOnUse"><rect width="${h}" height="${h}" fill="${M_EM}"/><g transform="translate(${h/2} ${h/2})" fill="none" stroke="${M_GOLD}" stroke-width="1"><rect x="${-h*.28}" y="${-h*.28}" width="${h*.56}" height="${h*.56}"/><rect x="${-h*.28}" y="${-h*.28}" width="${h*.56}" height="${h*.56}" transform="rotate(45)"/><circle r="${h*.08}" fill="${M_GOLD}"/></g></pattern></defs><rect width="320" height="${h}" fill="url(#${id})"/></svg>`}
const mCrescent=(s=34)=>`<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><path d="M26 6a15 15 0 1 0 0 28a12 12 0 1 1 0-28z" fill="${M_GOLD}"/><path d="M31 12l1.4 3l3.2.4l-2.4 2.2l.7 3.2l-2.9-1.6l-2.9 1.6l.7-3.2l-2.4-2.2l3.2-.4z" fill="${M_GOLD}"/></svg>`;
const mLantern=(s=18)=>`<svg width="${s}" height="${s*1.4}" viewBox="0 0 20 28" aria-hidden="true"><path d="M10 1v3" stroke="currentColor" stroke-width="1.4"/><path d="M6 5h8l2 5H4z" fill="currentColor"/><path d="M4 10h12l-1 11H5z" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 13h4v5H8z" fill="currentColor" opacity=".5"/><path d="M5 21h10l-2 4H7z" fill="currentColor"/></svg>`;
const mRosette=()=>`<div class="mdiv" aria-hidden="true"><span></span><svg width="18" height="18" viewBox="0 0 20 20"><g fill="${M_GOLD}"><rect x="6" y="6" width="8" height="8"/><rect x="6" y="6" width="8" height="8" transform="rotate(45 10 10)"/></g><circle cx="10" cy="10" r="2" fill="#fbf6ea"/></svg><span></span></div>`;
function hijriAr(d){try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(parse(add(d,MM().adj||0)))}catch(e){return ''}}
/* small moons: one per qada fast owed, filled when made up */
function mMoons(q){const tot=q.owed+q.missed.length;if(!tot)return '';const n=Math.min(tot,40);let s='';for(let i=0;i<n;i++){const done=i<q.made;s+=`<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="${done?M_GOLD:'none'}" stroke="${M_GOLD}" stroke-width="1.4"/>${done?'':`<path d="M13 4.5a6.5 6.5 0 1 0 0 11a5 5 0 1 1 0-11z" fill="${M_GOLD}" opacity=".35"/>`}</svg>`}return `<div class="mmoons" role="img" aria-label="${q.made} of ${tot} qada fasts made up">${s}${tot>40?`<span class="xs" style="color:${M_GOLD}">+${tot-40}</span>`:''}</div>`}
/* ---------- Today card ---------- */
function muslimToday(c){
 if(!mOn()||c.none||S.goal==='pregnant')return '';
 const T=c.T,st=mToday(c),R=st.R,ram=ramadanAround(T),q=mQada();
 let title='',body='',tone='pure';
 if(st.kind==='hayd'||st.kind==='nifas'){const mx=st.kind==='nifas'?R.nifas:R.max;tone='hayd';
  title=`${st.kind==='nifas'?'Nifas':'Hayd'}, day ${st.day}`;
  body=`<p class="msub">${R.n} · up to ${pl(mx,'day')}</p><p>Salah is paused and isn't made up. Fasting is paused, and Ramadan days are made up later.${ram&&ram.now?' <b>Today joins your qada list.</b>':''}</p><p class="mquote">"This is something Allah has decreed for the daughters of Adam." <span>Sahih al-Bukhari 294</span></p>`}
 else if(st.kind==='istihada'){const ep=st.ep;tone='ist';const why=ep&&ep.kind==='hayd'&&ep.over?`Bleeding has gone past the ${R.n} maximum of ${R.maxTxt}.`:ep&&ep.note?ep.note:"This bleeding falls outside hayd by your madhhab's limits.";
  title='Istihada';body=`<p class="msub">non-menstrual bleeding</p><p>${esc(why)} Pray and fast as usual, making wudu for each prayer after its time begins.</p>`}
 if(st.ghusl){tone=tone==='ist'?'ist':'ghusl';body+=`${title?mRosette():''}<p class="mttl" style="font-size:22px">Your hayd has ended</p><p>Ghusl is due before your next prayer, then salah resumes.</p><div class="row wrap" style="justify-content:center"><button class="mbtn" data-act="mGhusl">Ghusl done</button><button class="mbtn ghost" data-act="mGhuslHow">How to do ghusl</button></div>`}
 if(!title&&!st.ghusl){title='Pure';body=`<p class="msub">salah and fasting as usual</p>`}
 const qhtml=q.left||q.made?`${mRosette()}<p class="msub" style="margin:0 0 6px">Ramadan qada · <b style="color:${M_EM}">${q.left} left</b>${ram&&!ram.now&&q.left?` before ${fmt(ram.start)}`:''}</p>${mMoons(q)}${q.left?`<button class="mlink" data-act="mQadaDone">I fasted one today</button>`:''}`:'';
 return `<div class="mcard ${tone}">${mBand()}<div class="minner">
  <div class="mhead col">${mCrescent()}<div class="mar">${hijriAr(T)}</div><div class="men">${hijriTxt(T)}</div>${ram?`<span class="mram">${mLantern()} ${ram.now?`Ramadan, day ${diff(ram.start,T)+1}`:`Ramadan in ${diff(T,ram.start)} days`}</span>`:''}</div>
  ${mRosette()}${title?`<p class="mttl">${title}</p>`:''}${body}${qhtml}</div>${mBand()}</div>`;
}
/* ---------- Escape: worship you can still do ---------- */
const DUAS=[["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire.","Quran 2:201","For good in this life and the next"],
 ["لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ","There is no god but You. Glory be to You. Indeed, I have been of the wrongdoers.","Quran 21:87","The du'a of Yunus, for hard moments"],
 ["حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ","Allah is sufficient for us, and He is the best Disposer of affairs.","Quran 3:173","When it feels like too much"],
 ["اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ","O Allah, I ask You for well-being.","Sunan Ibn Majah","For well-being and ease"]];
const TASB=[['سُبْحَانَ اللَّهِ','SubhanAllah','Glory be to Allah'],['الْحَمْدُ لِلَّهِ','Alhamdulillah','All praise is for Allah'],['اللَّهُ أَكْبَرُ','Allahu Akbar','Allah is the Greatest']];
function mBeads(n){const k=n%33,ph=Math.floor(n/33)%3;let s='';for(let i=0;i<33;i++){const a=i/33*Math.PI*2-Math.PI/2,x=(110+92*Math.cos(a)).toFixed(1),y=(110+92*Math.sin(a)).toFixed(1),on=i<k,cur=i===k;s+=`<circle cx="${x}" cy="${y}" r="${cur?7.5:5.6}" fill="${on?M_GOLD:'#fbf6ea'}" stroke="${on?'#8a6a28':M_GOLD}" stroke-width="1.2"/>`}
 s+=`<circle cx="110" cy="110" r="74" fill="none" stroke="${M_GOLD}" stroke-width=".6" opacity=".5"/>`+[0,1,2].map(i=>`<circle cx="${98+i*12}" cy="160" r="3.4" fill="${i<=ph?M_EM:'none'}" stroke="${M_EM}" stroke-width="1.2"/>`).join('');return s}
function muslimEscape(c){
 if(!mOn())return '';const st=c.none?{kind:'pure'}:mToday(c),n=MM().tasbih||0,ph=TASB[Math.floor(n/33)%3],hayd=st.kind==='hayd'||st.kind==='nifas';
 return `<div class="mcard">${mBand()}<div class="minner">
  <div class="mhead" style="justify-content:center">${mCrescent(28)}<p class="mttl" style="margin:0">${hayd?'Worship you can still do':'Dhikr & du\'a'}</p></div>
  ${hayd?`<p style="text-align:center">Dhikr, du'a, istighfar, salawat on the Prophet ﷺ, listening to Quran, learning and sadaqah are all open to you.</p>`:''}
  ${mRosette()}
  <button class="mtasb" data-act="mTasbih" aria-label="Tasbih counter, ${n%33} of 33. Tap to count"><svg viewBox="0 0 220 220" aria-hidden="true">${mBeads(n)}</svg><span class="mtc"><span class="mar" style="font-size:30px">${ph[0]}</span><span class="men">${ph[1]}</span><b>${n%33}</b><span class="xs" style="color:#7a6a58">of 33 · tap</span></span></button>
  <p class="msub" style="text-align:center;margin-top:4px">${esc(ph[2])} · ${n} today · <button class="mlink" data-act="mTasbihReset" style="display:inline;padding:0">reset</button></p>
 </div>${mBand()}</div>
 ${DUAS.map(([a,e,s,t])=>`<details class="mdua"><summary>${mCrescent(18)}<span>${esc(t)}</span></summary><p class="mar big">${a}</p>${mRosette()}<p class="mtr">${esc(e)}</p><p class="msrc">${esc(s)}</p></details>`).join('')}
 <p class="mut xs">Scholars differ on reciting Quran from memory or a phone, and on touching the mushaf, during hayd. Follow your madhhab or a scholar you trust.</p>`;
}
/* ---------- Analysis section ---------- */
function muslimAnalysis(){
 if(!mOn())return '';const eps=mEpisodes().slice(-6).reverse(),R=mRule(),q=mQada();
 const lab={hayd:'Hayd',nifas:'Nifas',early:'Istihada · early',short:'Istihada · short'};
 return `<h2>Hayd log · ${R.n}</h2><div class="mcard">${mBand(12)}<div class="minner">${eps.length?eps.map((e,i)=>`${i?mRosette():''}<div class="row between" style="align-items:flex-start"><div><p class="mttl" style="font-size:19px;margin:0">${fmt(e.start)} · ${pl(e.len,'day')}</p><p class="msub" style="margin:2px 0 0">${e.gap!=null?`${e.gap} pure days before. `:''}${e.over?`Days after ${fmt(e.hEnd)} were istihada.`:esc(e.note||'')}</p></div><span class="mtag ${e.kind==='hayd'||e.kind==='nifas'?'':'ist'}">${lab[e.kind]}</span></div>`).join(''):'<p class="msub">Log a period to see how it is classified.</p>'}
 <p class="msub" style="margin-top:12px">${q.missed.length?`${pl(q.missed.length,'Ramadan fast')} missed to hayd or nifas in your log. `:''}Whole days, ${R.n} limits: ${R.minTxt} to ${R.maxTxt}, at least ${R.tuhr} days of purity between. A guide, not a fatwa.</p></div>${mBand(12)}</div>`;
}
/* ---------- Settings screen ---------- */
function vMuslim(){
 const m=MM(),R=mRule(),q=mQada(),ram=ramadanAround(today());
 return `${back}<div class="mcard">${mBand(22)}<div class="minner" style="text-align:center">${mCrescent(46)}<p class="mttl" style="font-size:30px;margin:4px 0 0">Muslimah mode</p><p class="mar" style="font-size:22px;margin:0">${hijriAr(today())}</p><p class="msub">Hayd and istihada, ghusl, Ramadan qada, Hijri date and dhikr, following your madhhab.</p>
  <div class="row" style="justify-content:center;gap:12px"><span class="sm">${m.on?'On':'Off'}</span><button class="sw" role="switch" data-act="mToggle" aria-checked="${!!m.on}" aria-label="Muslimah mode"></button></div></div>${mBand(22)}</div>
 ${m.on?`<div class="mcard">${mBand(10)}<div class="minner"><p class="mttl" style="font-size:22px">Madhhab</p><div class="mchips">${Object.entries(MAD).map(([k,v])=>`<button data-act="mMad" data-v="${k}" aria-pressed="${k===(m.madhhab||'hanafi')}">${v.n}</button>`).join('')}</div>
  <div class="mlim">${[['Shortest hayd',R.minTxt],['Longest hayd',R.maxTxt],['Purity between','at least '+R.tuhr+' days'],['Longest nifas',R.nifas+' days']].map(([a,b])=>`<div><span>${a}</span><b>${b}</b></div>`).join('')}</div></div>${mBand(10)}</div>
 <div class="mcard">${mBand(10)}<div class="minner"><p class="mttl" style="font-size:22px">Ramadan qada</p><p class="msub">${pl(q.missed.length,'fast')} missed in your log, ${q.made} made up, <b style="color:${M_EM}">${q.left} left</b>${ram&&!ram.now?` before Ramadan begins around ${fmtY(ram.start)}`:''}.</p>${mMoons(q)}
  <label class="f" for="mm-owed">Fasts you already owed before using this app</label><input type="number" id="mm-owed" min="0" max="400" value="${+m.owed||0}">
  <div class="row wrap" style="margin-top:12px"><button class="mbtn" data-act="mQadaDone">I fasted one today</button>${q.made?'<button class="mbtn ghost" data-act="mQadaUndo">Undo last</button>':''}</div></div>${mBand(10)}</div>
 <div class="mcard">${mBand(10)}<div class="minner"><p class="mttl" style="font-size:22px">Hijri date</p><p class="msub">Today is ${hijriTxt(today())} by the Umm al-Qura calendar. If your local moon sighting differs, adjust it.</p><div class="mchips">${[-2,-1,0,1,2].map(v=>`<button data-act="mAdj" data-v="${v}" aria-pressed="${v===(+m.adj||0)}">${v>0?'+':''}${v}</button>`).join('')}</div></div>${mBand(10)}</div>
 <div class="mcard">${mBand(10)}<div class="minner"><p class="mttl" style="font-size:22px">After giving birth</p><p class="msub">Bleeding after birth counts as nifas, up to ${R.nifas} days in the ${R.n} school.</p><label class="f" for="mm-birth">Date you gave birth</label><input type="date" id="mm-birth" value="${m.birth||''}" max="${today()}">${m.birth?'<button class="mlink" data-act="mBirthClear">clear</button>':''}</div>${mBand(10)}</div>`:''}
 <p class="mut xs">These are the commonly taught limits of each school, counted in whole days rather than hours. They organise your log; they aren't a fatwa. For anything unclear, especially irregular bleeding, ask a qualified scholar you trust.</p>`;
}
const GHUSL_HOW=`<div class="mcard">${mBand(12)}<div class="minner"><div class="mhead" style="justify-content:center">${mCrescent(30)}<p class="mttl" style="margin:0">Ghusl after hayd</p></div>${mRosette()}<ol class="msteps">${['Make the intention (niyyah) in your heart to purify yourself from hayd.','Say Bismillah and wash your hands.','Wash the private parts and remove any traces of blood.','Make wudu as you would for prayer.','Pour water over your head three times, so it reaches the roots of your hair.','Wash your whole body, starting with the right side, so no part stays dry.'].map((t,i)=>`<li><span>${'١٢٣٤٥٦'[i]}</span>${t}</li>`).join('')}</ol>${mRosette()}<p class="msub">The essential part is water reaching the whole body (the Hanafi school also requires rinsing the mouth and nose). After hayd it's recommended to use a little fragrance on cotton for the area where the blood was (Sahih al-Bukhari 314).</p></div>${mBand(12)}</div>`;
const MUSLIM_ACT={
 mToggle:()=>{S.muslim=Object.assign({on:false,madhhab:'hanafi',adj:0,birth:null,owed:0,qada:[],ghusl:[],tasbih:0,tday:null},S.muslim||{});S.muslim.on=!S.muslim.on;save();render();if(S.muslim.on)toast('Muslimah mode on')},
 mGhusl:()=>{(S.muslim.ghusl=S.muslim.ghusl||[]).push(today());save();render();toast('Ghusl noted. May Allah accept your prayers.')},
 mGhuslHow:()=>openSheet('How to do ghusl',GHUSL_HOW),
 mQadaDone:()=>{const T=today();const a=S.muslim.qada=S.muslim.qada||[];if(a.includes(T)){toast('Already marked for today');return}a.push(T);save();render();toast('Qada fast noted. May Allah accept it.')},
 mQadaUndo:()=>{(S.muslim.qada||[]).pop();save();render()},
 mTasbih:()=>{const T=today();if(S.muslim.tday!==T){S.muslim.tday=T;S.muslim.tasbih=0}S.muslim.tasbih=(S.muslim.tasbih||0)+1;if(S.muslim.tasbih%33===0)blip(880);save();render()},
 mTasbihReset:()=>{S.muslim.tasbih=0;save();render()},
 mBirthClear:()=>{S.muslim.birth=null;save();render()},
 mMad:d=>{S.muslim.madhhab=d.v;save();render()},
 mAdj:d=>{S.muslim.adj=+d.v;_hc.clear();save();render()}
};
$('#app').addEventListener('change',e=>{
 const id=e.target.id;if(!id||!id.startsWith('mm-'))return;const m=S.muslim;
 if(id==='mm-madhhab')m.madhhab=e.target.value;
 if(id==='mm-owed'){const v=Math.round(+e.target.value);m.owed=v>=0&&v<=400?v:0}
 if(id==='mm-adj'){m.adj=+e.target.value;_hc.clear()}
 if(id==='mm-birth')m.birth=e.target.value||null;
 save();render();
});
