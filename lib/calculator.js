/* Brainstorm Calculator. Bounded expression parser and exact decimal fractions. No eval or dependencies. */
(function(host){
 'use strict';
 const version=45,expressionLimit=480,tokenLimit=220,digitLimit=180,depthLimit=30,maxPrecision=24;
 const errors={
  empty:'Enter a calculation.',incomplete:'Finish the expression.',invalid:'Invalid expression.',
  divide_by_zero:'Cannot divide by zero.',domain:'Outside the mathematical domain.',
  limit:'This calculation is too large.',unsupported:'Update Android System WebView to use Calculator.'
 };
 const bad=code=>({ok:false,code,error:errors[code]||errors.invalid});
 function format(value,options={}){
  if(typeof value!=='string'&&typeof value!=='number')return '';
  const str=String(value);
  if(str.length>expressionLimit)return '';
  const parsed=/^(-?)(\d+)(?:\.(\d+))?$/.exec(str);
  if(!parsed)return str;
  const currency=String(options?.currency||'').toUpperCase()==='IDR';
  const style=options?.separator||(currency?'dot':'none');
  const grouping=style==='comma'?',':style==='dot'?'.':style==='space'?'\u00a0':'';
  const decimalPoint=style==='dot'||(currency&&style==='none')?',':'.';
  const digits=grouping?parsed[2].replace(/\B(?=(\d{3})+(?!\d))/g,grouping):parsed[2];
  return parsed[1]+(currency?'Rp\u00a0':'')+digits+(parsed[3]?decimalPoint+parsed[3]:'');
 }
 function publish(api){
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(host)host.CalculatorMath45=api;
 }
 if(typeof BigInt!=='function'){
  publish(Object.freeze({version,maxPrecision,evaluate:()=>bad('unsupported'),decimal:()=>null,format}));return;
 }
 const Z=BigInt(0),O=BigInt(1),T=BigInt(2),H=BigInt(100);
 const numeric=/^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i;
 const abs=x=>x<Z?-x:x;
 const limit=BigInt('1'+'0'.repeat(digitLimit));
 const powers=[O];
 function die(code){throw {calculator:true,code};}
 function limitValue(x){if(abs(x)>=limit)die('limit');return x;}
 function pow10(n){
  if(!Number.isInteger(n)||n<0||n>digitLimit+maxPrecision)die('limit');
  while(powers.length<=n)powers.push(powers[powers.length-1]*BigInt(10));
  return powers[n];
 }
 function gcd(a,b){
  a=abs(a);b=abs(b);
  while(b!==Z){const r=a%b;a=b;b=r;}
  return a||O;
 }
 function rat(n,d=O,approx=false,percent=false){
  if(d===Z)die('divide_by_zero');
  if(d<Z){n=-n;d=-d}
  if(n===Z)return {n:Z,d:O,approx,percent};
  const g=gcd(n,d);
  return {n:limitValue(n/g),d:limitValue(d/g),approx,percent};
 }
 function readNumber(str,approx=false){
  const e=str.toLowerCase().split('e'),mantissa=e[0],sign=mantissa[0]==='-'?-O:O;
  const unsigned=mantissa.replace(/^[+-]/,'').split('.');
  const exponent=e.length===2?Number(e[1]):0;
  if(e.length>2||!Number.isInteger(exponent)||Math.abs(exponent)>digitLimit)die('limit');
  let digits=(unsigned[0]+(unsigned[1]||'')).replace(/^0+/,'');
  if(!digits)return rat(Z,O,approx);
  let scale=(unsigned[1]?.length||0)-exponent;
  while(scale>0&&digits.endsWith('0')){digits=digits.slice(0,-1);scale--;}
  if(digits.length>digitLimit||scale>=digitLimit||scale<0&&digits.length-scale>digitLimit)die('limit');
  const magnitude=BigInt(digits)*sign;
  return scale>=0?rat(magnitude,pow10(scale),approx):rat(magnitude*pow10(-scale),O,approx);
 }
 function approxValue(value){
  if(!Number.isFinite(value))die(Number.isNaN(value)?'domain':'limit');
  if(value===0)return rat(Z,O,true);
  const a=Math.abs(value);if(a>=1e180||a<1e-179)die('limit');
  return readNumber(value.toPrecision(16),true);
 }
 const numericValue=x=>Number(x.n)/Number(x.d);
 const add=(x,y,sub=false)=>rat(x.n*y.d+(sub?-y.n:y.n)*x.d,x.d*y.d,x.approx||y.approx);
 const times=(x,y)=>rat(x.n*y.n,x.d*y.d,x.approx||y.approx);
 const divide=(x,y)=>rat(x.n*y.d,x.d*y.n,x.approx||y.approx);
 const neg=x=>rat(-x.n,x.d,x.approx,x.percent);
 function exponent(base,power){
  if(base.n===Z){
   if(power.n===Z)die('domain');
   if(power.n<Z)die('divide_by_zero');
  }
  if(power.d!==O)return approxValue(Math.pow(numericValue(base),numericValue(power)));
  if(abs(power.n)>BigInt(480))die('limit');
  let count=Number(abs(power.n)), b=power.n<Z?divide(rat(O),base):base,r=rat(O,O,base.approx||power.approx);
  while(count){
   if(count%2)r=times(r,b);
   count=Math.floor(count/2);
   if(count)b=times(b,b);
  }
  return r;
 }
 function factorial(x){
  if(x.d!==O||x.n<Z)die('domain');
  if(x.n>BigInt(100))die('limit');
  let result=O;
  for(let i=T;i<=x.n;i+=O)result*=i;
  return rat(result,O,x.approx);
 }
 function isqrt(n){
  if(n<=O)return n;
  let q=O<<BigInt(Math.ceil(n.toString(2).length/2)),next=(q+n/q)/T;
  while(next<q){q=next;next=(q+n/q)/T;}
  return q;
 }
 function squareRoot(a){
  if(a.n<Z)die('domain');
  const n=isqrt(a.n),d=isqrt(a.d);
  if(n*n===a.n&&d*d===a.d)return rat(n,d,a.approx);
  return approxValue(Math.sqrt(numericValue(a)));
 }
 function modulo(a,b){
  const ratio=divide(a,b);
  let floor=ratio.n/ratio.d;
  if(ratio.n<Z&&ratio.n%ratio.d!==Z)floor-=O;
  return add(a,times(b,rat(floor)),true);
 }
 function functionValue(name,args,angle){
  const a=args[0],b=args[1];
  if(!a)die('incomplete');
  if(name==='mod'||name==='pow'){
   if(args.length!==2)die('invalid');
   return name==='mod'?modulo(a,b):exponent(a,b);
  }
  if(args.length!==1&&!(name==='log'&&args.length===2))die('invalid');
  if(name==='sqrt')return squareRoot(a);
  if(name==='square')return exponent(a,rat(T));
  if(name==='abs')return rat(abs(a.n),a.d,a.approx);
  if(name==='inv'||name==='recip')return divide(rat(O),a);
  if(name==='fact')return factorial(a);
  const n=numericValue(a),s=angle==='rad'?1:Math.PI/180;
  let result;
  switch(name){
   case 'ln':if(n<=0)die('domain');result=Math.log(n);break;
   case 'log':
   case 'log10':{
    const base=b?numericValue(b):10;
    if(n<=0||base<=0||base===1)die('domain');
    result=Math.log(n)/Math.log(base);break;
   }
   case 'exp':result=Math.exp(n);if(result===0)die('limit');break;
   case 'sin':case 'cos':case 'tan':{
    // Reduce before converting degrees; treat tangent at the mathematical pole as a domain error.
    const x=angle==='rad'?n%(Math.PI*2):(n%360)*s;
    if(name==='tan'&&Math.abs(Math.cos(x))<1e-15)die('domain');
    result=name==='sin'?Math.sin(x):name==='cos'?Math.cos(x):Math.tan(x);
    if(Math.abs(result)<1e-15)result=0;
    break;
   }
   case 'asin':case 'acos':case 'atan':
    if(name!=='atan'&&(n<-1||n>1))die('domain');
    result=(name==='asin'?Math.asin(n):name==='acos'?Math.acos(n):Math.atan(n))/s;break;
   default:die('invalid');
  }
  return approxValue(result);
 }
 const functions=new Set(['sin','cos','tan','asin','acos','atan','ln','log','log10','exp','sqrt','square','abs','inv','recip','fact','pow','mod']);
 const behavior={'+':10,'-':10,'*':20,'/':20,mod:20,'^':40,'!':50,'%':50,'²':50,'⁻¹':50};
 function tokenize(raw){
  if(typeof raw!=='string')die('invalid');
  if(raw.length>expressionLimit)die('limit');
  const s=raw.normalize('NFC').replace(/[−–]/g,'-').replace(/[×·⋅]/g,'*').replace(/÷/g,'/').replace(/\*\*/g,'^');
  const tokens=[];
  for(let i=0;i<s.length;){
   const ch=s[i];if(/\s/.test(ch)){i++;continue}
   if(tokens.length>=tokenLimit)die('limit');
   if(s.startsWith('⁻¹',i)){tokens.push({k:'⁻¹'});i+=2;continue}
   if('+-*/^!%(),²√'.includes(ch)){tokens.push({k:ch});i++;continue}
   if(ch==='π'||ch==='Π'){tokens.push({k:'pi'});i++;continue}
   if(/[\d.]/.test(ch)){
    const num=numeric.exec(s.slice(i));
    if(!num){if(ch==='.'&&i===s.length-1)die('incomplete');die('invalid');}
    tokens.push({k:'number',text:num[0]});i+=num[0].length;continue;
   }
   const name=/^[a-z][a-z0-9]*/i.exec(s.slice(i));
   if(name){
    const word=name[0].toLowerCase();
    tokens.push({k:word==='x'?'*':word});i+=name[0].length;continue;
   }
   die('invalid');
  }
  tokens.push({k:'end'});
  return tokens;
 }
 function parse(tokens,angle){
  let i=0;
  const get=()=>tokens[i]?.k||'end';
  const take=()=>tokens[i++]||{k:'end'};
  function close(){if(get()==='end')die('incomplete');if(take().k!==')')die('invalid');}
  function expression(min,depth){
   if(depth>depthLimit)die('limit');
   const t=take();let lhs;
   if(t.k==='end')die('incomplete');
   if(t.k==='number')lhs=readNumber(t.text);
   else if(t.k==='pi')lhs=approxValue(Math.PI);
   else if(t.k==='e')lhs=approxValue(Math.E);
   else if(t.k==='+'||t.k==='-'){
    lhs=expression(30,depth+1);if(t.k==='-')lhs=neg(lhs);
   }else if(t.k==='('){
    lhs=expression(0,depth+1);close();
   }else if(t.k==='√'){
    lhs=squareRoot(expression(45,depth+1));
   }else if(functions.has(t.k)){
    if(get()==='end')die('incomplete');
    if(take().k!=='(')die('invalid');
    const args=[expression(0,depth+1)];
    if(get()===','){take();args.push(expression(0,depth+1));}
    close();lhs=functionValue(t.k,args,angle);
   }else die('invalid');
   for(;;){
    const op=get(),prev=tokens[i-1]?.k;
    const implicit=op==='('||op==='pi'||op==='e'||op==='√'||functions.has(op)&&op!=='mod'||op==='number'&&[')','pi','e'].includes(prev);
    const power=implicit?20:Object.prototype.hasOwnProperty.call(behavior,op)?behavior[op]:0;
    if(power<=min)break;
    if(!implicit)take();
    if(op==='!'||op==='²'||op==='⁻¹'||op==='%'){
     lhs=op==='!'?factorial(lhs):op==='²'?exponent(lhs,rat(T)):
      op==='⁻¹'?divide(rat(O),lhs):rat(lhs.n,lhs.d*H,lhs.approx,true);
     continue;
    }
    const rhs=expression(op==='^'?power-1:power,depth+1);
    if(implicit||op==='*')lhs=times(lhs,rhs);
    else if(op==='/')lhs=divide(lhs,rhs);
    else if(op==='^')lhs=exponent(lhs,rhs);
    else if(op==='mod')lhs=modulo(lhs,rhs);
    else lhs=add(lhs,rhs.percent?times(lhs,rhs):rhs,op==='-');
   }
   return lhs;
  }
  const result=expression(0,0);
  if(get()!=='end')die('invalid');
  return result;
 }
 function toText(a,precision){
  const multiplier=pow10(precision),scaled=abs(a.n)*multiplier;
  let units=scaled/a.d;
  const residue=scaled%a.d;
  if(residue*T>=a.d)units+=O;
  const digits=units.toString().padStart(precision+1,'0');
  const tail=precision?digits.slice(-precision).replace(/0+$/,''):'';
  return {value:(a.n<Z&&units!==Z?'-':'')+(precision?digits.slice(0,-precision):digits)+(tail?'.'+tail:''),
   rounded:residue!==Z};
 }
 function decimal(raw){
  if(typeof raw!=='string'&&typeof raw!=='number')return null;
  const s=String(raw).trim().replace(/^−/,'-');
  if(s.length>expressionLimit||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(s))return null;
  try{
   const a=readNumber(s);
   let denominator=a.d, twos=0, fives=0;
   while(denominator%T===Z){denominator/=T;twos++;}
   const five=BigInt(5);while(denominator%five===Z){denominator/=five;fives++;}
   const scale=Math.max(twos,fives);
   return denominator===O?toText(a,scale).value:null;
  }catch(_){return null}
 }
 function evaluate(expression,options={}){
  if(typeof expression!=='string')return bad('invalid');
  if(expression.length>expressionLimit)return bad('limit');
  if(!expression.trim())return bad('empty');
  try{
   const requested=typeof options?.precision==='number'&&Number.isFinite(options.precision)?options.precision:12;
   const p=Math.max(0,Math.min(maxPrecision,Math.floor(requested)));
   const a=parse(tokenize(expression),options?.angle==='rad'?'rad':'deg');
   const output=toText(a,p);
   return {ok:true,value:output.value,text:output.value,approximate:a.approx,rounded:output.rounded};
  }catch(err){return bad(err?.calculator?err.code:'invalid')}
 }
 publish(Object.freeze({version,maxPrecision,evaluate,decimal,format}));
})(typeof window==='object'?window:null);
