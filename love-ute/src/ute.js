/* ================= Love, Ute: letters + Hormone GC ================= */
let uteTab='letters';
const OPEN={
 period:["I'm redecorating this week, so sorry about the noise.","Big clear-out happening downstairs. Everything must go.","I know I'm being a lot today. I promise it's temporary, like a storm with good manners."],
 follicular:["The renovation is done. Estrogen is moving the furniture back in.","Fresh paint, open windows. You might feel lighter this week.","FSH is fussing over the new eggs like a proud gardener."],
 fertile:["Postcard from Glow Town! LH is throwing a party and the weather is lovely.","Big week here: an egg is getting ready for an adventure.","You might feel extra shiny right now. That's us, peaking."],
 luteal:["Progesterone has the heating on and the lights low. Cozy season has started.","Things are settling down here. If you feel softer or snackier, that's part of the plan."],
 pms:["Fair warning: I might get a bit dramatic this week. It's not you, it's me.","Hormones are dropping and I'm packing up for the next renovation. Be gentle with us both."],
 late:["I'm running a little late. Stress, travel, illness and big life stuff can all hold me up.","No sign of me yet. If there's any chance of pregnancy, a test will settle your mind."]};
const CRAMPLINE=v=>v>=8?`I know the cramps are brutal today (${v}/10). That's me squeezing hard. Heat on your belly, an anti-inflammatory painkiller if it's safe for you, and lie down. If it's this bad every month, please tell a doctor. You don't have to just put up with it.`:v>=5?`Sorry about the cramps (${v}/10). That's me squeezing to clear things out. Heat helps me relax.`:v>0?`Just a little squeeze from me today (${v}/10). Nothing a warm drink can't fix.`:'';
const SYMLINE={tired:"Tired is allowed. Lower the bar today.",headache:"Headaches can come with the estrogen drop. Water and a dark room help.",bloating:"The bloating is water I'm hoarding, sorry. Water and less salt help, weirdly.",chocolate:"The chocolate craving is real. Dark chocolate even has magnesium.",acne:"Spots show up when Estrogen leaves the room. They'll calm down.",'lower back pain':"Lower back pain is me again. A heat pad on your back helps."};
const MOODLINE={sad:"If you feel low, that's the hormone drop talking. It isn't the truth about you.",anxious:"If your head is busy, try Bunny Breaths in Escape. One minute.",irritable:"Irritable? Totally valid. Nobody gets to be annoyed at you for being annoyed today.",sensitive:"Feeling tender is okay. Be gentle with you."};
const TIP={period:"Today's prescription: heat pad, comfy clothes, and nothing you don't have to do.",follicular:"Good week to try something new or start that thing you've been putting off.",fertile:"Good week to see people and wear the nice outfit.",luteal:"Plan cozy evenings this week and keep snacks close.",pms:"Keep your heat pad and painkillers where you can reach them.",late:"Whatever's going on, I'll be along soon. Look after yourself."};
const SIGN=["love, Ute","your biggest fan, Ute","xx Ute (and the girls)","hugs from downstairs, Ute"];
function letterFor(d,phase,pday){
 const r=rng(hsh(d+'ute')),l=S.logs[d]||{},nm=esc(S.name||'you'),ps=[`Dear ${nm},`,pick(OPEN[phase]||OPEN.luteal,r)];
 const cl=CRAMPLINE(+l.cramp||0);if(cl)ps.push(cl);
 const all=[].concat(l.pain||[],l.digest||[],l.skin||[],l.crave||[],l.energy==='exhausted'||l.energy==='low'?['tired']:[]);const sy=all.find(x=>SYMLINE[x]);if(sy)ps.push(SYMLINE[sy]);
 const md=(l.mood||[]).find(m=>MOODLINE[m]);if(md)ps.push(MOODLINE[md]);
 if(typeof mOn==='function'&&mOn()&&phase==='period')ps.push('And remember: this is something Allah has decreed for the daughters of Adam. Resting now is not falling behind.');
 ps.push(TIP[phase]||TIP.luteal);return{ps,sign:pick(SIGN,r)};
}
const GC={
 period:[['Progesterone',"ok I'm clocking out. long two weeks. night"],['Ute','SHEDDING SEASON. everything must go'],['Estrogen','brb, back in a few days to make her glow'],['FSH',"already starting on next month's egg, don't mind me"]],
 follicular:[['Estrogen','IM BACK. who missed me'],['FSH','eggs are growing nicely, thank you for asking'],['Ute','new lining going up. very fresh, very clean']],
 fertile:[['LH','LH HAS ENTERED THE CHAT'],['LH',"releasing the egg soon. it's a whole event"],['Estrogen',"we're peaking babe. main character energy"]],
 luteal:[['Progesterone','taking over now. lights low, heating on'],['Progesterone',"you might get hungrier and sleepier. that's me, sorry not sorry"]],
 pms:[['Ute','just a heads up, I might get dramatic this week'],['Estrogen',"I'm dipping in and out. if moods go wobbly, it's us, not you"],['Progesterone','leaving soon. it was nice while it lasted']],
 late:[['Ute',"I'm running late, stuck in traffic"],['Progesterone','still here, still holding the door'],['FSH','stress can delay things. if there might be a pregnancy, a test settles it']]};
