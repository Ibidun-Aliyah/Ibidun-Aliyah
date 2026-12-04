/* ================= actions & boot ================= */
let crampShow=false;
async function hashPin(p,salt){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+p));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
function pinPad(title,onDone,canCancel=true){
 const el=$('#lock');let v='';el.hidden=false;
 const draw=msg=>{el.innerHTML=`<h2 style="margin:0">${title}</h2><p class="mut sm" style="margin:0;min-height:20px">${msg||''}</p><div class="pins">${[0,1,2,3].map(i=>`<i class="${i<v.length?'on':''}"></i>`).join('')}</div><div class="pad">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button data-k="${k}">${k}</button>`).join('')}</div>${canCancel?'<button class="link" data-k="cancel">Cancel</button>':''}`};draw();
 el.onclick=async e=>{const b=e.target.closest('[data-k]');if(!b)return;const k=b.dataset.k;if(k==='cancel'){el.hidden=true;el.onclick=null;onDone(null);return}if(k==='⌫')v=v.slice(0,-1);else if(v.length<4)v+=k;draw();if(v.length===4){const r=await onDone(v);if(r===true){el.hidden=true;el.onclick=null}else{v='';draw(r||'Try again')}}};
}
function lockIfNeeded(){if(S.pin)pinPad('Enter your PIN',async p=>(await hashPin(p,S.pin.salt))===S.pin.hash?true:'Wrong PIN',false)}
function loadDemo(){
 const T=today(),s=blank();s.setup=true;s.demo=true;s.tags=['caffeine','travel'];s.points=140;s.heatMin=180;s.plays=7;
 const lens=[29,27,30,28,31,28],plens=[5,5,6,5,5,4],r=rng(7);let st=add(T,-(lens.reduce((a,b)=>a+b,0)+3));
 lens.forEach((L,ci)=>{['medium','heavy','heavy','medium','light','light'].slice(0,plens[ci]).forEach((f,i)=>{const d=add(st,i);s.logs[d]={flow:f,cramp:[7,8,5,3,1,0][i]+(ci%2)};if(i<2)s.logs[d].pain=['cramps'];if(i===0){s.logs[d].meds=['painkiller'];s.logs[d].heat=1}if(i===1)s.logs[d].energy='low';clean(d)});
  const nx=add(st,L);[-3,-2].forEach(o=>{const d=add(nx,o);s.logs[d]=Object.assign(s.logs[d]||{},{pain:['headache'],skin:['acne']})});
  s.logs[add(nx,-4)]=Object.assign(s.logs[add(nx,-4)]||{},{mood:['irritable'],digest:['bloating']});s.logs[add(nx,-2)].crave=['chocolate'];
  const ov=add(nx,-14);s.logs[add(ov,-1)]=Object.assign(s.logs[add(ov,-1)]||{},{opk:'positive',fluid:'egg white'});
  if(ci===5)range(add(st,5),add(nx,-1)).forEach(d=>{(s.logs[d]||(s.logs[d]={})).bbt=+(d<=ov?36.35+r()*.15:36.65+r()*.15).toFixed(2)});
  [0,1,2].forEach(k=>{const d=add(st,k);(s.stars[d]=s.stars[d]||[]).push(k,k+3)});st=nx});
 range(st,add(st,1)).forEach((d,i)=>{s.logs[d]={flow:['medium','heavy'][i],cramp:[7,8][i],pain:['cramps']}});
 s.glow=[{id:1,text:'Hey you. Remember the beach trip in August? You will feel like that again soon. Get the blanket. (demo note)',written:add(T,-16),opened:null},{id:2,text:'You are allowed to rest. Nothing is falling apart. Love, good-day you. (demo note)',written:add(T,-15),opened:null}];
 S=s;save();view='today';sub=null;render();toast('Demo data loaded');
}
const ACT={
 go:d=>{view=d.v;sub=null;editMode=false;$('#view').scrollTop=0;render()},
 sub:d=>{if(d.v==='wrapped')wIdx=0;view='more';sub=d.v;$('#view').scrollTop=0;render()},
 back:()=>{sub=null;render()},
 setup:()=>{const last=$('#su-last').value,c=Math.round(+$('#su-cyc').value),p=Math.round(+$('#su-per').value),g=$('#su-goal').value;if(!last||last>today()){toast('Pick the date your last period started');return}
  S.name=$('#su-name').value.trim().slice(0,30);S.goal=g;if($('#su-muslim')&&$('#su-muslim').checked)S.muslim.on=true;S.cycle=c>=15&&c<=60?c:28;S.period=p>=1&&p<=12?p:5;S.seed=last;S.setup=true;if(g==='pregnant')S.lmp=last;
  if(diff(last,today())<S.period&&g!=='pregnant')range(last,today()).forEach(d=>lg(d).flow='medium');save();render();toast('Welcome. Ute is writing your first letter.')},
 demo:()=>loadDemo(),
 log:()=>openLog(today()),logday:d=>openLog(d.d),day:d=>d.d>today()?openPredict(d.d):openLog(d.d),
 startToday:()=>{const T=today(),u=snap(T);lg(T).flow='medium';afterLog(T);render();toast('Period logged. Heat pad ready?',u)},
 qflow:d=>{const T=today(),u=snap(T),l=lg(T);l.flow=l.flow===d.v?undefined:d.v;afterLog(T);render();if(d.v==='none'&&l.flow==='none')toast('Period marked as ended',u)},
 pill:()=>{const T=today(),l=lg(T);l.pill=!l.pill;afterLog(T);render()},
 lt:(d,b)=>{const l=lg(logDate),cat=CAT[d.k];if(cat.one){l[d.k]=l[d.k]===d.v?undefined:d.v;b.parentNode.querySelectorAll('.chip').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===l[d.k]))}else{const a=l[d.k]||(l[d.k]=[]),i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1);b.setAttribute('aria-pressed',i<0)}afterLog(logDate);$('#pts').innerHTML='✿ <b>'+S.points+'</b>'},
 ltpill:(d,b)=>{const l=lg(logDate);l.pill=!l.pill;b.setAttribute('aria-pressed',!!l.pill);afterLog(logDate)},
 ltag:(d,b)=>{const l=lg(logDate),a=l.tags||(l.tags=[]),i=a.indexOf(d.v);i<0?a.push(d.v):a.splice(i,1);b.setAttribute('aria-pressed',i<0);afterLog(logDate)},
 addtag:()=>{const i=$('#lg-newtag'),t=i.value.trim().toLowerCase().slice(0,24);if(!t)return;if(!S.tags.includes(t))S.tags.push(t);const l=lg(logDate);(l.tags||(l.tags=[])).includes(t)||l.tags.push(t);afterLog(logDate);openLog(logDate)},
 close:()=>closeSheet(),
 month:d=>{if(+d.v===0)calM=today().slice(0,7);else{const [y,m]=calM.split('-').map(Number),dt=new Date(y,m-1+(+d.v),1);calM=dt.getFullYear()+'-'+pad(dt.getMonth()+1)}render()},
 editMode:()=>{editMode=!editMode;render()},
 toggleDay:d=>{const l=lg(d.d);if(BLEED.includes(l.flow))delete l.flow;else l.flow='medium';afterLog(d.d);render()},
 pastPeriods:()=>{view='cal';sub=null;editMode=true;calM=today().slice(0,7);$('#view').scrollTop=0;render();toast('Tap days to mark them as period days')},
 nudgeOff:()=>{S.nudged=true;save();render()},
 pregTest:d=>{const T=today(),l=lg(T);l.preg=l.preg===d.v?undefined:d.v;const pos=l.preg==='positive';afterLog(T);render();if(pos)openSheet('Positive test',`<p>A positive home test is usually accurate. A doctor or clinic can confirm it and talk you through your options.</p><p class="sm mut">Want to switch to pregnancy mode? It tracks weeks and your due date instead of cycles.</p><button class="btn" data-act="goal" data-v="pregnant">Switch to pregnancy mode</button><button class="btn sec" data-act="close" style="margin-top:10px">Not now</button>`)},
 plateFull:()=>openPlate(),
 crampOpen:()=>{crampShow=true;render()},
 heatStart:()=>{if(heatOn()){toast('The heat pad is already on');return}const T=today(),l=lg(T);l.heat=(l.heat||0)+1;heatEnd=Date.now()+20*60e3;clearInterval(heatTimer);heatTimer=setInterval(heatTick,1000);afterLog(T);earn('heat:'+T,3,'heat pad on');render();toast('Heat pad timer: 20 minutes. Lie back.')},
 heatStop:()=>{const used=Math.round((20*60e3-(heatEnd-Date.now()))/60e3);S.heatMin=(S.heatMin||0)+Math.max(0,used);heatEnd=0;clearInterval(heatTimer);heatTimer=null;save();render()},
 painkiller:(d,b)=>{const T=today(),l=lg(T),a=l.meds||(l.meds=[]),i=a.indexOf('painkiller');i<0?a.push('painkiller'):a.splice(i,1);b.setAttribute('aria-pressed',i<0);afterLog(T)},
 uteTab:d=>{uteTab=d.v;render()},
 reply:d=>{const T=today();S.letters[T].reply=d.v;const l=lg(T),map={'ok bestie':'happy','please be quieter':'irritable',"I'm not okay":'sad'};if(map[d.v]){const a=l.mood||(l.mood=[]);if(!a.includes(map[d.v]))a.push(map[d.v])}clean(T);earn('reply:'+T,5,'wrote back to Ute');save();render();if(d.v==="I'm not okay")sosSheet()},
 openGlow:()=>{const g=S.glow.find(x=>!x.opened);if(!g)return;g.opened=today();save();render()},
 door:d=>{const T=today();if(S.doors[d.d]!=null){openSheet('Behind the door',`<div class="letter"><p>${esc(DOORS[S.doors[d.d]])}</p></div>`);return}if(d.d!==T)return;const c=C(),idx=(hsh(c.last.start)+c.day*7)%DOORS.length;S.doors[T]=idx;earn('door:'+T,5,'opened a door');save();render();openSheet('Door '+c.day,`<div class="letter"><p>${esc(DOORS[idx])}</p><p class="sig">from Ute, with love</p></div>`)},
 rs:d=>{const T=today(),a=S.rs[T]||(S.rs[T]=[]),v=+d.v,i=a.indexOf(v);i<0?(a.push(v),earn('rs:'+T+':'+v,3,'room service')):a.splice(i,1);save();render()},
 star:d=>{const T=today(),a=S.stars[T]||(S.stars[T]=[]),v=+d.v,i=a.indexOf(v);i<0?(a.push(v),earn('star:'+T+':'+v,10,'gold star!')):a.splice(i,1);save();render()},
 glow:()=>{const t=$('#glowtext').value.trim();if(!t){toast('Write a little something first');return}S.glow.push({id:Date.now(),text:t.slice(0,600),written:today(),opened:null});earn('glow:'+today(),15,'sealed a note');save();render();toast('Sealed in the jar for a harder day ♡')},
 sos:()=>sosSheet(),game:d=>openGame(d.v),
 setLook:d=>{S.look=d.v;save();render();toast(LOOKS[d.v][0]+' on')},
 cozy:()=>{S.cozy=!S.cozy;save();render()},
 goal:d=>{$('#sheetw').hidden=true;S.goal=d.v;if(d.v==='pregnant'&&!S.lmp){const c=C();S.lmp=c.last?c.last.start:today()}save();toast('Mode updated');sub=null;view='today';render()},
 saveCycle:()=>{const c=Math.round(+$('#cs-c').value),p=Math.round(+$('#cs-p').value),l=Math.round(+$('#cs-l').value);S.name=$('#cs-n').value.trim().slice(0,30);if(c>=15&&c<=60)S.cycle=c;if(p>=1&&p<=12)S.period=p;if(l>=8&&l<=18)S.luteal=l;S.units.temp=$('#cs-t').value;S.units.weight=$('#cs-w').value;save();toast('Saved');sub=null;render()},
 pillOn:()=>{S.pill.on=!S.pill.on;if(S.pill.on&&!S.pill.start)S.pill.start=today();save();render()},
 savePill:()=>{S.pill.type=$('#pl-t').value;S.pill.start=$('#pl-s').value||today();S.pill.time=$('#pl-tm').value||'21:00';save();toast('Pill tracker saved');sub=null;render()},
 rem:d=>{S.rem[d.v]=!S.rem[d.v];save();render()},
 ics:async()=>{const t=ics();if(!t){toast('Log a period first');return}const r=await offer('cycle-predictions.ics',t,'text/calendar');if(r===true)toast('Open the file to add it to your calendar');else if(r!=='cancelled')$('#icsbox').innerHTML=`<p class="sm" style="margin-top:10px">The download was blocked. Copy this into a file named cycle.ics:</p><textarea readonly style="min-height:140px;font-size:12px">${esc(t)}</textarea>`},
 pinToggle:()=>{if(S.pin){pinPad('Enter PIN to turn it off',async p=>{if(p===null)return true;if(await hashPin(p,S.pin.salt)!==S.pin.hash)return 'Wrong PIN';S.pin=null;save();render();toast('PIN removed');return true});return}
  let first=null;pinPad('Choose a PIN',async p=>{if(p===null)return true;first=p;setTimeout(()=>pinPad('Repeat your PIN',async q=>{if(q===null)return true;if(q!==first)return 'PINs did not match. Cancel and try again.';const salt=crypto.getRandomValues(new Uint32Array(2)).join('-');S.pin={salt,hash:await hashPin(q,salt)};save();render();toast('PIN on');return true}),0);return true})},
 devOnly:async()=>{S.deviceOnly=!S.deviceOnly;save();if(S.deviceOnly){await dropRemote();toast('Saved on this device only')}else{flush();toast('Syncing to your account')}render()},
 shareFer:()=>{shareFer=!shareFer;render()},
 copyShare:async()=>{const t=shareText();if(typeof NATIVE!=='undefined'&&NATIVE){const r=await nativeShareText(t);if(r)return}try{await navigator.clipboard.writeText(t);toast('Copied. Paste it into any chat.')}catch(e){const ta=$('#sharetext');ta.focus();ta.select();toast('Select all and copy')}},
 export:async d=>{const box=$('#exbox'),j=d.v==='json',r=j?await offer('love-ute-backup-'+today()+'.json',JSON.stringify(S,null,1),'application/json'):await offer('love-ute-log-'+today()+'.csv',csv(),'text/csv');if(r===true)toast('File ready');else if(r!=='cancelled')box.innerHTML=`<p class="sm">Copy this:</p><textarea readonly style="min-height:160px;font-size:12px">${esc(j?JSON.stringify(S):csv())}</textarea>`},
 report:async()=>{const h=reportHTML(),r=await offer('cycle-report-'+today()+'.html',h,'text/html');if(r===true){toast('Report ready. Open it to print or share.');return}if(r==='cancelled')return;openSheet('Doctor report',`<iframe title="Doctor report" srcdoc="${esc(h)}" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:12px;background:#fff"></iframe>`)},
 wipe1:()=>{$('#wipebox').innerHTML=`<p class="sm" style="margin-top:10px"><b>Are you sure?</b> This can't be undone.</p><div class="row"><button class="btn sm danger" data-act="wipe2">Yes, delete</button><button class="btn sm sec" data-act="sub" data-v="data">Cancel</button></div>`},
 wipe2:async()=>{await dropRemote();const look=S.look;S=blank();S.look=look;try{localStorage.removeItem(LSK)}catch(e){}view='today';sub=null;chatLog=[];render();toast('Everything deleted')},
 wgo:d=>{wIdx=+d.v;wDraw()},wstep:d=>{wIdx=(wIdx+WCARDS.length+(+d.v))%WCARDS.length;wDraw()},wsave:()=>wSave(),
 pointsInfo:()=>{view='more';sub='points';render()}
};
if(typeof MUSLIM_ACT!=='undefined')Object.assign(ACT,MUSLIM_ACT);
$('#app').addEventListener('click',e=>{if(e.target.closest('#lock'))return;const a=e.target.closest('[data-act]');if(!a)return;const f=ACT[a.dataset.act];if(f){e.preventDefault();f(a.dataset,a)}});
$('#sheetw').addEventListener('click',e=>{if(e.target.id==='sheetw')closeSheet()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#sheetw').hidden)closeSheet()});
$('#toast').addEventListener('click',e=>{if(e.target.id==='undo'&&undoFn){const f=undoFn;undoFn=null;$('#toast').hidden=true;f()}});
$('#app').addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='gcform'){const i=$('#gcin'),v=i.value.trim();if(v){i.value='';gcSend(v.slice(0,200))}}if(e.target.id==='askf'){const i=$('#askin'),q=i.value.trim();if(q){i.value='';ask(q.slice(0,400))}}});
$('#app').addEventListener('input',e=>{
 if(e.target.id==='hq'){hq=e.target.value;$('#hres').innerHTML=histList()}
 if(e.target.id==='crampIn'){const v=+e.target.value;$('#crampLab').textContent=v+'/10 · '+CRAMPW[v];const pb=$('#plateBox');if(pb)pb.innerHTML=plateSVG(plateState(C(),v,heatOn()))+'<span class="zoom">tap to see the full plate</span>'}
});
$('#app').addEventListener('change',e=>{
 if(e.target.id==='crampIn'){const T=today();lg(T).cramp=+e.target.value;if(+e.target.value>0){const l=lg(T),a=l.pain||(l.pain=[]);if(!a.includes('cramps'))a.push('cramps')}afterLog(T);render()}
 if(e.target.id==='lmp'&&e.target.value){S.lmp=e.target.value;save();render()}
 if(e.target.id==='cozylook'){S.cozyLook=e.target.value;save();render()}
 if(e.target.id==='imp'&&e.target.files[0]){const fr=new FileReader();fr.onload=()=>{try{const x=JSON.parse(fr.result);if(!x||typeof x.logs!=='object')throw 0;S=merge(x);S.setup=true;save();sub=null;view='today';render();toast('Backup restored')}catch(err){toast("That file isn't a valid backup")}};fr.readAsText(e.target.files[0])}
});
const ro=new ResizeObserver(()=>document.querySelectorAll('[data-fig]').forEach(drawFig));ro.observe($('#view'));
function boot(){render();lockIfNeeded();if(typeof nativeInit==='function')nativeInit()}
boot();
