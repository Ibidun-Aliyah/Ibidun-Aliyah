/* ================= Period Wrapped (shareable story cards) ================= */
let wIdx=0;
function wStats(){
 const T=today(),yr=T.slice(0,4),c=C(),inYr=k=>k.startsWith(yr);
 const ps=c.all.filter(p=>!p.seed&&inYr(p.start)),bleed=Object.keys(S.logs).filter(k=>inYr(k)&&BLEED.includes(S.logs[k].flow));
 const cr=Object.keys(S.logs).filter(k=>inYr(k)&&+S.logs[k].cramp>0),worst=cr.reduce((a,d)=>!a||+S.logs[d].cramp>+S.logs[a].cramp?d:a,null);
 const byPD={};ps.forEach(p=>range(p.start,add(p.start,6)).forEach((d,i)=>{const v=+(S.logs[d]&&S.logs[d].cramp)||0;if(v)(byPD[i+1]||(byPD[i+1]=[])).push(v)}));
 const boss=Object.entries(byPD).map(([d,a])=>[+d,mean(a)]).sort((a,b)=>b[1]-a[1])[0];
 const cnt=k=>{const m={};Object.keys(S.logs).filter(inYr).forEach(d=>[].concat(S.logs[d][k]||[]).forEach(v=>m[v]=(m[v]||0)+1));return Object.entries(m).sort((a,b)=>b[1]-a[1])[0]};
 const crave=cnt('crave'),mood=cnt('mood'),sev=cr.filter(d=>+S.logs[d].cramp>=7).length;
 const lens=c.cycles.filter(x=>!x.seed&&inYr(x.start)&&x.len>=15&&x.len<=60).map(x=>x.len);
 const stars=Object.entries(S.stars).filter(([d])=>inYr(d)).reduce((n,[,a])=>n+a.length,0);
 let persona=['The Steady Moon','Quietly handling it, month after month. Unbothered, moisturised, in her lane.'];
 if(sev>=5)persona=['The Cramp Warrior',`${sev} days of 7/10 cramps and still standing. Heat pad in one hand, painkillers in the other.`];
 else if(crave&&crave[0]==='chocolate')persona=['The Chocolate Philosopher',`Deep thoughts, deeper cravings. Chocolate called ${pl(crave[1],'time')} this year, and you answered.`];
 else if(crave&&crave[0]==='salty')persona=['The Salty Queen',`Crisps over cake, every time. ${pl(crave[1],'salty craving')} logged.`];
 else if(crave&&crave[0]==='sweet')persona=['The Sugar Plum Fairy',`Sweet tooth, sweeter soul. ${pl(crave[1],'sugar craving')} logged.`];
 else if(crave&&crave[0]==='carbs')persona=['The Carb Connoisseur',`Toast is a love language. ${pl(crave[1],'carb craving')} logged.`];
 else if(mood&&['sad','sensitive'].includes(mood[0]))persona=['The Soft Poet','Feels everything, fully. That isn\'t weakness, it\'s range.'];
 else if(mood&&mood[0]==='irritable')persona=['The Dragon Who Needs a Nap','Fierce, fiery, and honestly just tired. Valid.'];
 return{yr,periods:ps.length,bleed:bleed.length,bleedSet:new Set(bleed.map(k=>diff(yr+'-01-01',k))),cr:cr.length,worst,worstV:worst?+S.logs[worst].cramp:0,heat:S.heatMin||0,boss,persona,avgC:lens.length?Math.round(mean(lens)):c.avg,avgP:c.avgP,longest:lens.length?Math.max(...lens):null,shortest:lens.length?Math.min(...lens):null,stars,games:S.plays||0};
}
function vWrapped(){
 const w=wStats();
 if(!w.periods)return `${back}<div class="card"><p class="sm" style="margin:0">Your Wrapped fills up as you log periods this year. Log your first one and come back.</p></div>`;
 return `${back}<p class="mut sm">Your ${w.yr}, made into story cards. Download one and post it, or send it to the group chat. You choose what to share.</p><canvas class="wcv" id="wc" width="1080" height="1920" aria-label="Wrapped card"></canvas><div class="wdots" id="wdots">${WCARDS.map((_,i)=>`<button data-act="wgo" data-v="${i}" aria-label="Card ${i+1}" aria-current="${i===wIdx}"></button>`).join('')}</div><div class="row" style="justify-content:center"><button class="btn sm sec" data-act="wstep" data-v="-1">‹ Prev</button><button class="btn sm" data-act="wsave">Save card</button><button class="btn sm sec" data-act="wstep" data-v="1">Next ›</button></div><p class="mut xs" id="wmsg" style="text-align:center;margin-top:8px"></p>`;
}
const WCARDS=[
 (x,w)=>{wBg(x,'#f3ece1');wFrame(x,'#7a5a4c');wT(x,'MY '+w.yr,540,250,44,'#7a5a4c',{ls:12,w:600});wT(x,'Period',540,420,170,'#33241f',{it:1});wT(x,'Wrapped',540,580,170,'#33241f',{it:1});wUterus(x,540,1000,1.5);wT(x,String(w.periods),540,1480,240,'#9b2335',{w:600});wT(x,w.periods===1?'period. Handled.':'periods. Every single one handled.',540,1580,54,'#33241f',{it:1});wFoot(x,w,'#7a5a4c')},
 (x,w)=>{wBg(x,'#f3ece1');wFrame(x,'#7a5a4c');wT(x,'I bled for',540,250,70,'#7a5a4c',{it:1});wT(x,w.bleed+' days',540,410,170,'#9b2335',{w:600});wT(x,'and still showed up.',540,510,66,'#33241f',{it:1});
  for(let i=0;i<365;i++){const col=i%19,row=Math.floor(i/19),cx=170+col*39,cy=640+row*39;x.beginPath();x.arc(cx,cy,12,0,7);x.fillStyle=w.bleedSet.has(i)?'#9b2335':'#33241f1c';x.fill()}
  wT(x,`Each dot is a day of ${w.yr}. Wine = period.`,540,1520,42,'#33241f',{it:1});wFoot(x,w,'#7a5a4c')},
 (x,w)=>{wBg(x,'#4a1a26');wFrame(x,'#d9a8a8');wT(x,'CRAMP REPORT',540,250,46,'#f2c7c7',{ls:10,w:600});
  const R=[[String(w.cr),'days of cramps survived'],[w.worst?w.worstV+'/10':'–',w.worst?`worst day: ${fmt(w.worst)}, the villain`:'no cramps logged'],[w.heat+' min','under the heat pad'],[w.boss?'Day '+w.boss[0]:'–','always the boss fight']];
  R.forEach(([a,b],i)=>{const y=520+i*300;wT(x,a,540,y,150,'#fbefe6',{w:600});wT(x,b,540,y+75,48,'#f2c7c7',{it:1})});wFoot(x,w,'#d9a8a8')},
 (x,w)=>{wBg(x,'#f3ece1');wFrame(x,'#7a5a4c');wT(x,'My period personality',540,250,64,'#7a5a4c',{it:1});wSprig(x,540,640);const nm=w.persona[0].split(' ');const half=Math.ceil(nm.length/2);wT(x,nm.slice(0,half).join(' '),540,1030,120,'#9b2335',{w:600,it:1});wT(x,nm.slice(half).join(' '),540,1160,120,'#9b2335',{w:600,it:1});wWrap(x,w.persona[1],540,1320,56,'#33241f',820,76);wFoot(x,w,'#7a5a4c')},
 (x,w)=>{wBg(x,'#dfe9e2');wFrame(x,'#4d6b5c');wT(x,'Cycle stats',540,260,110,'#23352c',{it:1});
  const R=[[w.avgC+' days','average cycle'],[w.avgP+' days','average period'],[w.longest?w.shortest+'–'+w.longest:'–','shortest to longest cycle'],[String(w.stars),'gold stars for tiny wins']];
  R.forEach(([a,b],i)=>{const y=530+i*290;wT(x,a,540,y,130,'#23352c',{w:600});wT(x,b,540,y+70,48,'#4d6b5c',{it:1})});wFoot(x,w,'#4d6b5c')}];
