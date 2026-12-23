export const H=36e5;
export const when=d=>new Date(d).toLocaleString([], {weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
export function countdown(d,now=Date.now()){
 const ms=Date.parse(d)-now, m=Math.floor(Math.abs(ms)/6e4);
 if(ms<0)return `overdue, was due ${when(d)}`;
 return m<1440?`due in ${Math.floor(m/60)}h ${m%60}m`:`due ${when(d)}`;
}
export function isQuiet(s,date=new Date()){
 const n=date.getHours()*60+date.getMinutes(), mins=t=>+t.slice(0,2)*60+ +t.slice(3);
 const a=mins(s.quietStart),b=mins(s.quietEnd);
 return a<=b?n>=a&&n<b:n>=a||n<b;
}
// Dismissed items, and items overdue by more than 14 days, are hidden.
export const isVisible=(i,dismissed,now=Date.now())=>!dismissed.includes(i.id)&&Date.parse(i.dueAt)>=now-336*H;
