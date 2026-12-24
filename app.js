'use strict';
const $=id=>document.getElementById(id);
const calendar=window.BrainstormCalendar,calc=window.CalculatorMath45,theme=window.CircadianCore259;
const today=calendar.dateKey(new Date());$('start').value=today;$('check').value=today;
for(const [i,name] of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].entries()){
 const l=document.createElement('label'),b=document.createElement('input');b.type='checkbox';b.value=String(i);b.checked=i>=1&&i<=5;l.append(b,document.createTextNode(name));$('days').append(l);
}
function calculate(){const r=calc.evaluate($('expression').value);$('answer').textContent=r.ok?(r.approximate||r.rounded?'≈ ':'')+r.value:r.error;}
$('calc').addEventListener('submit',e=>{e.preventDefault();calculate()});calculate();
function schedule(){const days=[...$('days').querySelectorAll('input:checked')].map(x=>+x.value);
 if(!days.length){$('due').textContent='Select at least one weekday.';return}
 const start=$('start').value,check=$('check').value;
 if(!start||!check){$('due').textContent='Enter both dates.';return}
 const task={id:'t1',date:start,text:$('task').value.trim(),repeat:'days',days,done:{}};
 const due=calendar.isDue(task,new Date(check+'T12:00:00'));
 $('due').textContent=(due?'Due: ':'Not due: ')+task.text+' on '+check;
}
$('calendar').addEventListener('submit',e=>{e.preventDefault();schedule()});schedule();
const now=new Date();$('time').value=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
function palette(){const m=/^(\d{2}):(\d{2})$/.exec($('time').value);if(!m){$('palette').replaceChildren();$('phase').textContent='Choose a time to preview the palette.';return;}const d=new Date();d.setHours(+m[1],+m[2],0,0);const cfg=theme.defaults();cfg.mode='auto';
 const state=theme.state(cfg,d);$('palette').replaceChildren();for(const color of state.colors){const sw=document.createElement('span'),text=document.createElement('i');sw.style.backgroundColor=color;text.textContent=color;sw.append(text);$('palette').append(sw)}$('phase').textContent=state.phase+' · '+Math.round(state.blend*100)+'% transition';
}
$('time').addEventListener('input',palette);palette();