function wBg(x,c){x.fillStyle=c;x.fillRect(0,0,1080,1920);x.globalAlpha=.05;for(let i=0;i<2600;i++){x.fillStyle=i%2?'#000':'#fff';x.fillRect((i*733)%1080,(i*397)%1920,2,2)}x.globalAlpha=1}
function wFrame(x,c){x.strokeStyle=c;x.lineWidth=2;x.strokeRect(40,40,1000,1840);x.lineWidth=1;x.strokeRect(54,54,972,1812)}
function wT(x,t,X,Y,size,col,{w=500,it=0,ls=0}={}){x.font=`${it?'italic ':''}${w} ${size}px "Cormorant Garamond", Georgia, serif`;x.fillStyle=col;x.textAlign='center';if(ls&&'letterSpacing' in x){x.letterSpacing=ls+'px'}x.fillText(t,X,Y);if('letterSpacing' in x)x.letterSpacing='0px'}
function wWrap(x,t,X,Y,size,col,maxW,lh){x.font=`italic 500 ${size}px "Cormorant Garamond", Georgia, serif`;const words=t.split(' ');let line='',y=Y;for(const wd of words){const test=line?line+' '+wd:wd;if(x.measureText(test).width>maxW&&line){wT(x,line,X,y,size,col,{it:1});line=wd;y+=lh}else line=test}wT(x,line,X,y,size,col,{it:1})}
function wFoot(x,w,c){wT(x,`Love, Ute · my ${w.yr} Period Wrapped`,540,1820,34,c,{it:1})}
function wUterus(x,X,Y,s){x.save();x.translate(X-300*s,Y-310*s);x.scale(s,s);x.lineCap='round';
 for(const tp of [PL_TR,PL_TL]){const p=new Path2D(tp);x.strokeStyle='#7a5a4c';x.lineWidth=17;x.stroke(p);x.strokeStyle='#e3a5a5';x.lineWidth=14;x.stroke(p)}
 [[492,300],[108,300]].forEach(([a,b])=>{x.beginPath();x.ellipse(a,b,34,23,0,0,7);x.fillStyle='#ecd0c2';x.fill();x.strokeStyle='#7a5a4c';x.lineWidth=1.4;x.stroke()});
 const o=new Path2D(PL_OUTER),g=x.createRadialGradient(250,220,10,300,300,260);g.addColorStop(0,'#f0c2bd');g.addColorStop(.6,'#dd9a99');g.addColorStop(1,'#b96a72');x.fillStyle=g;x.fill(o);x.strokeStyle='#3a2a24';x.lineWidth=1.8;x.stroke(o);
 const e=new Path2D(PL_ENDO);x.fillStyle='#f4d9d0';x.fill(e);x.save();x.clip(e);x.strokeStyle='#a5384d';x.lineWidth=24;x.stroke(e);x.restore();x.strokeStyle='#3a2a24';x.lineWidth=1.2;x.stroke(e);x.restore()}
