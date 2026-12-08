import fs from 'node:fs';
import { readOpenItems, recordOpenItem } from './open-items.mjs';
import path from 'node:path';
import { verifyReview } from './review-trace.mjs';
import { verifyPanel, roles } from './verify-panel.mjs';
import { createHash, randomUUID } from 'node:crypto';

const flow = ['research','screen','write','integrity','review','revise','rereview','final-check','finalize'];
const digest = data => createHash('sha256').update(data).digest('hex');
const fail = message => { throw new Error(message); };
const requireText = (str, name) => {
  if (!str?.trim() || str.length > 500) fail(name + ' must have 1–500 characters.');
};
const [verb, rootArg, a, b, c, d, ...extra] = process.argv.slice(2);
const usage = [
  'start <new-run-dir> <question>',
  'adopt <new-run-dir> <research|screen|write> <existing-artifact.md> <author-decision>',
  'status <run-dir> | resume <run-dir>',
  'open-item <run-dir> <id> <question> <resolving-evidence-needed> <author-decision>',
  'resolve-item <run-dir> <id> <resolution> <evidence-reference> <author-decision>',
  'record <run-dir> <current-stage> <artifact.md|csv|json|tex> <author-decision> [pass|revise]',
  'review-round <run-dir> <criteria.json> <author-decision>',
  'panel-review-round <run-dir> <Claude transcript.jsonl> <author-selected.json> <author-decision>',
  'rereview-round <run-dir> <reply.json> <author-decision>',
  'approve-draft <run-dir> <reviewed.md|tex> <author-decision>',
  'reopen <run-dir> <change-notes.md> <author-decision>',
  'export <run-dir> <new-output-dir> <author-decision> [current-draft.md|tex]',
].join('\n');
const root = rootArg ? path.resolve(rootArg) : null;
const events = root && path.join(root, 'checkpoints');
const files = root && path.join(root, 'artifacts');
const json = (name, data) => fs.writeFileSync(name, JSON.stringify(data, null, 2) + '\n', {flag:'wx'});
function start(question) {
  requireText(question, 'Question');
  fs.mkdirSync(root);
  fs.mkdirSync(events);
  fs.mkdirSync(files);
  json(path.join(root,'project.json'), {schema:1, id:randomUUID(), question, created:new Date().toISOString()});
}
function readState() {
  const header = fs.readFileSync(path.join(root,'project.json'));
  const project = JSON.parse(header);
  if (project.schema !== 1 || !project.id) fail('Unknown or invalid checkpoint schema.');
  let next = flow[0], previous = digest(header);
  const history = [];
  for (const [i,name] of fs.readdirSync(events).sort().entries()) {
    const id = String(i+1).padStart(6,'0');
    if (name !== id + '.json') fail('Invalid checkpoint sequence: ' + name);
    const bytes = fs.readFileSync(path.join(events,name));
    const e = JSON.parse(bytes);
    if (e.run !== project.id || e.prev !== previous || (e.stage !== next && !(e.stage === 'reopen' && next === 'finalize') && !(i === 0 && e.imported && ['screen','write'].includes(e.stage)))) fail('Checkpoint mismatch: ' + name);
    if (!new RegExp('^'+id+'-[a-f0-9]{8}\\.(md|csv|json|tex)$').test(e.artifact)) fail('Invalid artifact name: ' + name);
    if (digest(fs.readFileSync(path.join(files,e.artifact))) !== e.sha256) fail('Artifact changed: ' + e.artifact);
    if (e.approvedDraft && (e.stage !== 'final-check' || e.outcome !== 'pass' ||
      !history.some(x => x === history.findLast(y => y.stage === 'revise') &&
        x.artifact === e.approvedDraft && x.sha256 === e.sha256) || !/\.(md|tex)$/.test(e.artifact))) {
      fail('Invalid draft approval: '+name);
    }
    history.push(e); previous = digest(bytes); next = successor(e.stage,e.outcome);
  }
  const present = fs.readdirSync(files).sort();
  const expected = history.map(e=>e.artifact).sort();
  if (JSON.stringify(present)!==JSON.stringify(expected)) fail('Unlinked artifact or interrupted checkpoint; preserve the run for inspection.');
  return {project,next,previous,history};
}
function successor(stage, result) {
  if (stage === 'reopen' && result === null) return 'revise';
  if (!flow.includes(stage)) fail('Unknown stage: ' + stage);
  const gate = ['integrity','rereview','final-check'].includes(stage);
  if (gate ? !['pass','revise'].includes(result) : result !== null) fail('Invalid outcome for ' + stage);
  if (result === 'revise') return stage === 'integrity' ? 'write' : 'revise';
  return flow[flow.indexOf(stage)+1] ?? 'complete';
}
function artifactBytes(source) {
  const ext = path.extname(source ?? '').toLowerCase();
  if (!['.md','.csv','.json','.tex'].includes(ext)) fail('Use an existing Markdown, CSV, JSON, or TeX artifact.');
  const stat = fs.statSync(source);
  if (!stat.isFile() || stat.size < 1 || stat.size > 10*1024*1024) fail('Artifact must be a non-empty regular file under 10 MiB.');
  return {ext, bytes:fs.readFileSync(source)};
}
function record(stage, input, decision, outcome=null, imported=false, approvedDraft=null, reviewProtocol=null) {
  requireText(decision,'Author decision');
  const s=readState();
  if (stage !== s.next && !(stage === 'reopen' && s.next === 'finalize') && !(imported && s.history.length===0 && ['screen','write'].includes(stage))) fail('Expected '+s.next+', not '+stage);
  successor(stage,outcome);
  const id=String(s.history.length+1).padStart(6,'0');
  const sha256=digest(input.bytes);
  const artifact=id+'-'+sha256.slice(0,8)+input.ext;
  fs.writeFileSync(path.join(files,artifact),input.bytes,{flag:'wx'});
  json(path.join(events,id+'.json'),{run:s.project.id,prev:s.previous,stage,artifact,sha256,decision,outcome,imported,...(approvedDraft?{approvedDraft}:{}),...(reviewProtocol?{reviewProtocol}:{}),time:new Date().toISOString()});
}
const latestStage=(s,stage)=>[...s.history].reverse().find(e=>e.stage===stage);
const readSnapshot=e=>{
  const bytes=fs.readFileSync(path.join(files,e.artifact));
  if(digest(bytes)!==e.sha256) fail('Artifact changed: '+e.artifact);
  return bytes.toString('utf8').replace(/^\uFEFF/,'');
};
const jsonInput=source=>{
  const a=artifactBytes(source);
  if(a.ext!=='.json') fail('Review input must be JSON.');
  return JSON.parse(a.bytes.toString('utf8').replace(/^\uFEFF/,''));
};
const writeReview=(stage,data,decision,outcome=null)=>record(stage,
  {ext:'.json',bytes:Buffer.from(JSON.stringify(data,null,2)+'\n')},
  decision,outcome,false,null,'frozen-criteria-v1');
