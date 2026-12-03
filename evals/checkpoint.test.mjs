import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli=fileURLToPath(new URL('../skills/royce-paper-workflow/scripts/checkpoint.mjs',import.meta.url));
function fixture(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'royce-checkpoint-'));
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}));
  const root=path.join(dir,'run');
  const source=path.join(dir,'author.md');
  fs.writeFileSync(source,'Synthetic author artifact.\n');
  const run=(verb,...args)=>spawnSync(process.execPath,[cli,verb,root,...args],{encoding:'utf8'});
  const ok=(...args)=>{const r=run(...args); assert.equal(r.status,0,r.stderr); return JSON.parse(r.stdout);};
  const bad=(pattern,...args)=>{const r=run(...args); assert.equal(r.status,1); assert.match(r.stderr,pattern);};
  const record=(s,outcome)=>ok('record',s,source,'Confirmed by fixture author',...(outcome?[outcome]:[]));
  return {ok,bad,record,root,source,out:path.join(dir,'export')};
}
test('new process resumes last checkpoint; skip and duplicate rejected', t=>{
  const f=fixture(t);
  f.ok('start','Does the synthetic interface help drafting?');
  f.bad(/EEXIST/,'start','Other question');
  f.bad(/Expected research/,'record','write',f.source,'Skip');
  const record=f.record('research');
  assert.equal(record.next,'screen');
  assert.deepEqual(f.ok('resume'),record);
  f.bad(/Expected screen/,'record','research',f.source,'Duplicate');
  fs.writeFileSync(f.source,'Later changes to original are not silently promoted.');
  assert.equal(f.ok('resume').latest.sha256,record.latest.sha256);
});
test('adopting a draft still enters integrity, review and revision gates',t=>{
  const f=fixture(t);
  assert.equal(f.ok('adopt','write',f.source,'Approved draft').next,'integrity');
  assert.equal(f.ok('status').checkpoints[0].imported,true);
  f.bad(/Expected integrity/,'record','review',f.source,'Skip');
  f.bad(/Invalid outcome/,'record','integrity',f.source,'No result');
  assert.equal(f.record('integrity','revise').next,'write');
  for(const [s,o] of [['write'],['integrity','pass'],['review'],['revise'],['rereview','revise'],['revise'],['rereview','pass']]) f.record(s,o);
  assert.equal(f.record('final-check','revise').next,'revise');
  for(const [s,o] of [['revise'],['rereview','pass']]) f.record(s,o);
  f.bad(/Use export/,'record','final-check',f.source,'Bypass','pass');
  f.ok('approve-draft',f.source,'Checked approved draft');
  assert.equal(f.ok('export',f.out,'Prepare verified source',f.source).next,'complete');
  f.bad(/No exportable draft/,'export',f.out,'Duplicate');
});
test('detects tampered snapshots and corrupt journal, without overwriting',t=>{
  const f=fixture(t);
  f.ok('start','Tamper example');
  const row=f.record('research');
  const snap=path.join(f.root,row.latest.artifact);
  fs.writeFileSync(snap,'Changed');
  f.bad(/Artifact changed/,'resume');
  assert.equal(fs.readFileSync(snap,'utf8'),'Changed');
});
test('resuming rejects gaps and hash-chain changes',t=>{
  const f=fixture(t); f.ok('start','Chain example'); f.record('research'); f.record('screen');
  const log=path.join(f.root,'checkpoints','000001.json');
  fs.appendFileSync(log,' ');
  f.bad(/Checkpoint mismatch/,'resume');
});

test('changed current draft is blocked across fresh processes; unrelated edits are harmless', t=>{
  const f=fixture(t);
  f.ok('adopt','write',f.source,'Author draft');
  for(const [s,o] of [['integrity','pass'],['review'],['revise'],['rereview','pass']]) f.record(s,o);
  fs.writeFileSync(f.source,'Methods: split 70/20/10.');
  f.bad(/Draft differs/,'approve-draft',f.source,'Unreviewed');
  fs.writeFileSync(f.source,'Synthetic author artifact.\n');
  const approved=f.ok('approve-draft',f.source,'Verified exact draft');
  fs.writeFileSync(f.source,'Methods: split 70/20/10.');
  assert.equal(f.ok('resume').latest.sha256,approved.latest.sha256);
  f.bad(/Working draft changed/,'export',f.out,'Try changed draft',f.source);
  assert.equal(fs.existsSync(f.out),false);
  assert.equal(f.ok('reopen',f.source,'Author requests new split').next,'revise');
  for(const [s,o] of [['revise'],['rereview','pass']]) f.record(s,o);
  const updated=f.ok('approve-draft',f.source,'Rechecked new split');
  fs.writeFileSync(path.join(path.dirname(f.source),'scratch.md'),'Unrelated note');
  f.bad(/outside the run/,'export',path.join(f.root,'bad-export'),'Invalid destination');
  assert.equal(f.ok('export',f.out,'Export rechecked source',f.source).next,'complete');
  assert.equal(fs.readFileSync(path.join(f.out,'manuscript.md'),'utf8'),'Methods: split 70/20/10.');
  assert.equal(JSON.parse(fs.readFileSync(path.join(f.out,'manifest.json'),'utf8')).sha256,updated.latest.sha256);
});
test('deliberate snapshot-only export copies approved bytes, not the newer work file',t=>{
  const f=fixture(t);
  f.ok('adopt','write',f.source,'Author draft');
  for(const [s,o] of [['integrity','pass'],['review'],['revise'],['rereview','pass']]) f.record(s,o);
  const approved=f.ok('approve-draft',f.source,'Verified exact draft');
  fs.writeFileSync(f.source,'Unapproved newer copy');
  f.ok('export',f.out,'Explicitly use approved snapshot only');
  assert.equal(fs.readFileSync(path.join(f.out,'manuscript.md'),'utf8'),'Synthetic author artifact.\n');
  assert.equal(JSON.parse(fs.readFileSync(path.join(f.out,'manifest.json'),'utf8')).sha256,approved.latest.sha256);
});

test('export cannot replace a preexisting package directory',t=>{
  const f=fixture(t);
  f.ok('adopt','write',f.source,'Author draft');
  for(const [s,o] of [['integrity','pass'],['review'],['revise'],['rereview','pass']]) f.record(s,o);
  f.ok('approve-draft',f.source,'Verified exact draft');
  fs.mkdirSync(f.out);
  const prior=path.join(f.out,'manuscript.md');
  fs.writeFileSync(prior,'Previous export');
  f.bad(/EEXIST/,'export',f.out,'Cannot replace existing package',f.source);
  assert.equal(fs.readFileSync(prior,'utf8'),'Previous export');
  assert.equal(f.ok('resume').next,'finalize');
});
