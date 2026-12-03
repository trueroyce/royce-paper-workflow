import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const decision = new Set(['include','exclude','uncertain']);
const require = (ok,msg) => { if(!ok) throw new Error(msg); };
const text = x => typeof x==='string' && x.trim().length>0;

export function screen(input) {
  require(text(input.protocol) && text(input.approvedBy), 'Set protocol version and authorized criteria approval.');
  require(Array.isArray(input.exclusionCodes) && input.exclusionCodes.length>0 && input.exclusionCodes.every(text) &&
    new Set(input.exclusionCodes).size===input.exclusionCodes.length,'Use an ordered list of unique exclusion codes.');
  require(Array.isArray(input.reviewers)&&input.reviewers.length===2&&input.reviewers.every(text)&&input.reviewers[0]!==input.reviewers[1],
    'Specify two distinct reviewer identifiers.');
  require(text(input.adjudicator)&&!input.reviewers.includes(input.adjudicator),'Specify a different adjudicator identifier.');
  require(Array.isArray(input.records)&&input.records.length>0,'Provide records after deduplication.');
  const seen=new Set();
  function validate(v,who,label){
    if(v==null)return null;
    require(v.by===who && decision.has(v.decision) && text(v.evidence),label+' must state source evidence, reviewer identity and decision.');
    if(v.decision==='exclude') require(input.exclusionCodes.includes(v.code),label+' has unknown exclusion code.');
    else require(v.code == null,label+' has an exclusion code for a non-exclusion.');
    return v;
  }
  function stage(data,id){
    const pair=input.reviewers.map(who=>validate(data?.votes?.[who],who,id+' / '+who));
    const resolved=pair.every(Boolean)&&pair[0].decision!=='uncertain'&&pair[0].decision===pair[1].decision&&pair[0].code===pair[1].code;
    if(pair.some(x=>!x)) {
      require(data?.adjudication==null,id+' cannot adjudicate before both reviews.');
      return {decision:'pending',code:null};
    }
    if(resolved) {
      require(data?.adjudication==null,id+' has adjudication despite agreement.');
      return {decision:pair[0].decision,code:pair[0].code??null};
    }
    const adj=validate(data?.adjudication,input.adjudicator,id+' / adjudication');
    return {decision:adj&&adj.decision!=='uncertain'?adj.decision:'awaiting-adjudication',code:adj?.code??null};
  }
  const records=input.records.map(r=>{
    require(text(r.id)&&text(r.source)&&!seen.has(r.id),'Missing or duplicate record identifier/source: '+r.id);
    seen.add(r.id);
    const initial=stage(r.titleAbstract,r.id+' initial');
    require(initial.decision==='include'||r.fullText==null,r.id+' needs initial inclusion before full-text screening.');
    const full=initial.decision==='include'?stage(r.fullText,r.id+' full text'):null;
    return {id:r.id,source:r.source,initial,full};
  });
  const summary=arr=>Object.fromEntries(['include','exclude','pending','awaiting-adjudication'].map(k=>[k,arr.filter(x=>x.decision===k).length]));
  const initial=summary(records.map(r=>r.initial));
  const full=summary(records.filter(r=>r.full).map(r=>r.full));
  const unresolved=initial.pending+initial['awaiting-adjudication']+full.pending+full['awaiting-adjudication'];
  return {protocol:input.protocol,total:records.length,initial,full,unresolved,records,
    includedCorpus:unresolved?null:records.filter(r=>r.full?.decision==='include').map(({id,source})=>({id,source}))};
}
if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try {
    const [, , file, mode, ...rest]=process.argv;
    require(file && !rest.length && (!mode||mode==='--require-complete'),'Usage: node screening.mjs <decisions.json> [--require-complete]');
    const output=screen(JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')));
    console.log(JSON.stringify(output,null,2));
    if(mode && output.unresolved)process.exitCode=2;
  }catch(err){ console.error(err.message); process.exitCode=1; }
}