const isDraft=e=>e&&/\.(md|tex)$/.test(e.artifact);
function reviewRound(source,decision,panelSource=null) {
  const s=readState();
  if(s.next!=='review') fail('Expected '+s.next+', not review.');
  const baseline=latestStage(s,'write');
  if(!isDraft(baseline)) fail('Record the original Markdown or TeX manuscript at write.');
  const orig=readSnapshot(baseline);
  const raw=jsonInput(source);
  if(!Array.isArray(raw)||raw.length<1||raw.length>100||raw.some(x=>!x||typeof x!=='object')) fail('Provide 1-100 criteria.');
  const criteria=raw.map(({id,request,type,oldQuote,newQuote,target})=>({id,request,type,oldQuote,newQuote,target}));
  if(criteria.some(c=>[c.id,c.request,c.oldQuote,c.newQuote].some(x=>typeof x==='string'&&x.length>3000))) fail('Review criterion field too long.');
  const preflight=verifyReview(criteria,orig,orig);
  if(preflight.checks.some(c=>c.status==='bad-baseline')) fail('A criterion conflicts with the original manuscript.');
  let panel;
  if(panelSource) {
    const stat=fs.statSync(panelSource);
    if(!stat.isFile()||stat.size<1||stat.size>10*1024*1024) fail('Review transcript must be a non-empty regular file under 10 MiB.');
    const log=fs.readFileSync(panelSource);
    const checked=verifyPanel(log.toString('utf8'),roles,orig);
    if(!checked.complete) fail('Panel incomplete or reviewed a different manuscript: '+checked.seats.filter(s=>s.status!=='completed').map(s=>s.role+': '+s.status).join(', '));
    const originalLines=orig.replace(/\r\n/g,'\n').split('\n');
    const selected=raw.map(({id,role,line,evidenceQuote})=>{
      const seat=checked.seats.find(s=>s.role===role);
      if(!seat || !Number.isSafeInteger(line) || line<1 || line>originalLines.length ||
        typeof evidenceQuote!=='string'||!evidenceQuote.trim()||evidenceQuote.length>3000||
        !originalLines[line-1].includes(evidenceQuote)||!new RegExp('\\bL'+line+'\\b','i').test(seat.report)) {
        fail('Selected criterion '+id+' needs a returned reviewer, cited line, and matching original quote.');
      }
      return {id,role,line,evidenceQuote,toolCall:seat.id};
    });
    panel={transcriptSha256:digest(log),session:checked.session,model:checked.model,baselineSha256:baseline.sha256,selected};
  }
  writeReview('review',{baseline:baseline.artifact,criteria,...(panel?{panel}:{})},decision);
}
function rereviewRound(source,decision) {
  const s=readState();
  if(s.next!=='rereview') fail('Expected '+s.next+', not rereview.');
  const review=latestStage(s,'review'), revised=latestStage(s,'revise');
  if(review?.reviewProtocol!=='frozen-criteria-v1') fail('No frozen first-round criteria.');
  if(!isDraft(revised)) fail('Record the actual Markdown or TeX revision first.');
  const {criteria,baseline}=JSON.parse(readSnapshot(review));
  const orig=s.history.find(x=>x.stage==='write'&&x.artifact===baseline);
  if(!orig) fail('Original review manuscript is missing.');
  const draft=readSnapshot(revised);
  // Inspect the actual revision before reading the author's reply.
  const result=verifyReview(criteria,readSnapshot(orig),draft);
  const response=jsonInput(source), ids=new Set(criteria.map(x=>x.id));
  if(!response||!Array.isArray(response.replies)||response.replies.length>criteria.length||
    (response.manualChecks!==undefined&&(!Array.isArray(response.manualChecks)||response.manualChecks.length>criteria.length))) fail('Provide replies and optional manualChecks arrays.');
  const replies=new Map(), manual=new Map();
  for(const row of response.replies){
    if(!row||!ids.has(row.id)||replies.has(row.id)||typeof row.text!=='string'||row.text.length>4000) fail('Invalid, duplicate, or unknown author reply.');
    replies.set(row.id,row.text);
  }
  for(const row of response.manualChecks??[]){
    if(criteria.find(x=>x.id===row?.id)?.type!=='manual'||manual.has(row.id)||
      typeof row.quote!=='string'||!row.quote.trim()||row.quote.length>3000||
      typeof row.checkedBy!=='string'||!row.checkedBy.trim()||row.checkedBy.length>200||
      typeof row.reason!=='string'||!row.reason.trim()||row.reason.length>2000) fail('Invalid manual attestation.');
    if(!draft.replace(/\r\n/g,'\n').includes(row.quote.replace(/\r\n/g,'\n'))) fail('Manual reviewer quote is not in the revised manuscript.');
    manual.set(row.id,{quote:row.quote,checkedBy:row.checkedBy,reason:row.reason});
  }
  const checks=result.checks.map(c=>({...c,authorResponse:replies.get(c.id)??null,
    ...(manual.has(c.id)?{status:'manual-review-attested',manualEvidence:manual.get(c.id)}:{})}));
  const unresolved=checks.filter(c=>!['text-change-confirmed','manual-review-attested'].includes(c.status)).map(c=>c.id);
  writeReview('rereview',{originalReview:review.artifact,baseline,revision:revised.artifact,checks,unresolved,
    scope:'Literal text checks and supplied manual attestations, not independent or scientific validation.'},
    decision,unresolved.length?'revise':'pass');
}
function approve(source,decision) {
  const s=readState();
  if (s.next !== 'final-check') fail('Expected '+s.next+', not final-check.');
  const prior=[...s.history].reverse().find(e=>e.stage==='revise');
  const draft=artifactBytes(source);
  if (!['.md','.tex'].includes(draft.ext) || !prior ||
      !prior.artifact.endsWith(draft.ext) || digest(draft.bytes)!==prior.sha256) {
    fail('Draft differs from the latest revision checkpoint. Record and re-review the actual manuscript first.');
  }
  record('final-check',draft,decision,'pass',false,prior.artifact);
}
function exportDraft(dest,decision,working) {
  requireText(decision,'Author decision');
  const s=readState();
  const approved=s.history.at(-1);
  if (s.next !== 'finalize' || !approved?.approvedDraft) fail('No exportable draft at this stage. Reopen a legacy approval and re-review the manuscript.');
  const ext=path.extname(approved.artifact);
  const bytes=fs.readFileSync(path.join(files,approved.artifact));
  if(digest(bytes)!==approved.sha256) fail('Approved snapshot changed.');
  if(working) {
    const current=artifactBytes(working);
    if(current.ext!==ext || digest(current.bytes)!==approved.sha256) {
      fail('Working draft changed. Reopen for revision and re-review; no files exported.');
    }
  }
  const out=path.resolve(dest);
  // Keep exports outside the run, including when the parent is a symlink/junction.
  const actual=path.join(fs.realpathSync(path.dirname(out)),path.basename(out));
  const relative=path.relative(fs.realpathSync(root),actual);
  if(!relative || (!path.isAbsolute(relative) && relative.split(path.sep)[0]!=='..')) fail('Choose an export directory outside the run.');
  const manifest={schema:1,kind:'verified-source-copy',run:s.project.id,
    source:approved.artifact,revision:approved.approvedDraft,sha256:approved.sha256,
    file:'manuscript'+ext,decision};
  fs.mkdirSync(actual);
  fs.writeFileSync(path.join(actual,manifest.file),bytes,{flag:'wx'});
  json(path.join(actual,'manifest.json'),manifest);
  record('finalize',{ext:'.json',bytes:Buffer.from(JSON.stringify(manifest,null,2)+'\n')},decision);
}
function report() {
  const {project,next,history}=readState();
  const last=history.at(-1);
  const openItems=readOpenItems(root);
  console.log(JSON.stringify({question:project.question,next,...(openItems.length?{openItems}:{}),
    latest:last?{stage:last.stage,artifact:path.join('artifacts',last.artifact),sha256:last.sha256,decision:last.decision,...(last.approvedDraft?{approvedDraft:last.approvedDraft}:{})}:null,
    checkpoints:history.map(({stage,artifact,outcome,imported})=>({stage,artifact:path.join('artifacts',artifact),outcome,imported}))
  },null,2));
}
try {
  if (!root || extra.length) fail(usage);
  switch(verb) {
    case 'start': if(b) fail(usage); start(a); break;
    case 'adopt':
      if (!['research','screen','write'].includes(a)||d) fail(usage);
      requireText(c,'Author decision');
      {const input=artifactBytes(b); start('Continue from author-supplied '+a+' material'); record(a,input,c,null,true);}
      break;
    case 'record':
      if(a==='finalize'||a==='reopen'||(a==='final-check'&&d==='pass')) fail('Use export, reopen, or approve-draft for these operations.');
      if(a==='rereview'&&latestStage(readState(),'review')?.reviewProtocol==='frozen-criteria-v1') fail('Use rereview-round for frozen first-round criteria.');
      record(a,artifactBytes(b),c,d??null); break;
    case 'review-round': if(!a||!b||c||d) fail(usage); reviewRound(a,b); break;
    case 'panel-review-round': if(!a||!b||!c||d) fail(usage); reviewRound(b,c,a); break;
    case 'rereview-round': if(!a||!b||c||d) fail(usage); rereviewRound(a,b); break;
    case 'approve-draft': if(!a||!b||c||d) fail(usage); approve(a,b); break;
    case 'reopen': if(!a||!b||c||d) fail(usage); record('reopen',artifactBytes(a),b); break;
    case 'export': if(!a||!b||d) fail(usage); exportDraft(a,b,c); break;
    case 'open-item': case 'resolve-item': {
      readState();
      recordOpenItem(root,a,{values:[b,c,d],resolve:verb==='resolve-item'});
      break;
    }
    case 'status': case 'resume': if(a) fail(usage); break;
    default: fail(usage);
  }
  report();
} catch(err) {
  console.error(err.message); process.exitCode=1;
}
