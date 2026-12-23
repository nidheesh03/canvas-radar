import {getSettings} from '../shared/api.js';
const $=id=>document.getElementById(id), say=(t,ok)=>{$('status').textContent=t;$('status').classList.toggle('pill',!!ok)};
const s=await getSettings();
$('origin').value=new URLSearchParams(location.search).get('origin')||s.origin;
for(const k of ['notify','t48','t24','t3','quietStart','quietEnd','badgeHours']){
 const e=$(k), p=e.type==='checkbox'?'checked':'value';e[p]=s[k];
 e.onchange=async()=>{await chrome.storage.local.set({settings:{...await getSettings(),[k]:e[p]}});chrome.runtime.sendMessage({type:'refresh'})};
}
$('connect').onclick=()=>{
 let origin;
 try{const v=$('origin').value.trim();origin=new URL(v.includes('://')?v:'https://'+v).origin}catch{}
 if(!origin?.startsWith('https://'))return say('Enter an address like canvas.illinois.edu.');
 chrome.permissions.request({origins:[origin+'/*']}).then(async ok=>{
  if(!ok)return say('Permission is needed to read your deadlines. Press Connect and allow it.');
  say('Connecting…');
  const r=await chrome.runtime.sendMessage({type:'connect',origin});
  if(r.error)return say(r.error===401?'Log in to Canvas in another tab, then press Connect.':'That doesn’t look like a reachable Canvas site. Check the URL.');
  say(`Connected as ${r.name}`,true);
 });
};
$('clear').onclick=async()=>{
 if($('clear').textContent!=='Confirm clear')return $('clear').textContent='Confirm clear';
 await chrome.runtime.sendMessage({type:'clear'});location.href='options.html';
};
