export const APP_NAME='Canvas Radar';
export const DEFAULTS={origin:'',badgeHours:48,notify:true,t48:true,t24:true,t3:true,quietStart:'23:00',quietEnd:'08:00'};
export const getSettings=async()=>({...DEFAULTS,...(await chrome.storage.local.get('settings')).settings});
export function nextLink(h){return h?.match(/<([^>]+)>;\s*rel="next"/)?.[1]||null}
export function normalize(a,c){
 const s=a.submission||{};
 const submitted=!!(s.excused||s.submitted_at||s.workflow_state==='pending_review'||(s.workflow_state==='graded'&&!s.missing));
 const types=a.submission_types||[];
 return {id:`${c.id}:${a.id}`,courseId:c.id,courseName:c.course_code||c.name,title:a.name,
  type:a.is_quiz_assignment?'quiz':types.includes('discussion_topic')?'discussion':'assignment',
  dueAt:a.due_at||null,lockAt:a.lock_at||null,points:a.points_possible??null,url:a.html_url,submitted,
  graded:s.workflow_state==='graded',
  online:!types.length||types.some(t=>!['none','on_paper','not_graded'].includes(t))};
}