function wSprig(x,X,Y){x.save();x.translate(X,Y);x.strokeStyle='#7a5a4c';x.lineWidth=4;x.beginPath();x.moveTo(-260,160);x.bezierCurveTo(-100,60,40,40,240,-140);x.stroke();
 [[-150,100,-30],[-40,50,20],[80,0,-10],[170,-80,30]].forEach(([a,b,r])=>{x.save();x.translate(a,b);x.rotate(r*Math.PI/180);x.fillStyle='#a9b48f';x.beginPath();x.ellipse(0,-22,14,30,0,0,7);x.fill();x.restore()});
 [[-90,60,46],[20,10,56],[150,-60,48],[230,-140,36]].forEach(([a,b,r])=>{for(let i=0;i<5;i++){x.save();x.translate(a,b);x.rotate(i*72*Math.PI/180);x.fillStyle='#f2d4cf';x.strokeStyle='#7a5a4c';x.lineWidth=2;x.beginPath();x.ellipse(0,-r*.55,r*.42,r*.62,0,0,7);x.fill();x.stroke();x.restore()}x.fillStyle='#d9a441';x.beginPath();x.arc(a,b,r*.18,0,7);x.fill()});x.restore()}
function wDraw(){const cv=$('#wc');if(!cv)return;const x=cv.getContext('2d');x.clearRect(0,0,1080,1920);WCARDS[wIdx](x,wStats());document.querySelectorAll('#wdots button').forEach((b,i)=>b.setAttribute('aria-current',i===wIdx))}
async function wSave(){const cv=$('#wc'),msg=$('#wmsg');if(!cv)return;cv.toBlob(async blob=>{if(!blob){msg.textContent='Could not make the image.';return}const r=await offer(`period-wrapped-${today().slice(0,4)}-${wIdx+1}.png`,blob,'image/png');msg.textContent=r===true?'Saved! Post it or send it to the group chat.':r==='cancelled'?'':'Downloads are blocked here. In the phone app this opens your share sheet.'},'image/png')}
