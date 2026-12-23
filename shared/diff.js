export function diff(prev,items,now=Date.now()){
 if(!prev)return [];
 const out=[];
 for(const i of items){
  if(!prev.courses.includes(i.courseId)||!i.dueAt)continue;
  const had=i.id in prev.due, old=prev.due[i.id];
  const kind=!had?'new':!old?'dated':Date.parse(old)!==Date.parse(i.dueAt)?'moved':null;
  if(kind)out.push({kind,id:i.id,title:i.title,course:i.courseName,url:i.url,from:old||null,to:i.dueAt,at:now});
 }
 return out;
}
