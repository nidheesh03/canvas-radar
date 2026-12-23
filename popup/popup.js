import {getSettings} from '../shared/api.js';
import {countdown,when,isVisible} from '../shared/time.js';
const $=id=>document.getElementById(id);
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e};
const row=(url,title,meta,time)=>{const a=el('a',null,'row');a.href=url;a.target='_blank';a.append(el('b',title),el('div',meta,'muted'),el('div',time,'time'));return a};
const button=(text,fn)=>{const b=el('button',text);b.onclick=fn;return b};
async function setup(){
 const [t]=await chrome.tabs.query({active:true,currentWindow:true});
 const u=t?.url&&new URL(t.url), hint=u&&/instructure|canvas/.test(u.host)?u.origin:'';
 chrome.tabs.create({url:chrome.runtime.getURL('options/options.html')+'?origin='+encodeURIComponent(hint)});
}
async function render(){
 const s=await getSettings(), d=await chrome.storage.local.get(['items','changes','lastSync','error','dismissed']), dismissed=d.dismissed||[];
 const m=$('main');m.replaceChildren();
 $('synced').textContent=d.lastSync?'Last synced '+when(d.lastSync):'Not synced yet';
 if(!s.origin){m.append(el('p','Connect your school’s Canvas to see deadlines.'),button('Set up',setup));return}
 if(d.error==='login')m.append(el('p','You’re logged out of Canvas, so this list may be out of date.','red'),button('Open Canvas to log in',()=>chrome.tabs.create({url:s.origin})));
 if(d.error==='network')m.append(el('p','Couldn’t reach Canvas. Showing the last synced list.','red'));
 const news=(d.changes||[]).filter(c=>!c.seen);
 if(news.length){
  m.append(el('h2','What changed'));
  for(const c of news)m.append(row(c.url,c.title,`${c.course}, ${c.kind==='moved'?'deadline moved':c.kind==='new'?'new assignment':'deadline added'}`,(c.from?when(c.from)+' to ':'Due ')+when(c.to)));
  m.append(button('Dismiss changes',async()=>{await chrome.storage.local.set({changes:d.changes.map(c=>({...c,seen:true}))});render()}));
 }
 const now=Date.now(), day=n=>new Date(new Date().setHours(24*n,0,0,0)).getTime();
 const open=(d.items||[]).filter(i=>!i.submitted&&!i.graded&&i.online&&i.dueAt&&isVisible(i,dismissed)).sort((a,b)=>Date.parse(a.dueAt)-Date.parse(b.dueAt));
 const groups=[['Overdue',-Infinity,now,'red'],['Due today',now,day(1)],['Due tomorrow',day(1),day(2)],['Next 7 days',day(2),now+7*864e5]];
 let shown=0;
 for(const [name,a,b,cls] of groups){
  const list=open.filter(i=>Date.parse(i.dueAt)>=a&&Date.parse(i.dueAt)<b);
  if(!list.length)continue;
  shown+=list.length;
  const sec=el('section',null,cls);sec.append(el('h2',name));
  for(const i of list){
   sec.append(row(i.url,i.title,`${i.courseName}, ${i.points??0} pts, not submitted`,countdown(i.dueAt)));
   if(name!=='Overdue')continue;
   const b=button('Dismiss',()=>dismiss(i.id));b.setAttribute('aria-label','Dismiss '+i.title);sec.append(b);
  }
  m.append(sec);
 }
 if(!shown&&!d.error&&d.lastSync)m.append(el('p','All clear. Nothing due in the next 7 days.'));
}
async function dismiss(id){
 const {dismissed=[]}=await chrome.storage.local.get('dismissed');
 await chrome.storage.local.set({dismissed:[...new Set([...dismissed,id])]});
 await chrome.runtime.sendMessage({type:'refresh'});
}
const sync=async()=>{$('refresh').disabled=true;await chrome.runtime.sendMessage({type:'sync'});$('refresh').disabled=false;render()};
$('refresh').onclick=sync;
chrome.storage.onChanged.addListener(render);
render();sync();
