const $ = id => document.getElementById(id);
const paths = {
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>',
 chart:'<path d="M3 3v18h18M8 16v-4m5 4V7m5 9v-6"/>',
 layers:'<path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 5 9 5 9-5"/>',
 book:'<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1zM12 6v14"/>',
 code:'<path d="m8 7-5 5 5 5m8-10 5 5-5 5m-3-14-2 18"/>',
 gym:'<path d="m7 7 10 10M5 4 3 6l3 3 3-3-3-3zm13 11-3 3 3 3 3-3zM2 9l7-7m6 20 7-7"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0m-7 7v4m-4 0h8"/>',
 pen:'<path d="m4 15 12-12 5 5L9 20l-6 1zm10-10 5 5"/>',
 leaf:'<path d="M20 3c1 11-2 16-9 16-4 0-7-3-7-7 0-6 8-4 16-9zM4 21l11-12"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v6l4 2"/>',check:'<path d="m5 12 5 5L20 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>', donut:'<path d="M10 3a9 9 0 1 0 11 11h-9a2 2 0 0 1-2-2zM14 2v8h8a9 9 0 0 0-8-8z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',list:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m6 9 1.5 1.5L10 7m2 2h5m-11 7 1.5 1.5L10 14m2 2h5"/>'};
const icon = key => '<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">'+paths[key]+'</svg>';
const colors={code:['#eee5fc','#7852b0','Coding'],book:['#e3eefc','#5179a2','Reading'],gym:['#ffeadf','#af6a49','Fitness'],mic:['#dff2e7','#4b8067','Speaking'],pen:['#fff0d0','#986e32','Writing'],leaf:['#e2f1ec','#49816b','General']};
const escapeHTML = v => String(v).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key = d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
const parse = s=>new Date(s+'T12:00:00');
const plus = (s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return key(d)};
const monday = s=>plus(s,-((parse(s).getDay()+6)%7));
const fmt=(s,opts)=>parse(s).toLocaleDateString('en-US',opts);
const days=(s,n)=>Array.from({length:n},(_,i)=>plus(s,i));
let today=key(new Date());
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),byte=>byte.toString(16).padStart(2,'0')).join('');
const storageKey='daymark-habits-v1';
function initial(){
 const start=monday(today);
 return {first:start,last:plus(start,42),habits:[],entries:{}};
}
let saveWarning=false;
function load(){try{const raw=localStorage.getItem(storageKey);if(raw)return JSON.parse(raw)}catch{saveWarning=true}return initial()}
let state=load(),view='Overview',week=monday(today),month=today.slice(0,7),filter='all',mode='',editing='';
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));saveWarning=false}catch{saveWarning=true}}
if(week>state.last)state.last=week;
save();
function eligible(h,d){return d>=h.start&&(!h.end||d<h.end)}
function visibleWeek(h){return h.start<=plus(week,6)&&(!h.end||h.end>week)}
function entry(h,d){return state.entries[h.id]?.[d]}
function setEntry(h,d,value){state.entries[h.id]??={};if(value)state.entries[h.id][d]=value;else delete state.entries[h.id][d]}
function range(start){
 const end=plus(start,6);
 const endLabel=start.slice(0,7)===end.slice(0,7)?String(parse(end).getDate()):fmt(end,{month:'short',day:'numeric'});
 return fmt(start,{month:'short',day:'numeric'})+' – '+endLabel+', '+parse(end).getFullYear();
}
const dayNames=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const badge=h=>'<span class="badge" style="background:'+colors[h.type][0]+';color:'+colors[h.type][1]+'">'+icon(h.type)+'</span>';
const habitLabel=h=>'<div class="habitname">'+badge(h)+'<span title="'+escapeHTML(h.name)+'">'+escapeHTML(h.name)+'</span></div>';
const btn=(action,label,ic='',cls='btn',extra='')=>'<button type="button" class="'+cls+'" data-action="'+action+'" '+extra+'>'+(ic?icon(ic):'')+label+'</button>';
const stepBtn=(a,ic,label,disabled=false)=>btn(a,'',ic,'iconbtn','aria-label="'+label+'" title="'+label+'" '+(disabled?'disabled':''));
const title=(name,ic,tag='h2')=>'<div class="sectionTitle">'+icon(ic)+'<'+tag+'>'+name+'</'+tag+'></div>';
const fmtTime=n=>n>=60?Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':''):n+'m';
function monthDays(m){const first=m+'-01',d=parse(first);return days(first,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())}
function summary(ds,hs){
 let count=0,minutes=0,possible=0;const activeDays=new Set(),activeWeeks=new Set();
 for(const d of ds)for(const h of hs){if(d>today||!eligible(h,d))continue;possible++;const e=entry(h,d);if(e){count++;minutes+=e.minutes;activeDays.add(d);activeWeeks.add(monday(d))}}
 return {count,minutes,possible,activeDays:activeDays.size,activeWeeks:activeWeeks.size,rate:possible?Math.round(count*100/possible):0};
}
function hero(){
 let copy={Overview:['Habit tracker','Your habits, one week at a time.'],Insights:['Your insights','Explore your check-ins and time spent on each habit.'],'My habits':['My habits','Manage the habits in your weekly tracker.']}[view];
 return '<section class="hero"><div class="heroText"><div class="eyebrow">'+icon('sun')+' Personal workspace</div><h1>'+copy[0]+'</h1><p>'+copy[1]+'</p></div><img src="planner.svg" alt=""></section>';
}
function weekControls(){return '<div class="rangecontrol">'+stepBtn('prev','prev','Previous week',week<=state.first)+'<span>'+range(week)+'</span>'+stepBtn('next','next','Next week',week>=state.last)+'</div>'}
function tracker(){
 const ds=days(week,7),hs=state.habits.filter(visibleWeek),stats=summary(ds,hs);
 const heads=ds.map((d,i)=>'<th scope="col" class="'+(d===today?'today':'')+'"><span class="daypill">'+dayNames[i]+'<small>'+parse(d).getDate()+'</small></span></th>').join('');
 const rows=hs.map(h=>'<tr><td>'+habitLabel(h)+'</td>'+ds.map(d=>{
 const e=entry(h,d),valid=eligible(h,d)&&d<=today;
 const label=escapeHTML(h.name+' · '+d+(valid?(e?' · completed, '+fmtTime(e.minutes):' · incomplete'):(d>today?' · future day':' · outside habit dates')));
 return '<td class="'+(d===today?'today':'')+'"><button class="check '+(e?'on':'')+'" data-action="tick" data-id="'+h.id+'" data-day="'+d+'" aria-pressed="'+!!e+'" aria-label="'+label+'" title="'+label+'" '+(valid?'':'disabled')+'>'+(e?icon('check'):'')+'</button></td>'
 }).join('')+'</tr>').join('');
 return '<section class="card tracker"><div class="cardhead">'+title('Weekly tracker','list')+btn('add','Add habit','plus','btn primary')+'</div><div class="rangebar">'+weekControls()+'<div class="tools">'+(week!==monday(today)?btn('today','This week','','linkbtn'):'')+btn('addweek','Add week','plus','pillbtn')+'</div></div><div class="scroll"><table><thead><tr><th scope="col">Habit</th>'+heads+'</tr></thead><tbody>'+rows+'</tbody></table></div>'+(!rows?'<div class="empty">No habits scheduled for this week.</div>':'')+'<div class="cardfoot"><span class="legend">'+icon('check')+stats.count+' of '+stats.possible+' eligible check-ins</span>'+btn('time','Log time','clock','linkbtn',hs.some(h=>ds.some(d=>d<=today&&eligible(h,d)))?'':'disabled')+'</div></section>';
}
function chart(values,labels,active,unit){const peak=Math.max(1,...values);return '<div class="chart" role="img" aria-label="'+escapeHTML(labels.map((x,i)=>x+': '+values[i]+' '+unit).join(', '))+'"><div class="plot">'+values.map((v,i)=>'<div class="barcol" title="'+labels[i]+': '+v+' '+unit+'"><div class="bar '+(i===active?'current':'')+'" style="height:'+v/peak*100+'%"></div></div>').join('')+'</div><div class="ticks">'+labels.map(x=>'<span>'+x+'</span>').join('')+'</div></div>'}
function weeklyCard(hs){let ds=days(week,7),s=summary(ds,hs);return '<div class="card chartcard"><div class="charthead">'+title('Weekly activity','chart','h3')+'<span class="meta">'+fmtTime(s.minutes)+' logged</span></div><div class="metric"><strong>'+s.count+'</strong><span>completed this week</span></div>'+chart(ds.map(d=>summary([d],hs).count),dayNames,ds.indexOf(today),'check-ins')+'</div>'}
function monthCard(m,hs){let s=summary(monthDays(m),hs);return '<div class="card chartcard"><div class="charthead">'+title('Monthly overview','donut','h3')+'<span class="meta">'+fmt(m+'-01',{month:'short',year:'numeric'})+'</span></div><div class="monthly"><div class="ring" style="background:conic-gradient(#9673c9 '+s.rate+'%,#eeebf3 0)"><span>'+s.rate+'%</span></div><div class="stats"><div>Active days<b>'+s.activeDays+'</b></div><div>Active weeks<b>'+s.activeWeeks+'</b></div><div>Time logged<b>'+fmtTime(s.minutes)+'</b></div></div></div><div class="meta rule">'+s.count+' of '+s.possible+' eligible check-ins this month</div></div>'}
function options(hs,selected){return hs.map(h=>'<option value="'+h.id+'" '+(h.id===selected?'selected':'')+'>'+escapeHTML(h.name)+'</option>').join('')}
function insights(){
 const ds=monthDays(month),hs=state.habits.filter(h=>filter==='all'||h.id===filter),sum=summary(ds,hs);
 const weeks=[...new Set(ds.map(monday))],labels=weeks.map(w=>fmt(w<ds[0]?ds[0]:w,{month:'short',day:'numeric'}));
 return '<div class="filters"><label>Month<input id="monthFilter" type="month" value="'+month+'"></label><label>Habit<select id="habitFilter"><option value="all">All habits</option>'+options(state.habits,filter)+'</select></label></div><section class="analytics"><div class="card chartcard"><div class="charthead">'+title('Check-ins by week','chart','h3')+'</div><div class="metric"><strong>'+sum.count+'</strong><span>completed this month</span></div>'+chart(weeks.map(w=>summary(ds.filter(d=>monday(d)===w),hs).count),labels,weeks.indexOf(monday(today)),'check-ins')+'</div>'+monthCard(month,hs)+'</section><section class="card tracker"><div class="cardhead">'+title('Habit breakdown','layers')+'</div><div class="scroll"><table class="insightdetail"><thead><tr><th>Habit</th><th>Days done</th><th>Active weeks</th><th>Time logged</th></tr></thead><tbody>'+hs.map(h=>{const s=summary(ds,[h]);return '<tr><td>'+habitLabel(h)+'</td><td>'+s.activeDays+'</td><td>'+s.activeWeeks+'</td><td>'+fmtTime(s.minutes)+'</td></tr>'}).join('')+'</tbody></table></div></section>';
}
function manager(){const active=state.habits.filter(h=>!h.end);return '<section class="card secondarycard"><div class="charthead">'+title('Recurring habits','layers')+btn('add','Add habit','plus','btn primary')+'</div>'+active.map(h=>'<div class="managerow">'+habitLabel(h)+'<div class="tools">'+btn('edit','Edit','','btn','data-id="'+h.id+'"')+btn('archive','Archive','','linkbtn','data-id="'+h.id+'"')+'</div></div>').join('')+(!active.length?'<p class="empty">Add a habit to start your weekly tracker.</p>':'')+'</section><section class="card secondarycard"><div class="charthead">'+title('Your data','layers')+'</div><p class="sub">Daymark saves your progress in this browser. Export a backup to keep a copy or move your tracker to another device.</p><div class="filters">'+btn('export','Export backup')+btn('import','Import backup')+'<input id="backupFile" type="file" accept=".json,application/json" hidden></div></section>'}
function render(){
 $('crumbIcon').innerHTML=icon('grid');$('crumb').textContent=view;$('date').innerHTML=icon('calendar')+fmt(today,{weekday:'short',month:'long',day:'numeric',year:'numeric'});
 $('nav').innerHTML=[['Overview','grid'],['Insights','chart'],['My habits','layers']].map(([n,ic])=>btn('view',n,ic,n===view?'sel':'','data-view="'+n+'" '+(n===view?'aria-current="page"':''))).join('');
 $('main').innerHTML=(saveWarning?'<div class="notice">Storage is unavailable. Your changes may be lost when you close this page.</div>':'')+hero()+(view==='Overview'?tracker()+'<section class="analytics">'+weeklyCard(state.habits)+monthCard((week===monday(today)?today:week).slice(0,7),state.habits)+'</section>':view==='Insights'?insights():manager());
}
let toastTimer;
function toast(msg){$('toast').textContent=msg;$('toast').className='show';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').className='',2400)}
function exportBackup(){
 const file=new Blob([JSON.stringify({format:'daymark',version:1,data:state},null,2)],{type:'application/json'});
 const url=URL.createObjectURL(file);
 const link=document.createElement('a');
 link.href=url;
 link.download='daymark-backup-'+today+'.json';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function readBackup(raw){
 const validDate=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&key(parse(d))===d;
 const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
 const {format,version,data}=JSON.parse(raw);
 if(format!=='daymark'||version!==1||!record(data)||!validDate(data.first)||!validDate(data.last)||
    monday(data.first)!==data.first||monday(data.last)!==data.last||data.last<data.first||
    !Array.isArray(data.habits)||!record(data.entries))throw new Error();
 const ids=new Set();
 for(const h of data.habits){
  if(!record(h)||typeof h.id!=='string'||!/^[a-f0-9-]{32,36}$/.test(h.id)||ids.has(h.id)||
     typeof h.name!=='string'||!h.name.trim()||h.name.length>65||!Object.hasOwn(colors,h.type)||
     !validDate(h.start)||(h.end!==undefined&&(!validDate(h.end)||h.end<=h.start)))throw new Error();
  ids.add(h.id);
 }
 const habitsById=new Map(data.habits.map(h=>[h.id,h]));
 for(const [id,entries] of Object.entries(data.entries)){
  const habit=habitsById.get(id);
  if(!habit||!record(entries))throw new Error();
  for(const [date,e] of Object.entries(entries)){
   if(!validDate(date)||!eligible(habit,date)||!record(e)||!Number.isInteger(e.minutes)||e.minutes<0||e.minutes>1440)throw new Error();
  }
 }
 return data;
}
async function importBackup(file){
 let imported;
 try{imported=readBackup(await file.text())}catch{toast('Invalid Daymark backup. Your data was kept.');return}
 if((state.habits.length||state.last>plus(state.first,42))&&!confirm('Replace your current habits and check-ins with this backup?'))return;
 week=monday(today);
 imported.first=imported.first<week?imported.first:week;
 imported.last=imported.last>week?imported.last:week;
 state=imported;
 filter='all';
 view='Overview';
 save();
 render();
 toast(saveWarning?'Backup loaded for this session':'Backup imported');
}
function openForm(action,id){
 mode=action;editing=id||'';const h=state.habits.find(h=>h.id===id);
 let fields='';
 if(action==='time'){
 const ds=days(week,7).filter(d=>d<=today&&state.habits.some(h=>eligible(h,d)));if(!ds.length)return;
 fields='<label>Day<select id="logDay">'+ds.map((d,i)=>'<option '+(i===ds.length-1?'selected':'')+' value="'+d+'">'+fmt(d,{weekday:'long',month:'short',day:'numeric'})+'</option>').join('')+'</select></label><label>Habit<select id="logHabit"></select></label><label>Total minutes for this day<input id="minutes" type="number" required min="0" max="1440" step="1"></label><p class="sub">Saving time also checks off this habit for the selected day.</p>';
 }else if(action==='archive'){fields='<p>Archive <strong>'+escapeHTML(h.name)+'</strong>? Your past check-ins stay in your insights. This habit stops repeating tomorrow.</p>'}
 else{fields='<label>Habit name<input id="habitName" maxlength="65" required placeholder="e.g. Practice Java" value="'+escapeHTML(h?.name||'')+'"></label><label>Habit icon<select id="type">'+Object.entries(colors).map(([k,v])=>'<option value="'+k+'" '+(k===(h?.type||'leaf')?'selected':'')+'>'+v[2]+'</option>').join('')+'</select></label>'+(action==='add'?'<p class="sub">Starts today and repeats every day.</p>':'')}
 $('dialogTitle').textContent=({add:'Add a habit',edit:'Edit habit',archive:'Archive habit',time:'Log time'})[action];$('fields').innerHTML=fields+'<p class="error" id="formError" role="alert"></p>';
 $('form').querySelector('[type=submit]').textContent=action==='archive'?'Archive':action==='add'?'Add habit':'Save';
 if(action==='time')loadLogHabits();$('dialog').showModal();
}
function loadLogHabits(){const d=$('logDay').value,current=$('logHabit').value;$('logHabit').innerHTML=options(state.habits.filter(h=>eligible(h,d)),current);loadMinutes()}
function loadMinutes(){const h=state.habits.find(h=>h.id===$('logHabit').value);$('minutes').value=entry(h,$('logDay').value)?.minutes||''}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
 const a=b.dataset.action,h=state.habits.find(x=>x.id===b.dataset.id);
 switch(a){
 case 'view':view=b.dataset.view;break;
 case 'prev':week=plus(week,-7);break;
 case 'next':week=plus(week,7);break;
 case 'today':week=monday(today);break;
 case 'addweek':state.last=plus(state.last,7);week=state.last;save();toast('Added the week of '+fmt(week,{month:'short',day:'numeric'}));break;
 case 'export':exportBackup();return;
 case 'import':$('backupFile').click();return;
 case 'tick':{const d=b.dataset.day;if(d>today||!eligible(h,d))return;const old=entry(h,d);if(old?.minutes&&!confirm('Remove this check-in and its '+fmtTime(old.minutes)+' of logged time?'))return;setEntry(h,d,old?null:{minutes:0});save();render();document.querySelector('[data-id="'+h.id+'"][data-day="'+d+'"]')?.focus({preventScroll:true});return}
 case 'close':$('dialog').close();return;
 default:openForm(a,b.dataset.id);return;
 }
 render();
});
document.addEventListener('change',e=>{
 if(e.target.id==='backupFile'&&e.target.files.length){importBackup(e.target.files[0]);e.target.value='';return}
 if(e.target.id==='logDay')loadLogHabits();
 if(e.target.id==='logHabit')loadMinutes();
 if(e.target.id==='monthFilter'&&e.target.value){month=e.target.value;render()}
 if(e.target.id==='habitFilter'){filter=e.target.value;render()}
});
$('form').addEventListener('submit',e=>{
 e.preventDefault();const h=state.habits.find(x=>x.id===editing);
 if(mode==='time'){const habit=state.habits.find(h=>h.id===$('logHabit').value);setEntry(habit,$('logDay').value,{minutes:Number($('minutes').value)})}
 else if(mode==='archive'){h.end=plus(today,1)}
 else{const name=$('habitName').value.trim(),type=$('type').value;
 if(!name||state.habits.some(x=>x.id!==editing&&!x.end&&x.name.toLowerCase()===name.toLowerCase())){$('formError').textContent=name?'You already have a habit with this name.':'Enter a habit name.';return}
 if(h){Object.assign(h,{name,type})}else{state.habits.push({id:newId(),name,type,start:today});if(view==='Overview')week=monday(today)}}
 save();$('dialog').close();render();toast(({add:'Habit added',edit:'Habit updated',archive:'Habit archived',time:'Time saved'})[mode]);
});
window.addEventListener('storage',e=>{if(e.key===storageKey){state=load();render()}});
function refreshDay(){const next=key(new Date());if(next===today)return;const prior=today;today=next;if(week===monday(prior))week=monday(next);if(week>state.last)state.last=week;if(month===prior.slice(0,7))month=next.slice(0,7);save();render()}
window.addEventListener('focus',refreshDay);setInterval(refreshDay,60000);
render();
