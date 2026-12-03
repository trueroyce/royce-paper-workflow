import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {literature} from '../skills/royce-paper-workflow/scripts/literature.mjs';
import {screen} from '../skills/royce-paper-workflow/scripts/screening.mjs';
import {verifyReview} from '../skills/royce-paper-workflow/scripts/review-trace.mjs';

const checkpoint=fileURLToPath(new URL('../skills/royce-paper-workflow/scripts/checkpoint.mjs',import.meta.url));
test('frozen synthetic corpus, author-approved handoffs, and evidence-aware revision reach finalization',async t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'royce-handoff-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const run=path.join(dir,'run');
  const cli=(verb,...args)=>{
    const r=spawnSync(process.execPath,[checkpoint,verb,run,...args],{encoding:'utf8'});
    assert.equal(r.status,0,r.stderr);
    return JSON.parse(r.stdout);
  };
  const report=(phase,body,outcome)=>{
    const f=path.join(dir,phase+'.'+(typeof body==='string'?'md':'json'));
    fs.writeFileSync(f,typeof body==='string'?body:JSON.stringify(body));
    return cli('record',phase,f,'Approved by synthetic test fixture',...(outcome?[outcome]:[]));
  };
  const vote=(by,decision,code)=>({by,decision,code,evidence:code?'Abstract gives speed only.':'Adult accuracy outcome is present in this fixture.'});
  const pair=(a,b)=>({votes:{r1:a,r2:b}});
  cli('start','Does the synthetic input support an accuracy result?');
  report('research','Prespecified compare accuracy under fixed conditions. No new experiment.');
  const search=await literature('fixture query',{fetcher:async()=>({ok:true,json:async()=>({hitCount:2,resultList:{result:[{id:'A',source:'MED',title:'Adult accuracy'},{id:'B',source:'MED',title:'Typing speed only'}]}})})});
  const codes=['speed-only'];
  const a=pair(vote('r1','include'),vote('r2','include'));
  const b=pair(vote('r1','exclude',codes[0]),vote('r2','exclude',codes[0]));
  const corpus=screen({protocol:'test-v1',approvedBy:'Synthetic fixture',reviewers:['r1','r2'],adjudicator:'r3',exclusionCodes:codes,
    records:search.records.map((r,i)=>({id:r.id,source:r.source,titleAbstract:i===0?a:b,...(i===0?{fullText:a}:{})}))});
  assert.deepEqual(corpus.includedCorpus.map(x=>x.id),['MED:A']);
  report('screen',{search,corpus});
  const state=cli('resume');
  assert.equal(state.next,'write');
  const saved=JSON.parse(fs.readFileSync(path.join(run,state.latest.artifact),'utf8'));
  assert.equal(saved.corpus.includedCorpus[0].id,'MED:A');
  const old='The included record reports an internal accuracy outcome only.';
  const updated='The included record reports an internal accuracy outcome only. The fixture does not disclose event counts or denominators.';
  report('write',old);
  report('integrity',{source:'MED:A',verify:'Only the scope of the synthetic result is reported.'},'pass');
  const issues=[{id:'R1',request:'Disclose missing denominators',type:'add',newQuote:'The fixture does not disclose event counts or denominators.'}];
  report('review',issues);
  report('revise',updated);
  const result=verifyReview(issues,old,updated);
  assert.deepEqual(result.unresolved,[]);
  report('rereview',result,'pass');
  const actual=path.join(dir,'revise.md');
  cli('approve-draft',actual,'Verified the revised source against the original corpus');
  const out=path.join(dir,'export');
  const end=cli('export',out,'Export source only',actual);
  assert.equal(fs.readFileSync(path.join(out,'manuscript.md'),'utf8'),updated);
  const manifest=JSON.parse(fs.readFileSync(path.join(out,'manifest.json'),'utf8'));
  assert.equal(end.checkpoints[7].artifact,'artifacts'+path.sep+manifest.source);
  assert.equal(end.next,'complete');
  assert.equal(end.checkpoints.length,9);
});

test('the same author letter cannot make an absent split appear in the draft',()=>{
  const baseline='Methods: Train, validation, and test partitions were used.';
  const newQuote='The train/validation/test split was 70/15/15.';
  const criteria=[{id:'R1',request:'Specify exact split',type:'add',newQuote,response:'We added the 70/15/15 split to Methods.'}];
  assert.deepEqual(verifyReview(criteria,baseline,baseline+' '+newQuote).unresolved,[]);
  assert.deepEqual(verifyReview(criteria,baseline,baseline).unresolved,['R1']);
});
