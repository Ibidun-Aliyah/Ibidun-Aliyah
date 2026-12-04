/* ================= shell ================= */
let view='today',sub=null,calM=today().slice(0,7),editMode=false,logDate=null;
const TITLES={today:'Today',cal:'Calendar',ute:'Love, Ute',escape:'Escape',analysis:'Analysis',more:'More'};
function effLook(){const c=C();return (S.cozy&&!c.none&&c.inPeriod)?S.cozyLook:S.look}
function render(){
 document.documentElement.dataset.look=effLook();
 const v=$('#view');$('#title').textContent=sub?(SUBT[sub]||''):TITLES[view];
 $('#nav').hidden=!S.setup;$('#hdr').hidden=!S.setup;$('#pts').innerHTML='✿ <b>'+S.points+'</b>';
 document.querySelectorAll('#nav [data-v]').forEach(b=>b.setAttribute('aria-current',b.dataset.v===view&&!sub));
 v.innerHTML=!S.setup?vSetup():sub?SUBV[sub]():({today:vToday,cal:vCal,ute:vUte,escape:vEscape,analysis:vAnalysis,more:vMore}[view])();
 v.querySelectorAll('[data-fig]').forEach(drawFig);
 if(sub==='wrapped')wDraw();
 if(view==='ute'&&uteTab==='gc'&&!sub){const ch=$('#chat');if(ch&&ch.lastElementChild)ch.lastElementChild.scrollIntoView({block:'end'})}
 heatChip();
 if(typeof setBars==='function')setBars();
}

/* ================= setup ================= */
function vSetup(){
 return `<div style="padding-top:calc(env(safe-area-inset-top,0px) + 28px)"><div class="letter"><p>Dear you,</p><p>I'm Ute, your uterus. I'll keep track of my visits, write to you, and keep you company on the hard days.</p><p class="sig">love, Ute</p></div>
 <label class="f" for="su-name">What should Ute call you? (optional)</label><input type="text" id="su-name" maxlength="30" placeholder="lovebug">
 <label class="f" for="su-goal">What are you using this for?</label><select id="su-goal"><option value="track">Tracking my cycle</option><option value="ttc">Trying to conceive</option><option value="pregnant">I'm pregnant</option><option value="peri">Perimenopause</option></select>
 <label class="f" for="su-last">When did your last period start?</label><input type="date" id="su-last" max="${today()}" value="${add(today(),-12)}">
 <div class="two"><div><label class="f" for="su-cyc">Usual cycle length</label><input type="number" id="su-cyc" min="15" max="60" value="28"></div><div><label class="f" for="su-per">Usual period length</label><input type="number" id="su-per" min="1" max="12" value="5"></div></div>
 <p class="mut sm" style="margin-top:8px">Not sure? Keep 28 and 5. Predictions learn from what you log.</p>
 <label class="row" style="margin-top:12px;cursor:pointer;gap:10px"><input type="checkbox" id="su-muslim" style="width:22px;height:22px;accent-color:var(--per)"><span class="sm"><b>Muslimah mode</b>: hayd and istihada status, ghusl reminders, Ramadan qada tracker</span></label>
 <button class="btn" data-act="setup" style="margin-top:10px">Start tracking</button>
 <button class="btn sec" data-act="demo" style="margin-top:10px">Explore with demo data</button>
 <p class="mut xs" style="margin-top:14px">Predictions are estimates. This app is not a method of contraception and doesn't replace medical advice.</p></div>`;
}

