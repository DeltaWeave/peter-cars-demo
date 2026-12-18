'use strict';
const db=window.PeterDemo,$=id=>document.getElementById(id),money=db.formatMoney,miles=db.formatMiles,date=db.formatTime;
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const classes={'New':'new','In review':'review','Offer made':'offer','Purchased':'purchased','Closed':'closed'};
let records=db.read(),selected=records[0]?.id||null,filter='all',query='',status='all',known=new Set(records.map(r=>r.id)),alertId=null,toastTimer=null;
function sorted(){return [...records].sort((a,b)=>b.created-a.created)}
function active(r){return r.status!=='Purchased'&&r.status!=='Closed'}
function matching(){const q=query.toLowerCase().trim();return sorted().filter(r=>(filter==='all'||(filter==='unread'?r.unread:filter==='due'?active(r)&&r.followup&&r.followup<=localDate():active(r)))&&(status==='all'||r.status===status)&&(!q||[r.id,r.name,r.reg,r.email,r.phone].some(v=>String(v).toLowerCase().includes(q))))}
function localDate(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function renderList(){
 const unread=records.filter(r=>r.unread).length,open=records.filter(active).length,due=records.filter(r=>active(r)&&r.followup&&r.followup<=localDate()).length;
 $('all-count').textContent=records.length;$('due-count').textContent=due;$('unread-count').textContent=unread;$('alert-count').textContent=unread;$('alerts').classList.toggle('no-unread',!unread);
 document.title=(unread?'('+unread+') ':'')+"Enquiries | Peter's workspace";
 $('summary').textContent=unread+' unread · '+open+' open'+(due?' · '+due+' follow-up'+(due===1?'':'s')+' due':'');
 document.querySelectorAll('[data-filter]').forEach(x=>{x.classList.toggle('active',x.dataset.filter===filter);x.setAttribute('aria-pressed',String(x.dataset.filter===filter))});
 const found=matching();
 $('enquiry-list').innerHTML=found.length?found.map(r=>`<button type="button" class="enquiry-row ${r.unread?'unread':''} ${r.id===selected?'selected':''}" data-id="${esc(r.id)}" aria-label="${esc(r.name+', '+r.reg+', '+r.status+(r.unread?', unread':''))}" aria-pressed="${r.id===selected}"><span class="unread-dot" aria-hidden="true"></span><div><p class="row-name">${esc(r.name)}</p><p class="row-vehicle">${esc(r.reg)} · ${esc(miles(r.miles))}</p>${r.existing!=null?`<p class="row-price">Existing offer: ${esc(money(r.existing))}</p>`:''}</div><div class="row-meta"><span class="row-time">${esc(date(r.created))}</span><span class="status ${classes[r.status]||''}">${esc(r.status)}</span></div></button>`).join(''):'<p class="empty">No enquiries match these filters.</p>';
 $('enquiry-list').querySelectorAll('[data-id]').forEach(b=>b.addEventListener('click',()=>openEnquiry(b.dataset.id)));
}
function renderDetail(){
 const r=records.find(x=>x.id===selected);
 if(!r){$('detail').innerHTML='<div class="empty">Select an enquiry to review its details and follow it up.</div>';return}
 const rows=[['Registration',r.reg],['Mileage',miles(r.miles)],['Condition',r.condition],['Service history',r.service],['Preferred contact',r.preferred],['Example contact',r.preferred==='Phone'?r.phone:r.email]];
 const notes=(r.notes||[]).map(n=>`<div class="note">${esc(n.text)}<time>${esc(date(n.at))}</time></div>`).join('');
 const options=db.statuses.map(s=>`<option ${s===r.status?'selected':''}>${esc(s)}</option>`).join('');
 $('detail').innerHTML=`<header class="detail-head"><div><p class="detail-ref">${esc(r.id)} · <span class="status ${classes[r.status]||''}">${esc(r.status)}</span></p><h2>${esc(r.name)}</h2><p class="received">Received ${esc(date(r.created))}</p></div><button class="button secondary" id="toggle-read" type="button">${r.unread?'Mark as read':'Mark as unread'}</button></header>
 <div class="detail-content"><section class="detail-section"><h3>Vehicle & seller details</h3><dl class="details-grid">${rows.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl><div class="quote-box"><div><h3 style="margin:0 0 4px">Existing offer</h3><p>${r.existing!=null?'Amount provided by seller':'No existing amount provided'}</p></div><strong>${esc(money(r.existing))}</strong></div></section>
 <section class="detail-section"><h3>Manage enquiry</h3><form id="workflow" class="workflow" novalidate><div class="field"><label for="lead-status">Status</label><select id="lead-status">${options}</select></div><div class="field offer-input"><label for="lead-offer">Your offer (GBP)</label><span>£</span><input id="lead-offer" inputmode="decimal" placeholder="Not quoted" value="${esc(r.offer??'')}" maxlength="12"></div><div class="field followup"><label for="lead-followup">Follow-up date</label><input type="date" id="lead-followup" value="${esc(r.followup||'')}"></div><div class="actions"><span id="workflow-error" class="field-error" role="status"></span><button type="submit" class="button primary">Save changes</button></div></form></section>
 <section class="detail-section"><h3>Internal notes</h3><div class="notes">${notes||'<p class="notes-empty">No notes yet.</p>'}</div><form class="note-form" id="note-form"><label class="sr-only" for="lead-note">New note</label><textarea id="lead-note" placeholder="Add an example note…" maxlength="1000" required></textarea><button class="button secondary" type="submit">Add note</button></form></section></div>`;
 $('toggle-read').addEventListener('click',()=>{const ok=db.update(r.id,{unread:!r.unread});refresh(false,true);showToast(ok?(r.unread?'Marked as read':'Marked as unread'):'Browser storage unavailable; change only shown in this tab.')});
 $('workflow').addEventListener('submit',e=>{e.preventDefault();const raw=$('lead-offer').value.trim().replace(/,/g,'');const offer=raw===''?null:Number(raw);if(raw&&!/^\d+(?:\.\d{1,2})?$/.test(raw)||offer!==null&&(!Number.isFinite(offer)||offer<0||offer>1000000)){$('workflow-error').textContent='Enter a valid amount up to £1,000,000.';return}
 const ok=db.update(r.id,{status:$('lead-status').value,offer,followup:$('lead-followup').value,unread:false});refresh(false,true);showToast(ok?'Enquiry updated':'Browser storage unavailable; change only shown in this tab.')});
 $('note-form').addEventListener('submit',e=>{e.preventDefault();const text=$('lead-note').value.trim();if(!text)return;const latest=db.read().find(x=>x.id===r.id);if(!latest)return;const ok=db.update(r.id,{notes:[{text,at:Date.now()},...(latest.notes||[])]});refresh(false,true);showToast(ok?'Note added':'Browser storage unavailable; note only shown in this tab.')});
}
function showToast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2800)}
function notify(newRows){const r=newRows[0];alertId=r.id;$('notification-text').textContent=newRows.length===1?r.reg+' · '+miles(r.miles):newRows.length+' new enquiries are waiting.';$('notification').hidden=false}
function refresh(notifyNew=true,detail=false){records=db.read();const incoming=sorted().filter(r=>!known.has(r.id)&&r.unread);known=new Set(records.map(r=>r.id));if(notifyNew&&incoming.length)notify(incoming);renderList();if(detail||!selected||!records.some(r=>r.id===selected)){if(!records.some(r=>r.id===selected))selected=records[0]?.id||null;renderDetail()}}
function openEnquiry(id){selected=id;const r=records.find(x=>x.id===id);if(r?.unread)db.update(id,{unread:false});refresh(false,true);if(window.innerWidth<=700)$('detail').scrollIntoView({behavior:'smooth',block:'start'})}
function changeFilter(f){filter=f;renderList()}
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>changeFilter(b.dataset.filter)));
$('search').addEventListener('input',e=>{query=e.target.value;renderList()});$('status-filter').addEventListener('change',e=>{status=e.target.value;renderList()});
$('alerts').addEventListener('click',()=>{status='all';query='';$('status-filter').value='all';$('search').value='';changeFilter('unread')});
$('close-alert').addEventListener('click',()=>$('notification').hidden=true);
$('view-alert').addEventListener('click',()=>{if(alertId){filter='all';status='all';query='';$('status-filter').value='all';$('search').value='';openEnquiry(alertId)}$('notification').hidden=true});
window.addEventListener('storage',e=>{if(e.key===db.key||e.key===null)refresh(true,false)});
window.addEventListener('focus',()=>refresh(true,false));
renderList();renderDetail();
