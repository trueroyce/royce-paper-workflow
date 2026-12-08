import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync, readFileSync, writeFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {verifyReview} from '../skills/royce-paper-workflow/scripts/review-trace.mjs';
import {checkEvidence} from '../skills/paper-evidence/scripts/check-evidence.mjs';

const r={id:'R1',request:'Limit claim in Methods',type:'replace',oldQuote:'External validation.',newQuote:'Internal holdout.'};
const scoped={...r,target:['Methods']};
function status(issue,before,after){return verifyReview([issue],before,after).checks[0].status;}

test('existing text in Discussion cannot pass a Methods repair',()=>{
  const before='# Methods\nExternal validation.\n# Discussion\nInternal holdout.';
  const after='# Methods\nWe evaluated the model.\n# Discussion\nInternal holdout.';
  assert.equal(status(scoped,before,after),'not-confirmed');
  assert.equal(status(r,before,after),'not-confirmed');
  assert.equal(status(scoped,before,after.replace('We evaluated the model.','Internal holdout.')),'text-change-confirmed');
});

test('checks the named hierarchy and does not fall back on ambiguity or rename',()=>{
  const before='# Methods\n## Evaluation\nExternal validation.\n# Results\n## Evaluation\nExternal validation.';
  const after=before.replace('External validation.','Internal holdout.');
  assert.equal(status({...r,target:['Evaluation']},before,after),'bad-baseline');
  const s={...r,target:['Methods','Evaluation']};
  assert.equal(status(s,before,after),'text-change-confirmed');
  assert.equal(status(s,before,after.replace('## Evaluation','## Validation')),'target-unresolved');
  assert.throws(()=>status({...r,target:'Methods'},before,after),/section path/);
});

test('LaTeX sections work; Verbatim and comments do not attest manuscript text',()=>{
  const before='\\section{Methods}\\label{m}\nExternal validation.\n\\section*{Discussion}\nInternal holdout.';
  const falseFix='\\begin{verbatim}\nInternal holdout.\n\\end{verbatim}\n% Internal holdout.\nWe ran the model. % Internal holdout.';
  assert.equal(status(scoped,before,before.replace('External validation.',falseFix)),'not-confirmed');
  assert.equal(status(scoped,before,before.replace('External validation.','Internal holdout.')),'text-change-confirmed');
});

test('identical values from a different cohort or metric are not evidence matches',()=>{
  const claim={metric:'AUROC',cohort:'internal',comparison:'B vs A',value:0.76,unit:'fraction'};
  const source={...claim,location:'table 2'};
  const out=checkEvidence([
    {id:'a',location:'draft 1',claim,source},
    {id:'b',location:'draft 2',claim,source:{...source,metric:'accuracy',cohort:'external'}},
    {id:'c',location:'draft 3',claim},
    {id:'d',location:'draft 4',claim,source:{...source,comparison:'A vs B',value:76,unit:'percent'}}
  ]);
  assert.deepEqual(out.map(x=>x.status),['transcription-match','mismatch','unverified','mismatch']);
  assert.deepEqual(out[1].differences,['metric','cohort']);
  assert.deepEqual(out[3].differences,['comparison','unit','value']);
  assert.throws(()=>checkEvidence([{id:'a',location:'L1',claim:{...claim,value:null}}]),/Invalid/);
});

test('checkpoint resume retains an explicit unknown; resolution cites separate evidence',t=>{
  const dir=mkdtempSync(join(tmpdir(),'royce-ownership-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const run=join(dir,'run'), script=fileURLToPath(new URL('../skills/royce-paper-workflow/scripts/checkpoint.mjs',import.meta.url));
  const call=(verb,...args)=>spawnSync(process.execPath,[script,verb,run,...args],{encoding:'utf8'});
  const ok=(...args)=>{const x=call(...args);assert.equal(x.status,0,x.stderr);return JSON.parse(x.stdout);};
  assert.equal(ok('start','Study question').next,'research');
  assert.notEqual(call('resolve-item','norm','No overlap','Source','Author').status,0);
  const opened=ok('open-item','norm','Overlap unknown?','Compare sources','Author confirmed unknown');
  assert.equal(opened.next,'research');
  assert.equal(opened.openItems[0].status,'open');
  assert.equal(ok('resume').openItems[0].resolveWith,'Compare sources');
  assert.notEqual(call('resolve-item','norm','No overlap','','Author').status,0);
  const closed=ok('resolve-item','norm','No overlap reported','Roster audit dated 1 May','Author confirmed resolution');
  assert.equal(closed.openItems[0].status,'resolved');
  assert.equal(closed.openItems[0].evidence,'Roster audit dated 1 May');
  assert.notEqual(call('open-item','norm','Again?','Audit','Author').status,0);
});

test('review-round freezes the locator and rereview-round revises if only Discussion contains replacement',t=>{
  const dir=mkdtempSync(join(tmpdir(),'royce-review-scope-')); t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const run=join(dir,'run'), script=fileURLToPath(new URL('../skills/royce-paper-workflow/scripts/checkpoint.mjs',import.meta.url));
  const write=(name,content)=>{const f=join(dir,name);writeFileSync(f,content);return f;};
  const ok=(verb,...args)=>{
    const x=spawnSync(process.execPath,[script,verb,run,...args],{encoding:'utf8'});
    assert.equal(x.status,0,x.stderr);return JSON.parse(x.stdout);
  };
  const old=write('old.md','# Methods\nExternal validation.\n# Discussion\nInternal holdout.');
  ok('adopt','write',old,'Author adopts baseline');
  ok('record','integrity',write('integrity.md','Evidence checked'),'Author decision','pass');
  const recorded=ok('review-round',write('criteria.json',JSON.stringify([scoped])),'Author freezes method revision');
  assert.deepEqual(JSON.parse(readFileSync(join(run,recorded.latest.artifact),'utf8')).criteria[0].target,['Methods']);
  ok('record','revise',write('new.md','# Methods\nWe ran the model.\n# Discussion\nInternal holdout.'),'Author supplies draft');
  const check=ok('rereview-round',write('reply.json',JSON.stringify({replies:[{id:'R1',text:'Fixed Methods'}]})),'Re-review actual draft');
  assert.equal(check.next,'revise');
  assert.deepEqual(JSON.parse(readFileSync(join(run,check.latest.artifact),'utf8')).unresolved,['R1']);
});