/* ================= today ================= */
let heatEnd=0,heatTimer=null;
const heatOn=()=>heatEnd>Date.now();
function heatChip(){let el=$('#heatchip');if(!heatOn()){if(el)el.remove();return}if(!el){el=document.createElement('button');el.id='heatchip';el.className='heatchip';el.dataset.act='heatStop';$('#app').appendChild(el)}const s=Math.max(0,Math.round((heatEnd-Date.now())/1000));el.textContent=`Heat pad on · ${pad(Math.floor(s/60))}:${pad(s%60)} · stop`}
function heatTick(){if(!heatOn()){clearInterval(heatTimer);heatTimer=null;heatEnd=0;S.heatMin=(S.heatMin||0)+20;save();toast('Heat pad done. Ute feels so much better.');render();return}heatChip()}
function vToday(){
 const c=C(),T=c.T,l=S.logs[T]||{};
 if(S.goal==='pregnant')return vPregnant(c);
 if(c.none)return `<div class="card"><h3>No period logged yet</h3><button class="btn" data-act="startToday">My period started today</button></div>`;
 const st=plateState(c,+l.cramp||0,heatOn()),h=new Date().getHours(),hi=h<12?'Good morning':h<18?'Hey':'Good evening';
 let small,big,line;
 if(c.inPeriod){small='Period';big='Day '+c.day;line=`Should end around ${fmt(c.pEnd)}`}
 else if(c.phase==='late'){small='Period';big=pl(c.late,'day')+' late';line='Stress, illness and travel can all delay a period.'}
 else{const n=diff(T,c.next);small='Period in';big=n<=0?'Today':pl(n,'day');line=`${fmt(c.nextLo)} – ${fmt(c.nextHi)} · cycle day ${c.day}`}
 const crampOpen=c.inPeriod||c.phase==='pms'||c.phase==='late'||l.cramp||crampShow;
 const yr=T.slice(0,4),dec=T.slice(5,7)==='12'&&c.all.some(p=>p.start.startsWith(yr)&&!p.seed);
 return `${S.demo?`<div class="banner">You're exploring demo data. Clear it in More → Your data when you're ready.</div>`:''}
 ${nudge(c)}
 ${dec?`<div class="card tint" data-act="sub" data-v="wrapped" style="cursor:pointer"><h3>Your ${yr} Period Wrapped is ready 🎁</h3><p class="sm mut" style="margin:0">Your year in periods, cramps and cravings. Make it into cards to share.</p></div>`:''}
 <p class="mut sm" style="margin:4px 0 0">${hi}${S.name?', '+esc(S.name):''} · ${PH[c.phase][1]}</p>
 <div class="plate" data-act="plateFull" id="plateBox">${plateSVG(st)}<span class="zoom">tap to see the full plate</span></div>
 <div class="status"><small>${small}</small><b>${big}</b><span class="pill p-${c.phase}">${PH[c.phase][0]}</span><p class="mut sm" style="margin:8px 0 0">${line}</p></div>
 ${typeof muslimToday==='function'?muslimToday(c):''}
 ${c.inPeriod?`<div class="card"><h3>Flow today</h3><div class="chips" style="margin-top:8px">${['spotting','light','medium','heavy'].map(f=>`<button class="chip" data-act="qflow" data-v="${f}" aria-pressed="${l.flow===f}">${f}</button>`).join('')}<button class="chip" data-act="qflow" data-v="none" aria-pressed="${l.flow==='none'}">period ended</button></div></div>`
  :`${c.phase==='late'?`<div class="card"><h3>Your period is ${pl(c.late,'day')} late</h3><p class="sm mut" style="margin:4px 0 8px">Took a pregnancy test? Log the result.</p><div class="chips"><button class="chip" data-act="pregTest" data-v="negative" aria-pressed="${l.preg==='negative'}">negative</button><button class="chip" data-act="pregTest" data-v="positive" aria-pressed="${l.preg==='positive'}">positive</button></div></div>`:''}<button class="btn" data-act="startToday" style="margin-top:8px">Period started today</button><div style="text-align:center"><button class="link" data-act="pastPeriods">Started another day? Mark it on the calendar</button></div>`}
 ${crampOpen?crampCard(l):`<div style="text-align:center"><button class="link" data-act="crampOpen">Cramps today? Log them</button></div>`}
 ${S.goal==='ttc'?`<div class="card"><div class="row between"><h3>Chance of pregnancy today</h3><span class="pill ${c.fchance==='low'?'p-luteal':'p-fertile'}">${c.fchance}</span></div><p class="mut sm" style="margin:6px 0 0">${c.ovConfirmed?`Ovulation confirmed ${c.ovSrc==='test'?'by a positive ovulation test':'by your temperature shift'} around ${fmt(c.ovConfirmed)}.`:`Estimated ovulation ${fmt(c.ov)}. Log ovulation tests, BBT and cervical fluid to confirm it.`}</p></div>`:''}
 ${S.pill.on?pillToday():''}
 <div class="card tint" data-act="go" data-v="ute" style="cursor:pointer"><div class="row between"><h3>${S.letters[T]&&S.letters[T].read?'Today\'s letter from Ute':'You\'ve got mail 💌'}</h3><span class="mut">›</span></div><p class="sm mut" style="margin:0">${S.letters[T]&&S.letters[T].read?'Read it again, or see what the hormones are gossiping about.':'Ute wrote to you this morning.'}</p></div>
 <div class="card"><div class="row between"><h3>Today's log</h3><button class="link" data-act="log">${Object.keys(l).length?'edit':'add'}</button></div>${logSummary(l)||'<p class="mut sm" style="margin:4px 0 0">Nothing logged yet. Tap + to add symptoms, mood and more.</p>'}</div>
 ${insights(c,symptomWarnings(c))}
 <h2>Coming up</h2><div class="card"><ul class="list">${upcoming(c).map(([d,t,cls])=>`<li><span class="dot" style="background:var(${cls})"></span><div style="flex:1"><div>${t}</div><div class="mut xs">${d}</div></div></li>`).join('')}</ul></div>
 ${S.sos.filter(d=>diff(d,T)<=35).length>=3?`<div class="card flag"><p class="sm" style="margin:0">You've pressed "I'm not okay" a few times this cycle. If your period makes you feel really low every month, it could be PMDD, and it's treatable. Talking to a doctor is brave, not dramatic.</p></div>`:''}
 <p class="mut xs">Predictions based on ${c.n?pl(c.n,'cycle'):'your settings'}${c.n?` (average ${c.avg} days, ±${c.spread})`:''}. Not a method of contraception.</p>
 <p class="mut sm" style="text-align:center;margin-top:14px;font-family:var(--fd);font-size:18px;font-style:italic">"${esc(AFFIRM[hsh(T)%AFFIRM.length])}"</p>`;
}
const AFFIRM=["You are not too much. Your hormones are just loud.","Rest is productive today.","Soft days still count.","You've done hard days before. You're doing one now.","Your body is working, even when it feels like it's against you.","Nobody does it all on period days. Including you, and that's fine.","You deserve the kindness you'd give your best friend."];
function crampCard(l){const v=+l.cramp||0;return `<div class="card"><div class="row between"><h3>Cramps today</h3><b id="crampLab" style="color:var(--per)">${v}/10 · ${CRAMPW[v]}</b></div>
 <input type="range" id="crampIn" min="0" max="10" value="${v}" aria-label="Cramp pain from 0 to 10">
 <div class="row wrap" style="margin-top:6px"><button class="btn sm warm" data-act="heatStart">${heatOn()?'Heat pad on':'Heat pad · 20 min'}</button><button class="chip" data-act="painkiller" aria-pressed="${(l.meds||[]).includes('painkiller')}">took a painkiller</button></div>
 ${v>=8?`<p class="sm" style="margin:10px 0 0">That's a lot of pain. Heat, rest and an anti-inflammatory painkiller (if safe for you) can help. If cramps like this stop you living normally, a doctor can help, and the Analysis tab tracks it for you.</p>`:''}</div>`}
function upcoming(c){
 const T=c.T,u=[],rel=d=>{const n=diff(T,d);return n===0?'today':n===1?'tomorrow':n<0?pl(-n,'day')+' ago':'in '+pl(n,'day')};
 if(c.phase==='late')u.push([`was due ${fmtW(c.next)}`,'Period overdue','--pms']);else if(!c.inPeriod)u.push([`${fmtW(c.next)} · ${rel(c.next)}`,'Next period','--per']);else u.push([fmtW(c.next),'Next period after this one','--per']);
 if(c.fertE>=T)u.push([`${fmt(c.fertS)} – ${fmt(c.fertE)} · ${c.fertS<=T?'now':rel(c.fertS)}`,'Fertile window','--fer']);
 if(c.ov>=T)u.push([`${fmtW(c.ov)} · ${rel(c.ov)}`,c.ovConfirmed?'Ovulation (confirmed)':'Estimated ovulation','--ovu']);
 if(c.pmsE>=T&&!c.inPeriod&&c.phase!=='late')u.push([`${fmt(c.pmsS)} – ${fmt(c.pmsE)} · ${c.pmsS<=T?'now':rel(c.pmsS)}`,'PMS window','--pms']);
 return u;
}
function logSummary(l){
 const p=[];if(l.flow)p.push(['Flow',l.flow]);if(l.cramp)p.push(['Cramps',l.cramp+'/10']);
 CATS.forEach(cat=>{if(cat.k==='flow')return;const v=l[cat.k];if(v&&(!Array.isArray(v)||v.length))p.push([cat.t.replace(/^.*: /,''),Array.isArray(v)?v.join(', '):v])});
 if(l.bbt)p.push(['BBT',l.bbt+'°'+S.units.temp]);if(l.weight)p.push(['Weight',l.weight+' '+S.units.weight]);if(l.water)p.push(['Water',pl(+l.water,'glass','glasses')]);if(l.pill)p.push(['Pill','taken']);if((l.tags||[]).length)p.push(['Tags',l.tags.join(', ')]);if(l.note)p.push(['Note',l.note]);
 return p.length?`<ul class="list sm">${p.map(([a,b])=>`<li><span class="mut" style="width:100px;flex:none">${esc(a)}</span><span>${esc(b)}</span></li>`).join('')}</ul>`:'';
}
const INS={
 period:["Iron is lost with blood. Leafy greens, beans, red meat or fortified cereals help top it up.","Heat on your lower belly relaxes the uterine muscle and can ease cramps.","Anti-inflammatory painkillers work best taken early, at the first sign of cramps (if they're safe for you).","Gentle movement like walking or yoga can ease cramps and lift your mood."],
 follicular:["Estrogen is rising, which often brings more energy and a brighter mood.","Many people find this a good time for harder workouts or starting new things.","Ovulation usually happens about 14 days before your next period, not always on day 14."],
 fertile:["You're in your fertile window: pregnancy is possible from sex on these days.","Cervical fluid often turns clear and stretchy, like egg white, near ovulation.","An ovulation test can catch the LH surge 24–36 hours before ovulation."],
 luteal:["Progesterone rises after ovulation and can make you feel warmer and sleepier.","Your basal body temperature stays slightly higher until your next period.","Appetite often increases in this phase. That's normal."],
 pms:["Hormone levels drop before your period, which can trigger PMS.","Cutting back on salt, caffeine and alcohol may ease bloating and breast tenderness.","If cramps usually hit hard, keep painkillers and your heat pad ready. Taking them early works best."],
 late:["Stress, illness, travel and changes in weight or exercise can all delay a period.","If there's any chance of pregnancy, a test is most reliable from the day your period was due."]};
function insights(c,warn){
 const list=INS[c.phase]||INS.luteal,items=[];
 if(warn.length)items.push(`Based on your past cycles, you often get <b>${esc(warn.join(', '))}</b> around now.`);
 if(c.inPeriod&&c.day===1&&c.n>=2)items.push(`Your periods usually last about ${pl(c.avgP,'day')}.`);
 if(S.goal==='ttc'&&c.phase==='follicular')items.push(`Start ovulation tests around ${fmt(add(c.ov,-4))}.`);
 items.push(list[hsh(c.T)%list.length]);
 return `<div class="card"><h3>Today's insights</h3><ul class="list sm">${items.map(i=>`<li>${i}</li>`).join('')}</ul></div>`;
}
function nudge(c){if(S.nudged||S.demo||c.none||c.cycles.filter(x=>!x.seed).length>=2)return '';return `<div class="card"><h3>Get better predictions</h3><p class="sm">Mark your last few periods on the calendar. With 2 or more, predictions use your real cycle instead of averages.</p><div class="row"><button class="btn sm" data-act="pastPeriods">Add past periods</button><button class="btn sm sec" data-act="nudgeOff">Later</button></div></div>`}
function vPregnant(c){
 const lmp=S.lmp||(c.last&&c.last.start)||today(),T=today(),d=diff(lmp,T),w=Math.floor(d/7),dd=d%7,due=add(lmp,280),left=diff(T,due),tri=w<14?'First':w<28?'Second':'Third';
 return `<div class="card" style="text-align:center;margin-top:14px"><p class="mut" style="margin:0">You're</p><div style="font:var(--dw) 34px var(--fd)">${w} weeks, ${pl(dd,'day')}</div><span class="pill p-fertile">${tri} trimester</span><div class="track" style="margin:16px 0 8px"><i style="left:0;width:${Math.min(100,Math.max(0,d/280*100)).toFixed(1)}%;background:var(--fer)"></i></div><p class="mut sm" style="margin:0">Due ${fmtY(due)} · ${left>0?pl(left,'day')+' to go':'any day now'}</p></div>
 <div class="card"><label class="f" for="lmp" style="margin-top:0">First day of last period</label><input type="date" id="lmp" value="${lmp}" max="${T}"><p class="mut xs" style="margin-top:6px">Due date is 280 days from the first day of your last period. Your midwife or doctor may adjust it after a scan.</p></div>
 <div class="card"><div class="row between"><h3>Today's log</h3><button class="link" data-act="log">${Object.keys(S.logs[T]||{}).length?'edit':'add'}</button></div>${logSummary(S.logs[T]||{})||'<p class="mut sm" style="margin:4px 0 0">Log symptoms, mood, weight and notes.</p>'}</div>`;
}
function pillToday(){
 const p=S.pill,T=today();if(!p.start)return `<div class="card"><h3>Pill tracker</h3><p class="mut sm">Set your pack start date in More → Pill tracker.</p></div>`;
 const act=p.type==='28c'?28:+p.type,d=diff(p.start,T),day=((d%28)+28)%28+1,brk=day>act,taken=S.logs[T]&&S.logs[T].pill;
 return `<div class="card"><div class="row between"><div><h3>Pill · day ${day} of 28</h3><p class="mut sm" style="margin:0">${brk?'Break / placebo days':'Active pill'}</p></div><button class="chip" data-act="pill" aria-pressed="${!!taken}">${taken?'taken ✓':'mark taken'}</button></div></div>`;
}
function openPlate(){const c=C(),l=S.logs[c.T]||{},st=plateState(c,+l.cramp||0,heatOn());
 openSheet('Your uterus today',`<div class="plate" style="cursor:default">${plateSVG(st,{full:true,title:c.inPeriod?'Period, day '+c.day:'Cycle day '+c.day,sub:PH[c.phase][0].toLowerCase()})}</div><p style="margin-top:12px">${PLATE_WHAT[st.ph](st)}</p><div class="stats" style="margin-top:10px"><div class="stat"><b>${st.mm} mm</b><span>estimated lining</span></div><div class="stat"><b>${+l.cramp||0}/10</b><span>cramps today</span></div></div><p class="mut xs" style="margin-top:10px">An illustration based on your predicted cycle, not a scan.</p>`)}

