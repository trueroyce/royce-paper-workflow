import assert from 'node:assert/strict';
import test from 'node:test';
import {screen} from '../skills/royce-paper-workflow/scripts/screening.mjs';

const vote=(by,decision,code)=>({by,decision,code,evidence:'Fixture contains the matching eligibility evidence.'});
const pair=(a,b)=>({votes:{r1:a,r2:b}});
const settings={protocol:'synthetic-v1',approvedBy:'Fixture author',reviewers:['r1','r2'],adjudicator:'r3',exclusionCodes:['not-adult','no-accuracy']};
const row=(id,titleAbstract,fullText)=>({id,source:'Synthetic source '+id,titleAbstract,fullText});
const yes=()=>pair(vote('r1','include'),vote('r2','include'));
test('reports consistent counts and does not silently include a disputed record',()=>{
  const dispute=pair(vote('r1','exclude','not-adult'),vote('r2','exclude','no-accuracy'));
  const input={...settings,records:[row('S1',yes(),yes()),row('S2',dispute)]};
  let s=screen(input);
  assert.equal(s.unresolved,1);
  assert.equal(s.initial['awaiting-adjudication'],1);
  assert.equal(s.includedCorpus,null);
  dispute.adjudication=vote('r3','exclude','not-adult');
  s=screen(input);
  assert.equal(s.unresolved,0);
  assert.deepEqual(s.includedCorpus,[{id:'S1',source:'Synthetic source S1'}]);
  assert.equal(s.initial.exclude,1);
});
test('detects duplicate records, invalid reason, and off-stage full text',()=>{
  const r=row('S1',yes(),yes());
  assert.throws(()=>screen({...settings,records:[r,r]}),/duplicate/);
  assert.throws(()=>screen({...settings,records:[row('S1',pair(vote('r1','exclude','invented'),null))]}),/unknown/);
  assert.throws(()=>screen({...settings,records:[row('S1',null,yes())]}),/initial inclusion/);
});
test('requires full-text decisions even if a title has unanimous support',()=>{
  const s=screen({...settings,records:[row('S1',yes())]});
  assert.equal(s.full.pending,1);
  assert.equal(s.includedCorpus,null);
});
