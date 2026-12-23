if(!globalThis.__radar){globalThis.__radar=true;
chrome.runtime.onMessage.addListener((m,_,reply)=>{
 if(m.type!=='fetch'||new URL(m.url).origin!==location.origin)return;
 fetch(m.url,{credentials:'include',headers:{Accept:'application/json'}})
  .then(async r=>reply({status:r.status,text:await r.text(),link:r.headers.get('link')}))
  .catch(()=>reply({status:0}));
 return true;
});
chrome.runtime.sendMessage({type:'canvasLoaded'}).catch(()=>{});}