/* ================= calendar ================= */
function vCal(){
 const c=C(),T=today(),[y,m]=calM.split('-').map(Number),first=new Date(y,m-1,1),off=(first.getDay()+6)%7,dim=new Date(y,m,0).getDate();
 let h=['M','T','W','T','F','S','S'].map(d=>`<div class="h">${d}</div>`).join('');for(let i=0;i<off;i++)h+='<div></div>';
 for(let d=1;d<=dim;d++){const k=y+'-'+pad(m)+'-'+pad(d),l=S.logs[k],cl=[];
  if(editMode){cl.push('edit');if(l&&BLEED.includes(l.flow))cl.push('on');if(k===T)cl.push('tod');h+=`<button class="${cl.join(' ')}" data-act="toggleDay" data-d="${k}" ${k>T?'disabled style="opacity:.3"':''}>${d}</button>`;continue}
  if(l&&BLEED.includes(l.flow))cl.push('per');else if(l&&l.flow==='spotting')cl.push('spot');else if(!c.none&&c.pred.has(k)&&k>T)cl.push('pred');else if(!c.none&&S.goal!=='pregnant'&&c.ovs.has(k))cl.push('ovu');else if(!c.none&&S.goal!=='pregnant'&&c.fer.has(k))cl.push('fer');
  if(!c.none&&c.pms.has(k)&&!cl.includes('per'))cl.push('pms');if(k===T)cl.push('tod');if(l&&Object.keys(l).some(x=>x!=='flow'))cl.push('has');if(l&&+l.cramp>=6)cl.push('cr');
  h+=`<button class="${cl.join(' ')}" data-act="day" data-d="${k}" aria-label="${fmtW(k)}">${d}</button>`}
 return `<div class="row between" style="margin:6px 0 8px"><button class="ib" data-act="month" data-v="-1" aria-label="Previous month">‹</button><b style="font:var(--dw) 20px var(--fd)">${MONL[m-1]} ${y}</b><button class="ib" data-act="month" data-v="1" aria-label="Next month">›</button></div>
 <div class="card"><div class="cal">${h}</div>
 ${editMode?'<p class="sm" style="margin:10px 0 0">Tap days to mark or unmark them as period days.</p>':`<div class="legend"><span><i style="background:var(--per)"></i>period</span><span><i style="box-shadow:inset 0 0 0 2px var(--per)"></i>predicted</span><span><i style="background:var(--ferS)"></i>fertile</span><span><i style="background:var(--fer)"></i>ovulation</span><span><i style="background:var(--pms);height:4px;border-radius:2px"></i>PMS</span><span><i style="background:var(--per);width:6px;height:6px"></i>bad cramps</span></div>`}</div>
 <div class="row"><button class="btn ${editMode?'':'line'}" data-act="editMode">${editMode?'Done editing':'Edit period dates'}</button>${editMode?'':`<button class="btn sec" data-act="month" data-v="0" style="width:auto">Today</button>`}</div>
 <p class="mut xs" style="margin-top:10px">Tap a past day to log it, or a future day to see what's predicted.</p>`;
}
function openPredict(d){
 const c=C();if(c.none||S.goal==='pregnant'){toast('No predictions for future days in this mode');return}
 const starts=[c.last.start].concat(c.starts),sB=starts.filter(x=>x<=d).pop(),sA=starts.find(x=>x>d),cday=sB?diff(sB,d)+1:null,pats=patterns(c),it=[];
 if(c.pred.has(d)){const pd=diff(sB,d)+1,ex=pats.filter(p=>p.when==='period'&&pd>=p.lo&&pd<=p.hi).map(p=>p.name);it.push(['--per','Period expected',`Day ${pd} of your predicted period. It could come up to ${pl(c.spread,'day')} earlier or later.`+(ex.length?` You often have ${ex.join(', ')} on this day.`:'')])}
 const o=c.ovList.find(x=>d>=add(x,-5)&&d<=add(x,1));
 if(o){const k=diff(o,d),ch=k===-2||k===-1?'peak':k===0||k===-3?'high':k===-4||k===-5?'medium':'low';it.push([d===o?'--ovu':'--fer',d===o?'Estimated ovulation':'Fertile window',`Chance of pregnancy: ${ch}. Estimate only, not a method of contraception.`])}
 if(c.pms.has(d)&&sA){const db=diff(d,sA),ex=pats.filter(p=>p.when==='pms'&&db>=p.lo&&db<=p.hi).map(p=>p.name);it.push(['--pms','PMS window',`${pl(db,'day')} before your next predicted period.`+(ex.length?` You often get ${ex.join(', ')} around then.`:'')])}
 if(!it.length)it.push(['--line','A regular cycle day','Nothing in particular is predicted for this day.']);
 openSheet(fmtW(d),`<p class="mut sm">${cday?'Around cycle day '+cday+' · ':''}prediction</p><ul class="list">${it.map(([col,t,x])=>`<li style="align-items:flex-start"><span class="dot" style="background:var(${col});margin-top:6px"></span><div><b>${t}</b><div class="sm mut">${esc(x)}</div></div></li>`).join('')}</ul><button class="btn sec" data-act="close" style="margin-top:12px">Close</button>`);
}

