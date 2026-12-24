/* Circadian Chromatics: pure local wall-clock schedule and OKLab palette math. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.CircadianCore259=api;
})(typeof window==='object'?window:null,function(){
 'use strict';
 const phaseIds=Object.freeze(['morning','afternoon','evening','night']);
 const overrideIds=Object.freeze(['clock','alarm','battery','network','cpu','ram','whatsapp','todos','music','calendar','gallery','notes','files','contacts','clipboard','volume','solo','singularity','shortcuts','launcher','other']);
 const reference={
  morning:['#FFF3DE','#F5D1A4','#B9CDA5','#E9B7AE','#514638'],
  afternoon:['#F4F8FC','#B9DDF5','#F4D77C','#A5D8CD','#304B63'],
  evening:['#F5E1CB','#E7AD78','#D38C8C','#B3A0CC','#583D49'],
  night:['#101521','#232D45','#534B80','#8D9FC9','#DCE3F5']
 };
 const times=[300,660,900,1080], DAY=1440, MIN=60000;
 const modes=['off','auto','manual','locked'], labCache=new Map();
 const clamp=(v,l=0,h=1)=>Math.max(l,Math.min(h,v));
 const mod=(v,m)=>((v%m)+m)%m;
 const isRecord=v=>v&&typeof v==='object'&&!Array.isArray(v);
 const number=v=>typeof v==='number'&&Number.isFinite(v);
 const integer=(v,l,h,d)=>number(v)?Math.round(clamp(v,l,h)):d;
 const coord=(v,l,h)=>number(v)&&v>=l&&v<=h?v:null;
 function hex(value){
  return typeof value==='string'&&/^#[\da-f]{6}$/i.test(value)?value.toUpperCase():null;
 }
 function defaults(){
  return {mode:'off',phase:'morning',schedule:[...times],palettes:Object.fromEntries(phaseIds.map(k=>[k,[...reference[k]]])),
   duration:45,intensity:80,atmosphere:true,solar:false,latitude:null,longitude:null,overrides:{}};
 }
 function validSchedule(v){
  return Array.isArray(v)&&v.length===4&&v.every((t,i)=>Number.isInteger(t)&&t>=0&&t<DAY&&(!i||t>v[i-1]));
 }
 function normalize(value){
  const v=isRecord(value)?value:{}, result=defaults();
  result.mode=v.mode==='lock'?'locked':modes.includes(v.mode)?v.mode:result.mode;
  if(phaseIds.includes(v.phase))result.phase=v.phase;
  if(validSchedule(v.schedule))result.schedule=[...v.schedule];
  for(const k of phaseIds){
   const proposed=v.palettes?.[k];
   if(!Array.isArray(proposed))continue;
   result.palettes[k]=result.palettes[k].map((c,i)=>hex(proposed[i])||c);
  }
  result.duration=integer(v.duration,0,180,result.duration);
  result.intensity=integer(v.intensity,0,100,result.intensity);
  result.atmosphere=v.atmosphere!==false;
  result.solar=v.solar===true;
  result.latitude=coord(v.latitude,-90,90);
  result.longitude=coord(v.longitude,-180,180);
  if(isRecord(v.overrides)){
   for(const k of overrideIds){const c=hex(v.overrides[k]);if(c)result.overrides[k]=c}
  }
  return result;
 }
 function lin(n){return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)}
 function encoded(n){return n<=.0031308?12.92*n:1.055*Math.pow(n,1/2.4)-.055}
 function linear(hex){return [1,3,5].map(i=>lin(parseInt(hex.slice(i,i+2),16)/255))}
 function lab(color){
  const cached=labCache.get(color);if(cached)return cached;
  const [r,g,b]=linear(color);
  const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b);
  const m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b);
  const s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  const value=[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s];
  if(labCache.size>=256)labCache.delete(labCache.keys().next().value);
  labCache.set(color,value);return value;
 }
 function rgb([L,a,b]){
  const l=Math.pow(L+.3963377774*a+.2158037573*b,3),m=Math.pow(L-.1055613458*a-.0638541728*b,3),s=Math.pow(L-.0894841775*a-1.291485548*b,3);
  return [4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
 }
 function fromLab(value){
  let channels=rgb(value);
  if(channels.some(n=>n<-.00001||n>1.00001)){
   // Chroma compression keeps perceptual lightness and hue in the sRGB gamut.
   let lo=0,hi=1;
   for(let i=0;i<14;i++){
    const t=(lo+hi)/2,candidate=rgb([value[0],value[1]*t,value[2]*t]);
    if(candidate.every(n=>n>=-.00001&&n<=1.00001)){lo=t;channels=candidate}else hi=t;
   }
  }
  return '#'+channels.map(n=>Math.round(clamp(encoded(clamp(n)))*255).toString(16).padStart(2,'0')).join('').toUpperCase();
 }
 function mix(left,right,weight){
  left=hex(left)||'#000000';right=hex(right)||left;
  const t=number(weight)?clamp(weight):0;
  if(t===0||left===right)return left;
  if(t===1)return right;
  const a=lab(left),b=lab(right);
  return fromLab(a.map((v,i)=>v+(b[i]-v)*t));
 }
 function luminance(c){const [r,g,b]=linear(hex(c)||'#000000');return .2126*r+.7152*g+.0722*b}
 function contrast(fg,bg){
  const a=luminance(fg),b=luminance(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 }
 function readable(fg,bg,minimum=4.5){
  fg=hex(fg)||'#000000';bg=hex(bg)||'#FFFFFF';
  const min=number(minimum)?clamp(minimum,1,21):4.5;
  if(contrast(fg,bg)>=min)return fg;
  const black='#000000',white='#FFFFFF',destination=contrast(black,bg)>=contrast(white,bg)?black:white;
  if(contrast(destination,bg)<min)return destination;
  let lo=0,hi=1;
  for(let i=0;i<12;i++){
   const t=(lo+hi)/2;
   if(contrast(mix(fg,destination,t),bg)>=min)hi=t;else lo=t;
  }
  return mix(fg,destination,hi);
 }
 let solarCache=null;
 function solarTimes(date,latitude,longitude){
  if(!(date instanceof Date)||!number(date.getTime())||coord(latitude,-90,90)==null||coord(longitude,-180,180)==null)return null;
  const year=date.getFullYear(),month=date.getMonth(),day=date.getDate();
  const zone=-new Date(year,month,day,12).getTimezoneOffset();
  const key=[year,month,day,zone,latitude,longitude].join('|');
  if(solarCache?.key===key)return solarCache.value;
  // Approximate NOAA/GML solar equations:
  // https://gml.noaa.gov/grad/solcalc/solareqns.PDF
  const days=(Date.UTC(year+1,0,1)-Date.UTC(year,0,1))/86400000;
  const ordinal=(Date.UTC(year,month,day)-Date.UTC(year,0,1))/86400000;
  const rad=Math.PI/180,g=2*Math.PI*ordinal/days;
  const e=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const dec=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const lat=latitude*rad, h=(Math.cos(90.833*rad)-Math.sin(lat)*Math.sin(dec))/(Math.cos(lat)*Math.cos(dec));
  let value=null;
  if(number(h)&&h>-1&&h<1){
   const delta=4*Math.acos(h)/rad, noon=720-4*longitude-e+zone;
   const sunrise=Math.round(mod(noon-delta,DAY)),sunset=Math.round(mod(noon+delta,DAY));
   if(sunrise>=0&&sunset<DAY&&sunset>sunrise)value=Object.freeze({sunrise,sunset});
  }
  solarCache={key,value};return value;
 }
 function millisUntil(date,minute){
  // Rebuild the target as a local calendar value so ordinary DST spring/fall
  // changes ahead of the boundary don't turn into an extra hour of delay.
  const target=new Date(date.getTime());target.setHours(0,minute,0,0);
  const delay=target.getTime()-date.getTime();
  return delay>0?delay:MIN;
 }
 function state(config,date=new Date()){
  const cfg=normalize(config);if(!(date instanceof Date)||!number(date.getTime()))date=new Date();
  if(cfg.mode==='off'||cfg.mode==='manual'||cfg.mode==='locked'){
   const p=cfg.phase;
   return {mode:cfg.mode,phase:p,from:p,to:p,blend:1,colors:cfg.palettes[p],nextMs:null,solarApplied:false,schedule:cfg.schedule};
  }
  let schedule=cfg.schedule,solarApplied=false;
  if(cfg.solar){
   const sun=solarTimes(date,cfg.latitude,cfg.longitude);
   if(sun){
    const candidate=[sun.sunrise,schedule[1],schedule[2],sun.sunset];
    if(validSchedule(candidate)){schedule=candidate;solarApplied=true}
   }
  }
  const wallMs=((date.getHours()*60+date.getMinutes())*60+date.getSeconds())*1000+date.getMilliseconds();
  const minute=wallMs/MIN;
  let i=schedule.findIndex(t=>t>minute)-1;
  if(i<0)i=3;
  const boundary=schedule[i]-(minute<schedule[0]?DAY:0);
  const following=i===3?schedule[0]+(minute<schedule[0]?0:DAY):schedule[i+1];
  const elapsed=minute-boundary,duration=Math.min(cfg.duration,following-boundary);
  const moving=duration>0&&elapsed<duration;
  const x=moving?clamp(elapsed/duration):1,t=x*x*(3-2*x);
  const phase=phaseIds[i],from=moving?phaseIds[mod(i-1,4)]:phase;
  const colors=cfg.palettes[phase].map((c,j)=>mix(cfg.palettes[from][j],c,t));
  const next=moving?Math.min(30000,Math.max(20,(boundary+duration)*MIN-wallMs)):millisUntil(date,following);
  // At midnight refresh optional solar boundaries. No minute polling when steady.
  const midnight=cfg.solar?millisUntil(date,DAY):Infinity;
  return {mode:cfg.mode,phase,from,to:phase,blend:t,colors,nextMs:Math.max(20,Math.ceil(Math.min(next,midnight))),solarApplied,schedule};
 }
 return Object.freeze({phaseIds,overrideIds,defaults,validSchedule,normalize,state,mix,contrast,readable,luminance,solarTimes,hex});
});
