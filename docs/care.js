/* Care (v6.13): "Apply or let it go?" nudges · interview tracker (date, reminders, how did it go, thank-you email) ·
 * tips that come back at the right moment (+ tip of the day) · refreshable Bisi picks (asks the hourly Claude check
 * for a fresh batch through the `scout-request` doc). Local state: ft-letgo, ft-iv, ft-scout-req. */
(() => {
let H = null;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS = {
  get(k, d){ try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
const day = s => String(s || '').slice(0, 10);
const local = () => !!(window.FTLocal && FTLocal.active());

/* ================= 4. Apply or let it go? ================= */
function letGo(rows){
  const asked = LS.get('ft-letgo', {}), t = H.today();
  const stale = rows.filter(r => r.Status === 'Saved' && r.Category === 'Opportunity').filter(r => {
    const last = [day(r.Updated), day(r.Captured)].filter(Boolean).sort().pop(); if (!last) return false;
    const idle = -H.days(last), d = H.days(r.Deadline), a = asked[r.ID];
    return idle >= 5 && !(d !== null && d < 0) && !(a && -H.days(a) < 7);
  }).sort((a, b) => (a.Deadline || '9').localeCompare(b.Deadline || '9')).slice(0, 2);
  if (!stale.length) return '';
  return `<section class="cr-letgo"><div class="sh"><h2>Still into these?</h2><small>untouched 5+ days</small></div>
    ${stale.map(r => `<div class="card cr-lg"><div class="t" data-open="${esc(r.ID)}"><b>${esc(r.Title)}</b></div>
      <div class="note">${esc([r.Organisation, r.Deadline ? 'due ' + H.fmt(r.Deadline) : 'no deadline'].filter(Boolean).join(' · '))}</div>
      <div class="row"><button class="btn small primary" data-lg="start" data-id="${esc(r.ID)}">Start it</button><button class="btn small" data-lg="no" data-id="${esc(r.ID)}">Not this time</button><button class="btn small ghost" data-lg="later" data-id="${esc(r.ID)}">Ask me later</button></div></div>`).join('')}</section>`;
}
async function letGoAct(kind, id){
  const r = H.rows().find(x => x.ID === id); if (!r) return;
  const asked = LS.get('ft-letgo', {}); asked[id] = H.iso(H.today()); LS.set('ft-letgo', asked);
  if (kind === 'later'){ H.toast('Okay, I\'ll ask again next week. 🐝'); H.render(); return; }
  if (kind === 'start'){
    const w = LS.get('ft-week', {}); if (w.picks && w.picks.length < 3 && w.picks.indexOf(id) < 0){ w.picks.push(id); LS.set('ft-week', w); }
    await H.setFields(id, { Status: 'Preparing' }, 'Started! It\'s in your plan now. One small step today. 🐝', true); return;
  }
  const w = await H.askWhy(r, 'closing');
  if (!w){ H.render(); return; }
  H.logWhy(r, w);
  await H.setFields(id, { Status: 'Closed', Outcome: "Didn't apply", Notes: H.whyNote(r, w) }, 'Let go. Less clutter, more focus. 🍯', true);
}

/* ================= 7. Interview tracker ================= */
const ivAll = () => LS.get('ft-iv', {});
const ivOf = id => ivAll()[id] || null;
const ivPut = (id, v) => { const a = ivAll(); a[id] = Object.assign(a[id] || {}, v); LS.set('ft-iv', a); return a[id]; };
const when = s => { const d = new Date(s); return isNaN(d) ? null : d; };
const fmtWhen = d => d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
function ivPanel(r){
  if (['Shortlisted', 'Interview'].indexOf(r.Outcome) < 0) return '';
  const v = ivOf(r.ID) || {}, d = when(v.when);
  return `<div class="ai cr-iv"><h4>🎤 Interview</h4>
    ${d ? `<div><b>${esc(fmtWhen(d))}</b>${v.mode ? ' · ' + esc(v.mode) : ''}${v.where ? `<br><span class="note">${/^https?:/.test(v.where) ? `<button class="linkish" data-url="${esc(v.where)}">${esc(v.where.slice(0, 50))}</button>` : esc(v.where)}</span>` : ''}</div>` : '<div class="note">Got a date? Add it and Bisi reminds you the evening before and an hour before.</div>'}
    <label class="note" for="iv-when">Date &amp; time</label><input id="iv-when" type="datetime-local" value="${esc(v.when || '')}">
    <div class="row cr-mode">${['Online', 'In person', 'Phone call'].map(m => `<button class="chip ${v.mode === m ? 'c-ok' : ''}" data-ivmode="${m}">${m}</button>`).join('')}</div>
    <input id="iv-where" placeholder="Meeting link or address" value="${esc(v.where || '')}">
    <div class="row"><button class="btn small primary" data-iv="save">Save &amp; remind me</button>${d && d < new Date() ? '<button class="btn small" data-iv="how">How did it go?</button>' : ''}</div></div>`;
}
let ivMode = '';
async function ivSave(r){
  const w = (document.getElementById('iv-when') || {}).value, where = ((document.getElementById('iv-where') || {}).value || '').trim();
  const d = when(w); if (!d){ H.toast('Pick the date and time first.'); return; }
  const v = ivPut(r.ID, { when: w, mode: ivMode || (ivOf(r.ID) || {}).mode || '', where });
  // two reminders through Notes (alarms on Android, calendar file on iPhone)
  const eve = new Date(d); eve.setDate(eve.getDate() - 1); eve.setHours(19, 0, 0, 0);
  const hour = new Date(d.getTime() - 3600e3);
  const base = `Interview: ${r.Title}${r.Organisation ? ' (' + r.Organisation + ')' : ''}\n${fmtWhen(d)}${v.mode ? ' · ' + v.mode : ''}${where ? '\n' + where : ''}`;
  const notes = [{ text: base + '\nTomorrow! Read your interview prep tonight and lay out what you need.', remindAt: eve.getTime() }, { text: base + '\nIn 1 hour. Water, charger, deep breath. You\'ve got this. 🐝', remindAt: hour.getTime() }]
    .filter(n => n.remindAt > Date.now());
  const old = v.noteIds || [];
  if (window.Android && Android.notesDelete) old.forEach(id => { try { Android.notesDelete(id); } catch(e){} });
  const ids = [];
  if (window.Android && Android.notesSave) for (const n of notes){ try { const s = JSON.parse(Android.notesSave(JSON.stringify(Object.assign({ items: [], color: 'lilac', pinned: false, done: false }, n)))); if (s && s.id) ids.push(s.id); } catch(e){} }
  ivPut(r.ID, { noteIds: ids });
  const line = `Interview: ${w.replace('T', ' ')}${v.mode ? ' · ' + v.mode : ''}${where ? ' · ' + where : ''}`;
  const notesTxt = String(r.Notes || '').split('\n').filter(l => !/^Interview: /.test(l)).concat(line).join('\n').trim();
  await H.setFields(r.ID, Object.assign({ Notes: notesTxt }, r.Outcome === 'Shortlisted' ? { Outcome: 'Interview' } : {}), ids.length ? `Saved. I'll remind you ${ids.length === 2 ? 'the evening before and an hour before' : 'before it starts'}. 🎤` : 'Saved. 🎤');
}
function ivToday(rows){
  const now = new Date(), out = [];
  rows.forEach(r => { const v = ivOf(r.ID); if (!v) return; const d = when(v.when); if (!d) return;
    const hrs = (d - now) / 36e5;
    if (hrs > 0 && hrs < 36) out.push(`<div class="card cr-ivc"><div class="ev-tag">${hrs < 12 && d.getDate() === now.getDate() ? 'INTERVIEW TODAY' : 'INTERVIEW TOMORROW'}</div><b>${esc(r.Title)}</b><div class="note">${esc(fmtWhen(d))}${v.mode ? ' · ' + esc(v.mode) : ''}</div>
      <div class="row">${r['Interview doc'] ? `<button class="btn small primary" data-url="${esc(r['Interview doc'])}">Read my prep</button>` : `<button class="btn small" data-open="${esc(r.ID)}">Make my prep</button>`}${/^https?:/.test(v.where || '') ? `<button class="btn small" data-url="${esc(v.where)}">Join link</button>` : ''}</div></div>`);
    else if (hrs <= 0 && hrs > -24 * 7 && !v.how) out.push(`<div class="card cr-ivc"><b>How did the ${esc(r.Title)} interview go?</b><div class="row"><button class="btn small primary" data-iv="how" data-id="${esc(r.ID)}">Tell Bisi</button></div></div>`);
  });
  return out.join('');
}
function howSheet(r){
  const v = ivOf(r.ID) || {}, p = window.FTWelcome ? FTWelcome.profile() : {}, kd = LS.get('ft-kit-details', {});
  H.openSheet(`<div class="sheet-head"><h3>How did it go?</h3><button class="btn small ghost" data-close>Close</button></div>
    <div class="sheet-body"><b>${esc(r.Title)}</b>
      <div class="row cr-rate">${[['😣', 1], ['😕', 2], ['😐', 3], ['🙂', 4], ['🤩', 5]].map(([e, n]) => `<button class="chip ${v.rating === n ? 'c-ok' : ''}" data-ivrate="${n}">${e}</button>`).join('')}</div>
      <label class="note" for="iv-who">Who interviewed you? (for the thank-you)</label><input id="iv-who" value="${esc(v.who || '')}" placeholder="e.g. Mrs Adebayo">
      <label class="note" for="iv-q">Questions they asked (future you will thank you)</label><textarea id="iv-q" rows="4">${esc(v.qs || '')}</textarea>
      <label class="note" for="iv-topic">Something you talked about that stuck with you</label><input id="iv-topic" value="${esc(v.topic || '')}" placeholder="e.g. their solar expansion plans">
      <div class="row"><button class="btn primary" data-iv="howsave" data-id="${esc(r.ID)}">Save &amp; write my thank-you</button></div>
      <div id="iv-ty"></div></div>`);
  ivRate = v.rating || 0;
}
let ivRate = 0;
function thankYou(r, v){
  const p = window.FTWelcome ? FTWelcome.profile() : {}, kd = LS.get('ft-kit-details', {});
  const me = kd.name || p.name || p.nickname || '[Your name]', contact = [kd.email || p.email, kd.phone].filter(Boolean).join(' · ');
  const d = when(v.when), dayWord = d ? (new Date().toDateString() === d.toDateString() ? 'today' : 'on ' + d.toLocaleDateString('en-GB', { weekday: 'long' })) : 'recently';
  const subject = `Thank you – ${r.Title} interview`;
  const body = `Dear ${v.who || 'Hiring Team'},

Thank you for taking the time to speak with me ${dayWord} about the ${r.Title}${r.Organisation ? ' at ' + r.Organisation : ''}. ${v.topic ? `I especially enjoyed our conversation about ${v.topic}, and it` : 'Our conversation'} made me even more excited about the opportunity to learn and contribute.

[ADD: one sentence linking something you're good at to what they need.]

Please let me know if you need anything else from me. I look forward to hearing from you.

Kind regards,
${me}${contact ? '\n' + contact : ''}`;
  return { subject, body };
}
function howSave(r){
  const v = ivPut(r.ID, { rating: ivRate, who: document.getElementById('iv-who').value.trim(), qs: document.getElementById('iv-q').value.trim(), topic: document.getElementById('iv-topic').value.trim(), how: H.iso(H.today()) });
  const ty = thankYou(r, v), box = document.getElementById('iv-ty');
  if (v.qs) H.call({ action: 'update', id: r.ID, fields: { Notes: String(r.Notes || '').trim() + `\nInterview questions (${H.iso(H.today())}): ` + v.qs.replace(/\n+/g, ' | ') } });
  box.innerHTML = `<div class="ai"><h4>Thank-you email ✉️</h4><div class="note">Send it within 24 hours. Fill the [ADD] line first.</div>
    <textarea id="iv-tybody" rows="12">${esc(ty.body)}</textarea>
    <div class="row"><button class="btn small primary" data-iv="copyty">Copy</button><a class="btn small" href="mailto:?subject=${encodeURIComponent(ty.subject)}&body=${encodeURIComponent(ty.body)}">Open email app</a></div></div>`;
  H.toast(ivRate >= 4 ? 'Love that! Fingers crossed 🤞🐝' : 'Saved. Whatever happens, you showed up. 💛');
  box.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/* ================= 9. Tips that come back ================= */
const tips = () => (H.tips() || []).filter(t => t['In digest'] !== 'deleted');
function tipOfDay(){
  const T = tips(); if (!T.length) return '';
  const seed = Math.floor(H.today() / 864e5), t = T[seed % T.length];
  const pts = String(t['Key points'] || '').split('\n').map(x => x.replace(/^•\s*/, '').trim()).filter(Boolean);
  return `<div class="card cr-tip" data-tip="${esc(t.ID)}"><span class="cr-tag">💡 Tip of the day · from your saves</span><b>${esc(t.Title)}</b>${pts[0] ? `<div class="note">${esc(pts[0])}</div>` : ''}</div>`;
}
function tipsFor(r){
  const T = tips(); if (!T.length) return '';
  const want = [];
  if (['Shortlisted', 'Interview'].indexOf(r.Outcome) >= 0) want.push('Interviews');
  const req = H.reqs(r).map(x => x.text).join(' ');
  if (/essay|statement|motivation|why|question/i.test(req) || r.Status === 'Preparing') want.push('Applications & essays');
  if (/\bcv\b|resume|résumé/i.test(req) || r['CV doc']) want.push('CV & resume');
  if (!want.length || !H.active(r) && want[0] !== 'Interviews') return '';
  const pick = T.filter(t => want.indexOf(t.Topic) >= 0).slice(-3);
  if (!pick.length) return '';
  return `<div class="cr-tipsfor"><div class="note">💡 From your saved tips</div>${pick.map(t => `<button class="chip" data-tip="${esc(t.ID)}">${esc(String(t.Title).slice(0, 60))}</button>`).join('')}</div>`;
}

/* ================= Refreshable Bisi picks ================= */
const OFF = ['Not my field', 'I\'m not eligible', 'Deadlines too soon', 'Too far / abroad', 'Already seen these', 'Want paid ones', 'Too much work'];
function pending(rows){
  const q = LS.get('ft-scout-req', null); if (!q) return null;
  const fresh = rows.some(r => r.Status === 'Suggested' && String(r.Captured || '') > q.at);
  if (fresh || Date.now() - q.ts > 6 * 36e5){ LS.set('ft-scout-req', null); return null; }
  return q;
}
function picksBar(rows, count){
  if (local()) return '';
  const q = pending(rows);
  if (q) return `<div class="cr-hunt">🐝 Bisi is out hunting a fresh batch (asked ${esc(q.label)}). ${new Date().getHours() >= 23 || new Date().getHours() < 7 ? 'She starts at 7am.' : 'New picks usually land within the hour.'}</div>`;
  return count ? `<button class="btn small ghost cr-refresh" data-picks="refresh">🔄 Not feeling these? New batch</button>`
    : `<div class="card cr-empty"><b>No picks waiting.</b> <span class="note">Bisi scouts every morning.</span> <button class="btn small" data-picks="refresh">Find me some now</button></div>`;
}
function refreshSheet(){
  const n = H.rows().filter(r => r.Status === 'Suggested').length;
  H.openSheet(`<div class="sheet-head"><h3>New batch of picks</h3><button class="btn small ghost" data-close>Close</button></div>
    <div class="sheet-body"><div class="note">Tell Bisi what was off, so the next batch fits better.</div>
    <div class="row cr-off">${OFF.map(o => `<button class="chip" data-offr="${esc(o)}" aria-pressed="false">${esc(o)}</button>`).join('')}</div>
    <textarea id="cr-offnote" rows="2" placeholder="Anything else? e.g. more robotics competitions, only Lagos or online"></textarea>
    ${n ? `<label class="chk"><input type="checkbox" id="cr-clear" checked><span>Clear the current ${n} pick${n > 1 ? 's' : ''}</span></label>` : ''}
    <div class="row"><button class="btn primary" data-picks="send">Find me a new batch</button></div></div>`);
}
async function refreshSend(){
  const reasons = [...document.querySelectorAll('[data-offr][aria-pressed="true"]')].map(b => b.dataset.offr), note = (document.getElementById('cr-offnote') || {}).value || '';
  const clear = (document.getElementById('cr-clear') || {}).checked, cur = H.rows().filter(r => r.Status === 'Suggested');
  const b = document.querySelector('[data-picks="send"]'); if (b){ b.disabled = true; b.textContent = 'Asking Bisi…'; }
  const now = new Date(), at = H.iso(now) + 'T' + String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  const body = `requested: ${at}\nWhat was off: ${reasons.join(', ') || 'nothing specific'}\nNote: ${note.trim() || '-'}\nPassed on (don't suggest these again):\n${cur.map(r => '- ' + r.Title + (r.Organisation ? ' (' + r.Organisation + ')' : '')).join('\n') || '- none'}`;
  const j = await H.call({ action: 'doc', key: 'scout-request', title: 'Bisi scout request', body, mode: 'replace' });
  if (!j.ok){ if (b){ b.disabled = false; b.textContent = 'Find me a new batch'; } H.toast('Couldn\'t reach your sheet. Try again when you\'re online.'); return; }
  if (clear) for (const r of cur){ await H.call({ action: 'update', id: r.ID, fields: { Status: 'Closed', Outcome: 'Dismissed', Notes: String(r.Notes || '').trim() + `\nPassed on in a batch refresh (${H.iso(H.today())}): ${reasons.join(', ') || 'not feeling it'}` } }); }
  LS.set('ft-scout-req', { at, ts: Date.now(), label: now.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' }) });
  const night = now.getHours() >= 23 || now.getHours() < 7;
  H.closeSheet(); H.toast(night ? 'Got it! Bisi hunts first thing at 7am. 🐝' : 'On it! Bisi\'s out hunting. 🐝 New picks within the hour.'); H.load();
}

/* ================= wiring ================= */
document.addEventListener('click', e => {
  const t = e.target; if (!t.closest || !H) return;
  const lg = t.closest('[data-lg]'); if (lg){ e.stopPropagation(); letGoAct(lg.dataset.lg, lg.dataset.id); return; }
  const m = t.closest('[data-ivmode]'); if (m){ ivMode = m.dataset.ivmode; document.querySelectorAll('[data-ivmode]').forEach(x => x.classList.toggle('c-ok', x === m)); return; }
  const rt = t.closest('[data-ivrate]'); if (rt){ ivRate = +rt.dataset.ivrate; document.querySelectorAll('[data-ivrate]').forEach(x => x.classList.toggle('c-ok', x === rt)); return; }
  const iv = t.closest('[data-iv]'); if (iv){
    const id = iv.dataset.id || (H.current() || {}).ID, r = H.rows().find(x => x.ID === id); if (!r) return;
    const k = iv.dataset.iv;
    if (k === 'save') ivSave(r); else if (k === 'how') howSheet(r); else if (k === 'howsave') howSave(r);
    else if (k === 'copyty'){ const ta = document.getElementById('iv-tybody'); if (ta){ if (window.Android && Android.copy && !Android.web){ Android.copy(ta.value); H.toast('Copied ✓'); } else if (navigator.clipboard) navigator.clipboard.writeText(ta.value).then(() => H.toast('Copied ✓')); } }
    return; }
  const off = t.closest('[data-offr]'); if (off){ off.setAttribute('aria-pressed', off.getAttribute('aria-pressed') !== 'true'); off.classList.toggle('c-ok'); return; }
  const pk = t.closest('[data-picks]'); if (pk){ if (pk.dataset.picks === 'refresh') refreshSheet(); else refreshSend(); return; }
}, true);

const STYLE = `
.cr-lg{margin-bottom:10px}.cr-lg .t{cursor:pointer}.cr-ivc{margin-bottom:10px;border-color:var(--plum)}
.cr-mode,.cr-rate,.cr-off{gap:6px}.cr-mode .chip,.cr-rate .chip,.cr-off .chip{cursor:pointer;font:inherit;font-size:14px}.cr-rate .chip{font-size:22px}
.cr-tip{cursor:pointer;margin:0 0 14px;display:flex;flex-direction:column;gap:3px;background:var(--sun-soft)}.cr-tag{font-size:12px;color:var(--muted);font-weight:800}
.cr-tipsfor{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.cr-tipsfor .chip{cursor:pointer;font:inherit;font-size:13px}
.cr-refresh{margin-top:8px}.cr-hunt{margin-top:8px;padding:10px 12px;border:2px dashed var(--line);border-radius:12px;font-size:14px}
.cr-empty{margin:0 0 14px}
`;
function init(h){ H = h; const s = document.createElement('style'); s.textContent = STYLE; document.head.appendChild(s); }
const safe = f => (...a) => { if (!H) return ''; try { return f(...a); } catch(e){ console.error('FTCare', e); return ''; } };
window.FTCare = { init, letGo: safe(letGo), ivPanel: safe(ivPanel), ivToday: safe(ivToday), tipOfDay: safe(tipOfDay), tipsFor: safe(tipsFor), picksBar: safe(picksBar) };
})();
