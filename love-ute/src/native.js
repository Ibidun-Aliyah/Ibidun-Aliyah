/* ================= Android-only features (no-ops in a browser) ================= */
const NATIVE=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const NP=()=>(window.Capacitor&&window.Capacitor.Plugins)||{};
const strB64=s=>btoa(unescape(encodeURIComponent(s)));
const blobB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(b)});
/* Save a file to the app cache and open the Android share sheet (save to Files, Drive, WhatsApp, Instagram...) */
async function nativeSave(name,data){
 const {Filesystem,Share}=NP();if(!Filesystem||!Share)return false;
 const b64=data instanceof Blob?await blobB64(data):strB64(String(data));
 await Filesystem.writeFile({path:name,data:b64,directory:'CACHE'});
 const {uri}=await Filesystem.getUri({path:name,directory:'CACHE'});
 try{await Share.share({title:name,files:[uri],dialogTitle:'Save or share'})}catch(e){if(/cancel/i.test(String(e&&e.message)))return 'cancelled';throw e}
 return true;
}
async function nativeShareText(text){const {Share}=NP();if(!Share)return false;try{await Share.share({text,dialogTitle:'Send your cycle update'});return true}catch(e){return /cancel/i.test(String(e&&e.message))?'cancelled':false}}
/* Reminders as real phone notifications, rescheduled whenever the data changes */
let notifT=null;
function scheduleNotifs(){if(!NATIVE)return;clearTimeout(notifT);notifT=setTimeout(doSchedule,1500)}
async function doSchedule(){
 const LN=NP().LocalNotifications;if(!LN||!S.setup)return;
 try{
  const p=await LN.checkPermissions();
  if(p.display!=='granted'){if(S.notifAsked)return;S.notifAsked=true;save();const r=await LN.requestPermissions();if(r.display!=='granted')return}
  const pend=await LN.getPending();if(pend.notifications&&pend.notifications.length)await LN.cancel({notifications:pend.notifications.map(n=>({id:n.id}))});
  const c=C(),list=[],now=Date.now(),at=(d,h,m=0)=>{const x=parse(d);x.setHours(h,m,0,0);return x};let id=1;
  const push=(title,body,date)=>{if(date.getTime()>now+60e3)list.push({id:id++,title,body,schedule:{at:date,allowWhileIdle:true},isExactNotification:false})};
  if(!c.none&&S.goal!=='pregnant'){
   [...new Set(c.starts)].filter(s=>s>c.T).slice(0,3).forEach(s=>{
    if(S.rem.period){push('Ute is coming in 2 days','Pack the snacks and find the heat pad. Love, Ute',at(add(s,-2),9));push('Period expected today','Log it when it starts, and be gentle with yourself.',at(s,8))}
    if(S.rem.pms)push('PMS window starts today','Hormones are dropping. Keep snacks and the heat pad close.',at(add(s,-5),9))});
   if(S.rem.fertile)c.ovList.filter(o=>add(o,-5)>c.T).slice(0,3).forEach(o=>push('Fertile window starts today','Estimate only. Not a method of contraception.',at(add(o,-5),9)));
  }
  if(typeof mOn==='function'&&mOn()&&!c.none&&S.goal!=='pregnant'){
   const pe=c.inPeriod?add(c.pEnd,1):add(c.next,c.avgP);push('Ghusl reminder','If your hayd has ended, remember ghusl before your next prayer.',at(pe,7));
   const ram=ramadanAround(c.T),q=mQada();if(ram&&!ram.now&&q.left)push('Ramadan is in 2 weeks',`You have ${pl(q.left,'qada fast')} left to make up.`,at(add(ram.start,-14),10));
  }
  if(S.pill.on&&S.rem.pill){const [h,m]=(S.pill.time||'21:00').split(':').map(Number);list.push({id:90,title:'Pill Pal',body:'Time for your pill. Open the app to mark it taken.',schedule:{on:{hour:h,minute:m},allowWhileIdle:true},isExactNotification:false})}
  if(S.rem.log)list.push({id:91,title:'Dear Ute...',body:'How was today? Log your flow, cramps and mood.',schedule:{on:{hour:20,minute:30},allowWhileIdle:true},isExactNotification:false});
  if(list.length)await LN.schedule({notifications:list});
 }catch(e){console.warn('notifications',e)}
}
function setBars(){if(!NATIVE)return;const SB=NP().SystemBars;if(SB&&SB.setStyle)SB.setStyle({style:effLook()==='night'?'DARK':'LIGHT'}).catch(()=>{})}
function nativeInit(){
 if(!NATIVE)return;const A=NP().App;
 if(A){
  A.addListener('backButton',()=>{if(!$('#lock').hidden){A.minimizeApp&&A.minimizeApp();return}if(!$('#sheetw').hidden){closeSheet();return}if(sub){sub=null;render();return}if(view!=='today'){view='today';render();return}A.minimizeApp?A.minimizeApp():A.exitApp()});
  A.addListener('resume',()=>{_C=null;render();if(S.pin&&$('#lock').hidden)lockIfNeeded()});
 }
 setBars();scheduleNotifs();
}
