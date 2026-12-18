(() => {
  'use strict';
  const KEY='peter-v5-demo-enquiries';
  const statuses=['New','In review','Offer made','Purchased','Closed'];
  const samples=[
    {id:'P-1043',name:'Sarah (example)',email:'sarah@example.com',phone:'07700 900121',reg:'DEMO 43',miles:48500,condition:'Good',service:'Full',existing:8950,preferred:'Phone',status:'New',unread:true,created:Date.now()-600000,notes:[],offer:null,followup:''},
    {id:'P-1042',name:'James (example)',email:'james@example.com',phone:'07700 900122',reg:'DEMO 42',miles:72100,condition:'Fair',service:'Partial',existing:null,preferred:'Email',status:'New',unread:true,created:Date.now()-10800000,notes:[],offer:null,followup:''},
    {id:'P-1041',name:'Amira (example)',email:'amira@example.com',phone:'07700 900123',reg:'DEMO 41',miles:32500,condition:'Excellent',service:'Full',existing:12950,preferred:'Phone',status:'In review',unread:false,created:Date.now()-86400000,notes:[{text:'Example: check service records before making an offer.',at:Date.now()-3600000}],offer:null,followup:''},
    {id:'P-1040',name:'David (example)',email:'david@example.com',phone:'07700 900124',reg:'DEMO 40',miles:56000,condition:'Good',service:'Full',existing:10400,preferred:'Email',status:'Offer made',unread:false,created:Date.now()-172800000,notes:[{text:'Example: offer discussed with seller.',at:Date.now()-86400000}],offer:10750,followup:''}
  ];
  const clone=x=>JSON.parse(JSON.stringify(x));
  let fallback=clone(samples);
  let persistent=true;
  function read(){
    try {
      const raw=localStorage.getItem(KEY);
      if(raw){
        const data=JSON.parse(raw);
        if(Array.isArray(data)){fallback=clone(data);return data;}
      }
      localStorage.setItem(KEY,JSON.stringify(fallback));
      return clone(fallback);
    }catch{persistent=false;return clone(fallback);}
  }
  function write(records){
    fallback=clone(records);
    try{localStorage.setItem(KEY,JSON.stringify(records));}catch{persistent=false;}
    window.dispatchEvent(new Event('peter-demo-updated'));
    return persistent;
  }
  function add(details){
    const records=read();
    const id='P-'+(Math.max(1043,...records.map(r=>Number(String(r.id).slice(2))||0))+1);
    const r={...details,id,name:'Website visitor (example)',email:'visitor@example.com',phone:'07700 900125',created:Date.now(),status:'New',unread:true,notes:[],offer:null,followup:''};
    records.unshift(r);const saved=write(records);
    return {record:r,saved};
  }
  function update(id,patch){
    const records=read(), index=records.findIndex(r=>r.id===id);
    if(index<0)return false;
    records[index]={...records[index],...patch};return write(records);
  }
  const formatMoney=x=>x==null?'—':new Intl.NumberFormat('en-GB',{style:'currency',currency:'GBP',maximumFractionDigits:2}).format(x);
  const formatMiles=x=>new Intl.NumberFormat('en-GB').format(x)+' miles';
  const formatTime=x=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}).format(new Date(x));
  window.PeterDemo={key:KEY,read,write,add,update,statuses,formatMoney,formatMiles,formatTime,isPersistent:()=>persistent};
})();
