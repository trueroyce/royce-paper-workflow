import fs from 'node:fs';
import { section } from './manuscript-sections.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const hasText = s => typeof s==='string' && s.trim().length>0;
const need = (truth,msg) => {if(!truth)throw new Error(msg);};
const normalize = s=>s.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n');
export function verifyReview(issues,oldDraft,newDraft) {
  need(Array.isArray(issues)&&issues.length,'Supply a nonempty list of reviewer issues.');
  const old=normalize(oldDraft),draft=normalize(newDraft), ids=new Set();
  const checks = issues.map(({id,request,type,oldQuote,newQuote,response,target})=>{
    need(hasText(id)&&!ids.has(id)&&hasText(request),'Issue needs unique id and reviewer request.');
    ids.add(id);
    need(['remove','add','replace','manual'].includes(type),id+': unknown criterion.');
    let status='needs-manual-review';
    if(type!=='manual') {
      if(type==='remove'||type==='replace') need(hasText(oldQuote),id+': specify exact old text.');
      if(type==='add'||type==='replace') need(hasText(newQuote),id+': specify exact expected new text.');
      if(target!==undefined) need(Array.isArray(target)&&target.length>=1&&target.length<=6&&
        target.every(s=>hasText(s)&&s.length<=200&&!/[\r\n]/.test(s)),id+': target must be a section path (array of heading titles).');
      const locator=target?.map(s=>s.trim());
      const before=locator?section(old,locator):old;
      const after=locator?section(draft,locator):draft;
      if(before===null) status='bad-baseline';
      else if(after===null) status='target-unresolved';
      else {
        const original=hasText(oldQuote)?normalize(oldQuote):null;
        const replacement=hasText(newQuote)?normalize(newQuote):null;
        const priorOK=type==='add'?!before.includes(replacement):before.includes(original);
        const removed=type==='add'||!after.includes(original);
        const added=type==='remove'||(!before.includes(replacement)&&after.includes(replacement));
        status=!priorOK?'bad-baseline':removed&&added?'text-change-confirmed':'not-confirmed';
      }
    }
    return {id,request,type,status,...(target?{target}:{}),authorResponse:response??null};
  });
  return {checks,unresolved:checks.filter(x=>x.status!=='text-change-confirmed').map(x=>x.id),
    scope:'Checks literal draft changes only. It neither validates the research nor approves a review gate.'};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try{
    const [,, issues, old, draft, ...rest]=process.argv;
    need(issues&&old&&draft&&!rest.length,'Usage: node review-trace.mjs <issues.json> <old-text> <new-text>');
    const read=f=>fs.readFileSync(f,'utf8');
    const result=verifyReview(JSON.parse(normalize(read(issues))),read(old),read(draft));
    console.log(JSON.stringify(result,null,2));
    if(result.unresolved.length) process.exitCode=2;
  }catch(e){console.error(e.message);process.exitCode=1;}
}