const WHO={Ute:'#f2a1ad',Estrogen:'#ffd54d',Progesterone:'#c6b4f5',LH:'#9fd0e6',FSH:'#b9e3d0'};
const KEYS=[
 [/\bnot (good|great|okay|ok|fine)\b/,'mood','sad',[['Progesterone',"I'm sorry. when we drop, everything feels heavier. that's chemistry, not the truth about you <3"],['Ute','the "I\'m not okay" button in Escape has a few things that might help']]],
 [/cramp|stomach ?ache|belly ?ache|\bpain|\bhurt/,'sym','cramps',[['Ute',"that's me!! I squeeze to clear things out. heat on your belly helps me relax, and painkillers if you can take them. log how bad it is on Today so we can track it"]]],
 [/head ?ache|migraine/,'pain','headache',[['Estrogen','my drop can cause headaches, sorry. water, dark room, be gentle']]],
 [/tired|exhaust|sleepy|no energy|drained/,'energy','low',[['Estrogen',"my levels are low right now, that's why. naps are allowed, officially"]]],
 [/bloat/,'digest','bloating',[['Progesterone','water retention, my bad. water and less salt help, weirdly']]],
 [/hungry|crav|chocolate|snack|starving/,'crave','sweet',[['Progesterone','my fault, I raise your appetite. eat the snack, I insist']]],
 [/acne|pimple|zit|breakout/,'skin','acne',[['Estrogen',"androgens sneak out when I'm away. they'll calm down soon"]]],
 [/nause|queasy/,'digest','nausea',[['Ute','ginger tea and little snacks. sorry, that one is me too']]],
 [/\b(sad|cry|crying|cried|low|depressed|down|hopeless|awful|miserable)\b/,'mood','sad',[['Progesterone',"when we drop, everything feels heavier. that's chemistry, not the truth about you <3"],['Ute','we love you. the Escape tab has things for days like this']]],
 [/anx|worr|stress|panic|overwhelm/,'mood','anxious',[['Progesterone','deep breath with me. Bunny Breaths in Escape is good for this']]],
 [/\b(angry|annoyed|annoying|cranky|irritated|irritable|mad|rage)\b/,'mood','irritable',[['Ute','valid. honestly, valid.'],['Estrogen',"we'll take the blame for this one"]]],
 [/\b(happy|good|great|amazing|better|fine)\b/,'mood','happy',[['Estrogen','love that for us!!'],['Ute','noting this down. write yourself a Glow Mail note while you feel good?']]],
 [/pregnan|\blate\b/,null,null,[['FSH','if there could be a pregnancy, a test from the day your period is due is the quickest way to know'],['Ute',"and if you're worried, a doctor or clinic can help"]]]];
