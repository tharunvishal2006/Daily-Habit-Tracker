const palette = ['#226652','#b45333','#76713a','#625898','#336f97','#a14768','#5a6c74','#8e553c'];
const defaultArea = h => h.area || colors[h.type][2];
const goal = h => h.goal || 7;
const ink = h => h.color || palette[Math.max(0,state.habits.indexOf(h)) % palette.length];
const validDate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && key(parse(d)) === d;
const record = v => !!v && typeof v === 'object' && !Array.isArray(v);
const normalText = (v, max) => typeof v === 'string' && v.length <= max;
const shortDate = d => fmt(d,{month:'short',day:'numeric'});
const monthName = m => fmt(m+'-01',{month:'long',year:'numeric'});
const monthOf = d => d.slice(0,7);
const entry = (h,d) => state.entries[h.id]?.[d];
const within = (h,dates) => h.start <= dates.at(-1) && (!h.end || h.end > dates[0]);
const byName = (a,b) => a.name.localeCompare(b.name,undefined,{numeric:true});
const sortModes = ['Added order','Name A–Z','By area'];
function readState(data){
 const bad = () => {throw Error('Invalid Daymark data')};
 if(!record(data) || !validDate(data.first) || !validDate(data.last) || monday(data.first)!==data.first || monday(data.last)!==data.last || data.first>data.last || !Array.isArray(data.habits) || !record(data.entries)) bad();
 const byId = new Map();
 for(const h of data.habits){
   if(!record(h)|| !/^[a-f0-9-]{32,36}$/.test(h.id) || byId.has(h.id) || !normalText(h.name,65) || !h.name.trim() || !Object.hasOwn(colors,h.type) || !validDate(h.start) || (h.end!==undefined && (!validDate(h.end)||h.end<=h.start))) bad();
   if(h.area!==undefined&&!normalText(h.area,36) || h.goal!==undefined&&(!Number.isInteger(h.goal)||h.goal<1||h.goal>7) || h.color!==undefined&&!palette.includes(h.color)) bad();
   byId.set(h.id,h);
 }
 for(const [id,rows] of Object.entries(data.entries)){
   if(!byId.has(id)||!record(rows)) bad();
   for(const [date,e] of Object.entries(rows)){
     if(!validDate(date)||!eligible(byId.get(id),date)||!record(e)||!Number.isInteger(e.minutes)||e.minutes<0||e.minutes>1440||e.note!==undefined&&!normalText(e.note,600)) bad();
   }
 }
 if(data.views!==undefined&&(!Array.isArray(data.views)||data.views.some(v=>!record(v)||!normalText(v.name,40)||!v.name.trim()||!normalText(v.area,36)||!sortModes.includes(v.sort)||!['Week','Month'].includes(v.span))))bad();
 return data;
}
function readBackup(raw){
 const obj=JSON.parse(raw);
 if(obj.format!=='daymark'||![1,2].includes(obj.version))throw Error('Unknown backup');
 return readState(obj.data);
}
function summarize(dates,habits){
 const active=new Set(),weeks=new Set(),daily=Object.fromEntries(dates.map(d=>[d,0]));
 let total=0,minutes=0;
 const rows=habits.map(h=>{
   let count=0,time=0;
   for(const d of dates){
     const e=entry(h,d);
     if(d<=today&&eligible(h,d)&&e){count++;time+=e.minutes;active.add(d);weeks.add(monday(d));daily[d]++}
   }
   total+=count;minutes+=time;
   return {h,count,time};
 });
 return {active:active.size,weeks:weeks.size,total,minutes,rows,daily};
}
function csvCell(v){
 const s=String(v);
 const safe=/^[\s]*[=+@-]|^[\t\r\n]/.test(s)?"'"+s:s;
 return '"'+safe.replaceAll('"','""')+'"';
}
function csvFor(dates,habits){
 const rows=[['Date','Habit','Area','Checked','Minutes','Session note']];
 for(const d of dates)for(const h of habits){
   if(d>today||!eligible(h,d))continue;
   const e=entry(h,d);
   rows.push([d,h.name,defaultArea(h),e?1:0,e?.minutes||0,e?.note||'']);
 }
 return '\uFEFF'+rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
}
