import {APP_NAME,getSettings,nextLink,normalize} from '../shared/api.js';
import {diff} from '../shared/diff.js';
import {H,isQuiet,when,countdown,isVisible} from '../shared/time.js';
const store=chrome.storage.local;

async function request(url,origin){
 for(const t of await chrome.tabs.query({url:origin+'/*'})){
  try{const r=await chrome.tabs.sendMessage(t.id,{type:'fetch',url});if(r?.status===200)return r}catch{}
 }
 const r=await fetch(url,{credentials:'include',headers:{Accept:'application/json'}});
 return {status:r.status,text:await r.text(),link:r.headers.get('link')};
}
async function getAll(path,origin){
 let url=origin+'/api/v1'+path, out=[];
 while(url){
  if(new URL(url).origin!==origin)throw {status:0};
  const r=await request(url,origin);
  if(r.status!==200)throw {status:r.status};
  const data=JSON.parse(r.text.replace(/^while\(1\);/,''));
  if(!Array.isArray(data))return data;
  out.push(...data);url=nextLink(r.link);
 }
 return out;
}
async function register(origin){
 await chrome.scripting.unregisterContentScripts();
 await chrome.scripting.registerContentScripts([{id:'bridge',matches:[origin+'/*'],js:['content/canvas-bridge.js'],runAt:'document_idle'}]);
}
async function doSync(){
 const s=await getSettings(); if(!s.origin)return;
 const {snapshot,items:old=[],changes=[]}=await store.get(['snapshot','items','changes']);
 try{
  const courses=(await getAll('/courses?enrollment_state=active&per_page=100',s.origin)).filter(c=>c.name);
  const items=[],ok=[];
  for(const c of courses){
   try{
    const list=await getAll(`/courses/${c.id}/assignments?include[]=submission&per_page=100`,s.origin);
    items.push(...list.map(a=>normalize(a,c)));ok.push(c.id);
   }catch(e){
    if(e.status===401)throw e;
    items.push(...old.filter(i=>i.courseId===c.id));
   }
  }
  const found=diff(snapshot,items);
  const next={courses:[...new Set([...(snapshot?.courses||[]),...ok])],due:{...snapshot?.due}};
  for(const i of items)next.due[i.id]=i.dueAt;
  for(const c of found){const d=Date.parse(c.to)-Date.now();c.pending=d>0&&d<7*24*H}
  await store.set({items,snapshot:next,changes:[...found.map(c=>({...c,seen:false})),...changes].slice(0,20),lastSync:Date.now(),error:null});
 }catch(e){
  await store.set({error:e.status===401||e.status===403?'login':'network'});
 }
 await refresh();
}
let running;
const sync=()=>running||=doSync().finally(()=>running=null);

async function refresh(){
 const s=await getSettings();
 const {items=[],changes=[],notified={},error,dismissed=[]}=await store.get(['items','changes','notified','error','dismissed']);
 const now=Date.now(), open=items.filter(i=>!i.submitted&&!i.graded&&i.online&&i.dueAt&&isVisible(i,dismissed,now));
 const left=i=>(Date.parse(i.dueAt)-now)/H;
 const soon=open.filter(i=>left(i)>0&&left(i)<=s.badgeHours);
 const red=open.some(i=>left(i)<0||left(i)<6);
 await chrome.action.setBadgeText({text:error==='login'?'!':String(soon.length)});
 await chrome.action.setBadgeBackgroundColor({color:error==='login'||red?'#B3261E':soon.length?'#C25420':'#6B675F'});
 if(!s.notify||error)return;
 const quiet=isQuiet(s);
 const send=(url,title,message)=>chrome.notifications.create(`cr|${url}|${crypto.randomUUID()}`,{type:'basic',iconUrl:chrome.runtime.getURL('icons/128.png'),title,message});
 for(const c of changes.filter(c=>c.pending)){
  const i=open.find(i=>i.id===c.id);
  if(!i||left(i)<=0){c.pending=false;continue}
  if(quiet&&left(i)>=3)continue;
  await send(c.url,c.kind==='moved'?'Deadline moved':c.kind==='new'?'New assignment':'Deadline added',`${c.course}: ${c.title}, due ${when(c.to)}`);
  c.pending=false;
 }
 const marks=[48,24,3].filter(h=>s['t'+h]);
 for(const i of open){
  const l=left(i), hit=marks.filter(h=>l>0&&l<=h), h=hit.at(-1);
  if(!h||notified[`${i.id}|${i.dueAt}|${h}`]||(quiet&&l>=3))continue;
  await send(i.url,`${i.courseName}: ${i.title}`,countdown(i.dueAt));
  for(const x of hit)notified[`${i.id}|${i.dueAt}|${x}`]=true;
 }
 await store.set({notified,changes});
}
chrome.alarms.get('sync').then(a=>a||chrome.alarms.create('sync',{periodInMinutes:30}));
chrome.alarms.get('tick').then(a=>a||chrome.alarms.create('tick',{periodInMinutes:5}));
chrome.alarms.onAlarm.addListener(a=>a.name==='sync'?sync():running||refresh());
chrome.runtime.onStartup.addListener(sync);
chrome.runtime.onInstalled.addListener(d=>d.reason==='install'&&chrome.runtime.openOptionsPage());
chrome.notifications.onClicked.addListener(id=>{const u=id.split('|')[1];if(u)chrome.tabs.create({url:u})});
chrome.runtime.onMessage.addListener((m,_,reply)=>{
 (async()=>{
  if(m.type==='sync'||m.type==='canvasLoaded')await sync();
  if(m.type==='connect'){
   await register(m.origin);
   const p=await getAll('/users/self/profile',m.origin);
   const s=await getSettings();
   if(s.origin!==m.origin)await store.remove(['items','snapshot','changes','notified','lastSync','dismissed']);
   await store.set({settings:{...s,origin:m.origin}});
   await sync();return {name:p.name};
  }
  if(m.type==='refresh')await refresh();
  if(m.type==='clear'){await store.clear();await chrome.scripting.unregisterContentScripts();await chrome.action.setBadgeText({text:''})}
  return {};
 })().then(reply,e=>reply({error:e.status||1}));
 return true;
});
