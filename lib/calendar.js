/* Existing Calendar schema only. The later range keeps the original ID so either device
   can sync the changed schedule without losing surviving future device-local alarms. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.BrainstormCalendar=api;
})(typeof globalThis==='object'?globalThis:this,()=>{
 'use strict';
 const key=d=>{
  if(!(d instanceof Date)||!Number.isFinite(d.getTime()))return '';
  const year=d.getFullYear();if(year<0||year>9999)return '';
  return String(year).padStart(4,'0')+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
 };
 const due=(t,d,k=key(d),lastDay)=>{
  if(!t||!key(d)||!date(k)||!date(t.date))return false;
  if(t.repeat==='none')return k===t.date;
  if(k<t.date||(t.until&&k>t.until)||(Array.isArray(t.skip)&&t.skip.includes(k)))return false;
  if(t.repeat==='days')return Array.isArray(t.days)&&t.days.includes(d.getDay());
  if(t.repeat==='monthly'){
   const dom=t.dom||+t.date.slice(8),end=new Date(d.getTime());
   // setMonth uses the actual year, unlike a multi-argument Date constructor
   // which remaps years 0 through 99 into 1900–1999.
   end.setMonth(end.getMonth()+1,0);
   const last=lastDay??end.getDate();
   return d.getDate()===Math.min(dom,last);
  }
  return true;
 };
 const day=v=>new Date(v+'T12:00:00');
 const date=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&!isNaN(+day(v))&&key(day(v))===v;
 const shift=(date,diff)=>{const x=day(date);x.setDate(x.getDate()+diff);return key(x)};
 const before=(a,b)=>a<b?a:b,max=(a,b)=>a>b?a:b;
 const inRange=(d,s,e)=>date(d)&&d>=s&&(!e||d<=e);
 const validGroup=x=>typeof x==='string'&&/^t\d{1,18}$/.test(x);
 const group=t=>validGroup(t.wkGroup291)?t.wkGroup291:t.id;
 const same=(a,b)=>[...new Set(a)].sort().join(',')===[...new Set(b)].sort().join(',');
 function available(t,today,side){
  if(side==='past')return t.date<=today&&(!t.until||t.until>=t.date);
  return !t.until||t.until>=max(t.date,today);
 }
 function plan(t,{days,side,today,text},nextId){
  if(t.repeat!=='days'||!date(t.date)||!date(today)||!['past','future'].includes(side)||
    !Array.isArray(days)||!days.length||days.some(d=>!Number.isInteger(d)||d<0||d>6)||!text.trim()||!available(t,today,side))
   throw Error('Invalid weekday edit');
  days=[...new Set(days)].sort();
  if(same(days,t.days)&&text===t.text)return {rows:[t],dropped:[],moved:[],unchanged:true};
  const specs=[];
  function add(start,end,edited){if(!end||start<=end)specs.push({start,end,edited});}
  const end=t.until||'';
  if(side==='past'){
   add(t.date,end?before(end,today):today,true);
   add(max(t.date,shift(today,1)),end,false);
  }else{
   add(t.date,end?before(end,shift(today,-1)):shift(today,-1),false);
   add(max(t.date,today),end,true);
  }
  const dropped=[],moved=[],checked=[];
  const rows=specs.map(({start,end,edited},i)=>{
   const id=i===specs.length-1?t.id:nextId();
   const copy={...t,id,date:start,dom:Number(start.slice(8)),text:edited?text:t.text,days:edited?days:[...t.days],done:{}};
   if(specs.length>1)copy.wkGroup291=group(t);
   if(end)copy.until=end;else delete copy.until;
   if(t.skip)copy.skip=t.skip.filter(d=>inRange(d,start,end));
   if(t.al)copy.al={};
   const scheduled=k=>copy.days.includes(day(k).getDay())&&!(copy.skip||[]).includes(k);
   for(const [k,value] of Object.entries(t.done||{})){
    if(!value||!inRange(k,start,end))continue;
    if(edited&&!scheduled(k)&&due(t,day(k))){
     const kept={id:nextId(),date:k,dom:Number(k.slice(8)),text:t.text,repeat:'none',days:[],done:{[k]:value}};
     if(t.pr)kept.pr=t.pr;
     checked.push(kept);
    }else copy.done[k]=value;
   }
   for(const [k,alarm] of Object.entries(t.al||{})){
    if(!inRange(k,start,end))continue;
    if(edited&&!scheduled(k)&&due(t,day(k)))dropped.push({date:k,alarm});
    else{
     copy.al[k]=alarm;
     if(id!==t.id)moved.push({date:k,alarm,owner:id});
    }
   }
   return copy;
  });
  return {rows:[...rows,...checked],dropped,moved,unchanged:false};
 }
 function alarmIndex(tasks){
  const groups=new Map();
  for(const t of tasks){
   const g=group(t);if(!groups.has(g))groups.set(g,[]);
   groups.get(g).push(t);
  }
  return t=>{
   const sources=(groups.get(group(t))||[]).slice();
   // Exact task IDs take precedence over a sibling when an older client retained a duplicate link.
   sources.sort((a,b)=>Number(b.id===t.id)-Number(a.id===t.id));
   return sources;
  };
 }
 return Object.freeze({available,plan,validGroup,alarmIndex,dateKey:key,isDue:due});
});
