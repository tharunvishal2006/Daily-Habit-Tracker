let state=initial(),snapshot=null,storageError='';
function reload(){
 try{
   const raw=localStorage.getItem(storageKey);
   const next=raw===null?initial():readState(JSON.parse(raw));
   state=next;snapshot=raw;storageError='';
 }catch{storageError='Daymark could not read local storage. Reopen the app or import a valid backup before editing.'}
}
reload();
let view='Habit ledger',span='Week',cursor=today,area='',sort=sortModes[0],savedView='',habitFilter='',archiveTab=false;
let dialogMode='',editingId='',logDate='',logId='',timer;
const e=escapeHTML;
const navItems=[['Habit ledger','list'],['Monthly review','donut'],['Habit library','layers']];
const chip=(h)=>'<span class="hlabel"><span class="hicon" style="--ink:'+ink(h)+'">'+icon(h.type)+'</span><span><b>'+e(h.name)+'</b><small>'+e(defaultArea(h))+'</small></span></span>';
const opt=(value,label,chosen)=>'<option value="'+e(value)+'"'+(value===chosen?' selected':'')+'>'+e(label)+'</option>';
const action=(name,label,cls='btn',extra='')=>btn(name,label,'',cls,extra);
const attrs=(h,d)=>'data-id="'+h.id+'" data-day="'+d+'"';
const areas=()=>[...new Set(state.habits.map(defaultArea))].sort((a,b)=>a.localeCompare(b));
const period=()=>span==='Week'?days(monday(cursor),7):monthDays(monthOf(cursor));
const pct=(n,total)=>total?Number((n*100/total).toFixed(1))+'%':'—';
function listed(ds){
 const hs=state.habits.filter(h=>within(h,ds)&&(!area||area===defaultArea(h)));
 if(sort==='Name A–Z')hs.sort(byName);
 if(sort==='By area')hs.sort((a,b)=>defaultArea(a).localeCompare(defaultArea(b))||byName(a,b));
 return hs;
}
function notice(text){
 $('toast').textContent=text;$('toast').classList.add('show');
 clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('show'),3300);
}
function commit(fn,replace=false){
 try{
   const raw=localStorage.getItem(storageKey);
   if(raw!==snapshot&&!replace){reload();render();notice('Workspace changed. Review the latest data and try again.');return false}
   if(storageError&&!replace){notice(storageError);return false}
   const copy=structuredClone(state);
   const next=fn(copy)||copy;
   const encoded=JSON.stringify(readState(next));
   localStorage.setItem(storageKey,encoded);snapshot=encoded;state=next;storageError='';return true;
 }catch{notice('Could not save. Check storage space or export a backup.');return false}
}
function headline(title,sub,right=''){
 return '<section class="heading"><div><h1>'+title+'</h1><p>'+sub+'</p></div>'+right+'</section>';
}
function pulse(){
 const ds=days(plus(today,-27),28),s=summarize(ds,state.habits),peak=Math.max(1,...Object.values(s.daily));
 return '<div class="pulse"><div><span class="smallcap">Last 28 days</span><b>'+s.active+' <small>active days</small></b></div><div class="pulsebars" role="img" aria-label="'+s.active+' active days over the last 28 days">'+ds.map(d=>'<i title="'+d+' · '+s.daily[d]+' check-ins" style="--bar:'+Math.max(6,100*s.daily[d]/peak)+'%;--tone:'+(s.daily[d]?'#cdddac':'#668579')+'"></i>').join('')+'</div></div>';
}
function switcher(){
 return '<div class="segment" aria-label="Ledger layout">'+['Week','Month'].map(v=>action('span',v,v===span?'selected':'','data-span="'+v+'" aria-pressed="'+(v===span)+'"')).join('')+'</div>';
}
function controls(ds,monthly){
 const title=monthly?monthName(monthOf(cursor)):range(ds[0]).replace(' - ',' – ');
 return '<div class="period"><div class="range">'+stepBtn('prev','prev',monthly?'Previous month':'Previous week')+'<button type="button" class="periodpick" data-action="jump" title="Jump to a date">'+title+' '+icon('calendar')+'</button>'+stepBtn('next','next',monthly?'Next month':'Next week')+'</div>'+action('today','Today','quiet')+'</div>';
}
function toggleCell(h,d){
 const on=!!entry(h,d),valid=eligible(h,d)&&d<=today;
 const label=h.name+', '+d+', '+(valid?(on?'checked':'unchecked'):(d>today?'future day':'outside habit dates'));
 return '<td class="'+(d===today?'current':'')+'"><button type="button" class="cell '+(on?'on':'')+'" '+attrs(h,d)+' data-action="tick" aria-pressed="'+on+'" aria-label="'+e(label)+'" title="'+e(label)+'" '+(valid?'':'disabled')+'>'+(on?icon('check'):valid?'':'·')+'</button></td>';
}
function ledger(){
 const ds=period(),hs=listed(ds),s=summarize(ds,hs),weekly=span==='Week';
 const viewOptions=(state.views||[]).map((v,i)=>opt(String(i),v.name,savedView)).join('');
 const filterRow='<div class="filterline"><div class="filters"><label>Area <select id="area">'+opt('','All areas',area)+areas().map(a=>opt(a,a,area)).join('')+'</select></label><label>Sort <select id="sort">'+sortModes.map(x=>opt(x,x,sort)).join('')+'</select></label><label>View <select id="saved">'+opt('','Custom',savedView)+viewOptions+'</select></label>'+action('saveView','Save view','quiet')+(savedView!==''?action('removeView','Remove view','quiet'):'')+'</div></div>';
 const rows=s.rows.map(({h,count})=>'<tr><th scope="row">'+action('edit',chip(h),'namebtn','data-id="'+h.id+'"')+'</th>'+ds.map(d=>toggleCell(h,d)).join('')+'<td class="target">'+(weekly?'<b>'+count+'</b> / '+goal(h):count)+'</td></tr>').join('');
 const head=ds.map(d=>'<th class="'+(d===today?'current':'')+'" scope="col"><small>'+fmt(d,{weekday:weekly?'short':'narrow'})+'</small><b>'+Number(d.slice(-2))+'</b></th>').join('');
 const sheet='<div class="sheetScroll"><table class="sheet '+(weekly?'':'wide')+'"><thead><tr><th scope="col">Habit</th>'+head+'<th scope="col">'+(weekly?'Goal':'Total')+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
 const zero=hs.length?'':state.habits.length?'<div class="empty">No habits match this period and area. '+action('reset','Reset filters','textbtn')+'</div>':'<div class="empty"><h3>Your ledger is empty</h3><p>Add a habit you want to track.</p><div class="starters">'+btn('add','Add my first habit','plus','btn')+'</div></div>';
 return headline('Habit ledger','Check off your habits and record the time you spend.',pulse())+
 '<section class="panel"><div class="panelhead"><div class="sectiontitle">'+icon('grid')+'<h2>Check-in sheet</h2></div><div class="tools">'+switcher()+btn('add','New habit','plus','btn primary')+'</div></div>'+
 '<div class="toolrow">'+controls(ds,!weekly)+btn('log','Log a session','clock','btn',''+(hs.some(h=>ds.some(d=>d<=today&&eligible(h,d)))?'':'disabled'))+'</div>'+filterRow+sheet+zero+
 '<div class="sheetfoot"><span>'+s.total+' check-ins <i>·</i> '+s.active+' active days <i>·</i> '+fmtTime(s.minutes)+' logged</span>'+action('csv','Export CSV ↓','quiet')+'</div></section>'+
 '<div class="lower">'+mixCard(monthOf(cursor),summarize(monthDays(monthOf(cursor)),listed(monthDays(monthOf(cursor)))))+weekCard(ds,s)+'</div>';
}
function mixCard(m,s){
 const sorted=[...s.rows].sort((a,b)=>b.count-a.count);
 let from=0;
 const stops=sorted.filter(r=>r.count).map((r)=>{const to=from+r.count*100/s.total;const seg=ink(r.h)+' '+from+'% '+to+'%';from=to;return seg});
 const legend=sorted.map(r=>'<li><span class="dot" style="--ink:'+ink(r.h)+'"></span><span>'+e(r.h.name)+'</span><b>'+pct(r.count,s.total)+'</b></li>').join('');
 return '<section class="panel chartcard"><div class="smallcap">'+monthName(m)+'</div><h2>Habit mix</h2><div class="mix"><div class="donut" style="--ring:'+(stops.length?'conic-gradient('+stops.join(',')+')':'#e3e6db')+'" aria-label="'+s.total+' check-ins"><span><b>'+s.total+'</b><small>check-ins</small></span></div><ul class="legend">'+(legend||'<li>Tick a habit to see its share.</li>')+'</ul></div><div class="footnote">Each slice is a habit’s share of all check-ins shown.</div></section>';
}
function activityBars(bars,compact=false){
 const peak=Math.max(1,...bars.map(b=>b.count));
 return '<div class="bars '+(compact?'many':'')+'">'+bars.map(b=>'<div class="barcol" title="'+e(b.title)+' · '+b.count+' check-ins"><b>'+b.count+'</b><div class="barspace"><i style="height:'+b.count*100/peak+'%"></i></div><small>'+e(b.label)+'</small></div>').join('')+'</div>';
}
function weekCard(ds,s){
 const bars=ds.map((d,i)=>({count:s.daily[d],title:d,label:ds.length===7?dayNames[i]:(i%5===0?i+1:'')}));
 return '<section class="panel chartcard"><div class="smallcap">'+shortDate(ds[0])+' – '+shortDate(ds.at(-1))+'</div><h2>Daily activity</h2>'+activityBars(bars,ds.length>7)+'<div class="footnote">Each bar counts the habits checked on that date.</div></section>';
}
function weeklyTotals(ds,s){
 const groups=new Map();
 for(const d of ds){
   const w=monday(d);
   if(!groups.has(w))groups.set(w,{count:0,label:shortDate(d),title:'Week of '+shortDate(w)});
   groups.get(w).count+=s.daily[d];
 }
 return '<section class="panel chartcard weeklyTotals"><h2>Check-ins by week</h2>'+activityBars([...groups.values()])+'<div class="footnote">Weeks start on Monday. Only dates inside the selected month contribute.</div></section>';
}
function calendar(ds,s){
 const start=(parse(ds[0]).getDay()+6)%7;
 const peak=Math.max(1,...Object.values(s.daily));
 return '<section class="panel chartcard"><div class="smallcap">'+s.active+' active days</div><h2>Activity calendar</h2><div class="calendar">'+dayNames.map(d=>'<b>'+d[0]+'</b>').join('')+'<i></i>'.repeat(start)+ds.map(d=>{const n=s.daily[d],level=n?Math.ceil(n/peak*3):0;return action('day',String(Number(d.slice(-2))),'day level'+level+(d===today?' now':''),'data-day="'+d+'" aria-label="'+d+', '+n+' check-ins" title="'+n+' check-ins" '+(d>today?'disabled':''))}).join('')+'</div><div class="footnote">Darker dates have more check-ins. Select a date to inspect it.</div></section>';
}
function review(){
 const ds=monthDays(monthOf(cursor)),inMonth=state.habits.filter(h=>within(h,ds));
 const hs=inMonth.filter(h=>!habitFilter||h.id===habitFilter),s=summarize(ds,hs);
 const selector='<label>Habit <select id="reviewHabit">'+opt('','All habits',habitFilter)+state.habits.map(h=>opt(h.id,h.name,habitFilter)).join('')+'</select></label>';
 const breakdown=s.rows.map(r=>'<tr><th scope="row">'+chip(r.h)+'</th><td>'+r.count+'</td><td>'+pct(r.count,s.total)+'</td><td>'+pct(r.count,s.active)+'</td><td>'+pct(r.count,ds.filter(d=>d<=today&&eligible(r.h,d)).length)+'</td><td>'+fmtTime(r.time)+'</td></tr>').join('');
 return headline('Monthly review','See which habits filled your month and which days you showed up.')+
 '<div class="reviewtools">'+controls(ds,true)+'<div class="tools">'+selector+action('csv','Export CSV ↓')+'</div></div>'+
 '<div class="stats">'+[[s.total,'Check-ins'],[s.active,'Unique active days'],[s.weeks,'Active weeks'],[fmtTime(s.minutes),'Logged time']].map(([v,t])=>'<div><small>'+t+'</small><b>'+v+'</b></div>').join('')+'</div>'+
 '<div class="lower">'+mixCard(monthOf(cursor),s)+calendar(ds,s)+'</div><section class="panel"><div class="panelhead"><h2>Habit breakdown</h2></div><div class="sheetScroll"><table class="report"><thead><tr><th>Habit</th><th>Days done</th><th>Share of check-ins</th><th>% of active days</th><th>% of eligible days</th><th>Logged time</th></tr></thead><tbody>'+breakdown+'</tbody></table></div>'+(!breakdown?'<div class="empty">No habits in this selection.</div>':'')+'<div class="footnote">A date counts once as active, even when several habits are checked. Active-day percentages can add up to more than 100%. Eligible days run from the habit’s start to its last eligible date in this month, through today.</div></section>'+weeklyTotals(ds,s);
}
function library(){
 const hs=state.habits.filter(h=>Boolean(h.end)===archiveTab);
 return headline('Habit library','Set your weekly targets, organise habits into areas, and manage backups.',btn('add','New habit','plus','btn primary'))+
 '<section class="panel"><div class="panelhead"><h2>Habits</h2><div class="segment">'+['Active','Archived'].map((x,i)=>action('tab',x,Number(archiveTab)===i?'selected':'','data-arch="'+i+'"')).join('')+'</div></div>'+hs.map(h=>'<div class="habitrow">'+chip(h)+'<span>'+goal(h)+' days / week</span><div class="tools">'+(h.end?'Archived · '+shortDate(plus(h.end,-1)):action('edit','Edit','btn','data-id="'+h.id+'"')+action('archive','Archive','quiet','data-id="'+h.id+'"'))+'</div></div>').join('')+(!hs.length?'<div class="empty">No '+(archiveTab?'archived':'active')+' habits.</div>':'')+'</section>'+
 '<section class="panel backup"><h2>Workspace backup</h2><p>A JSON backup includes all habits, time logs, notes and saved views. Import it to move your workspace to another browser or computer.</p><div class="tools">'+action('export','Export backup')+action('import','Import backup')+'</div></section>';
}
function render(){
 $('crumb').textContent=view;$('date').textContent=fmt(today,{weekday:'long',month:'short',day:'numeric',year:'numeric'});
 $('nav').innerHTML=navItems.map(([name,ic])=>btn('view',name,ic,name===view?'active':'','data-view="'+name+'" '+(name===view?'aria-current="page"':''))).join('');
 $('main').innerHTML=(storageError?'<p role="alert">'+e(storageError)+'</p>':'')+(view==='Habit ledger'?ledger():view==='Monthly review'?review():library());
}

