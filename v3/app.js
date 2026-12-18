'use strict';
const $ = id => document.getElementById(id);
const form = $('offer-form');
const stages = Array.from(document.querySelectorAll('.form-step'));
const bars = Array.from(document.querySelectorAll('.progress span'));
const money = new Intl.NumberFormat('en-GB', {style:'currency', currency:'GBP', maximumFractionDigits:2});
const num = new Intl.NumberFormat('en-GB');
let step = 1;
let details = {};
function setError(id, message='') {
  $(id+'-error').textContent = message;
  if(message) $(id).setAttribute('aria-invalid','true');
  else $(id).removeAttribute('aria-invalid');
}
function readNumber(value) {
  const clean=value.trim().replace(/,/g,'');
  return /^\d+(?:\.\d{1,2})?$/.test(clean) ? Number(clean) : NaN;
}
function registration(value) {return value.trim().toUpperCase().replace(/\s+/g,' ');}
function validFirst() {
  const reg=registration($('reg').value);
  const miles=readNumber($('miles').value);
  const validReg=/^[A-Z0-9 ]{2,12}$/.test(reg) && /[A-Z]/.test(reg) && /\d/.test(reg) && reg.replace(/ /g,'').length<=8;
  const validMiles=Number.isInteger(miles)&&miles>=0&&miles<=999999;
  setError('reg',validReg?'':'Enter an example registration containing letters and numbers.');
  setError('miles',validMiles?'':'Enter a whole number from 0 to 999,999.');
  if(!validReg||!validMiles){$(validReg?'miles':'reg').focus();return false;}
  $('reg').value=reg;
  $('miles').value=num.format(miles);
  details.registration=reg;
  details.mileage=miles;
  return true;
}
function setCompare(enabled) {
  $('has-offer').checked=enabled;
  $('compare-toggle').checked=enabled;
  $('compare-fields').hidden=!enabled;
  if(!enabled)setError('quote');
}
function validSecond() {
  const condition=$('condition').value;
  const raw=$('quote').value.trim();
  const quote=readNumber(raw);
  const compare=$('compare-toggle').checked;
  const validQuote=!compare||!raw||(Number.isFinite(quote)&&quote>0&&quote<=1000000);
  setError('condition',condition?'':'Please select your car’s condition.');
  setError('quote',validQuote?'':'Enter an offer amount greater than £0 and no more than £1,000,000.');
  if(!condition||!validQuote){$(condition?'quote':'condition').focus();return false;}
  details.condition=condition;
  details.history=$('history').value;
  details.compare=compare;
  details.quote=compare&&raw?quote:null;
  return true;
}
function renderReview() {
  const d=$('review-details');
  d.replaceChildren();
  const rows=[['Registration',details.registration],['Mileage',num.format(details.mileage)+' miles'],['Condition',details.condition],['Service history',details.history],['Existing offer',details.quote!=null?money.format(details.quote):details.compare?'Compare an offer':'Not provided']];
  rows.forEach(([label,value])=>{const dt=document.createElement('dt');dt.textContent=label;const dd=document.createElement('dd');dd.textContent=value;d.append(dt,dd);});
}
function setStep(n, focus=true) {
  step=n;
  stages.forEach(section=>section.hidden=Number(section.dataset.step)!==n);
  bars.forEach((bar,i)=>bar.classList.toggle('active',i<Math.min(n,3)));
  $('step-count').textContent=n===4?'Example complete':`Step ${n} of 3`;
  if(n===2)$('car-summary').textContent=details.registration+' · '+num.format(details.mileage)+' miles';
  if(n===3)renderReview();
  if(focus){
    const heading=stages[n-1].querySelector('h2');
    heading.focus({preventScroll:true});
    if(window.innerWidth<=800)$('valuation').scrollIntoView({behavior:'smooth',block:'start'});
  }
}
function advance() {
  if(step===1&&validFirst())setStep(2);
  else if(step===2&&validSecond())setStep(3);
}
function finish() {
  if(step!==3)return;
  const quote=details.quote!=null?' · Existing offer: '+money.format(details.quote):'';
  $('complete-details').textContent=details.registration+' · '+num.format(details.mileage)+' miles · '+details.condition+quote;
  setStep(4);
}
function restart(focus=true) {
  form.reset();details={};['reg','miles','condition','quote'].forEach(id=>setError(id));
  setCompare(false);updateContact();setStep(1,focus);
  $('review-details').replaceChildren();$('car-summary').textContent='';$('complete-details').textContent='';
}
function updateContact(){
  const phone=$('contact-method').value==='Phone';
  $('contact-label').textContent=phone?'Example phone number':'Example email address';
  $('contact-example').value=phone?'07700 900123':'seller@example.com';
}
document.querySelectorAll('[data-next]').forEach(btn=>btn.addEventListener('click',advance));
document.querySelectorAll('[data-back]').forEach(btn=>btn.addEventListener('click',()=>setStep(step-1)));
$('has-offer').addEventListener('change',e=>setCompare(e.target.checked));
$('compare-toggle').addEventListener('change',e=>setCompare(e.target.checked));
$('contact-method').addEventListener('change',updateContact);
$('restart').addEventListener('click',()=>restart());
$('reg').addEventListener('input',e=>{e.target.value=e.target.value.toUpperCase();setError('reg');});
['miles','quote'].forEach(id=>$(id).addEventListener('input',()=>setError(id)));
$('condition').addEventListener('change',()=>setError('condition'));
document.querySelectorAll('[data-compare]').forEach(link=>link.addEventListener('click',()=>{
  if(step===4)restart(false);
  if(step===3)setStep(2,false);
  setCompare(true);
}));
form.addEventListener('submit',e=>{e.preventDefault();if(step<3)advance();else if(step===3)finish();});
form.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.tagName==='INPUT'&&step<3){e.preventDefault();advance();}
});
