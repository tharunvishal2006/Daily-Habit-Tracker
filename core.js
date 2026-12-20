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
function eligible(h,d){return d>=h.start&&(!h.end||d<h.end)}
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
const fmtTime=n=>n>=60?Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':''):n+'m';
function monthDays(m){const first=m+'-01',d=parse(first);return days(first,new Date(d.getFullYear(),d.getMonth()+1,0).getDate())}
