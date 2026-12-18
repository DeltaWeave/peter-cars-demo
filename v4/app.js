'use strict';
const $=id=>document.getElementById(id),db=window.PeterDemo,form=$('enquiry-form'),stages=[...document.querySelectorAll('.form-stage')],bars=[...document.querySelectorAll('.progress i')];
let step=1,details={};
function error(id,text=''){$(id+'-error').textContent=text;text?$(id).setAttribute('aria-invalid','true'):$(id).removeAttribute('aria-invalid')}
function readNumber(v){v=v.trim().replace(/,/g,'');return /^\d+(?:\.\d{1,2})?$/.test(v)?Number(v):NaN}
function compare(on){$('has-offer').checked=on;$('compare-toggle').checked=on;$('compare-fields').hidden=!on;if(!on)error('existing')}
function go(n,focus=true){
 step=n;stages.forEach(s=>s.hidden=Number(s.dataset.step)!==n);bars.forEach((b,i)=>b.classList.toggle('active',i<Math.min(n,3)));
 $('step-tag').textContent=['Your car','About your car','Your details','Complete'][n-1];$('step-number').textContent=n===4?'Done':n+' / 3';
 if(n===2)$('car-summary').textContent=details.reg+' · '+db.formatMiles(details.miles);
 if(n===3){
  $('review').replaceChildren();
  [['Registration',details.reg],['Mileage',db.formatMiles(details.miles)],['Condition',details.condition],['Existing offer',db.formatMoney(details.existing)]].forEach(([k,v])=>{const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;$('review').append(dt,dd)});
 }
 if(focus){stages[n-1].querySelector('h2').focus({preventScroll:true});if(window.innerWidth<781)$('enquiry').scrollIntoView({block:'start',behavior:'smooth'})}
}
function next(){
 if(step===1){
  const reg=$('reg').value.toUpperCase().trim().replace(/\s+/g,' '),miles=readNumber($('miles').value);
  const r=/^[A-Z0-9 ]{2,12}$/.test(reg)&&/[A-Z]/.test(reg)&&/\d/.test(reg)&&reg.replace(/ /g,'').length<=8;
  const m=Number.isInteger(miles)&&miles>=0&&miles<=999999;
  error('reg',r?'':'Enter an example number plate containing letters and numbers.');error('miles',m?'':'Enter a whole number from 0 to 999,999.');
  if(!r||!m){$(r?'miles':'reg').focus();return}
  details.reg=reg;details.miles=miles;$('reg').value=reg;$('miles').value=miles.toLocaleString('en-GB');go(2);
 }else if(step===2){
  const condition=$('condition').value,raw=$('existing').value.trim(),quote=readNumber(raw),on=$('compare-toggle').checked,ok=!on||!raw||(Number.isFinite(quote)&&quote>0&&quote<=1000000);
  error('condition',condition?'':'Choose the condition.');error('existing',ok?'':'Enter a positive amount up to £1,000,000.');
  if(!condition||!ok){$(condition?'existing':'condition').focus();return}
  details.condition=condition;details.service=$('service').value;details.existing=on&&raw?quote:null;go(3);
 }
}
function reset(focus=true){form.reset();details={};['reg','miles','condition','existing'].forEach(id=>error(id));compare(false);updateContact();go(1,focus)}
function updateContact(){const p=$('preferred').value==='Phone';$('contact').value=p?'07700 900125':'visitor@example.com';$('contact-label').textContent=p?'Example phone number':'Example email address'}
document.querySelectorAll('[data-next]').forEach(x=>x.addEventListener('click',next));document.querySelectorAll('[data-back]').forEach(x=>x.addEventListener('click',()=>go(step-1)));
$('has-offer').addEventListener('change',e=>compare(e.target.checked));$('compare-toggle').addEventListener('change',e=>compare(e.target.checked));$('preferred').addEventListener('change',updateContact);
$('reg').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase();error('reg')});['miles','existing'].forEach(id=>$(id).addEventListener('input',()=>error(id)));$('condition').addEventListener('change',()=>error('condition'));
$('sample').addEventListener('click',()=>{$('reg').value='DEMO 52';$('miles').value='45,000';error('reg');error('miles');compare(true);$('condition').value='Good';$('service').value='Full';$('existing').value='9,500'});
$('restart').addEventListener('click',()=>reset());
document.querySelectorAll('[data-compare]').forEach(a=>a.addEventListener('click',()=>{if(step===4)reset(false);if(step===3)go(2,false);compare(true)}));
form.addEventListener('submit',e=>{e.preventDefault();if(step<3){next();return}if(step!==3)return;details.preferred=$('preferred').value;const {record,saved}=db.add(details);$('confirm-ref').textContent='Demo reference: '+record.id;$('confirm-text').textContent=saved?'Your example enquiry has been added to the inbox. Open Peter’s demo workspace to see the new alert.':'The browser blocked local storage. The example cannot be shared with the separate inbox.';go(4)});
form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&step<3){e.preventDefault();next()}});