/* ================= log sheet ================= */
function openLog(d){
 const T=today();if(d>T){openPredict(d);return}logDate=d;
 const l=S.logs[d]||{},days=range(add(T,-13),T);
 const sec=cat=>`<div class="sec-h">${cat.t}</div><div class="chips">${cat.opts.map(o=>{const on=cat.one?l[cat.k]===o:(l[cat.k]||[]).includes(o);return `<button class="chip ${cat.f?'f':cat.v?'v':''}" data-act="lt" data-k="${cat.k}" data-v="${esc(o)}" aria-pressed="${on}">${esc(o)}</button>`}).join('')}</div>`;
 const order=S.goal==='ttc'?['flow','opk','fluid','sex','pain','mood','energy','sleep','digest','skin','crave','other','preg','ex','meds']:['flow','pain','mood','energy','sleep','digest','skin','crave','other','sex','fluid','opk','preg','ex','meds'];
 const v=+l.cramp||0;
 openSheet(d===T?'Today':fmtW(d),`
 <div class="daynav">${days.map(x=>`<button data-act="logday" data-d="${x}" aria-current="${x===d}">${WD[parse(x).getDay()].slice(0,2)}<b>${parse(x).getDate()}</b></button>`).join('')}</div>
 ${S.pill.on?`<div class="sec-h">Pill</div><div class="chips"><button class="chip" data-act="ltpill" aria-pressed="${!!l.pill}">pill taken</button></div>`:''}
 ${sec(CAT.flow)}
 <div class="sec-h">Cramp pain · <span id="lcl">${v}/10 ${CRAMPW[v]}</span></div><input type="range" id="lgCramp" min="0" max="10" value="${v}" aria-label="Cramp pain">
 ${order.slice(1).map(k=>sec(CAT[k])).join('')}
 <div class="sec-h">Measurements</div>
 <div class="three"><div><label class="xs mut" for="lg-bbt">BBT (°${S.units.temp})</label><input type="number" step="0.01" id="lg-bbt" inputmode="decimal" value="${l.bbt||''}" placeholder="${S.units.temp==='C'?'36.50':'97.70'}"></div><div><label class="xs mut" for="lg-w">Weight (${S.units.weight})</label><input type="number" step="0.1" id="lg-w" inputmode="decimal" value="${l.weight||''}"></div><div><label class="xs mut" for="lg-wa">Water (glasses)</label><input type="number" step="1" min="0" id="lg-wa" inputmode="numeric" value="${l.water||''}"></div></div>
 <div class="sec-h">Your tags</div><div class="chips">${S.tags.map(t=>`<button class="chip v" data-act="ltag" data-v="${esc(t)}" aria-pressed="${(l.tags||[]).includes(t)}">${esc(t)}</button>`).join('')}</div>
 <div class="row" style="margin-top:8px"><input type="text" id="lg-newtag" maxlength="24" placeholder="New tag, e.g. caffeine, travel"><button class="btn sm sec" data-act="addtag">Add</button></div>
 <div class="sec-h">Dear Ute (note)</div><textarea id="lg-note" maxlength="2000" placeholder="Anything else?">${esc(l.note||'')}</textarea>
 <button class="btn" data-act="close" style="margin-top:14px">Done</button>`,s=>{
  const num=(id,k,lo,hi)=>{const el=s.querySelector(id);el.addEventListener('change',()=>{const v=parseFloat(el.value),L=lg(d);if(!isNaN(v)&&v>=lo&&v<=hi)L[k]=v;else{delete L[k];if(el.value)toast('That value looks off');el.value=''}afterLog(d)})};
  num('#lg-bbt','bbt',S.units.temp==='C'?34:93,S.units.temp==='C'?40:104);num('#lg-w','weight',20,400);num('#lg-wa','water',0,40);
  const nt=s.querySelector('#lg-note');nt.addEventListener('input',()=>{lg(d).note=nt.value;clean(d);save()});
  const cr=s.querySelector('#lgCramp');cr.addEventListener('input',()=>{s.querySelector('#lcl').textContent=cr.value+'/10 '+CRAMPW[+cr.value]});cr.addEventListener('change',()=>{lg(d).cramp=+cr.value;afterLog(d)});
 });
}
