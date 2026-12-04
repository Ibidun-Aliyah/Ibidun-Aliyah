/* ================= analysis ================= */
function heatData(c){
 const done=c.cycles.filter(x=>!x.seed&&x.len>=15&&x.len<=60).slice(-6);if(done.length<2)return null;
 const cols=Math.min(35,Math.max(...done.map(x=>x.len))),m={};
 done.forEach(cy=>range(cy.start,cy.end).forEach(d=>{const l=S.logs[d];if(!l)return;const dc=diff(cy.start,d);if(dc>=cols)return;const add1=v=>((m[v]||(m[v]=Array(cols).fill(0)))[dc]++);SYMCATS.forEach(k=>(l[k]||[]).forEach(v=>{if(!['happy','calm','good skin'].includes(v))add1(v)}));if(+l.cramp>=5)add1('strong cramps')}));
 const rows=Object.entries(m).map(([name,a])=>({name,v:a.map(x=>x/done.length),tot:a.reduce((p,q)=>p+q,0)})).sort((a,b)=>b.tot-a.tot).slice(0,8);
 return rows.length?{rows,cols,n:done.length}:null;
}
function vAnalysis(){
 const c=C();if(c.none)return '<p class="mut">Log a period to see your analysis.</p>';
 const lens=c.valid.map(x=>x.len),pt=patterns(c),fl=flags(c),cs=crampStats(c);
 const hist=[...c.cycles.filter(x=>!x.seed).slice(-8),{start:c.last.start,len:Math.max(c.day,1),plen:c.last.len,cur:true}].reverse();
 const mx=Math.max(35,...hist.map(h=>h.len),c.avg),bbtDays=range(c.last.start,c.T).filter(d=>S.logs[d]&&S.logs[d].bbt),hd=heatData(c);
 return `<div class="stats" style="margin-top:6px">
 <div class="stat"><b>${c.n?c.avg:'–'} <small style="font-size:14px">days</small></b><span>average cycle${c.n?'':` (using your ${S.cycle})`}</span></div>
 <div class="stat"><b>${lens.length>=2?Math.min(...lens.slice(-6))+'–'+Math.max(...lens.slice(-6)):'–'}</b><span>cycle range, last ${Math.min(6,lens.length)}</span></div>
 <div class="stat"><b>${c.avgP} <small style="font-size:14px">days</small></b><span>average period</span></div>
 <div class="stat"><b>${cs.days?cs.avg.toFixed(1)+'/10':'–'}</b><span>average cramp pain</span></div></div>
 <h2>Cramp report</h2>
 ${cs.days?`<div class="card"><div class="fig" data-fig="cramps" style="height:150px"></div><p class="mut xs" style="margin:6px 0 10px">Average cramp pain by day of your cycle, last 6 months.</p><ul class="list sm"><li><span class="mut" style="width:150px;flex:none">Days with cramps</span>${cs.days}</li><li><span class="mut" style="width:150px;flex:none">Days at 7/10 or worse</span>${cs.sev}</li>${cs.worst?`<li><span class="mut" style="width:150px;flex:none">Worst day</span>${fmtY(cs.worst)} · ${S.logs[cs.worst].cramp}/10</li>`:''}<li><span class="mut" style="width:150px;flex:none">Heat pad time</span>${S.heatMin||0} minutes</li></ul></div>`:`<div class="card"><p class="mut sm" style="margin:0">Log your cramp pain (0–10) on Today or in the daily log, and you'll see your pattern here: which days are worst, and whether it's getting better or worse.</p></div>`}
 ${typeof muslimAnalysis==='function'?muslimAnalysis():''}
 <h2>Health check</h2>
 ${fl.length?fl.map(([t,d,good])=>`<div class="card flag ${good?'good':''}"><h3>${t}</h3><p class="sm" style="margin:0">${d}</p></div>`).join(''):'<div class="card"><p class="mut sm" style="margin:0">Log at least 3 cycles to get a health check.</p></div>'}
 <h2>Cycle history</h2>
 <div class="card">${hist.map(h=>{const fs=h.len-c.luteal-5;return `<div class="cbar"><span>${fmt(h.start)}</span><div class="track"><i style="left:0;width:${(h.plen/mx*100).toFixed(1)}%;background:var(--per)"></i>${fs>0&&!h.cur?`<i style="left:${(fs/mx*100).toFixed(1)}%;width:${(7/mx*100).toFixed(1)}%;background:var(--fer);opacity:.6"></i>`:''}</div><b>${h.cur?'now':h.len}</b></div>`}).join('')}<p class="mut xs" style="margin:8px 0 0">Red: period. Green: estimated fertile window. Number: cycle length in days.</p></div>
 ${lens.length>=2?`<h2>Cycle length over time</h2><div class="card"><div class="fig" data-fig="lens"></div><p class="mut xs" style="margin:6px 0 0">The shaded band is the typical adult range, 21–35 days.</p></div>`:''}
 <h2>Your symptom patterns</h2>
 ${pt.length?`<div class="card"><ul class="list">${pt.map(p=>`<li><div style="flex:1"><b>${esc(p.name)}</b><div class="mut sm">${p.when==='pms'?`${p.lo===p.hi?p.lo:p.lo+'–'+p.hi} days before your period`:`day ${p.lo===p.hi?p.lo:p.lo+'–'+p.hi} of your period`}</div></div><span class="pill ${p.when==='pms'?'p-pms':'p-period'}">${p.freq} of ${p.of} cycles</span></li>`).join('')}</ul></div>`:`<div class="card"><p class="mut sm" style="margin:0">Log symptoms for 2 or more full cycles and we'll spot what repeats.</p></div>`}
 ${hd?`<h2>Symptoms by cycle day</h2><div class="card"><div class="fig" data-fig="heat" style="height:${hd.rows.length*18+22}px"></div><p class="mut xs" style="margin:6px 0 0">Darker means it happened on that day in more of your last ${hd.n} cycles.</p></div>`:''}
 ${bbtDays.length>=3?`<h2>Temperature this cycle</h2><div class="card"><div class="fig" data-fig="bbt"></div><p class="mut xs" style="margin:6px 0 0">${c.bbt?`Temperature shift detected: ovulation likely around ${fmt(c.bbt.ov)}. Dashed line is the coverline.`:'No sustained rise yet. A rise of about 0.2°C for 3 days in a row confirms ovulation.'}</p></div>`:''}
 <h2>Doctor report</h2><div class="card"><p class="sm">Cycles, cramp pain, flags and symptoms on one page, for appointments.</p><button class="btn sm" data-act="report">Create report</button></div>`;
}
function drawFig(el){
 const k=el.dataset.fig,c=C(),W=el.clientWidth||320,H=el.clientHeight||190,m={l:30,r:10,t:10,b:22},w=W-m.l-m.r,h=H-m.t-m.b;let s='';
 if(k==='lens'){const pts=c.valid.slice(-12),lo=Math.min(18,...pts.map(p=>p.len))-2,hi=Math.max(40,...pts.map(p=>p.len))+2,y=v=>m.t+h-(v-lo)/(hi-lo)*h,x=i=>m.l+(pts.length===1?w/2:i/(pts.length-1)*w);
  s+=`<rect x="${m.l}" y="${y(35)}" width="${w}" height="${y(21)-y(35)}" fill="var(--ferS)" opacity=".7"/>`;[21,28,35].forEach(v=>s+=`<text x="${m.l-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mut)">${v}</text>`);
  s+=`<polyline points="${pts.map((p,i)=>x(i).toFixed(1)+','+y(p.len).toFixed(1)).join(' ')}" fill="none" stroke="var(--per)" stroke-width="2.5"/>`;pts.forEach((p,i)=>{s+=`<circle cx="${x(i)}" cy="${y(p.len)}" r="4" fill="var(--per)"/>`;if(pts.length<=7||i%2===0)s+=`<text x="${x(i)}" y="${H-5}" text-anchor="middle" font-size="11" fill="var(--mut)">${fmt(p.start)}</text>`})}
 if(k==='bbt'){const ds=range(c.last.start,c.T).filter(d=>S.logs[d]&&S.logs[d].bbt),t=ds.map(d=>+S.logs[d].bbt),lo=Math.min(...t)-.15,hi=Math.max(...t)+.15,n=c.day,x=d=>m.l+diff(c.last.start,d)/Math.max(n-1,1)*w,y=v=>m.t+h-(v-lo)/(hi-lo)*h;
  [lo+.15,(lo+hi)/2,hi-.15].forEach(v=>s+=`<text x="${m.l-6}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mut)">${v.toFixed(1)}</text>`);
  if(c.bbt)s+=`<line x1="${m.l}" x2="${m.l+w}" y1="${y(c.bbt.cover)}" y2="${y(c.bbt.cover)}" stroke="var(--ovu)" stroke-dasharray="5 4"/><line x1="${x(c.bbt.ov)}" x2="${x(c.bbt.ov)}" y1="${m.t}" y2="${m.t+h}" stroke="var(--fer)" stroke-width="1.5"/>`;
  s+=`<polyline points="${ds.map((d,i)=>x(d).toFixed(1)+','+y(t[i]).toFixed(1)).join(' ')}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;ds.forEach((d,i)=>s+=`<circle cx="${x(d)}" cy="${y(t[i])}" r="3" fill="var(--ink)"/>`)}
 if(k==='heat'){const hd=heatData(c);if(!hd){el.innerHTML='';return}const lw=104,cw=(W-lw-2)/hd.cols,rh=18;
  hd.rows.forEach((r,i)=>{const y=i*rh;s+=`<text x="${lw-8}" y="${y+12}" text-anchor="end" font-size="12" fill="var(--ink)">${esc(r.name)}</text>`;r.v.forEach((v,j)=>{s+=`<rect x="${(lw+j*cw).toFixed(1)}" y="${y+2}" width="${Math.max(1,cw-1.5).toFixed(1)}" height="${rh-5}" rx="2" fill="${v?'var(--per)':'var(--sf2)'}" opacity="${v?(.18+.82*v).toFixed(2):1}"/>`})});
  const yb=hd.rows.length*rh+14;[1,7,14,21,28,35].filter(d=>d<=hd.cols).forEach(d=>s+=`<text x="${(lw+(d-.5)*cw).toFixed(1)}" y="${yb}" text-anchor="middle" font-size="11" fill="var(--mut)">${d}</text>`)}
 if(k==='cramps'){const cs=crampStats(c),days=Array.from({length:10},(_,i)=>i+1),bw=w/10;
  [0,5,10].forEach(v=>s+=`<text x="${m.l-6}" y="${m.t+h-v/10*h+4}" text-anchor="end" font-size="11" fill="var(--mut)">${v}</text><line x1="${m.l}" x2="${m.l+w}" y1="${m.t+h-v/10*h}" y2="${m.t+h-v/10*h}" stroke="var(--line)"/>`);
  days.forEach((d,i)=>{const a=cs.byDay[d]||[],v=a.length?mean(a):0,bh=v/10*h;s+=`<rect x="${(m.l+i*bw+4).toFixed(1)}" y="${(m.t+h-bh).toFixed(1)}" width="${(bw-8).toFixed(1)}" height="${bh.toFixed(1)}" rx="3" fill="var(--per)" opacity="${v>=7?1:.55}"/>`;if(v)s+=`<text x="${(m.l+i*bw+bw/2).toFixed(1)}" y="${(m.t+h-bh-4).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="var(--ink)">${v.toFixed(1)}</text>`;s+=`<text x="${(m.l+i*bw+bw/2).toFixed(1)}" y="${H-5}" text-anchor="middle" font-size="11" fill="var(--mut)">d${d}</text>`})}
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${s}</svg>`;
}
