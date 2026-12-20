function show(title,fields,button,mode){
 dialogMode=mode;$('dialogTitle').textContent=title;$('fields').innerHTML=fields;$('error').textContent='';
 $('submit').textContent=button;$('submit').hidden=!button;
 $('form').querySelector('footer [data-action=close]').textContent=button?'Cancel':'Close';
 if(!$('dialog').open)$('dialog').showModal();
}
function habitForm(h){
 editingId=h?.id||'';
 const type=h?.type||'leaf';
 const areaOptions=areas().map(a=>'<option value="'+e(a)+'"></option>').join('');
 const color=h?ink(h):palette[state.habits.length%palette.length];
 const colorNames=['Pine','Sienna','Olive','Iris','Harbour','Berry','Slate','Umber'];
 const swatches=palette.map((c,i)=>'<label class="swatch" style="--ink:'+c+'" title="'+colorNames[i]+'"><input type="radio" name="color" value="'+c+'" aria-label="'+colorNames[i]+'" '+(c===color?'checked':'')+'><span></span></label>').join('');
 show(h?'Edit habit':'New habit','<label>Habit name<input autofocus id="name" required maxlength="65" placeholder="Habit name" value="'+e(h?.name||'')+'"></label><div class="formgrid"><label>Area<input id="group" maxlength="36" list="areas" placeholder="Optional area" value="'+e(h?defaultArea(h):'')+'"><datalist id="areas">'+areaOptions+'</datalist></label><label>Icon<select id="type">'+Object.entries(colors).map(([k,v])=>opt(k,v[2],type)).join('')+'</select></label></div><div class="formgrid"><label>Weekly target<select id="goal">'+Array.from({length:7},(_,i)=>opt(String(i+1),(i+1)+(i?' days':' day'),String(h?goal(h):5))).join('')+'</select></label><label>Start date<input id="start" type="date" required max="'+today+'" value="'+(h?h.start:today)+'" '+(h?'disabled':'')+'></label></div><fieldset><legend>Colour</legend><div class="swatches">'+swatches+'</div></fieldset>',h?'Save changes':'Create habit','habit');
}
function logForm(ds,hs,date,id){
 const valid=ds.filter(d=>d<=today&&hs.some(h=>eligible(h,d)));
 if(!valid.length){notice('No habits are eligible on this date.');return}
 logDate=valid.includes(date)?date:valid.at(-1);
 logId=id||'';
 show('Log a session','<label>Date<select id="logDay">'+valid.map(d=>opt(d,fmt(d,{weekday:'short',month:'long',day:'numeric'}),logDate)).join('')+'</select></label><label>Habit<select id="logHabit"></select></label><label>Total minutes for the selected date<input id="minutes" type="number" min="0" max="1440" step="1" required></label><label>Session note <small>Optional</small><textarea id="note" maxlength="600" rows="3" placeholder="What did you work on?"></textarea></label><p class="hint">Saving checks off this habit on the selected date.</p>','Save session','log');
 const syncHabits=()=>{
   logDate=$('logDay').value;const opts=hs.filter(h=>eligible(h,logDate));
   if(!opts.some(h=>h.id===logId))logId=opts[0].id;
   $('logHabit').innerHTML=opts.map(h=>opt(h.id,h.name,logId)).join('');syncEntry();
 };
 const syncEntry=()=>{logId=$('logHabit').value;const old=state.entries[logId]?.[logDate];$('minutes').value=old?.minutes||0;$('note').value=old?.note||''};
 $('logDay').onchange=syncHabits;$('logHabit').onchange=syncEntry;syncHabits();
}
function dayForm(date){
 const hs=state.habits.filter(h=>eligible(h,date)&&(!habitFilter||habitFilter===h.id));
 const items=hs.map(h=>{const log=entry(h,date);return '<div class="dayrow"><div>'+chip(h)+'<p>'+e(log?(fmtTime(log.minutes)+(log.note?' · '+log.note:'')):'Unchecked')+'</p></div>'+action('dayLog',log?'Edit':'Log','btn',attrs(h,date))+'</div>'}).join('');
 show(fmt(date,{weekday:'short',month:'long',day:'numeric'}),items||'<p>No eligible habits on this date.</p>','','day');
}
function download(name,type,body){
 const url=URL.createObjectURL(new Blob([body],{type}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function setLog(copy,id,d,val){
 copy.entries[id]??={};
 if(val)copy.entries[id][d]=val;else delete copy.entries[id][d];
}
function changePeriod(dir){
 if(view==='Habit ledger'&&span==='Week')cursor=plus(cursor,dir*7);
 else {const d=parse(monthOf(cursor)+'-01');d.setMonth(d.getMonth()+dir);cursor=key(d)}
}
function focusCell(id,d){document.querySelector('.cell[data-id="'+id+'"][data-day="'+d+'"]')?.focus({preventScroll:true})}
document.addEventListener('click',ev=>{
 const b=ev.target.closest('[data-action]');if(!b||b.disabled)return;
 const {action:a,id,day}=b.dataset,h=state.habits.find(h=>h.id===id);
 switch(a){
 case 'view':view=b.dataset.view;break;
 case 'span':span=b.dataset.span;savedView='';break;
 case 'prev':case 'next':changePeriod(a==='next'?1:-1);break;
 case 'today':cursor=today;break;
 case 'jump':show('Jump to a date','<label>Date<input id="jumpDate" type="date" min="0100-01-01" max="9998-12-31" value="'+cursor+'" required autofocus></label>','Open period','jump');return;
 case 'edit':case 'add':habitForm(h);return;
 case 'tab':archiveTab=b.dataset.arch==='1';break;
 case 'tick':{
   if(!h||!eligible(h,day)||day>today)return;const old=entry(h,day);
   if(old&&(old.minutes||old.note)&&!confirm('Remove this check-in, its time and its session note?'))return;
   if(commit(copy=>{setLog(copy,id,day,old?null:{minutes:0})})){render();focusCell(id,day)}return;
 }
 case 'log':logForm(period(),listed(period()),today);return;
 case 'day':dayForm(day);return;
 case 'dayLog':logForm([day],[h],day,id);return;
 case 'archive':editingId=id;show('Archive habit','<p>Archive <strong>'+e(h.name)+'</strong>? Its last eligible day will be today. Past check-ins and notes stay in your reviews.</p>','Archive habit','archive');return;
 case 'saveView':show('Save ledger view','<label>View name<input id="viewName" required maxlength="40" placeholder="e.g. Monthly study sheet" autofocus></label><p class="hint">'+e(span+' sheet · '+(area||'All areas')+' · '+sort)+'</p>','Save view','view');return;
 case 'removeView':if(!confirm('Remove this saved view?'))return;if(!commit(c=>{c.views.splice(Number(savedView),1)}))return;savedView='';break;
 case 'reset':area='';sort=sortModes[0];savedView='';cursor=today;break;
 case 'csv':{const ds=view==='Monthly review'?monthDays(monthOf(cursor)):period();const hs=view==='Monthly review'?state.habits.filter(h=>!habitFilter||h.id===habitFilter):listed(ds);download('daymark-'+ds[0]+'-to-'+ds.at(-1)+'.csv','text/csv;charset=utf-8',csvFor(ds,hs));return}
 case 'export':if(storageError){notice(storageError);return}download('daymark-backup-'+today+'.json','application/json',JSON.stringify({format:'daymark',version:2,data:state},null,2));return;
 case 'import':$('backupFile').click();return;
 case 'close':$('dialog').close();return;
 default:return;
 }
 render();
});
document.addEventListener('keydown',ev=>{
 const cell=ev.target.closest('.cell');
 if(!cell||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key))return;
 ev.preventDefault();const row=cell.closest('tr'),table=row.closest('table'),r=row.rowIndex,c=cell.closest('td').cellIndex;
 let rr=r,cc=c;
 while(true){
   if(ev.key==='ArrowLeft')cc--;if(ev.key==='ArrowRight')cc++;if(ev.key==='ArrowUp')rr--;if(ev.key==='ArrowDown')rr++;
   const next=table.rows[rr]?.cells[cc]?.querySelector('.cell');if(!next)return;if(!next.disabled){next.focus();return}
 }
});
document.addEventListener('change',async ev=>{
 const {id,value}=ev.target;
 if(id==='backupFile'){
   const f=ev.target.files[0];ev.target.value='';if(!f)return;
   let data;try{data=readBackup(await f.text())}catch{notice('Invalid Daymark backup. Current data was kept.');return}
   if(!confirm('Replace this workspace with '+data.habits.length+' habits from the backup?'))return;
   if(commit(()=>data,true)){area='';sort=sortModes[0];habitFilter='';savedView='';cursor=today;view='Habit ledger';render();notice('Backup restored')}return;
 }
 if(id==='area'){area=value;savedView=''}
 else if(id==='sort'){sort=value;savedView=''}
 else if(id==='reviewHabit')habitFilter=value;
 else if(id==='saved'){
   savedView=value;const v=state.views?.[Number(value)];
   if(value!==''&&v){area=v.area;sort=v.sort;span=v.span}
 }else return;
 render();
});
$('form').addEventListener('submit',ev=>{
 ev.preventDefault();
 if(dialogMode==='jump'){cursor=$('jumpDate').value;$('dialog').close();render();return}
 let ok=false,msg='';
 if(dialogMode==='habit'){
   const id=editingId||newId(),name=$('name').value.trim(),type=$('type').value,areaName=$('group').value.trim()||colors[type][2];
   if(!name||state.habits.some(h=>!h.end&&h.id!==id&&h.name.toLowerCase()===name.toLowerCase())){$('error').textContent=name?'An active habit already uses this name.':'Enter a habit name.';return}
   const props={name,type,area:areaName,goal:Number($('goal').value),color:$('form').elements.color.value};
   ok=commit(copy=>{if(editingId)Object.assign(copy.habits.find(h=>h.id===id),props);else{const start=$('start').value;copy.habits.push({id,start,...props});if(monday(start)<copy.first)copy.first=monday(start)}});
   if(ok&&!editingId){cursor=today;if(area&&area!==areaName){area='';savedView=''}archiveTab=false}
   msg=editingId?'Habit updated':'Habit created';
 }else if(dialogMode==='log'){
   const minutes=Number($('minutes').value),note=$('note').value.trim();
   ok=commit(c=>{setLog(c,logId,logDate,{minutes,note})});msg='Session saved';
 }else if(dialogMode==='archive'){
   ok=commit(copy=>{copy.habits.find(h=>h.id===editingId).end=plus(today,1)});msg='Habit archived';
 }else if(dialogMode==='view'){
   const name=$('viewName').value.trim();
   if(!name||(state.views||[]).some(v=>v.name.toLowerCase()===name.toLowerCase())){$('error').textContent='Choose a unique view name.';return}
   ok=commit(c=>{c.views??=[];c.views.push({name,area,sort,span})});if(ok)savedView=String(state.views.length-1);msg='View saved';
 }
 if(ok){$('dialog').close();render();notice(msg)}
});
window.addEventListener('storage',ev=>{if(ev.key===storageKey||ev.key===null){if($('dialog').open)$('dialog').close();reload();savedView='';render();notice('Workspace updated in another window')}});
function refreshDay(){
 const next=key(new Date());if(next!==today){if(cursor===today)cursor=next;today=next;render()}
}
window.addEventListener('focus',refreshDay);setInterval(refreshDay,60000);render();

