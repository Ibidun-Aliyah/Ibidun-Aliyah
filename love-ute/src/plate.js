/* ================= the painted uterus plate ================= */
const PL_SEP='#3a2a24',PL_SEPL='#7a5a4c';
const PL_OUTER='M300 150C376 148 428 170 430 212C432 262 400 322 354 364C341 376 335 389 334 405L333 452C333 467 319 476 300 476C281 476 267 467 267 452L266 405C265 389 259 376 246 364C200 322 168 262 170 212C172 170 224 152 300 150Z';
const PL_ENDO='M300 192C356 190 394 202 396 222C398 254 364 300 318 344L309 366L291 366L282 344C236 300 202 254 204 222C206 202 244 194 300 192Z';
const PL_TR='M418 196C448 178 486 178 512 196C532 210 540 232 534 254',PL_TL='M182 196C152 178 114 178 88 196C68 210 60 232 66 254';
const plMix=(c1,c2,t)=>{const p=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));const a=p(c1),b=p(c2);return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
/* st = {ph:'period'|'follicular'|'ovulation'|'luteal'|'late', pday, frac, egg:0..2|-1, t(thickness), pain, heat, full, title, sub} */
function plateState(c,pain,heat){
 const st={pain:pain||0,heat:!!heat,egg:-1,pday:0,frac:0};
 if(c.none){st.ph='follicular';st.frac=.4}
 else if(c.inPeriod){st.ph='period';st.pday=c.day;const P=Math.max(c.avgP,c.last.len,c.day);st.t=Math.max(2.5,15-(c.day-1)*(12/Math.max(1,P-1)))}
 else if(c.dov>=-1&&c.dov<=1){st.ph='ovulation';st.egg=c.dov<0?-1:c.dov;if(c.dov>=0)st.egg=c.dov}
 else if(c.dov<-1){st.ph='follicular';const span=Math.max(1,diff(c.last.start,c.ov)-1);st.frac=Math.min(1,Math.max(0,(c.day-c.avgP)/Math.max(1,span-c.avgP)))}
 else{const toNext=diff(c.T,c.next);st.ph=toNext<=5?'late':'luteal';st.frac=Math.min(1,(c.dov-1)/Math.max(1,c.luteal-6));st.fade=st.ph==='late'?Math.min(1,(5-toNext)/5):0}
 if(st.t==null)st.t=st.ph==='follicular'?4+7*st.frac:st.ph==='ovulation'?11:Math.min(19,12+st.frac*7);
 st.mm=Math.round(st.t*.8);
 return st;
}
function plateSVG(st,{full=false,title='',sub=''}={}){
 const ph=st.ph,t=st.t,eff=Math.max(0,st.pain-(st.heat?3:0)),k=eff/10;
 const endoA=ph==='period'?'#7d1a2e':ph==='follicular'?'#b84a5c':'#a5384d',endoB=ph==='period'?'#a32a40':ph==='follicular'?'#d77786':'#c95a6e';
 const vb=full?'0 0 600 640':'34 132 532 380';
 let s=`<svg viewBox="${vb}" role="img" aria-label="Painted uterus: ${esc(sub||ph)}"><defs>
 <filter id="pgrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .23  0 0 0 0 .16  0 0 0 0 .14  0 0 0 .09 0"/></filter>
 <filter id="ppaint" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="8" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3"/></filter>
 <filter id="ptex"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .08  0 0 0 0 .12  0 0 0 .22 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <radialGradient id="pbody" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="${plMix('#f0c2bd','#e8a2a2',k)}"/><stop offset=".55" stop-color="${plMix('#dd9a99','#cf6f77',k)}"/><stop offset="1" stop-color="${plMix('#b96a72','#9c3343',k)}"/></radialGradient>
 <radialGradient id="pov" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6e2d6"/><stop offset="1" stop-color="#d9b3a2"/></radialGradient>
 <linearGradient id="pendo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${endoB}"/><stop offset="1" stop-color="${endoA}"/></linearGradient>
 <pattern id="phatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="5" stroke="${PL_SEP}" stroke-width=".6" opacity=".45"/></pattern>
 <linearGradient id="phm" x1="0" y1="0" x2="1" y2="1"><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient>
 <mask id="phmask"><rect width="600" height="640" fill="url(#phm)"/></mask>
 <clipPath id="poc"><path d="${PL_OUTER}"/></clipPath><clipPath id="pec"><path d="${PL_ENDO}"/></clipPath>
 <radialGradient id="pache"><stop offset="0" stop-color="#c0263c" stop-opacity=".55"/><stop offset="1" stop-color="#c0263c" stop-opacity="0"/></radialGradient>
 <radialGradient id="pwarm"><stop offset="0" stop-color="#e9a03b" stop-opacity=".5"/><stop offset="1" stop-color="#e9a03b" stop-opacity="0"/></radialGradient>
 </defs><rect width="600" height="640" fill="#f7f0e4"/><rect width="600" height="640" filter="url(#pgrain)"/>`;
 if(full)s+=`<rect x="18" y="18" width="564" height="604" fill="none" stroke="${PL_SEPL}" stroke-width=".8"/><rect x="24" y="24" width="552" height="592" fill="none" stroke="${PL_SEPL}" stroke-width=".4"/><text x="48" y="96" font-family="Cormorant Garamond" font-style="italic" font-weight="600" font-size="28" fill="${PL_SEP}">${esc(title)}</text><text x="48" y="118" font-family="Cormorant Garamond" font-style="italic" font-size="17" fill="${PL_SEPL}">${esc(sub)}</text>`;
 s+=plSprig(st,full);
 if(eff>0)s+=`<ellipse class="pulse" style="--sp:${(2-k).toFixed(2)}s;--o2:.15" cx="300" cy="330" rx="${170+eff*6}" ry="${150+eff*5}" fill="url(#pache)" opacity="${(.35+k*.65).toFixed(2)}"/>`;
 if(st.heat)s+=`<ellipse cx="300" cy="350" rx="190" ry="160" fill="url(#pwarm)"/>`;
 s+=`<g${eff>0?` class="squeeze" style="--sp:${(2-k).toFixed(2)}s;--sx:${(1-k*.03).toFixed(3)};--sy:${(1+k*.012).toFixed(3)}"`:''}>`;
 s+=`<path d="M470 300C448 292 428 268 420 240M130 300C152 292 172 268 180 240" stroke="#c89a8f" stroke-width="5" fill="none" stroke-linecap="round"/>`;
 for(const tp of [PL_TR,PL_TL])s+=`<path d="${tp}" stroke="${PL_SEPL}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="${tp}" stroke="#e3a5a5" stroke-width="14" fill="none" stroke-linecap="round"/><path d="${tp}" stroke="#f1c7c2" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>`;
 const fim=(x,y,f)=>[[-14,8],[-6,16],[4,18],[12,12],[18,2]].map(([a,b])=>`<path d="M${x} ${y}q${a*f*.6} ${b*.4} ${a*f} ${b}" stroke="${PL_SEPL}" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="M${x} ${y}q${a*f*.6} ${b*.4} ${a*f} ${b}" stroke="#e8acac" stroke-width="3.5" stroke-linecap="round" fill="none"/>`).join('');
 s+=fim(534,254,1)+fim(66,254,-1);
 const ovary=(cx,cy,right)=>{let o=`<ellipse cx="${cx}" cy="${cy}" rx="34" ry="23" fill="url(#pov)" stroke="${PL_SEPL}" stroke-width="1.2" filter="url(#ppaint)"/>`;[[-16,-6,3.2],[-6,8,2.6],[12,-9,2.8],[-20,6,2.2]].forEach(([a,b,r])=>o+=`<circle cx="${cx+a}" cy="${cy+b}" r="${r}" fill="#fbeee6" stroke="${PL_SEPL}" stroke-width=".6"/>`);
  if(right){if(ph==='follicular'){const r=4+st.frac*9;o+=`<circle cx="${cx+8}" cy="${cy+2}" r="${r.toFixed(1)}" fill="#fff6ee" stroke="${PL_SEPL}" stroke-width=".8"/>`}
   if(ph==='ovulation'){if(st.egg<0)o+=`<circle cx="${cx+8}" cy="${cy+2}" r="13" fill="#fff6ee" stroke="${PL_SEPL}" stroke-width=".8"/>`;else o+=`<path d="M${cx-3} ${cy+2}a11 11 0 1 1 22 0" fill="#f3c86a" stroke="${PL_SEPL}" stroke-width=".8"/>`}
   if(ph==='luteal'||ph==='late'){const fade=st.fade||0;o+=`<circle cx="${cx+8}" cy="${cy+2}" r="${(12-fade*5).toFixed(1)}" fill="${plMix('#e8b64c','#efe3d6',fade)}" stroke="${PL_SEPL}" stroke-width=".8"/>`}}
  return o};
 s+=ovary(492,300,true)+ovary(108,300,false);
 s+=`<g filter="url(#ppaint)"><path d="${PL_OUTER}" fill="url(#pbody)" stroke="${PL_SEP}" stroke-width="1.6"/></g><g clip-path="url(#poc)">`;
 for(let i=1;i<=6;i++){const sc=1-i*.035;s+=`<path d="${PL_OUTER}" transform="translate(${300*(1-sc)} ${305*(1-sc)}) scale(${sc})" fill="none" stroke="${plMix('#c98585','#8e1f35',k)}" stroke-width="${(.7+k*1.2).toFixed(2)}" opacity="${(.45+k*.45).toFixed(2)}" stroke-dasharray="${i%2?'14 6':'22 5'}"/>`}
 s+=`<path d="${PL_OUTER}" fill="url(#phatch)" mask="url(#phmask)"/><path d="${PL_OUTER}" fill="#fff" filter="url(#ptex)" opacity=".6"/><ellipse cx="252" cy="196" rx="38" ry="14" fill="#fff" opacity=".22" transform="rotate(-12 252 196)"/></g>`;
 s+=`<path d="${PL_ENDO}" fill="#f4d9d0" stroke="${PL_SEP}" stroke-width="1"/><g clip-path="url(#pec)"><path d="${PL_ENDO}" fill="none" stroke="url(#pendo)" stroke-width="${(t*2).toFixed(1)}"/><path d="${PL_ENDO}" fill="none" stroke="${endoB}" stroke-width="${(t*2+6).toFixed(1)}" stroke-dasharray="0 ${ph==='period'?13:9}" stroke-linecap="round" opacity=".9"/>`;
 if(ph!=='period')s+=`<path d="${PL_ENDO}" fill="none" stroke="#fbe6e6" stroke-width="${(t*1.2).toFixed(1)}" stroke-dasharray="0 7" stroke-linecap="round" opacity=".35"/>`;
 s+=`</g><path d="${PL_ENDO}" fill="none" stroke="${PL_SEP}" stroke-width="1"/>`;
 s+=`<path d="M300 366L300 470" stroke="#f4d9d0" stroke-width="7" stroke-linecap="round"/><path d="M300 366L300 470" stroke="${PL_SEP}" stroke-width=".8" opacity=".5"/>`;
 if(ph==='period'){const flow=[0,5,6,4,3,1,1,1][Math.min(7,st.pday)]||1;
  for(let i=0;i<flow+2;i++){const x=290+((i*13)%22),y=300+((i*19)%50);s+=`<path d="M${x} ${y}c-4 -1 -6 4 -3 7c3 3 8 1 7 -3c0 -3 -2 -4 -4 -4z" fill="#7d1a2e" opacity=".9"/>`}
  for(let i=0;i<flow;i++)s+=`<ellipse cx="300" cy="${376+i*20}" rx="2.6" ry="4" fill="#8e1f35"/>`;
  for(let i=0;i<Math.ceil(flow/2);i++){const y=490+i*26,x=300+(i%2?6:-4);s+=`<path d="M${x} ${y-10}C${x+5} ${y-2} ${x+7} ${y+3} ${x} ${y+8}C${x-7} ${y+3} ${x-5} ${y-2} ${x} ${y-10}z" fill="#8e1f35" stroke="${PL_SEP}" stroke-width=".6"/>`}}
 if(ph==='ovulation'&&st.egg>=0){const p=[[540,266],[500,190],[440,190]][Math.min(2,st.egg)];s+=`<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#e9a03b" opacity=".25"/><circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fffaf0" stroke="${PL_SEP}" stroke-width="1"/><circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="#d9a441"/>`}
 if(eff>=3)[[176,300,1],[424,300,-1],[220,372,1],[380,372,-1]].forEach(([x,y,f])=>{s+=`<path d="M${x-f*22} ${y-8}q${f*10} 8 0 16M${x-f*32} ${y-10}q${f*12} 10 0 20" stroke="#a3202f" stroke-width="1.6" fill="none" opacity="${(.4+k*.6).toFixed(2)}"/>`});
 s+=`</g>`;
 const lab=(x1,y1,x2,y2,txt,anchor,col=PL_SEP)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${PL_SEPL}" stroke-width=".7"/><circle cx="${x1}" cy="${y1}" r="1.8" fill="${PL_SEPL}"/><text x="${x2+(anchor==='end'?-6:6)}" y="${y2+5}" text-anchor="${anchor}" font-family="Cormorant Garamond" font-style="italic" font-weight="600" font-size="${full?16:19}" fill="${col}">${txt}</text>`;
 if(full){s+=lab(214,262,46,452,'endometrium · '+st.mm+' mm','start')+lab(108,318,86,392,'ovary','end')+lab(500,318,470,392,ph==='luteal'||ph==='late'?'corpus luteum':ph==='follicular'?'growing follicle':'ovary','start')+lab(96,188,60,150,'fallopian tube','start')+lab(362,330,400,540,eff>0?'myometrium, contracting':'myometrium (muscle)','start',eff>0?'#a3202f':PL_SEP)+lab(300,452,226,520,'cervix','end');
  s+=`<text x="300" y="598" text-anchor="middle" font-family="Cormorant Garamond" font-size="14" letter-spacing="2" fill="${PL_SEPL}">${ph==='period'?'THE LINING SHEDS':ph==='follicular'?'THE LINING REBUILDS':ph==='ovulation'?'AN EGG IS RELEASED':'THE LINING RESTS, SOFT AND THICK'}</text>`}
 else{s+=`<text x="52" y="160" font-family="Cormorant Garamond" font-style="italic" font-weight="600" font-size="19" fill="${PL_SEPL}">lining · ${st.mm} mm</text>`;if(eff>0)s+=`<text x="548" y="500" text-anchor="end" font-family="Cormorant Garamond" font-style="italic" font-weight="600" font-size="19" fill="#a3202f">contracting · ${st.pain}/10</text>`}
 return s+'</svg>';
}
function plBlossom(x,y,r,petals,rot,open=1){let s='';for(let i=0;i<petals;i++)s+=`<ellipse cx="${x}" cy="${y-r*.55*open}" rx="${r*.42}" ry="${r*.62*open}" fill="#f2d4cf" stroke="${PL_SEPL}" stroke-width=".7" transform="rotate(${rot+i*72} ${x} ${y})"/>`;return s+`<circle cx="${x}" cy="${y}" r="${r*.18}" fill="#d9a441"/>`}
function plSprig(st,full){
 const ph=st.ph,o=full?0:120;let s=`<g transform="translate(${full?0:-60} ${o})" opacity=".9"><path d="M600 40C560 60 530 70 498 104C486 118 474 122 456 126M540 66C536 50 528 40 516 34M498 104C492 88 480 80 468 78" stroke="${PL_SEPL}" stroke-width="1.4" fill="none"/>`;
 [[548,58,-30],[512,90,20],[470,120,-10],[528,40,60]].forEach(([x,y,a])=>s+=`<path d="M${x} ${y}q10 -10 22 -4q-10 10 -22 4z" fill="#a9b48f" stroke="${PL_SEPL}" stroke-width=".7" transform="rotate(${a} ${x} ${y})"/>`);
 const pet=ph==='period'?Math.max(0,5-st.pday):5,open=ph==='ovulation'?.75:1;
 [[516,34,11],[468,78,10],[456,126,12]].forEach(([x,y,r],i)=>{s+=ph==='follicular'?`<ellipse cx="${x}" cy="${y}" rx="${r*.3}" ry="${r*.5}" fill="#e7b9b2" stroke="${PL_SEPL}" stroke-width=".7"/>`:plBlossom(x,y,r,i===2?Math.max(0,pet-1):pet,i*20,open)});
 if(ph==='period'&&full)for(let i=0;i<Math.min(10,st.pday*2);i++){const x=430+((i*53)%160),y=150+((i*71)%420);s+=`<ellipse cx="${x}" cy="${y}" rx="3.6" ry="5.6" fill="#f2d4cf" stroke="${PL_SEPL}" stroke-width=".6" transform="rotate(${(i*47)%180} ${x} ${y})" opacity=".85"/>`}
 return s+'</g>';
}
const PLATE_WHAT={period:st=>st.pday>=5?'The last of the lining is leaving. Soon the uterus starts again with a fresh, thin layer.':'The lining built up last month is breaking down and leaving through the cervix. The muscle wall squeezes to help it along, which is what you feel as cramps.',
 follicular:()=>'Estrogen is rising. The lining is growing back, and in the ovary one follicle is growing bigger than the rest, getting an egg ready.',
 ovulation:st=>st.egg<0?'The lead follicle is at full size. A surge of LH is about to make it release its egg.':'The egg has been released and is travelling down the fallopian tube. It lives for about a day. This is your fertile window.',
 luteal:()=>'The empty follicle has become the corpus luteum, which makes progesterone. It keeps the lining soft, thick and ready.',
 late:()=>'If there is no pregnancy, the corpus luteum fades and hormones drop. The lining will start to shed in a few days.'};
