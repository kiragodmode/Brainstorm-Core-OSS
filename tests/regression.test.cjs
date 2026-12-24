'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const calc=require('../lib/calculator'),cal=require('../lib/calendar'),theme=require('../lib/circadian');
const day=(y,m,d)=>{const x=new Date(0);x.setFullYear(y,m-1,d);x.setHours(12,0,0,0);return x};
test('calendar keys use four-digit years and reject invalid dates',()=>{
 a.equal(cal.dateKey(day(99,2,1)),'0099-02-01');
 a.equal(cal.dateKey(new Date(NaN)),'');
 a.equal(cal.dateKey(null),'');
});
test('invalid check date or malformed task cannot become due',()=>{
 const task={date:'2026-01-01',repeat:'daily'};
 a.equal(cal.isDue(task,new Date(NaN)),false);
 a.equal(cal.isDue(null,day(2026,1,1)),false);
 a.equal(cal.isDue({date:'2026-01-01',repeat:'days'},day(2026,1,1)),false);
 a.equal(cal.isDue({date:'2026-02-31',repeat:'daily'},day(2026,3,1)),false);
});
test('monthly recurrence clamps at leap and non-leap month ends',()=>{
 for(const [y,end] of [[99,28],[100,28],[400,29],[1900,28],[2000,29],[2024,29],[2026,28]]){
  const t={date:cal.dateKey(day(y,1,31)),repeat:'monthly'};
  a.equal(cal.isDue(t,day(y,2,end)),true);
  a.equal(cal.isDue(t,day(y,2,end-1)),false);
 }
});
test('weekly calendar honors start, inclusive until, and skipped dates',()=>{
 const t={date:'2026-01-01',repeat:'days',days:[0,1,2,3,4,5,6],until:'2026-01-05',skip:['2026-01-03']};
 for(const [d,expected] of [[day(2025,12,31),false],[day(2026,1,1),true],[day(2026,1,3),false],[day(2026,1,5),true],[day(2026,1,6),false]])a.equal(cal.isDue(t,d),expected);
});
test('future edit retains completed removed occurrences as standalone rows',()=>{
 const t={id:'t1',date:'2026-01-01',text:'Task',repeat:'days',days:[1,3],done:{'2026-01-07':true},al:{'2026-01-07':'synthetic'},pr:'red'};
 const before=JSON.stringify(t);let id=20;
 const r=cal.plan(t,{days:[5],side:'future',today:'2026-01-06',text:'Task'},()=> 't'+id++);
 const retained=r.rows.find(x=>x.repeat==='none');a(retained);a.equal(retained.date,'2026-01-07');a.equal(retained.done['2026-01-07'],true);a.equal(retained.pr,'red');a.equal(r.dropped.length,1);a.equal(JSON.stringify(t),before);
});
test('unchanged weekday plan preserves original row and reports no mutations',()=>{
 const t={id:'t1',date:'2026-01-01',repeat:'days',days:[1,3],text:'Task'};
 const r=cal.plan(t,{days:[3,1,3],side:'future',today:'2026-01-06',text:'Task'},()=>{throw Error('not needed')});
 a.equal(r.unchanged,true);a.deepEqual(r.rows,[t]);a.deepEqual(r.dropped,[]);a.deepEqual(r.moved,[]);
});
test('alarm lookup puts exact task before its recurring range siblings',()=>{
 const a1={id:'t1',wkGroup291:'t9'},a2={id:'t2',wkGroup291:'t9'};
 const lookup=cal.alarmIndex([a1,a2,{id:'t3'}]);a.deepEqual(lookup(a2),[a2,a1]);a.deepEqual(lookup({id:'t4'}),[]);
});
test('calculator precedence, associativity and parentheses',()=>{
 for(const [q,v] of [['-2^2','-4'],['2^3^2','512'],['(2+3)*4','20'],['2+10%','2.2']])a.equal(calc.evaluate(q).value,v,q);
});
test('half-away-from-zero decimal rounding and representation',()=>{
 a.equal(calc.evaluate('0.005',{precision:2}).value,'0.01');
 a.equal(calc.evaluate('-1/8',{precision:2}).value,'-0.13');
 a.equal(calc.evaluate('1/3',{precision:2}).rounded,true);
 a.equal(calc.evaluate('0.125',{precision:3}).rounded,false);
 a.equal(calc.decimal('1.2300e2'),'123');
});
test('calculator domain failures and explicit complexity limits',()=>{
 for(const [q,code] of [['sqrt(-1)','domain'],['0^0','domain'],['1/0','divide_by_zero'],['1e999','limit'],['1'.repeat(481),'limit']])a.equal(calc.evaluate(q).code,code,q);
});
test('calculator formatting explicit currency and separators',()=>{
 a.equal(calc.format('12345.67',{currency:'IDR'}),'Rp\u00A012.345,67');
 a.equal(calc.format('-12345.67',{separator:'comma'}),'-12,345.67');
});
test('circadian normalization ignores invalid input and does not mutate defaults',()=>{
 const cfg=theme.normalize({mode:'bogus',schedule:[5,4,3,2],duration:999,latitude:999,palettes:{night:['not-a-color']},overrides:{clock:'#aAbBcC',unknown:'#ffffff'}});
 a.equal(cfg.mode,'off');a.deepEqual(cfg.schedule,theme.defaults().schedule);a.equal(cfg.duration,180);a.equal(cfg.latitude,null);a.equal(cfg.overrides.clock,'#AABBCC');a.equal(cfg.overrides.unknown,undefined);
 cfg.schedule[0]=1;a.equal(theme.defaults().schedule[0],300);
});
test('circadian boundaries blend from previous phase, then settle',()=>{
 const cfg=theme.defaults();cfg.mode='auto';
 const at=new Date(2026,6,1,5,0),mid=new Date(2026,6,1,5,22,30),late=new Date(2026,6,1,5,45);
 const [x,y,z]=[at,mid,late].map(d=>theme.state(cfg,d));
 a.equal(x.phase,'morning');a.equal(x.from,'night');a.equal(x.blend,0);a.equal(y.blend,0.5);a.equal(z.blend,1);
 a.deepEqual(z.colors,cfg.palettes.morning);a(z.nextMs>0);
});
test('overnight transition wraps across midnight and manual mode does not poll',()=>{
 const cfg=theme.defaults();cfg.mode='auto';cfg.schedule=[300,660,900,1430];cfg.duration=45;
 const x=theme.state(cfg,new Date(2026,11,24,0,5));a.equal(x.phase,'night');a.equal(x.from,'evening');a(x.blend>0&&x.blend<1);a(x.nextMs>0);
 cfg.mode='manual';cfg.phase='evening';const y=theme.state(cfg,new Date(2026,11,24,0,5));a.equal(y.phase,'evening');a.equal(y.nextMs,null);
});
test('readable text targets at least 4.5 contrast where feasible',()=>{
 for(const fg of ['#444444','#888888','#CC1133','#FFFFFF'])for(const bg of ['#222222','#808080','#EFEFEF','#305090'])a(theme.contrast(theme.readable(fg,bg),bg)>=4.5);
});
test('solar enhancement requires explicit finite valid coordinates',()=>{
 a.equal(theme.solarTimes(new Date(),null,null),null);a.equal(theme.solarTimes(new Date(),91,0),null);
 const cfg=theme.defaults();cfg.mode='auto';cfg.solar=true;
 const x=theme.state(cfg,new Date(2026,5,1,12));a.equal(x.solarApplied,false);
});