function vUte(){
 const c=C(),T=today(),seg=`<div class="seg"><button data-act="uteTab" data-v="letters" aria-pressed="${uteTab==='letters'}">Letters</button><button data-act="uteTab" data-v="gc" aria-pressed="${uteTab==='gc'}">Hormone GC</button></div>`;
 const phase=c.none?'follicular':c.phase;
 if(uteTab==='gc'){
  ensureGC(c);
  const rows=S.chat.slice(-60).map(m=>m.sys?`<div class="sys">${esc(m.text)}</div>`:m.who==='me'?`<div class="msg me"><div class="bub">${esc(m.text)}</div></div>`:`<div class="msg"><span class="av" style="background:${WHO[m.who]}">${m.who==='Progesterone'?'P':m.who==='Estrogen'?'E':m.who}</span><div class="bub"><i>${m.who==='Ute'?'Ute (uterus)':m.who}</i>${esc(m.text)}</div></div>`).join('');
  return `${seg}<p class="mut xs" style="text-align:center;margin:2px 0 8px">Ute, Estrogen, Progesterone, LH and FSH · what you text here is saved to today's log</p><div class="chat" id="chat">${rows}</div><form class="sendbar" id="gcform"><input type="text" id="gcin" maxlength="200" placeholder="tell the gc how you feel..." autocomplete="off" aria-label="Message the group chat"><button class="btn sm" type="submit">send</button></form>`;
 }
 if(!S.letters[T])S.letters[T]={phase,day:c.day||1};
 if(!S.letters[T].read){S.letters[T].read=true;save()}
 const L0=S.letters[T],lt=letterFor(T,L0.phase);
 const glowOpen=S.glow.find(g=>g.opened===T),glowNext=(c.inPeriod||c.phase==='pms')&&!glowOpen?S.glow.find(g=>!g.opened):null;
 const past=Object.keys(S.letters).filter(d=>d<T).sort().reverse().slice(0,12);
 return `${seg}<div class="letter"><div class="stamp"><span>DAY<b>${L0.day}</b></span></div>${lt.ps.map(p=>`<p>${p}</p>`).join('')}<p class="sig">${lt.sign}</p></div>
 <div class="card"><h3>Write back</h3>${L0.reply?`<p style="margin:4px 0">You wrote: "${esc(L0.reply)}"</p><p class="mut sm" style="margin:0">Ute stuck it on her fridge.</p>`:`<div class="chips" style="margin-top:6px">${['ok bestie','please be quieter','sending snacks','thank you, Ute',"I'm not okay"].map(t=>`<button class="chip" data-act="reply" data-v="${esc(t)}">${esc(t)}</button>`).join('')}</div>`}</div>
 ${glowOpen?`<div class="card tint"><h3>Glow Mail, from you</h3><p class="mut xs" style="margin:0">Written ${fmt(glowOpen.written)}</p><div class="letter"><p>${esc(glowOpen.text)}</p></div></div>`:glowNext?`<div class="card tint"><h3>You've got Glow Mail</h3><p class="sm" style="margin:4px 0 8px">Ute found a note you wrote on a good day.</p><button class="btn sm" data-act="openGlow">open it</button></div>`:''}
 ${past.length?`<h2>Mailbox</h2>${past.map(d=>{const x=S.letters[d],t=letterFor(d,x.phase||'luteal');return `<details class="art"><summary>${fmtW(d)} <span class="mut sm">· ${(PH[x.phase]||PH.luteal)[1]}</span></summary><div class="letter">${t.ps.map(p=>`<p>${p}</p>`).join('')}<p class="sig">${t.sign}</p></div>${x.reply?`<p class="mut sm">You wrote back: "${esc(x.reply)}"</p>`:''}</details>`}).join('')}`:''}`;
}
function ensureGC(c){const T=today();if(S.chatDays[T])return;S.chatDays[T]=1;const ph=c.none?'follicular':c.phase;S.chat.push({sys:1,text:`${fmtW(T)} · ${PH[ph][0]}`+(c.inPeriod?` · day ${c.day}`:'')});for(const [w,t] of GC[ph])S.chat.push({who:w,text:t});S.chat=S.chat.slice(-150);save()}
function gcSend(text){
 const T=today(),lc=text.toLowerCase(),l=lg(T);S.chat.push({who:'me',text});let out=[],neg=false;
 for(const [re,kind,val,rep] of KEYS){if(neg&&val==='happy')continue;if(re.test(lc)){if(re===KEYS[0][0])neg=true;out.push(...rep);if(kind==='sym'){(l.pain||(l.pain=[])).includes(val)||l.pain.push(val)}else if(kind==='energy'){l.energy=val}else if(kind){const a=l[kind]||(l[kind]=[]);if(!a.includes(val))a.push(val)}}}
 if(!out.length){out=[pick([['Ute','I hear you. writing it down for later'],['Estrogen','noted!! telling the others'],['FSH','logged it in the group notes'],['Progesterone','mm. sending you a warm blanket']],Math.random)];l.note=((l.note?l.note+'\n':'')+text).slice(0,2000)}
 clean(T);earn('gc:'+T,3,'texted the GC');save();render();
 out.slice(0,3).forEach((m,i)=>setTimeout(()=>{S.chat.push({who:m[0],text:m[1]});S.chat=S.chat.slice(-150);save();if(view==='ute'&&uteTab==='gc'&&!sub)render()},700*(i+1)));
}
